"""Шрифт «Отвес»: собственные заголовочные прописные. Пишет font/otves.woff без сторонних библиотек.
Запуск: python source/font.py"""
import struct,zlib,sys
from pathlib import Path
H,S,B,L=740,104,80,42
def rev(p): return p[::-1]
def area(p): return sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))
def solid(p): return p if area(p)<0 else p[::-1]          # внешний контур по часовой
def box(x0,y0,x1,y1): return solid([(x0,y0),(x0,y1),(x1,y1),(x1,y0)])
def V(x,y0=0,y1=H,w=S,t=1,b=1):                              # стойка со скошенными торцами, как от широкого резца
    k=26; return solid([(x,y0+(k if b else 0)),(x,y1),(x+w,y1-(k if t else 0)),(x+w,y0)])
def Hb(x0,x1,y,h=B): return box(x0,y,x1,y+h)
def D(xa,ya,xb,yb,w=S): return solid([(xa,ya),(xb,yb),(xb+w,yb),(xa+w,ya)])
def octo(x0,y0,x1,y1,c=78,s=S,b=B):
    i=c*.42
    o=[(x0,y1-c),(x0+c,y1),(x1-c,y1),(x1,y1-c),(x1,y0+c),(x1-c,y0),(x0+c,y0),(x0,y0+c)]
    n=[(x0+s,y1-b-i),(x0+s+i,y1-b),(x1-s-i,y1-b),(x1-s,y1-b-i),(x1-s,y0+b+i),(x1-s-i,y0+b),(x0+s+i,y0+b),(x0+s,y0+b+i)]
    return o,n
def ring(*a,**k): o,n=octo(*a,**k); return [solid(o),rev(solid(n))]
def arc(o,n,idx,pre=None,post=None):
    a=[o[i%8] for i in idx]; b=[n[i%8] for i in idx]
    if pre: a.insert(0,pre[0]); b.insert(0,pre[1])
    if post: a.append(post[0]); b.append(post[1])
    return solid(a+b[::-1])
def bowl(x0,x1,y0,y1): # правая чаша, примыкает к стойке
    c=70;i=30; return arc([(x0,y1),(x1-c,y1),(x1,y1-c),(x1,y0+c),(x1-c,y0),(x0,y0)],[(x0,y1-B),(x1-S-i,y1-B),(x1-S,y1-B-i),(x1-S,y0+B+i),(x1-S-i,y0+B),(x0,y0+B)],range(6)) if 0 else solid([(x0,y1),(x1-c,y1),(x1,y1-c),(x1,y0+c),(x1-c,y0),(x0,y0),(x0,y0+B),(x1-S-i,y0+B),(x1-S,y0+B+i),(x1-S,y1-B-i),(x1-S-i,y1-B),(x0,y1-B)])
G={}
def g(ch,w,*c):
    cs=[]
    for x in c: cs+= x if isinstance(x[0],list) else [x]
    G[ch]=(w+2*L,[[(px+L,py) for px,py in q] for q in cs])
