// Menggambar thumbnail dan story ke kanvas. Semua aturan desain ada di berkas ini.
//
// Aturan tata letak:
// 1. Skala huruf memakai rasio emas (1,618) dari satu ukuran dasar: dasar, sedang, besar.
//    Judul panjang turun setengah anak tangga, tidak mengecil sembarangan.
// 2. Lengkung: tebal tiga pitanya juga berbanding 1,618, dari luar ke dalam.
// 3. Semua jarak kelipatan 8. Yang berkaitan berdekatan, yang beda kelompok berjauhan.
// 4. Semua teks rata di satu garis kiri. Satu fokus: tema.
// 5. Satu keluarga huruf, dua ketebalan. Tiga pita selalu tiga nada dari satu warna.
{
  const PHI = 1.618;
  const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const HARI = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  // dasar, tulisan, aksen, lalu tiga pita dari luar ke dalam
  const GADING = ['#FAF5EA','#2A2521','#85610F','#B98A2E','#D9B76C','#EEDDB2'];
  const HIJAU = ['#F1F4EC','#22302A','#3F6B4F','#3F6B4F','#86A88D','#C6D7C6'];
  const WARNA = {
    'Natal': GADING, 'Epifania': HIJAU, 'Minggu sesudah Pentakosta': HIJAU,
    'Minggu Sengsara': ['#2C2038','#F5EFE6','#D2B98C','#6B5285','#927BAA','#C0AFD0'],
    'Jumat Agung': ['#1D1A19','#F3EEE8','#D98F80','#7E2B24','#A65549','#CF998E'],
    'Paskah': GADING, 'Kenaikan': GADING, 'Trinitas': GADING, 'Kristus Raja': GADING,
    'Pentakosta': ['#FBF1EB','#33201C','#A63A2B','#A63A2B','#CF7F6E','#EBC2B6'],
    'Adven': ['#F0EFF5','#26263F','#54559A','#54559A','#8F90BF','#C9C9E0'],
    'Tutup Tahun': ['#1D1A19','#F3EEE8','#D2B98C','#8C7548','#B39C6C','#DACBA5'],
    'Hari nasional': ['#FAF6F0','#2A2521','#A63A2B','#A63A2B','#CF7F6E','#EBC2B6']
  };
  const tanggal = t => { const [a,b,c] = t.split('-').map(Number); return {hari: HARI[new Date(a,b-1,c).getDay()], teks: `${c} ${BULAN[b-1]} ${a}`}; };
  const kebaktian = n => /^(Minggu|Hari Raya|Malam|Jumat|Syukur|Kenaikan|Natal|Tahun)/.test(n) ? 'Kebaktian ' + n : n;

  // Siaran pada tanggal itu. Pelayan sore yang berbeda berarti dua siaran, masing-masing dengan thumbnail, judul, dan deskripsi sendiri
  const sesi = d => {
    const pagi = String(d.pelayanPagi || '').trim(), sore = String(d.pelayanSore || '').trim();
    return sore && sore !== pagi ? [{nama: 'Pagi', jam: d.jamLive, pelayan: pagi}, {nama: 'Sore', jam: d.jamSore, pelayan: sore}] : [{nama: '', jam: d.jamLive, pelayan: pagi}];
  };
  // Judul dan deskripsi YouTube. Susunannya mengikuti siaran jemaat sebelumnya. YouTube menolak tanda < dan >
  const youtube = (d, s) => {
    const t = tanggal(d.tgl), jam = s.jam ? `${s.jam} WITA` : '', rapi = x => String(x || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
    const isi = [['Tema', d.tema], ['Pembacaan Firman', d.ayat], ['Pelayan Firman', s.pelayan]].map(([n, x]) => [n, rapi(x)]).filter(x => x[1]).map(x => x.join(': '));
    return {
      judul: ['🔴LIVE! ' + rapi(kebaktian(d.nama)), t.teks, jam].filter(Boolean).join(' | ').toUpperCase(),
      deskripsi: [
        [rapi(kebaktian(d.nama)).toUpperCase(), 'GMIT TALITAKUMI PASIR PANJANG'], [[`${t.hari}, ${t.teks}`, jam].filter(Boolean).join(', ')], isi,
        ['Liturgi: https://gmittalitakumi.org/liturgi/', 'Warta Jemaat: https://gmittalitakumi.org/warta/'],
        ['Website: https://gmittalitakumi.org', 'Instagram: https://www.instagram.com/gmittalitakumikupang/']
      ].filter(b => b.length).map(b => b.join('\n')).join('\n\n')
    };
  };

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
    // Lengkung dengan gambar di dalamnya. R jari-jari luar, pita tebal pita terluar, kakinya sampai tepi bawah
    function lengkung(f, x, atas, R, pita, d) {
      const y = atas + R, bentuk = q => { c.beginPath(); c.arc(x, y, q, Math.PI, 0); c.lineTo(x + q, T + 5); c.lineTo(x - q, T + 5); c.closePath(); };
      let q = R; [3,4,5].forEach((n, i) => { bentuk(q); c.fillStyle = w[n]; c.fill(); q -= pita / PHI ** i; });
      c.save(); bentuk(q); c.clip();
      const l = 2 * q, t = T - y + q, s = Math.max(l / f.width, t / f.height) * d.zoom, a = f.width * s, b = f.height * s;
      c.drawImage(f, x - q - (a - l) * d.geserX / 100, y - q - (b - t) * d.geserY / 100, a, b); c.restore();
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
    return {U, susun, tulis, lengkung, kepala, garis};
  }

  // Story: 250 px atas bebas tulisan, dan bagian bawah hanya gambar karena tertutup tombol Instagram
  const X = 96, LEBAR = 888, STIKER = 160, ATAS_LENGKUNG = 1920 / PHI;
  function story(k, w, logo) {
    const p = pena(k, 1080, 1920, 1, 34, w);
    p.kepala(logo, X, 256, 80);
    p.busur = (f, y, d) => p.lengkung(f, 540, Math.max(ATAS_LENGKUNG, y + 64), 1080 / PHI ** 2, 42, d);
    return [p, 408];
  }

  const RAGAM = {
    // Kanan bawah hanya gambar: YouTube menutupnya dengan label durasi
    thumbnail(k, d, f, logo, s) {
      const w = WARNA[d.masa] || GADING, p = pena(k, 1280, 720, 1.5, 24, w), t = tanggal(d.tgl), x = 72, R = 1280 / PHI ** 2 / 2, l = 1280 - 72 - 2 * R - 48 - x;
      p.lengkung(f, 1280 - 72 - R, 64, R, 26, d);
      p.kepala(logo, x, 64, 64);
      // Blok bawah menempel ke margin bawah, blok tema di tengah ruang yang tersisa
      const info = [[kebaktian(d.nama), {l, baris: 1}], [t.teks + (s.jam ? `, ${s.jam} WITA` : ''), {l, baris: 1, tebal: 600}], [s.pelayan, {l, baris: 1}]].map(i => p.susun(...i));
      let y = 720 - 64 - info.reduce((a, s) => a + s.tinggi, 0); const atasInfo = y;
      for (const i of info) { i.gambar(x, y); y += i.tinggi; }
      const tema = p.susun(d.tema, {l, u: p.U.besar, baris: 3, tebal: 600, jarak: 1.12}), ayat = p.susun(d.ayat, {l, baris: 1, tebal: 600, warna: w[2]});
      const tt = tema.tinggi + 16 + ayat.tinggi, a = Math.round((128 + (atasInfo - 128 - tt) / 2) / 8) * 8;
      tema.gambar(x, a); ayat.gambar(x, a + tema.tinggi + 16);
    },
    // Di bawah ajakan siaran ada ruang kosong setinggi STIKER untuk stiker link YouTube
    jadwal(k, d, f, logo) {
      const w = WARNA[d.masa] || GADING, t = tanggal(d.tgl), l = LEBAR, biasa = {l, baris: 1}, tebal = {l, baris: 1, tebal: 600};
      let [p, y] = story(k, w, logo);
      y = p.tulis(d.tema, X, y, {l, u: p.U.besar, baris: 3, tebal: 600, jarak: 1.12});
      y = p.tulis(d.ayat, X, y + 16, {...tebal, warna: w[2]}) + 56;
      y = p.tulis(kebaktian(d.nama), X, y, biasa);
      const siaran = sesi(d);
      if (siaran.length > 1) {
        y = p.tulis(`${t.hari}, ${t.teks}`, X, y, tebal);
        for (const [j, n] of [[d.jamPagi, d.pelayanPagi], [d.jamSore, d.pelayanSore]]) if (j) y = p.tulis(`${j} WITA, ${n}`, X, y, biasa);
      } else {
        y = p.tulis(`${t.teks}, ${[d.jamPagi, d.jamSore].filter(Boolean).join(' dan ')} WITA`, X, y, tebal);
        y = p.tulis(d.pelayanPagi, X, y, biasa);
      }
      y = p.tulis(`Siaran langsung di YouTube, ${siaran.map(s => s.jam).filter(Boolean).join(' dan ')} WITA`, X, y + 40, {...tebal, warna: w[2]});
      p.busur(f, y + 16 + STIKER - 24, d);
    },
    pengumuman(k, d, f, logo) {
      const w = WARNA[d.masa] || GADING, l = LEBAR;
      let [p, y] = story(k, w, logo);
      y = p.tulis(d.umumJudul, X, y, {l, u: p.U.besar, baris: 3, tebal: 600, jarak: 1.12});
      y = p.tulis(d.umumBesar, X, y + 24, {l, u: p.U.sedang, baris: 2, tebal: 600, warna: w[2], jarak: 1.25});
      y = p.tulis(d.umumIsi, X, y + 40, {l, baris: 7});
      p.busur(f, y, d);
    },
    agenda(k, d, f, logo) {
      const w = WARNA[d.masa] || GADING, kol = 160;
      let [p, y] = story(k, w, logo);
      y = p.tulis(d.agendaJudul, X, y, {l: LEBAR, u: p.U.besar, baris: 2, tebal: 600, jarak: 1.12}) + 48;
      for (const b of d.agenda.split('\n').filter(s => s.trim()).slice(0, 4)) {
        const [tg, nama, ket] = b.split('|').map(s => s.trim()), l = LEBAR - kol;
        p.garis(X, y, LEBAR); y += 24;
        p.tulis(tg, X, y, {l: kol - 24, baris: 1, tebal: 600, warna: w[2]});
        y = p.tulis(nama, X + kol, y, {l, baris: 2, tebal: 600, jarak: 1.35});
        y = p.tulis((ket || '').replace(/\s*;\s*/g, '\n'), X + kol, y, {l, baris: 2, jarak: 1.35}) + 24;
      }
      p.busur(f, y, d);
    }
  };
  window.DESAIN = {
    masa: Object.keys(WARNA), muat, tanggal, kebaktian, sesi, youtube,
    async gambar(ragam, kanvas, d, foto, siaran = sesi(d)[0]) { RAGAM[ragam](kanvas, d, foto, await siap(), siaran); }
  };
}
