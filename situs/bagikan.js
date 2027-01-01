/* Tombol bagikan untuk semua artikel.
   1. Menu berbagi bawaan HP (hanya ada di https).
   2. HP tanpa menu itu: buka WhatsApp dengan tautan siap kirim.
   3. Laptop: salin tautan. */
document.getElementById('bagikan').addEventListener('click',function(){
  var kabar=document.getElementById('kabar'), judul=document.title.split(' | ')[0], alamat=location.origin+location.pathname;
  function salinLama(){
    var k=document.createElement('textarea'); k.value=alamat; k.style.cssText='position:fixed;top:0;opacity:0'; k.setAttribute('readonly','');
    document.body.appendChild(k); k.select(); var ok=false; try{ok=document.execCommand('copy')}catch(e){} k.remove();
    kabar.textContent=ok?'Tautan disalin.':alamat;
  }
  if(navigator.share){navigator.share({title:judul,url:alamat}).catch(function(){});return}
  if(matchMedia('(pointer:coarse)').matches){location.href='https://wa.me/?text='+encodeURIComponent(judul+'\n'+alamat);return}
  if(navigator.clipboard) navigator.clipboard.writeText(alamat).then(function(){kabar.textContent='Tautan disalin.'},salinLama);
  else salinLama();
});
