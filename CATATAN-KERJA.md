# Catatan Kerja

Dibaca di awal dan diperbarui di akhir setiap sesi, di Mac maupun PC, supaya pekerjaan bisa dilanjutkan dari komputer mana pun. Berkas ini publik: jangan tulis isi warta, nama orang sakit, nomor HP, atau catatan pribadi.

## Posisi Terakhir: 2 Januari 2027, PC Windows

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
