# Catatan Kerja

Dibaca di awal dan diperbarui di akhir setiap sesi, di Mac maupun PC, supaya pekerjaan bisa dilanjutkan dari komputer mana pun. Berkas ini publik: jangan tulis isi warta, nama orang sakit, nomor HP, atau catatan pribadi.

## Posisi Terakhir: 2 Januari 2027, Mac

**Kepala halaman dan teks pembuka** (dirapikan 2 Januari 2027, Mac): nama jemaat selalu tiga baris, teks pembuka beranda lebih ringkas di HP. Daftar "Ikut Membantu Pelayanan" dihapus dari artikel sejarah. Keduanya sudah tayang 2 Januari 2027.

Kotak hijau versi ringkas tayang 2 Januari 2027 malam.

**Sedang dikerjakan: Warta**
- Halaman warta pertama, daftar warta (`situs/warta/`), PDF, dan bagian Warta di beranda sudah jadi di Mac. Sudah diunggah dan tayang di gmittalitakumi.org sejak 2 Januari 2027, sekitar 15.55 WITA.
- Pola tiap pekan: `situs/warta/TAHUN-BULAN-TANGGAL/`, lalu tambahkan satu baris paling atas di `situs/warta/index.html` dan ganti Warta Terbaru di beranda.
- **Data untuk Pembuat Desain:** setiap pekan buat juga `situs/warta/TAHUN-BULAN-TANGGAL/data.json`, contohnya di `2027-01-03`. Dipakai tombol "Ambil dari Warta" di Ruang Kerja, yang membacanya dari gmittalitakumi.org, jadi baru berfungsi setelah ditayangkan. Data 3 Januari sudah tayang. `tgl` harus sama dengan nama folder. `pelayanSore` dikosongkan kalau sama dengan pagi. Isinya hanya yang sudah ada di warta publik, dan dicocokkan dengan warta oleh satu orang. Tombolnya langsung menimpa isian tanpa bertanya (keputusan Ryan, 2 Januari 2027): operator memeriksa hasilnya, lalu Unduh Semua.
- Mesin pencari: halaman warta memakai `noindex` dan PDF ditutup di `robots.txt`. Keduanya tetap dipasang walaupun situs nanti dibuka untuk Google.
- **Keputusan Ryan, 2 Januari 2027 (menggantikan keputusan "versi web disaring"):** nama yang didoakan, nama ulang tahun, serta alamat dan nomor HP pendeta dimuat lagi, di bagian tertutup "Daftar Nama dan Kontak" dekat akhir halaman warta. Ini mengalahkan aturan sensor di `CLAUDE.md`. Tetap tidak dimuat: lirik lengkap dan artikel salinan Wikipedia. Warta 3 Januari tayang 2 Januari 2027, 20.24 WITA.
- **Siaran Langsung di beranda:** pemutar YouTube yang otomatis menampilkan siaran terbaru atau terjadwal dari kanal jemaat (daftar putar `UULV...`). Tidak perlu diganti tiap pekan. Tayang 2 Januari 2027.
- **Video Pesawat Waktu (HUT ke-64, 2022):** ditautkan ke Instagram jemaat dari artikel sejarah dan halaman Multimedia. Tayang 2 Januari 2027.
- **Arsip warta lama dari Google Drive (tayang 2 Januari 2027, 20.24 WITA):** 97 PDF, 2020 sampai 2026, di `situs/warta/arsip/`, file asli tanpa diubah. Daftarnya di bagian Warta Terdahulu, dibuat oleh `python3 alat/daftar-warta-lama.py`. Dipakai file "Warta" yang dibacakan; booklet hanya untuk 6 tanggal yang tidak punya file itu. 84 file memuat gambar tanda tangan Ketua dan Sekretaris; dibiarkan apa adanya (keputusan Ryan, 2 Januari 2027). Berkas kerja ada di Mac, `hasil/warta/asli-drive/`.

**Tulisan "Situs ini masih disiapkan"** dihapus dari semua halaman (keputusan Ryan). Sudah tayang 2 Januari 2027, sekitar 18.46 WITA. `noindex` tetap terpasang.

