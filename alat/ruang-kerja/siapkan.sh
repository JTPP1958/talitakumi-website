#!/bin/bash
# Menyiapkan folder Ruang Kerja untuk diunggah ke Cloudflare Pages.
# Jalankan dari mana saja, di Mac atau Git Bash Windows: bash alat/ruang-kerja/siapkan.sh
# Hasilnya di hasil/ruang-kerja (tidak ikut ke GitHub).
set -e
cd "$(dirname "$0")/../.."
T=hasil/ruang-kerja
rm -rf "$T"
mkdir -p "$T/fonts" "$T/multimedia"
cp situs/fonts/PlusJakartaSans-{Regular,SemiBold,ExtraBold}.ttf "$T/fonts/"
cp -R situs/multimedia/kerja "$T/multimedia/"
cp alat/ruang-kerja/_worker.js "$T/"
find "$T" -name .DS_Store -delete
echo "Siap: $T ($(find "$T" -type f | wc -l | tr -d ' ') berkas)"
