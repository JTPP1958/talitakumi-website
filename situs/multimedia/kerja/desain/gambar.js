// Menggambar thumbnail dan story ke kanvas. Semua ukuran dan warna desain ada di berkas ini.
{
  const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const HARI = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  // dasar, tulisan, aksen, lalu tiga pita lengkung dari luar ke dalam
  const TERANG = ['#FFF5DF','#35241F','#A33A26','#C8412F','#F0B93A','#4D8A59'];
  const HIJAU = ['#EAF2E3','#1F3527','#2F6B45','#2F6B45','#F0B93A','#8DBB8B'];
  const PUTIH = ['#FFFBF3','#35241F','#9C6A12','#E3B448','#F3DDA3','#FFFFFF'];
  const WARNA = {
    'Natal': TERANG, 'Epifania': HIJAU, 'Minggu sesudah Pentakosta': HIJAU,
    'Minggu Sengsara': ['#35204D','#FFF5E6','#F0C766','#7C55A3','#B596D1','#F0C766'],
    'Jumat Agung': ['#1C1716','#FFF5EC','#F08A78','#C02B2B','#7A1D1D','#4A3A36'],
    'Paskah': PUTIH, 'Kenaikan': PUTIH, 'Trinitas': PUTIH, 'Kristus Raja': PUTIH,
    'Pentakosta': ['#FDE9DC','#3D1712','#B3261E','#B3261E','#EE7B36','#F6C453'],
    'Adven': ['#E9E8F5','#26264F','#4C4F9E','#4C4F9E','#8B7FC2','#F0B93A'],
    'Tutup Tahun': ['#1C1716','#FFF8F0','#F0C766','#F0C766','#8A7B73','#FFFFFF'],
    'Hari nasional': ['#FFF8F0','#35241F','#B3261E','#B3261E','#FFFFFF','#E9C9B5'],
    'Duka': ['#F1EEEA','#2B2625','#5C5350','#3A3432','#8C837E','#CFC8C2']
  };
  const tanggal = t => { const [a,b,c] = t.split('-').map(Number); return {hari: HARI[new Date(a,b-1,c).getDay()], teks: `${c} ${BULAN[b-1]} ${a}`}; };
  const kebaktian = n => /^(Minggu|Hari Raya|Malam|Jumat|Syukur|Kenaikan|Natal|Tahun)/.test(n) ? 'Kebaktian ' + n : n;

  const muat = src => new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = src; });
  let siapAset;
  const siap = () => siapAset ||= (async () => {
    for (const [w, src] of Object.entries(ASET.huruf)) document.fonts.add(await new FontFace('PJSK', `url(${src})`, {weight: w}).load());
    return muat(ASET.logo);
  })();

  function pena(kanvas, L, T, skala) {
    kanvas.width = L * skala; kanvas.height = T * skala;
    const c = kanvas.getContext('2d'); c.scale(skala, skala); c.textBaseline = 'alphabetic';
    const huruf = (u, t) => { c.font = `${t} ${u}px PJSK`; c.letterSpacing = (t === 800 ? -.025 * u : 0) + 'px'; };
    const potong = (teks, l) => teks.split('\n').flatMap(p => {
      const baris = []; let b = '';
      for (const k of p.trim().split(/\s+/)) { const x = b ? b + ' ' + k : k; if (b && c.measureText(x).width > l) { baris.push(b); b = k; } else b = x; }
      return baris.concat(b);
    });
    // Cari ukuran terbesar yang muat, lalu ratakan panjang barisnya. Mengembalikan y sesudah teks.
    function tulis(teks, x, y, {l, maks, min = maks * .45, baris = 3, tebal = 400, warna, jarak = 1.3, tinggi = 1e4}) {
      if (!teks) return y;
      let u = maks, b;
      for (;; u -= 1) { huruf(u, tebal); b = potong(teks, l); if (u <= min || (b.length <= baris && b.length * u * jarak <= tinggi && b.every(s => c.measureText(s).width <= l))) break; }
      if (b.length > baris) { b = b.slice(0, baris); b[baris-1] += '…'; }
      else if (b.length > 1) for (let s = l; s > l * .5; s -= 6) { const n = potong(teks, s); if (n.length > b.length || n.some(t => c.measureText(t).width > s)) break; b = n; }
      c.fillStyle = warna;
      b.forEach((t, i) => c.fillText(t, x, y + u * .8 + i * u * jarak, l));
      return y + u * .8 + (b.length - 1) * u * jarak + u * .22;
    }
    // Lengkung pelangi dengan foto di dalamnya, kakinya turun sampai tepi bawah
    function lengkung(x, y, r, pita, w, foto, d) {
      const bentuk = q => { c.beginPath(); c.arc(x, y, q, Math.PI, 0); c.lineTo(x + q, T + 5); c.lineTo(x - q, T + 5); c.closePath(); };
      [3,4,5].forEach((n, i) => { bentuk(r + pita * (3 - i)); c.fillStyle = w[n]; c.fill(); });
      bentuk(r); c.fillStyle = w[0]; c.fill();
      if (!foto) return;
      c.save(); bentuk(r); c.clip();
      const lb = 2 * r, tg = T - y + r, s = Math.max(lb / foto.width, tg / foto.height) * d.zoom, a = foto.width * s, t = foto.height * s;
      c.drawImage(foto, x - r - (a - lb) * d.geserX / 100, y - r - (t - tg) * d.geserY / 100, a, t); c.restore();
    }
    return {c, tulis, lengkung, dasar: w => { c.fillStyle = w; c.fillRect(0, 0, L, T); }};
  }
  function kepala(p, logo, x, y, t, w, u) {
    // Lambang aslinya gelap; di dasar gelap diberi alas terang supaya terbaca
    const l = t * logo.width / logo.height, gelap = parseInt(w[0].slice(1,3),16) < 128;
    if (gelap) { p.c.fillStyle = '#FFF8F0'; p.c.beginPath(); p.c.roundRect(x - 6, y - 6, l + 12, t + 12, 6); p.c.fill(); }
    p.c.drawImage(logo, x, y, l, t);
    p.tulis('GMIT Talitakumi\nPasir Panjang', x + l + u * .7, y + t / 2 - u * 1.14, {l: 600, maks: u, baris: 2, tebal: 600, warna: w[1], jarak: 1.22});
  }

  const RAGAM = {
    // Pojok kanan bawah sengaja hanya foto: YouTube menutupnya dengan label durasi
    thumbnail(k, d, f, logo) {
      const p = pena(k, 1280, 720, 1.5), w = WARNA[d.masa] || TERANG, t = tanggal(d.tgl), o = {l: 590};
      p.dasar(w[0]); p.lengkung(1008, 372, 246, 30, w, f, d);
      kepala(p, logo, 60, 48, 84, w, 27);
      const bawah = p.tulis(d.tema, 60, 172, {...o, maks: 92, min: 40, baris: 5, tinggi: 292, tebal: 800, warna: w[1], jarak: 1.06});
      p.tulis(d.ayat, 60, bawah + 22, {...o, maks: 38, baris: 1, tebal: 600, warna: w[2]});
      p.tulis(kebaktian(d.nama), 60, 548, {...o, maks: 29, baris: 1, tebal: 600, warna: w[1]});
      p.tulis(`${t.teks}, ${d.jamLive} WITA`, 60, 588, {...o, maks: 40, baris: 1, tebal: 800, warna: w[1]});
      p.tulis(d.pelayanPagi, 60, 640, {...o, maks: 27, baris: 1, warna: w[1]});
    },
    // Story: 250 px atas dan 300 px bawah bebas tulisan karena tertutup tombol Instagram
    jadwal(k, d, f, logo) {
      const p = pena(k, 1080, 1920, 1), w = WARNA[d.masa] || TERANG, t = tanggal(d.tgl), x = 90, l = 900;
      p.dasar(w[0]);
      kepala(p, logo, x, 230, 110, w, 34);
      let y = p.tulis(kebaktian(d.nama), x, 392, {l, maks: 42, baris: 1, tebal: 600, warna: w[1]});
      y = p.tulis(`${t.hari}, ${t.teks}`, x, y + 14, {l, maks: 42, baris: 1, tebal: 600, warna: w[1]});
      y = p.tulis(d.tema, x, y + 44, {l, maks: 124, min: 60, baris: 5, tinggi: 400, tebal: 800, warna: w[1], jarak: 1.05});
      y = p.tulis(d.ayat, x, y + 26, {l, maks: 52, baris: 1, tebal: 600, warna: w[2]}) + 44;
      const beda = d.pelayanSore && d.pelayanSore !== d.pelayanPagi;
      const jam = [[d.jamPagi, d.pelayanPagi], [d.jamSore, d.pelayanSore]].filter(j => j[0]);
      if (beda) jam.forEach(j => { p.tulis(j[0] + ' WITA', x, y, {l: 330, maks: 54, baris: 1, tebal: 800, warna: w[1]}); y = p.tulis(j[1], x + 350, y + 10, {l: l - 350, maks: 36, baris: 2, warna: w[1]}) + 26; });
      else { y = p.tulis(jam.map(j => j[0]).join(' dan ') + ' WITA', x, y, {l, maks: 72, baris: 1, tebal: 800, warna: w[1]}); y = p.tulis(d.pelayanPagi, x, y + 16, {l, maks: 40, baris: 1, warna: w[1]}); }
      const r = 330, pt = 42, cy = Math.max(y + 56 + r + pt * 3, 1500);
      p.lengkung(540, cy, r, pt, w, f, d);
    },
    pengumuman(k, d, f, logo) {
      const p = pena(k, 1080, 1920, 1), w = WARNA[d.masa] || TERANG, x = 90, l = 900;
      p.dasar(w[0]);
      kepala(p, logo, x, 230, 110, w, 34);
      let y = p.tulis(d.umumJudul, x, 440, {l, maks: 124, min: 70, baris: 3, tebal: 800, warna: w[1], jarak: 1.05});
      y = p.tulis(d.umumBesar, x, y + 50, {l, maks: 88, min: 46, baris: 2, tebal: 800, warna: w[2], jarak: 1.1});
      y = p.tulis(d.umumIsi, x, y + 50, {l, maks: 48, min: 32, baris: 7, warna: w[1], jarak: 1.42});
      p.lengkung(540, Math.max(1700, y + 50 + 498), 330, 56, w);
    },
    agenda(k, d, f, logo) {
      const p = pena(k, 1080, 1920, 1), w = WARNA[d.masa] || TERANG, x = 90, l = 900;
      p.dasar(w[0]);
      kepala(p, logo, x, 230, 110, w, 34);
      let y = p.tulis(d.agendaJudul, x, 430, {l, maks: 104, min: 60, baris: 2, tebal: 800, warna: w[1], jarak: 1.05}) + 60;
      for (const b of d.agenda.split('\n').filter(s => s.trim()).slice(0, 4)) {
        const [tg = '', nama = '', ket = ''] = b.split('|').map(s => s.trim());
        p.c.fillStyle = w[1]; p.c.fillRect(x, y, l, 3); y += 32;
        p.tulis(tg, x, y, {l: 230, maks: 56, baris: 1, tebal: 800, warna: w[2]});
        y = p.tulis(nama, x + 260, y + 4, {l: l - 260, maks: 44, baris: 2, tebal: 600, warna: w[1], jarak: 1.2});
        y = p.tulis(ket, x + 260, y + 12, {l: l - 260, maks: 34, baris: 2, warna: w[1], jarak: 1.35}) + 34;
      }
      p.lengkung(540, Math.max(1790, y + 30 + 456), 330, 42, w);
    },
    duka(k, d, f, logo) {
      const p = pena(k, 1080, 1920, 1), w = WARNA.Duka, x = 90, l = 900;
      p.dasar(w[0]);
      kepala(p, logo, x, 230, 110, w, 34);
      let y = p.tulis('Berita Dukacita', x, 450, {l, maks: 48, baris: 1, tebal: 600, warna: w[2]});
      y = p.tulis(d.dukaNama, x, y + 30, {l, maks: 104, min: 56, baris: 3, tebal: 800, warna: w[1], jarak: 1.07});
      y = p.tulis(d.dukaKet, x, y + 36, {l, maks: 44, baris: 2, warna: w[1], jarak: 1.4});
      y = p.tulis(d.dukaWafat, x, y + 14, {l, maks: 44, baris: 2, warna: w[1], jarak: 1.4}) + 54;
      if (d.dukaLayanan) {
      p.c.fillStyle = w[1]; p.c.fillRect(x, y, l, 3);
      y = p.tulis('Kebaktian Penguburan', x, y + 48, {l, maks: 48, baris: 1, tebal: 800, warna: w[1]});
      y = p.tulis(d.dukaLayanan, x, y + 22, {l, maks: 42, min: 30, baris: 5, warna: w[1], jarak: 1.45});
      }
      p.lengkung(540, Math.max(1790, y + 40 + 456), 330, 42, w);
    }
  };
  window.DESAIN = {
    masa: Object.keys(WARNA).filter(m => m !== 'Duka'), muat, tanggal, kebaktian,
    async gambar(ragam, kanvas, d, foto) { RAGAM[ragam](kanvas, d, foto, await siap()); }
  };
}
