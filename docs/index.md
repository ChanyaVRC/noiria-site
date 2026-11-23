---
layout: home
title: Noiria
titleTemplate: TypeScript と .ks で創るノベルゲームエンジン

hero:
  name: Noiria
  text: TypeScript と .ks で創る、高速・省メモリなノベルゲームエンジン
  tagline: Rust 製ネイティブコア・外部ランタイム不要。書くだけで動くモダン UI と、Windows / Linux 向けの暗号化 .pak 配布までこれひとつで。
  image:
    src: /images/demo/title.png
    alt: Noiria 同梱デモ「星待ちの放課後」タイトル画面
  actions:
    - theme: brand
      text: はじめる
      link: /wiki/getting-started
    - theme: alt
      text: Wiki を読む
      link: /wiki/
    - theme: alt
      text: ダウンロード (v0.1.0)
      link: https://github.com/ChanyaVRC/noiria/releases

features:
  - icon: ✍️
    title: .ks シナリオ & TypeScript
    details: KAG 互換 151 タグ＋型安全な TS API で、文章中心の作品から凝った演出まで自在に記述。
  - icon: ✨
    title: すぐ使えるモダン UI
    details: 全幅グラデーション帯・中央選択肢・専用タイトル・カード式セーブ/ロード・CG ギャラリーを標準搭載。
  - icon: ⚡
    title: 圧倒的に高速・省メモリ
    details: AVX2/SSE2 SIMD で 720p 合成 0.174 ms/frame。.pak・OGG/WAV・VP9 動画はすべてストリーミング読み込み。
  - icon: 🦀
    title: ゼロ依存の自作コア
    details: TS インタプリタ (tsint)・VP9 動画 (vp9dec)・Vorbis・TTF ラスタライザまで Rust で内製し、軽量単体バイナリを実現。
  - icon: 📦
    title: ワンコマンド配布パッケージ
    details: noiria-export でアセットを ChaCha20 暗号化 .pak にまとめ、Windows / Linux 向け実行ファイルを即生成。
  - icon: 🧪
    title: テスト & 自動検証に対応
    details: ヘッドレス --autotest で全ルート・CG・UI の自動スクリーンショット検証が可能。
---

<div class="noiria-home">

<section class="noiria-section">
<div class="noiria-section-head">
<span class="noiria-eyebrow">SCREENSHOTS</span>

## 同梱デモ「星待ちの放課後」スクリーンショット

すべて Noiria 本体のエンジンとモダン UI（`ui: "modern"`）で実際に描画された 1280×720 のスクリーンショットです。
</div>

<div class="noiria-gallery">

<div class="noiria-gallery-card is-wide">

![星待ちの放課後 タイトル画面](/images/demo/title.png)

<div class="noiria-gallery-caption">
<strong>専用タイトル画面（[titlescreen]）</strong>
<span><code>KagOptions.titleScreen</code> にタイトル・サブタイトル・メニュー項目を宣言するだけ。ロゴから項目へ順にフェードインし、セーブ有無に応じた CONTINUE 制御まで自動で行います。</span>
</div>
</div>

<div class="noiria-gallery-card">

![星待ちの放課後 会話シーン](/images/demo/dialogue.png)

<div class="noiria-gallery-caption">
<strong>会話画面 & 常設システムボタン</strong>
<span>上端が透明へ溶ける全幅グラデーション帯、中央寄せの本文カラム、アクセントバー付き話者名、右下に並ぶ Q.SAVE / AUTO / SKIP / LOG などのシステムボタン。</span>
</div>
</div>

<div class="noiria-gallery-card">

![星待ちの放課後 選択肢画面](/images/demo/choices.png)

<div class="noiria-gallery-caption">
<strong>中央ボタン選択肢（choices: "buttons"）</strong>
<span>既存の <code>[link]</code>〜<code>[endlink]</code> シナリオを書き換えずに、市販 ADV 風の縦並び選択肢ボタンとして表示。選択肢到達時の自動オートセーブにも対応します。</span>
</div>
</div>

<div class="noiria-gallery-card">

![星待ちの放課後 イベント CG](/images/demo/cg.png)

<div class="noiria-gallery-caption">
<strong>イベント CG & ルールトランジション</strong>
<span>ルール画像を使ったユニバーサルトランジションやクロスフェード、スクロールワイプを SIMD 高速合成で滑らかに再生します。</span>
</div>
</div>

<div class="noiria-gallery-card">

