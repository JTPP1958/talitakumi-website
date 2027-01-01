"""Membuat tiga gambar cukilan kayu untuk halaman cerita sejarah.
Pakai: python3 alat/gambar-rumah.py   (menulis ulang gambar di dalam halaman)"""
import random, math, re, sys
K,T,G,C='#F6E3D3','#E8906F','#241612','#8A4A35'   # krem, terakota, gelap, cokelat kayu
f=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
def cukil(x1,y1,x2,y2,w,j=1.2):
    "satu goresan pahat: meruncing di kedua ujung"
    r=random.uniform; x1+=r(-j,j);y1+=r(-j,j);x2+=r(-j,j);y2+=r(-j,j)
    d=math.hypot(x2-x1,y2-y1) or 1; nx,ny=-(y2-y1)/d*w,(x2-x1)/d*w; t=r(.35,.65)
    mx,my=x1+(x2-x1)*t,y1+(y2-y1)*t
    return f'M{f(x1)} {f(y1)}Q{f(mx+nx)} {f(my+ny)} {f(x2)} {f(y2)}Q{f(mx-nx)} {f(my-ny)} {f(x1)} {f(y1)}'
def jalur(ds,warna): return f'<path fill="{warna}" d="{"".join(ds)}"/>'
def poli(pts,warna,j=1.1):
    "bidang dengan tepi sedikit tidak rata, seperti dipotong tangan"
    o=[]
    for i,(x,y) in enumerate(pts):
        x2,y2=pts[(i+1)%len(pts)]; n=max(1,int(math.hypot(x2-x,y2-y)/16))
        for k in range(n):
            t=k/n; e=0 if k==0 else j
            o.append(f'{f(x+(x2-x)*t+random.uniform(-e,e))} {f(y+(y2-y)*t+random.uniform(-e,e))}')
    return f'<path fill="{warna}" d="M{"L".join(o)}Z"/>'
def lengkung(x,y,w,h,warna):
    r=w/2; return f'<path fill="{warna}" d="M{f(x)} {f(y)}V{f(y-h+r)}A{f(r)} {f(r)} 0 0 1 {f(x+w)} {f(y-h+r)}V{f(y)}Z"/>'
def orang(x,y,t,sarung=False,warna=T):
    "t = tinggi badan; kaki di (x,y)"
    h=t*.085; b=y-t; w=t*.15
    badan=[(x-w*.45,b+h*2.1),(x+w*.45,b+h*2.1),(x+w*1.1,b+t*.27),(x+w*1.05,b+t*.52),(x+w*.72,b+t*.52)]
    bawah=[(x+w*1.0,y),(x-w*1.0,y)] if sarung else [(x+w*.75,y),(x+w*.12,y),(x,b+t*.62),(x-w*.12,y),(x-w*.75,y)]
    kiri=[(x-w*.72,b+t*.52),(x-w*1.05,b+t*.52),(x-w*1.1,b+t*.27)]
    p='M'+'L'.join(f'{f(a)} {f(c)}' for a,c in badan+bawah+kiri)+'Z'
    kp=f'<ellipse cx="{f(x)}" cy="{f(b+h)}" rx="{f(h*.88)}" ry="{f(h*1.08)}"/>'
    lip=''.join(cukil(x+a*w,b+t*.58,x+a*w*1.15,y-t*.05,t*.012,.3) for a in(-.5,0,.5)) if sarung else ''
    return f'<g fill="{warna}" stroke="{G}" stroke-width="{f(t*.05)}" stroke-linejoin="round" paint-order="stroke"><path d="{p}"/>{kp}</g>'+(jalur([lip],G) if lip else '')
def tanah(y,x0,x1,n,rng=34):
    return [cukil(x,yy,x+random.uniform(25,80),yy+random.uniform(-2,2),random.uniform(.8,2.2)) for _ in range(n) for x,yy in [(random.uniform(x0,x1-60),y+random.random()**1.4*rng)]]
def langit(n,y0,y1,hindari):
    o=[]
    while len(o)<n:
        x,y=random.uniform(10,520),random.uniform(y0,y1); p=random.uniform(22,70)
        if not any(a-8<x+p and x<b+8 and c-8<y<d+8 for a,b,c,d in hindari): o.append(cukil(x,y,x+p,y+random.uniform(-3,3),random.uniform(.6,1.5)))
    return o
