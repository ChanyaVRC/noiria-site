# シナリオ作成ガイド (.ks)

Noiria のシナリオは KAG3 互換の `.ks` 形式で記述します。文章をそのまま書き、演出や制御を `[タグ名 属性=値]` の形で差し込むスタイルです。

## 基本構文

- **通常テキスト**: そのままメッセージウィンドウに1文字ずつ表示されます（日本語禁則処理に対応）。
- **タグ**: `[タグ名 属性=値 ...]` または行頭 `@タグ名 属性=値 ...` の形式で書きます。値に空白を含む場合は `"..."` で囲みます。
- **コメント**: 行頭が `;` の行はコメントとして無視されます。
- **ラベル**: 行頭が `*ラベル名` または `*ラベル名|見出し` の行がジャンプ先・セーブの章名になります。

```kag
; これはコメントです
*ch1_start|第一章・放課後の天文部
放課後のチャイムが鳴り響く。[r]
窓の外には、秋の夕焼けが広がっていた。[p][cm]
```

## 改行・クリック待ち・クリア・話者名

| タグ | 意味 |
| --- | --- |
| `[r]` | 改行する |
| `[l]` | 行末クリック待ち（改行なし） |
| `[p]` | 改ページクリック待ち（**自動クリアしない**ため、続けて `[cm]` 等を書く） |
| `[cm]` | 全メッセージレイヤをクリアする |
| `[ct]` | 全メッセージレイヤをクリアし、カレントを `message0` に戻す |
| `[er]` | カレントメッセージレイヤのみクリアする |
| `[name text=ひなた]` | 話者名プレートを表示する（`[name]` で非表示） |

::: tip `[name]` の挙動
`[name text=...]` で設定した話者名は `[cm]` や `[er]` では消えず、明示的に別の名前へ変えるか `[name]`（`text` 省略）で消すまで維持されます。セーブ/ロード時も正しく復元されます。
:::

## 文字装飾・ルビ・ウェイト

```kag
[font size=32 color=0xffd97d bold=true]流星群[resetfont]の夜まで、あと五日。[r]
[ruby text=てんもんぶ]天文部[delay speed=80]の存続がかかっている。[delay speed=user][p][cm]
```

- `[font size= color=0xRRGGBB bold= edgecolor=0xRRGGBB face=]` / `[resetfont]` / `[deffont]`
- `[style align=left|center|right linespacing=]` / `[resetstyle]` / `[defstyle]`
- `[ruby text=ルビ]`（直後の 1 テキスト出力にルビを振る）
- `[delay speed=user|nowait|<ms>]`、`[nowait]`〜`[endnowait]`
- `[autowc enabled=true ch="、。" time=250]`（句読点ごとの自動ウェイト） / `[wc n=5]`

## 背景・立ち絵・トランジション

背景は `layer=base`、立ち絵は `layer=0`, `layer=1`, ...（`KagOptions.charaLayerCount` で確保）に配置します。

```kag
; 1. 表画面を裏画面へコピー
[backlay]
; 2. 裏画面に背景と立ち絵を読み込む
[image layer=base page=back storage=clubroom.png]
[image layer=0 page=back storage=hinata_smile.png left=390 top=60]
; 3. クロスフェードで切り替え、完了を待つ
[trans method=crossfade time=600]
[wt]
```

### 主な画像・演出タグ

- **画像読み込み**: `[image layer=0 storage=hinata_normal.png left=390 top=60]`
  - 拡張属性として `clip="x,y,w,h"`、`fliplr=true`、`flipud=true`、`grayscale=true` に対応。
- **画像解放**: `[freeimage layer=0 page=back]`
- **トランジション (`[trans]`)**:
  - `method=crossfade`: クロスフェード
  - `method=universal rule=wipe.png vague=96`: ルール画像トランジション（`assets/rule/`）
  - `method=scroll from=left|right|top|bottom`: スクロールワイプ
