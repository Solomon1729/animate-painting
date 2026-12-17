# MODULES.md — HTML分割の対応表

2026-10-03に `action-maker-v19-layer-tree.html`（2026-10-08に`index.html`へ改名）を、挙動を変えずに分割した。`src/manifest.json` の順序が評価順であり、`tools/build.js` が同順で結合する。生成物の `index.html` は手編集しない。

| 断片 | 内容（主な関数・グローバル） |
|---|---|
| `src/document-prefix.html` | `<!DOCTYPE html>` から `<style>` 開始タグまで |
| `src/styles.css` | アプリ全体のCSS |
| `src/document-before-script.html` | CSS終了タグから `<script>` 開始タグまでのHTML本体・UI要素 |
| `src/js/00-bootstrap.js` | DOM取得、Canvas、共通定数、`emo` |
| `src/js/01-limits.js` | **上限の設定**（台帳Z-253）：`LIM`（描画・ブロック・テクスチャ・ピン・取り消し・キャンバス・書き出し）、`limOr(k)`（0＝無制限）、`limSave`、⚙動作の入力欄と「既定に戻す」。保存先`am_limits` |
| `src/js/10-motion.js` | 動き定義 `K`/`WN`/`WV`、アクター初期状態、`add`、統合の描画用の一時変数`drawOnly`・`MGR`（台帳Z-157） |
| `src/js/20-adjustments.js` | 色調整・質感 `ensureAdj`/`ensureLF`、`adjSource`、`adjUi`、`lfUi`、**仮表示の解像度の自動調整`adjPrevCap`・出力バッファ`adjOut`・色調整の核`adjColorGen(S,p,…)`（読み取り元と書き込み先を分けた。台帳Z-236）** |
| `src/js/30-actors-and-drawing.js` | 画像設定、特殊アクター、配置・描画 `fit`/`img`/`draw`、白紙の大きさ`BLS`/`blankDims`/`addBlank`・範囲表示`drawBlankHint`（台帳Z-117・Z-118・Z-126）、削除時の参照外し`unlinkRefs`、統合の描画に合わせた`fit`/`img`/`draw`の分岐（`MGR`・`drawOnly`。台帳Z-157） |
| `src/js/40-masks.js` | マスク描画 `maskedImg`/`stroke`/`paintFrame`（統合の描画中は背景・補助表示を描かない。台帳Z-157） |
| `src/js/50-physics.js` | 毎フレームのループ `loop` だけ（旧・簡易の物理は台帳Z-197で消した。ファイル名は読み込み順と台帳の参照のため残す） |
| `src/js/51-phys-engine.js` | **物理エンジン`PHE`**（台帳Z-167・Z-183。DOM・`AC`に触れない純JS）：剛体（円・箱・多角形・平面・円弧レール）・回転・静止／動摩擦・反発・拘束（紐・棒・ばね・ピン・滑車＝多点の紐）・力場（一様・力・電場・磁場・中心力・抵抗・クーロン・万有引力）・イベント時刻（衝突の直前・領域の境界）・**衝突の連鎖`impactWaves`**。表（レジストリ）`SHP`・`FLD`・`JNT`・設定`DEF` |
| `src/js/52-phys-scenario.js` | **測定・答え合わせ部`PHS`（旧称：シナリオ層）**（台帳Z-168）：式の評価器（`eval`なし）`FN`・検証`validate`（日本語のエラー・`KEYS`表）・変換`build`・実行`session`/`run`・測定の表`BP`/`JP`/`WP`・集計`RED`・答え合わせ`ask`・`checks`・`events`・**ルール`rules`**（`RULE_OPS`。台帳Z-178）・掃引`sweep`・あてはめ・プロトタイプ`template`。DOMなし |
| `src/js/53-phys-run.js` | **アプリへの接続**（台帳Z-172）：`SCN`（永続：実験・条件・表示・つなぎ）・`RUN`（実行状態）・固定刻みの時計`TIME.DT=1/120`・`scnEdit`（検証して失敗なら元へ）・`scnSetSource`・保存／Undo・物理タブUI・絵（アクター）とのつなぎ・ルールの知らせ`scnLogs`；**人の手（台帳Z-185）**＝`scnPtrDown/Move/End`・`scnHook`（入力の記録`RUN.inp`を刻みの直前に入れる）・`scnPlaceActor`・`scnWatch`/`scnArtRefresh`（絵の編集→物体の形）・🎬メニューの物理項目`scnMenuSync` |
| `src/js/54-phys-render.js` | **物理の描画`PHR`**（台帳Z-171）：拘束・軌跡・ストロボ・ベクトル（v・a・mg・N・f・T・F弾・F場・合力）・磁場・電場・グラフ |
| `src/js/55-phys-samples.js` | **生成物**（`src/phys/samples/*.json`から`node tools/build.js`が作る。直接編集しない）：`PHYS_SAMPLES` |
| `src/js/56-phys-art.js` | **絵→物理**（台帳Z-177）：描いた線→凸の多角形の地形`artTerrain`、絵→円・箱・多角形の物体`artBody`、`ART.last`（直近の寸法）、**絵に物理を付ける標準のUI（台帳Z-197）**：絵ごとのつまみ`artPropsUi`（質量・反発・摩擦・初速・当たり判定）・役割ボタン（動く／固定／地形／外す。1つの絵の役割は1つ）・まわり`artWorldUi`（床・左右の壁・天井）・メニュー🌍`#mPhArt`・旧作品の`l.phys`の置き換え`artMigrateOld` |
| `src/js/57-phys-demos.js` | **お絵かき×物理のデモ**`ARTDEMOS`（c〜h：描いた丘・絵のふりこ・ばね・ドミノ・ニュートンのゆりかご・積み木くずし） |
| `src/js/581-phys-devices.js` | **装置の表`PHDEV`**（台帳Z-210。DOMなし）：球・箱・板・坂・床・ふりこ・ばね振り子・荷電粒子・電場・磁場を、物体／つなぎ／力場の断片＋つまみとして持つ。`expand(s,id,pos,opt)`が実験に足す（名前の衝突を避ける・つまみは条件へ）。命令`addDevice`が使う |
| `src/js/58-phys-api.js` | **窓口`PHAPI`**（台帳Z-178。DOMなし）：型つき部品表`catalog()`・足し忘れ検査`coverage()`・命令`OPS`・純粋な`apply`/`applyAll`・アプリの`exec`・`listen`。ビジュアルプログラミングの入口 |
| `src/js/59-timelapse.js` | **タイムラプス`TL`**（台帳Z-192。DOMなし）：操作の手順（手順書`script`＝`{v:1,id,title,about,steps:[…]}`。未知のキーは捨てず保つ）を、作る・再生する・文章にする部品。ドライバ表`drv`（`note`説明／`phys`＝`PHAPI.OPS`の命令／`ui`＝画面の部品の操作／`gesture`＝キャンバスをなぞる＝見せるだけ）に1行足せば種類が増える。`fromScenario(sc)`＝物理の実験→命令の列（全サンプルを命令だけで組み立て直せる）、`player`（時計は外から`tick(dt)`。auto／recorded／manual・速さ0.25〜32倍・戻る＝先頭から静かに再生し直す。**`lead`**＝ブロックが置かれる動きの間、舞台の変化を待つ：`pre`→待つ→適用→`step`。飛ぶ・戻るは待たない。台帳Z-196）、`layout(script)`（**組み立て台の場所**：手順→幅12の台の上のブロック`{i,x,y,w,kind}`。時間順に積むので浮かない・重ならない。物体＝塔・つなぎ＝橋・測定／答え合わせ＝幅6・実行＝幅12）、`blk.s`（ブロックの短い見出し）、`toText`（操作手順書）・`edit`（字幕・削除・移動・切る）・`recorder`（連続操作の併合）・`pureHost`/`replay`（PHAPIだけで再現。検査用）。`TL.busy`＝再生中は自動保存・記録を止める旗 |
| `src/js/60-input-state.js` | ポインター座標・入力状態の共通ヘルパー |
| `src/js/70-layers.js` | レイヤー `LAYERS`、可視・ロック判定、ツリーUI `layUi` |
| `src/js/80-pointer-events.js` | ヒット判定、ドラッグ、ズーム、Canvasポインターイベント |
| `src/js/90-ui.js` | 動きUI、選択 `setSel`、チップ、フレーム、配置UIのイベント |
| `src/js/100-background-and-export.js` | 背景 `BG`、録画・通常書き出し |
| `src/js/110-pen-and-text.js` | ペン `base`/`pen`、画面→ペン層の位置対応`penXY`（台帳Z-124）、文字、調整・質感UIイベント |
| `src/js/112-imgops.js` | 画素処理の部品`IO`（Canvas・状態に触れない純粋関数。**ジャギー修正`IO.jaggy`/`IO.jaggyScale`＝台帳Z-180**）：箱ぼかし・ガウス`IO.box`/`IO.gauss`、ガイデッドフィルタ`IO.guided`、押し引き法の穴埋め`IO.pushPull`・その核`IO.pullPush`（小さい絵で広げて拡大する穴埋め用）、高速ガイデッドフィルタ（4チャンネル）`IO.guidedRGBA`（台帳Z-156）、粒状ノイズ`IO.noise`、自動選択の連結成長`IO.flood`（Lab・メドイド色）、輪郭の強さ`IO.edge`、最短経路`IO.dijkstra`・再開できる最短経路`IO.liveWire`（台帳Z-151）、外周の頂点列化`IO.trace`・間引き`IO.dp`（台帳Z-86・Z-87・Z-138・Z-142・Z-145） |
| `src/js/115-pen-assist.js` | ペンの補正（台帳Z-108）：点列の当てはめ（直線`paFitLine`・円弧`paFitArc`・始点終点固定のベジェ`paFitBez`、形の選択`paShape`）、なぞり中の仮表示`paPreview`（ペン層の解像度で描く`paRasterPreview`）、離した時に一度だけ描く`paCommit`。始点は固定、直線の終点は指の位置（台帳Z-257）。`PA`（強さ・曲線の種類）、`paOn()`（0なら従来経路） |
| `src/js/120-warp.js` | 歪みの処理・焼き込み、歪み用定数`WBC`、ブラシのメッシュ`wbDab`/`meshWarp`/`warpInc`、ピン`pinPass`、ブラシ操作`wbDown`/`wbMove`/`drawBrushRing` |
| `src/js/130-gif.js` | GIFエンコーダ、GIF/テキスト/ぼかしイベント |
| `src/js/140-controls.js` | スライダーの±ボタンと数値入力、縦距離スクラブ・吸着`scrubBind`（台帳Z-88） |
| `src/js/150-blur.js` | 範囲ぼかし・範囲選択、マスク表示、ピン描画 |
| `src/js/160-still-export.js` | 高解像度静止画書き出し `snapImg`（PNG/JPEG/PDF）、PDF生成（外部ライブラリなし）`pdfFromCanvas`/`zlibDeflate`/`outPdf` |
| `src/js/170-undo.js` | Undo/Redo `snap`/`restore`/`pushUndo`、`SKIP` |
| `src/js/180-project-io.js` | 保存・読込 `ser`/`loadProj`/`saveProj`、自動保存、**版番号・移行・未知のキーの保持`PROJ`/`projMigrate`/`projUnknown`/`projReset`**（五基盤P0。台帳Z-166。新しい版の自動保存は`am_auto_newer`） |
| `src/js/190-hints-and-demos.js` | ヒント、サンプル生成 `demoA`/`demoB` |
| `src/js/200-warp-ui.js` | 歪み選択・歪みUI（ブラシ/ピンの切替`wmUi`、ブラシ設定`wbUi`）、エフェクト全消去 |
| `src/js/210-performance.js` | 処理品質の自動調整 `perfTick`/`setLvl` |
| `src/js/220-parts.js` | 切り抜きのコピー・切り取り・貼り付け（調整込み。Z-83。共通部品`makeClip`/`clipToObj`、穴の空け方`ptHole`・貼る位置`ptPos`・切った跡の穴埋め`ptFill`。Z-143・Z-144）、範囲マスク`partMask`（高解像度`_hm`優先・輪郭に合わせる）、トレイ、切り出し用Canvas`boxCv(l,{adj,full})`、「このオブジェクトだけ保存」`pexp`（PNG/PDF。ボタンは背景・出力タブ。台帳Z-235） |
| `src/js/223-selection.js` | 選択の強化（台帳Z-87・Z-127・Z-142・Z-145）：作業コピー`selPic`、高解像度選択マスク`l._hm`（`selSet`/`selPlane`/`selCombine`）、自動選択`selWand`、マグネット`magInit`/`magWire`/`magFlush`/`magPump`/`magPath`/`magClose`、輪郭に合わせる`selSnap`（`partMask`から）、輪郭の編集`polyLoad`/`polyDown`/`polyMove`/`polyRaster`、分割`spTake`/`spDone`、明暗の傾き`gdFit`/`gdApply`、重ね描き`selOverlay`、状態`SEL`・道具フラグ`pwand`/`pmag`/`ppoly` |
| `src/js/225-commit.js` | 確定`cmCommit`（色調整・質感を絵に焼き込み）、レイヤーとして保存（シート`cmSheet`・`cmPlace`・範囲の切り抜き`cmCover`/`cmClip`）、色を合わせる`cmMatch`（Lab・Reinhard法）、UI`cmUi`（台帳Z-83〜Z-85） |
| `src/js/226-merge.js` | 統合（レイヤー内／下のレイヤーと／表示中を全部。台帳Z-157）：親子まとめ`mgFamily`、動きの無い姿で対象だけを透明な紙へ描く`mgRender`（`drawOnly`・`MGR`・一時の`Z`/`hk`/`adjHQ`）、置き換え`mgMerge`、ボタン`#lymg`/`#lymd`/`#lyma` |
| `src/js/230-color-picker.js` | スポイト |
| `src/js/235-canvas-coords.js` | キャンバスのpx`setCanvasSize`/`canvasUi`/`fitCanvasToImage`（`DOC`）、「＋画像」の段`addRowUi`、オブジェクト0個の案内`noObjUi`、座標の表示`CRD`/`crdPointer`/`crdTick`（台帳Z-96〜Z-98） |
| `src/js/236-retouch.js` | 修整ツール（台帳Z-86・Z-120・Z-121・Z-138・Z-141・**Z-180ジャギーをなめらかに**`jaggy`）：方式の表`RTM`、状態`RT`、1回の打ち`rtApplyDab`（ヒーリング`rtHeal`・フィルタ系`rtFilter`・埋める`rtFillDab`・スマッジ`rtSmudge`）、入口`rtDown`/`rtAt`/`rtEnd`、仮表示`rtPv`/`rtOverlay`、画像への焼き込み`rtFlatten`、切り取り跡の穴埋め`retouchFillHole`、窓`rtUi`。**高速化（台帳Z-156）**：1回のなぞりの間のタイルのキャッシュ`rtTiles`/`rtTEnsure`/`rtTAt`・縮小絵のキャッシュ`rtLowCache`/`rtLowEnsure`・埋めるの粒状ノイズ`RTN`/`rtNoiseTile`・振幅の測定`rtGrainAmp` |
| `src/js/237-loupe.js` | 手元の拡大窓（台帳Z-109）：`LUP`（状態・設定）、対象の道具の表`LUM`（マグネット選択などは1行足すだけ）、`lupeMode`/`lupeZoom`（倍率は道具の太さに合わせる自動／固定）、`lupeTick`（loopから毎フレーム）、`lupePin`（ピン微調整の連携） |
| `src/js/238-size-hint.js` | 太さの目安表示（台帳Z-146）：バーを触っている間・直後にビューワー中央へ実寸の輪。表`SZH`、`sizeHintDraw`（`paintFrame`から） |
| `src/js/239-skin.js` | 見た目（台帳Z-186）：`SKIN`（表`T`・設定`cur`）、`skinSet`/`skinReset`/`skinApply`、丸ゴシックの遅延読み込み`skinFont`。`<html>`の`data-skin／font／round／dens／icon`に反映し、localStorage（`am_skin`）に覚える。ちらつき防止の早い適用は`document-prefix.html`の先頭。CSSの変数は`styles.css`先頭 |
| `src/js/240-tooling-and-init.js` | ツール・タブ、メニュー、枠3段`setFrame`、操作窓`UIS`/`tpClamp`/`tpApply`（上下2つの持ち手・四辺へ掃ける・透過オン/オフ）、画像追加`pickImages`/`addImages`、**ドラッグ＆ドロップ`DROP`・`dropRoute`（画面のどこに落としても受ける。画像→作品、HTML→ビジュアルプログラミング。台帳Z-247）**、初期化、ロック用ラッパー |
| `src/js/241-timelapse-ui.js` | **タイムラプスのアプリ側**（台帳Z-192）：枠`#tlp`（操作窓`#tpb`の先頭）、🎬メニュー`#mTl`、物理タブの「作り方を見る」`#scHow`。再生ホスト`tlHost`（物理は`scnSetSource({noUndo})`・画面の操作は実物を押す）、ブロックの台は`242-timelapse-board.js`。**非破壊**：開始時に`snap()`を預かり、閉じると`restore(tlCloneSnap())`で元の作品に戻す（「この状態で続ける」は預かった姿をUndoに積む）。記録（ボタン・バー・選択・文字・`PHAPI.tap`）と、指の表示`#tlFg`。UIの一時状態`TLA`は作品・Undo・保存に入れない |
| `src/js/242-timelapse-board.js` | **タイムラプスの「組み立て台」**（台帳Z-196）：手順をレゴブロックのように台の上へ組み上げて見せる。`tlbBuild`（`TL.layout`からブロック・パレット`#tlPal`を作る。点線＝まだ置かれていない設計図／色の面＝置いた／枠＝いま）、`tlbFly`（`player`の`pre`で、パレットのチップから指の印`#tlHand`がブロックの分身を運び、台にカチッと置く。Web Animations API。置かれた瞬間に`lead`が終わり、舞台が変わる）、`tlbCard`（入力欄`#tlFlds`が1つずつ埋まる）、`tlbSet`（飛ぶ・戻る時は動きなしで姿を合わせる）、`tlbSize`（1段の幅は台の幅÷12・「全体」で縮む）。色は分類の色`--c`を黒と混ぜた面＋白い文字（対比4.5以上）。UIの一時状態`TLB`は作品・Undo・保存に入れない |
| `src/js/243-phys-tray.js` | **装置トレー**（台帳Z-210）：物理タブの時だけ操作窓の持ち手の下に付く欄`#dvtray`。`PHDEV`から自動で並べ、ドラッグ（マウス・タッチ）かタップで`PHAPI`の`addDevice`（実験が無ければ`execBatch`で床も）に落とす。タップは他の物と重ならない場所を探す（`dvFreeSpot`）。UIの一時状態 |
| `src/js/244-modes.js` | **モード選択**（台帳Z-204・Z-246）：`MODES`（編集・アニメーション／物理／コンソール1（メモ帳）／コンソール2（ビジュアルプログラミング）。コンソールの項目は`con:true`）・`MODE`・`modeOpen`/`modeClose`/`modeSet`。出し方＝**右の縁の細い帯`#modeEdge`（幅10px・指でもマウスでも出る。左へ56px以上かつ横が縦の1.6倍以上）だけ**（台帳Z-246。切り替え用のボタンは無い＝`#mdb`・`#csmd`は廃止）。コンソールの中でも使える（帯はコンソールより上）。他の指が触れている間は反応しない。モード＝窓の組み合わせの切り替え（機能の持ち分けではない）。 |
| `src/js/245-console.js` | **コンソールモード**（台帳Z-207・Z-245）：本体の作品・Undo・保存形式に触れない実験の場`#cons`。**1つのコンソールに試作は1つだけ**（タブは無い）。`CONSOLE.reg({id,no,mode,ico,name,mount(el),enter?,leave?})`で試作を足し（`no`＝コンソールの番号。同じ番号は登録できない）、`CONSOLE.open(試作のid)`で開く。開くと本体の再生を止め、閉じると戻す（コンソール1⇄2は閉じずに入れ替え、記録を引き継ぐ）。住人＝コンソール1（メモ帳`memo`）・コンソール2（ビジュアルプログラミング`vp`）。 |
| `src/js/246-memo.js` | **メモ帳**（台帳Z-222。コンソールの試作）：`MEMO`（端末のlocalStorage `am_memo`・版番号・未知のキーを保持）、txtの読み込み`memoDecode`（UTF-8／UTF-16／Shift_JIS）と出力、PDF＝`memoLayout`（並べる）・`memoRender`（描く。どのCanvasにも描ける）・`pdfPages`（包む）・`memoPdf`。`zlibDeflate`（`160-still-export.js`）を使う。 |
| `src/js/2466-vp-lab.js` | **ビジュアルプログラミングの試作**（台帳Z-231・Z-232。コンソール2の🧩）：`VPL`。左＝ビューワー＝**隔離した枠**（`iframe sandbox="allow-scripts"`・CSPで外への通信なし）で、**本物のHTML・CSS・JavaScriptの見本`VP_SAMPLE`**が動く（▶動かす／🔍調べる／↺見本に戻す）。**始め方の3つ（📝テキストエディタ`VP_SAMPLE`／🎨お絵かき`VP_PAINT`＝線を引くと落ちるボールが跳ねる小さな見本／📂HTMLを読み込む`vplImportFile`。Shift_JIS・UTF-16可、20万字・約800KBまで、確認つき）と💾HTMLで出力`vplExport`（動いているソースそのまま）**（台帳Z-248）。右＝そのソースそのまま（行番号つき。✎編集→✔反映）と実行の記録。`vplShim`＝枠の先頭に入れる差し替え窓口（localStorage互換・書き換え`textContent`等と`addEventListener`と保存の呼ばれた行を、スタックから読んで親へ知らせる・「調べる」で押した部品を知らせる・選んだ部品の枠と光りを描く）／`vplInject`（`<head>`の直後に足す。行数は変えない）／`vplAnalyze`（ソースの文字から「どの行がどの部品idを使うか」を決める）／`vplOnMsg`（枠からの知らせ。型・長さ・範囲を確かめてから使う）／`vplSync`（選びと対応の表示）。保存先は`am_vplab`（ソース）・`am_vplab_s_*`（見本が保存した文字）・`am_vplab_bad`（読めなかったソース）。本体の作品・Undo・保存・メモ帳`am_memo`には触れない。 |
| `src/js/2467-manual.js` | **サイズの表示とマニュアル**（台帳Z-235）：オブジェクト／レイヤーのキャンバス上の大きさ・元の絵のpx（`objCvPx`/`imgPx`/`layRange`。配置タブ`#szinfo`・「レイヤーとオブジェクト」一覧`#lycv`・`small.sub`・`span.sz`。`sizeTick`がloopから250msごとに更新。表示だけで作品・Undo・保存に入れない）と、🎬メニュー最下部の「📖 マニュアル」`#mMan`（ダイアログ`#man`。ページは表`MANPAGES`に1項目足すだけ。今は「サイズについて」。大きさの決まり方が変わったらこのページも直す） |
| `src/js/2468-view-grid.js` | **ビューワーの見た目：キャンバスの外の色・ピクセルの格子・ピクセルまでの拡大**（台帳Z-237・Z-238）：`vwSplit`（画面に出す時だけ塗り分け。書き出し・録画・GIF・統合は従来どおり）・`vwCell`（キャンバス1pxの画面での大きさ）・`zMax`（拡大の上限）・`vwGrid`（格子）・`vwSharp`（`img()`が補間を切る条件）・設定`VW`（`100-background-and-export.js`。localStorage `am_view`）。👁メニューの「ピクセル・背景」。検査＝`tools/check_pixel_view.py`。 |
| `src/js/2470-video.js` | **動画タブ**（台帳Z-44・Z-250。2026-11-04）：動画をビューワーの背景の上・絵の下に出し、時間（開始〜終了・なめらかな端）と場所（動画の枠に対する四角）を決めて、そこだけに色シート（合成モード）・色の調整（明るさ・コントラスト・彩度・色相）・歪み（波・水面・膨らみ・渦）をかける。`VD`（状態）・`vdDraw`（`drawBG`の最後から）・`vdApply`・`vdWarp`／`vdRemap`（歪みはCPU）・`vdOutline`（`paintFrame`の格子の次）・`vdExport`（実時間の録画＋音声）。タブ`data-t="vd"`・ツールボックスの📹。検査＝`tools/check_video.js`。 |
| `src/js/2471-winx.js` | **窓の縁伸縮・移動**（台帳Z-255）：`WINX`（縁・角のカーソル＝`data-wz`、ドラッグ移動、◢、位置と大きさの保存）。`#tbx`・詳細の`#tp`・`#man`・レイヤー一覧の`#lypop`を登録。`paneGrab`＝窓の中の上下の高さをつかんで変える持ち手（ビジュアルプログラミングで使用。台帳Z-262） |
| `src/js/2472-compare.js` | **コンソール3＝画像の見比べ**（台帳Z-256・Z-263・Z-265〜270）：約100枚の読み込み・サムネ（1枚の大きさは`cellUi`で計算＝格子の潰れ防止）・複数選択（マウスはなぞる／スマホは長押ししてすべらせる）・並べて拡大（共通の拡大位置）・印（○✕★？）と絞り込みチップ・CSV・**ペンの書き込み**（`CM.ink`＝画像の画素の位置で保存、`localStorage am_cmp_ink`、PNG書き出し）・一覧を空にする／はずす＋元に戻す（`CM.trash`）。スマホ優先の画面（折り返して隠さない・下から出るメニュー）。一覧の置き場所（上下左右・⠿のドラッグ）と広さ、絵の境目の伸縮、名前のつかみで入れ替え。`CONSOLE.reg({id:'cmp'})`、`CONSOLE.onEsc`（Escでメニューだけ閉じる） |
| `src/js/2473-liquid.js` | **液体表現**（台帳Z-273。注ぐ／垂らす／水滴／涙）：核`LIQ`（`/*LIQ-CORE-BEGIN*/`〜`END`。DOMなし。`par`・`tick`・`floorHit`・`plStep`（床の水たまり）・`field`/`shadeAir`（つながり＝すそ・厚み・影）/`shadeCoat`/`shadePool`/`mkLit`（屈折・反射）/`wob`（うねり）・`ctMk`/`ctAdd`/`ctStep`（絵の面の膜）。向き360°・奥行き・種類（`LQM`）・粒の大きさ（細かさ）・つながり。`tools/liquid_test.js`が単体で動かす）と、画面側（`liqAdd`・`liqDraw`・`liqTick`・`lqSync`/`lqBind`＝液体タブ・`lqGuide`＝床の目印）。上限`LIM.liq`。検査＝`tools/liquid_test.js`・`tools/check_liquid.py` |
| `src/js/2482-link.js` | **外との受け渡し口`amLink`**（台帳Z-319。manifestの最後付近）：`LINK`（版`v`・`host`）・`LINK_OPS`・`amLink`（`hello`・`project.get/set`・`image.get/add`・`settings.list/get/set`・`pause`・`setHost`）・`window.amLink`・`postMessage`の受け口（親の枠／`opener`だけ。作品・設定は最初の1回だけ許可を聞く）・読み込み後の`ready`の知らせ。画像の取得は`160-still-export.js`の`paintShot`。VPが足したモードは`MODES`に`host`印で入る（`244-modes.js`）。仕様は`AGENTS.md` §0.5 |
| `src/js/2474-mode-parts.js` | **モードの部品＝HTMLを取り込んでモード一覧の1項目にする**（台帳Z-283）：`PART`（保存`am_modeparts`・版`v`と知らないキーを保つ・上限なし）／`partImportFiles`（複数・Shift_JIS対応・HTMLか判定・外を指す記述を知らせる）／`partRegister`（`MODES`へ`part`印つきの項目＋`CONSOLE.reg`で登録＝既存の道）／`partDoc`（枠の文書に、通信を止める印（CSP）とその場だけのlocalStorageを足す）／`partExport`（元のHTMLそのまま）／`partRemove`／`partToVP`・`partFromVP`（ビジュアルプログラミングとの行き来）／`partActions`・`partAddBar`（`modeUi`が呼ぶ画面）。枠は`iframe sandbox="allow-scripts"`（`allow-same-origin`なし）で、別のモードへ移ると空にして止める。名前・メッセージは`textContent`だけ。`manifest.json`では`2473-liquid.js`の次（`247-freebook.js`の前） |
| `src/js/2475-feature-core.js` | **機能コレクションの土台**（台帳Z-288。DOMなし）：JSの字句の分解`ftTok`・HTMLの木`ftHtml`・CSSの規則`ftCss`／`ftSel`・組み込みの名前`FT_GLOBALS`・ライブラリの目印`FT_LIBS` |
| `src/js/2476-feature-extract.js` | 機能コレクションの解析（DOMなし）：使い方の読み取り`ftUse`・宣言の名前`ftDecl`／`ftNames`・上の階層の文`ftUnits`・HTML全体`ftApp` |
| `src/js/2477-feature-pack.js` | 機能コレクションの取り出し・パックの形（DOMなし）：`ftExtract`（つながりの収集・CSS・変数・入出力・3段階の安全検査）・`ftNorm`（外から来たJSONの検査）・`ftDoc`（隔離した確認用の文書） |
| `src/js/2478-feature-port.js` | 機能コレクションの移植・派生（DOMなし）：`ftPlan`（ぶつかりの検出）・`ftRwJs`／`ftRwCss`／`ftRwHtml`（付け替え）・`ftScope`（CSSを印の下へ）・`ftPort`／`ftUnport`（足す・外す＝先は1文字も変えない）・`ftCheck`・`ftDerive` |
| `src/js/2479-feature-store.js` | 機能コレクションの保存と動作確認：`FTC`（保存`am_featurepacks`・版`v`と知らないキーを保つ・上限なし・壊れた保存は`am_featurepacks_bad`へ）・`ftSmoke`（隔離した枠で動かして誤りを見る）・`ftImportText`／`ftImportFile` |
| `src/js/2480-feature-ui.js` | 機能コレクションの画面：`ftMount`（ビジュアルプログラミングの上の列の下に🧰の畳んだ枠）・左＝いまのアプリの機能（階層）／右＝コレクション・詳細・足す・派生 |
| `tools/feature_core_test.js`・`tools/check_features.py` | 機能コレクションの検査（核171項目＝Node／画面と保存を通した流れ103項目＝ヘッドレス） |
| `src/js/247-freebook.js` | **自由帳**（台帳Z-221。起動状態を決めるので**manifestの最後**）：`startMode`（`?start=sample`／端末の設定`am_start`／既定は自由帳）・`startFree`・`startSample`・`toObject`（描いた絵をオブジェクトにする。既存の`makeClip`・`clipToObj`）・入口カード`#startcard`。 |
| `src/document-suffix.html` | `</script>` からHTML末尾まで |

