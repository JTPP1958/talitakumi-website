#!/bin/bash
# Mencetak halaman warta atau liturgi menjadi PDF A5 di folder yang sama (Mac, perlu Google Chrome).
# Contoh: bash alat/cetak-pdf.sh situs/liturgi/2027-01-03 liturgi-2027-01-03.pdf
set -e
cd "$(dirname "$0")/.."
AKAR="$PWD"
mkdir -p "$AKAR/hasil/chrome-cetak/$2"
cd "$1"
# Bagian yang dilipat di layar dibuka semua di PDF
sed -e 's/<details><summary>/<div class="lipat">/g' -e 's#</summary>##g' -e 's#</details>#</div>#g' index.html > .cetak.html
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --user-data-dir="$AKAR/hasil/chrome-cetak/$2" --allow-file-access-from-files --no-pdf-header-footer --print-to-pdf="$PWD/$2" "file://$PWD/.cetak.html" 2>/dev/null
rm .cetak.html
echo "Jadi: $1/$2"
