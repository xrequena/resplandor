import json,time,urllib.parse as u,threading
H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','access-control-expose-headers':'Retry-After'}
N=30
def T(i): return {'type':'track','uri':f'spotify:track:t{i}','id':f't{i}','name':f'Tema {i}','artists':[{'id':'ar'+str(i%5),'name':f'Artista {i%5}'}],'duration_ms':180000,'album':{'images':[{'url':'data:image/gif;base64,R0lGODlhAQABAAAAACw=','width':300}]}}
class Fake:
    def __init__(s,lag=0.35): s.rep='off'; s.nodev=False; s.lag=lag; s.i=0; s.on=False; s.dev=None; s.pend=[]; s.log=[]; s.hist=[]
    def apply(s):
        now=time.time()
        for t,f in list(s.pend):
            if t<=now: f(); s.pend.remove((t,f))
    def later(s,f): s.pend.append((time.time()+s.lag,f))
    def J(s,r,o=None,st=200): r.fulfill(status=st,headers={**H,'content-type':'application/json'},body='' if o is None else json.dumps(o))
    def __call__(s,r):
        R=r.request
        if R.method=='OPTIONS': return s.J(r)
        w=u.urlparse(R.url); p=w.path[3:]; q=dict(u.parse_qsl(w.query)); s.apply(); s.log.append((round(time.time(),2),R.method,p,w.query))
        if p=='/me': return s.J(r,{'id':'yo','display_name':'Xavi'})
        if p=='/me/player' and R.method=='GET': return s.J(r,{'item':T(s.i),'is_playing':s.on,'progress_ms':5000,'shuffle_state':False,'repeat_state':s.rep,'device':{'id':'ip','name':'iPhone'},'context':{'uri':'spotify:playlist:p1'}}) if s.dev else s.J(r,None,204)
        if p=='/me/player/devices' and s.nodev: return s.J(r,{'devices':[]})
        if p=='/me/player/repeat': s.rep=q['state']; return s.J(r,None,204)
        if p=='/me/player/devices': return s.J(r,{'devices':[{'id':'alexa','name':'Echo','type':'Speaker','is_active':False},{'id':'ip','name':'iPhone de Xavi','type':'Smartphone','is_active':bool(s.dev)}]})
        if p=='/me/player/queue' and R.method=='GET': return s.J(r,{'currently_playing':T(s.i),'queue':[T((s.i+k)%N) for k in range(1,11)]})
        if p=='/me/player/next': s.later(lambda:setattr(s,'i',(s.i+1)%N)); return s.J(r,None,204)
        if p=='/me/player/previous': s.later(lambda:setattr(s,'i',(s.i-1)%N)); return s.J(r,None,204)
        if p=='/me/player/play':
            b=json.loads(R.post_data) if R.post_data else {}
            def f():
                s.dev='ip'; s.on=True
                off=(b.get('offset') or {}).get('uri')
                if off: s.i=int(off.split(':t')[-1])
                elif b.get('context_uri'): s.i=0
            s.later(f); return s.J(r,None,204)
        if p=='/me/player/pause': s.later(lambda:setattr(s,'on',False)); return s.J(r,None,204)
        if p=='/me/player/seek': return s.J(r,None,204)
        if p=='/me/library/contains': return s.J(r,[False])
        if p=='/me/playlists' and R.method=='GET': return s.J(r,{'items':[{'id':f'p{k}','uri':f'spotify:playlist:p{k}','name':f'Lista {k}','images':[],'owner':{'id':'yo'}} for k in range(1,6)],'next':None})
        if p.startswith('/playlists/') and p.endswith('/items'): return s.J(r,{'items':[{'item':T(k)} for k in range(N)],'next':None})
        if p=='/me/player/recently-played': return s.J(r,{'items':[{'track':T(k),'played_at':time.strftime('%Y-%m-%dT%H:%M:%S.000Z',time.gmtime(time.time()-k*600)),'context':{'uri':'spotify:playlist:p4' if k%3 else 'spotify:playlist:p3'}} for k in range(40)]})
        if p.startswith('/me/top/artists'): return s.J(r,{'items':[{'id':f'ar{k}','name':f'Artista {k}','images':[]} for k in range(5)]})
        if p.startswith('/me/top/tracks'): return s.J(r,{'items':[T(k) for k in range(20)]})
        if p.startswith('/artists/') and p.endswith('/albums'): return s.J(r,{'items':[{'id':'al'+p.split('/')[2]}],'next':None})
        if p.startswith('/artists/'): k=p.split('/')[2]; return s.J(r,{'id':k,'name':'Artista '+k[2:],'images':[]})
        if p=='/albums': return s.J(r,{'albums':[{'id':x,'images':[],'tracks':{'items':[{**T(k+100),'artists':[{'id':x[2:],'name':'Artista '+x[4:]}]} for k in range(12)]}} for x in q['ids'].split(',')]})
        if p=='/me/tracks': o=int(q.get('offset',0)); return s.J(r,{'items':[{'track':T(k)} for k in range(o,min(o+50,240))],'total':240,'next':'x' if o+50<240 else None})
        if p=='/me/albums': return s.J(r,{'items':[{'album':s.alb('al1')}],'next':None})
        if p=='/me/following': return s.J(r,{'artists':{'items':[{'id':'ar3','name':'Artista 3','images':[]}]}})
        if p.startswith('/albums/'): return s.J(r,s.alb(p.split('/')[2]))
        if p.startswith('/tracks/'): return s.J(r,{**T(1),'album':{'id':'al1','images':[]}})
        if p=='/search' and 'artist' in q['type']: return s.J(r,{'tracks':{'items':[T(k) for k in range(10)],'next':'x'},'artists':{'items':[{'id':'ar1','name':'Artista 1','images':[]}]},'albums':{'items':[s.alb('al1')]},'playlists':{'items':[None,{'id':'p9','name':'Ajena','images':[],'owner':{'id':'otro','display_name':'Otro'}}]},'best_match':{'items':[{'type':'artist','id':'ar1','name':'Artista 1','images':[]}]}})
        if p=='/search': return s.J(r,{'tracks':{'items':[T(k*5+int(q['q'].split()[-1].strip('"'))) for k in range(6)] if 'artist:' in q['q'] else [],'next':None}})
        return s.J(r,None,204)
    def alb(s,i): return {'id':i,'uri':'spotify:album:'+i,'name':'Disco '+i,'album_type':'album','release_date':'2026-01-01','images':[],'artists':[{'id':'ar1','name':'Artista 1'}],'tracks':{'items':[{k:v for k,v in T(n).items() if k!='album'} for n in range(8)],'next':None}}
