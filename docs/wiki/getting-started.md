# クイックスタート

このページでは、Noiria を入手して同梱デモを動かし、自分のゲームプロジェクトを立ち上げるまでの流れを説明します。

## 1. Release バイナリから始める（おすすめ）

Rust の開発環境を入れずにすぐ始めたい場合は、[GitHub Releases](https://github.com/ChanyaVRC/noiria/releases) から OS 向けのアーカイブをダウンロードしてください。

- **Windows (`x86_64-pc-windows-msvc`)**: `noiria-<version>-x86_64-pc-windows-msvc.zip`
- **Linux (`x86_64-unknown-linux-gnu`)**: `noiria-<version>-x86_64-unknown-linux-gnu.tar.gz`

アーカイブには `noiria`（エンジン本体）、`noiria-pack`、`noiria-export` が同梱されています。ゲームフォルダを指定して起動します。

```powershell
# Windows
.\noiria.exe path\to\your-game

# Linux
./noiria path/to/your-game
```

::: tip 配布用ビルドのスクリプトエンジン
Release バイナリは `engine-tsint` + `dist` 構成でビルドされており、V8 や外部ランタイムを必要としない単体バイナリです。
:::

## 2. ソースからビルドして起動する

エンジン本体とサンプル・デモを含めて試したい場合は、Rust（Cargo）を使ってリポジトリから直接起動できます。

```powershell
git clone https://github.com/ChanyaVRC/noiria.git
cd noiria

# 恋愛アドベンチャーデモ「星待ちの放課後」（3 エンド、アセット同梱済み）を起動
cargo run -p noiria-app -- games/demo
```

タグ網羅の機能デモである `games/sample` を動かす場合は、初回のみサンプルアセットを生成します。

```powershell
# サンプルアセットの生成（初回のみ）
cargo run -p noiria-tools -- games/sample/assets

# サンプルゲームの起動
cargo run -p noiria-app -- games/sample
```

::: warning Windows PowerShell での注意点
V8（既定の開発エンジン）を含む構成で `cargo` を実行するときは、作業ディレクトリのドライブ文字を大文字（例: `Set-Location 'C:\path\to\noiria'`）にしてください。小文字の `c:\` や Git Bash のパスでは、V8 のビルドスクリプトが symlink 作成エラーを起こすことがあります。
:::

## 3. 基本操作（プレイヤー向け）

起動後のゲームウィンドウでは以下の操作が標準で使えます。

| 操作 | 動作 |
| --- | --- |
| 左クリック / `Enter` / `Space` | 文章送り・選択肢決定 |
| 右クリック | メッセージウィンドウの表示 / 非表示トグル |
| `S` | スキップモード切替 |
| `A` | オートモード切替 |
| `H` / `PageUp` / ホイール上 | バックログ表示 |
| `F5` / `F9` | クイックセーブ / クイックロード（トースト通知つき） |
| `Escape` | システムメニュー（セーブ / ロード / 設定） |
| `F11` / `Alt+Enter` | ボーダーレスフルスクリーン切替 |
| `↑` `↓` `←` `→` / `Tab` / `Enter` / `Esc` | 選択肢・メニュー・ギャラリーのキーボード操作 |

ウィンドウはモニタの DPI 倍率に合わせて作業領域に収まる最大サイズで開き、リサイズ・最大化してもアスペクト比を保ったレターボックス表示になります。Win32 / X11 の両環境でナビゲーション・編集・ファンクションキー（`PageUp`/`PageDown`/`Home`/`End`/`Backspace`/`Delete`/`F1`〜`F12` 等）が統一されたマッピングで動作します。

## 4. プロジェクト構成

Noiria のゲームは 1 つのディレクトリにまとめるだけで動作します。

```text
my-game/
├── game.json          # ゲーム定義（タイトル・解像度・ID・エントリポイント）
├── main.ts            # TypeScript エントリポイント（KagPlayer の初期化）
├── icon.png           # ウィンドウ/タスクバーアイコン（任意）
├── fonts/             # ゲーム同梱 TrueType フォント (.ttf / .ttc、任意)
├── scenario/          # .ks シナリオファイル群
│   ├── title.ks
│   └── ch1.ks
└── assets/
    ├── bg/            # 背景画像 (.png / .jpg)
    ├── fg/            # 立ち絵・UI パーツ・.asd アニメ定義
    ├── cg/            # イベント CG
    ├── rule/          # ユニバーサルトランジション用グレースケールルール画像
    ├── bgm/           # BGM (.ogg / .wav)
    ├── se/            # 効果音 (.ogg / .wav)
    ├── voice/         # ボイス (.ogg / .wav)
    └── video/         # 動画 (.avi MJPEG / .ivf VP9)
```

### 最小の `game.json`

```json
{
  "title": "はじめてのノベルゲーム",
  "width": 1280,
  "height": 720,
  "main": "main.ts",
  "id": "my-first-novel"
}
```

| フィールド | 必須 | 説明 |
| --- | --- | --- |
| `title` | 必須 | ウィンドウタイトルおよび `noiria-export` の既定 exe 名 |
| `id` | 必須 | セーブデータ保存フォルダ名（`%APPDATA%\Noiria\<id>\save\` 等） |
| `width` / `height` | 任意 | 論理画面解像度（例: `1280` × `720`、フル HD `1920` × `1080` など任意解像度に対応。KAG UI は解像度に合わせて自動で比率スケーリング） |
| `main` | 任意 | エントリポイントの TypeScript ファイル（既定: `main.ts`） |
| `engine` | 任意 | `"v8"` または `"tsint"`（CLI の `--engine` が優先） |
| `pack` | 任意 | `{ "exclude": ["autotest/**", "*.psd"] }` のように `.pak` 除外パターンを指定 |

### 最小の `main.ts`

```ts
import { KagPlayer } from "noiria:kag";

const player = new KagPlayer({
  ui: "modern",
  systemButtons: true,
});

await player.run("first.ks");
```

エディタで型補完を有効にするには、`tsconfig.json` の `paths` で `"noiria:*"` を `runtime/noiria.d.ts` に向けてください。

## 次のステップ

- [シナリオ作成ガイド (.ks)](./scenario-basics) で `.ks` の書き方を学ぶ
- [モダン UI・タイトル・ギャラリー](./modern-ui) でタイトル画面や CG ギャラリーを設定する
- [パッケージングと配布](./distribution) で配布用 `.pak` パッケージを作成する
