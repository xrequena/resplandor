# Comprueba la 2.0. Antes: python3 build.py && python3 -m http.server 8123 -d dist
from playwright.sync_api import sync_playwright
from fake import Fake
import json,time
U='http://127.0.0.1:8123/'; f=Fake(lag=.1); bodies=[]; bad=0
def h(r):
    if r.request.method!='GET' and r.request.method!='OPTIONS': bodies.append((r.request.method,r.request.url.split('/v1')[1],r.request.post_data))
    return f(r)
def ok(n,c,x=''):
    global bad
    print('OK  ' if c else 'MAL ',n,x if not c else ''); bad+=not c
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':390,'height':844}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.route('https://api.spotify.com/**',h); g.goto(U)
    g.evaluate("store.set('client','a'.repeat(32)); store.set('tok',{a:'A',r:'R',e:Date.now()+3600e3})"); g.reload(); g.wait_for_timeout(2500)
    go=lambda x,ms=1200:(g.evaluate(f"go('#/{x}')"),g.wait_for_timeout(ms))
    y=lambda:g.evaluate("$('#view').scrollTop")
    # listas largas
    go('playlist/megusta'); g.evaluate("S.plAll()"); g.wait_for_timeout(1500); g.evaluate("$$('#pl [data-act=song]')[150].click()"); g.wait_for_timeout(600)
    x=json.loads([z for z in bodies if '/play?' in z[1]][-1][2]); ok('me gusta: suena la 150',x['offset']['uri'] in x['uris'] and x['uris'][0].endswith('t150'))
    g.click('[data-act=playShuf]'); g.wait_for_timeout(800); x=json.loads([z for z in bodies if '/play?' in z[1]][-1][2]); ok('aleatorio usa toda la lista',any(int(k.split(':')[-1][1:])>100 for k in x['uris']) and len(set(x['uris']))==100); ok('abre reproductor','player' in g.url)
    g.click('[data-act=close]'); g.wait_for_timeout(500); ok('cerrar vuelve a la lista','megusta' in g.url,g.url)
    # volver y posición
    go('biblioteca'); go('playlist/p1'); g.evaluate("$('#view').scrollTop=700"); g.wait_for_timeout(200); go('artista/ar2',1800); ok('artista',g.locator('#pop .song').count()>0 and g.locator('#discos .row a').count()>0); g.click('[aria-label=Volver]'); g.wait_for_timeout(1500); ok('volver a la playlist en su sitio','p1' in g.url and abs(y()-700)<5,(g.url,y()))
    g.click('[aria-label=Volver]'); g.wait_for_timeout(600); ok('volver a biblioteca','biblioteca' in g.url,g.url)
    # buscar
    go('buscar'); g.fill('[name=q]','artista'); g.wait_for_timeout(1000); ok('buscar por tipos',[t for t in g.locator('#res h2').all_text_contents()]==['Canciones','Artistas','Álbumes','Playlists'],g.locator('#res h2').all_text_contents())
    g.click('[data-act=moreTracks]'); g.wait_for_timeout(600); g.press('[name=q]','Enter'); g.fill('[name=q]',''); g.wait_for_timeout(900); ok('búsquedas recientes',g.locator('[data-act=term]').all_text_contents()==['artista'])
    # álbum
    go('album/al1'); ok('álbum',g.locator('#view .song').count()==8); g.click('[data-act=keep]'); g.wait_for_timeout(400); ok('guardar álbum',bodies[-1][0]=='PUT' and 'library' in bodies[-1][1] and 'album' in bodies[-1][1],bodies[-1])
    g.click('#view [data-act=song] >> nth=3'); g.wait_for_timeout(500); x=json.loads([z for z in bodies if '/play?' in z[1]][-1][2]); ok('álbum suena con contexto',x['context_uri']=='spotify:album:al1')
    # editar playlist
    go('playlist/p1'); n=g.locator('#pl .song').count(); g.click('#pl [data-act=row] >> nth=2'); g.wait_for_timeout(300); g.click('dialog [data-act=plRemove]'); g.wait_for_timeout(500); ok('quitar canción',g.locator('#pl .song').count()==n-1 and bodies[-1][0]=='DELETE' and json.loads(bodies[-1][2])=={'items':[{'uri':'spotify:track:t2'}]},bodies[-1])
    g.click('[data-act=plMenu]'); g.click('dialog [data-act=plRename]'); g.fill('dialog [name=n]','Nueva'); g.click('dialog .cta'); g.wait_for_timeout(500); ok('renombrar',g.inner_text('.cab h1')=='Nueva' and bodies[-1][0]=='PUT')
    g.click('[data-act=plMenu]'); g.click('dialog [data-act=plDelete]'); k=len(bodies); g.wait_for_timeout(200); ok('eliminar pide confirmación',len(bodies)==k and 'Eliminar' in g.inner_text('dialog')); g.click('dialog [data-act=shut]')
    # deslizar a la cola
    r=g.locator('#pl .song').first.bounding_box(); g.mouse.move(r['x']+80,r['y']+30); g.mouse.down(); [g.mouse.move(r['x']+80+i*20,r['y']+30) for i in range(1,6)]; g.screenshot(path='/tmp/s/swipe.png'); g.mouse.up(); g.wait_for_timeout(500); ok('deslizar añade a la cola','/me/player/queue' in bodies[-1][1],bodies[-1]); g.wait_for_timeout(600)
    # repetir, me gusta
    g.click('#mini a'); g.wait_for_timeout(700); [ (g.click('.ctl [data-act=repeat]'),g.wait_for_timeout(250)) for _ in range(2)]; ok('repetir canción',f.rep=='track',f.rep); g.wait_for_timeout(1500); ok('repetir se mantiene','esta canción' in g.get_attribute('.ctl [data-act=repeat]','aria-label'))
    # sin permiso de seguir
    go('artista/ar2'); g.click('[data-act=keep]'); g.wait_for_timeout(300); ok('avisa del permiso','permiso' in g.inner_text('dialog')); g.keyboard.press('Escape')
    g.evaluate("store.set('tok',{...store.get('tok'),s:'user-follow-read user-follow-modify'})"); g.click('[data-act=keep]'); g.wait_for_timeout(500); ok('seguir artista',g.inner_text('[data-act=keep]')=='Siguiendo')
    # spotify cerrado: retoma solo
    f.nodev=True; go('playlist/p1'); k=len([z for z in bodies if '/play?' in z[1]]); g.click('[data-act=playlist]'); g.wait_for_timeout(500); ok('avisa sin Spotify','Abre Spotify' in g.inner_text('dialog')); f.nodev=False; g.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); g.wait_for_timeout(900); ok('al volver suena solo',len([z for z in bodies if '/play?' in z[1]])==k+1 and not g.evaluate("$('dialog').open"))
    # temporizador caducado
    k=len(bodies); g.evaluate("S.sleep={at:Date.now()-8*3600e3}"); g.wait_for_timeout(900); ok('temporizador viejo no pausa',not any('pause' in z[1] for z in bodies[k:]) and g.evaluate("S.sleep")is None)
    go('playlist/p1'); ok('pocos desenfoques',g.evaluate("[...document.querySelectorAll('#app *')].filter(e=>getComputedStyle(e).backdropFilter!='none').length")<=2)
    for w,hh in ((375,667),(320,568),(430,932)):
        g.set_viewport_size({'width':w,'height':hh})
        for s in ('','buscar','biblioteca','playlist/p1','album/al1','artista/ar2','resumen','player','coche','descubrir'):
            go(s,500); o=g.evaluate("""()=>{const W=innerWidth,H=innerHeight,full=$('#app').className==='full';return [...document.querySelectorAll('#view button,#foot button,#foot a')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&!e.closest('.row,.arts,.chips,.car,.dcard')&&(r.right>W+1||r.left<-1||(full&&r.bottom>H+1))}).map(e=>e.dataset.act||e.textContent)}"""); ok(f'cabe {w}x{hh} /{s}',not o,o) if o else None
        go('player',700); g.screenshot(path=f'/tmp/s/p{w}.png')
    ok('sin errores de JavaScript',not er,er); b.close()
print('FALLOS:',bad)
