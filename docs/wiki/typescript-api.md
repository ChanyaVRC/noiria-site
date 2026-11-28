# TypeScript API & スクリプトエンジン

Noiria は `.ks` シナリオの裏側で **TypeScript** がネイティブコアを直接駆動するアーキテクチャです。通常のノベル制作では `noiria:kag` の `KagPlayer` を使い、カスタムミニゲームや独自演出を組みたい場合は `noiria:api` を直接叩けます。

## エントリポイント (`main.ts`) と組み込みモジュール

ゲームディレクトリの `game.json` で指定した `main`（既定 `main.ts`）が起動時に実行されます。エンジンバイナリには 2 つの仮想モジュールが埋め込まれています。

- **`noiria:kag`**: `KagPlayer`、`KagOptions`、`parseScenario` などのシナリオフレームワーク
- **`noiria:api`**: レイヤ・テキスト・トランジション・音声・動画・入力・セーブ I/O の低レベル API

エディタ（VS Code 等）で型補完を得るには、`tsconfig.json` で `"noiria:*"` を `runtime/noiria.d.ts` へマッピングします。

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "paths": {
      "noiria:*": ["../runtime/noiria.d.ts"]
    }
  }
}
```

## `noiria:api` モジュール一覧

`noiria:api` はすべてのネイティブ ops を型安全にラップしています。

### `layer` — レイヤ操作・画像・パネル・Tween

- `layer.create(kind?: "image" | "text"): number` / `layer.free(id)`
- `layer.loadImage(id, path, page?)` / `layer.loadImageEx(id, path, opts, page?)`（`clip` / `flipH` / `flipV` / `grayscale`）
- `layer.loadImageScaled(id, path, w, h, page?)` / `layer.loadSaveThumb(id, slot, page?, w?, h?)`
- `layer.panel(id, spec: PanelSpec, page?)` — 角丸・縦横グラデーション・ランプ・枠線・ソフトシャドウ付きパネルを描画
- `layer.fill(...)` / `layer.msgbox(...)` / `layer.blitImage(...)` / `layer.copy(...)` / `layer.backlay(id?)`
- `layer.set(id, { x?, y?, z?, opacity?, visible? }, page?)`
- `layer.move(id, { toX?, toY?, toOpacity?, timeMs, accel? }, page?)` / `movePath` / `movePathByDistance` / `cancelMove` / `moveSkip` / `moving`
- `layer.setCrop(id, w, page?)` / `layer.cropTo(id, w, timeMs, accel?, page?)`（左端からの可視幅アニメーション）

### `text` — テキスト描画・レイアウト

- `text.style(id, style: TextStyle)`（`fontFamily`, `fontSize`, `lineHeight`, `color`, `outlineColor`, `outlineWidth`, `boxW`, `boxH`, `marginX`, `marginY`, `align`）
- `text.print(id, segments: Segment[], append, cps)` — 戻り値 `{ total, added }`
- `text.reflow(id)` / `text.complete(id)` / `text.isDone(id)` / `text.clear(id)` / `text.rects(id): GlyphRect[]`

### `trans` — 画面トランジション

- `trans.begin({ method: "crossfade" | "universal" | "scroll", timeMs, rule?, vague?, from?, stay? })`
- `trans.wait(): Promise<void>` / `trans.skip()`

### `audio` — ストリーミング音声制御

チャンネル名は `"bgm" | "bgm2" | "voice" | "se0".."se15"`（`"se"` は `"se0"` の別名）。

- `audio.play(ch, path, { loop?, volume?, fadeInMs?, startMs?, paused? })`
- `audio.stop(ch, fadeOutMs?)` / `audio.pause(ch)` / `audio.resume(ch)`
- `audio.volume(ch, v)` / `audio.fadeTo(ch, v, ms, then?: "none" | "stop" | "pause")`
- `audio.isPlaying(ch)` / `audio.position(ch)` / `audio.isFading(ch)` / `audio.isFinished(ch)` / `audio.waitEnd(ch)`

### `video` — 動画再生・フレーム制御

- `video.play(layerId, path, loop?)` / `video.playAt(layerId, path, loop, frame, positionMs)` / `video.stop()`
- `video.open(...)` / `video.prepare(...)` / `video.prepareOpened(layerId)` / `video.playPrepared(layerId)`
- `video.pause()` / `video.resume()` / `video.rewind()` / `video.isPlaying()` / `video.isPaused()` / `video.waitEnd()`
- `video.seekFrame(target)` / `video.seekPosition(positionMs)`
- `video.setPeriodEvent(frame)` / `video.cancelPeriodEvent()`
- `video.setSegmentLoop(start, end)` / `video.cancelSegmentLoop()`
- `video.takeEvent(kind)` / `video.generation()`

### `sys` & `input` — システム・セーブ・入力

- `sys.log(msg, level?)` / `sys.now()` / `sys.wait(ms)` / `sys.quit()` / `sys.title(t)`
- `sys.readText(rel)` / `sys.exists(rel)`
- `sys.saveWrite(slot, json)` / `sys.saveRead(slot)` / `sys.saveList()` / `sys.saveDelete(slot)`
- `sys.screenshot(slot)` / `sys.thumbCapture(w?, h?)` / `sys.thumbSave(slot)` / `sys.dateString()`
- `sys.prefetchSaveThumbs(w, h)` / `sys.prefetchImagesScaled(paths, w, h)`
- `sys.quake(ax, ay, ms)` / `sys.quakeStop()`
- `input.on(handler)` / `input.onWindowClose(handler)` / `input.waitFor(pred)` / `waitAdvance()` / `waitClick()`

## `KagPlayer` の主なメソッド・オプション

```ts
import { KagPlayer } from "noiria:kag";