![星待ちの放課後 CG ギャラリー](/images/demo/gallery.png)

<div class="noiria-gallery-caption">
<strong>CG ギャラリー（おまけ画面）</strong>
<span>システム変数 <code>sf.*</code> のフラグと連動して自動解放。バックグラウンド先読みサムネイルとクリック全画面鑑賞に対応します。</span>
</div>
</div>

</div>
</section>

<section class="noiria-section">
<div class="noiria-section-head">
<span class="noiria-eyebrow">QUICK EXAMPLE</span>

## 30 秒でわかるシナリオと設定

読み慣れた KAG 風の `.ks` シナリオと、数十行の `main.ts` だけでタイトル画面・会話 UI・セーブ/ロード・CG ギャラリーまで揃います。
</div>

::: code-group

```kag [scenario/ch1.ks]
*ch1_clubroom|月曜・放課後の部室
[scene bg=clubroom.png method=universal rule=wipe.png time=1000]
[xchgbgm storage=calm.wav time=800 volume=70]

[nar]放課後。旧校舎の三階、いちばん奥。[r]
望遠鏡と星図に埋もれた小さな部屋が、天文部の部室だ。[np]

[enter layer=1 face=shiori_normal.png]
[shio face=shiori_normal.png]「……来たのね、天野くん」[np]

*ch1_choice|月曜・役割分担
[nar]俺は──[r]
[link target=*ch1_with_hinata]　▶ ひなたと一緒にチラシを配る[endlink][r]
[link target=*ch1_with_shiori]　▶ 先輩と一緒に望遠鏡を整備する[endlink]
[s]
```

```ts [main.ts]
import { KagPlayer } from "noiria:kag";

const player = new KagPlayer({
  charaLayerCount: 2,
  ui: "modern",
  systemButtons: true,
  title: { storage: "title.ks", target: "*menu" },
  titleScreen: {
    name: "星待ちの放課後",
    subtitle: "— 流星群の夜まで、あと五日 —",
    tagline: "A STARGAZING ROMANCE ADVENTURE",
    menu: [
      { label: "START", sub: "はじめから", target: "*start_game" },
      { label: "CONTINUE", sub: "つづきから", action: "continue" },
      { label: "GALLERY", sub: "おまけ", action: "gallery" },
      { label: "CONFIG", sub: "設定", action: "config" },
      { label: "EXIT", sub: "終了", action: "exit" },
    ],
  },
  gallery: [
    { flag: "endHinata", image: "assets/cg/cg_hinata.png", title: "ひなたEND" },
  ],
  sound: { click: "click.wav" },
});

await player.run("title.ks");
```

```json [game.json]
{
  "title": "星待ちの放課後",
  "width": 1280,
  "height": 720,
  "main": "main.ts",
  "id": "noiria-demo-hoshimachi",
  "pack": { "exclude": ["autotest/**"] }
}
```

:::

</section>

<section class="noiria-section">
<div class="noiria-section-head">
<span class="noiria-eyebrow">PERFORMANCE</span>

## 実測パフォーマンス & 省メモリ設計

x86_64 AVX2/SSE2 SIMD 合成カーネルと全面的なストリーミング I/O により、60fps のフレーム予算（16.6 ms）に対して 1% 未満の描画コストと定数メモリ動作を両立しています。
</div>

<div class="noiria-metrics">
  <div class="noiria-metric-card">
    <div class="noiria-metric-label">4 レイヤ通常合成 (720p)</div>
    <div class="noiria-metric-value">0.174 ms<small>約 14 倍高速</small></div>
    <div class="noiria-metric-note">SIMD 導入前 2.4 ms → 0.174 ms/frame（背景＋立ち絵 2＋メッセージ）</div>
  </div>
  <div class="noiria-metric-card">
    <div class="noiria-metric-label">クロスフェード合成</div>
    <div class="noiria-metric-value">0.153 ms<small>/ frame</small></div>
    <div class="noiria-metric-note">ページ合成リビジョンキャッシュ＋SIMD 線形補間</div>
  </div>
  <div class="noiria-metric-card">
    <div class="noiria-metric-label">ルールトランジション</div>
    <div class="noiria-metric-value">0.306 ms<small>/ frame</small></div>
    <div class="noiria-metric-note">256 エントリ LUT ＋ AVX2/SSE2 高速パス</div>
  </div>
  <div class="noiria-metric-card">
    <div class="noiria-metric-label">BGRX 転送変換</div>
    <div class="noiria-metric-value">0.107 ms<small>/ frame</small></div>
    <div class="noiria-metric-note">Win32 / X11 表示バッファ向け SIMD 変換</div>
  </div>
