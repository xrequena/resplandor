from playwright.sync_api import sync_playwright
import json,urllib.parse as u
H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
def J(r,o=None,s=200): r.fulfill(status=s,headers={**H,'content-type':'application/json'},body='' if o is None else json.dumps(o))
log=[]; st={'phone':True}
def api(r):
    R=r.request
    if R.method=='OPTIONS': return J(r)
    w=u.urlparse(R.url); p=w.path[3:]; log.append((R.method,p,w.query))
    if p=='/me': return J(r,{'id':'yo'})
    if p=='/me/player/devices': return J(r,{'devices':[{'id':'alexa','name':'Echo','type':'Speaker','is_active':True},{'id':'pc','name':'PC','type':'Computer','is_active':False}]+([{'id':'ip','name':'iPhone de Xavi','type':'Smartphone','is_active':False}] if st['phone'] else [])})
    if p=='/me/playlists': return J(r,{'items':[{'id':'p1','uri':'spotify:playlist:p1','name':'Mía','images':[],'owner':{'id':'yo'}}],'next':None})
    if p.endswith('/items'): return J(r,{'items':[{'item':{'uri':'spotify:track:a','name':'A','artists':[{'name':'X'}],'album':{'images':[]},'duration_ms':1000}}],'next':None})
    J(r,None,204)
with sync_playwright() as pw:
    b=pw.chromium.launch(); g=b.new_page(viewport={'width':390,'height':844}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.route('https://api.spotify.com/**',api); g.goto('http://127.0.0.1:8123/')
    g.evaluate("store.set('client','a'.repeat(32)); store.set('tok',{a:'A',r:'R',e:Date.now()+3600e3})")
    g.goto('http://127.0.0.1:8123/#/playlist/p1'); g.reload(); g.wait_for_timeout(1200); g.click('[data-act=playlist]'); g.wait_for_timeout(800)
    print([l for l in log if 'play' in l[1] and l[0]=='PUT'])
    st['phone']=False; log.clear(); g.goto('http://127.0.0.1:8123/#/playlist/p1'); g.wait_for_timeout(1000); g.click('[data-act=playlist]'); g.wait_for_timeout(800)
    print([l for l in log if l[0]=='PUT'], g.locator('dialog h2').all_text_contents()); print(er); b.close()
