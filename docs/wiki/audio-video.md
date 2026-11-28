# 音声・動画ガイド

Noiria は音声・動画のデコードを外部ライブラリ（FFmpeg / rodio 等）に頼らず Rust で内製しており、どちらも **ストリーミング読み込み** で低メモリに再生します。

## 音声（BGM / SE / ボイス）

### 対応フォーマット

| フォーマット | 状態 | 特徴 |
| --- | --- | --- |
| **OGG (Vorbis)** | 対応（自作デコーダ） | 圧縮済み・軽量（`v0.2.0` で IMDCT を **212 倍高速化**）。**BGM / ボイスの配布に最も推奨** |
| **WAV** | 対応（自作デコーダ） | PCM 8 / 16 / 24bit + float32。`.pak` 化時に自作 wav-flac で自動可逆圧縮（約 -42%） |
| MP3 / FLAC | 非対応 | 再生を試みるとエラーログを出して無音のまま続行（panic しない） |

音声出力は Windows では **WASAPI**（共有モード・イベント駆動）、Linux では **ALSA**（`libasound` を実行時 `dlopen`）を使用します。出力デバイスが無い環境でもエラーで落ちず無音続行します。

### ストリーミング再生とミキサ

- `StreamingVorbisSource`（インクリメンタル Ogg パケット読込＋ブックマークによるシームレスループ）および `StreamingWavSource`（16 KB 固定バッファ・O(1) シーク）により、長尺 BGM でも全トラックを RAM に展開しません。
- `.pak` アーカイブ内の無圧縮（stored）エントリ（`.ogg` 等）からも `OwnedPakEntryReader` 経由で直接ストリーミング再生します。
- BGM（クロスフェード用に内部 2 系統）・SE（`buf=0..15` の 16 多重バッファ）・Voice の独立チャンネルを純 Rust ミキサで合成します。

### BGM タグ

```kag
; 通常再生・フェードイン
[playbgm storage=main.ogg volume=80 loop=true]
[fadeinbgm storage=calm.ogg time=1000 volume=70]

; 音量フェード＋完了待ち
[fadebgm volume=40 time=800]
[wb canskip=true]

; クロスフェード切替（現 BGM をフェードアウトしながら新 BGM をフェードイン）
[xchgbgm storage=tension.ogg time=1200 volume=80]

; 一時停止と再開（再生位置を保持）
[fadepausebgm time=500]
[resumebgm]

; フェードアウト停止
[fadeoutbgm time=1000]
[wb]
```

- **セーブ/ロード時の位置復元**: `[tempsave]` / `[tempload]` 等では BGM の再生位置 (`positionMs`) と一時停止状態も復元されます。
- **自然終端フック**: 非ループ BGM の終了時にジャンプする `[setbgmstop storage= target=]` / `[clearbgmstop]`、終了待ち `[wl]` に対応しています。

### SE・ボイスタグ

```kag
; SE 多重再生（buf=0..15、既定 0）
[playse storage=chime.wav buf=0 volume=90]
[fadeinse storage=rain.ogg buf=1 time=1500 loop=true volume=50]
[fadese buf=1 volume=20 time=600]
[wf buf=1]
[fadeoutse buf=1 time=800]

; ボイス再生（次の文章送り操作で自動停止、オート送りは終了を待つ）
[playvoice storage=hina_001.ogg]
[hina face=hinata_smile.png]「おはよう、蒼太！」[np]
[stopvoice]
```

---

## 動画再生

### 対応フォーマットと推奨形式

| フォーマット | 状態 | `.pak` 内再生 | 備考 |
| --- | --- | --- | --- |
| **IVF (VP9)** | 対応（自作 `vp9dec 0.2.0`） | **対応** | 高圧縮・クロスプラットフォーム・可変解像度対応（**4.36 倍高速化**・ピークヒープ **-46〜50%**・315/315 ビット完全一致）。**最推奨** |
| **AVI (Motion JPEG)** | 対応（自作デコーダ） | **対応** | 索引付きでランダムフレームシークが高速 |
| MP4 (H.264 等) | Windows のみ（OS 内蔵 Media Foundation） | **非対応** | 実ファイルパス必須のため配布 `.pak` には不向き |

AVI (MJPEG) と IVF (VP9) は `Read + Seek` ストリーミングでフレームごとに読み込み、RGBA バッファを再利用して再生するため、大きな動画ファイルでもメモリ使用量が膨らみません。`v0.2.0` では `vp9dec v0.2.0` による `DecoderLimits`・§9.2.3 末尾ゼロパディング・スレッド生成失敗時の安全なフォールバックに加え、エンジン側の動画ループガードにより不正な動画データでも無限ループせず安全に処理されます。

::: tip FFmpeg で IVF (VP9) 動画を作る例
```bash
ffmpeg -i input.mp4 -c:v libvpx-vp9 -crf 30 -b:v 0 -an output.ivf
```
音声を同期させたい場合は、動画と別ファイル（`.ogg`）で書き出して同時に `[playbgm]` 等で再生してください。
:::

### 基本的な動画再生

```kag
; レイヤ 1 で動画を再生し、終了まで待つ
[video storage=opening.ivf layer=1 loop=false]
[wv]
[stopvideo]
```

- 動画スロットは `slot=0` の単一同時再生モデルです。
- 開始位置は `frame=`（0-based フレーム番号）または `position=`（ミリ秒）で厳密シークできます（両方指定時は `frame=` 優先）。

### 詳細制御・フレームイベント・区間ループ

```kag
; 1. 動画を開いて最初のフレームをプレビュー表示
[openvideo slot=0 layer=1 storage=cutscene.ivf loop=false]
[preparevideo slot=0 layer=1]

; 2. 特定のフレーム到達イベントや区間ループ [start, end) を予約
[videoevent slot=0 frame=120]
[videosegloop slot=0 start=60 end=180]

; 3. 再生開始
[playvideo slot=0 layer=1]

; 4. イベント待ち（for=loop|period|prepare|segLoop、省略時は任意イベント）
[wp slot=0 for=period]

; 5. 区間ループ解除・一時停止・再開・先頭巻き戻し
[cancelvideosegloop slot=0]
[pausevideo slot=0]
[resumevideo slot=0]
[rewindvideo slot=0]
[stopvideo slot=0]
```

::: info VP9 での区間ループのコスト
MJPEG (AVI) はフレーム索引へ直接ジャンプできますが、VP9 (IVF) や Media Foundation は厳密なフレーム一致のため先頭からの rewind＋decode-forward を行います（シーク中の YUV→RGBA 変換はスキップ済み）。VP9 で区間ループを使う場合は、先頭から近い区間にするか、ループ用素材を別ファイルに分けると軽快です。
:::
