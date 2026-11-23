# KAG 互換タグ一覧リファレンス

Noiria の `.ks` パーサおよび `KagPlayer`（`runtime/kag/`）は、KAG3 標準タグ全 161 種のうち **151 タグに対応**（対象外 10 種は明示警告＋no-op）しており、さらに **8 種の Noiria 独自拡張タグ** を提供しています。

> 出典: `ChanyaVRC/noiria` リポジトリの `docs/kag-tag-compat.md`

## 1. メッセージ表示・文字装飾・ウェイト（27 タグ）

| タグ | 主な属性・概要 |
| --- | --- |
| `l` | 行末クリック待ち（改行なし） |
| `p` | 改ページクリック待ち（自動クリアしない。続けて `[cm]` 等を記述） |
| `r` | 改行 |
| `cm` | 全メッセージレイヤをクリア |
| `ct` | 全メッセージレイヤをクリアし、カレントを `message0` に戻す |
| `er` | カレントメッセージレイヤのみクリア |
| `delay` | `speed=user\|nowait\|<ms>` で文字送り速度を設定 |
| `nowait` | 瞬間表示モード開始 |
| `endnowait` | 瞬間表示モード解除 |
| `ch` | `text=` の先頭 1 コードポイントのみを印字（サロゲートペア対応） |
| `ruby` | `text=` で直後の 1 テキスト出力にルビを表示 |
| `font` | `size=` `bold=` `color=0xRRGGBB` `edgecolor=0xRRGGBB` `face=` を部分適用（`shadow=` 非対応） |
| `resetfont` | 現在の文字装飾を `[deffont]` の既定値へ戻す |
| `deffont` | `[resetfont]` の戻り先となる既定文字装飾を更新（`face=` 含む） |
| `style` | 文字装飾＋カレントレイヤの `align=left\|center\|right` / `linespacing=`（signed px）を変更 |
| `resetstyle` | 文字装飾と行揃え・行間を `[defstyle]` の既定値へ戻す |
| `defstyle` | `[resetstyle]` の戻り先（文字装飾＋`align`/`linespacing`）を更新 |
| `locate` | `x=` `y=` で現在のペン位置を直接指定 |
| `indent` | 現在のペン X 座標を以降の折返し行頭として記憶 |
| `endindent` | `[indent]` を解除 |
| `autowc` | `enabled=` `ch=` `time=` で指定文字の直後に自動ウェイトを挿入 |
| `wc` | `n=` 文字分の時間待ち（`n × 1000 / 現在cps` ms） |
| `hch` | `text=` 縦中横（縦書き非対応のため平文フォールバック＋初回 warn） |
| `graph` | `storage=` でメッセージ本文内にインライン画像を挿入（1 グリフ扱い） |
| `ptext` | `layer=` `page=` `text=` `x=` `y=` で任意レイヤへ直接テキスト描画 |
| `wait` | `time=` ミリ秒待機（メニュー・バックログ表示中の時間は加算しない） |
| `resetwait` | wait 基準時刻をリセット（基準時刻保存のみ） |

## 2. メッセージレイヤ・バックログ（10 タグ）

| タグ | 主な属性・概要 |
| --- | --- |
| `position` | `layer=` `left=` `top=` `width=` `height=` `visible=` `frame=` `color=` `opacity=` `marginl=` `margint=` `marginr=` `marginb=` でメッセージ窓を設定 |
| `laycount` | `messages=N` でメッセージレイヤ数を変更（既定 1、上限 8） |
| `current` | `layer=message0..7` でカレントメッセージレイヤを切替 |
| `layopt` | `layer=` `page=` `visible=` `opacity=` `left=` `top=` `index=` を設定（前景・メッセージ両対応） |
| `hidemessage` | 全メッセージレイヤを一時非表示（次の左クリックで復帰） |
| `history` | バックログ記録の有効/無効を切替 |
| `hr` | 現在の段落を確定してバックログに区切り線を挿入 |
| `hact` | バックログ用ホットスポット（テキスト記録のみ。クリックアクション非対応） |
| `endhact` | `[hact]` ブロック終端 |
| `showhistory` | バックログ画面を開く |

## 3. 画像・アニメーション・トランジション・画面効果（17 タグ）