W=372; R=W-S; M=330
def dome(w=W,y=H): return solid([(0,0),(0,y-120),(84,y),(w-84,y),(w,y-120),(w,0),(w-S,26),(w-S,y-B-52),(w-S-34,y-B),(S+34,y-B),(S,y-B-52),(S,26)])
g('А',W,dome(),Hb(40,W-40,210))
g('Б',W,V(0,t=0,b=0),Hb(50,W-30,H-B),bowl(50,W,0,430))
g('В',W,V(0,t=0,b=0),bowl(50,W-22,350,H),bowl(50,W,0,350+B))
g('Г',310,V(0,t=0),Hb(40,310,H-B),V(310-60,H-170,H-B+20,60,0))
g('Д',W+50,solid([(40,B-10),(70,H-90),(130,H),(W-10,H),(W-10,B-10),(W-10-S,B-10),(W-10-S,H-B),(180,H-B),(172,H-110),(146,B-10)]),Hb(0,W+50,0),V(0,-110,40,74,0),V(W-24,-110,40,74,0))
g('Е',320,V(0,t=0,b=0),Hb(50,320,H-B),Hb(50,280,M),Hb(50,320,0))
g('Ё',320,V(0,t=0,b=0),Hb(50,320,H-B),Hb(50,280,M),Hb(50,320,0),box(50,H+50,130,H+130),box(190,H+50,270,H+130))
JW=560;jc=(JW-S)//2
g('Ж',JW,V(jc),D(0,H,jc-10,370,96),D(0,0,jc-10,370,96),D(JW-96,H,jc+18,370,96),D(JW-96,0,jc+18,370,96))
o,n=octo(0,0,W,H)
g('З',W-10,solid([(0,H-150),(0,H-70),(70,H),(W-92,H),(W-22,H-70),(W-22,440),(W-80,376),(W-10,312),(W-10,76),(W-84,0),(74,0),(0,76),(0,170),(S-10,170),(S-10,B+26),(116,B),(W-150,B),(W-114,B+34),(W-114,300),(W-150,336),(120,336),(120,416),(W-162,416),(W-126,450),(W-126,H-B-30),(W-158,H-B),(110,H-B),(S-16,H-B-26),(S-16,H-150)]))
g('И',W+10,V(0),V(W+10-S),solid([(S-20,120),(S-20,250),(W+30-S,H-130),(W+30-S,H-260)]))
g('Й',W+10,V(0),V(W+10-S),solid([(S-20,120),(S-20,250),(W+30-S,H-130),(W+30-S,H-260)]),solid([(90,H+130),(170,H+130),(190,H+100),(W-180,H+100),(W-160,H+130),(W-80,H+130),(W-130,H+40),(140,H+40)]))
g('К',W,V(0),Hb(60,170,M+10),D(W-110,H,130,370,112),D(W-104,0,130,376,112))
g('Л',W,solid([(0,0),(0,26),(34,H-110),(110,H),(W,H),(W,0),(R,26),(R,H-B),(160,H-B),(136,H-130),(S,0)]))
MW=500
g('М',MW,V(0,t=0),V(MW-S,t=0),solid([(S-20,H),(MW/2+8,300),(MW-S+20,H),(MW-S+20,H-200),(MW/2+30,130),(MW/2-30,130),(S-20,H-200)]))
g('Н',W,V(0),V(R),Hb(40,W-40,M))
g('О',W,ring(0,0,W,H))
g('П',W,V(0,t=0),V(R,t=0),Hb(30,W-30,H-B))
g('Р',W-6,V(0,t=0),bowl(50,W-6,270,H))
g('С',W-14,arc(*octo(0,0,W-14,H),[2,1,0,7,6,5],((W-14-0,H-78),(W-14-S,H-B-33)),((W-14,78),(W-14-S,B+33))),box(W-14-S,H-190,W-14,H-77),box(W-14-S,77,W-14,190))
G['С'][1][0][:]=[(x,y) for x,y in G['С'][1][0]]
g('Т',W+6,V((W+6-S)/2,t=0),Hb(0,W+6,H-B),V(0,H-170,H-20,60,0),V(W-54,H-170,H-20,60,0))
g('У',W,V(0,300,H),V(R,60,H,b=0),Hb(50,R+30,290),solid([(20,0),(20,B),(R-20,B),(R,B+30),(R,150),(W,150),(W,72),(W-76,0)]))
FW=520;fc=(FW-S)//2
g('Ф',FW,V(fc,-30,H+30),ring(0,150,FW,H-90))
g('Х',W+20,D(0,H,W+20-116,0,116),D(0,0,W+20-116,H,116))
g('Ц',W+50,V(0,b=0),V(R,b=0),Hb(30,W+50,0),V(W-24,-110,40,74,0))
g('Ч',W,V(R),V(0,360,H),solid([(0,380),(0,366),(74,290),(R+30,290),(R+30,290+B),(S+34,290+B),(S,404),(0,404)]))
SW=560;sc=(SW-S)//2
g('Ш',SW,V(0,b=0),V(sc,b=0),V(SW-S,b=0),Hb(30,SW-30,0))
g('Щ',SW+50,V(0,b=0),V(sc,b=0),V(SW-S,b=0),Hb(30,SW+50,0),V(SW-24,-110,40,74,0))
g('Ъ',W+70,V(76,t=0,b=0),Hb(0,140,H-B),V(0,H-160,H-20,58,0),bowl(126,W+70,0,420))
g('Ы',W+150,V(0,b=0),bowl(50,W-30,0,420),V(W+150-S))
g('Ь',W,V(0,b=0),bowl(50,W,0,420))
g('Э',W-14,arc(*octo(0,0,W-14,H),[1,2,3,4,5,6],((0,H-78),(S,H-B-33)),((0,78),(S,B+33))),box(0,H-180,S,H-77),box(0,77,S,180),Hb(110,W-60,M))
UW=560
g('Ю',UW,V(0),Hb(60,250,M),ring(200,0,UW,H))
g('Я',W,V(R,t=0),solid([(R+40,H),(70,H),(0,H-70),(0,370),(70,300),(R+40,300),(R+40,300+B),(S+30,300+B),(S,410),(S,H-B-30),(S+30,H-B),(R+40,H-B)]),D(0,0,150,320,108))
# латиница и цифры
for a,b in zip('ABCEHKMOPTXY','АВСЕНКМОРТХУ'): G[a]=G[b]
g('D',W,V(0,t=0,b=0),bowl(50,W,0,H)); g('I',S,V(0)); g('L',300,V(0,b=0),Hb(50,300,0))
g('V',W+10,D(0,H,(W+10)/2-56,0,108),D(W+10-108,H,(W+10)/2-52,0,108))
g('S',W-14,solid([(W-14,H-180),(W-14,H-76),(W-90,H),(76,H),(0,H-76),(0,400),(70,325),(W-150,325),(W-118,290),(W-118,B+30),(W-150,B),(134,B),(S,B+30),(S,180),(0,180),(0,76),(76,0),(W-90,0),(W-14,76),(W-14,330),(W-86,405),(136,405),(S,438),(S,H-B-30),(134,H-B),(W-150,H-B),(W-118,H-B-30),(W-118,H-180)]))
g('Y',W,V(0,340,H),V(R,340,H),solid([(0,350),(80,250),(W-80,250),(W,350),(W,360),(W-S,360),(W-S-30,330),(S+30,330),(S,360),(0,360)]),V((W-S)/2,0,270,t=0))
g('0',350,ring(0,0,350,H)); g('1',230,V(110,t=0),solid([(0,H-170),(0,H-90),(116,H),(150,H),(150,H-90)]))
g('2',350,solid([(0,H-190),(0,H-76),(76,H),(274,H),(350,H-76),(350,410),(140,B),(350,B),(350,0),(0,0),(0,70),(246,430),(246,H-B-30),(216,H-B),(134,H-B),(S,H-B-30),(S,H-190)]))
G['3']=G['З']
g('4',380,V(230),solid([(0,170),(0,250),(150,H),(262,H),(112,250),(380,250),(380,170)]))
g('5',350,solid([(0,350),(0,H),(330,H),(330,H-B),(S,H-B),(S,440),(274,440),(350,364),(350,76),(274,0),(76,0),(0,76),(0,180),(S,180),(S,B+30),(134,B),(216,B),(246,B+30),(246,330),(216,360),(120,360),(98,340)]))
g('6',350,ring(0,0,350,430),V(0,200,H-60,b=0,t=0),solid([(0,H-90),(80,H),(320,H),(320,H-B),(134,H-B),(S,H-B-34),(S,H-150),(0,H-150)]))
g('7',340,solid([(0,H),(340,H),(340,H-80),(180,0),(70,0),(230,H-B),(0,H-B)]))
g('8',360,ring(12,350,348,H),ring(0,0,360,350+B))
g('9',350,ring(0,310,350,H),V(246,60,540,b=0,t=0),solid([(30,0),(30,B),(216,B),(246,B+34),(246,150),(350,150),(350,80),(270,0)]))
g('.',S,box(0,0,S,S)); g(',',S,solid([(0,S),(S,S),(S,0),(40,-110),(0,-110),(20,0),(0,0)])); g(':',S,box(0,0,S,S),box(0,360,S,464))
g('·',90,solid([(0,340),(45,395),(90,340),(45,285)])); g('-',200,Hb(0,200,M)); g('–',300,Hb(0,300,M)); G['—']=G['–']
g('+',320,Hb(0,320,M),V(120,210,530,80,0,0)); g('−',300,Hb(0,300,M)); g('×',270,D(0,480,180,230,90),D(0,230,180,480,90))
g('!',S,box(0,0,S,S),V(0,170,H)); g('?',340,box(110,0,110+S,S),solid([(0,H-180),(0,H-76),(76,H),(264,H),(340,H-76),(340,410),(214,290),(214,170),(110,170),(110,320),(236,440),(236,H-B-30),(206,H-B),(134,H-B),(S,H-B-30),(S,H-180)]))
def quill(x,d): return solid([(x+d*90,600),(x,370),(x+d*90,140),(x+d*170,140),(x+d*84,370),(x+d*170,600)])
g('«',330,quill(0,1),quill(150,1)); g('»',330,quill(180,-1),quill(330,-1))
g('(',160,solid([(160,H+30),(60,H+30),(0,H-60),(0,60),(60,-30),(160,-30),(160,30),(S,90),(S,H-90),(160,H-30)])); g(')',160,solid([(0,H+30),(100,H+30),(160,H-60),(160,60),(100,-30),(0,-30),(0,30),(160-S,90),(160-S,H-90),(0,H-30)]))
g('/',260,D(0,-30,170,H+30,90)); g('%',560,ring(0,390,230,H,50,70,60),ring(330,0,560,350,50,70,60),D(130,0,330,H,90)); g('°',200,ring(0,500,200,H,50,64,56)); g('№',W+300,V(0),V(W+10-S),solid([(S-20,H),(S-20,H-160),(W+30-S,0),(W+30-S,160)]),ring(W+60,250,W+290,560,50,66,58),Hb(W+60,W+290,130,66))
G[' ']=(230,[]); G['\u00a0']=G[' ']
notdef=(400,[box(40,0,360,700),rev(box(100,60,300,640))])
# ── сборка TTF ──
names=['.notdef']; glyphs=[notdef]; cmap={}
seen={}
for ch,v in G.items():
    k=id(v)
    if k not in seen: seen[k]=len(glyphs); glyphs.append(v)
    cmap[ord(ch)]=seen[k]
    if ch.lower()!=ch: cmap[ord(ch.lower())]=seen[k]
