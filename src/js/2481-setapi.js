/* ===== 本体の設定の窓口 SETAPI（台帳Z-308。2026-11-21）=====
   目的：ビジュアルプログラミング（VP）から、Claudeを介さずに、本体の細かい設定（上限・見た目・動画の重さ）を調べて変えられるようにする。
   ・1項目＝ id・group・label・kind（number／choice）・範囲（min／max／choices）・note・get()・set(v)。新しい項目は、ここの add を1行足すだけ。
   ・書き込みは、本体の設定欄（⚙ 動作など）が使っているのと同じ道を通す（欄の入力→change）。だから、目安を超える値・「制限なし」にする時の確認（台帳Z-16）、端末への保存、画面の更新が、そのまま働く。
   ・範囲は、本体側で確かめる（数でない・範囲外・選択肢にない値は、変えずに理由を返す）。枠の中のページの言うことは信用しない。
   ・本体の作品・Undo・保存には触れない（設定は、元から端末に覚える設定だけ）。
   ・枠の中のページからは appSettings.list()／get(id)／set(id,値)（2466-vp-lab.js）。変えるには、ページを動かすたびに初回だけ許可を聞く。
   ・この窓口の画面（VPの「⚙ 本体の設定」の欄）と、VP自身の設定（ソースの文字数など）は、別リポジトリのVP側にある。VPなど外の部品は、`SETAPI.onInit(f)` で自分の設定を足す（`f(add)` が、一覧を作る時に呼ばれる）。
   ・窓口の約束（台帳Z-308）：list／get／set／onInit／add。VP側は、この5つだけを使う。 */
const SETAPI={items:[],by:{},ready:false,ext:[]};
function setapiLab(id,fb){const e=$(id),r=e&&e.closest('.row'),l=r&&r.querySelector('.lab');return l?l.textContent.trim():fb}
function setapiInit(){
  if(SETAPI.ready)return;SETAPI.ready=true;
  const add=it=>{SETAPI.items.push(it);SETAPI.by[it.id]=it};
  /* 数の設定：欄の値を入れて change を起こす（確認・保存・更新は、欄の側の処理に任せる）。欄が無ければ、直接入れる */
  const viaInput=(id,fn)=>v=>{const e=$(id);if(e){e.value=v;e.dispatchEvent(new Event('change'))}else fn(v)};
  const LIMS=[['pen','limPen','ペンなどの細かさの上限（長辺）','px'],['penmin','limPenMin','小さい絵を編集する時の最小の細かさ（長辺。0＝実解像度のまま）','px'],['blk','limBlk','白紙1枚の画素数の上限','画素'],['tex','limTex','質感・統合の画素数の上限','画素'],['pins','limPins','動く歪みの針の数（超えたら注意）','本'],
    ['undo','limUndo','Undoの履歴の量','MB'],['cv','limCv','キャンバスの長辺の上限','px'],['exp','limExp','書き出しの画素数の上限','画素'],['liq','limLiq','液体の粒の数の上限','個'],['gif','limGif','GIF録画のコマ数の上限','コマ'],['gifw','limGifW','GIFの幅（出力の大きさが今までどおりの時。0＝画面の大きさのまま）','px'],['rec','limRec','録画の長さの上限','秒']];
  for(const[k,id,lab,u]of LIMS)add({id:'limit.'+k,group:'上限',label:setapiLab(id,lab)||lab,kind:'number',min:0,max:1e10,step:1,unit:u,
    note:'0＝制限なし。目安を超える値・0にする時は、確認のポップアップが出ます（やめると変わりません）。',
    get:()=>LIM[k],set:viaInput(id,v=>{LIM[k]=v;limSave()})});
  const VDS_=[['warn','vdWarnN','動画の効果の数（超えたら注意）','個'],['cap','vdCapS','動画の歪みの細かさ（画面。長辺）','px'],['capExp','vdCapE','動画の歪みの細かさ（書き出し。長辺）','px'],['exMax','vdExMax','動画の書き出しの総画素数の上限','画素']];
  for(const[k,id,lab,u]of VDS_)add({id:'video.'+k,group:'動画の重さ',label:lab,kind:'number',min:0,max:1e10,step:1,unit:u,
    note:'0＝無し（動画の歪みの細かさは、0＝動画そのまま。とても重いことがあります）。',
    get:()=>VD[k],set:viaInput(id,v=>{VD[k]=v;vdSetSave()})});
  const SKL={skin:'テーマ（配色）',font:'文字の書体',round:'角の丸み',dens:'余白の密度',fs:'文字の大きさ',icon:'アイコンの種類'};
  for(const k in SKIN.T)add({id:'skin.'+k,group:'見た目',label:SKL[k]||k,kind:'choice',choices:SKIN.T[k].map(x=>[x[0],x[1]]),
    note:'「自動」＝テーマに合わせる。',get:()=>SKIN.cur[k],set:v=>{skinSet(k,v)}});
  add({id:'import.size',group:'画像の置き方',label:setapiLab('impm','画像を置く大きさ'),kind:'choice',choices:[['orig','原寸（キャンバスより大きい時は、キャンバスを広げる）'],['fit','キャンバスの約半分に縮めて置く（従来）']],
    note:'画像を追加した時に置く大きさ。元の絵のデータは変わりません。',get:()=>IMP.mode,set:v=>{const e=$('impm');if(e){e.value=v;e.dispatchEvent(new Event('change'))}else{IMP.mode=v;try{localStorage.setItem('am_import',v)}catch(_){}}}});
  add({id:'output.size',group:'書き出し',label:setapiLab('osz','出力の大きさ'),kind:'choice',choices:[['auto','今までどおり（録画・GIFは画面の枠／動画タブはキャンバスのpx／静止画は倍率の欄）'],['doc','キャンバスのpx'],['img','元の画像に合わせる（選んだ絵が原寸になる倍率）'],['long','長辺を指定']],
    note:'動画・GIF・動画タブの書き出し・静止画の大きさ。',get:()=>OUT.m,set:v=>{const e=$('osz');if(e){e.value=v;e.dispatchEvent(new Event('change'))}else{OUT.m=v;outSave()}}});
  add({id:'output.long',group:'書き出し',label:'出力の大きさ：長辺（「長辺を指定」の時のpx）',kind:'number',min:1,max:1e5,step:1,unit:'px',
    note:'キャンバスの縦横比のまま、長辺をこのpxにします。大きすぎる時は、総画素の上限で縮めて知らせます。',get:()=>OUT.L,set:v=>{const e=$('oszl');if(e){e.value=v;e.dispatchEvent(new Event('input'))}else{OUT.L=Math.round(v);outSave()}}});
  add({id:'ui.method',group:'見た目',label:'操作の方式',kind:'choice',choices:[['box','枠（道具箱。キャンバスが広い）'],['win','窓（従来の操作窓）']],
    note:'変えると、画面の作りが切り替わります。',get:()=>UIM.m,set:v=>{uiSet(v)}});
  for(const f of SETAPI.ext){try{f(SETAPI.add)}catch(_){}}   /* 外の部品（VPなど）が足す設定 */
}
SETAPI.item=function(id){setapiInit();return Object.prototype.hasOwnProperty.call(SETAPI.by,id)?SETAPI.by[id]:null};
/* 外へ渡す形（関数は渡さない）。value＝いまの値 */
SETAPI.view=function(it){const o={id:it.id,group:it.group,label:it.label,kind:it.kind,note:it.note,value:it.get()};
  if(it.kind==='number'){o.min=it.min;o.max=it.max;o.step=it.step;o.unit=it.unit}else o.choices=it.choices.map(c=>[c[0],c[1]]);return o};
