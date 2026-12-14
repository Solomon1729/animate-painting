let strokeActor=null;
let tipEl=null,tipTo=0;
const TIPMS=4000;  /* 説明文は、指を離す・動かす・一定時間のどれかで必ず消える（台帳Z-95） */
function hideTip(){clearTimeout(tipTo);if(tipEl){tipEl.remove();tipEl=null}}
function hideTipLater(ms){clearTimeout(tipTo);tipTo=setTimeout(hideTip,ms)}
function showTip(el,text){
  hideTip();tipEl=document.createElement('div');tipEl.className='ltip';tipEl.textContent=text;document.body.appendChild(tipEl);
  const r=el.getBoundingClientRect();
  tipEl.style.left=Math.min(innerWidth-tipEl.offsetWidth-8,Math.max(8,r.left+r.width/2-tipEl.offsetWidth/2))+'px';
  tipEl.style.top=Math.max(8,r.top-tipEl.offsetHeight-8)+'px';
  hideTipLater(TIPMS);
}
/* 長押し（タッチ）で説明文を出す。持ち手のように、親が setPointerCapture して離す・動かすの通知が自分に届かなくなる要素でも消えるよう、
   押している間だけ document の捕捉段階で見張る（要素自身の pointerup だけに頼ると、持ち手の説明文が一度出ると消えなかった：台帳Z-95） */
function armTip(el){
  const text=el.getAttribute('aria-label');if(!text||el._tipped)return;el._tipped=1;el.title=text;
  let t=0,off=null,x0=0,y0=0,pid=-1;
  const stop=()=>{if(off){off();off=null}};
  el.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch')return;
    clearTimeout(t);stop();x0=e.clientX;y0=e.clientY;pid=e.pointerId;
    t=setTimeout(()=>showTip(el,text),480);
    const up=ev=>{if(ev.pointerId!==pid)return;clearTimeout(t);stop();hideTipLater(ev.type==='pointercancel'?0:900)};
    const mv=ev=>{if(ev.pointerId!==pid)return;if(Math.hypot(ev.clientX-x0,ev.clientY-y0)>8){clearTimeout(t);stop();hideTip()}};
    document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);document.addEventListener('pointermove',mv,true);
    off=()=>{document.removeEventListener('pointerup',up,true);document.removeEventListener('pointercancel',up,true);document.removeEventListener('pointermove',mv,true)};
  });
}
function armTips(root){root.querySelectorAll('[aria-label]').forEach(armTip)}
const HINT=$('ht').textContent;
let lastPen='pen',lastMask='mouth',lastPart='psel';
const seen={};let hto=null;
function setTool(t){tool=t;paint=t==='mouth'||t==='mouthx';erase=t==='mouthx';bpn=t==='bpaint'||t==='bpaintx';berase=t==='bpaintx';pbox=t==='pbox';psn=t==='psel'||t==='pselx';serase=t==='pselx';pwand=t==='pwand';pmag=t==='pmag';ppoly=t==='ppoly';
  if(t==='pen'||t==='eraser'||t==='ieraser'||t==='clone')lastPen=t;if(paint||bpn)lastMask=t;if(psn||pbox||pwand||pmag||ppoly)lastPart=t;
  const on=new Set([lastPen,lastMask,lastPart,t]);document.querySelectorAll('#tp [data-tool]').forEach(b=>b.classList.toggle('on',on.has(b.dataset.tool)));
  $('ht').textContent=HT[t]||HINT;
  $('es2').style.display=(t==='eraser'||t==='ieraser')?'':'none';
  $('rtBox').style.display=t==='clone'?'':'none';$('pn').style.display=$('paBox').style.display=t==='clone'?'none':'';if(t==='clone')rtUi();else{RT.setting=false;RT.pv=null}  /* 修整の窓。ペンの色・太さ・補正は隠す */
  selTool(t);  /* 自動選択・マグネット・輪郭編集の窓と状態（223-selection.js） */
  const pcolEl=$('pcol'),pcolPk=document.querySelector('.pk[data-for="pcol"]');
  if(pcolEl)pcolEl.style.display=t==='pen'?'':'none';
  if(pcolPk)pcolPk.style.display=t==='pen'?'':'none';
  if(t!=='move'&&!seen[t]){seen[t]=1;$('hint').hidden=false;clearTimeout(hto);hto=setTimeout(()=>{$('hint').hidden=true},4500)}}
