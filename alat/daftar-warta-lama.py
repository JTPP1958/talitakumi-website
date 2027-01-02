#!/usr/bin/env python3
"""Menulis ulang daftar "Warta Terdahulu" di situs/warta/index.html dari PDF di situs/warta/arsip/.
Nama berkas: warta-TAHUN-BULAN-TANGGAL.pdf. Keterangan hari khusus ada di KHUSUS.
Jalankan: python3 alat/daftar-warta-lama.py"""
import datetime, itertools, pathlib, re
AKAR = pathlib.Path(__file__).resolve().parent.parent / "situs/warta"
BULAN = "Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember".split()
HARI = "Senin Selasa Rabu Kamis Jumat Sabtu Minggu".split()
KHUSUS = {
    "2021-05-13": "Kenaikan Tuhan Yesus", "2021-12-25": "Natal", "2021-12-31": "Akhir Tahun",
    "2022-01-01": "Tahun Baru", "2022-04-15-jumat-agung": "Jumat Agung",
    "2022-04-15-perjamuan-kudus": "Perjamuan Kudus", "2022-12-24": "Malam Natal",
    "2022-12-25": "Natal", "2022-12-31": "Akhir Tahun", "2023-01-01": "Tahun Baru",
    "2026-04-03": "Jumat Agung", "2026-04-05": "Paskah, 5 dan 6 April",
    "2026-05-14": "Kenaikan Tuhan Yesus", "2026-07-17": "Perjamuan Kudus",
    "2026-12-24": "Malam Natal", "2026-12-29": "Perjamuan Kudus",
    "2026-12-31": "Akhir Tahun dan Tahun Baru 2027",
}
berkas = []
for p in (AKAR / "arsip").glob("warta-*.pdf"):
    kunci = p.stem[6:]
    m = re.fullmatch(r"(\d{4})-(\d\d)-(\d\d)(-[a-z-]+)?", kunci)
    if not m:
        raise SystemExit(f"Nama berkas tidak dikenal: {p.name}")
    berkas.append((datetime.date(*map(int, m.groups()[:3])), kunci, p))
berkas.sort(reverse=True, key=lambda b: b[:2])
html = []
for i, (tahun, isi) in enumerate(itertools.groupby(berkas, key=lambda b: b[0].year)):
    isi = list(isi)
    html.append(f'<details{" open" if i == 0 else ""}><summary><h3>{tahun}</h3><span class="kecil">{len(isi)} warta</span></summary><div>')
    for bulan, baris in itertools.groupby(isi, key=lambda b: b[0].month):
        html.append(f'<div class="baris"><span class="kiri">{BULAN[bulan - 1]}</span><ul class="unduhan">')
        for t, kunci, p in baris:
            ket = f' <span>{KHUSUS[kunci]}</span>' if kunci in KHUSUS else ""
            kb = max(1, round(p.stat().st_size / 1024))
            ukuran = f"{kb} KB" if kb < 1000 else f"{kb / 1024:.1f} MB".replace(".", ",")
            html.append(f'<li><a href="arsip/{p.name}" download>{HARI[t.weekday()]}, {t.day} {BULAN[t.month - 1]}{ket}</a><small>PDF, {ukuran}</small></li>')
        html.append("</ul></div>")
    html.append("</div></details>")
h = AKAR / "index.html"
s = h.read_text()
baru, n = re.subn(r"(<!-- arsip: mulai[^>]*-->\n).*?(<!-- arsip: selesai -->)", lambda m: m[1] + "\n".join(html) + "\n" + m[2], s, flags=re.S)
if n != 1:
    raise SystemExit("Penanda arsip tidak ditemukan di index.html")
h.write_text(baru)
print(len(berkas), "warta ditulis ke", h)