SETAPI.list=function(){setapiInit();return SETAPI.items.map(SETAPI.view)};
SETAPI.get=function(id){const it=SETAPI.item(id);if(!it)return{ok:false,reason:'知らない設定です：'+String(id).slice(0,64)};return Object.assign({ok:true},SETAPI.view(it))};
/* 値を確かめて入れる。入れた後の値を読み直し、頼んだ値と違えば（確認でやめた等）ok:false で、いまの値を返す */
SETAPI.set=function(id,v){
  const it=SETAPI.item(id);if(!it)return{ok:false,reason:'知らない設定です：'+String(id).slice(0,64)};
  const before=it.get();let want;
  if(it.kind==='number'){
    const n=typeof v==='number'?v:(typeof v==='string'&&v.trim()!==''?Number(v):NaN);
    if(!Number.isFinite(n))return{ok:false,reason:'数で指定してください',value:before};
    want=Math.round(n);
    if(want<it.min||want>it.max)return{ok:false,reason:'範囲は '+it.min+' 〜 '+it.max+' です',value:before,min:it.min,max:it.max};
  }else{
    if(typeof v!=='string'||!it.choices.some(c=>c[0]===v))return{ok:false,reason:'選べる値は '+it.choices.map(c=>c[0]).join('・')+' です',value:before,choices:it.choices.map(c=>c[0])};
    want=v;
  }
  if(want===before)return{ok:true,id,before,value:before};
  try{it.set(want)}catch(e){return{ok:false,reason:'変えられませんでした',value:it.get()}}
  const after=it.get();
  if(after!==want)return{ok:false,reason:'変わりませんでした（確認でやめた、または反映できませんでした）',value:after};
  return{ok:true,id,before,value:after};
};
/* 外の部品が、自分の設定を足す入口。一覧を作る時（初めて list／get／set が呼ばれる時）に f(add) が呼ばれる。すでに作ってあれば、すぐ呼ぶ。同じidは足さない */
SETAPI.add=function(it){setapiInit();if(!it||typeof it.id!=='string'||Object.prototype.hasOwnProperty.call(SETAPI.by,it.id))return false;SETAPI.items.push(it);SETAPI.by[it.id]=it;return true};
SETAPI.onInit=function(f){if(typeof f!=='function')return;if(SETAPI.ready){try{f(SETAPI.add)}catch(_){}}else SETAPI.ext.push(f)};
