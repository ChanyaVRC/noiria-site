# アーキテクチャ & パフォーマンス

Noiria は「**外部ランタイム不要・最小依存・高速かつ省メモリ**」を設計原則とし、描画合成・フォント・音声/動画コーデック・暗号化アーカイブ・TypeScript インタプリタに至るまで Rust で内製しています。

## レイヤ構造

```text
┌────────────────────────────────────────────────────────┐
│ ゲーム (games/xxx)                                      │
│   game.json + main.ts + scenario/*.ks + assets/        │
├────────────────────────────────────────────────────────┤
│ シナリオフレームワーク (TypeScript, runtime/kag/)       │
│   .ks パーサ / KagPlayer / モダン UI / セーブ管理       │
├────────────────────────────────────────────────────────┤
│ エンジン API (TypeScript, runtime/api.ts)              │
├────────────────────────────────────────────────────────┤
│ ネイティブコア (Rust: noiria-core + noiria-app)        │
│   tsint / V8(deno_core) ・ SIMD 合成 ・ 自作 TTF/AA    │
│   OGG/WAV ストリーミング ・ MJPEG/VP9(vp9dec)          │
│   ChaCha20 .pak (NPK1) ・ Win32 / X11 / WASAPI / ALSA  │
└────────────────────────────────────────────────────────┘
```

`runtime/api.ts` が呼び出す `ops` 関数表が安定 ABI として機能するため、スクリプトエンジン（V8 ⇄ `tsint`）や OS 境界（Win32/WASAPI ⇄ X11/ALSA）を差し替えてもゲーム本体と KAG フレームワークはそのまま動作します。

## スレッドモデル

| スレッド | 役割 |
| --- | --- |
| **メインスレッド (UI / Present)** | Win32 API 直叩き（`MsgWaitForMultipleObjects` + `StretchDIBits`）または自作 X11 コアプロトコル（libX11/xcb 非リンク）。アニメ中は約 16 ms 周期、アイドル時は完全待機。`Arc<Mutex<Scene>>` を合成して表示し、トランジション完了時のページスワップも担当 |
| **スクリプトスレッド** | 単一 OS スレッド上で `tsint`（tokio 非依存の自前タイマーヒープ＋非ブロッキング入力ポーリング）または `v8`（tokio current-thread + `deno_core`）が動作。`EngineState` 経由で `Scene` を更新し `WakeSink` でメインスレッドを起こす |
| **オーディオコマンドスレッド (`noiria-audio`)** | `AudioCmd` を受け取り、`StreamingVorbisSource` / `StreamingWavSource` を構築して純 Rust の `Mixer` へ接続 |
| **オーディオ描画スレッド (`noiria-audio-render`)** | Windows は WASAPI（共有モード・イベント駆動）、Linux は ALSA（`libasound` 動的ロード）で `Mixer::mix_into` をコールバック駆動 |
| **動画再生・先読みワーカー** | 動画フレームのデコード（`Read + Seek` + バッファ再利用）やセーブ/ギャラリーサムネイルの非同期先読みを担当 |

## CPU 合成 SIMD とベンチマーク実測

`noiria-core/src/pixmap.rs` と `scale.rs` は x86_64 向けに **AVX2 / SSE2 / SSSE3 SIMD カーネル** を実装し、起動時に CPU 機能を自動検出します（非対応 CPU や他アーキテクチャではビット一致を保証するスカラー実装へフォールバック）。

### 1280×720 合成コスト実測（release ビルド、60fps 予算 16.6 ms）

| パス | SIMD 導入前 | SIMD 導入後 | 備考 |
| --- | --- | --- | --- |
| **通常合成（背景＋立ち絵 2＋メッセージ）** | 約 2.4 ms | **0.174 ms/frame** | **約 14 倍高速化**。不透明コピー高速パス＋AVX2 合成 |
| **クロスフェード中 (`lerp_from`)** | 約 0.9 ms | **0.153 ms/frame** | ページ合成リビジョンキャッシュ＋SIMD 線形補間 |
| **ルールトランジション (`universal_from`)** | 約 1.5 ms | **0.306 ms/frame** | 256 エントリ LUT ＋ SIMD ブレンド |
| **表示形式変換 (`to_bgrx_u32`)** | — | **0.107 ms/frame** | Win32 / X11 present 用ピクセル変換 |