| タグ | 主な属性・概要 |
| --- | --- |
| `image` | `layer=` `page=` `storage=` `left=` `top=` `opacity=` `visible=` `clip="x,y,w,h"` `fliplr=` `flipud=` `grayscale=` |
| `freeimage` | `layer=` `page=` で画像レイヤを解放 |
| `pimage` | `layer=` `page=` `storage=` `clip=`（または `sx=` `sy=` `sw=` `sh=`）`dx=`/`x=` `dy=`/`y=` で部分画像を重ね描画 |
| `backlay` | `layer=`（省略時は全レイヤ）の表画面 (`fore`) を裏画面 (`back`) へコピー |
| `copylay` | `srclayer=` `destlayer=` `srcpage=` `destpage=` でレイヤ間コピー |
| `trans` | `method=crossfade\|universal\|scroll` `time=` `rule=` `vague=` `from=left\|right\|top\|bottom` `stay=` |
| `wt` | トランジション完了待ち |
| `stoptrans` | トランジションを即座に完了させて停止 |
| `move` | `layer=` `x=` `y=` `opacity=` `time=` `accel=` / 複数区間 `path=(x,y,o)...` `spline=true\|false` |
| `wm` | 全レイヤの `[move]` 完了待ち |
| `stopmove` | 全レイヤの `[move]` を目標値で即停止 |
| `quake` | `hmax=` `vmax=` `time=` で画面揺れ |
| `wq` | `[quake]` 完了待ち |
| `stopquake` | `[quake]` を即停止 |
| `animstart` | `layer=` `page=` `storage=xx.asd` `left=` `top=` で `.asd` 最小サブセットのフレームアニメを開始 |
| `animstop` | 指定レイヤの `[animstart]` を停止 |
| `wa` | `layer=` のフレームアニメーション終了待ち |

## 4. 選択肢・UI・クリック・スキップ制御（25 タグ）

| タグ | 主な属性・概要 |
| --- | --- |
| `link` | `target=` `storage=` `exp=` で選択肢リンク開始 |
| `endlink` | 選択肢リンク終端 |
| `s` | スクリプト停止（選択肢やボタンによるジャンプ要求まで待機） |
| `button` | `graphic=` `target=` `storage=` `exp=` `x=` `y=`（横 3 分割の正常/押下/ホバー画像ボタン、`[s]` 中のみ活性） |
| `checkbox` | `name=` `x=` `y=` で `f.`/`sf.` 変数をトグルするチェックボックス（`[s]` 中のみ活性） |
| `edit` | `name=` `length=` `x=` `y=` でテキスト入力欄を配置（`[s]` 中のみ活性、IME 非対応） |
| `commit` | フォーカス中の `[edit]` の内容を変数へ確定 |
| `input` | `title=` `prompt=` `initial=` `name=` でモーダル入力ダイアログを表示 |
| `ask` | `text=` `var=` で「はい/いいえ」確認ダイアログを表示（sourceforge 拡張） |
| `glyph` | `line=` `fix=` `left=` `top=` でクリック待ちカスタム画像を設定（`fix=false` はペン位置追従） |
| `click` | `storage=` `target=` でマウスクリック常設ジャンプフックを登録 |
| `cclick` | `[click]` フックを解除 |
| `wheel` | `storage=` `target=` でホイール入力常設ジャンプフックを登録 |
| `cwheel` | `[wheel]` フックを解除 |
| `timeout` | `time=` `storage=` `target=` でクリック待ち中のみ 1 回発火するタイマーを設定 |
| `ctimeout` | `[timeout]` の予約を解除 |
| `waitclick` | 左クリックを 1 回待つ |
| `waittrig` | `name=` のトリガ発火（`kag.trigger(name)`）を待つ |
| `locklink` | リンク・ボタン・クリック文章送りを一括ロック |
| `unlocklink` | `[locklink]` を解除 |
| `rclick` | `enabled=` `jump=` `call=` `storage=` `target=` で右クリック動作をカスタマイズ |
| `cancelskip` | スキップモードを強制解除 |
| `clickskip` | `enabled=` でクリックによるスキップ解除の可否を制御 |
| `nextskip` | 次の `[l]`/`[p]`/`[s]` の待ちを 1 回だけスキップ消費 |
| `cancelautomode` | オートモードを解除 |

## 5. フロー制御・変数・マクロ・スクリプト（19 タグ）

