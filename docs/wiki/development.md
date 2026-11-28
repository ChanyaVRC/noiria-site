# エンジン開発・テストガイド

Noiria エンジン本体のビルド、ヘッドレス自動テスト、Linux / WSL2 環境での検証、ローカルでの `tsint` / `vp9dec` 開発手順をまとめています。

## ビルドとテスト

```powershell
# 全ワークスペースのテスト実行
cargo test

# 警告ゼロチェック（CI の基準）
cargo clippy --workspace --all-targets -- -D warnings

# 合成ホットパスのベンチマーク
cargo run --release -p noiria-core --example bench
```

### Feature フラグ構成（`noiria-app`）

| 構成 | コマンド例 | 用途 |
| --- | --- | --- |
| 既定（V8 + tsint） | `cargo build -p noiria-app` | 通常の開発・並走検証 |
| `tsint` のみ（開発ログ付き） | `cargo build -p noiria-app --no-default-features --features engine-tsint,dev-log` | V8 抜きの軽量開発ビルド |
| `tsint` + `dist`（配布用） | `cargo build --profile dist --no-default-features --features engine-tsint,dist -p noiria-app` | リリース・`noiria-export` 用 |
| `v8` のみ | `cargo build -p noiria-app --no-default-features --features engine-v8` | V8 単独確認 |

3 通りの構成ビルド＋clippy をまとめて検証する `scripts/feature-build-matrix.ps1` も用意されています。

::: warning Windows PowerShell のカレントディレクトリ
V8（`deno_core`）を含むビルドでは、作業ディレクトリのドライブ文字を大文字（例: `Set-Location 'C:\...\noiria'`）にして実行してください。小文字の `c:\` や Git Bash からはビルドスクリプトの symlink 作成が失敗することがあります。
:::

## ヘッドレス自動テスト (`--autotest`)

ウィンドウも音声も出さずに仮想クロックでシナリオを自動進行させ、合成フレームを PNG で保存できます。

### 固定振付モード

```powershell
cargo run -p noiria-app -- games/sample --autotest 30 --autotest-out target/autotest
```

### スクリプト駆動モード (`--autotest-script`)

任意の操作列を DSL ファイルで記述し、好きな場面を `shot` で撮影できます。

```powershell
cargo run -p noiria-app -- games/demo --engine tsint \
  --autotest-script games/demo/autotest/hinata.txt \
  --autotest-fast \
  --autotest-out target/autotest-demo/hinata \
  --save-dir target/autotest-demo/save-hinata
```

#### DSL 構文

```text
# コメント
wait 500                                 # 仮想時間で 500 ms 待つ
click 1150 600                           # 論理解像度で左クリック（直前に move 送信）
rclick 640 360                           # 右クリック
move 160 560                             # マウス移動（ホバー確認）
key Enter                                # キーダウン（keyup Control 等も可）
shot title_01                            # <out>/title_01.png を保存
repeat 20 { click 1150 600 ; wait 400 }  # 1 行完結の繰り返し（入れ子可）
```

- `--autotest-fast`: 16 ms の実時間スリープを省き仮想時間だけ高速進行します（V8 / `tsint` 間で全 PNG がビット一致します。`v0.2.0` では自動テスト実行が **44.8 倍高速化** されています）。
- `--save-dir <dir>`（または環境変数 `NOIRIA_SAVE_DIR`）: 実ユーザーのセーブディレクトリを汚さないよう、自動テストでは必ず空の一時ディレクトリを指定してください。

## Linux / WSL2 での開発と検証

Linux では X11 コアプロトコル自作（`libX11` / `xcb` 非リンク）と ALSA（`libasound` を `dlopen` で動的ロード）により、最小依存で動作します。

### 日本語 TrueType フォントの注意（重要）

Noiria の自作 TTF パーサは **TrueType アウトライン (`glyf`) の `.ttf` / `.ttc`** のみを読み込み、OpenType / CFF (`OTTO`) 形式のフォントは非対応です。Ubuntu の一部パッケージ（例: `fonts-noto-cjk` の OTF 版）は CFF 形式のため、CI や Linux 環境では TrueType 形式の **`fonts-ipafont-gothic`**（`ipag.ttf`）をインストールしてください。

```bash
sudo apt-get update && sudo apt-get install -y --no-install-recommends fonts-ipafont-gothic
```

システムにフォントを入れられない場合は、ゲームディレクトリ内の `fonts/*.ttf`（または `.ttc`）に TrueType フォントを配置すると、システムフォントより優先して読み込まれます（再配布ライセンスに注意し、リポジトリへコミットしないこと）。

### WSL2 でのビルドと一括検証

`/mnt/c` 上に `target/` を置くと 9P I/O で極端に遅くなるため、`CARGO_TARGET_DIR` を WSL 内の ext4 に向けます。

```bash
export CARGO_TARGET_DIR=$HOME/.noiria-target
cargo test --workspace
```

`cargo test`・`--autotest`・ALSA `null` デバイステスト・Xvfb（隔離仮想ディスプレイ）上の X11 ウィンドウテストを一括で実行するスクリプトも用意されています。

```bash
# /mnt/c 上のスクリプトは必ず bash 明示で実行する
wsl -e bash -lc "bash /mnt/c/Users/<you>/Documents/BuildSoft/noiria/scripts/wsl-test.sh"
```

## ローカルの `tsint` / `vp9dec` を並行開発する (`[patch.crates-io]`)

`Cargo.toml` は通常 crates.io 公開版の `tsint`（`0.2.0`）および `vp9dec`（`0.2.0`）を参照しています。手元の sibling リポジトリに変更を加えて Noiria 側で即座にテストしたい場合は、`.cargo/config.toml`（またはワークスペース `Cargo.toml` 末尾、コミットしないこと）に `[patch.crates-io]` を追加します。

```toml
[patch.crates-io]
tsint = { path = "../tsint" }
vp9dec = { path = "../vp9dec" }
```

## CI / CD（GitHub Actions）

`ChanyaVRC/noiria` リポジトリでは以下のワークフローが稼働しています。

- **`.github/workflows/ci.yml`**（`push` / `pull_request`）:
  - `lint`: Ubuntu 上で `noiria-core` / `noiria-tools` / `noiria-app`（`engine-tsint,dist` および `engine-tsint,dev-log`）の `cargo clippy -- -D warnings`
  - `test`: Ubuntu（`fonts-ipafont-gothic` 導入済み）と Windows で全ユニット・統合テストを実行
  - `dist-build`: Ubuntu / Windows で `dist` バイナリと `noiria-pack` / `noiria-export` をビルドし、`--autotest` で PNG 生成までスモークテスト
- **`.github/workflows/release.yml`**（`v*` タグ push / 手動実行）:
  - `Cargo.toml` バージョンとタグの一致を検証し、Windows (`.zip`) / Linux (`.tar.gz`) のリリースアーカイブと `SHA256SUMS.txt` を生成して GitHub Releases へ自動公開
