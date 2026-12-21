import base64,json,glob,io
from PIL import Image,ImageDraw,ImageFilter
import os
R='assets/'
def uri(b,m): return f'data:{m};base64,'+base64.b64encode(b).decode()
ds=[]
for n in ('ember','coral','violet','gold','silver','blue'):
    f=[x for x in glob.glob(R+f'*{n}*') if x.endswith('.jpg')][0]
    o=io.BytesIO(); Image.open(f).convert('RGB').resize((320,320),Image.LANCZOS).save(o,'JPEG',quality=78); ds.append(uri(o.getvalue(),'image/jpeg'))
font=uri(open(glob.glob('assets/figtree-latin-wght-normal.woff2')[0],'rb').read(),'font/woff2')
r=lambda n:open('src/'+n).read()
h=r('index.html').replace('__CSS__',r('app.css').replace('__FONT__',font)).replace('__JS__',r('app.js').replace('__DEMO__',json.dumps(ds)).replace('__LISTS__',r('lists.json')))
os.makedirs('dist',exist_ok=True); open('dist/index.html','w').write(h)
json.dump({"name":"Resplandor","short_name":"Resplandor","start_url":"./","scope":"./","display":"standalone","background_color":"#000000","theme_color":"#000000","icons":[{"src":"icon.png","sizes":"512x512","type":"image/png"}]},open('dist/manifest.webmanifest','w'),indent=1)
b=[x for x in glob.glob(R+'*ember*') if x.endswith('.png')][0]
bg=Image.new('RGB',(512,512),(10,2,10)); g=Image.new('RGB',(512,512),(10,2,10)); d=ImageDraw.Draw(g); d.ellipse((40,240,472,680),fill=(255,60,80)); bg=g.filter(ImageFilter.GaussianBlur(70))
i=Image.open(b).convert('RGBA').resize((400,400),Image.LANCZOS); bg.paste(i,(56,56),i); bg.save('dist/icon.png')
print(len(h)//1024,'KB')
