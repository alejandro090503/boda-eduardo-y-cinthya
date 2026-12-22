"""Piezas al óleo. Fuentes: pinturas de dominio público (CC0) del Met Museum. Uso: python assets.py <carpeta con met/H*.jpg y c*.png>"""
import sys,random
import numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageFont,ImageEnhance,ImageOps,ImageChops
Image.MAX_IMAGE_PIXELS=None
S=sys.argv[1]; random.seed(7); np.random.seed(7)
D=(34,12,14)
def H(i,box=None):
    im=Image.open(f'{S}/met/{i}.jpg').convert('RGB')
    if box: w,h=im.size; im=im.crop((int(box[0]*w),int(box[1]*h),int(box[2]*w),int(box[3]*h)))
    return im
def fit(im,w,h,c=(.5,.5)): return ImageOps.fit(im,(w,h),Image.LANCZOS,centering=c)
def calido(im,k=.16,sat=1.05):
    a=np.asarray(ImageEnhance.Color(im).enhance(sat)).astype(float); L=a.mean(2,keepdims=True)/255
    t=np.array([92,22,28])*(1-L)+np.array([255,236,210])*L
    return Image.fromarray((a*(1-k)+t*k).clip(0,255).astype('uint8'))
# ---------- portada
p=calido(H('H827660',(.05,.035,.95,.9)),.12); W=1220; p=p.resize((W,int(W*p.height/p.width)),Image.LANCZOS)
c=Image.new('RGB',(1080,1920),D); m=np.ones((p.height,W))
y=np.linspace(0,1,p.height); m*=np.clip((1-y)/.34,0,1)[:,None]**1.3; m*=np.clip(y/.03,0,1)[:,None]
c.paste(p,((1080-W)//2,30),Image.fromarray((m*255).astype('uint8'))); c.save('oleo/portada.webp',quality=86)
# ---------- lugares e itinerario
ImageEnhance.Contrast(ImageEnhance.Brightness(calido(fit(H('H912940',(.05,.04,.95,.96)),900,1200),.2,1.15)).enhance(1.32)).enhance(1.08).save('oleo/ceremonia.webp',quality=84)
calido(fit(H('H436636',(.03,.03,.97,.97)),900,1200),.08).save('oleo/recepcion.webp',quality=84)
for n,i,b in [('misa','H912940',(.2,.12,.8,.62)),('brindis','H18819',(.26,.14,.62,.64)),('cena','H436636',(.2,.04,.98,.66)),('fiesta','x10997',(.24,.33,.74,.7))]:
    ImageEnhance.Brightness(calido(fit(H(i,b),360,360),.12)).enhance(1.3 if n=='misa' else 1.05).save(f'oleo/it-{n}.webp',quality=84)
# ---------- galería
for k,(i,b) in enumerate([('H437995',(.03,.03,.7,.97)),('H437867',(.03,.03,.97,.97)),('H436292',(.02,.02,.6,.98)),('H438031',(.18,.04,.86,.97)),('H437996',(.03,.02,.97,.98)),('H11938',(.12,.04,.72,.97)),('H437997',(.12,.04,.9,.97)),('H437920',(.03,.03,.97,.97))],1):
    calido(fit(H(i,b),660,880),.07).save(f'oleo/g{k}.webp',quality=82)
# ---------- recortes
def comp(f): return Image.open(f'{S}/{f}.png').convert('RGBA')
def rec(im,b=None):
    if b: w,h=im.size; im=im.crop((int(b[0]*w),int(b[1]*h),int(b[2]*w),int(b[3]*h)))
    bb=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); return im.crop(bb)
def mayor(im,n=1):
    import cv2
    a=np.asarray(im).copy(); k,l,st,_=cv2.connectedComponentsWithStats((a[...,3]>60).astype('uint8')); o=1+np.argsort(-st[1:,4])[:n]
    g=cv2.dilate(np.isin(l,o).astype('uint8'),np.ones((5,5))); a[...,3]=a[...,3]*g; return rec(Image.fromarray(a))
def big(im,w):
    r=im.resize((w,int(w*im.height/im.width)),Image.LANCZOS); return r
guir=rec(comp('c1')); guir.save('oleo/guirnalda.webp',quality=88)
ramo=mayor(comp('c2')); ramo.save('oleo/ramo.webp',quality=88)
rosa=mayor(rec(comp('c2'),(.05,.68,.5,1)));
r5=rec(comp('c5')); r5.save('oleo/rosas.webp',quality=88)
r2=rec(comp('c5'),(.3,.6,.62,1))
sue=[rosa,guir,ramo,r5]
rosa.save('oleo/rosa.webp',quality=90)
# pétalos: trozos de rosa con silueta de pétalo
_r=rosa.convert('RGB'); _w,_h=_r.size; q3=lambda a,b,c,d:_r.crop((int(a*_w),int(b*_h),int(c*_w),int(d*_h)))
src=[q3(.3,.32,.5,.5),q3(.52,.33,.74,.5),q3(.62,.5,.78,.68)]
for k,s in enumerate(src,1):
    s=fit(calido(s,.1),150,150); q=Image.new('L',(600,600),0); d=ImageDraw.Draw(q)
    P=[]
    for t in np.linspace(0,2*np.pi,90):
        r=1-.42*max(0,np.cos(t-np.pi/2))**3; P.append((300+215*np.cos(t)*r*(.86+.1*k/3),290+250*np.sin(t)*(1 if np.sin(t)>0 else .82)))
    d.polygon(P,fill=255); q=q.resize((150,150),Image.LANCZOS)
    s.putalpha(q); s.crop(s.getbbox()).resize((84,100)).save(f'oleo/petalo{k}.webp',quality=86)
# ---------- pie infinito: dos capas que se repiten en vertical
def capa(n,esc,op,osc,sem,out):
    random.seed(sem); w,h=760,1500; L=Image.new('RGBA',(w,h),(0,0,0,0))
    for k in range(n):
        f=sue[k%len(sue)]; tw=int(random.uniform(*esc)); f=big(f,tw).rotate(random.uniform(-50,50),expand=True,resample=Image.BICUBIC)
        lado=-1 if k%2 else 1; x=int((w/2)+lado*random.uniform(300,385)-f.width/2); yy=int(h*(k+random.random()*.4)/n)
        f=Image.merge('RGBA',(*ImageEnhance.Brightness(f.convert('RGB')).enhance(osc).split(),f.getchannel('A').point(lambda v:int(v*op))))
        for dy in (0,-h,h):
            T=Image.new('RGBA',(w,h),(0,0,0,0)); T.paste(f,(x,yy+dy)); L=Image.alpha_composite(L,T)
    L.save(out,quality=82)
capa(6,(170,260),1,.95,3,'oleo/pie-a.webp'); capa(9,(80,130),.75,.55,11,'oleo/pie-b.webp')
# ---------- papel
n=np.random.normal(0,1,(512,512)); 
def bl(a,s): 
    i=Image.fromarray(((a-a.min())/(a.max()-a.min())*255).astype('uint8')); t=Image.new('L',(1536,1536)); [t.paste(i,(x*512,y*512)) for x in range(3) for y in range(3)]
    b=np.asarray(t.filter(ImageFilter.GaussianBlur(s)).crop((512,512,1024,1024))).astype(float); return (b-b.mean())/b.std()
g=bl(n,1.1)*1.5+bl(n,16)*1.6
pap=(np.array([250,243,234])+g[...,None]).clip(0,255).astype('uint8'); Image.fromarray(pap).save('oleo/papel.webp',quality=80)
# ---------- sello y sobre
l=Image.open(f'{S}/lacre.webp').convert('RGBA'); a=np.asarray(l).astype(float); L=a[...,:3].mean(2); al=a[...,3]; lo,hi=np.percentile(L[al>200],[2,98]); v=((L-lo)/(hi-lo)).clip(0,1)[...,None]
col=np.where(v<.6,np.array([46,8,16])*(1-v/.6)+np.array([118,26,40])*(v/.6),np.array([118,26,40])*(1-(v-.6)/.4)+np.array([226,142,140])*((v-.6)/.4))
sello=Image.fromarray(np.dstack([col,al]).clip(0,255).astype('uint8')).resize((420,int(420*l.height/l.width)),Image.LANCZOS)
sello.save('oleo/sello-liso.webp',quality=90)
def F(s,w=500):
    f=ImageFont.truetype(f'{S}/pf.ttf',s); f.set_variation_by_axes([w]); return f
def txt(im,xy,t,f,fill,**k): ImageDraw.Draw(im).text(xy,t,font=f,fill=fill,anchor='mm',**k)
cx,cy=sello.width//2,sello.height//2
for dx,dy,cc in [(-2,-2,(40,6,12,200)),(2,2,(240,170,160,150)),(0,0,(232,196,140,255))]:
    T=Image.new('RGBA',sello.size,(0,0,0,0)); txt(T,(cx+dx-82,cy+dy-6),'E',F(120),cc); txt(T,(cx+dx+82,cy+dy-6),'C',F(120),cc); txt(T,(cx+dx,cy+dy+2),'&',F(64),cc); sello=Image.alpha_composite(sello,T)
sello.save('oleo/sello.webp',quality=92)
w,h=1080,1920; t=Image.new('RGB',(w,h)); P=Image.fromarray(pap); [t.paste(P,(x*512,y*512)) for x in range(3) for y in range(4)]
def poli(pts,ton,som,dy):
    global t
    M=Image.new('L',(w,h),0); ImageDraw.Draw(M).polygon(pts,fill=255); M=M.filter(ImageFilter.GaussianBlur(1.2))
    sh=ImageChops.offset(M,0,dy).filter(ImageFilter.GaussianBlur(26)).point(lambda v:int(v*som)); t.paste(Image.new('RGB',(w,h),(96,52,40)),(0,0),sh)
    b=ImageEnhance.Brightness(Image.composite(t0,t0,M)).enhance(ton); t.paste(b,(0,0),M)
    G=ImageChops.subtract(M,M.filter(ImageFilter.MinFilter(9))); t.paste(Image.new('RGB',(w,h),(201,166,100)),(0,0),G.point(lambda v:int(v*.75)))
t0=t.copy()
poli([(-20,300),(-20,1960),(600,1130)],.975,.25,4); poli([(1100,300),(1100,1960),(480,1130)],.975,.25,4)
poli([(-20,1960),(1100,1960),(540,1010)],.99,.32,-8); poli([(-20,-20),(1100,-20),(1100,210),(540,1120),(-20,210)],1.01,.45,16)
gg=big(guir,980); sh=Image.new('RGBA',(w,h),(0,0,0,0)); sh.paste((70,24,20,120),(50,170),gg.getchannel('A').point(lambda v:v//2)); sh=sh.filter(ImageFilter.GaussianBlur(18)); t=t.convert('RGBA'); t=Image.alpha_composite(t,sh); t.alpha_composite(gg,(50,140))
ss=sello.resize((330,int(330*sello.height/sello.width)),Image.LANCZOS); pos=(540-165,1090-ss.height//2); sh=Image.new('RGBA',(w,h),(0,0,0,0)); sh.paste((50,14,14,170),(pos[0]+4,pos[1]+18),ss.getchannel('A').point(lambda v:int(v*.65))); t=Image.alpha_composite(t,sh.filter(ImageFilter.GaussianBlur(14))); t.alpha_composite(ss,pos)
t=t.convert('RGB'); t.save('oleo/sobre.webp',quality=88)
# ---------- vista previa al compartir
o=Image.new('RGB',(1200,630),D); q=calido(H('H437867',(.04,.04,.96,.94)),.1); q=q.resize((560,int(560*q.height/q.width)),Image.LANCZOS).crop((0,40,560,670)); mm=(np.clip(np.linspace(0,1,560)/.3,0,1)[None,:]*np.ones((630,1))*255).astype('uint8'); o.paste(q,(640,0),Image.fromarray(mm))
txt(o,(350,190),'NOS CASAMOS',F(24),(214,178,116)); txt(o,(350,275),'Eduardo',F(92),(250,240,228)); txt(o,(350,352),'&',F(48),(214,178,116)); txt(o,(350,425),'Cinthya',F(92),(250,240,228)); txt(o,(350,515),'16 de octubre de 2027',F(30),(232,206,170))
o.save('og-image.jpg',quality=88)