glyf=b'';loca=[0];hm=[];xs=[];mp=mc=0
for w,cs in glyphs:
    w=round(w); cs=[[(round(x),round(y)) for x,y in c] for c in cs]; d=b''
    if cs:
        P=[p for c in cs for p in c]; x0,x1=min(p[0] for p in P),max(p[0] for p in P); y0,y1=min(p[1] for p in P),max(p[1] for p in P)
        d=struct.pack('>hhhhh',len(cs),x0,y0,x1,y1); e=-1
        for c in cs: e+=len(c); d+=struct.pack('>H',e)
        d+=struct.pack('>H',0)+bytes([0x01|(0x40 if i==0 else 0) for i in range(len(P))])
        px=py=0;dx=dy=b''
        for x,y in P: dx+=struct.pack('>h',x-px); dy+=struct.pack('>h',y-py); px,py=x,y
        d+=dx+dy; mp=max(mp,len(P)); mc=max(mc,len(cs)); xs.append((x0,y0,x1,y1,w)); hm.append((w,x0))
    else: hm.append((w,0))
    d+=b'\0'*(-len(d)%4); glyf+=d; loca.append(len(glyf))
N=len(glyphs); x0=min(a[0] for a in xs);y0=min(a[1] for a in xs);x1=max(a[2] for a in xs);y1=max(a[3] for a in xs); asc,desc=900,-140
def cm():
    codes=sorted(c for c in cmap); segs=[(c,c,cmap[c]-c) for c in codes]+[(0xffff,0xffff,1)]; n=len(segs); import math
    sr=2*2**int(math.log2(n)); es=int(math.log2(sr/2))
    t=struct.pack('>HHHHHHH',4,16+8*n,0,2*n,sr,es,2*n-sr)+b''.join(struct.pack('>H',s[1]) for s in segs)+b'\0\0'+b''.join(struct.pack('>H',s[0]) for s in segs)+b''.join(struct.pack('>H',s[2]&0xffff) for s in segs)+b'\0\0'*n
    return struct.pack('>HHHHI',0,1,3,1,12)+t
