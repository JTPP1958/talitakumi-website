// Penyimpanan arsip kebaktian. Satu catatan = satu tanggal.
// Semuanya disimpan di browser perangkat ini (IndexedDB), tidak dikirim ke mana pun.
// Pindah perangkat memakai berkas cadangan: ekspor() lalu impor().
{
  const TGL = /^20\d\d-\d\d-\d\d$/, GAMBAR = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;
  const janji = r => new Promise((ok, gagal) => { r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error); });
  let db;
  const buka = () => db ||= (() => {
    const r = indexedDB.open('ruang-kerja', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kebaktian', {keyPath: 'tgl'});
    return janji(r);
  })();
  const toko = async mode => (await buka()).transaction('kebaktian', mode).objectStore('kebaktian');

  const ambil = async tgl => janji((await toko('readonly')).get(tgl));
  const semua = async () => (await janji((await toko('readonly')).getAll())).reverse();
  const hapus = async tgl => janji((await toko('readwrite')).delete(tgl));

  // Baca lalu tulis dalam satu transaksi, supaya dua tab tidak saling menimpa
  async function ubah(tgl, cara) {
    if (!TGL.test(tgl)) throw new Error('Tanggal tidak sah');
    const t = await toko('readwrite');
    return new Promise((ok, gagal) => {
      let hasil;
      t.transaction.oncomplete = () => ok(hasil);
      t.transaction.onabort = () => gagal(t.transaction.error);
      const r = t.get(tgl);
      r.onsuccess = () => {
        const lama = r.result || {tgl, isian: null, foto: null, kecil: null, youtube: '', catatan: '', album: []};
        hasil = {...lama, ...cara(lama), tgl, diubah: Date.now()};
        t.put(hasil);
      };
    });
  }

  const muat = src => new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = src; });
  // Foto dikecilkan supaya arsip tidak cepat penuh. Data lokasi dari HP ikut terhapus.
  async function kecilkan(berkas, sisi = 1920) {
    const u = URL.createObjectURL(berkas);
    try {
      const g = await muat(u), s = Math.min(1, sisi / Math.max(g.width, g.height)), k = document.createElement('canvas');
      k.width = Math.round(g.width * s); k.height = Math.round(g.height * s);
      const c = k.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, k.width, k.height); c.drawImage(g, 0, 0, k.width, k.height);
      return await new Promise((ok, gagal) => k.toBlob(b => b ? ok(b) : gagal(new Error('Gagal mengecilkan')), 'image/jpeg', .86));
    } finally { URL.revokeObjectURL(u); }
  }

  const keTeks = b => b && new Promise((ok, gagal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => gagal(r.error); r.readAsDataURL(b); });
  const keGambar = t => {
    const m = typeof t === 'string' && GAMBAR.exec(t); if (!m) return null;
    return new Blob([Uint8Array.from(atob(m[2]), h => h.charCodeAt(0))], {type: m[1]});
  };

  // Cadangan: baris pertama penanda, lalu satu baris per kebaktian
  const TANDA = '{"jenis":"arsip-kebaktian","versi":1}';
  async function ekspor() {
    const isi = [TANDA];
    for (const r of await semua()) {
      const album = []; for (const a of r.album) album.push({...a, gambar: await keTeks(a.gambar)});
      isi.push('\n' + JSON.stringify({...r, foto: await keTeks(r.foto), kecil: await keTeks(r.kecil), album}));
    }
    return new Blob(isi, {type: 'application/json'});
  }

  // Kalau tanggalnya sudah ada di sini, yang terakhir diubah yang dipakai. Foto album digabung.
  async function impor(berkas) {
    const [tanda, ...baris] = (await berkas.text()).split('\n');
    if (tanda.trim() !== TANDA) throw new Error('Bukan berkas cadangan arsip');
    const masuk = baris.filter(b => b.trim()).map(b => {
      const r = JSON.parse(b), teks = (x, n) => String(x ?? '').slice(0, n);
      if (!TGL.test(r.tgl)) throw new Error('Tanggal tidak sah');
      const isian = r.isian && typeof r.isian === 'object' ? Object.fromEntries(Object.entries(r.isian).filter(([, v]) => ['string', 'number'].includes(typeof v))) : null;
      return {
        tgl: r.tgl, isian: isian && {...isian, tgl: r.tgl}, foto: keGambar(r.foto), kecil: keGambar(r.kecil),
        youtube: teks(r.youtube, 300), catatan: teks(r.catatan, 5000), diubah: Number(r.diubah) || 0,
        album: (Array.isArray(r.album) ? r.album : []).map(a => ({id: teks(a.id, 60), nama: teks(a.nama, 200), gambar: keGambar(a.gambar)})).filter(a => a.id && a.gambar)
      };
    });
    const t = await toko('readwrite');
    await new Promise((ok, gagal) => {
      t.transaction.oncomplete = ok; t.transaction.onabort = () => gagal(t.transaction.error);
      for (const r of masuk) {
        const g = t.get(r.tgl);
        g.onsuccess = () => {
          const lama = g.result; if (!lama) return t.put(r);
          const punya = new Set(lama.album.map(a => a.id));
          t.put({...(r.diubah > lama.diubah ? r : lama), album: [...lama.album, ...r.album.filter(a => !punya.has(a.id))]});
        };
      }
    });
    return masuk.length;
  }

  window.ARSIP = {ambil, semua, hapus, ubah, kecilkan, ekspor, impor, sah: t => TGL.test(t)};
}
