#!/bin/bash
# Menayangkan folder situs/ ke gmittalitakumi.org TANPA Ruang Kerja.
# Ruang Kerja hanya ada di kerja-talitakumi.pages.dev, di balik login (lihat alat/ruang-kerja).
# Periksa saja: bash alat/tayangkan.sh
# Tayangkan:    bash alat/tayangkan.sh ya
# Yang dikirim adalah isi commit terakhir, bukan perubahan yang belum di-commit.
set -e
cd "$(dirname "$0")/.."
git fetch -q origin
export GIT_INDEX_FILE="$(git rev-parse --git-dir)/index-tayang"
trap 'rm -f "$GIT_INDEX_FILE"' EXIT
rm -f "$GIT_INDEX_FILE"
git read-tree HEAD:situs
git rm -r -q --cached --ignore-unmatch multimedia/kerja
T=$(git write-tree)
git cat-file -e "$T:CNAME" || { echo "Batal: CNAME tidak ada."; exit 1; }
if git cat-file -e "$T:multimedia/kerja" 2>/dev/null; then echo "Batal: Ruang Kerja masih ikut."; exit 1; fi
if git grep -q 'href="[^"]*kerja/' "$T"; then echo "Batal: masih ada tautan ke Ruang Kerja."; exit 1; fi
echo "Perubahan pada situs tayang:"; git diff --stat origin/gh-pages "$T"
if [ "$1" != "ya" ]; then echo "Baru diperiksa, belum ditayangkan."; exit 0; fi
git push origin "$(git commit-tree "$T" -p origin/gh-pages -m 'Tayangkan pembaruan')":gh-pages
