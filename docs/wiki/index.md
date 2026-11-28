# Noiria Wiki

**Noiria** の公式ドキュメント & リファレンス Wiki です。シナリオ制作の入門から、モダン UI のカスタマイズ、KAG 互換 151 タグ一覧、暗号化 `.pak` 配布、エンジン内部のアーキテクチャまでをまとめています。

## カテゴリ別ガイド

### はじめに

<div class="wiki-grid">
  <a class="wiki-card" href="./getting-started">
    <strong>クイックスタート</strong>
    <span>Release バイナリの入手、ソースからのビルド、同梱デモ「星待ちの放課後」の起動、プロジェクト構成。</span>
  </a>
</div>

### ゲーム制作ガイド

<div class="wiki-grid">
  <a class="wiki-card" href="./scenario-basics">
    <strong>シナリオ作成ガイド (.ks)</strong>
    <span>改行・クリック待ち、背景・立ち絵、トランジション、選択肢・分岐、変数 (f./sf./tf.)、マクロの基本。</span>
  </a>
  <a class="wiki-card" href="./modern-ui">
    <strong>モダン UI・タイトル・ギャラリー</strong>
    <span>ui: "modern" の特徴、フル HD / 任意解像度スケーリング、タイトル画面・選択肢ボタン・常設システムボタン・セーブ/ロード・CG ギャラリー。</span>
  </a>
  <a class="wiki-card" href="./audio-video">
    <strong>音声・動画ガイド</strong>
    <span>OGG/WAV ストリーミング再生・フェード・SE 多重バッファ、AVI(MJPEG)/IVF(VP9) 動画・厳密 seek・区間ループ。</span>
  </a>
  <a class="wiki-card" href="./distribution">
    <strong>パッケージングと配布</strong>
    <span>noiria-export / noiria-pack による ChaCha20 暗号化 .pak、WebP/wav-flac 軽量化、Windows/Linux 向け配布手順。</span>
  </a>
</div>

### リファレンス

<div class="wiki-grid">
  <a class="wiki-card" href="./tag-reference">
    <strong>KAG 互換タグ一覧 (151 タグ)</strong>
    <span>対応済み KAG3 タグ 151 種＋Noiria 独自拡張タグ 8 種をカテゴリ別テーブルで整理。KAG3 との差異一覧つき。</span>
  </a>
  <a class="wiki-card" href="./typescript-api">
    <strong>TypeScript API & エンジン選択</strong>
    <span>main.ts、noiria:api (layer/text/trans/audio/video/sys/input)、KagPlayer、tsint と V8 の使い分け。</span>
  </a>
</div>

### 技術・開発者向け

<div class="wiki-grid">
  <a class="wiki-card" href="./architecture">
    <strong>アーキテクチャ & パフォーマンス</strong>
    <span>スレッドモデル、AVX2/SSE2 SIMD 合成、LRU キャッシュ、ストリーミング I/O、tsint・vp9dec との統合。</span>
  </a>
  <a class="wiki-card" href="./development">
    <strong>エンジン開発・テストガイド</strong>
    <span>Cargo ビルド、ヘッドレス --autotest、Linux/WSL2 開発とフォント設定、[patch.crates-io]、CI/CD。</span>
  </a>
</div>

---

## この Wiki の編集・コントリビュート方法

この Wiki の各ページは [`ChanyaVRC/noiria-site`](https://github.com/ChanyaVRC/noiria-site) リポジトリの `docs/wiki/` 配下に置かれた素の Markdown (`.md`) ファイルです。

- **ブラウザから直接編集する**: 各ページ下部の **「GitHub でこのページを編集」** リンクをクリックすると、GitHub 上で該当 `.md` ファイルをそのまま編集・Pull Request できます。
- **ローカルでプレビューする**:
  ```bash
  git clone https://github.com/ChanyaVRC/noiria-site.git
  cd noiria-site
  npm ci
  npm run docs:dev
  ```
- `main` ブランチにマージされると GitHub Actions が自動的にビルドし、本サイトへ反映します。
