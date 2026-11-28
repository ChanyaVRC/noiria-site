# パッケージングと配布

Noiria は、ゲームのフォルダから **数 MB 級の軽量 `tsint` 専用実行ファイル**（`v0.2.0` で `dist` バイナリをさらに小型化・ピークメモリ **-32.6%** 削減）と **ゲーム固有鍵で暗号化された `game.pak`** を生成し、Windows / Linux の両方へ向けて配布できるツールチェーンを備えています。

## 配布物の構成

`noiria-export` を実行すると、ターゲット OS ごとにそのまま zip 等へまとめられるフォルダが出力されます。

```text
target/export/
├── windows/
│   ├── Hoshimachi.exe
│   ├── game.pak
│   ├── THIRD-PARTY.txt
│   └── README.txt
└── linux/
    ├── Hoshimachi
    ├── game.pak
    ├── THIRD-PARTY.txt
    └── README.txt
```

プレイヤーは `Hoshimachi.exe`（Linux は `./Hoshimachi`）をダブルクリックまたは実行するだけで、同じフォルダにある `game.pak` を自動検出して起動します。

## 配布ビルドとエクスポート手順

`noiria-export` は **KEY_SLOT バイナリパッチ方式** を採用しています。実行バイナリの再ビルド（または Release からの入手）は最初の 1 回だけでよく、ゲームの修正や別タイトルのエクスポート時に毎回 Rust を再コンパイルする必要はありません。

### ステップ 1: 配布用バイナリの用意

