# モダン UI・タイトル画面・ギャラリー

Noiria は `KagOptions.ui` の切り替えだけで、従来のクラシックな箱型メッセージ窓（`"classic"`）と、市販 ADV 風の洗練されたモダン UI（`"modern"`）の両方を利用できます。

## `"modern"` と `"classic"` の違い

| 要素 | `ui: "classic"`（既定） | `ui: "modern"` |
| --- | --- | --- |
| **会話ウィンドウ** | 角丸の箱型メッセージ窓（`message.frame` で背景画像も可） | 下部の全幅グラデーション帯＋中央寄せ本文カラム（1 行約 30 字） |
| **話者名** | 窓の左上に重なる独立プレート | 本文左上にアクセント色＋細いバー |
| **クリック待ち記号** | 任意（`[glyph]` でカスタム画像指定） | 本文末尾で上下・明滅する小さな `▼` |
| **選択肢 (`[link]`)** | 既定 `"inline"`（本文中のテキストリンク） | 既定 `"buttons"`（画面中央の縦並びボタン） |
| **システムボタン** | 窓の直上右寄せにボタン列 | 帯の下端右寄りのテキストボタン列（ホバーで下線が伸びる） |
| **タイトル画面** | シナリオ内で `[link]` / `[button]` を組む | `KagOptions.titleScreen`＋`[titlescreen]` で専用画面 |
| **セーブ / ロード / 設定 / 履歴** | クラシックメニュー (`menu.ts`) | カード式 3×2 セーブ/ロード、グループ化設定、2 カラム履歴 (`mmenu.ts`) |
| **CG ギャラリー** | 自作または `sys.gallery()` | `KagOptions.gallery` で自動生成＋全画面鑑賞 (`mtitle.ts`) |

すべてのモダン UI の開閉・ホバー・選択演出は 120〜220 ms のイージング付きアニメーションで動作し、仮想クロック駆動のためヘッドレス検証でも V8 / `tsint` 間でフレーム単位に一致します。

## フル HD (1920×1080) & 任意解像度の比率スケーリング

Noiria `v0.2.0` 以降、`game.json` で指定した論理解像度（`width` / `height`）に合わせて KAG UI 全体が自動で比率スケーリングされます。

- 基準解像度 `1280×720` に加え、**フル HD (`1920×1080`)** やその他の任意解像度でも、メッセージ帯・フォントサイズ・話者名プレート・中央選択肢ボタン・常設システムボタン・タイトル画面・セーブ/ロードカード・設定・バックログ・CG ギャラリーのレイアウト比率が破綻しません。
- 高解像度作品へ移行する際も、UI の座標や余白をすべて手動で書き直す必要はありません。

## モダン UI の設定例 (`main.ts`)

同梱デモ「星待ちの放課後」（`games/demo/main.ts`）の実際の設定です。

```ts
import { KagPlayer } from "noiria:kag";

const player = new KagPlayer({
  charaLayerCount: 2,
  autoWaitMs: 1800,
  ui: "modern",
  systemButtons: true,
  title: { storage: "title.ks", target: "*menu" },
  titleScreen: {
    name: "星待ちの放課後",
    subtitle: "— 流星群の夜まで、あと五日 —",
    tagline: "A STARGAZING ROMANCE ADVENTURE",
    version: "Ver 1.0.0　　© 2026 星待ち天文部",
    menu: [
      { label: "START", sub: "はじめから", target: "*start_game" },
      { label: "CONTINUE", sub: "つづきから", action: "continue" },
      { label: "GALLERY", sub: "おまけ", action: "gallery" },
      { label: "CONFIG", sub: "設定", action: "config" },
      { label: "EXIT", sub: "終了", action: "exit" },
    ],
  },
  gallery: [
    { flag: "endHinata", image: "assets/cg/cg_hinata.png", title: "ひなたEND「いちばん近くの一等星」" },
    { flag: "endShiori", image: "assets/cg/cg_shiori.png", title: "しおりEND「来年の星も、あなたと」" },
    { flag: "endNormal", image: "assets/cg/cg_meteor.png", title: "ノーマルEND「三人の観測記録」" },
  ],
  sound: { click: "click.wav" },
});

await player.run("title.ks");
```

## 専用タイトル画面 (`KagOptions.titleScreen` + `[titlescreen]`)

![タイトル画面](/images/demo/title.png)

シナリオ側で背景と BGM を出してメッセージ窓を隠し、`[titlescreen]` を呼ぶだけでタイトル画面が表示されます。

