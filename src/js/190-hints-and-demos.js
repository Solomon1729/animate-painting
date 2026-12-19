
/* ===== ヒント(ポップアップ) ===== */
$('hq').onclick=()=>{$('hint').hidden=!$('hint').hidden;clearTimeout(hto)};$('hx').onclick=()=>{$('hint').hidden=true};

/* ===== サンプル ===== */
function blob(col){
  const c=document.createElement('canvas');c.width=c.height=320;const g=c.getContext('2d'),e=(x,y,rx,ry,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.283);g.fill()};
  e(160,180,120,110,col);e(120,130,45,26,'rgba(255,255,255,.4)');e(115,165,13,18,'#2b2140');e(205,165,13,18,'#2b2140');e(120,158,5,5,'#fff');e(210,158,5,5,'#fff');
  e(160,222,26,20,'#7a1f3d');e(160,232,15,8,'#ff8fa3');e(88,205,16,9,'rgba(255,90,120,.35)');e(232,205,16,9,'rgba(255,90,120,.35)');return c;
}
const cs=(a,k,v,ph)=>{a.ch[k]={a:v[0],hz:v[1],w:v[2],d:v[3]||0,e:v[4]||0,ph:ph||0}};
const mkpin=(t,x,y,r,o)=>({t,x,y,r,a:o.a!==undefined?o.a:(t==='p'?1:.6),vx:o.vx||0,vy:o.vy||0,b:o.b||0,hz:o.hz||1,w:o.w||'sin',ma:o.ma||0,md:o.md||0,mw:o.mw||'sin',ph:0});
function resetAll(){pushUndo();AC=[];uid=0;sel=null;projReset();scnLoad(null);DOC.w=DOC.h=0;fit(true);canvasUi();Z.s=1;Z.x=Z.y=0;paused=false;$('pl').textContent='⏸ とめる';pzSync();BG.img=null;BG.b=0;BG.m='solid';BG.c=BG.c2='#ffffff';BG.v=(BG.v||0)+1}
/* 通知を出す。既定は7秒で消える（×でも閉じられる）。成功の短い通知は、ms（ミリ秒）を渡して早く消せる（台帳Z-116）。エラー・警告は渡さない＝読み逃さない */
function note(t,ms){$('ht').textContent=t;$('hint').hidden=false;clearTimeout(hto);hto=setTimeout(()=>{$('hint').hidden=true},ms>0?ms:7000)}
function demoA(){
  resetAll();BG.m='grad';BG.c='#ffe8f0';BG.c2='#ffc4d8';bgUi();
  const c=add();setImg(c,blob('#ff9ec0'));Object.assign(c,{fx:.34,fy:.64,size:1.7,name:'ぱくぱく'});cs(c,'s',[.05,3,'sin']);
  const g=c.mask.getContext('2d');g.fillStyle='#ff3b7a';g.beginPath();g.ellipse(128,178,22,18,0,0,6.283);g.fill();c.hasMask=true;c.mkv=1;
  ['🍓','🍩','🍎'].forEach((e,i)=>{const o=add(e);Object.assign(o,{size:.26,to:c.id,att:true,maskTo:true,ox:.95,oy:.194,name:'えさ'+(i+1)});cs(o,'m',[1.615,.5,'ramp',180,1],i/3)});
  const t=addSpecial('t');t.txt='もぐもぐ♪';t.tcol='#7a1f3d';setImg(t,txtCv(t.txt,t.tcol));Object.assign(t,{fx:.72,fy:.2,size:1.3});cs(t,'m',[.08,.8,'noise',90]);
  AC.forEach(a=>{if(!a.att)a.fy*=seeH()});setSel(AC[0]);note('ぱくぱく：えさ側の「対象のマスクで隠す」をオンにして、対象（顔）のマスク領域に入った部分を消しています。各タブを触ると中身を変えられます。');
}
function demoB(){
  resetAll();BG.m='grad';BG.c='#3a2470';BG.c2='#7a4fc0';bgUi();
  const c=add();setImg(c,blob('#7be0a4'));Object.assign(c,{fx:.5,fy:.66,size:2.3,name:'ぐにゃ'});cs(c,'m',[.22,.9,'bounce',90,1]);
  c.pins=[mkpin('s',.34,.47,.28,{a:200,b:160,hz:.5,ma:.08,mw:'circle'}),mkpin('b',.7,.62,.3,{a:.5,b:.45,hz:1.3,w:'decay'}),mkpin('p',.5,.78,.3,{vy:-.12,b:.9,hz:.9}),mkpin('b',.5,.22,.2,{a:-.6,b:.5,hz:.7,ma:.1,md:0,mw:'sin'})];
  const t=addSpecial('t');t.txt='ぐにゃ〜';t.tcol='#ffe066';setImg(t,txtCv(t.txt,t.tcol));Object.assign(t,{fx:.5,fy:.14,size:1.6});cs(t,'r',[6,1.2,'sin']);
  AC.forEach(a=>{if(!a.att)a.fy*=seeH()});setSel(AC[0]);note('ぐにゃぐにゃ：「歪み」の螺旋・膨らみ・タッチを重ね、軌道と反復で動かしています。');
}
/* サンプルアニメ「クマと大きい魚」（台帳Z-318）：正面を向いて立つクマが顔を下に向け、下から上へ何度も逃げようとする大きい魚に食いつく。
   マスクの使い方の見本：クマの「頭（口の中を除く）・両腕」と、下あご（別の絵）にマスクを描いてあり、魚は「対象のマスクで隠す」＝対象はレイヤー全体。
   魚は一番手前に描かれるが、マスクの所だけ消えるので、口の中に入り、手の奥にあるように見える。下あごは上下の往復でかむ（マスクも一緒に動く）。
   寸法は「設計の単位」で描き、見えている範囲に収まる倍率kで置く。 */