def lapis(i,isi): return f'<g class="lapis" style="--n:{i}">{isi}</g>'
def svg(h,label,ls): return f'<svg viewBox="0 0 600 {h}" role="img" aria-label="{label}">'+''.join(lapis(i,x) for i,x in enumerate(ls))+'</svg>'

def rumah1():
    random.seed(1954); y=340; L,R,A=150,440,232
    dinding=poli([(L,A),(R,A),(R,y),(L,y)],'#3B241C')
    an=[]; s=14
    for i in range(int((R-L)/s)):
        for j in range(int((y-A)/s)):
            cx,cy=L+2+i*s,A+4+j*s
            for k in(2.5,6.5,10.5):
                an.append(cukil(cx+.5,cy+k,cx+s-1.5,cy+k,1.5,.4) if (i+j)%2 else cukil(cx+k,cy+.5,cx+k,cy+s-1.5,1.5,.4))
    tiang=[cukil(x,A-4,x,y+3,3.4,.6) for x in(L,L+97,R-97,R)]+[cukil(L-4,y-1,R+4,y-1,2.6)]
    pintu=poli([(272,y),(272,250),(318,250),(318,y)],G)+jalur([cukil(271,249,271,y,2.6),cukil(319,249,319,y,2.6),cukil(266,249,324,249,2.6)],K)
    at=[]; baris=8
    for b in range(baris):                    # daun lontar, disusun dari bawah ke atas
        t0,t1=b/baris,(b+1.75)/baris
        y0,y1=252-t0*134,252-t1*134; l0,r0=108+t0*92,482-t0*92; l1,r1=108+t1*92,482-t1*92
        n=int((r0-l0)/4.6); w=T if b%2 else K
        g=[cukil(l1+(r1-l1)*k/n,max(y1,112),l0+(r0-l0)*k/n+random.uniform(-3,3),y0+random.uniform(-5,7),random.uniform(1.3,2.5)) for k in range(n+1)]
        bid=poli([(l1+2,max(y1,114)),(r1-2,max(y1,114)),(r0-3,y0-4),(l0+3,y0-4)],'#2E1B15')
        at.append(bid+jalur(g,w))
    bub=jalur([cukil(192,114+k,398,114+k,2.8) for k in(-3,1)],K)
    # pohon lontar: daun berbentuk kipas
    px,py=528,112; ph=[cukil(px-6+k*4,y+3,px-4.5+k*3,py+12,2.9,.8) for k in range(4)]
    cincin=[cukil(px-7,q,px+7,q-3,1.2,.6) for q in range(140,335,13)]
    kipas=[]
    for a,jr,pj in((-178,25,30),(-135,31,34),(-90,35,36),(-45,31,34),(-2,25,30),(38,24,24),(142,24,24)):
        r=math.radians(a); bx,by=px+math.cos(r)*jr,py+math.sin(r)*jr
        kipas.append(cukil(px,py,bx,by,1.9,.5))
        for q in range(-60,61,15):
            l=pj*(1-abs(q)/260); t=math.radians(a+q); kipas.append(cukil(bx,by,bx+math.cos(t)*l,by+math.sin(t)*l,2.5,.5))
    return svg(400,'Gambar rumah kecil berdinding anyaman kajang dan beratap daun lontar, tiga orang berdiri di depannya',[
      jalur(tanah(y+4,20,590,60,44),C)+jalur(tanah(y+4,60,560,16,26),K)+jalur(ph,K)+jalur(cincin,G)+jalur(kipas,T),
      dinding+jalur(an,K)+jalur(tiang,T)+pintu, *(x for x in(''.join(at[:3]),''.join(at[3:6]),''.join(at[6:])+bub)),
      jalur(langit(26,20,150,[(100,500,90,260),(440,600,20,200)]),C)+orang(214,y+12,84)+orang(246,y+14,76,True)+orang(376,y+14,52)])

