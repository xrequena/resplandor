from playwright.sync_api import sync_playwright
from fake import Fake
U='http://127.0.0.1:8123/'
f=Fake(lag=.2)
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':375,'height':667}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.route('https://api.spotify.com/**',f); g.goto(U)
    g.evaluate("store.set('client','a'.repeat(32)); store.set('tok',{a:'A',r:'R',e:Date.now()+3600e3})"); g.reload(); g.wait_for_timeout(1500)
    g.goto(U+'#/descubrir'); g.wait_for_timeout(2500); print('disabled before play', g.evaluate("$('#seek input').disabled"), g.inner_text('#tot'))
    g.screenshot(path='shots/d1.png')
    g.click('[data-act=dPlay]'); g.wait_for_timeout(2000); print('disabled after', g.evaluate("$('#seek input').disabled"), g.inner_text('#cur'), g.inner_text('#tot'))
    g.click('[data-act=dList]'); g.wait_for_timeout(500); print(g.locator('dialog .opt').count()); g.click('dialog [data-act=saveTo]'); g.wait_for_timeout(500)
    print([l for l in f.log if l[1]=='POST' and 'items' in l[2]][-1:], g.inner_text('#toast'))
    g.screenshot(path='shots/d2.png'); print(er); b.close()
