// Menggambar thumbnail dan story ke kanvas. Semua aturan desain ada di berkas ini.
//
// Aturan tata letak:
// 1. Skala huruf memakai rasio emas (1,618) dari satu ukuran dasar: dasar, sedang, besar.
//    Judul panjang turun setengah anak tangga, tidak mengecil sembarangan.
// 2. Bidang dibagi 61,8 : 38,2 antara teks dan gambar.
// 3. Semua jarak kelipatan 8. Yang berkaitan berdekatan, yang beda kelompok berjauhan.
// 4. Semua teks rata di satu garis kiri. Satu fokus: tema.
// 5. Satu keluarga huruf, dua ketebalan. Satu warna dasar, satu warna tulisan, satu aksen.
{
  const PHI = 1.618;
  const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const HARI = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  // dasar, tulisan, aksen
  const GADING = ['#F8F3E8','#2A2521','#85610F'], HIJAU = ['#EFF2EA','#22302A','#3F6B4F'];
  const WARNA = {
    'Natal': GADING, 'Epifania': HIJAU, 'Minggu sesudah Pentakosta': HIJAU,
    'Minggu Sengsara': ['#2C2038','#F5EFE6','#D2B98C'],
    'Jumat Agung': ['#1D1A19','#F3EEE8','#D98F80'],
    'Paskah': GADING, 'Kenaikan': GADING, 'Trinitas': GADING, 'Kristus Raja': GADING,
    'Pentakosta': ['#FAF0EA','#33201C','#A63A2B'],
    'Adven': ['#EFEEF4','#26263F','#54559A'],
    'Tutup Tahun': ['#1D1A19','#F3EEE8','#D2B98C'],
    'Hari nasional': ['#FAF6F0','#2A2521','#A63A2B'],
    'Duka': ['#F0EEEA','#2B2826','#615A55']
  };
  const tanggal = t => { const [a,b,c] = t.split('-').map(Number); return {hari: HARI[new Date(a,b-1,c).getDay()], teks: `${c} ${BULAN[b-1]} ${a}`}; };
  const kebaktian = n => /^(Minggu|Hari Raya|Malam|Jumat|Syukur|Kenaikan|Natal|Tahun)/.test(n) ? 'Kebaktian ' + n : n;

  const muat = src => new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = src; });
  let siapAset;
  const siap = () => siapAset ||= (async () => {
    for (const [w, src] of Object.entries(ASET.huruf)) document.fonts.add(await new FontFace('PJSK', `url(${src})`, {weight: w}).load());
    return muat(ASET.logo);
  })();

  function pena(kanvas, L, T, skala, dasar, w) {
    kanvas.width = L * skala; kanvas.height = T * skala;
    const c = kanvas.getContext('2d'); c.scale(skala, skala);
    c.fillStyle = w[0]; c.fillRect(0, 0, L, T);
    const U = {kecil: dasar, sedang: dasar * PHI, besar: dasar * PHI ** 2};
    const atur = (u, t) => { c.font = `${t} ${u}px PJSK`; c.letterSpacing = (u > dasar * 1.5 ? -.02 * u : 0) + 'px'; };
    const potong = (teks, l) => teks.split('\n').flatMap(p => {
      const baris = []; let b = '';
      for (const k of p.trim().split(/\s+/)) { const x = b ? b + ' ' + k : k; if (b && c.measureText(x).width > l) { baris.push(b); b = k; } else b = x; }
      return baris.concat(b);
    });
    // Susun teks dari batas atas y. Mengembalikan batas bawahnya. Jarak baris dibulatkan ke kelipatan 4.
    function susun(teks, {l, u = U.kecil, baris = 3, tebal = 400, warna = w[1], jarak = 1.5}) {
      if (!String(teks || '').trim()) return {tinggi: 0, gambar: () => {}};
      const awal = u, muat = baris; let b; const turun = PHI ** .5, paling = u > U.sedang ? U.sedang : u * .8;
      for (;;) { if (awal > U.sedang) baris = Math.floor(muat * awal / u + .01); atur(u, tebal); b = potong(teks, l); if ((b.length <= baris && b.every(s => c.measureText(s).width <= l)) || u / turun < paling - .5) break; u /= turun; }
      if (b.length > baris) { b = b.slice(0, baris); b[baris - 1] += '…'; }
      else if (b.length > 1) for (let s = l; s > l * .5; s -= 4) { const n = potong(teks, s); if (n.length > b.length || n.some(t => c.measureText(t).width > s)) break; b = n; }
      const j = Math.round(u * jarak / 4) * 4;
      return {tinggi: b.length * j, gambar(x, y) { atur(u, tebal); c.fillStyle = warna; b.forEach((t, i) => c.fillText(t, x, y + i * j + j / 2 + u * .355, l)); }};
    }
    const tulis = (teks, x, y, o) => { const s = susun(teks, o); s.gambar(x, y); return y + s.tinggi; };
    function gambar(f, x, y, l, t, d) {
      if (!f) return;
      const s = Math.max(l / f.width, t / f.height) * d.zoom, a = f.width * s, b = f.height * s;
      c.save(); c.beginPath(); c.rect(x, y, l, t); c.clip();
      c.drawImage(f, x - (a - l) * d.geserX / 100, y - (b - t) * d.geserY / 100, a, b); c.restore();
    }
    function kepala(logo, x, y, t) {
      // Lambang aslinya gelap. Di dasar gelap warnanya dibalik supaya terbaca
      const l = t * logo.width / logo.height;
      c.save(); if (parseInt(w[0].slice(1,3),16) < 128) c.filter = 'invert(1)';
      c.drawImage(logo, x, y, l, t); c.restore();
      const s = susun('GMIT Talitakumi Pasir Panjang', {l: 800, baris: 1, tebal: 600});
      s.gambar(x + l + 16, y + (t - s.tinggi) / 2);
    }
    const garis = (x, y, l) => { c.globalAlpha = .25; c.fillStyle = w[1]; c.fillRect(x, y, l, 2); c.globalAlpha = 1; };
    return {c, U, susun, tulis, gambar, kepala, garis};
  }

  // Story: 250 px atas dan 300 px bawah bebas tulisan karena tertutup tombol Instagram
  const X = 96, LEBAR = 888, BAWAH = 1648, STIKER = 160;
  function story(k, d, f, logo, w, tinggiFoto) {
    const p = pena(k, 1080, 1920, 1, 34, w);
    if (tinggiFoto) p.gambar(f, 0, 0, 1080, tinggiFoto, d);
    const y = tinggiFoto ? tinggiFoto + 64 : 256;
    p.kepala(logo, X, y, 80);
    return [p, y + 80 + 64];
  }

  const RAGAM = {
    // Teks 61,8%, gambar 38,2%. Kanan bawah hanya gambar: YouTube menutupnya dengan label durasi
    thumbnail(k, d, f, logo) {
      const w = WARNA[d.masa] || GADING, p = pena(k, 1280, 720, 1.5, 26, w), t = tanggal(d.tgl), x = 72, batas = Math.round(1280 / PHI), l = batas - x * 2;
      p.gambar(f, batas, 0, 1280 - batas, 720, d);
      p.kepala(logo, x, 64, 64);
      // Blok bawah menempel ke margin bawah, blok tema di tengah ruang yang tersisa
      const info = [[kebaktian(d.nama), {l, baris: 1}], [`${t.teks}, ${d.jamLive} WITA`, {l, baris: 1, tebal: 600}], [d.pelayanPagi, {l, baris: 1}]].map(i => p.susun(...i));
      let y = 720 - 64 - info.reduce((a, s) => a + s.tinggi, 0); const atasInfo = y;
      for (const s of info) { s.gambar(x, y); y += s.tinggi; }
      const tema = p.susun(d.tema, {l, u: p.U.besar, baris: 3, tebal: 600, jarak: 1.12}), ayat = p.susun(d.ayat, {l, baris: 1, tebal: 600, warna: w[2]});
      const tt = tema.tinggi + 16 + ayat.tinggi, ruangAtas = 128, a = Math.round((ruangAtas + (atasInfo - ruangAtas - tt) / 2) / 8) * 8;
      tema.gambar(x, a); ayat.gambar(x, a + tema.tinggi + 16);
    },
    // Bagian bawah sengaja kosong setinggi STIKER untuk stiker link YouTube dari Instagram
    jadwal(k, d, f, logo) {
      const w = WARNA[d.masa] || GADING, t = tanggal(d.tgl), l = LEBAR;
      let [p, y] = story(k, d, f, logo, w, Math.round(1920 / PHI ** 2.5));
      y = p.tulis(d.tema, X, y, {l, u: p.U.besar, baris: 3, tebal: 600, jarak: 1.12});
      p.tulis(d.ayat, X, y + 16, {l, baris: 1, tebal: 600, warna: w[2]});
      const beda = d.pelayanSore && d.pelayanSore !== d.pelayanPagi, info = [[kebaktian(d.nama), {l, baris: 1}]];
      if (beda) { info.push([`${t.hari}, ${t.teks}`, {l, baris: 1, tebal: 600}]); for (const [j, n] of [[d.jamPagi, d.pelayanPagi], [d.jamSore, d.pelayanSore]]) if (j) info.push([`${j} WITA, ${n}`, {l, baris: 1}]); }
      else info.push([`${t.teks}, ${[d.jamPagi, d.jamSore].filter(Boolean).join(' dan ')} WITA`, {l, baris: 1, tebal: 600}], [d.pelayanPagi, {l, baris: 1}]);
      const ajak = p.susun(`Siaran langsung di YouTube, ${d.jamLive} WITA`, {l, baris: 1, tebal: 600, warna: w[2]});
      y = BAWAH - STIKER - 16 - ajak.tinggi; ajak.gambar(X, y);
      const s = info.map(i => p.susun(...i)); y -= 32 + s.reduce((a, b) => a + b.tinggi, 0);
      for (const b of s) { b.gambar(X, y); y += b.tinggi; }
    },
    pengumuman(k, d, f, logo) {
      const w = WARNA[d.masa] || GADING, l = LEBAR;
      let [p, y] = story(k, d, f, logo, w, Math.round(1920 * (1 - 1 / PHI)));
      y = p.tulis(d.umumJudul, X, y, {l, u: p.U.besar, baris: 3, tebal: 600, jarak: 1.12});
      y = p.tulis(d.umumBesar, X, y + 24, {l, u: p.U.sedang, baris: 2, tebal: 600, warna: w[2], jarak: 1.25});
      p.tulis(d.umumIsi, X, y + 40, {l, baris: 7});
    },
    agenda(k, d, f, logo) {
      const w = WARNA[d.masa] || GADING, kol = 160;
      let [p, y] = story(k, d, f, logo, w, Math.round(1920 * (1 - 1 / PHI) / PHI));
      y = p.tulis(d.agendaJudul, X, y, {l: LEBAR, u: p.U.besar, baris: 2, tebal: 600, jarak: 1.12}) + 48;
      for (const b of d.agenda.split('\n').filter(s => s.trim()).slice(0, 4)) {
        const [tg, nama, ket] = b.split('|').map(s => s.trim()), l = LEBAR - kol;
        p.garis(X, y, LEBAR); y += 24;
        p.tulis(tg, X, y, {l: kol - 24, baris: 1, tebal: 600, warna: w[2]});
        y = p.tulis(nama, X + kol, y, {l, baris: 2, tebal: 600, jarak: 1.35});
        y = p.tulis((ket || '').replace(/\s*;\s*/g, '\n'), X + kol, y, {l, baris: 2, jarak: 1.35}) + 24;
      }
    },
    duka(k, d, f, logo) {
      const l = LEBAR; let [p, y] = story(k, d, null, logo, WARNA.Duka, 0);
      y = Math.round(1920 * (1 - 1 / PHI) / 8) * 8 - 72;
      y = p.tulis('Berita Dukacita', X, y, {l, baris: 1, tebal: 600, warna: WARNA.Duka[2]});
      y = p.tulis(d.dukaNama, X, y + 16, {l, u: p.U.besar, baris: 3, tebal: 600, jarak: 1.12});
      y = p.tulis(d.dukaKet, X, y + 24, {l, baris: 2});
      y = p.tulis(d.dukaWafat, X, y, {l, baris: 2}) + 64;
      if (!d.dukaLayanan) return;
      p.garis(X, y, l);
      y = p.tulis('Kebaktian Penguburan', X, y + 40, {l, baris: 1, tebal: 600});
      p.tulis(d.dukaLayanan, X, y, {l, baris: 5});
    }
  };
  window.DESAIN = {
    masa: Object.keys(WARNA).filter(m => m !== 'Duka'), muat, tanggal, kebaktian,
    async gambar(ragam, kanvas, d, foto) { RAGAM[ragam](kanvas, d, foto, await siap()); }
  };
}