**Liturgi**
- Terpisah dari Warta: bagian `#liturgi` di beranda, daftar di `situs/liturgi/index.html`, halaman per tanggal di `situs/liturgi/TAHUN-BULAN-TANGGAL/`. Urutan nyanyian hanya di Liturgi, warta cukup menautkan. Ditayangkan 2 Januari 2027.
- Lirik lagu dimuat lengkap dari file sekretariat (keputusan Ryan, 2 Januari 2027). Izin penerbit lagu belum dipastikan.
- PDF liturgi adalah file sekretariat yang disimpan dari Word. Halamannya diurutkan dari susunan cetak lipat, isinya tidak diubah selain salah ketik di sampul.
- Cetak PDF warta: `bash alat/cetak-pdf.sh FOLDER NAMA.pdf` (Mac). Ulangi setiap kali halamannya diubah.
- Kotak hijau di beranda (`#detail-minggu`): nama minggu gerejawi, lambang stola masanya, tema, bacaan, pelayan firman, dan jam. **Setiap pekan ganti `data-tgl` dan isinya.** Kalau masanya berganti, ganti juga gambar dan tautan `#kain-minggu`. Kalau tanggalnya tidak cocok, yang tampil hanya teks umum. Pindah ke Minggu berikutnya pukul 12.00 WITA. Jam yang ditampilkan hanya 07.00 WITA (permintaan Ryan).
- Di bawah foto utama homepage ada bilah "Liturgi" dan "Warta" dengan tanggalnya. **Setiap pekan, ganti tautan dan tanggal keduanya** (`.langsung` di `situs/index.html`).

**Kalender Gerejawi** (sudah tayang)
- Penanda waktu WITA di foto utama homepage membuka `situs/kalender/`: 11 masa gerejawi 2027 dengan tanggal, makna, warna, dan lambang. Kotak "Hari ini" berganti sendiri.
- Lambang ada di `situs/kalender/lambang/` (SVG, digambar sendiri mengikuti keterangan Sinode).
- Sumber: bahan Sinode GMIT 2025 dan 2026. Kalender resmi GMIT, PGI, KWI 2027 belum ditemukan. Warna dan lambang semua masa kini punya sumber dokumen Sinode (tautannya di tiap masa). Kristus Raja hijau, sama seperti Minggu Biasa, menurut Daftar Bacaan 2022.
- Arsip 184 file Sinode (aturan, bacaan dan stola, liturgi 2017 sampai 2026) ada di Mac: `hasil/sinode-gmit/`, mulai dari `DAFTAR-ISI.md`. Tidak ikut ke GitHub, jadi tidak ada di PC. Menayangkan isinya diputuskan per dokumen.
- Nama minggu mengikuti Sinode ("Minggu ke-2 Paskah", "Minggu Biasa"). Ruang Kerja masih memakai "sesudah Paskah" dan "sesudah Pentakosta"; samakan setelah pendeta memutuskan.
- Isinya khusus 2027. Untuk 2028 tanggalnya harus dibuat ulang.

**Pembuat Desain: Dua Siaran dan Deskripsi YouTube** (terpasang di Cloudflare sejak 2 Januari 2027, bersama tombol Ambil dari Warta)
- Kalau Pelayan Sore diisi dan berbeda dari pagi, keluar dua thumbnail, dua judul, dan dua deskripsi. Siaran pagi memakai Jam Live, sore memakai Jam Sore. Story jadwal ikut menyebut dua jam siaran.
- Deskripsi siap salin mengikuti susunan siaran jemaat sebelumnya. Susunannya ada di `youtube` dalam `desain/gambar.js`.
- Tema dan bacaan masih satu untuk pagi dan sore. Arsip baru punya satu kolom link YouTube.

**Story Perkenalan Website** (dibuat 2 Januari 2027, belum diunggah ke Instagram)
- Tiga gambar 1080 × 1920 di `hasil/story-website/` (tidak ikut ke GitHub). Buat ulang di Mac: `python3 alat/story-website/buat.py`.
- Satu cerita: rumah pertama 6 × 4 meter tahun 1954, rumah yang muat di genggaman, pintunya terbuka. Faktanya dari artikel sejarah jemaat.
- Layar HP di story 2 adalah beranda sebenarnya, lengkap dengan tanggal dan jam. Buat ulang pada hari story diunggah.
- Tangan di story 2 dibuat dengan AI (`alat/story-website/tangan.png`), bukan foto orang sungguhan. Logo dan teks rata tengah (permintaan Ryan, 2 Januari 2027).
- Story 3 menyisakan ruang di bawah alamat untuk stiker tautan.
- Belum dipastikan: boleh tidaknya website diumumkan sebelum Sidang Majelis Februari 2027.