def rumah2():
    random.seed(1958); y=340; cx=300
    # muka gereja dari foto malam hari: dinding bertingkat, tiga lengkung
    kanan=[(480,y),(480,182),(462,176),(436,150),(404,132),(404,92),(352,88),(352,50)]
    muka=poli([(600-a,b) for a,b in kanan]+kanan[::-1],K,.9)
    noda=[cukil(x,q,x+random.uniform(-1,1),q+random.uniform(8,34),random.uniform(.5,1.3)) for _ in range(150) for x in[random.uniform(128,472)] for q in[random.uniform(58,310)] if q>(56 if abs(x-cx)<48 else 98 if abs(x-cx)<98 else 186)]
    lis=[cukil(130,196,470,196,1.5),cukil(130,202,470,202,1),cukil(205,139,395,139,1.3)]
    def pintu(x,w,h):
        s=lengkung(x,y,w,h,G); m=x+w/2; r=w/2; a=y-h+r
        g=[cukil(m,y-2,m,a-r+4,1.7,.4)]+[cukil(x+5,q,x+w-5,q,1.1,.5) for q in range(int(a),y-6,17)]+[cukil(m,a,m+math.cos(t)*(r-4),a-math.sin(t)*(r-4),1.2,.3) for t in(.55,1.05,2.1,2.6)]
        return s+jalur(g,T)
    jend=f'<path fill="{G}" d="M264 262A36 36 0 0 1 336 262Z"/>'+jalur([cukil(300,261,300+math.cos(t)*32,261-math.sin(t)*32,1.3,.3) for t in(.35,.8,1.2,1.57,1.95,2.35,2.8)],T)
    sudut=jalur([cukil(480+k*2.2,184,480+k*2.2,y,1.3) for k in(1,2.4,4)],C)
    semak=[cukil(a,y+4,a+random.uniform(-12,12),y-random.uniform(8,24),1.7) for c in(222,378) for a in[c+random.uniform(-14,14) for _ in range(22)]]
    return svg(400,'Gambar muka gereja lama berdinding putih bertingkat dengan pintu lengkung, beberapa orang berdiri di depannya',[
      jalur(tanah(y+4,20,590,64,44),C)+jalur(tanah(y+4,60,560,16,26),K), sudut+muka, jalur(noda+lis,'#B78E78')+jend, pintu(146,62,116)+pintu(392,62,116),
      jalur(semak,T)+jalur(langit(44,14,190,[(110,492,40,400)]),C),
      orang(300,y+12,64)+orang(186,y+12,62,True)+orang(166,y+13,40)+orang(428,y+11,64)+orang(446,y+12,60,True)+orang(466,y+13,63)])

