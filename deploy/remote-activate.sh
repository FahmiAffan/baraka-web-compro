#!/usr/bin/env bash
# Pasang hasil build ke web root nginx secara aman:
#   - berhenti bila disk hampir penuh, SEBELUM menyentuh situs lama,
#   - menyalin dulu ke folder staging .staging (yang juga sudah diblokir nginx),
#   - isi situs lama baru diganti setelah staging terbukti berisi index.html.
#
# Web root dimiliki user deploy, tapi folder induknya (/var/www) milik root, jadi
# staging dibuat DI DALAM web root, bukan di sebelahnya.
#
# Pemakaian:
#   WEB_ROOT=/var/www/baraka-web-compro remote-activate.sh --archive /tmp/dist.tar.gz
#   WEB_ROOT=/var/www/baraka-web-compro remote-activate.sh --from dist
set -euo pipefail

WEB_ROOT="${WEB_ROOT:-/var/www/baraka-web-compro}"
MIN_MB="${MIN_MB:-50}"

MODE="${1:---from}"
SOURCE="${2:-}"

if [ ! -d "$WEB_ROOT" ]; then
  echo "Web root tidak ada: $WEB_ROOT" >&2
  exit 2
fi

avail=$(df -Pm "$WEB_ROOT" | awk 'NR==2 {print $4}')
if [ -z "$avail" ] || [ "$avail" -lt "$MIN_MB" ]; then
  echo "DISK_LOW: hanya ${avail:-?} MB tersisa, minimal ${MIN_MB} MB. Situs lama tidak diubah." >&2
  echo "Bersihkan log dulu, mis: sudo journalctl --vacuum-size=200M" >&2
  exit 3
fi

STAGE="$WEB_ROOT/.staging"
rm -rf "$STAGE"
mkdir -p "$STAGE"

case "$MODE" in
  --archive)
    [ -n "$SOURCE" ] || { echo "butuh path arsip" >&2; exit 2; }
    tar -xzf "$SOURCE" -C "$STAGE"
    ;;
  --from)
    [ -n "$SOURCE" ] || { echo "butuh path folder sumber" >&2; exit 2; }
    rsync -a --delete --chmod=D755,F644 "$SOURCE"/ "$STAGE"/
    ;;
  *)
    echo "mode tidak dikenal: $MODE (pakai --archive FILE atau --from DIR)" >&2
    exit 2
    ;;
esac

if [ ! -s "$STAGE/index.html" ]; then
  echo "index.html kosong/hilang di staging: situs lama tidak diubah." >&2
  rm -rf "$STAGE"
  exit 4
fi

# Ganti isi web root dengan hasil staging (semuanya di filesystem yang sama).
find "$WEB_ROOT" -mindepth 1 -maxdepth 1 ! -name .staging -exec rm -rf {} +
find "$STAGE" -mindepth 1 -maxdepth 1 -exec mv -t "$WEB_ROOT" {} +
rmdir "$STAGE"

echo "Aktif: $(du -sh "$WEB_ROOT" | cut -f1) di $WEB_ROOT (sisa disk ${avail} MB)"
