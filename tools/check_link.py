#!/usr/bin/env python3
"""外との受け渡し口（2482-link.js。台帳Z-319）の検査。使い方：python3 tools/check_link.py /絶対パス/index.html
L1 同じ出所の読み込み側：amLink（作品の取り出し・読み込み・画像・設定） L2 postMessage（許可する／断る・知らない操作・親以外は無視）
L3 読み込み側の登録：モード一覧に足す・選ぶ・落としたHTMLを渡す・外す L4 単体で開いた時は、HTMLを落とすと理由を知らせる"""
import sys, os, shutil, tempfile
from playwright.sync_api import sync_playwright
F = sys.argv[1]; ok = ng = 0
def chk(n, c, x=''):
    global ok, ng
    if c: ok += 1; print('OK ', n)
    else: ng += 1; print('NG ', n, x)
d = tempfile.mkdtemp(prefix='link_'); shutil.copy(F, os.path.join(d, 'app.html'))
open(os.path.join(d, 'host.html'), 'w', encoding='utf-8').write('<!doctype html><meta charset="utf-8"><body style="margin:0"><iframe id="f" src="app.html?start=sample&ui=win" style="width:100%;height:860px;border:0"></iframe><script>window.got=[];addEventListener("message",e=>{if(e.data&&e.data.app)got.push(e.data)});window.ask=(id,op,args)=>f.contentWindow.postMessage({app:"action-maker",id,op,args},"*")</script>')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files'])
    def new(accept=True):
        pg = b.new_page(viewport={'width': 1000, 'height': 900}); errs = []; dlg = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
        pg.on('dialog', lambda x: (dlg.append(x.message), x.accept() if accept else x.dismiss()))
        pg.goto('file://' + os.path.join(d, 'host.html')); pg.wait_for_timeout(900)
        return pg, errs, dlg
    pg, errs, dlg = new()
    w = pg.frame_locator('#f'); fr = pg.frames[1]; ev = fr.evaluate
    chk('L1 読み込まれた直後に ready を送る', pg.evaluate("()=>got.some(m=>m.event==='ready')"))
    n = ev("()=>AC.length")
    r = ev("async()=>{const t=amLink.project.get();AC.length;const u=amLink.image.get();await amLink.image.add(u,'うつし');const a=AC.length,nm=AC[AC.length-1].name;await amLink.project.set(t);return{t:JSON.parse(t).AC.length,u:u.slice(0,22),a,nm,b:AC.length}}")
    chk('L1 作品の取り出しと読み込み・画像の取り出しと追加', r['t'] == n and r['u'] == 'data:image/png;base64,' and r['a'] == n + 1 and r['nm'] == 'うつし' and r['b'] == n, r)
    r = ev("()=>({n:amLink.settings.list().length,s:amLink.settings.set('limit.cv',3000),g:amLink.settings.get('limit.cv').value,bad:amLink.settings.set('nai',1).ok})")
    chk('L1 設定の一覧・読み書き（知らない設定は断る）', r['n'] > 10 and r['s']['ok'] and r['g'] == 3000 and r['bad'] is False, r)
    pg.evaluate("()=>{got.length=0;ask(1,'hello');ask(2,'project.get');ask(3,'settings.get',['limit.cv']);ask(4,'eval',['1'])}"); pg.wait_for_timeout(700)
    m = {x['re']: x for x in pg.evaluate("()=>got") if 're' in x}
    chk('L2 postMessage：hello・作品・設定に返事が来る', m.get(1, {}).get('ok') and m.get(2, {}).get('ok') and m[3]['data']['value'] == 3000, {k: v.get('ok') for k, v in m.items()})
    chk('L2 知らない操作は断る', m.get(4, {}).get('ok') is False)
    chk('L2 許可は、最初の1回だけ聞く', len(dlg) == 1, dlg)
    r = ev("async()=>{let got=0;const o=window.postMessage;addEventListener('message',e=>{if(e.data&&e.data.re===9)got++});window.postMessage({app:'action-maker',id:9,op:'project.get'},'*');await new Promise(r=>setTimeout(r,300));return got}")
    chk('L2 親でも開いた窓でもない相手（自分自身）からの知らせは無視する', r == 0, r)
    ev("()=>{window.HL=[];amLink.setHost({modes:[{id:'cons2',ico:'🧩',name:'足したモード',note:'試し',before:'cons3'}],open:id=>HL.push('open:'+id),drop:fs=>HL.push('drop:'+fs.map(f=>f.name).join(','))})}")
    r = ev("()=>{modeUi();const ids=MODES.map(m=>m.id);modeSet('cons2');dropRoute([new File(['<p>a</p>'],'a.html',{type:'text/html'})]);return{ids,H:HL}}")
    chk('L3 モードを足せて（指定の前）、選ぶと読み込み側へ知らせる・落としたHTMLを渡す', r['ids'] == ['edit', 'cons1', 'cons2', 'cons3'] and r['H'] == ['open:cons2', 'drop:a.html'], r)
    r = ev("()=>{amLink.setHost(null);return MODES.map(m=>m.id)}")
    chk('L3 登録を外すと、元の一覧に戻る', r == ['edit', 'cons1', 'cons3'], r)
    r = ev("()=>{amLink.pause(true);const a=paused;amLink.pause(false);return[a,paused]}")
    chk('L1 再生を止める・戻す', r == [True, False], r)
    chk('L1〜L3 pageerror なし', not errs, errs[:2])
    pg.close()
    pg, errs, dlg = new(accept=False)
    pg.evaluate("()=>{got.length=0;ask(5,'project.get')}"); pg.wait_for_timeout(500)
    m = [x for x in pg.evaluate("()=>got") if x.get('re') == 5]
    chk('L2 断ると、中身は渡さない', m and m[0]['ok'] is False and 'data' not in m[0], m)
    pg.close()
    pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    pg.goto('file://' + F + '?start=sample'); pg.wait_for_timeout(600)
    r = pg.evaluate("()=>{const n=AC.length;dropRoute([new File(['<p>a</p>'],'a.html',{type:'text/html'})]);return[AC.length-n,document.getElementById('ht').textContent]}")
    chk('L4 単体では、HTMLを落とすと理由を知らせて何も足さない', r[0] == 0 and 'ビジュアルプログラミングのアプリで開いて' in r[1], r)
    chk('L4 pageerror なし', not errs, errs[:2])
    b.close()
shutil.rmtree(d, ignore_errors=True)
print('OK', ok, ' NG', ng); sys.exit(1 if ng else 0)