def nam():
    R=[(1,'Otves'),(2,'Regular'),(3,'Otves 1.0'),(4,'Otves'),(5,'Version 1.0'),(6,'Otves-Regular'),(13,'CC0')]; s=b'';r=b''
    for i,t in R: e=t.encode('utf-16-be'); r+=struct.pack('>HHHHHH',3,1,0x409,i,len(e),len(s)); s+=e
    return struct.pack('>HHH',0,len(R),6+len(r))+r+s
T={'OS/2':struct.pack('>HhHHHhhhhhhhhhhh10sIIII4sHHHhhhHHIIhhHHH',4,430,700,5,0,650,600,0,75,650,600,0,350,50,300,0,b'\0'*10,0x203,0,0,0,b'OTVS',0x40,32,0x2212,asc,desc,0,asc,-desc,4|1,0,500,H,0,32,1),
 'cmap':cm(),'glyf':glyf,'head':struct.pack('>IIIIHHQQhhhhHHhhh',0x10000,0x10000,0,0x5F0F3CF5,3,1000,3800000000,3800000000,x0,y0,x1,y1,1,8,2,1,0),
 'hhea':struct.pack('>IhhhHhhhhhhhhhhhH',0x10000,asc,desc,0,max(h[0] for h in hm),0,0,x1,1,0,0,0,0,0,0,0,N),'hmtx':b''.join(struct.pack('>Hh',*h) for h in hm),
 'loca':b''.join(struct.pack('>I',l) for l in loca),'maxp':struct.pack('>IHHHHHHHHHHHHHH',0x10000,N,mp,mc,0,0,1,0,0,0,0,0,0,0,0),'name':nam(),'post':struct.pack('>IIhhIIIII',0x30000,0,-100,50,0,0,0,0,0)}