</div>

| 領域 | 仕組み・実測 |
| --- | --- |
| **合成カーネル** | 1280×720 4 レイヤ合成 **0.174 ms/frame**（AVX2/SSE2/SSSE3 実行時自動選択＋厳密スカラーフォールバック） |
| **暗号化 `.pak` I/O** | ファイル seek 型オンデマンド読込（`pread` / `seek_read`）。アーカイブ全体を RAM に展開しない |
| **音声再生** | OGG (Vorbis) / WAV を固定メモリでストリーミングデコード（シームレスループ・O(1) seek 対応） |
| **動画再生** | AVI (MJPEG) / IVF (VP9) を `Read + Seek` ストリーミング再生し、RGBA バッファを再利用 |
| **画像キャッシュ** | バイト上限付き LRU キャッシュ（UI 64 MiB / インライン画像 16 MiB）で再デコードを防止 |

</section>

<section class="noiria-section">
<div class="noiria-section-head">
<span class="noiria-eyebrow">ECOSYSTEM</span>

## Noiria エコシステム

Noiria は外部ランタイムや巨大な C ライブラリに頼らず、純 Rust の独立クレート群を組み合わせて構築されています。
</div>

<div class="noiria-eco-grid">
  <div class="noiria-eco-card">
    <div>
      <div class="noiria-eco-title">
        <strong>Noiria</strong>
        <span class="noiria-eco-badge">v0.1.0</span>
      </div>
      <p class="noiria-eco-desc">
        Rust 製ネイティブコア＋KAG 互換 151 タグ＋モダン UI＋ChaCha20 暗号化配布ツールを備えたノベルゲームエンジン本体。
      </p>
    </div>
    <div class="noiria-eco-links">
      <a href="https://github.com/ChanyaVRC/noiria" target="_blank" rel="noopener">GitHub</a>
      <a href="https://github.com/ChanyaVRC/noiria/releases" target="_blank" rel="noopener">Releases</a>
      <a href="./wiki/">Wiki</a>
    </div>
  </div>

  <div class="noiria-eco-card">
    <div>
      <div class="noiria-eco-title">
        <strong>tsint</strong>
        <span class="noiria-eco-badge">0.1.0</span>
      </div>
      <p class="noiria-eco-desc">
        完全自作の純 Rust TypeScript インタプリタ。V8 や tokio に依存せず、配布バイナリを数 MB 級に抑えます。
      </p>
    </div>
    <div class="noiria-eco-links">
      <a href="https://github.com/ChanyaVRC/tsint" target="_blank" rel="noopener">GitHub</a>
      <a href="https://crates.io/crates/tsint" target="_blank" rel="noopener">crates.io</a>
      <a href="https://chanyavrc.github.io/tsint/" target="_blank" rel="noopener">rustdoc</a>
    </div>
  </div>

  <div class="noiria-eco-card">
    <div>
      <div class="noiria-eco-title">
        <strong>vp9dec</strong>
        <span class="noiria-eco-badge">0.1.2</span>
      </div>
      <p class="noiria-eco-desc">
        依存クレートゼロの純 Rust VP9 ビデオデコーダ。WebM 公式コンフォーマンスベクタで全フレーム MD5 一致済み。
      </p>
    </div>
    <div class="noiria-eco-links">
      <a href="https://github.com/ChanyaVRC/vp9dec" target="_blank" rel="noopener">GitHub</a>
      <a href="https://crates.io/crates/vp9dec" target="_blank" rel="noopener">crates.io</a>
      <a href="https://chanyavrc.github.io/vp9dec/" target="_blank" rel="noopener">rustdoc</a>
    </div>
  </div>
</div>

<div class="noiria-cta-band">
  <div>
    <h3>さっそく Noiria で作品を創ってみませんか？</h3>
    <p>バイナリをダウンロードするか、ソースから同梱デモ「星待ちの放課後」を起動できます。</p>
  </div>
  <div class="noiria-cta-actions">
    <a class="noiria-btn noiria-btn-primary" href="./wiki/getting-started">クイックスタートへ</a>
    <a class="noiria-btn noiria-btn-secondary" href="./wiki/tag-reference">KAG タグ一覧を見る</a>
  </div>
</div>

</section>

</div>