const TT={adj:()=>'move',fx:()=>'move',pt:()=>lastPart,pl:()=>'move',mo:()=>'move',bg:()=>'move',ph:()=>'move',wp:()=>'warp',dr:()=>lastPen,mk:()=>lastMask};
function setTab(t){document.querySelectorAll('.tab').forEach(e=>e.classList.toggle('on',e.dataset.tab===t));document.querySelectorAll('#tabs [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===t));if(t==='bg'){const b=document.querySelector('#tabs [data-t="bg"]');if(b)b.classList.remove('flag');try{outUi()}catch(_){}}adjMode='';if(t==='adj'||t==='fx'){rngT=t;const T=document.querySelector('.tab[data-tab="'+t+'"]');T.insertBefore($('adjRange'),T.firstChild);T.appendChild($('cmBox'))}adjUi();if(t==='ph')scnUi();else if(typeof scnObjBtn==='function')scnObjBtn();if(typeof dvSync==='function')dvSync(t);tabCenter(t);setTool(TT[t]())}
/* 選んだタブを、タブの帯の中央へ寄せる（帯は横に流れて上に固定される。台帳Z-233）。帯の外は動かさないので、scrollIntoViewは使わない */
function tabCenter(t){const ts=$('tabs'),b=ts&&ts.querySelector('[data-t="'+t+'"]');if(!b||ts.scrollWidth<=ts.clientWidth)return;ts.scrollLeft=Math.max(0,b.offsetLeft-(ts.clientWidth-b.offsetWidth)/2)}
document.querySelectorAll('#tp [data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
$('tc').onclick=()=>{const c=document.body.classList.toggle('tpc');$('tc').textContent=c?'▴':'▾'};
$('gd').onclick=()=>{guide=!guide;$('gd').classList.toggle('on',guide)};
$('gs').oninput=e=>{gs=+e.target.value};
function pzSync(){$('pz').textContent=paused?'▶ うごかす':'⏸ とめる';$('mna').textContent=paused?'⏸':'🎬'}
$('pl').onclick=()=>{paused=!paused;$('pl').textContent=paused?'▶ うごかす':'⏸ とめる';$('pl').classList.toggle('on',paused);pzSync()};
$('pz').onclick=()=>$('pl').click();

/* ===== オブジェクトの追加：画像を選ぶとそのまま新しいオブジェクトになる（サンプル絵文字を経由しない）。複数選択・ドラッグ&ドロップ・貼り付けも可 ===== */
function pickImages(){menuClose();const f=$('fadd');f.value='';f.click()}
function loadImg(f){return new Promise(ok=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>{URL.revokeObjectURL(u);ok(null)};im.src=u})}
async function addImages(files){
  const fl=[...files].filter(f=>/^image\//.test(f.type)||/\.(png|jpe?g|gif|webp|bmp|avif)$/i.test(f.name||''));
  if(!fl.length){note('画像ファイルを選んでください');return}
  let k=0;
  for(const f of fl){
    const im=await loadImg(f);if(!im){note('「'+(f.name||'画像')+'」を読み込めませんでした');continue}
    pushUndo();
    const nm=(f.name||'').replace(/\.[^.]+$/,'').slice(0,16)||undefined;
    /* 「1枚目だけキャンバスを画像に合わせる」（台帳Z-96）：オブジェクトが0個で、チェックが入っている時の、最初の1枚だけ。キャンバスをその画像のpxにし、画像がキャンバスいっぱいになる大きさで中央に置く */
    if(k===0&&AC.length===0&&$('fitcv').checked&&fitCanvasToImage(im)){
      add(null,im,{name:nm,size:Math.max(W,H)/S0,fx:.5,fy:.5});k++;continue;
    }
    /* 原寸で置く（既定。台帳Z-251）：画像のpxをそのままキャンバス上のpxにして、見ている画面の中心へ。キャンバスより大きい画像は、キャンバスを広げる（235-canvas-coords.js の impPlace） */
    const iw=im.naturalWidth||im.width||0,ih=im.naturalHeight||im.height||0;
    if(IMP.mode==='orig'&&iw>0&&ih>0){
      const pl=impPlace(iw,ih,k===0&&AC.length===0),vc=vis(),hx=Math.min(.5,pl.bw/2/W),hy=Math.min(.5,pl.bh/2/H);
      add(null,im,{name:nm,size:pl.size,fx:cl((vc.cx-Z.x)/Z.s/W+k*.06,hx,1-hx),fy:cl((vc.cy-Z.y)/Z.s/H+k*.06,hy,1-hy)});k++;
      if(pl.msg)note(pl.msg);
      continue;
    }
    /* 縮めて置く（従来。設定で選んだ時）：見ている画面の中心に、絵文字(1)の約2倍の大きさで置く。複数枚は少しずつずらす */
    const vc=vis();   /* 見えている範囲の中央に置く（窓の下に隠れない。台帳Z-115） */
    add(null,im,{name:nm,size:2,fx:cl((vc.cx-Z.x)/Z.s/W+k*.06,.08,.92),fy:cl((vc.cy-Z.y)/Z.s/H+k*.06,.08,.92)});k++;
  }
  chips();
}
$('fadd').onchange=e=>{if(e.target.files&&e.target.files.length)addImages(e.target.files)};
$('oadd3').onclick=()=>{pushUndo();add()};
$('ad2').onclick=pickImages;
/* ドラッグ＆ドロップ（台帳Z-247）：**画面のどこに落としても受ける**。以前は作品の枠（#wrap）だけで、操作窓・ツールボックス・枠の外へ落とすと、ブラウザが画像そのものを開いて作業が消えた。
   ・画像 → 作品へ追加（`addImages`。コンソール・モード選択を開いている間は、裏の作品へ足さずに知らせる）／HTML → ビジュアルプログラミングへ読み込む（`vplImportFile`。2466）。
   ・ドラッグ中は、画面いっぱいの点線の枠（#drophint）で「落とせる」ことを示す。コンソールの中の枠（iframe）は、ドラッグ中だけ指を通さない（枠の中のページへ落ちて、そのページが開かれるのを防ぐ）。
   ・UIの一時状態：作品・Undo・保存には入れない。 */
const DROP={el:null,tm:0};
const dropIsFiles=e=>!!(e.dataTransfer&&[...(e.dataTransfer.types||[])].includes('Files'));
function dropHint(on){
  clearTimeout(DROP.tm);
  if(!on){if(DROP.el)DROP.el.hidden=true;document.body.classList.remove('dropping');return}
  if(!DROP.el){const d=document.createElement('div');d.id='drophint';d.className='drophint';d.setAttribute('aria-hidden','true');document.body.appendChild(d);DROP.el=d}
  DROP.el.textContent=(typeof vplImportFile!=='function')?'画像をここへ落とすと追加します':((typeof CONSOLE!=='undefined'&&CONSOLE.isOpen())?'HTMLファイルをここへ落とすと、ビジュアルプログラミングに読み込みます':'画像をここへ落とすと追加します（HTMLファイルは、ビジュアルプログラミングに読み込みます）');
  DROP.el.hidden=false;document.body.classList.add('dropping');
  DROP.tm=setTimeout(()=>dropHint(false),1500);   /* ドラッグが途中で消えた時の保険（dragoverが続く間は延ばされる） */
}
function dropRoute(fs){
  const isHtml=f=>/\.(x?html?)$/i.test(f.name||'')||f.type==='text/html';
  const isImg=f=>/^image\//.test(f.type)||/\.(png|jpe?g|gif|webp|bmp|avif)$/i.test(f.name||'');
  const hs=fs.filter(isHtml),im=fs.filter(f=>!isHtml(f)&&isImg(f));
  const js=fs.filter(f=>/\.json$/i.test(f.name||'')||f.type==='application/json');   /* 機能コレクションのJSON（台帳Z-288） */
  if(js.length&&typeof ftImportFile==='function'){if(typeof ftLoad==='function')ftLoad();for(const f of js)ftImportFile(f);if(typeof FTC!=='undefined'&&FTC.root)FTC.root.open=true}
  if(hs.length&&typeof vplImportFile==='function'){vplImportFile(hs[0],hs.length>1?hs.length-1:0)}
  if((hs.length&&typeof vplImportFile!=='function')||(js.length&&typeof ftImportFile!=='function'))note('HTML・JSONの読み込みは、ビジュアルプログラミングを足した時だけ使えます（いまは本体だけです）');   /* VPは別リポジトリ。無い時は黙って無視せず知らせる */
  if(im.length){
    if((typeof CONSOLE!=='undefined'&&CONSOLE.isOpen())||(typeof modeIsOpen==='function'&&modeIsOpen())){if(!hs.length)note('画像は、本体の画面に落とすと作品へ追加されます（いまはコンソール／モード選択が開いています）')}
    else addImages(im);
  }
  if(!hs.length&&!im.length&&!js.length)note('画像かHTMLのファイルを落としてください');
}
addEventListener('dragover',e=>{if(!dropIsFiles(e))return;e.preventDefault();try{e.dataTransfer.dropEffect='copy'}catch(_){}dropHint(true)});
addEventListener('dragleave',e=>{if(!e.relatedTarget)dropHint(false)});   /* 消すだけなので、ファイルのドラッグかは問わない（ブラウザによってdragleaveの種類情報が空でも、確実に消す） */
addEventListener('dragend',()=>dropHint(false));
addEventListener('drop',e=>{if(!dropIsFiles(e))return;e.preventDefault();dropHint(false);const fs=[...(e.dataTransfer.files||[])];if(fs.length)dropRoute(fs)});
document.addEventListener('paste',e=>{if(/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName||''))return;const fs=e.clipboardData&&e.clipboardData.files;if(fs&&fs.length&&[...fs].some(f=>/^image\//.test(f.type))){e.preventDefault();addImages(fs)}});
$('f').onchange=e=>{const f=e.target.files[0];if(!f)return;const l=sel;loadImg(f).then(im=>{if(!im)return;setImg(l,im);chips()})};

/* ===== キャンバス上のメニュー（👁表示／🎬操作）：押した時だけ開く。ホバー演出なし ===== */
const MENUS=[['mnv','mV'],['mna','mA']];
function menuClose(){MENUS.forEach(([b,m])=>{$(m).hidden=true;$(b).setAttribute('aria-expanded','false');$(b).classList.remove('on')})}
MENUS.forEach(([b,m])=>{$(b).onclick=e=>{e.stopPropagation();const open=$(m).hidden;menuClose();if(open){$(m).hidden=false;$(b).setAttribute('aria-expanded','true');$(b).classList.add('on')}}});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.cmenu,#cm'))menuClose()},true);
document.querySelectorAll('.cmenu button').forEach(b=>b.addEventListener('click',()=>menuClose()));

/* ===== 枠の大きさ3段階：通常（ページ内・正方形）／大（作品を画面上に固定・幅いっぱい・操作窓は下）／全画面 =====
   大・全画面は作品の縦横比が枠に従う（全画面は従来どおり）。通常は正方形。 */
let frameMode='b',frPrev='b';
function setFrame(m,init){
  if(!init&&m===frameMode)return;
  if(m==='f'&&frameMode!=='f')frPrev=frameMode;
  frameMode=m;const bd=document.body;bd.classList.toggle('big',m==='b');bd.classList.toggle('fs',m==='f');
  document.querySelectorAll('#frSeg [data-fr]').forEach(b=>b.classList.toggle('on',b.dataset.fr===m));
  try{const d=document.documentElement;if(m==='f'){d.requestFullscreen&&d.requestFullscreen().catch(()=>{})}else if(document.fullscreenElement)document.exitFullscreen()}catch(_){}
  if(!init){up();if(!vLock){Z.s=1;Z.x=0;Z.y=0}}
  try{vdMaxUi()}catch(_){}   /* 動画タブの「全画面で見る」の表示（枠を別の所で変えても合わせる） */
  fit(true);if(!init){frame(sel);tpClamp()}   /* 枠の切り替えは明示の操作：紙の高さの基準を測り直す（台帳Z-115） */
}
/* 枠「大」の間、紙は窓の上下では伸縮しない（台帳Z-115）。窓を動かしたあとで、紙を今の枠に合わせ直したい時は、「大」を押し直す（他の枠は今までどおり何もしない） */
document.querySelectorAll('#frSeg [data-fr]').forEach(b=>b.onclick=()=>{
  const m=b.dataset.fr;
  if(m==='b'&&frameMode==='b'){fit(true);if(!vLock){Z.s=1;Z.x=0;Z.y=0}frame(sel);tpClamp();canvasUi();note('紙の大きさを、今の枠に合わせ直しました')}
  else setFrame(m)});

/* ===== 操作窓（#tp）：枠が大・全画面の時は下の窓、「分離」で作品の上に浮かせて半透明にできる =====
   UI一時状態（UIS）。作品データ・Undo・保存には入れない。次回起動への復元は未実装（roadmap F-2 B：要相談）。 */
const UIS={tpf:false,t:true,x:null,y:null,w:null,h:null};  /* t＝透け透け（既定ON。台帳Z-78） */
const rootSet=(k,v)=>document.documentElement.style.setProperty(k,v);
/* 窓は画面の外（上・左右・下）へ掃ける。ただし掴める部分が必ず残る範囲まで：左右はTPK分の幅（持ち手の両端につかみ領域がある）、
   上は下の持ち手（TPG）、下は上の持ち手（TPG）が画面に残る。 */
const TPK=48,TPG=36;
function tpClamp(){
  if(!UIS.tpf)return;const tp=$('tp'),r=tp.getBoundingClientRect();
  const w=UIS.w!=null?UIS.w:r.width,h=r.height||TPG*2,kx=Math.min(TPK,w);
  if(UIS.w!=null)UIS.w=cl(UIS.w,240,innerWidth-8);
  if(UIS.h!=null)UIS.h=cl(UIS.h,120,innerHeight-16);
  UIS.x=cl(UIS.x==null?innerWidth-w-8:UIS.x,kx-w,innerWidth-kx);
  UIS.y=cl(UIS.y==null?Math.max(8,innerHeight-Math.min(innerHeight*.6,560)-8):UIS.y,TPG-h,innerHeight-TPG);
}
function tpPos(){rootSet('--tpx',UIS.x+'px');rootSet('--tpy',UIS.y+'px');if(UIS.w!=null)rootSet('--tpw',UIS.w+'px');else document.documentElement.style.removeProperty('--tpw');if(UIS.h!=null)rootSet('--tpfh',UIS.h+'px');else document.documentElement.style.removeProperty('--tpfh')}
function tpApply(){
  document.body.classList.toggle('tpf',UIS.tpf);
  $('tpfb').classList.toggle('on',UIS.tpf);$('tpfb').textContent=UIS.tpf?'🪟 操作窓を下に戻す':'🪟 操作窓を分離';
  document.body.classList.toggle('tpt',UIS.t);$('tpa').classList.toggle('on',UIS.t);$('tpa').setAttribute('aria-pressed',UIS.t?'true':'false');
  if(UIS.tpf){tpClamp();tpPos()}
  fit();tpCov();
}
function tpToggle(){UIS.tpf=!UIS.tpf;if(UIS.tpf&&frameMode==='n'){/* 通常枠でも浮かせられる */}tpApply();if(UIS.tpf){requestAnimationFrame(()=>{tpClamp();tpPos()})}}
$('tpfb').onclick=tpToggle;$('tpd').onclick=tpToggle;
$('tpa').onclick=()=>{UIS.t=!UIS.t;tpApply()};
(function(){
  /* 持ち手は上（#grip）と下（#grip2）の2つ。ボタン以外のどこを掴んでも動かせる（右端の⠿も含む） */
  let m=null,lastUp=0,lx=0,ly=0;
  const reset=()=>{if(UIS.tpf){UIS.x=UIS.y=UIS.w=UIS.h=null;tpApply();requestAnimationFrame(()=>{tpClamp();tpPos()})}else{for(const k of['--bigh','--tph','--tpdh'])document.documentElement.style.removeProperty(k)}};
  const down=e=>{
    if(e.button>0||e.target.closest('button'))return;const g=e.currentTarget,r=$('tp').getBoundingClientRect(),bd=document.body;
    m={g,id:e.pointerId,sx:e.clientX,sy:e.clientY,x:r.left,y:r.top,h:r.height,bh:$('wrap').getBoundingClientRect().height,mode:UIS.tpf?'move':tpCoverTop()!==Infinity?'dock':bd.classList.contains('big')?'big':'fs',moved:false};
    try{g.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()};
  const move=e=>{
    if(!m||e.pointerId!==m.id)return;const dx=e.clientX-m.sx,dy=e.clientY-m.sy;if(Math.abs(dx)+Math.abs(dy)>4)m.moved=true;
    if(m.mode==='move'){UIS.x=m.x+dx;UIS.y=m.y+dy;tpClamp();tpPos()}
    else if(m.mode==='dock')rootSet('--tpdh',cl(m.h-dy,TPG,innerHeight*.92)+'px');   /* 窓の高さだけが変わる（作品の枠は画面いっぱいのまま。台帳Z-317） */
    else if(m.mode==='big')rootSet('--bigh',cl(m.bh+dy,160,innerHeight-110)+'px');
    else rootSet('--tph',cl(m.h-dy,120,innerHeight*.86)+'px')};
  const end=e=>{if(!m)return;const t=performance.now();if(e&&e.type==='pointerup'&&!m.moved){if(t-lastUp<380&&Math.hypot(e.clientX-lx,e.clientY-ly)<12){reset();lastUp=0}else{lastUp=t;lx=e.clientX;ly=e.clientY}}m=null};
  for(const g of[$('grip'),$('grip2')]){
    g.addEventListener('pointerdown',down);g.addEventListener('pointermove',move);
    ['pointerup','pointercancel','lostpointercapture'].forEach(t=>g.addEventListener(t,end));
  }
  addEventListener('blur',()=>{m=null});document.addEventListener('visibilitychange',()=>{m=null});
  /* 大きさの変更（分離中だけ。台帳Z-106）：四隅（26px）と、ごく細い縁（6px）。上・左を動かす時は、反対側の辺を固定して位置も動かす。高さは実際の高さとして持つ（--tpfh） */
  let rz=null;
  const rzDown=e=>{const t=e.currentTarget,r=$('tp').getBoundingClientRect();rz={t,c:t.dataset.c,id:e.pointerId,sx:e.clientX,sy:e.clientY,x:r.left,y:r.top,w:r.width,h:r.height};try{t.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();e.stopPropagation()};
  const rzMove=e=>{
    if(!rz||e.pointerId!==rz.id)return;const dx=e.clientX-rz.sx,dy=e.clientY-rz.sy,c=rz.c;
    let w=rz.w,h=rz.h,x=rz.x,y=rz.y;
    if(c.includes('e'))w=rz.w+dx;if(c.includes('w'))w=rz.w-dx;
    if(c.includes('s'))h=rz.h+dy;if(c.includes('n'))h=rz.h-dy;
    w=cl(w,240,innerWidth-8);h=cl(h,120,innerHeight-16);
    if(c.includes('w'))x=rz.x+rz.w-w;if(c.includes('n'))y=rz.y+rz.h-h;
    UIS.x=x;UIS.y=y;UIS.w=w;UIS.h=h;tpClamp();tpPos()};
  const rzEnd=e=>{if(rz&&(!e||e.pointerId===undefined||e.pointerId===rz.id))rz=null};
  $('tpz').querySelectorAll('[data-c]').forEach(t=>{t.addEventListener('pointerdown',rzDown);t.addEventListener('pointermove',rzMove);['pointerup','pointercancel','lostpointercapture'].forEach(n=>t.addEventListener(n,rzEnd))});
})();
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('mV').hidden||!$('mA').hidden){menuClose();return}if(frameMode==='f')setFrame(frPrev)});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&frameMode==='f')setFrame(frPrev)});
if(window.ResizeObserver)new ResizeObserver(()=>fit()).observe($('wrap'));
/* 操作窓が作品の枠を隠している高さ（--tpcov）。入口カードやメニューを、窓の上に出すために使う（台帳Z-317） */
function tpCov(){const t=tpCoverTop();rootSet('--tpcov',(t===Infinity?0:Math.max(0,Math.round($('wrap').getBoundingClientRect().bottom-t)))+'px')}
if(window.ResizeObserver)new ResizeObserver(tpCov).observe($('tp'));
addEventListener('resize',()=>{fit();tpClamp();if(UIS.tpf)tpPos()});

setFrame('b',true);tpApply();pzSync();fit();canvasUi();add();add();setSel(AC[0]);setTab('pl');initExtra();armTips(document);
requestAnimationFrame(t=>{last=t;loop(t)});

/* ロック中レイヤーの編集ボタンを止める（B-2） */
['pcut','pcopy','pdup','wbake','bbake','bfill','wc','wu'].forEach(id=>{const b=$(id),f=b&&b.onclick;if(f)b.onclick=function(...a){if(blocked(sel))return;return f.apply(this,a)}});
layUi();
