/* Sulur: satu ranting yang tumbuh di pinggir halaman mengikuti gulir.
   - Jalurnya dihitung dari isi halaman: meliuk di tepi, masuk ke celah kosong di samping tulisan,
     hilang ke luar layar lalu muncul lagi, dan menyeberang di tempat yang tidak ada tulisannya.
     Foto dan ilustrasi boleh dilewati dari belakang; tulisan dan tombol dihindari.
   - Hanya hiasan: di belakang isi, tidak bisa dipencet, tidak dibaca pembaca layar.
   - Sekali tumbuh tidak menyusut lagi. Kalau pengunjung memilih "kurangi gerakan", sulur langsung utuh dan diam. */
(function(){
  if(!window.ResizeObserver||!document.querySelector) return;
  var NS='http://www.w3.org/2000/svg', akar=document.documentElement;
  var diam=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var wadah=[].slice.call(document.querySelectorAll('[data-sulur]')); if(!wadah.length) return;
  var bagian=[], kini=0, jalan=false, lebarLama=0;
  function acak(n){var x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)}
  function buat(n,a,induk){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(induk)induk.appendChild(e);return e}

  // Semua kotak isi (tulisan, foto, tombol, garis) relatif terhadap wadah
  function isi(w,atas){
    var k=[], t=document.createTreeWalker(w,NodeFilter.SHOW_TEXT), r=document.createRange(), n;
    while(n=t.nextNode()){
      if(!n.data.trim()||/SCRIPT|STYLE/.test(n.parentNode.nodeName)) continue;
      r.selectNodeContents(n); [].forEach.call(r.getClientRects(),function(b){if(b.width>1)k.push([b.top-atas,b.bottom-atas,b.left,b.right])});
    }
    w.querySelectorAll('.tombol,.pintu,.kilas,.pita,.utama,.pembuka-kisah').forEach(function(e){
      var b=e.getBoundingClientRect(); if(b.height>1)k.push([b.top-atas,b.bottom-atas,b.left,b.right])});
    w.querySelectorAll('.rubrik,.daftar-cerita,.sumber,.ajakan').forEach(function(e){
      var b=e.getBoundingClientRect(), y=b.top-atas; if(b.height>1)k.push([y,y+1,b.left,b.right,1])});
    // Nomor dan bulatan daftar ada di kiri tulisannya
    w.querySelectorAll('li').forEach(function(e){
      if(getComputedStyle(e).listStyleType==='none') return;
      var b=e.getBoundingClientRect(); if(b.height>1)k.push([b.top-atas,b.top-atas+26,b.left-22,b.left])});
    return k.sort(function(a,b){return a[0]-b[0]});
  }

  // Gelombang tak beraturan, nilainya 0 sampai 1
  function liuk(y,f,p){var v=Math.sin(y/p+f)+.7*Math.sin(y/(p*.53)+f*2.3)+.35*Math.sin(y/(p*.27)+f*4.1);return Math.max(0,Math.min(1,.5+v/3))}
  function haluskan(d,r,f){ // f: ambil terkecil (r titik kiri kanan) atau rata-rata
    return d.map(function(_,i){var p=Math.max(0,i-r),q=Math.min(d.length-1,i+r),h=f?1e9:0,j;for(j=p;j<=q;j++)h=f?Math.min(h,d[j]):h+d[j];return f?h:h/(q-p+1)});
  }
  function jalur(t){var d='M'+t[0][0].toFixed(1)+' '+t[0][1].toFixed(1),j,e=t[t.length-1];
    for(j=1;j<t.length-1;j++) d+='Q'+t[j][0].toFixed(1)+' '+t[j][1].toFixed(1)+' '+((t[j][0]+t[j+1][0])/2).toFixed(1)+' '+((t[j][1]+t[j+1][1])/2).toFixed(1);
    return d+'L'+e[0].toFixed(1)+' '+e[1].toFixed(1)}
  var DAUN=['M0 0C3-5 10-7 18-2C12 3 5 4 0 0Z','M0 0C2-6 8-9 15-7C13-1 7 3 0 0Z','M0 0C5-3 13-4 21 1C13 4 5 3 0 0Z'];

  function susun(){
    var L=akar.clientWidth, LK=6, hp=L<700, dalam=hp?78:200, luar=hp?-16:-30; lebarLama=L;
    bagian.forEach(function(b){b.svg.remove()}); bagian=[]; akar.classList.add('ukur-sulur');
    wadah.forEach(function(w,nomor){
      var kotak=w.getBoundingClientRect(), T=Math.round(kotak.height), semua=isi(w,kotak.top), k=semua.filter(function(b){return !b[4]}), N=Math.ceil(T/LK)+1, f=acak(nomor+3)*6, i, j, u;
      function bentur(x,y,j){return k.some(function(b){return x>b[2]-j&&x<b[3]+j&&y>b[0]-j&&y<b[1]+j})}
      function sisiTepi(x){return x<L/2?luar:L-luar}
      // Ruang kosong dari tepi layar sampai isi terdekat, untuk tiap ketinggian
      function ruang(s){
        var d=[]; for(i=0;i<N;i++)d.push(dalam);
        k.forEach(function(b){var r=(s>0?L-b[3]:b[2])-(hp?9:24);for(var j=Math.max(0,Math.floor((b[0]-10)/LK));j<=Math.min(N-1,Math.ceil((b[1]+10)/LK));j++)d[j]=Math.min(d[j],r)});
        return haluskan(haluskan(haluskan(d,8,1),4),4);
      }
      var R={'1':ruang(1),'-1':ruang(-1)};
      function X(s,y){
        var i=Math.max(0,Math.min(N-1,Math.round(y/LK))), batas=Math.max(luar,R[s][i]), d=luar+(batas-luar)*(.12+.88*liuk(y,f+s,hp?74:118));
        return s>0?L-d:d;
      }
      var lewat=[], dasar=0, akhir=hp?-500:-700;
      semua.forEach(function(b){
        if(b[0]-dasar>=84&&dasar>60&&dasar-akhir>(hp?1000:1150)){var s0=dasar+20,s1=b[0]-18,tg=Math.min(s1-s0,hp?190:240),m0=s0+(s1-s0-tg)*acak(b[0]);lewat.push([m0,m0+tg]);akhir=b[0]}
        dasar=Math.max(dasar,b[1]);
      });
      // Susun potongan: merambat di satu sisi, lalu menyeberang atau hilang ke tepi dan muncul di sisi lain
      var helai=[[]], sisi=1, y=0, l=0, mulaiSisi=0, ke=0, ujung=T-(nomor===wadah.length-1?30:0);
      function tambah(x,y,t){helai[helai.length-1].push([x,y,t])}
      while(y<ujung){
        while(l<lewat.length&&lewat[l][0]<y)l++;
        if(l<lewat.length&&y+LK>lewat[l][0]){
          var a=y, z=lewat[l][1], H=z-a, x0=X(sisi,a), x1=X(-sisi,z), n=Math.max(16,Math.round(L/15)), g=acak(l+nomor*9)*6, kali=Math.max(1.3,L/430);
          for(j=1;j<=n;j++){u=j/n;
            var lx=u+.1*Math.sin(2*Math.PI*u)*-1, tengah=Math.pow(Math.sin(Math.PI*u),.7);
            tambah(x0+(x1-x0)*lx, Math.max(a-3,Math.min(z+3,a+H*(.5-.5*Math.cos(Math.PI*u))+tengah*H*.2*(Math.sin(u*kali*6.28+g)+.5*Math.sin(u*kali*11.9+g*2))/1.3)), a+H*u)}
          sisi=-sisi; y=z; l++; mulaiSisi=y; continue;
        }
        var batasSisi=(hp?380:480)+acak(ke+nomor*7)*(hp?260:320), kosong=(hp?260:300)+acak(ke*3+nomor+2)*(hp?380:420);
        if(y-mulaiSisi>batasSisi&&(l>=lewat.length||lewat[l][0]-y>kosong+320)&&ujung-y>kosong+420){
          // keluar layar
          var xs, xl=sisi>0?L+34:-34; for(j=1;j<=12;j++){u=j/12;xs=X(sisi,y+j*6);tambah(xs+(xl-xs)*u*u*(3-2*u),y+j*6,y+j*6)}
          y+=72; sisi=acak(ke*5+nomor+1)<.72?-sisi:sisi; helai.push([]); y+=kosong; ke++; mulaiSisi=y;
          xl=sisi>0?L+34:-34; for(j=0;j<12;j++){u=j/12;xs=X(sisi,y+j*6);tambah(xl+(xs-xl)*u*u*(3-2*u),y+j*6,y+j*6)}
          y+=72; continue;
        }
        tambah(X(sisi,y),y,y); y+=LK;
      }
      var sv=buat('svg',{'class':'sulur','aria-hidden':'true',focusable:'false',width:L,height:T,viewBox:'0 0 '+L+' '+T});
      sv.style.left=-(kotak.left+w.clientLeft)+'px';
      var ruas=[], daun=[], ayun=[], nom=0;
      function bungkus(x,y,arah){var e=buat('g',{},sv);ayun.push({e:e,x:x,y:y,r:arah*Math.PI/180});return e}
      function taruhDaun(x,y,arah,besar,t,tunda,induk){
        var r=arah*Math.PI/180, px=x+Math.cos(r)*17*besar, py=y+Math.sin(r)*17*besar;
        if(bentur(x,y,3)||bentur(px,py,6*besar+1)||bentur((x+px)/2,(y+py)/2,6*besar+1)) return;
        var g=buat('g',{transform:'translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+arah.toFixed(0)+') scale('+besar.toFixed(2)+' '+(besar*(acak(x+y)<.5?-1:1)).toFixed(2)+')'},induk||bungkus(x,y,arah)), e=buat('path',{'class':'daun',d:DAUN[Math.floor(acak(x*3+y)*3)]},g);
        if(tunda)e.style.transitionDelay=tunda+'s'; daun.push({e:e,y:t});
      }
      // Cabang kecil yang melengkung, dengan daun sendiri; dibuang kalau menyentuh isi
      function cabang(p,arah,sb,panjang){
        var t=[[p[0],p[1]]], r=arah*Math.PI/180, x=p[0], y=p[1], keriting=acak(nom*7)<.42, m=Math.round(panjang/4), j;
        for(j=1;j<=m;j++){r+=sb*(keriting?-.05-.42*Math.pow(j/m,3):-.035+.05*Math.sin(j/3+nom));x+=Math.cos(r)*4;y+=Math.sin(r)*4;if(bentur(x,y,5))break;t.push([x,y])}
        if(t.length<5) return;
        var bk=bungkus(p[0],p[1],arah);
        daun.push({e:buat('path',{'class':'ikal',d:jalur(t),pathLength:1},bk),y:p[2]});
        if(!keriting||t.length<m) for(j=3;j<t.length;j+=5){var h=Math.atan2(t[j][1]-t[j-1][1],t[j][0]-t[j-1][0])*180/Math.PI;taruhDaun(t[j][0],t[j][1],h+(j%10===3?42:-42),(hp?.5:.72)+acak(j+nom)*.3,p[2],.25+j*.05,bk)}
      }
      helai.forEach(function(t,hi){
        if(t.length<4) return;
        var p;
        // Lemaskan belokan supaya tidak ada sudut patah
        for(var ul=0;ul<3;ul++) t=t.map(function(p,i){if(!i||i===t.length-1)return p;var r=Math.min(4,i,t.length-1-i),x=0,y=0,j;for(j=-r;j<=r;j++){x+=t[i+j][0];y+=t[i+j][1]}return [x/(2*r+1),y/(2*r+1),p[2]]});
        // Rapatkan titiknya supaya garis di antaranya tidak memotong sudut tulisan
        var rapat=[t[0]]; for(p=1;p<t.length;p++){var q0=t[p-1],q1=t[p],nn=Math.ceil(Math.hypot(q1[0]-q0[0],q1[1]-q0[1])/7);for(ul=1;ul<=nn;ul++)rapat.push([0,1,2].map(function(c){return q0[c]+(q1[c]-q0[c])*ul/nn}))} t=rapat;
        for(ul=0;ul<8;ul++){
          t.forEach(function(p){
            if(!bentur(p[0],p[1],7)) return;
            var c=[[sisiTepi(p[0]),p[1]]];
            k.forEach(function(b){if(p[0]>b[2]-7&&p[0]<b[3]+7&&p[1]>b[0]-7&&p[1]<b[1]+7)c.push([p[0],b[0]-8],[p[0],b[1]+8],[b[2]-8,p[1]],[b[3]+8,p[1]])});
            c=c.filter(function(q,i){return !i||!bentur(q[0],q[1],7)}).sort(function(m,n){return Math.hypot(m[0]-p[0],m[1]-p[1])-Math.hypot(n[0]-p[0],n[1]-p[1])});
            p[0]=c[0][0]; p[1]=c[0][1];
          });
          if(ul<7) t=t.map(function(p,i){return !i||i===t.length-1?p:[(t[i-1][0]+2*p[0]+t[i+1][0])/4,(t[i-1][1]+2*p[1]+t[i+1][1])/4,p[2]]});
        }
        for(p=0;p<t.length-1;p+=24){
          var q=t.slice(p,p+25), e=buat('path',{'class':'batang',d:jalur(q),pathLength:1},sv);
          e.style.strokeWidth=((hp?1.25:1.5)+.75*liuk(q[0][1],f+2,300)).toFixed(2);
          ruas.push({e:e,a:q[0][2],z:q[q.length-1][2],n:-1,q:q});
        }
        var sejak=0, batas=50;
        for(p=2;p<t.length-2;p++){
          sejak+=Math.hypot(t[p][0]-t[p-1][0],t[p][1]-t[p-1][1]); if(sejak<batas||t[p][0]<2||t[p][0]>L-2) continue;
          sejak=0; nom++; var ac=acak(nom*3.7+nomor*50+hi); batas=(hp?66:84)+ac*ac*(hp?120:170);
          var arah=Math.atan2(t[p+1][1]-t[p-1][1],t[p+1][0]-t[p-1][0])*180/Math.PI, sb=acak(nom*5.3)<.5?1:-1;
          if(nom%6===3) cabang(t[p],arah+sb*(32+ac*26),sb,(hp?40:64)+acak(nom*2)*(hp?34:60));
          else{taruhDaun(t[p][0],t[p][1],arah+sb*(28+ac*34),(hp?.62:.9)+acak(nom*9)*(hp?.4:.55),t[p][2]);
            if(ac>.9) taruhDaun(t[p][0],t[p][1],arah-sb*(30+ac*20),(hp?.55:.8)+ac*.25,t[p][2],.2)}
        }
      });
      if(nomor===wadah.length-1){var h=helai[helai.length-1],c=h[h.length-1];if(c)[-40,2,38].forEach(function(r){taruhDaun(c[0],c[1],90+r,hp?.8:1.05,c[2])})}
      w.insertBefore(sv,w.firstChild);
      bagian.push({svg:sv,w:w,ruas:ruas,daun:daun,ayun:ayun,T:T});
    });
    akar.classList.remove('ukur-sulur'); lukis();
  }

  function lukis(){
    bagian.forEach(function(b){
      var y=diam?1e9:kini-(b.w.getBoundingClientRect().top+scrollY);
      b.ruas.forEach(function(r){var n=Math.max(0,Math.min(1,(y-r.a)/(r.z-r.a)));if(n!==r.n){r.n=n;r.e.style.strokeDashoffset=1-n;r.e.style.visibility=n?'visible':'hidden'}});
      b.daun.forEach(function(d){if(!d.ada&&y>=d.y){d.ada=1;d.e.classList.add('mekar')}});
    });
  }
  function tuju(){
    var t=innerHeight; return scrollY+t>=akar.scrollHeight-8?akar.scrollHeight:scrollY+t*.72;
  }
  function langkah(){
    var s=tuju()-kini;
    if(s>innerHeight*1.5) kini+=s-innerHeight*.9;      // lompat jauh lewat menu: jangan dikejar dari atas
    s=tuju()-kini; if(s<.5){jalan=false;return}
    kini+=Math.max(.5,s*.055); lukis(); requestAnimationFrame(langkah);
  }
  function gulir(){if(!jalan&&!diam&&tuju()>kini+.5){jalan=true;requestAnimationFrame(langkah)}}

  /* Gerak ranting. Dua pegas: satu ditarik kecepatan gulir, satu ditarik sentuhan atau kursor.
     Hanya potongan yang sedang terlihat yang digambar ulang, dan berhenti sendiri begitu tenang. */
  var tarik=0,tarikV=0,laju=0,yLama=scrollY, desak=0,desakV=0,desakKe=0, tx=0,ty=0, bergerak=false,tLama=0;
  function geser(x,y,atas,kecil){
    var A=kecil?4.5:8, d=[tarik*A*Math.sin(y/95+x/210), tarik*A*(.75+.25*Math.sin(x/70))], ax=x-tx, ay=y+atas-ty, j=Math.hypot(ax,ay)||1, g=desak*Math.exp(-j*j/(kecil?5200:9800));
    return [d[0]+ax/j*g*(kecil?6:10), d[1]+ay/j*g*(kecil?6:10), g, ax/j, ay/j];
  }
  function ayunkan(){
    var kecil=akar.clientWidth<700, t=innerHeight;
    bagian.forEach(function(b){
      var atas=b.svg.getBoundingClientRect().top; if(atas>t||atas+b.T<0) return;
      b.ruas.forEach(function(r){var q=r.q,a=q[0][1]+atas,z=q[q.length-1][1]+atas; if(r.n<=0||Math.max(a,z)<-90||Math.min(a,z)>t+90) return;
        r.e.setAttribute('d',jalur(q.map(function(p){var d=geser(p[0],p[1],atas,kecil);return [p[0]+d[0],p[1]+d[1]]})))});
      b.ayun.forEach(function(d){if(d.y+atas<-90||d.y+atas>t+90) return;
        var g=geser(d.x,d.y,atas,kecil), c=Math.cos(d.r), s=Math.sin(d.r), putar=tarik*17*c+g[2]*15*(c*g[4]-s*g[3]);
        d.e.setAttribute('transform','translate('+g[0].toFixed(2)+' '+g[1].toFixed(2)+') rotate('+putar.toFixed(2)+' '+d.x.toFixed(1)+' '+d.y.toFixed(1)+')')});
    });
  }
  function gerak(w){
    var n=Math.max(1,Math.min(4,Math.round((w-tLama)/16.7))); tLama=w;
    laju+=(Math.max(-1,Math.min(1,(scrollY-yLama)/n/34))-laju)*.25; yLama=scrollY;
    while(n--){
      tarikV+=(laju-tarik)*.045-tarikV*.13; tarik+=tarikV;
      desakV+=(desakKe-desak)*.05-desakV*.16; desak+=desakV; desakKe*=.93;
    }
    if(Math.abs(tarik)+Math.abs(tarikV)+Math.abs(laju)+Math.abs(desak)+Math.abs(desakV)+desakKe<.012){tarik=tarikV=laju=desak=desakV=desakKe=0;ayunkan();bergerak=false;return}
    ayunkan(); requestAnimationFrame(gerak);
  }
  function bangun(){if(!bergerak&&!diam){bergerak=true;yLama=yGulir;tLama=performance.now();requestAnimationFrame(gerak)}}
  var yGulir=scrollY;
  function sentuh(e){
    if(diam) return;
    if(e.type==='pointermove'&&e.pointerType==='mouse'&&Math.hypot(e.clientX-tx,e.clientY-ty)<3) return;
    tx=e.clientX; ty=e.clientY; desakKe=e.type==='pointerdown'?1.5:Math.max(desakKe,.75); bangun();
  }

  var tunda; function ulang(){clearTimeout(tunda);tunda=setTimeout(susun,180)}
  var o=new ResizeObserver(function(){
    if(akar.clientWidth!==lebarLama||bagian.some(function(b){return Math.abs(b.w.getBoundingClientRect().height-b.T)>1})) ulang();
  });
  function mulai(){kini=scrollY+innerHeight*.35;susun();wadah.forEach(function(w){o.observe(w)});addEventListener('scroll',function(){gulir();bangun();yGulir=scrollY},{passive:true});
    addEventListener('pointerdown',sentuh,{passive:true});addEventListener('pointermove',sentuh,{passive:true});gulir()}
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(mulai);
})();

/* Isi muncul pelan saat pertama terlihat (halaman selain halaman depan, yang punya sendiri) */
(function(){
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var e=document.querySelectorAll('.artikel figure,.artikel .album a,main.wadah>.rubrik,.foto-kisah figure,.baca-juga'); if(!e.length) return;
  document.documentElement.classList.add('js');
  var o=new IntersectionObserver(function(d){d.forEach(function(x){if(x.isIntersecting){x.target.classList.add('tampil');o.unobserve(x.target)}})},{rootMargin:'0px 0px -6% 0px'});
  e.forEach(function(x){if(x.getBoundingClientRect().top>innerHeight){x.classList.add('muncul');o.observe(x)}});
})();