**Berita Dukacita**
- Bagian sendiri di beranda (`#dukacita` di `situs/index.html`), di atas Kebaktian. Satu `div.rubrik` per berita, terbaru paling atas. `data-sampai` adalah hari terakhir tampil, tiga hari sesudah penguburan. Kalau tidak ada berita, bagiannya hilang sendiri.
- Kalau jadwal berubah: ganti di beranda beserta jam "Diperbarui", dan di halaman warta pekan itu kalau juga dimuat, lalu cetak ulang PDF.
- Hanya disembunyikan, belum terhapus: berita lama masih ada di kode sampai dihapus, dan di riwayat GitHub. Keluarga harus setuju sebelum di-commit.
- Sumber: Sorotan RIP di Instagram jemaat untuk nama, rayon, dan tanggal; sekretariat untuk jadwal penguburan. Tidak dimuat: tanggal lahir, foto tanpa izin, nomor HP, alamat rumah duka.

**Foto lama gereja dan dokumen GMIT** (dicari di PC Windows, 2 Januari 2027)
- Lima dokumen GMIT sudah diunggah ke Google Drive: MULTIMEDIA TALITAKUMI 2027, folder "05 Arsip Sejarah dan Dokumen GMIT".
- Foto lama gereja belum ketemu di PC Windows. Yang belum diperiksa: sebagian besar foto kamera berukuran besar, isi video, dan gambar di folder foto Google Drive.
- Berikutnya: colok hard disk WD_BLACK (belum dicolok), lalu cari di sana. Perlihatkan dulu ke Ryan sebelum diunggah. Jangan klik "Format disk" kalau Windows menawarkannya.

## Sesi Sebelumnya: 2 Januari 2027, PC Windows

**Selesai**
- Unduh Semua diuji di Chrome Windows: 4 gambar keluar (1 thumbnail 1920 × 1080, 3 story 1080 × 1920), dengan Tangan Berdoa dan lengkung emas.
- Isi gambar untuk 3 Januari 2027 sudah dicocokkan dengan booklet warta. Semuanya sama.
- Ruang Kerja Multimedia (`situs/multimedia/kerja/`) punya tombol ke Pembuat Desain dan Arsip Kebaktian, langsung ke tanggal yang dipilih.
- Arsip Kebaktian (`situs/multimedia/kerja/arsip/`): satu catatan per tanggal, berisi isian desain, foto desain sendiri, foto kebaktian, link YouTube, dan catatan tim.
- Ruang Kerja terpasang di https://kerja-talitakumi.pages.dev (Cloudflare Pages, akun multimedia), dikunci satu username dan password. Tanpa login semua alamat ditolak, dan Ryan sudah berhasil masuk.
- Ruang Kerja lama sudah diturunkan dari gmittalitakumi.org. Menayangkan situs sekarang lewat `bash alat/tayangkan.sh`.

**Belum**
- Hasil gambar belum dilihat di HP, YouTube, dan Instagram.

**Berikutnya**
- Bank template per masa gerejawi. Ryan membuat templatenya bertahap di Mac. Bentuk berkas dan cara memilihnya belum diputuskan.

## Yang Perlu Diingat

- Git membawa kode, halaman, dan template. **Isi arsip tidak ikut**, karena tersimpan di browser masing-masing komputer. Memindahkannya: Arsip Kebaktian, Unduh Cadangan, lalu Pulihkan Cadangan di komputer lain.
- Arsip halaman yang dibuka sebagai berkas lokal terpisah dari arsip di gmittalitakumi.org, walaupun di komputer yang sama.
- Berkas cadangan arsip bersifat pribadi. Jangan dimasukkan ke project ini.
- Kalau tanggal yang sama ada di dua komputer, pemulihan memakai yang terakhir diubah, sedangkan foto kebaktian digabung.

## Memperbarui Ruang Kerja di Cloudflare

1. `bash alat/ruang-kerja/siapkan.sh`, hasilnya di `hasil/ruang-kerja/`.
2. Cloudflare, Workers & Pages, kerja-talitakumi, Create deployment, Production, lalu unggah folder itu. Jangan pakai kotak "Ship something new".
3. Ganti password: Settings, Variables and secrets, `SANDI` (minimal 12 huruf), lalu unggah ulang supaya berlaku. Password tidak boleh ditulis di project atau chat.
4. Setelah mengunggah, pastikan tanpa login jawabannya 401.

## Memulai di Komputer Lain

1. `git pull` di branch `draft/mockup-sidang-februari`.
2. Minta Claude membaca berkas ini.
3. Setelah selesai: perbarui berkas ini, commit, lalu `git push` kalau diminta.