拡大縮小 (`scale_bilinear`) でも `OnceLock` による永続ワーカースレッドプールと軸 LUT のキャッシュ再利用により、フレームごとのスレッド生成・ヒープ確保を排除しています。

## 省メモリ設計（ストリーミング I/O & LRU キャッシュ）

大規模な長編ノベルや長尺 BGM・動画でも RAM 消費が増え続けないよう、主要サブシステムをすべてオンデマンド化しています。

1. **ファイル seek 型 `.pak` (`Pak::open_file`)**:
   - アーカイブ全体をメモリへ読まず、ヘッダとインデックスのみを保持。
   - 各エントリの読み出しやストリーミングは位置指定 I/O（Unix `pread` / Windows `seek_read`）で必要範囲だけを読み出します（`Send + Sync`）。
2. **音声ストリーミング (`StreamingVorbisSource` / `StreamingWavSource`)**:
   - OGG (Vorbis) はインクリメンタルなパケットリーダー＋ループ点ブックマークで定数メモリ再生。
   - WAV は 16 KB 固定バッファでゼロアロケーション再生・O(1) シーク。
3. **動画ストリーミング (`MjpegAvi` / `Vp9Ivf`)**:
   - 先にフレーム索引 `(offset, len)` だけを走査し、`Read + Seek` からフレーム単位で読み込み。
   - `VideoSource::next_frame_into` と `Arc::get_mut` による `Pixmap` 再利用で、毎フレーム数 MB の RGBA アロケーションをゼロ化。
   - `Vp9Ivf::seek_frame` 中は不要な YUV→RGBA 変換をスキップ。
4. **バイト上限付き LRU 画像キャッシュ**:
   - `UiCaches::images`（**64 MiB 上限**）で `Arc<Pixmap>` を共有し、立ち絵や背景の再デコードを回避。
   - `TextEngine::image_cache`（**16 MiB 上限**）で `[graph]` インライン画像をキャッシュ。

## 自作コア & 外部エコシステムクレート

外部依存は 1 モジュール 1 依存に隔離しつつ、主要機能のほぼすべてを純 Rust で自作しています。

| コンポーネント | 実装場所 / クレート | 概要 |
| --- | --- | --- |
| **TS インタプリタ** | [`tsint` (0.1.0)](https://crates.io/crates/tsint) | 独自パーサ・バイトコード VM・GC を備えた純 Rust TypeScript インタプリタ（tokio 非依存） |
| **VP9 デコーダ** | [`vp9dec` (0.1.2)](https://crates.io/crates/vp9dec) | 依存クレートゼロの純 Rust VP9 デコーダ（SIMD 最適化・WebM 公式テストベクタ全フレーム MD5 一致） |
| **PNG / JPEG / DEFLATE** | `noiria-core/src/codec/` | PNG (DEFLATE/inflate/CRC32)・ベースライン JPEG・AVI/MJPEG を完全自作 |
| **OGG Vorbis / WAV / wav-flac** | `noiria-core/src/codec/` | RFC 3533 & Vorbis I 仕様書に基づくクリーンルーム Vorbis デコーダ、WAV・可逆 wav-flac |
| **TTF パーサ & ラスタライザ** | `noiria-core/src/font/` & `text.rs` | TTF/TTC 解析・16 分割サブスキャンライン AA ラスタライザ・LRU グリフキャッシュ・日本語禁則処理 |
| **暗号化 `.pak` (NPK1)** | `noiria-core/src/crypto/` & `pak.rs` | 自作 ChaCha20 ストリーム暗号＋CRC32 検証 |
| **WebP ロスレス** | `noiria-core/src/codec/webp.rs` | `image-webp`（純 Rust・`#![forbid(unsafe_code)]`）を 1 モジュールに隔離して使用 |

ベンチマークは手元の環境でも以下のコマンドで計測できます。

```powershell
cargo run --release -p noiria-core --example bench
```
