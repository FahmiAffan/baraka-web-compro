#!/usr/bin/env bash
# Deploy Baraka Web Company Profile ke VM Ubuntu (nginx, situs statis).
# Dijalankan dari mesin lokal (Git Bash / WSL / Linux / macOS):
#
#   DEPLOY_HOST=ubuntu@192.168.1.50 ./deploy/deploy.sh
#
# Variabel:
#   DEPLOY_HOST  tujuan SSH (wajib), mis. ubuntu@192.168.1.50
#   DEPLOY_PATH  folder web di server (default /var/www/baraka-web-compro)
#   NGINX_SITE   nama site nginx (default baraka-web-compro)

set -euo pipefail

DEPLOY_HOST="${DEPLOY_HOST:?set DEPLOY_HOST, e.g. ubuntu@192.168.1.50}"
DEPLOY_PATH="${DEPLOY_PATH:-/var/www/baraka-web-compro}"
NGINX_SITE="${NGINX_SITE:-baraka-web-compro}"

cd "$(dirname "$0")/.."

echo "==> Build"
npm ci
npm run build

if [ ! -f dist/index.html ]; then
  echo "dist/index.html tidak ada: build gagal" >&2
  exit 1
fi

echo "==> Sinkron ke $DEPLOY_HOST:$DEPLOY_PATH"
ssh "$DEPLOY_HOST" "sudo mkdir -p '$DEPLOY_PATH'"
# --delete membuang aset build lama; index.html diganti setiap deploy.
rsync -az --delete --chmod=D755,F644 dist/ "$DEPLOY_HOST:$DEPLOY_PATH/"

echo "==> Reload nginx"
ssh "$DEPLOY_HOST" "sudo nginx -t && sudo systemctl reload nginx"

echo "==> Selesai. Cek: https://\$DOMAIN/ dan /our-projects"
