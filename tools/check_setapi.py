#!/usr/bin/env python3
"""本体の設定の窓口 SETAPI の検査（台帳Z-308）。VPの枠・VPの設定欄・VP自身の上限は、別リポジトリのVP側（check_vp_setapi.py）。
使い方：python3 tools/check_setapi.py $PWD/index.html
群：
  S1 本体の窓口：一覧の形／数の設定（範囲・数でない値・確認ポップアップ）／選択肢の設定／本体の設定欄と同じ道（端末に保存・欄の値）
  S6 外の部品（VPなど）が自分の設定を足す入口：SETAPI.onInit／SETAPI.add（足せる・同じidは足さない・壊れた足し方で本体が落ちない）
  S4 触れないもの：pageerror"""

import sys, json
from playwright.sync_api import sync_playwright
F = sys.argv[1]; ok = ng = 0
def chk(n, c, x=''):
    global ok, ng
    if c: ok += 1; print('OK ', n)
    else: ng += 1; print('NG ', n, x)
SRC = """<!doctype html>
<html><head><meta charset="utf-8"></head><body>
<div id="out">-</div>
<script>
window.R = {};
window.go = async function (op, id, v) {
  var r;
  try { r = op === 'list' ? await appSettings.list() : op === 'get' ? await appSettings.get(id) : await appSettings.set(id, v); }
  catch (e) { r = { thrown: String(e) }; }
  window.R[op + ':' + id + ':' + JSON.stringify(v)] = r;
  document.getElementById('out').textContent = JSON.stringify(r).slice(0, 200);
  return r;
};
</script></body></html>"""
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1000, 'height': 900})
    pg = ctx.new_page(); errs = []; dlg = []; mode = {'accept': True}
    pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    def on_dialog(d):
        dlg.append(d.message[:40]); d.accept() if mode['accept'] else d.dismiss()
    pg.on('dialog', on_dialog)
    pg.goto('file://' + F + '?start=sample&ui=win'); pg.wait_for_timeout(700)
    ev = lambda js, a=None: pg.evaluate(js, a) if a is not None else pg.evaluate(js)
    # ---------- S1 本体の窓口
    L = ev("()=>SETAPI.list()")
    ids = [x['id'] for x in L]
    chk('S1 一覧に、上限・動画の重さ・見た目・操作の方式がある', all(k in ids for k in ('limit.cv', 'limit.liq', 'video.cap', 'video.exMax', 'skin.dens', 'skin.skin', 'ui.method')), ids[:6])
    chk('S1 一覧の各項目に、名前・種類・説明・いまの値がある（関数は渡さない）', all(x['label'] and x['kind'] in ('number', 'choice') and x['note'] and 'value' in x and 'get' not in x and 'set' not in x for x in L))
    chk('S1 数の項目には範囲、選択肢の項目には選択肢がある', all(('min' in x and 'max' in x) if x['kind'] == 'number' else len(x['choices']) >= 2 for x in L))
    r = ev("()=>SETAPI.set('limit.cv',6000)")
    chk('S1 数を変えられる（欄・本体の値・端末の保存が同じ）', r['ok'] and r['value'] == 6000 and ev("()=>LIM.cv")==6000 and ev("()=>$('limCv').value")=='6000' and json.loads(ev("()=>localStorage.getItem('am_limits')"))['cv']==6000, r)
    chk('S1 変える前の値を返す', r['before'] == 8192, r)
    for bad, why in ((-1, '負'), ('abc', '数でない'), (1e12, '大きすぎ'), (None, 'null'), ('', '空')):
        r = ev("v=>SETAPI.set('limit.cv',v)", bad) if bad is not None else ev("()=>SETAPI.set('limit.cv',null)")
        chk('S1 変えない：' + why, (not r['ok']) and ev("()=>LIM.cv") == 6000 and r.get('reason'), r)
    r = ev("()=>SETAPI.set('limit.nothing',1)"); chk('S1 知らない設定は理由を返す', (not r['ok']) and '知らない' in r['reason'], r)
    r = ev("()=>SETAPI.set('__proto__',1)"); chk('S1 __proto__ のような名前も、知らない設定として断る', not r['ok'], r)
    n0 = len(dlg); mode['accept'] = False
    r = ev("()=>SETAPI.set('limit.cv',99999)")
    chk('S1 目安を超える値は確認が出て、やめると変わらない（台帳Z-16と同じ道）', len(dlg) == n0 + 1 and not r['ok'] and ev("()=>LIM.cv") == 6000 and ev("()=>$('limCv').value") == '6000', (dlg, r))
    mode['accept'] = True; n0 = len(dlg)
    r = ev("()=>SETAPI.set('limit.cv',99999)")
    chk('S1 確認で許可すると変わる', len(dlg) == n0 + 1 and r['ok'] and ev("()=>LIM.cv") == 99999, (dlg, r))
    ev("()=>SETAPI.set('limit.cv',8192)")
    r = ev("()=>SETAPI.set('video.cap',480)"); chk('S1 動画の重さも変えられ、端末に保存される', r['ok'] and ev("()=>VD.cap") == 480 and json.loads(ev("()=>localStorage.getItem('am_vdset')"))['cap'] == 480, r)
    ev("()=>SETAPI.set('video.cap',640)")
    r = ev("()=>SETAPI.set('skin.dens','compact')")
    chk('S1 見た目（選択肢）を変えられ、画面に反映される', r['ok'] and ev("()=>document.documentElement.getAttribute('data-dens')") == 'compact' and ev("()=>$('skD').value") == 'compact', r)
    r = ev("()=>SETAPI.set('skin.dens','nonsense')"); chk('S1 選択肢にない値は断り、選べる値を返す', (not r['ok']) and 'compact' in r['choices'] and ev("()=>SKIN.cur.dens") == 'compact', r)
    r = ev("()=>SETAPI.set('skin.dens',5)"); chk('S1 選択肢の項目に数を渡しても断る', not r['ok'], r)
    ev("()=>SETAPI.set('skin.dens','auto')")
    r = ev("()=>SETAPI.set('import.size','fit')"); chk('S1 画像を置く大きさ（選択肢）を変えられ、欄と端末の保存が同じ', r['ok'] and ev("()=>IMP.mode") == 'fit' and ev("()=>$('impm').value") == 'fit' and ev("()=>localStorage.getItem('am_import')") == 'fit', r)
    ev("()=>SETAPI.set('import.size','orig')")
    r = ev("()=>SETAPI.set('ui.method','win')"); chk('S1 操作の方式を窓に切り替えられる（?ui=win のため同じ値＝変更なしで成功）', r['ok'] and ev("()=>UIM.m") == 'win', r)
    r = ev("()=>SETAPI.set('ui.method','box')"); chk('S1 道具箱に切り替えられる', r['ok'] and ev("()=>document.body.classList.contains('ubox')"), r)
    ev("()=>SETAPI.set('ui.method','win')")
    # ---------- S6 外の部品が、自分の設定を足す入口
    ev("()=>{window.__ext=0;SETAPI.onInit(add=>{window.__ext++;add({id:'ext.demo',group:'外の部品',label:'外の部品の試し',kind:'number',min:0,max:10,step:1,unit:'個',note:'試験用',get:()=>window.__extv||0,set:v=>{window.__extv=v}})})}")
    ids = [x['id'] for x in ev("()=>SETAPI.list()")]
    chk('S6 すでに一覧ができた後でも、onInit で足した設定が窓口に出る', 'ext.demo' in ids and ev("()=>window.__ext") == 1, ids)
    r = ev("()=>SETAPI.set('ext.demo',3)"); chk('S6 足した設定を変えられる（本体の値には触れない）', r['ok'] and ev("()=>window.__extv") == 3 and ev("()=>LIM.cv") == 8192, r)
    chk('S6 同じidは足せない（本体の設定を上書きできない）', ev("()=>SETAPI.add({id:'limit.cv',group:'x',label:'x',kind:'number',min:0,max:1,step:1,unit:'',note:'x',get:()=>0,set:()=>{}})") is False)
    chk('S6 壊れた足し方（空・idなし）は断るだけで落ちない', ev("()=>[SETAPI.add(null),SETAPI.add({}),SETAPI.add({id:5})].every(x=>x===false)"))
    ev("()=>SETAPI.onInit(()=>{throw new Error('boom')})")
    chk('S6 onInit の中で例外が出ても、本体の窓口は動き続ける', ev("()=>SETAPI.list().length")>10 and not errs, errs[:2])
    # ---------- S4 触れないもの
    chk('S4 pageerror なし', not errs, errs[:2])
    b.close()
print('OK', ok, ' NG', ng); sys.exit(1 if ng else 0)
