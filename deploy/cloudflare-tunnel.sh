#!/usr/bin/env bash
# Cloudflare Tunnel untuk Baraka Web Company Profile.
#
# Dijalankan DI VM (tanpa sudo; cloudflared dipasang sebagai binary di ~/.local/bin):
#
#   ~/baraka-web-compro/deploy/cloudflare-tunnel.sh              # quick tunnel (uji, tanpa akun)
#   ~/baraka-web-compro/deploy/cloudflare-tunnel.sh --named baraka.domain.com   # butuh domain di Cloudflare
#
# QUICK TUNNEL: URL acak *.trycloudflare.com, berganti setiap restart. Untuk uji coba saja.
# NAMED TUNNEL: URL tetap, butuh domain diaktifkan di Cloudflare dan `cloudflared tunnel login`
#   sekali secara interaktif (membuka browser).
#
# Perintah lain:
#   --stop     hentikan tunnel quick yang berjalan
#   --status   tampilkan status & URL

set -euo pipefail

SERVICE_URL="${SERVICE_URL:-http://localhost:80}"
BIN_DIR="$HOME/.local/bin"
BIN="$BIN_DIR/cloudflared"
LOG="$HOME/cloudflared-quick.log"
PIDFILE="$HOME/cloudflared-quick.pid"
URLFILE="$HOME/cloudflared-quick.url"

info() { printf '%s\n' "$*"; }
fail() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

install_cloudflared() {
  if [ -x "$BIN" ]; then
    info "cloudflared sudah ada: $("$BIN" --version 2>/dev/null | head -1)"
    return
  fi

  command -v curl >/dev/null || fail "curl tidak ada di VM"

  mkdir -p "$BIN_DIR"
  local arch tmp
  case "$(uname -m)" in
    x86_64|amd64) arch=amd64 ;;
    aarch64|arm64) arch=arm64 ;;
    *) fail "arsitektur $(uname -m) tidak didukung" ;;
  esac

  tmp=$(mktemp)
  info "Mengunduh cloudflared linux-$arch ..."
  curl -fsSL --max-time 180 \
    "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-$arch" -o "$tmp" \
    || fail "unduhan cloudflared gagal (cek koneksi internet VM)"
  chmod +x "$tmp"
  mv "$tmp" "$BIN"
  info "Terpasang: $("$BIN" --version | head -1)"
}

preflight() {
  curl -fsS -o /dev/null --max-time 8 "$SERVICE_URL" \
    || fail "nginx tidak menjawab di $SERVICE_URL — nyalakan dulu: sudo systemctl start nginx"
}

quick_stop() {
  if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
    kill "$(cat "$PIDFILE")" 2>/dev/null || true
    info "Tunnel dihentikan (pid $(cat "$PIDFILE"))."
  else
    info "Tidak ada tunnel quick yang berjalan."
  fi
  rm -f "$PIDFILE"
}

quick_start() {
  install_cloudflared
  preflight

  if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
    info "Tunnel sudah berjalan (pid $(cat "$PIDFILE")):"
    cat "$URLFILE" 2>/dev/null || true
    return
  fi

  : > "$LOG"
  rm -f "$URLFILE"
  setsid nohup "$BIN" tunnel --url "$SERVICE_URL" --no-autoupdate >>"$LOG" 2>&1 &
  echo $! > "$PIDFILE"
  info "Menunggu URL tunnel ..."

  for _ in $(seq 1 40); do
    sleep 2
    local url
    url=$(grep -Eo 'https://[a-z0-9-]+\.trycloudflare\.com' "$LOG" | head -1 || true)
    if [ -n "$url" ]; then
      printf '%s\n' "$url" > "$URLFILE"
      info ""
      info "  URL publik : $url"
      info "  CMS        : $url/admin/"
      info "  Log        : $LOG"
      info "  Hentikan   : $0 --stop"
      info ""
      return
    fi
    if ! kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
      tail -20 "$LOG" >&2 || true
      fail "cloudflared berhenti; lihat log di atas"
    fi
  done

  tail -20 "$LOG" >&2 || true
  fail "URL tunnel tidak muncul dalam 80 detik"
}

named_setup() {
  local hostname="${1:-}"
  [ -n "$hostname" ] || fail "pemakaian: $0 --named baraka.domain.com"
  install_cloudflared
  preflight

  local conf_dir="$HOME/.cloudflared"
  local conf="$conf_dir/config.yml"
  if [ ! -f "$conf_dir/cert.pem" ]; then
    info ""
    info "Belum login ke Cloudflare. Jalankan perintah ini, buka URL-nya di browser,"
    info "pilih domain Anda, lalu ulangi skrip ini:"
    info ""
    info "  $BIN tunnel login"
    info ""
    exit 1
  fi

  if ! "$BIN" tunnel list 2>/dev/null | grep -qw baraka; then
    "$BIN" tunnel create baraka || fail "gagal membuat tunnel 'baraka'"
  fi
  local uuid
  uuid=$("$BIN" tunnel list 2>/dev/null | awk '$2=="baraka" {print $1; exit}')
  [ -n "$uuid" ] || fail "UUID tunnel 'baraka' tidak ditemukan"

  "$BIN" tunnel route dns baraka "$hostname"

  mkdir -p "$conf_dir"
  cat > "$conf" <<EOF
tunnel: $uuid
credentials-file: $conf_dir/$uuid.json

ingress:
  - hostname: $hostname
    service: $SERVICE_URL
  - service: http_status:404
EOF

  info ""
  info "Config ditulis ke $conf"
  info "Jalankan sebagai service user (auto-start setelah login):"
  info ""
  info "  systemctl --user enable --now cloudflared"
  info ""
  info "Agar tetap jalan tanpa login, minta admin menyalakan linger:"
  info "  sudo loginctl enable-linger $USER"
  info ""

  mkdir -p "$HOME/.config/systemd/user"
  cat > "$HOME/.config/systemd/user/cloudflared.service" <<EOF
[Unit]
Description=Cloudflare Tunnel (baraka)
After=network-online.target

[Service]
ExecStart=$BIN --no-autoupdate tunnel run baraka
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target
EOF
  info "Unit systemd user ditulis. Tanpa linger, jalankan manual:"
  info "  nohup $BIN --no-autoupdate tunnel run baraka >> $HOME/cloudflared-named.log 2>&1 &"
  info ""
  info "Akses: https://$hostname"
}

case "${1:-}" in
  --stop) quick_stop ;;
  --status)
    if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
      info "Berjalan (pid $(cat "$PIDFILE"))"
      cat "$URLFILE" 2>/dev/null || true
    else
      info "Tidak berjalan"
    fi
    ;;
  --named) named_setup "${2:-}" ;;
  "") quick_start ;;
  *) fail "opsi tidak dikenal: $1 (pakai --named HOSTNAME, --stop, --status)" ;;
esac