## 開発手順

1. 該当する `src/` 断片だけを編集する。
2. `node tools/build.js` を実行して結合HTMLを更新する。
3. `node tools/build.js --check`、構文チェック、`python3 headless_regression.py` を順に実行する。

## 試験ツール（`tools/`と直下。台帳Z-69・Z-73）

| ファイル | 使い方・内容 |
|---|---|
| `headless_regression.py` | `python3 headless_regression.py <HTMLの絶対パス>`。1〜5（ペン×調整／質感マスク・Undo・保存／全体⇄範囲／**調整後のペン・消しゴム（小・大画像）**／**歪みブラシ**）。4・5は`OK`/`NG（要確認）`を出す |
| `tools/make_samples.py` | `python3 tools/make_samples.py <出力フォルダ> [--heavy]`。コーナーケース画像23種（`--heavy`で108MP・16384²も） |
| `tools/stress.py` | `python3 tools/stress.py <HTMLの絶対パス> <samplesフォルダ> [名前の一部…] [--shots <フォルダ>]`。各画像を追加→色→質感→ペン→消しゴム→歪み→ブラシ→歪み越しペン→Undo→保存/読込→焼き込み→書き出し。最後に「要確認」を一覧 |
| `tools/edge_warp.py` | `python3 tools/edge_warp.py <HTMLの絶対パス> <画像>`。歪みの角の場合21項目（画面端始まり・極端なサイズ/強さ・Undo往復・キャンセル・ロック・ピン併用・拡大・保存読込）。`NG 0 / 21`が正常 |
| `tools/check_fixes.py` | `python3 tools/check_fixes.py <HTMLの絶対パス>`。2026-10-08の修正の検査（ぼかし境界の不透明度／色調整の範囲の座標（縦長・横長・正方形）／操作窓の四辺クランプ・下の持ち手・透過／ビューワーのボタンと↩↪／オブジェクト22個／PDF出力）に、2026-10-11に群7（boxCvのぼかし幅。Z-111）・群8（白紙の範囲表示。Z-118）・群9（白紙の大きさ。Z-117・Z-126）を追加。全項目`OK`が正常（台帳Z-90） |
| `tools/check_commit.py` | `python3 tools/check_commit.py <HTMLの絶対パス>`。確定（全体・範囲）／レイヤーとして保存／断る場合／シートの引き継ぎ／色合わせ／パーツの調整反映／保存読込／実ボタン・タブ（9群56項目）。全項目`OK`が正常（台帳Z-93） |
| `tools/check_merge.py` | `python3 tools/check_merge.py <HTMLの絶対パス>`。統合（レイヤー内／下のレイヤーと／表示中を全部）：統合前後の見た目の一致（位置・大きさ・回転・歪み・ぼかし・マスク・色調整・重なり）／親子／非表示・ロック／Undo／保存読込／実ボタン（6群48項目）。全項目`OK`が正常（台帳Z-157）。ヘッドレスのみ・実機未確認 |
| `tools/check_foundation.py` | `python3 tools/check_foundation.py <HTMLの絶対パス>`。五基盤の検査（今はP0の6群50項目）：見本（`tools/fixtures/v1-sample.json`。旧ビルドが書いたv1）の読み書き／`v`なし・壊れたファイル／未知のキー（トップレベル・LAY・DOC・アクター）の保持／新しい版（v99）／移行の枠（`PROJ.MIG`）／書き出しの形。全項目`OK`が正常（台帳Z-166）。P1以降の基盤は、ここに群を足す。ヘッドレスのみ・実機未確認 |
| `tools/check_assist.py` | `python3 tools/check_assist.py <HTMLの絶対パス>`。ペン補正（直線・円・曲線・消しゴム・Undo・取り残し・歪み・ロック）／拡大窓（既定オフ・対象の道具・隅へ逃げる・中身の一致・倍率の自動/固定・道具の表への追加）／ピンの微調整（刻み・長押し・Undo・動き量・ロック・拡大窓連携）の4群70項目（台帳Z-108〜Z-110・Z-124。始点固定・仮表示の一致・非正方形の位置を含む）。ヘッドレスのみ・実機未確認 |
| `tools/check_ui.py` | `python3 tools/check_ui.py <HTMLの絶対パス>`。画面まわり8群133項目（持ち手の説明が消える／操作窓の大きさ・重ならない／✋・ピンチの自己修復／オブジェクト0個／キャンバスのpx・画像に合わせる・書き出しpx／座標の表示／並べ替えの点線／バーの縦距離スクラブ・吸着）。実際のタッチ（CDP）とマウス。全項目`OK`で`OK 133  NG 0`（台帳Z-95〜Z-99・Z-102・Z-106・Z-107・Z-88・Z-114） |
| `tools/check_viewer_quality.py` | `python3 tools/check_viewer_quality.py <HTMLの絶対パス>`。元に戻す／やり直すでビューワーが動かない・設定（⚙動作の#uvw）オンで戻る・固定🔒中は動かない／修整の調整バー（なじませる幅・ぼかす広さ・滑らかさ）の目安の輪／歪みのある絵の書き出しの細部。U・H・E群30項目（台帳Z-227〜Z-229） |
| `tools/phys_engine_test.js` | `node tools/phys_engine_test.js`。物理エンジン`PHE`を解析解と比べる（62項目：自由落下・斜面・振り子・衝突・円弧・ばね・磁場・連鎖衝突…）。台帳Z-167・Z-183 |
| `tools/phys_dev_test.js` | `node tools/phys_dev_test.js`。装置`PHDEV`の検査（68項目）：全装置を床に置いて3秒動かす・名前の衝突（ball2…）・つまみ・置いた位置・坂の滑り／ふりこ／ばね振り子／電場／磁場を解析解と比べる・誤り・純粋さ。台帳Z-210 |
| `tools/check_phys_tray.py` | `python3 tools/check_phys_tray.py <HTMLの絶対パス>`。装置トレーのアプリ内検査（D1〜D8・49項目）：欄の表示・タップ・重ならない置き方・マウス／タッチのドラッグ・取り消し・サンプル／絵に物理を付けた作品への追加・つまみ・保存・Undo・窓を浮かせる。台帳Z-210 |
| `tools/phys_check.js` | `node tools/phys_check.js 見本.json`（検証→実行→答え合わせの表）／`--all`（全サンプル14件）／`--sweep`／`--csv`／`--param`／`--template`。台帳Z-169 |
| `tools/phys_api_test.js` | `node tools/phys_api_test.js`。窓口`PHAPI`と部品表（70項目）：エンジンの表との一致・例が検証に通る・命令で組み立てて解析解と比べる・ルールの決定性・手引き`PHYSICS_SAMPLES.md`に全項目が載っている。台帳Z-178 |
| `tools/tl_test.js` | `node tools/tl_test.js`。タイムラプスの核`TL`（137項目。8＝組み立て台の配置・9＝置く動き`lead`）：全サンプル14件を`fromScenario`→命令だけで再生して元と一致・時計・戻る・未知のキー／未知のドライバの保持・書き出し／読み込み／壊れた入力・字幕の編集・記録の併合 |
| `tools/check_timelapse.py` | `python3 tools/check_timelapse.py <HTMLの絶対パス>`。タイムラプスのアプリ内検査（T1〜T9・103項目。T9＝組み立て台）：全サンプルの再生が元と一致・時計・実際のクリック・非破壊（Undo・自動保存・レイヤーの表示）・「作り方を見る」・書き出し／字幕の編集／読み込み・記録・窓の配置 |
| `tools/check_phys_view.py` | `python3 tools/check_phys_view.py <HTMLの絶対パス>`。物理の時間・追従カメラの検査（V1〜V6・43項目）：測定区間の後の続き・結果の確定・タイマーの保存とUndo・追従の入切・絵に物理を付ける場合は動かない・ページエラー無し。台帳Z-208/Z-214 |
| `tools/check_phys_pick.py` | `python3 tools/check_phys_pick.py <HTMLの絶対パス>`。選んだ物のつまみ・力場をつかむ検査（K1〜K7・26項目）：条件の出し分け・「すべて見る」・物体や電場／磁場を触って選ぶ・ドラッグで動く（式のつながりが残る）・実行中でもやり直さない・Undo・絵から作る場。台帳Z-215/Z-216 |
| `tools/phys_time_test.js` | `node tools/phys_time_test.js`。時刻とON/OFFの分離・途中のパラメータ変更の検査（43項目）：無期限セッションが窓内で有限と同値・止める条件で止まらない・質量/摩擦/場を途中で変えた解析値・初期値の変更は作り直し・記録つきの巻き戻しが完全一致・参考外の印・記録の間引き。台帳Z-214/Z-211 |
| `tools/check_physics.py` | `python3 tools/check_physics.py <HTMLの絶対パス>`。物理のアプリ内検査（S1〜S13・65項目）：サンプル全件・固定刻み・条件・絵とのつなぎ・保存・Undo・画面・JSON貼り付け・絵→物理・デモc〜h・窓口。ヘッドレスのみ（実機は未確認）。台帳Z-172 |
| `tools/check_phys_std.py` | `python3 tools/check_phys_std.py <HTMLの絶対パス>`。絵に物理を付ける標準の形の検査（P1〜P8・48項目）：役割（動く・固定・地形・外す）・絵ごとのつまみ・床と壁と天井・非表示レイヤー・メニュー・保存/Undo・旧`phys`の置き換え・動きとの併用。ヘッドレスのみ（実機は未確認）。台帳Z-197 |
| `tools/jaggy_test.js` | `node tools/jaggy_test.js`。ジャギー修正の核`IO.jaggy`（14項目）：ギザギザの合成画像を正解（16倍の超サンプリング）と比べる・平らな所／ノイズ／細い線／角・アルファの縁・色の縁。台帳Z-180 |
| `tools/check_jaggy.py` | `python3 tools/check_jaggy.py <HTMLの絶対パス>`。修整「ジャギーをなめらかに」の画面内検査（19項目）：実際のマウスで円の縁をなぞる・なぞらない所は不変・Undo・タイルの継ぎ目・大きい絵の速さ。台帳Z-180 |
| `tools/check_size_manual.py` | `python3 tools/check_size_manual.py <HTMLの絶対パス>`。サイズ表示（配置タブ・レイヤー一覧のpxが静止画1×の書き出しの実測と一致・キャンバスを変えても元の絵のpxは不変）／🎬メニュー最下部のマニュアル／「このオブジェクトだけ保存」が背景・出力タブにあり動く／切り抜きタブの整理（25項目）。全項目`OK`が正常（台帳Z-235） |
| `tools/check_adj_same.py` | `python3 tools/check_adj_same.py <基準のHTML> <新しいHTML>`。色調整・質感・範囲指定・透明のある絵・仮表示の経路の38項目の出力が、基準の版と1画素も違わないか。色調整の計算を速くした時の安全網（基準＝速くする前の`index.html`を`git show`で取り出す）。全項目一致が正常（台帳Z-236） |
| `tools/check_link.py` | `python3 tools/check_link.py <HTMLの絶対パス>`。受け渡し口`amLink`の検査（L1〜L4：ready／作品・画像・設定／postMessageの許可・拒否・知らない操作／setHostのモード・ドロップ・外す／pause／VPが無い時のドロップの知らせ） |
| `tools/ledger.py` | `python3 tools/ledger.py`＝台帳（`roadmap.md`§Z）を状態ごとの表に振り分け、全文を`archive/ledger-detail.md`に無損失で保管する（台帳Z-101）。`--check`で整理済みか確認。 |
| `tools/bench.py` | `python3 tools/bench.py <HTMLの絶対パス> [ラベル]`。色調整・質感・ペン・歪みの1操作の時間（6MP） |