| タグ | 主な属性・概要 |
| --- | --- |
| `jump` | `storage=` `target=` へジャンプ |
| `call` | `storage=` `target=` をサブルーチン呼び出し |
| `return` | `[call]` / マクロから復帰 |
| `if` | `exp=` が真のときブロックを実行 |
| `elsif` | `if` に続く条件分岐 |
| `else` | いずれの条件も偽のときの分岐 |
| `endif` | `if` ブロック終端 |
| `ignore` | `exp=` が真のとき `[endignore]` まで読み飛ばす条件付きスキップ |
| `endignore` | `[ignore]` ブロック終端 |
| `macro` | `name=` でマクロ定義開始 |
| `endmacro` | マクロ定義終端 |
| `erasemacro` | `name=` のマクロ定義を削除 |
| `eval` | `exp=` を式として評価（出力なし） |
| `emb` | `exp=` の評価結果を本文へ埋め込み |
| `clearvar` | 通常変数 `f` を全消去 |
| `clearsysvar` | システム変数 `sf` を全消去（直後に既定設定と未読管理を再適用） |
| `iscript` | `[endscript]` までの生テキストを **TypeScript** として評価（TJS 非互換） |
| `endscript` | `[iscript]` ブロック終端 |
| `trace` | `exp=` を評価してデバッグログへ出力 |

## 6. セーブ・ロード・履歴スナップショット・システム（16 タグ）

| タグ | 主な属性・概要 |
| --- | --- |
| `save` | `place=` `ask=` で `save{N}` スロットへ保存 |
| `load` | `place=` `ask=` で `save{N}` スロットから復元 |
| `tempsave` | `place=`（`>=0` はディスク `temp{N}`、負数はメモリ）へ完全スナップショット保存（BGM 位置込み） |
| `tempload` | `[tempsave]` のスナップショットを復元 |
| `store` | `place=` で変数 `f` のみを `store{N}` へ保存（write-only） |
| `disablestore` | `enabled=` でセーブ/ロード系タグを一時禁止 |
| `copybookmark` | `src=` `dest=` でセーブスロット間コピー |
| `erasebookmark` | `place=` のセーブスロットファイルを実削除 |
| `record` | 現在位置を巻き戻し履歴リング（`trail`、上限 30 件）へ積む |
| `goback` | 直前の `[record]` 位置へ戻る（`trail` はセーブをまたいで永続化） |
| `startanchor` | `enabled=` で `[gotostart]` 用の専用アンカーを記録/破棄 |
| `gotostart` | `[startanchor]` で記録した位置へ戻る（アンカーは消費しない） |
| `locksnapshot` | ラベル通過時の自動スナップショット更新を凍結 |
| `unlocksnapshot` | `[locksnapshot]` を解除 |
| `title` | `name=` でウィンドウタイトルを設定 |
| `close` | 既読情報・`sf` を保存してアプリケーションを終了 |

## 7. 音声（BGM・SE）（23 タグ）

| タグ | 主な属性・概要 |
| --- | --- |
| `playbgm` | `storage=` `loop=` `volume=` で BGM 再生 |
| `stopbgm` | BGM を即時停止 |
| `fadebgm` | `volume=` `time=` で BGM 音量をフェード |
| `fadeinbgm` | `storage=` `time=` `loop=` `volume=` でフェードイン再生 |
| `fadeoutbgm` | `time=` でフェードアウト停止 |
| `fadepausebgm` | `time=` でフェードアウト後に一時停止（再生位置保持） |
| `pausebgm` | BGM を即時一時停止 |
| `resumebgm` | 一時停止中の BGM を再開（`fadepausebgm` 後は音量も復元） |
| `xchgbgm` | `storage=` `time=` `volume=` `loop=` で現 BGM とクロスフェード切替 |
| `bgmopt` | `volume=` をグローバル BGM 音量設定へ反映 |
| `setbgmstop` | 非ループ BGM の自然終端時に `storage=`/`target=` へジャンプ予約 |
| `clearbgmstop` | `[setbgmstop]` の予約を解除 |
| `wb` | `canskip=`（既定 true）で BGM フェード完了待ち |
| `wl` | `canskip=` で非ループ BGM 演奏終了待ち |
| `playse` | `storage=` `buf=0..15` `loop=` `volume=` で SE 再生 |
| `stopse` | `buf=` の SE を停止 |
| `ws` | `buf=` の SE 再生完了待ち |
| `fadeinse` | `storage=` `buf=` `time=` `loop=` `volume=` で SE フェードイン再生 |
| `fadeoutse` | `buf=` `time=` で SE フェードアウト停止 |
| `fadese` | `buf=` `volume=` `time=` で SE 音量フェード |
| `wf` | `buf=` `canskip=` で SE フェード完了待ち |
| `seopt` | `volume=` をグローバル SE 音量設定へ反映 |
| `entersebuf` | 受理して no-op（SE バッファ 0..15 は動的解決、sourceforge 拡張） |

