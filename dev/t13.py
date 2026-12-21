from playwright.sync_api import sync_playwright
from fake import Fake
U='http://127.0.0.1:8123/'
f=Fake()
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':390,'height':844}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.route('https://api.spotify.com/**',f); g.goto(U)
    g.evaluate("store.set('client','a'.repeat(32)); store.set('tok',{a:'A',r:'R',e:Date.now()+3600e3})"); g.reload(); g.wait_for_timeout(1500)
    g.goto(U+'#/playlist/p1'); g.wait_for_timeout(800); g.click('[data-act=playlist]'); g.wait_for_timeout(1800)
    g.click('[data-act=more]'); g.wait_for_timeout(300); print(g.locator('dialog .opt').all_text_contents()); g.screenshot(path='shots/m1.png')
    g.click('dialog [data-act=artist]'); g.wait_for_timeout(1500); print(g.url, g.inner_text('.pinfo h1'))
    g.goto(U+'#/player'); g.wait_for_timeout(800); g.click('.tit p'); g.wait_for_timeout(1500); print(g.url)
    # whole-app smoke: every tab
    for h in ['#/','#/buscar','#/biblioteca','#/resumen','#/hora','#/descubrir']:
        g.goto(U+h); g.wait_for_timeout(1500); print(h, 'ok' if not er else er[-1])
    g.goto(U+'#/buscar'); g.wait_for_timeout(800); g.click('#arts [data-act=artist]'); g.wait_for_timeout(1500); print('arts ->', g.url)
    g.goto(U+'#/resumen'); g.wait_for_timeout(1500); g.screenshot(path='shots/m2.png'); print(er); b.close()
