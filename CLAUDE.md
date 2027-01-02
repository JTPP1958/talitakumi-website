# Website GMIT Talitakumi Pasir Panjang

Berlaku untuk semua komputer yang mengerjakan project ini. File ini publik: jangan tulis password, token, atau data pribadi jemaat.

## Cara berkomunikasi
Pengurus project bukan programmer. Jelaskan dalam bahasa Indonesia yang awam: data disimpan di mana, apa yang bisa disalahgunakan, apa yang sudah dan belum diuji.

## Bentuk project
- Website statis: HTML, CSS, JavaScript polos, tanpa framework, database, atau login.
- Situs tayang: https://gmittalitakumi.org, isinya dari folder `situs/`. Edit di sana. `index.html` di folder utama adalah mockup lama.
- Branch kerja: `draft/mockup-sidang-februari`. Branch tayang: `gh-pages`.
- Statusnya draft untuk Sidang Majelis Februari 2027. `noindex` tetap dipasang sampai disetujui.

## Urutan kerja
1. Sebelum mulai: `git pull`, lalu baca `CATATAN-KERJA.md`. Perbarui berkas itu di akhir sesi, supaya Mac dan PC bisa saling melanjutkan.
2. Ubah, lalu cek di browser, termasuk lebar HP.
3. Commit dengan pesan yang mudah dimengerti. Pakai email noreply GitHub, bukan email pribadi.
4. Unggah hanya kalau diminta: `git push`.
5. Tayangkan hanya kalau diminta dengan jelas ("tayangkan"):

```bash
bash alat/tayangkan.sh      # periksa dulu
bash alat/tayangkan.sh ya   # tayangkan
```

Ruang Kerja (`situs/multimedia/kerja/`) tidak boleh tayang di gmittalitakumi.org. Tempatnya di kerja-talitakumi.pages.dev, di balik login. Skrip di atas otomatis mengecualikannya; jangan kirim folder `situs/` langsung ke `gh-pages`.

Jangan force push, menghapus riwayat, atau `git reset --hard` tanpa izin. Pastikan `situs/CNAME` tetap ada.

## Gaya tulisan
- Pakai "kebaktian", bukan "ibadah". "Tata ibadah" tetap.
- Setiap jam ditulis dengan WITA, misalnya "07.00 WITA".
- Judul, subjudul, dan tombol: kapital tiap kata, kecuali kata tugas di tengah (di, ke, dari, dan, yang, untuk, dengan, dalam, pada, sejak, sampai, sesudah).
- Artikel bercerita dengan satu benang merah, bukan menjelaskan foto satu per satu. Jangan mengarang kejadian.

## Tampilan
Warna pastel hangat, bersih, tipografi rapi, ringan di HP. Tidak boleh terlihat seperti buatan AI yang generik.

## Warta dan tata ibadah
- File dari sekretariat dirapikan menjadi halaman HP dan PDF. Isinya tidak diubah; kejanggalan dan salah ketik ditandai untuk ditanyakan.
- Periksa dan sensor data pribadi (nama orang sakit, nomor HP) sebelum tayang. File asli tidak diunggah.
- Satu orang memeriksa hasilnya sebelum ditayangkan.
