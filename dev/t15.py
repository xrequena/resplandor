from playwright.sync_api import sync_playwright
from fake import Fake
import time
U='http://127.0.0.1:8123/'
f=Fake(lag=.2)
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':390,'height':844}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.route('https://api.spotify.com/**',f); g.goto(U)
    g.evaluate("store.set('client','a'.repeat(32)); store.set('tok',{a:'A',r:'R',e:Date.now()+3600e3})"); g.reload(); g.wait_for_timeout(2000); g.reload(); g.wait_for_timeout(2500)
    print('recent:', g.locator('#recent .name').all_text_contents())
    g.goto(U+'#/playlist/p1'); g.wait_for_timeout(1200)
    g.fill('[name=pf]','Tema 2'); g.wait_for_timeout(800); print('filtro', g.locator('#pl .song:not([hidden])').count())
    g.fill('[name=pf]',''); g.wait_for_timeout(600)
    r=g.locator('#pl .song').first.bounding_box(); g.mouse.move(r['x']+100,r['y']+30); g.mouse.down(); g.wait_for_timeout(650); g.mouse.up(); g.wait_for_timeout(300)
    print('menu', g.locator('dialog .opt').all_text_contents(), 'played?', [l for l in f.log if l[2]=='/me/player/play'])
    g.click('dialog [data-act=mQueue]'); g.wait_for_timeout(500); print(g.inner_text('#toast'))
    g.click('[data-act=plMenu]'); g.click('dialog [data-act=plCheck]'); g.wait_for_timeout(1200); print(g.inner_text('dialog')[:160].replace('\n',' | ')); g.keyboard.press('Escape')
    g.click('[data-act=playlist]'); g.wait_for_timeout(1500)
    g.click('[data-act=more]'); g.wait_for_timeout(300); print(g.locator('dialog .opt').all_text_contents())
    g.click('dialog [data-act=timer]'); g.wait_for_timeout(300); g.click('dialog [data-m=end]'); g.wait_for_timeout(300); print(g.inner_text('#toast'))
    g.evaluate("S.p.progress_ms = S.p.item.duration_ms - 500; S.p.at=Date.now()"); g.wait_for_timeout(1500); print('sleep paused:', [l for l in f.log if l[2]=='/me/player/pause'][-1:], g.evaluate("S.sleep"))
    g.evaluate("A.more()"); g.click('dialog [data-act=coche]'); g.wait_for_timeout(1000); print(g.url, g.inner_text('.coche .tit h1')); g.screenshot(path='shots/c1.png')
    g.click('.cbig [data-act=next]'); g.wait_for_timeout(1500); print('coche next', g.inner_text('.coche .tit h1'), f.i)
    g.goto(U+'#/resumen'); g.wait_for_timeout(2500); print('mes', g.locator('#extra h2').all_text_contents()); g.screenshot(path='shots/c2.png', full_page=True)
    g.goto(U+'#/descubrir'); g.wait_for_timeout(2500); print('chips', g.locator('#dchips button').all_text_contents()); g.click('#dchips button >> nth=2'); g.wait_for_timeout(2000); print('pressed', g.locator('#dchips [aria-pressed=true]').all_text_contents(), g.inner_text('#dz h1')); g.screenshot(path='shots/c3.png')
    print(er); b.close()