const player = new KagPlayer({
  scenarioDir: "scenario",
  charaLayerCount: 2,
  ui: "modern", // "classic" | "modern"
  choices: { style: "buttons" }, // "inline" | "buttons"
  systemButtons: true,
  autoWaitMs: 1800,
  title: { storage: "title.ks", target: "*menu" },
  titleScreen: { /* ... */ },
  gallery: [ /* ... */ ],
  sound: { hover: "hover.wav", click: "click.wav" },
});

await player.run("title.ks");
```

`KagPlayer` インスタンスは `.ks` の `[eval]` / `[iscript]` からも `kag`（および後方互換の `sys.player`）として参照でき、`kag.trigger("name")` による `[waittrig]` 発火、セーブ/ロード操作、トースト表示などが可能です。

---

## スクリプトエンジン選択（`tsint` vs `v8`）

Noiria は 2 つの TypeScript 実行エンジンを切り替えて動かせます。ネイティブ ops（`EngineState`）は両エンジンで完全に共用されているため、ゲーム側のコードを変えずに動作します。

| エンジン | 実装 | 既定の用途 | 特徴 |
| --- | --- | --- | --- |
| **`tsint`** | 完全自作 TypeScript インタプリタ ([`ChanyaVRC/tsint`](https://github.com/ChanyaVRC/tsint) `v0.2.0`) | **配布ビルド (`dist`) の既定** | `#![forbid(unsafe_code)]`・V8 / tokio 非依存。`v0.2.0` で **3.15 倍高速化**・`ObjData` 120→64B / ピークライブヒープ **-30.5%**、GC ルート保護・組み込み `instanceof`・反復的 `Drop`・`set_random_fn`・再帰/確保上限など堅牢化済み。単体バイナリがさらに小型 |
| **`v8`** | `deno_core` (V8) + `deno_ast` | 開発ビルドの既定 | 既存の参照実装。並走検証やフル JS 機能の確認に利用 |

### 切り替え方法

1. **CLI 引数（最優先）**:
   ```powershell
   cargo run -p noiria-app -- games/demo --engine tsint
   cargo run -p noiria-app -- games/demo --engine v8
   ```
2. **`game.json`**:
   ```json
   {
     "engine": "tsint"
   }
   ```

### 両エンジンの一致検証

Noiria のテストスイートには、同じ `.ks` シナリオを V8 と `tsint` で実行して `EngineState` の ops 呼び出し列が完全一致するかを比較する `tag_harness` テスト、および `--autotest-script --autotest-fast` で生成される全 PNG が一致する回帰検証が組み込まれています。

::: tip 配布ゲームでの `tsint` 互換のコツ
配布ビルドは `tsint` で動くため、カスタム TypeScript を書くときは開発中にも `--engine tsint` で動作確認しておくと安心です。
:::