- **移動・フェードアニメーション (`[move]` / `[wm]`)**:
  ```kag
  ; 単区間移動（accel: 0=線形, >0=加速, <0=減速）
  [move layer=0 x=140 y=60 opacity=255 time=400 accel=-2]
  [wm]

  ; 複数点パス（spline=true で自然三次スプライン補間）
  [move layer=0 path=(200,80,255)(360,40,255)(480,60,255) time=900 spline=true]
  [wm]
  ```
- **画面揺れ**: `[quake hmax=10 vmax=6 time=400][wq]`

## 選択肢・ラベル・ジャンプ・サブルーチン

`[link]`〜`[endlink]` で選択肢を並べ、`[s]` で入力待ちに入ります。

```kag
*ch1_choice|月曜・役割分担
俺は──[r]
[link target=*ch1_with_hinata]　▶ ひなたと一緒にチラシを配る[endlink][r]
[link target=*ch1_with_shiori]　▶ 先輩と一緒に望遠鏡を整備する[endlink]
[s]

*ch1_with_hinata|月曜・チラシ配り
[cm]
[eval exp="f.hinata = (f.hinata ?? 0) + 1"]
「ひなた、チラシ配り手伝うよ」[p][cm]
[jump storage=ch2.ks target=*start]
```

- 選択肢が出た `[s]` 地点では、自動的に **オートセーブ枠 (`auto`)** へ保存されます（`[autosave enabled=false]` で抑制可能）。
- `ui: "modern"`（または `choices: { style: "buttons" }`）では、同じ `[link]` 記述のまま画面中央のボタン選択肢として自動表示されます。
- サブルーチン呼び出しは `[call storage=common.ks target=*sub]` と `[return]` を使います。

## 変数（`f.` / `sf.` / `tf.`）と条件分岐

| プレフィックス | スコープ・保存先 | 主な用途 |
| --- | --- | --- |
| `f.` | 通常変数（セーブスロットごとに保存） | 好感度、ルート分岐フラグ、所持品 |
| `sf.` | システム変数（`sys.json` に全スロット共通保存） | クリア済みエンド、CG ギャラリー解放フラグ |
| `tf.` | 一時変数（セーブされない） | マクロ内・計算用の一時値 |

```kag
[eval exp="f.score = (f.score ?? 0) + 10"]
現在のスコアは [emb exp="f.score"] 点です。[p][cm]

[if exp="f.hinata >= 2"]
  [eval exp="sf.endHinata = true"]
  [jump target=*end_hinata]
[elsif exp="f.shiori >= 2"]
  [eval exp="sf.endShiori = true"]
  [jump target=*end_shiori]
[else]
  [eval exp="sf.endNormal = true"]
  [jump target=*end_normal]
[endif]
```

TypeScript の式を直接書きたい場合は `[iscript]`〜`[endscript]` も利用できます（TJS ではなく TypeScript として評価されます）。

## マクロ

繰り返し使う演出パターンは `[macro name=...]`〜`[endmacro]` で定義します。`%属性名|既定値` で引数を展開できます。

```kag
; 改ページ＋クリアの短縮マクロ
[macro name=np]
[p][cm]
[endmacro]

; 場面転換マクロ（立ち絵を全員下げて背景切替）
[macro name=scene]
[cm]
[name]
[backlay]
[image layer=base page=back storage=%bg]
[freeimage layer=0 page=back]
[freeimage layer=1 page=back]
[trans method=%method|crossfade rule=%rule|wipe.png vague=96 time=%time|900]
[wt]
[endmacro]

; 呼び出し側
[scene bg=rooftop.png method=universal rule=stars.png time=1200]
星が、降りそうなくらい近い。[np]
```

::: tip マクロ定義の置き場所
ゲームの起動直後に必ず通過するファイル（例: `title.ks` の先頭）に共通マクロをまとめておくと、ロード後も定義済みの状態で安定して利用できます。
:::

利用可能な全 151 タグと拡張タグの詳細は [KAG 互換タグ一覧](./tag-reference) をご覧ください。
