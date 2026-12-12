#!/usr/bin/env bash
# Build & publish di dalam VM (dipakai setelah konten diedit lewat CMS / git pull).
#
#   ssh admin-mvm@192.168.17.183
#   ~/baraka-web-compro/deploy/publish.sh
#
# Tidak butuh sudo: folder web dimiliki user ini dan nginx membaca file langsung
# dari disk, jadi tidak perlu reload selama config nginx tidak berubah.

set -euo pipefail

REPO_DIR="${REPO_DIR:-$HOME/baraka-web-compro}"
WEB_ROOT="${WEB_ROOT:-/var/www/baraka-web-compro}"

cd "$REPO_DIR"

echo "==> Ambil perubahan (konten CMS ada di git)"
git pull --ff-only

echo "==> Install dependency bila lockfile berubah"
npm ci

echo "==> Build"
npm run build

if [ ! -f dist/index.html ]; then
  echo "dist/index.html tidak ada: build gagal" >&2
  exit 1
fi

echo "==> Publish ke $WEB_ROOT"
WEB_ROOT="$WEB_ROOT" bash deploy/remote-activate.sh --from dist

echo "==> Selesai. Cek /our-projects di browser."
