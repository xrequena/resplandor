from playwright.sync_api import sync_playwright
from fake import Fake
import time
U='http://127.0.0.1:8123/'
f=Fake(lag=0.7)
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':390,'height':844}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.route('https://api.spotify.com/**',f); g.goto(U)
    g.evaluate("store.set('client','a'.repeat(32)); store.set('tok',{a:'A',r:'R',e:Date.now()+3600e3})"); g.reload(); g.wait_for_timeout(2000); g.reload(); g.wait_for_timeout(1500)
    print('carrusel tras historial:', g.locator('.car em').all_text_contents()[:4])
    g.goto(U+'#/playlist/p1'); g.wait_for_timeout(1000); g.click('[data-act=playlist]'); g.wait_for_timeout(2500)
    seq=[]; acts=['next']*3+['prev_swipe']*2+['next']*2; t0=time.time(); k=0; nextat=0
    while time.time()-t0<7:
        el=time.time()-t0
        if k<len(acts) and el>=nextat:
            a=acts[k]; k+=1; nextat=el+0.45
            if a=='next': g.click('[data-act=next]')
            else: g.mouse.move(80,300); g.mouse.down(); [g.mouse.move(80+i*50,300) for i in range(1,6)]; g.mouse.up()
        t=g.inner_text('.tit h1')
        if not seq or seq[-1]!=t: seq.append(t)
        g.wait_for_timeout(40)
    print(seq,'server',f.i,'expected',3-2+2, er); b.close()