```kag
*menu|タイトルメニュー
[cm]
[name]
[layopt layer=message0 visible=false]
[sysbar visible=false]
[autosave enabled=false]
[image layer=base storage=title_bg.png]
[playbgm storage=title.wav volume=70]
[titlescreen]
```

### `titleScreen.menu` の項目プロパティ

| プロパティ | 説明 |
| --- | --- |
| `label` | 大きな英字ラベル（例: `"START"`） |
| `sub` | 添える小さな和文ラベル（例: `"はじめから"`） |
| `action` | 組み込み動作: `"continue"`（セーブ無し時は自動で無効・`NO DATA` 表示）/ `"gallery"` / `"config"` / `"exit"`（確認ダイアログつき） |
| `target` / `storage` | 選択時のシナリオジャンプ先（`action` 未指定時） |
| `exp` | 選択時に評価する式 |

## 中央選択肢ボタン (`KagOptions.choices`)

![選択肢画面](/images/demo/choices.png)

```ts
new KagPlayer({
  ui: "modern",
  choices: { style: "buttons" }, // modern の既定は "buttons"、classic は "inline"
});
```

`"buttons"` を選ぶと、`[s]` で停止した時点の `[link]` 群を画面中央の縦並びボタンに変換します。

- シナリオ側の `.ks` は書き換え不要です。
- `[link]` の前に書いた地の文はメッセージ帯に残り、リンク内のテキスト（先頭の空白・`▶` は自動除去）がボタンラベルになります。
- `exp=` 付きリンクやキーボード上下＋Enter 操作にもそのまま対応します。

## 常設システムボタン (`systemButtons`)

`systemButtons: true`（または `{ items?, color?, textColor? }`）で、メッセージ表示中にワンクリックで使えるボタン列を常設します。

- 標準項目: `qsave` / `qload` / `save` / `load` / `auto` / `skip` / `log` / `menu`
- クリック待ち・文字送り中・`[s]` 停止中のいずれでも押せます。
- `AUTO` / `SKIP` が ON の間はアクセント色で強調され、右上にモードバッジが表示されます。
- メッセージ非表示時や `[layopt visible=false]`、`[sysbar visible=false]` では連動して隠れます。

## セーブ / ロード・バックログ・コンフィグ

### セーブ / ロード（30 枠 + オート / クイック）

- **スロット構成**: 1 ページ 6 枠（3 列 × 2 行のカード）× 5 ページ = **30 枠** に加え、専用の **A（オートセーブ）** / **Q（クイックセーブ）** ページを備えます。
- 各カードにサムネイル・保存日時・章名（ラベルの `|` 以降）・本文冒頭を表示します。
- サムネイルはタイトル画面などの待ち時間に別スレッドで先読み（`prefetchSaveThumbs`）されるため、初回オープンも快適です。
- 上書き・ロード・削除（× ボタン）・タイトルへ戻る・ゲーム終了は確認ダイアログ付きです。

### バックログ

- 話者名（左カラム）と本文（右カラム）の 2 カラム表示。
- ボイスが紐づく行はクリックでボイスを再再生できます。
- `[hr]` で区切り線を挿入でき、直近 30 件はセーブデータにも保存されます。

### コンフィグ（設定）

「SOUND / TEXT / SYSTEM」のグループで構成され、変更は即時反映＋`sf.config` に自動保存されます。

- **SOUND**: BGM / SE / ボイス音量（0〜100、10 刻み）
- **TEXT**: 文字速度（遅い 20 / 普通 35 / 速い 60 / 瞬間 0 cps）、オート待ち時間（短 800 / 普通 1800 / 長 3200 ms）、未読もスキップ（ON / OFF）
- **SYSTEM**: メッセージ窓の濃さ（0〜100%）、「初期設定に戻す」

## CG ギャラリー (`KagOptions.gallery`)

![CG ギャラリー](/images/demo/gallery.png)

`KagOptions.gallery` に配列を渡すだけで「おまけ」ギャラリーが完成します。

```ts
gallery: [
  { flag: "endHinata", image: "assets/cg/cg_hinata.png", title: "ひなたEND「いちばん近くの一等星」" },
]
```

- システム変数 `sf.<flag>` が真なら CG サムネイルとタイトルを表示し、偽なら鍵付きの未解放カードを表示します。
- 解放済みカードをクリックすると全画面表示になり、もう一度クリック（または `Esc` / 右クリック）で戻ります。
- シナリオ内から直接ギャラリーを開く場合は `[eval exp="sys.gallery()"]` も使えます。