def rumah3():
    random.seed(1991); cx=300
    luar=[(34,392),(34,196),(196,74),(404,74),(566,196),(566,392)]; dalam=[(188,318),(188,206),(252,158),(348,158),(412,206),(412,318)]
    def antara(a,b,n): return [(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n) for k in range(n+1)]
    plafon=[];balok=[]
    for s,(n,w) in enumerate([(13,1.9),(17,2.2),(13,1.9)]):
        for p,q in zip(antara(luar[s+1],luar[s+2],n),antara(dalam[s+1],dalam[s+2],n)):
            plafon.append(cukil(p[0],p[1],q[0],q[1],w,.8))
    for t in(.0,.3,.55,.78,1):
        P=[(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t) for a,b in zip(luar,dalam)]
        balok+=[cukil(*P[i],*P[i+1],2.3*(1.25-t),.5) for i in range(1,4)]
    tengah=poli([(222,76),(378,76),(336,157),(264,157)],C)+jalur([cukil(222+k*12,77,264+k*5.5,157,1.3,.5) for k in range(14)],T)
    dd=poli(dalam,'#3B2018')+jalur([cukil(x,318,x,max(160,206-(min(x-188,412-x))*.75)+2,1.5,.5) for x in range(192,412,7)],C)+jalur([cukil(190,q,410,q,1.1) for q in(236,272)],C)
    ruang=poli([(268,262),(268,176),(332,176),(332,262)],'#2A1711')
    salib=poli([(296,252),(296,206),(281,206),(281,198),(296,198),(296,182),(304,182),(304,198),(319,198),(319,206),(304,206),(304,252)],K,.3)
    sinar=jalur([cukil(300+math.cos(a)*30,212+math.sin(a)*42,300+math.cos(a)*44,212+math.sin(a)*58,1.1,.4) for a in[k*math.pi/10 for k in range(20)] if not .9<a<2.3],T)
    tiang=''
    for x,w,a,b in((70,20,172,388),(122,14,164,352),(160,9,170,332)):
        for m in(1,-1):
            X=x if m==1 else 600-x; tiang+=poli([(X-w/2,a),(X+w/2,a),(X+w/2,b),(X-w/2,b)],K,.7)+jalur([cukil(X+m*w*q,a+6,X+m*w*q,b-6,w*.05,.3) for q in(.18,.34)],'#B78E78')
    balkon=jalur([cukil(600*m+s*a,b,600*m+s*c,d,2.2) for m,s in((0,1),(1,-1)) for a,b,c,d in((34,258,186,240),(34,272,186,249))]+[cukil(600*m+s*(36+k*10),259-k*1.2,600*m+s*(36+k*10),271-k*1.5,1,.2) for m,s in((0,1),(1,-1)) for k in range(15)],T)
    mimbar=poli([(284,318),(287,284),(313,284),(316,318)],K,.4)+orang(300,300,38,warna=T)+poli([(284,318),(287,288),(313,288),(316,318)],K,.4)
    lantai=jalur([cukil(300+a*18,322,300+a*52,412,1.5) for a in(-1,1)]+[cukil(300-20-k*9,326+k*22,300+20+k*9,326+k*22,1.1) for k in range(4)],K)
    duduk=''
    for y,t,d,n in((338,15,30,8),(360,20,38,7),(388,27,50,5)):
        for m in(1,-1):
            for k in range(n):
                x=300+m*(t*1.1+22+(y-338)*.5+k*t*1.45); 
                if not 30<x<570: continue
                duduk+=f'<g fill="{T if (k+n)%3 else K}" stroke="{G}" stroke-width="2" paint-order="stroke"><path d="M{f(x-t*.62)} {y+4}Q{f(x-t*.6)} {f(y-t*.55)} {f(x)} {f(y-t*.55)}Q{f(x+t*.6)} {f(y-t*.55)} {f(x+t*.62)} {y+4}Z"/><ellipse cx="{f(x)}" cy="{f(y-t*.92)}" rx="{f(t*.33)}" ry="{f(t*.41)}"/></g>'
            a=300+m*(18+(y-338)*.5); b=300+m*(262 if y>350 else 230)
            duduk+=poli([(a,y+1),(b,y+1),(b,y+1+t*.34),(a,y+1+t*.34)],C,.7)+jalur([cukil(a,y+2,b,y+2,1.5,.5)],K)
    return svg(420,'Gambar bagian dalam gedung gereja sekarang: langit-langit tinggi, tiang putih, salib, mimbar, dan jemaat yang duduk',[
      lantai, dd+ruang+sinar+salib, tiang+balkon, jalur(plafon,C)+jalur(balok,K)+tengah, mimbar, duduk])

if __name__=='__main__':
    p='situs/artikel/sejarah-jemaat/index.html'; s=open(p).read()
    isi=[(rumah1(),'Rumah pertama, 6 × 4 meter. Fotonya belum ditemukan, jadi gambar ini dibuat dari catatan: dinding kajang, atap daun lontar.'),
         (rumah2(),'Rumah kedua, 22,5 × 9 meter. Digambar dari foto lama.'),
         (rumah3(),'Rumah ketiga, 20 × 28 meter. Digambar dari foto di dalam gedung.')]
    it=iter(isi)
    def ganti(m): g,k=next(it); return f'<figure class="rumah">{g}<figcaption>{k}</figcaption></figure>'
    s,n=re.subn(r'<figure class="(?:denah|rumah)">.*?</figure>',ganti,s,flags=re.S); assert n==3,n
    s=s.replace("querySelectorAll('.denah')","querySelectorAll('.rumah')"); open(p,'w').write(s)
    print([len(g)//1024 for g,_ in isi],'KB')