def ck(b): b+=b'\0'*(-len(b)%4); return sum(struct.unpack('>%dI'%(len(b)//4),b))&0xffffffff
def ttf():
    n=len(T); off=12+16*n; import math; sr=16*2**int(math.log2(n)); h=struct.pack('>IHHHH',0x10000,n,sr,int(math.log2(n)),16*n-sr); d=b''
    for k in sorted(T): h+=struct.pack('>4sIII',k.encode(),ck(T[k]),off+len(d),len(T[k])); d+=T[k]+b'\0'*(-len(T[k])%4)
    return h+d
a=(0xB1B0AFBA-ck(ttf()))&0xffffffff; T['head']=T['head'][:8]+struct.pack('>I',a)+T['head'][12:]
raw=ttf(); out=Path(__file__).resolve().parents[1]/'font'
off=44+20*len(T); dirs=b'';dat=b''
for k in sorted(T):
    z=zlib.compress(T[k],9); z=z if len(z)<len(T[k]) else T[k]; dirs+=struct.pack('>4sIIII',k.encode(),off+len(dat),len(z),len(T[k]),ck(T[k])); dat+=z+b'\0'*(-len(z)%4)
(out/'otves.woff').write_bytes(struct.pack('>IIIHHIHHIIIII',0x774F4646,0x10000,off+len(dat),len(T),0,len(raw),1,0,0,0,0,0,0)+dirs+dat)
if len(sys.argv)>1: Path(sys.argv[1]).write_bytes(raw)
print('глифов',N,'байт',off+len(dat))
