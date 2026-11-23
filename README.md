# Noiria Website & Wiki

**Noiria** の公式ランディングページおよび Markdown Wiki のリポジトリです。[VitePress](https://vitepress.dev/) でビルドされ、GitHub Pages に自動デプロイされます。

- 公開サイト: <https://chanyavrc.github.io/noiria-site/>
- エンジン本体リポジトリ: <https://github.com/ChanyaVRC/noiria>

## ローカルプレビュー

Node.js 20 以上（推奨: Node 22）が必要です。

```bash
npm ci
npm run docs:dev
```

本番ビルドとリンク切れ検証:

```bash
npm run docs:build
npm run docs:preview
```

## Wiki ページの編集・追加方法

すべての Wiki ページは `docs/wiki/` 配下の素の Markdown (`.md`) ファイルです。

1. 既存ページを編集する: `docs/wiki/<page>.md` を編集してコミットします（各ページ下部の「GitHub でこのページを編集」リンクからも直接編集できます）。
2. 新しいページを追加する:
   - `docs/wiki/<new-page>.md` を作成します。
   - `docs/.vitepress/config.mts` の `sidebar` と `docs/wiki/index.md` の目次にリンクを追加します。
3. 画像を追加する: `docs/public/images/` に配置し、Markdown から `/images/...` として参照します。

## 自動デプロイ (GitHub Pages)

- `main` ブランチへの push（または Actions タブからの手動実行 `workflow_dispatch`）で `.github/workflows/deploy.yml` が実行され、VitePress をビルドして `https://chanyavrc.github.io/noiria-site/` に自動公開されます。
- プルリクエスト時は `.github/workflows/ci.yml` が `npm ci && npm run docs:build` を実行し、ビルドエラーやデッドリンクがないかを検証します。

## ライセンス

[MIT License](./LICENSE)
