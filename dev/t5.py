from playwright.sync_api import sync_playwright
import json,urllib.parse as u
U='http://127.0.0.1:8123/'
H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','access-control-expose-headers':'Retry-After'}
def J(r,o=None,s=200): r.fulfill(status=s,headers={**H,'content-type':'application/json'},body='' if o is None else json.dumps(o))
made=[];added={};n=[0]
def api(r):
    R=r.request
    if R.method=='OPTIONS': return J(r)
    w=u.urlparse(R.url); p=w.path[3:]; q=dict(u.parse_qsl(w.query))
    if p=='/me': return J(r,{'id':'yo','display_name':'Xavi'})
    if p=='/search':
        n[0]+=1
        if n[0]==5: return r.fulfill(status=429,headers={**H,'Retry-After':'1'},body='{}')
        t,a=q['q'],q['q'].split()[-1]
        items=[{'uri':'spotify:track:o'+str(n[0]),'name':t.replace(' remix','')+' ','artists':[{'name':a}]},{'uri':'spotify:track:r'+str(n[0]),'name':t+' - Remix','artists':[{'name':a}]}]
        if 'Hades66' in t and n[0]==1: items=[]
        return J(r,{'tracks':{'items':items}})
    if p=='/me/playlists' and R.method=='POST': b=json.loads(R.post_data); made.append(b['name']); return J(r,{'id':'np%d'%len(made)})
    if p=='/me/playlists': return J(r,{'items':[],'next':None})
    if p.endswith('/items') and R.method=='POST': added.setdefault(p,[]).extend(json.loads(R.post_data)['uris']); return J(r,{'snapshot_id':'x'})
    if p.startswith('/me/top'): return J(r,{'items':[]})
    J(r,None,204)
with sync_playwright() as pw:
    b=pw.chromium.launch(); g=b.new_page(viewport={'width':390,'height':844}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.route('https://api.spotify.com/**',api); g.goto(U)
    g.evaluate("localStorage.clear()"); g.evaluate("""Object.keys(localStorage)"""); 
    g.evaluate("store.set('client','a'.repeat(32)); store.set('tok',{a:'A',r:'R',e:Date.now()+3600e3})")
    g.goto(U+'#/biblioteca'); g.reload(); g.wait_for_timeout(1500); g.screenshot(path='shots/mk1.png')
    print(g.inner_text('[data-act=mkLists]'))
    g.click('[data-act=mkLists]'); g.wait_for_timeout(1500); print(g.inner_text('dialog'))
    g.wait_for_selector('text=Playlists creadas',timeout=120000); print(g.inner_text('dialog'))
    print(made,{k:len(v) for k,v in added.items()}, added['/playlists/np1/items'][:4])
    g.click('dialog [data-act=shut]'); g.wait_for_timeout(800); print('card left:',g.locator('[data-act=mkLists]').count()); print(er); b.close()
