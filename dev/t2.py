from playwright.sync_api import sync_playwright
import json,urllib.parse as u,hashlib,base64
U='http://127.0.0.1:8123/'
log=[];st=dict(dev=False,exp=0,vol=False,uri='spotify:track:a',chal=None,fail429=False)
TR=lambda i:{'type':'track','uri':f'spotify:track:{i}','name':f'Canción <b>{i}</b>','artists':[{'name':'Artista'}],'duration_ms':200000,'album':{'images':[]},'external_urls':{'spotify':'https://open.spotify.com/track/'+i}}
H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','access-control-expose-headers':'Retry-After'}
def J(r,o=None,s=200): r.fulfill(status=s,headers={**H,'content-type':'application/json'},body='' if o is None else json.dumps(o))
def tok(r):
    q=dict(u.parse_qsl(r.request.post_data)); log.append(('TOKEN',q['grant_type']))
    if q['grant_type']=='authorization_code':
        ok=base64.urlsafe_b64encode(hashlib.sha256(q['code_verifier'].encode()).digest()).decode().rstrip('=')==st['chal']; print('PKCE correcto',ok,q['redirect_uri'])
        return J(r,{'access_token':'A1','refresh_token':'R1','expires_in':3600})
    if st['exp']>5: return J(r,{'error':'invalid_grant'},400)
    J(r,{'access_token':'A2','expires_in':3600})
def aut(r):
    q=dict(u.parse_qsl(u.urlparse(r.request.url).query)); st['chal']=q['code_challenge']; assert 'client_secret' not in q
    r.fulfill(status=302,headers={'location':q['redirect_uri']+'?code=C&state='+q['state']})
def api(r):
    R=r.request
    if R.method=='OPTIONS': return J(r)
    w=u.urlparse(R.url); p=w.path[3:]; q=dict(u.parse_qsl(w.query)); a=R.headers.get('authorization'); log.append((R.method,p,w.query,R.post_data))
    if st['exp'] and a=='Bearer A1': return J(r,{'error':{'message':'expired'}},401)
    if p=='/me': return J(r,{'id':'yo','display_name':'Xavi R'})
    if p=='/me/player' and R.method=='GET': return J(r,{'item':TR(st['uri'][-1]),'is_playing':True,'progress_ms':1000,'shuffle_state':False,'device':{'name':'iPhone','id':'ip','volume_percent':50,'supports_volume':st['vol']}}) if st['dev'] else J(r,None,204)
    if p=='/me/player/devices': return J(r,{'devices':[{'id':'ip','name':'iPhone','type':'Smartphone','is_active':False}] if st.get('near') else []})
    if p=='/me/player/play':
        if 'device_id' not in q and not st['dev']: return J(r,{'error':{'status':404,'message':'No active','reason':'NO_ACTIVE_DEVICE'}},404)
        st['dev']=True; return r.fulfill(status=200,headers=H,body='no-json')
    if p=='/me/player/queue': return J(r,{'queue':[TR('b'),TR('b'),TR('c')]})
    if p=='/me/library/contains': return J(r,[True])
    if p=='/me/playlists': return J(r,{'items':[{'id':'p1','uri':'spotify:playlist:p1','name':'Mía','images':None,'owner':{'id':'yo'},'items':{'total':1}},None,{'id':'p2','uri':'spotify:playlist:p2','name':'Ajena','images':[],'owner':{'id':'z'}}],'next':None})
    if p=='/playlists/p2/items': return J(r,{'error':{'status':403,'message':'x'}},403)
    if p.endswith('/items'): return J(r,{'items':[{'item':TR('a')},{'item':None},{'item':TR('b')}],'next':None})
    if p.startswith('/me/top'): return J(r,{'items':[]})
    J(r,None,204)
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':390,'height':844}); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.route('https://accounts.spotify.com/authorize**',aut); g.route('https://accounts.spotify.com/api/token',tok); g.route('https://api.spotify.com/**',api)
    g.goto(U); g.fill('[name=c]','abc'); g.click('text=Guardar y conectar'); print(g.inner_text('#toast')); g.fill('[name=c]','a'*32); g.click('text=Guardar y conectar'); g.wait_for_timeout(1500)
    print(g.url,g.inner_text('.hello p')); print('car',g.locator('.car em').all_text_contents()); g.screenshot(path='shots/r1.png')
    g.goto(U+'#/playlist/p1'); g.wait_for_timeout(900); print(g.locator('#pl b').all_text_contents()); g.click('[data-act=playlist]'); g.wait_for_timeout(700); print('sin dispositivo:',g.locator('dialog h2').inner_text()); g.click('dialog a',modifiers=[]) if 0 else g.keyboard.press('Escape')
    st['near']=True; g.click('[data-act=playlist]'); g.wait_for_timeout(2000); print(g.url,g.inner_text('.tit h1'),'| dev:',g.inner_text('.dev'),'| like',g.get_attribute('[data-act=like]','aria-pressed')); g.screenshot(path='shots/r2.png')
    g.goto(U+'#/playlist/p2'); g.wait_for_timeout(900); print(g.inner_text('#pl'))
    st['exp']=1; g.goto(U+'#/biblioteca'); g.reload(); g.wait_for_timeout(1500); print('refresco',[l for l in log if l[0]=='TOKEN'],g.locator('.grid .name').all_text_contents(),'r',g.evaluate("store.get('tok').r"))
    st['exp']=9; g.evaluate("store.set('tok',{a:'A1',r:'R1',e:0})"); g.reload(); g.wait_for_timeout(1500); print(g.inner_text('.con h1'),g.inner_text('[role=alert]'))
    print([l for l in log if l[1]=='/me/player/play']); print(er); b.close()
