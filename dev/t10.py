from playwright.sync_api import sync_playwright
from fake import Fake
import time
U='http://127.0.0.1:8123/'
f=Fake()
def drag(g,x0,y0,x1,y1,steps=6):
    g.mouse.move(x0,y0); g.mouse.down()
    for i in range(1,steps+1): g.mouse.move(x0+(x1-x0)*i/steps,y0+(y1-y0)*i/steps)
    g.mouse.up()
def watch(g,ms):
    seq=[]; end=time.time()+ms/1000
    while time.time()<end:
        t=g.inner_text('.tit h1') if g.locator('.tit h1').count() else '-'
        if not seq or seq[-1]!=t: seq.append(t)
        g.wait_for_timeout(60)
    return seq
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':390,'height':844}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.route('https://api.spotify.com/**',f); g.goto(U)
    g.evaluate("store.set('client','a'.repeat(32)); store.set('tok',{a:'A',r:'R',e:Date.now()+3600e3})"); g.reload(); g.wait_for_timeout(1500)
    print('carrusel:', g.evaluate("$$('.car button').map(b=>b.getAttribute('aria-label'))")[:4])
    g.goto(U+'#/playlist/p1'); g.wait_for_timeout(1000); g.click('[data-act=playlist]'); print('start', watch(g,1800), 'server', f.i)
    for _ in range(5): g.click('[data-act=next]'); g.wait_for_timeout(120)
    print('5x next', watch(g,2500), 'server', f.i)
    g.click('[data-act=next]'); g.wait_for_timeout(150); drag(g,80,300,330,300)
    print('next+back', watch(g,2500), 'server', f.i, 'back', g.evaluate("S.back.map(t=>t.name)"))
    for _ in range(3): drag(g,330,300,60,300); g.wait_for_timeout(100)
    for _ in range(2): drag(g,60,300,330,300); g.wait_for_timeout(100)
    print('3 swipe next, 2 back', watch(g,2500), 'server', f.i)
    g.screenshot(path='shots/f1.png')
    print('stack slabs', g.locator('.stack .slab').count(), g.evaluate("[...document.querySelectorAll('.stack .slab')].map(e=>e.style.opacity).join(',')"))
    drag(g,200,140,200,520); g.wait_for_timeout(900); print('swipe down ->', g.url)
    g.wait_for_timeout(500); drag(g,150,g.locator('#mini').bounding_box()['y']+33,20,g.locator('#mini').bounding_box()['y']+33); print('mini swipe', [watch(g,2000)], g.inner_text('#mini b'), 'server', f.i)
    bb=g.locator('#mini').bounding_box(); drag(g,150,bb['y']+33,150,bb['y']-80); g.wait_for_timeout(700); print('mini up ->', g.url)
    g.evaluate("A.more()"); g.wait_for_timeout(300); print('ver:', g.inner_text('dialog .ver')); g.keyboard.press('Escape')
    g.goto(U+'#/artista/ar2'); g.wait_for_timeout(2000); print('artista:', g.inner_text('.cab h1'), '|', g.inner_text('.cab p'), g.locator('#view [data-act=song]').count())
    g.screenshot(path='shots/f2.png')
    print('errors', er); b.close()
