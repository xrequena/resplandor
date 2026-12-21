from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8123/'
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True); g=c.new_page()
    er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.on('console',lambda m:m.type=='error' and er.append(m.text))
    g.goto(U); g.wait_for_timeout(900); g.screenshot(path='shots/0.png')
    g.click('text=Ver la demo'); g.wait_for_timeout(1500); g.screenshot(path='shots/1.png')
    # deslizar
    q=g.locator('.car').bounding_box(); y=q['y']+90; cl=c.new_cdp_session(g)
    m=lambda t,x:cl.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y}]})
    m('touchStart',250); [ (m('touchMove',250-i*15),g.wait_for_timeout(16)) for i in range(1,9)]; m('touchEnd',0); g.wait_for_timeout(900)
    print('tras deslizar',g.locator('.car .mid').get_attribute('aria-label'),g.url); g.screenshot(path='shots/2.png')
    g.locator('.car .mid').click(); g.wait_for_timeout(1200); print(g.url); g.screenshot(path='shots/3.png')
    g.locator('#pl .song .b').nth(3).click(); g.wait_for_timeout(300)
    g.click('[data-act=playlist]'); g.wait_for_timeout(1800); print(g.url); g.screenshot(path='shots/4.png')
    g.click('[aria-label=Siguiente]'); g.wait_for_timeout(1500); print('siguiente:',g.inner_text('.tit h1'))
    g.click('.next'); g.wait_for_timeout(600); g.screenshot(path='shots/5.png'); print(g.locator('dialog b').all_inner_texts()[:4]); g.keyboard.press('Escape')
    g.click('[data-act=like]'); g.locator('#volr input').fill('20'); g.locator('#seek input').fill('50'); g.wait_for_timeout(700); print('vol',g.evaluate('D.st.vol'),g.inner_text('#cur'))
    g.click('[data-act=close]'); g.wait_for_timeout(500); print('cierra a',g.url)
    g.click('.dock a[data-t=buscar]'); g.wait_for_timeout(1000); g.screenshot(path='shots/6.png'); g.fill('[name=q]','clarent'); g.wait_for_timeout(900); print(g.locator('#res b').all_inner_texts())
    g.click('.dock a[data-t=biblioteca]'); g.wait_for_timeout(1000); g.screenshot(path='shots/7.png')
    g.click('.dock a[data-t=resumen]'); g.wait_for_timeout(1300); g.screenshot(path='shots/8.png')
    g.set_viewport_size({'width':375,'height':667}); g.goto(U+'#/'); g.wait_for_timeout(300); g.click('#mini a'); g.wait_for_timeout(1200); g.screenshot(path='shots/9.png')
    print(er); b.close()
