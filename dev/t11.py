from playwright.sync_api import sync_playwright
from fake import Fake
U='http://127.0.0.1:8123/'
f=Fake()
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':390,'height':844}); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.on('console',lambda m:print('LOG',m.text))
    g.route('https://api.spotify.com/**',f); g.goto(U)
    g.evaluate("store.set('client','a'.repeat(32)); store.set('tok',{a:'A',r:'R',e:Date.now()+3600e3})"); g.reload(); g.wait_for_timeout(1500)
    g.goto(U+'#/playlist/p1'); g.wait_for_timeout(1000); g.click('[data-act=playlist]'); g.wait_for_timeout(1500); g.goto(U+'#/playlist/p1'); g.wait_for_timeout(800)
    bb=g.locator('#mini').bounding_box(); print(bb, g.evaluate(f"document.elementFromPoint(150,{bb['y']+33}).outerHTML.slice(0,90)"))
    g.evaluate("['pointerdown','pointerup','pointercancel'].forEach(t=>$('#mini').addEventListener(t,e=>console.log(t,e.target.tagName)))")
    y=bb['y']+33; g.mouse.move(150,y); g.mouse.down(); [g.mouse.move(150-i*20,y) for i in range(1,7)]; g.mouse.up(); g.wait_for_timeout(1500); print(g.inner_text('#mini b'), f.i, er); b.close()
