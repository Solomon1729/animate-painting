/* ===== 外との受け渡し口（台帳Z-319。2026-12-15）=====
   このアプリを別のアプリ（ビジュアルプログラミングなど）から枠（iframe）や別の窓で読み込んだ時に、作品・画像・設定をやり取りするための約束。
   特定のアプリ向けの作りは入れない。仕様は AGENTS.md §0.5。
   ・同じ出所の読み込み側：`枠.contentWindow.amLink` をそのまま呼ぶ。
   ・出所が違う読み込み側：`postMessage({app:'action-maker',id:番号,op:'project.get',args:[…]},'*')`。返事は `{app:'action-maker',re:番号,ok,data|reason}`。
     読み込まれた直後に、読み込み側へ `{app:'action-maker',event:'ready'}` を送る。作品・設定に触れる操作は、最初の1回だけ、画面で許可を聞く。
     親の枠か、開いた窓（opener）からの知らせだけを受ける。 */
const LINK={v:1,host:null,ok:null};
const linkDataUrlFile=(url,name)=>{const m=/^data:(image\/[\w.+-]+);base64,(.*)$/s.exec(String(url||''));if(!m)throw new Error('画像のデータ（data:image/…;base64）ではありません');
  const s=atob(m[2]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new File([u],(name||'画像')+'.'+m[1].split('/')[1].split('+')[0],{type:m[1]})};
const amLink={
  app:'action-maker',v:LINK.v,
  hello(){return{v:LINK.v,title:document.title,ops:Object.keys(LINK_OPS)}},
  project:{get:()=>ser(),set:async text=>{await loadProj(String(text));return{objects:AC.length}}},   /* 作品ファイル（JSON）と同じ中身。読み込みは、元に戻せる */
  image:{
    get:(type)=>paperShot(1,c=>c.toDataURL(type==='jpg'?'image/jpeg':'image/png',.92)),   /* いま見えている場面の、紙全体 */
    add:async(url,name)=>{const n=AC.length;await addImages([linkDataUrlFile(url,name)]);if(AC.length===n)throw new Error('画像を追加できませんでした');return{objects:AC.length}}
  },
  settings:{list:()=>SETAPI.list(),get:id=>SETAPI.get(id),set:(id,v)=>SETAPI.set(id,v)},
  /* 読み込み側の画面を上に重ねる時に、再生を止める・戻す */
  pause(on){if(on&&!paused){LINK.was=true;$('pl').click()}else if(!on&&LINK.was){LINK.was=false;if(paused)$('pl').click()}},
  /* 読み込み側の登録：{modes:[{id,ico,name,note,before}], open(id), drop(files)}。modes はモード一覧に足し、選ぶと open(id) を呼ぶ。HTML・JSONを落とすと drop(files) を呼ぶ。呼び直すと入れ替える */
  setHost(h){
    for(let i=MODES.length;i--;)if(MODES[i].host)MODES.splice(i,1);
    LINK.host=h||null;
    for(const d of(h&&h.modes)||[]){
      if(!d||typeof d.id!=='string'||MODES.some(m=>m.id===d.id))continue;
      const e={id:d.id,host:true,ico:String(d.ico||'🧩'),name:String(d.name||d.id),note:String(d.note||''),open(){h.open(d.id)}},j=MODES.findIndex(m=>m.id===d.before);
      if(j>=0)MODES.splice(j,0,e);else MODES.push(e);
    }
    if(modeIsOpen())modeUi();
  }
};
const LINK_OPS={'project.get':amLink.project.get,'project.set':amLink.project.set,'image.get':amLink.image.get,'image.add':amLink.image.add,
  'settings.list':amLink.settings.list,'settings.get':amLink.settings.get,'settings.set':amLink.settings.set};
window.amLink=amLink;
addEventListener('message',async e=>{
  const m=e.data,src=e.source;
  if(!m||m.app!=='action-maker'||typeof m.op!=='string'||!src||src===window||(src!==window.parent&&src!==window.opener))return;
  const reply=o=>{try{src.postMessage(Object.assign({app:'action-maker',re:m.id},o),'*')}catch(_){}};
  if(m.op==='hello'){reply({ok:true,data:amLink.hello()});return}
  if(!Object.prototype.hasOwnProperty.call(LINK_OPS,m.op)){reply({ok:false,reason:'知らない操作です：'+m.op.slice(0,64)});return}
  if(LINK.ok===null)LINK.ok=confirm('このアプリを読み込んでいるページが、作品や設定を読み書きしようとしています。許可しますか？\n\n許可すると、このページを閉じるまで聞きません。');
  if(!LINK.ok){reply({ok:false,reason:'許可されませんでした'});return}
  try{reply({ok:true,data:await LINK_OPS[m.op](...(Array.isArray(m.args)?m.args:[]))})}catch(err){reply({ok:false,reason:String(err&&err.message||err).slice(0,200)})}
});
if(window.parent!==window)try{window.parent.postMessage({app:'action-maker',event:'ready',data:{v:LINK.v}},'*')}catch(_){}