function bearArt(){
  const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const FUR='#8d5b3a',DARK='#6b432a',MUZ='#d0a47a',LINE='#3b2416',TOOTH='#fffdf4';
  const paint=(g,f,s,lw)=>{g.fillStyle=f;g.fill();g.strokeStyle=s||LINE;g.lineWidth=lw||9;g.lineJoin=g.lineCap='round';g.stroke()};
  const oval=(g,x,y,rx,ry,f,a)=>{g.beginPath();g.ellipse(x,y,rx,ry,a||0,0,6.2832);paint(g,f)};
  const poly=(g,pts,f,s,lw)=>{g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();paint(g,f,s,lw)};
  const limb=(g,pts,w,f)=>{g.lineCap=g.lineJoin='round';for(const[c,lw]of[[LINE,w+18],[f,w]]){g.beginPath();g.moveTo(pts[0],pts[1]);g.quadraticCurveTo(pts[2],pts[3],pts[4],pts[5]);g.strokeStyle=c;g.lineWidth=lw;g.stroke()}};
  const line=(g,pts,w,c)=>{g.lineCap='round';g.beginPath();g.moveTo(pts[0],pts[1]);g.quadraticCurveTo(pts[2],pts[3],pts[4],pts[5]);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
  const claw=(g,x,y,dx,dy)=>poly(g,[x+dy*11,y-dx*11,x+dx*42,y+dy*42,x-dy*11,y+dx*11],TOOTH,LINE,5);
  const both=fn=>{fn(x=>x,1);fn(x=>1000-x,-1)};   /* 左右対称 */
  /* 下を向いた頭（口の中より上の部分）：絵にもマスクにも、同じ形を使う */
  const head=g=>{
    both(X=>{oval(g,X(318),105,74,74,FUR);oval(g,X(322),110,38,38,MUZ)});          /* 耳は上の両端 */
    oval(g,500,285,226,218,FUR);                                                    /* 頭のてっぺんと額が大きく見える */
    for(let x=418;x<=582;x+=41)poly(g,[x-17,520,x+17,520,x,574],TOOTH,LINE,5);      /* 上の歯 */
    g.beginPath();g.moveTo(460,368);g.bezierCurveTo(482,352,518,352,540,368);g.bezierCurveTo(568,430,662,440,648,508);g.bezierCurveTo(628,556,548,532,500,532);g.bezierCurveTo(452,532,372,556,352,508);g.bezierCurveTo(338,440,432,430,460,368);g.closePath();paint(g,MUZ);
    oval(g,500,486,66,42,'#24150d');oval(g,480,471,13,9,'#8a7a70');line(g,[500,526,500,529,500,532],8,LINE);   /* 鼻は一番下 */
    both((X,d)=>{                                                                    /* 下を見る目：上まぶたが半分かぶり、黒目は下 */
      oval(g,X(400),392,40,38,'#fff');g.beginPath();g.arc(X(406),409,19,0,6.2832);g.fillStyle='#1d1210';g.fill();
      g.beginPath();g.arc(X(400),393,44,Math.PI,0);g.closePath();paint(g,DARK);
      line(g,[X(343),318,X(396),328,X(460),368],19,LINE)})};
  const arms=g=>both((X,d)=>{limb(g,[X(268),520,X(85),735,X(320),770],130,FUR);oval(g,X(340),770,74,66,FUR,.3*d);for(let i=0;i<3;i++)claw(g,X(383),734+i*34,.95*d,.3)});

  const body=cvs(1000,1000),g=body.getContext('2d');
  both(X=>{limb(g,[X(345),730,X(300),800,X(318),895],180,DARK);oval(g,X(305),928,128,54,FUR);for(let i=-1;i<=1;i++)claw(g,X(305+i*58),958,0,.95)});   /* 両足 */
  oval(g,500,622,272,258,FUR);g.beginPath();g.ellipse(500,690,160,165,0,0,6.2832);g.fillStyle=MUZ;g.fill();   /* 胴・腹 */
  both((X,d)=>oval(g,X(288),452,128,112,FUR,-.35*d));                               /* 盛り上がった肩（頭を下げている） */
  oval(g,500,568,112,80,'#5a1620');oval(g,500,610,62,34,'#c4525f');                /* 口の中・舌 */
  head(g);
  both(X=>{g.beginPath();g.moveTo(X(250),150);g.bezierCurveTo(X(212),208,X(228),232,X(252),232);g.bezierCurveTo(X(280),228,X(284),204,X(250),150);paint(g,'#9fdcff','#3b84b8',6)});   /* 汗 */
  arms(g);

  const jawShape=g=>{ /* 原点＝口の下の中央 */
    for(let x=-64;x<=64;x+=32)poly(g,[x-14,38+(64-Math.abs(x))*.12,x+14,38+(64-Math.abs(x))*.12,x,-4],TOOTH,LINE,5);
    g.beginPath();g.moveTo(-128,-48);g.bezierCurveTo(-92,20,-52,40,0,42);g.bezierCurveTo(52,40,92,20,128,-48);g.bezierCurveTo(158,-28,140,60,82,96);g.bezierCurveTo(30,122,-30,122,-82,96);g.bezierCurveTo(-140,60,-158,-28,-128,-48);g.closePath();paint(g,FUR);
    line(g,[-72,68,0,100,72,68],14,MUZ)};
  const jaw=cvs(400,400),j=jaw.getContext('2d');j.translate(200,200);jawShape(j);

  /* マスク：絵と同じ座標で、同じ形を塗る */
  const mask=(w,fn)=>{const m=nb(),t=cvs(MR,MR),q=t.getContext('2d');q.scale(MR/w,MR/w);fn(q);
    const o=m.getContext('2d');o.drawImage(t,0,0);o.globalCompositeOperation='source-in';o.fillStyle='#ff3b7a';o.fillRect(0,0,MR,MR);return m};

  const fish=cvs(500,1100),f=fish.getContext('2d');f.scale(1.25,1);   /* 太らせて、大きい大きい魚に */
  poly(f,[190,880,40,1085,140,1055,200,990,265,1055,365,1085,215,880],'#3f6f8d','#1f3b4e',10);     /* 尾びれ */
  poly(f,[300,420,392,560,372,650,318,640],'#3f6f8d','#1f3b4e',9);                                  /* 背びれ */
  poly(f,[85,620,12,735,70,745,112,700],'#3f6f8d','#1f3b4e',9);
  const shape=()=>{f.beginPath();f.moveTo(200,14);f.bezierCurveTo(320,60,358,240,352,420);f.bezierCurveTo(346,640,262,780,222,915);f.lineTo(182,915);f.bezierCurveTo(140,780,54,640,48,420);f.bezierCurveTo(42,240,80,60,200,14);f.closePath()};
  shape();f.fillStyle='#eef1ee';f.fill();
  f.save();shape();f.clip();f.fillStyle='#4f86a8';f.fillRect(200,0,200,940);f.fillStyle='#e8838e';f.fillRect(188,420,46,540);
  f.strokeStyle='rgba(25,55,75,.35)';f.lineWidth=5;for(let y=330,r=0;y<840;y+=48,r++)for(let x=70+(r%2)*26;x<340;x+=52){f.beginPath();f.arc(x,y,24,.25,2.9);f.stroke()}
  f.restore();shape();f.strokeStyle='#1f3b4e';f.lineWidth=11;f.lineJoin='round';f.stroke();
  line(f,[52,440,200,515,348,440],7,'#1f3b4e');
  for(const x of[122,278]){oval(f,x,350,46,46,'#fff');oval(f,x,335,20,20,'#14212b');oval(f,x+6,328,6,6,'#fff')}   /* こちら向きの両目 */
  poly(f,[235,455,330,590,258,575],'#3f6f8d','#1f3b4e',9);

  return{body,jaw,fish,mBody:mask(1000,q=>{head(q);arms(q)}),mJaw:mask(400,q=>{q.translate(200,200);jawShape(q)})};
}
function demoBear(){
  const art=bearArt();resetAll();BG.m='solid';BG.c='#d6efff';bgUi();setTab('mo');
  /* 見えている範囲（上のボタンの下から）に、幅960×高さ1420の構図を収める（魚の尾は、その下へはみ出してよい） */
  const v=vis(),top=v.y0+48,vw=v.x1-v.x0,vh=Math.max(120,v.y1-top-4),k=Math.min(vw/960,vh/1420);
  const X=x=>((v.x0+v.x1)/2+(x-500)*k)/W,Y=y=>(top+(vh-1420*k)/2+(y-20)*k)/H,SZ=u=>u*k/S0;
  const bear=add(null,art.body,{name:'クマ',fx:X(500),fy:Y(500),size:SZ(1000),mask:art.mBody,hasMask:true,mkv:1});
  const jaw=add(null,art.jaw,{name:'下あご',to:bear.id,att:true,ox:0,oy:(626-500)/1000,size:SZ(400),mask:art.mJaw,hasMask:true,mkv:1});
  const fish=add(null,art.fish,{name:'大きい魚',fx:X(500),fy:Y(1092),size:SZ(1100),to:curLid,toType:'layer',maskTo:true});
  cs(jaw,'m',[30*k/S0,2.4,'sin',270,1]);cs(bear,'r',[1.2,.85,'noise']);
  cs(fish,'m',[230*k/S0,.85,'kick',90,1]);cs(fish,'r',[5,3.1,'sin']);cs(fish,'s',[.035,5.2,'sin']);
  fish.ch.m.v=.5;fish.ch.r.v=.3;   /* 上下の速さも揺れも、一定にしない */
  setSel(fish);Z.s=1;Z.x=Z.y=0;   /* 付いている絵を足す時の自動の画面移動を打ち消す（構図は、見えている範囲に合わせて置いてある） */
  note('クマと魚：「動き」タブで、魚の揺れ（プリセット「はげしく揺らす」「揺れをなくす」）と、上下の速さ（往復の「はやさ」「速さの変動」）を変えられます。魚は、クマのマスクの所だけ消える設定なので、口の中に入って見えます。',9000);
}
$('mBear').onclick=()=>demoBear();
$('demo').onchange=e=>{const f=Object.assign({bear:demoBear,a:demoA,b:demoB},ARTDEMOS)[e.target.value];if(f)f();e.target.value=''};
