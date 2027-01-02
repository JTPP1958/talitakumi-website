"""Membuat tiga story (1080 x 1920) untuk memperkenalkan website jemaat.
Pakai: python3 alat/story-website/buat.py   (Mac, perlu Google Chrome)
Hasil: hasil/story-website/. Layar HP di story 2 adalah beranda yang sebenarnya,
jadi jalankan lagi sesudah beranda berubah supaya tanggalnya ikut baru."""
import re, subprocess, tempfile, pathlib
AKAR = pathlib.Path(__file__).resolve().parents[2]
SITUS, HASIL = AKAR/'situs', AKAR/'hasil'/'story-website'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
U = SITUS.as_uri()
# Tangan dibuat dengan AI (vidIQ, GPT Image 2.6), bukan foto orang sungguhan. Layarnya ditimpa beranda asli.
TANGAN = (pathlib.Path(__file__).resolve().parent/'tangan.png').as_uri()
rumah = re.search(r'<figure class="rumah">(<svg.*?</svg>)', (SITUS/'artikel/sejarah-jemaat/index.html').read_text(), re.S).group(1)

# Skala huruf 34, 55, 89 (rasio emas), jarak kelipatan 8, sama seperti story di Pembuat Desain
GAYA = f"""
@font-face{{font-family:P;font-weight:400;src:url({U}/fonts/PlusJakartaSans-Regular.ttf)}}
@font-face{{font-family:P;font-weight:600;src:url({U}/fonts/PlusJakartaSans-SemiBold.ttf)}}
@font-face{{font-family:P;font-weight:800;src:url({U}/fonts/PlusJakartaSans-ExtraBold.ttf)}}
*{{box-sizing:border-box;margin:0}}
body{{width:1080px;height:1920px;position:relative;overflow:hidden;background:#FFF8F0;color:#35241F;font:400 34px/1.5 P}}
.kepala{{position:absolute;left:0;right:0;top:256px;height:80px;display:flex;align-items:center;justify-content:center;gap:16px;font-weight:600}}
.kepala img{{height:80px}}
.isi{{position:absolute;left:80px;right:80px;top:400px;text-align:center}}
h1{{font-size:89px;line-height:1.12;font-weight:800;letter-spacing:-.025em}}
.isi p{{margin-top:32px}}
.alamat{{font-size:55px;line-height:1.2;font-weight:800;letter-spacing:-.02em;color:#9C4029}}
.busur{{position:absolute;left:128px;width:824px;bottom:-4px;border-radius:412px 412px 0 0;background:#9C4029;padding:42px 42px 0}}
.busur>div{{height:100%;border-radius:370px 370px 0 0;background:#D98A6C;padding:26px 26px 0}}
.busur>div>div{{height:100%;border-radius:344px 344px 0 0;background:#F3CDB8;padding:16px 16px 0}}
.busur>div>div>div{{height:100%;border-radius:328px 328px 0 0;overflow:hidden;position:relative}}
.gelap{{background:#241612;color:#F6E3D3}}
.gelap .kepala img{{filter:invert(1) sepia(.3)}}
.rumah{{position:absolute;left:-16px;bottom:128px;width:1104px}}
.rumah svg{{display:block;width:100%}}
.hp{{position:absolute;left:145px;top:857px;width:1080px;height:1920px;transform:scale(.72);transform-origin:0 0}}
.hp img{{position:absolute;left:0;top:0;width:1080px}}
/* Letak layar di gambar tangan.png, dilebihkan 3 px supaya hijaunya tertutup */
.hp div{{position:absolute;left:270px;top:81px;width:559px;height:1171px;border-radius:58px;overflow:hidden;background:#FFF8F0}}
.hp iframe{{width:390px;height:852px;border:0;transform:scale({559/390});transform-origin:0 0}}
"""
def busur(atas, isi, latar): return f'<div class="busur" style="top:{atas}px"><div><div><div style="background:{latar}">{isi}</div></div></div></div>'
KEPALA = f'<div class="kepala"><img src="{U}/logo.png">GMIT Talitakumi Pasir Panjang</div>'
STORY = {
 'story-1-rumah-pertama': ('gelap', f"""<div class="isi"><h1>Rumah Pertama Kita<br>Hanya Enam Kali<br>Empat Meter</h1>
   <p>Pasir Panjang, 1954.<br>Dindingnya kajang, atapnya daun lontar.</p></div><div class="rumah">{rumah}</div>"""),
 'story-2-di-genggaman': ('', f"""<div class="isi"><h1>Sekarang Rumah Kita<br>Muat di Genggaman</h1><p>Website Jemaat Talitakumi Pasir Panjang</p></div>
   {busur(736, '', '#FBE3D3')}<div class="hp"><img src="{TANGAN}"><div><iframe src="{U}/index.html"></iframe></div></div>"""),
 # Antara alamat dan lengkung ada ruang kosong untuk stiker tautan Instagram
 'story-3-mari-masuk': ('', f"""<div class="isi"><h1>Pintunya Terbuka,<br>Mari Masuk</h1>
   <p>Ada liturgi, warta, jadwal kebaktian,<br>kalender gerejawi, dan cerita jemaat kita.</p><p class="alamat">gmittalitakumi.org</p></div>
   {busur(1120, f'<img src="{U}/foto/gedung.webp" style="position:absolute;height:110%;top:0;left:50%;transform:translateX(-50%)">', '#241612')}"""),
}
HASIL.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory() as t:
    for nama, (kelas, isi) in STORY.items():
        h = pathlib.Path(t)/f'{nama}.html'
        h.write_text(f'<!DOCTYPE html><meta charset="utf-8"><style>{GAYA}</style><body class="{kelas}">{KEPALA}{isi}')
        subprocess.run([CHROME, '--headless', '--disable-gpu', '--hide-scrollbars', '--force-prefers-reduced-motion', '--allow-file-access-from-files', f'--user-data-dir={t}/chrome',
            '--virtual-time-budget=9000', '--window-size=1080,1920', f'--screenshot={HASIL/nama}.png', h.as_uri()], check=True, capture_output=True)
        print(HASIL/f'{nama}.png')
