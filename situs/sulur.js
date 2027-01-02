/* Sulur: satu ranting yang tumbuh di pinggir halaman mengikuti gulir.
   - Jalurnya dihitung dari isi halaman: turun di tepi, menyeberang hanya di ruang kosong antarbagian.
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
    w.querySelectorAll('img,.tombol,.pintu,.kilas,.pita,.utama,.pembuka-kisah,.rumah').forEach(function(e){
      var b=e.getBoundingClientRect(); if(b.height>1)k.push([b.top-atas,b.bottom-atas,b.left,b.right])});
    w.querySelectorAll('.rubrik,.daftar-cerita,.sumber,.ajakan').forEach(function(e){
      var b=e.getBoundingClientRect(), y=b.top-atas; if(b.height>1)k.push([y,y+1,b.left,b.right])});
    return k.sort(function(a,b){return a[0]-b[0]});
  }

  function susun(){
    var L=akar.clientWidth, sisi=1; lebarLama=L;
    bagian.forEach(function(b){b.svg.remove()}); bagian=[];
    wadah.forEach(function(w,nomor){
      var kotak=w.getBoundingClientRect(), T=Math.round(kotak.height), k=isi(w,kotak.top), kiri=L, kanan=0;
      k.forEach(function(b){if(b[3]-b[2]<L-4){kiri=Math.min(kiri,b[2]);kanan=Math.max(kanan,b[3])}});
      var tepi=Math.max(12,Math.min(kiri,L-kanan)), jarak=Math.min(tepi/2,52), goyang=Math.min(tepi*.17,13), besar=tepi<30?.62:1.15;
      var X=function(s){return s>0?L-tepi+jarak:tepi-jarak};
      // Ruang kosong yang cukup tinggi untuk menyeberang
      var lewat=[], dasar=0, akhir=-420;
      k.forEach(function(b){
        if(b[0]-dasar>=84&&dasar>60&&dasar-akhir>520){var t=Math.min(b[0]-dasar-36,130),m=(dasar+b[0])/2;lewat.push([m-t/2,m+t/2]);akhir=b[0]}
        dasar=Math.max(dasar,b[1]);
      });
      var titik=[], y=0, i=0, f=acak(nomor+3)*6, gel=function(y){return goyang*(Math.sin(y/78+f)+.45*Math.sin(y/31+f*2))/1.3};
      var ujung=T-(nomor===wadah.length-1?26:0);
      while(y<ujung){
        if(i<lewat.length&&y>=lewat[i][0]){
          // Belok melengkung, menyeberang hampir datar, lalu melengkung turun lagi
          var a=lewat[i][0], z=lewat[i][1], r=(z-a)*.44, x0=X(sisi)+gel(a), x1=X(-sisi)+gel(z), ar=x1>x0?1:-1, c=[], j, u, h;
          for(j=0;j<8;j++){u=j/8*Math.PI/2;c.push([x0+ar*r*(1-Math.cos(u)),a+r*Math.sin(u)])}
          var m0=x0+ar*r, m1=x1-ar*r, n=Math.max(12,Math.round(Math.abs(m1-m0)/16));
          for(j=0;j<=n;j++){u=j/n;h=u*u*(3-2*u);c.push([m0+(m1-m0)*u,a+r+(z-a-2*r)*h+5*Math.sin(u*9)*Math.sin(Math.PI*u)])}
          for(j=1;j<=8;j++){u=j/8*Math.PI/2;c.push([m1+ar*r*Math.sin(u),z-r*Math.cos(u)])}
          c.forEach(function(p,k){titik.push([p[0],p[1],a+(z-a)*k/(c.length-1)])});
          sisi=-sisi; y=z+6; i++; continue;
        }
        titik.push([X(sisi)+gel(y),y,y]); y+=7;
      }
      var s=buat('svg',{'class':'sulur','aria-hidden':'true',focusable:'false',width:L,height:T,viewBox:'0 0 '+L+' '+T});
      s.style.left=-(kotak.left+w.clientLeft)+'px';
      // Batang dipotong pendek-pendek supaya HP hanya menggambar ulang potongan yang sedang tumbuh
      var ruas=[], daun=[], p, q, d;
      for(p=0;p<titik.length-1;p+=40){
        q=titik.slice(p,p+41); d='M'+q[0][0].toFixed(1)+' '+q[0][1].toFixed(1);
        for(j=1;j<q.length-1;j++) d+='Q'+q[j][0].toFixed(1)+' '+q[j][1].toFixed(1)+' '+((q[j][0]+q[j+1][0])/2).toFixed(1)+' '+((q[j][1]+q[j+1][1])/2).toFixed(1);
        d+='L'+q[q.length-1][0].toFixed(1)+' '+q[q.length-1][1].toFixed(1);
        ruas.push({e:buat('path',{'class':'batang',d:d,pathLength:1},s),a:q[0][2],z:q[q.length-1][2],n:-1});
      }
      // Daun berselang-seling; sesekali sulur keriting
      var sejak=0, nom=0, batas=70;
      for(p=1;p<titik.length-1;p++){
        sejak+=Math.hypot(titik[p][0]-titik[p-1][0],titik[p][1]-titik[p-1][1]); if(sejak<batas) continue;
        sejak=0; nom++; batas=(tepi<30?74:96)+acak(nom+nomor*50)*70;
        var arah=Math.atan2(titik[p+1][1]-titik[p-1][1],titik[p+1][0]-titik[p-1][0])*180/Math.PI, sb=nom%2?1:-1, u2=besar*(.8+acak(nom*3)*.45);
        var g=buat('g',{transform:'translate('+titik[p][0].toFixed(1)+' '+titik[p][1].toFixed(1)+') rotate('+(arah+sb*(tepi<30?30:44)).toFixed(0)+') scale('+u2.toFixed(2)+' '+(u2*sb).toFixed(2)+')'},s);
        daun.push({e:buat('path',nom%5===0?{'class':'ikal',d:'M0 0C6 1 13-1 15-6C16-10 11-12 9.500-9C8.500-6.500 11-5.500 12-7',pathLength:1}:{'class':'daun',d:'M0 0C3-5 10-7 17-2C12 3 5 4 0 0Z'},g),y:titik[p][2]});
      }
      if(nomor===wadah.length-1){var c=titik[titik.length-1];[-38,0,38].forEach(function(r){
        daun.push({e:buat('path',{'class':'daun',d:'M0 0C3-5 10-7 17-2C12 3 5 4 0 0Z'},buat('g',{transform:'translate('+c[0].toFixed(1)+' '+c[1].toFixed(1)+') rotate('+(90+r)+') scale('+(besar*.9)+')'},s)),y:c[2]})})}
      w.insertBefore(s,w.firstChild);
      bagian.push({svg:s,w:w,ruas:ruas,daun:daun,T:T});
    });
    lukis();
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

  var tunda; function ulang(){clearTimeout(tunda);tunda=setTimeout(susun,180)}
  var o=new ResizeObserver(function(){
    if(akar.clientWidth!==lebarLama||bagian.some(function(b){return Math.abs(b.w.getBoundingClientRect().height-b.T)>1})) ulang();
  });
  function mulai(){kini=scrollY+innerHeight*.35;susun();wadah.forEach(function(w){o.observe(w)});addEventListener('scroll',gulir,{passive:true});gulir()}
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
