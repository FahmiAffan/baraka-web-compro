#!/usr/bin/env bash
# Deploy Baraka Web Company Profile ke VM Ubuntu (nginx, situs statis).
# Dijalankan dari mesin lokal (Git Bash / WSL / Linux / macOS):
#
#   DEPLOY_HOST=admin-mvm@192.168.17.183 ./deploy/deploy.sh
#
# Variabel:
#   DEPLOY_HOST  tujuan SSH (wajib), mis. admin-mvm@192.168.17.183
#   DEPLOY_PATH  folder web di server (default /var/www/baraka-web-compro)
#   RELOAD=1     ikut jalankan nginx -t && systemctl reload (butuh sudo);
#                hanya perlu bila config nginx di server berubah.

set -euo pipefail

DEPLOY_HOST="${DEPLOY_HOST:?set DEPLOY_HOST, e.g. admin-mvm@192.168.17.183}"
DEPLOY_PATH="${DEPLOY_PATH:-/var/www/baraka-web-compro}"
RELOAD="${RELOAD:-0}"

cd "$(dirname "$0")/.."

echo "==> Build"
npm ci
npm run build

if [ ! -f dist/index.html ]; then
  echo "dist/index.html tidak ada: build gagal" >&2
  exit 1
fi

echo "==> Upload ke $DEPLOY_HOST"
ssh "$DEPLOY_HOST" "rm -rf /tmp/baraka-dist && mkdir -p /tmp/baraka-dist"
rsync -az --delete --chmod=D755,F644 dist/ "$DEPLOY_HOST:/tmp/baraka-dist/"
scp deploy/remote-activate.sh "$DEPLOY_HOST:/tmp/baraka-remote-activate.sh"

# Staging + swap: situs lama baru diganti setelah isi build terbukti lengkap,
# dan deploy berhenti lebih awal bila disk server hampir penuh.
echo "==> Aktifkan di $DEPLOY_PATH"
ssh "$DEPLOY_HOST" "WEB_ROOT='$DEPLOY_PATH' bash /tmp/baraka-remote-activate.sh --from /tmp/baraka-dist; rc=\$?; rm -rf /tmp/baraka-dist /tmp/baraka-remote-activate.sh; exit \$rc"

if [ "$RELOAD" = "1" ]; then
  echo "==> Reload nginx"
  ssh "$DEPLOY_HOST" "sudo nginx -t && sudo systemctl reload nginx"
fi

echo "==> Selesai. Cek http://HOST/ dan /our-projects di browser."