[GitHub Releases](https://github.com/ChanyaVRC/noiria/releases) から `noiria` / `noiria-export` を取得するか、ソースから `dist` プロファイルでビルドします。

```powershell
# Windows 用 dist バイナリ（target\dist\noiria.exe を生成）
cargo build --profile dist --no-default-features --features engine-tsint,dist -p noiria-app
```

Linux 用バイナリは WSL2（または Linux 実機）でビルドします（`target/dist/noiria` が生成されます）。

```bash
# WSL 側（/mnt/c 上のスクリプトは必ず bash 経由で実行）
wsl -e bash -lc "bash /mnt/c/Users/<you>/Documents/BuildSoft/noiria/scripts/build-dist-wsl.sh"
```

### ステップ 2: `noiria-export` で配布物を生成

```powershell
# Windows / Linux 両ターゲットを出力
cargo run -p noiria-tools --bin noiria-export -- \
  --game games/demo \
  --out target/export \
  --exe-name Hoshimachi
```

片方の OS バイナリだけ用意している場合は `--targets windows` または `--skip-missing-targets` を指定します。

```powershell
cargo run -p noiria-tools --bin noiria-export -- \
  --game games/demo \
  --out target/export \
  --targets windows
```

### `noiria-export` の主な CLI オプション

| オプション | 説明 |
| --- | --- |
| `--game <dir>` | 対象ゲームディレクトリ（必須） |
| `--out <dir>` | 出力先ディレクトリ（必須） |
| `--targets windows,linux` | 出力ターゲット（既定: `windows,linux`） |
| `--bin-windows <exe>` / `--bin-linux <bin>` | ベースとなる `dist` バイナリのパス（既定: `target/dist/noiria(.exe)`） |
| `--exe-name <name>` | 出力実行ファイル名（省略時は `game.json` の `title` を安全な英数字等へ正規化） |
| `--skip-missing-targets` | ベースバイナリが無いターゲットのみスキップ |
| `--exclude <glob>` | 除外パターンを追加（複数指定可） |
| `--no-default-excludes` / `--no-project-excludes` | 既定除外 / `game.json` の `pack.exclude` を無効化 |
| `--no-webp` / `--no-flac` | `.png` の WebP ロスレス変換 / `.wav` の wav-flac 圧縮を無効化 |
| `--list` / `--list-excluded` | pak 収録ファイル・除外ファイルの一覧を表示 |

### `noiria-export` が行う安全処理

1. `game.json` の `title` / `id` を検証（`.mp4` が含まれる場合は pak 内再生不可の警告を表示）。
2. OS 乱数（Windows `ProcessPrng` / Unix `/dev/urandom`）で 32 バイトのゲーム固有鍵を生成。
3. ベースバイナリの埋め込み `KEY_SLOT` マジック（`NOIRIA-KEYSLOT1\0`）を検証し、直後の 32 バイトへ鍵をパッチ。
4. 同じ鍵で ChaCha20 暗号化 `game.pak`（NPK1 フォーマット）を生成。
5. `<out>/<target>.tmp` へ全ファイルを書き出してから原子的に差し替え（失敗しても既存出力や鍵の整合を壊さない）。

## 単体パックツール (`noiria-pack`)

開発テスト用に `.pak` ファイルだけを単独で作る場合は `noiria-pack` を使います。

```powershell
cargo run -p noiria-tools --bin noiria-pack -- \
  --game games/sample \
  --out target/sample.pak \
  --list
```

`--key <64桁hex>` を省略した場合は開発用固定鍵（`dev_key()`）が使われます。

## 除外設定 (`game.json` の `pack.exclude`)

テストスクリプトや作業用 `.psd` などを `.pak` から除外するには `game.json` に書きます。

```json
{
  "title": "星待ちの放課後",
  "id": "noiria-demo-hoshimachi",
  "pack": {
    "exclude": ["autotest/**", "*.psd"]
  }
}
```

- **既定除外**: ドットファイル/ディレクトリ、`Thumbs.db`、`desktop.ini`、`*~`、`*.bak`、`*.tmp`、および出力先ディレクトリ自身。
- `game.json` と `main` のファイルは誤除外防止のため除外不可（指定するとエラー）。

## アセットの自動ロスレス軽量化

`noiria-pack` / `noiria-export` は、ソース側のファイル名やシナリオの参照パスを一切変えずに `.pak` 容量を自動で削減します。採用前には必ずデコード検証を行い、元データと完全一致し、かつサイズが縮んだ場合のみ採用します。

| 対象 | 圧縮方式 | 効果・無効化オプション |
| --- | --- | --- |
| **`.png` 画像** | WebP ロスレス（VP8L）へ透過変換（拡張子は `.png` のまま保持） | `--no-webp` で無効化 |
| **`.wav` 音声** | 16bit PCM 1-2ch を自作 **wav-flac**（fixed predictor + LPC 1-8 + Rice 符号）で可逆圧縮 | `games/sample` 実測 **-42.7%**。`--no-flac` で無効化 |
| **`.ogg` 音声** | 既に圧縮済みのため stored でそのまま格納（ストリーミング再生に最適） | — |

## プレイヤー環境での挙動とトラブルシューティング

- **ログ出力**: 配布ビルドのログはセーブデータと同じユーザーデータフォルダ内の `noiria.log` に出力されます（ゲームを開く前の起動エラーのみ実行ファイル隣に `noiria-startup.log`）。環境変数 `NOIRIA_LOG=info` 等で詳細度を変更できます。
- **Windows のエラー通知**: `dist` ビルドはコンソールを出さない（`windows_subsystem="windows"`）代わりに、致命エラー時は `MessageBoxW` でログの場所付きダイアログを表示します（`--autotest*` や `NOIRIA_NO_DIALOG=1` では非表示）。
- **既知の制約**:
  - `.mp4`（Media Foundation 依存）は `.pak` 内から再生できないため、動画は **`.ivf` (VP9)** または **`.avi` (MJPEG)** を使用してください。
  - ウィンドウ/タスクバーアイコンはゲームの `icon.png` で差し替えられますが、Windows Explorer 上の `.exe` ファイルアイコンはエンジン既定です。
- **実機の描画プロファイリング (`NOIRIA_PROF`)**:
  環境変数 `NOIRIA_PROF=1` を付けて起動すると、`noiria.log` にフレーム単位の計測行（`compose` / `convert` / `scale` / `blit` / `lock_wait` / `since_input`）が記録されます。
