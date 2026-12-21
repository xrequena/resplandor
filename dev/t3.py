from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8123/'
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':390,'height':844},has_touch=True); g=c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e))); g.on('console',lambda m:m.type=='error' and er.append(m.text))
    g.goto(U); g.click('text=Ver la demo'); g.wait_for_timeout(1500); g.evaluate('syncHist()'); g.wait_for_timeout(300); g.goto(U+'#/biblioteca'); g.goto(U+'#/'); g.wait_for_timeout(1500)
    g.evaluate("document.querySelector('#view').scrollTop=600"); g.wait_for_timeout(400); g.screenshot(path='shots/n1.png')
    g.click('.row a >> nth=0'); g.wait_for_timeout(1200); g.screenshot(path='shots/n2.png')
    g.click('[data-act=saveMix]'); g.wait_for_timeout(600); print('toast',g.inner_text('#toast'))
    g.locator('#view .song button[data-act=song]').nth(2).click(); g.wait_for_timeout(1500); print('suena',g.inner_text('#mini b'))
    g.goto(U+'#/hora'); g.wait_for_timeout(800); print('hora', g.inner_text('.pinfo'))
    g.goto(U+'#/descubrir'); g.wait_for_timeout(1500); g.screenshot(path='shots/n3.png'); n0=g.inner_text('#dn')
    z=g.locator('#dz').bounding_box(); y=z['y']+z['height']/2
    g.mouse.move(200,y); g.mouse.down(); [g.mouse.move(200+i*20,y) for i in range(1,10)]; g.screenshot(path='shots/n4.png'); g.mouse.up(); g.wait_for_timeout(900)
    print('desc',n0,'->',g.inner_text('#dn'),g.inner_text('#toast'))
    g.click('[data-act=dPlay]'); g.wait_for_timeout(1500); print('dplay suena',g.inner_text('#dz h1'), g.evaluate('S.p.item.name'))
    g.click('[data-act=dNo]'); g.wait_for_timeout(1800); print('auto',g.inner_text('#dz h1'), g.evaluate('S.p.item.name'))
    g.goto(U+'#/player'); g.wait_for_timeout(1500); g.screenshot(path='shots/n5.png')
    g.click('.dev'); g.wait_for_timeout(500); g.screenshot(path='shots/n6.png'); g.keyboard.press('Escape')
    g.click('[data-act=story]'); g.wait_for_timeout(800); g.screenshot(path='shots/n7.png'); g.keyboard.press('Escape')
    g.goto(U+'#/resumen'); g.wait_for_timeout(1800); g.evaluate("document.querySelector('#view').scrollTop=9999"); g.wait_for_timeout(400); g.screenshot(path='shots/n8.png')
    print(er); b.close()