## 8. 動画再生・イベント制御（14 タグ）

| タグ | 主な属性・概要 |
| --- | --- |
| `video` | `storage=` `layer=` `loop=` `frame=` `position=` `slot=0` で動画再生・厳密シーク |
| `wv` | `slot=0` の動画再生完了待ち |
| `stopvideo` | `slot=0` の動画再生を停止 |
| `openvideo` | `slot=0` `layer=` `storage=` `loop=` で動画を開く（再生・描画しない） |
| `preparevideo` | `slot=0` `layer=`（`storage=` 省略時は `openvideo` 済み素材）の開始フレームをプレビュー表示 |
| `playvideo` | `slot=0` `layer=` で準備済み動画を再生開始（`storage=` 指定時は即時再生） |
| `pausevideo` | `slot=0` の動画を一時停止 |
| `resumevideo` | `slot=0` の一時停止中動画を再開 |
| `rewindvideo` | `slot=0` の動画をフレーム 0 へ厳密シーク |
| `videoevent` | `slot=0` `frame=N` 到達時に 1 回発火する `period` イベントを予約 |
| `cancelvideoevent` | 未発火の `period` イベントを解除 |
| `videosegloop` | `slot=0` `start=N` `end=M` で区間 `[start, end)` を反復ループ |
| `cancelvideosegloop` | 区間ループを解除し通常再生を継続 |
| `wp` | `slot=0` `for=loop\|period\|prepare\|segLoop`（省略時は任意）の動画イベント待ち |

---

## Noiria 独自拡張タグ（8 タグ）

KAG3 標準には無い Noiria 固有のタグです。

| タグ | 概要 |
| --- | --- |
| `playvoice` | ボイスチャンネルで再生。次の送り操作で自動停止し、オート送りは終了を待つ |
| `stopvoice` | ボイス再生を停止 |
| `autowait` | オートモードの待ち時間（ms）を直接指定 |
| `screenshot` | セーブサムネイル用スクリーンショットを明示的に撮影 |
| `name` | `text=` で話者名プレートを表示（省略で非表示）。`[cm]`/`[er]` では消えない |
| `sysbar` | `visible=true\|false` で常設システムボタンの表示を切替 |
| `titlescreen` | `ui: "modern"` + `KagOptions.titleScreen` の専用タイトル画面を表示 |
| `autosave` | `enabled=true\|false` で選択肢地点の自動オートセーブを切替 |

## 対象外の KAG3 タグ（10 タグ）

以下の 10 タグは設計方針上対象外です（実行時は初回のみ理由を warn ログへ出力して no-op）。

- `loadplugin`: TypeScript の `import` が上位互換のため
- `mapimage` / `mapaction` / `mapdisable`: `.ma` 形式依存。`[button]` / `[link]` で代替
- `mappfont`: 自作 TTF ラスタライザによる都度描画のため不要
- `videolayer` / `clearvideolayer`: `[video layer=]` で代替済み
- `setbgmlabel` / `clearbgmlabel`: `.sli` ループチューナ形式非対応のため
- `cursor`: ヘッドレス検証不能かつ実利が薄いため

## KAG3 からの移植時の注意点（意味論差異）

| タグ | Noiria での挙動 |
| --- | --- |
| `iscript` | 本文は TJS ではなく **TypeScript** として評価されます |
| `wc` | クリック待ちではなく `n × 1000 / 現在cps` ms の時間待ち |
| `ignore` | 入力の一時無視ではなく、条件付きブロックスキップ |
| `clickskip` | クリックによるスキップ解除の可否制御 |
| `bgmopt` / `seopt` | 設定メニューと同じグローバル音量を書き換えます |
| `ask` | 「はい」領域以外のクリックは自動化ハング防止のため「いいえ」扱いで閉じます |
| `clearsysvar` | `sf` 全消去直後に設定既定値と未読管理を再適用します |
| `trans` | `layer=` は全画面トランジションへフォールバック、`scroll` の `stay=` は描画非区別 |
| `animstart` | `.asd` は `セル番号,graphic,wait` + `loop=` の最小サブセットのみ |
| `edit` / `input` / `ask` | 自作オーバーレイ実装のため IME 変換候補表示は非対応 |
