# Deploy ke VM Ubuntu (Proxmox)

Situs ini adalah **SPA statis** (Vite + React). `npm run build` menghasilkan folder `dist/`
berisi HTML/CSS/JS. Server **tidak** butuh Node, PHP, atau database — hanya nginx yang
menyajikan `dist/`.

Build boleh dilakukan di laptop lalu di-upload (cara yang dipakai skrip di sini), atau di
dalam VM. Yang penting hasilnya sama: isi `dist/` ada di `/var/www/baraka-web-compro`.

## 1. Siapkan VM Ubuntu

Sesuaikan IP VM (bridged/NAT di Proxmox) dan pastikan bisa di-SSH:

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx rsync ufw
```

Firewall (port 80/443 untuk situs, 22 untuk SSH):

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

Siapkan folder web milik user deploy:

```bash
sudo mkdir -p /var/www/baraka-web-compro
sudo chown -R "$USER":"$USER" /var/www/baraka-web-compro
```

## 2. Pasang config nginx

Dari mesin lokal (sesuaikan `ubuntu@IP_VM`):

```bash
scp deploy/nginx/baraka-web-compro.conf ubuntu@IP_VM:/tmp/
ssh ubuntu@IP_VM
sudo mv /tmp/baraka-web-compro.conf /etc/nginx/sites-available/baraka-web-compro
sudo ln -sf /etc/nginx/sites-available/baraka-web-compro /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

Config itu sudah menangani hal yang paling sering bikin SPA "tidak jalan" di produksi:

- `try_files $uri $uri/ /index.html` → `/our-projects`, `/our-teams`, `/app` tidak 404 saat di-refresh.
- `/assets/*` (nama file ber-hash dari Vite) di-cache 1 tahun, `index.html` tidak di-cache.
- gzip + header keamanan dasar, file tersembunyi (`.env`, `.git`) diblokir.

Kalau nanti ada domain, ganti `server_name _;` menjadi `server_name baraka.co.id;`.

## 3. Deploy

Windows (PowerShell, dari root project):

```powershell
.\deploy\deploy.ps1 -Target ubuntu@IP_VM
```

Git Bash / WSL / Linux / macOS:

```bash
DEPLOY_HOST=ubuntu@IP_VM ./deploy/deploy.sh
```

Keduanya: `npm ci` → `npm run build` → upload isi `dist/` ke `/var/www/baraka-web-compro`
(isi lama diganti) → `nginx -t` → `systemctl reload nginx`.

Gunakan SSH key (`ssh-copy-id ubuntu@IP_VM`) agar tidak mengetik password tiap deploy.

Optional variabel: `DEPLOY_PATH` (default `/var/www/baraka-web-compro`).

## 4. Environment variable

Yang dibaca aplikasi: `VITE_API_BASE_URL` (lihat `.env.example`). Variabel `VITE_*`
**dibekukan ke bundle saat build**, jadi set di mesin yang membangun:

```bash
cp .env.example .env.production   # isi VITE_API_BASE_URL bila backend sudah ada
npm run build
```

Saat ini `src/lib/axios.ts` belum dipakai halaman mana pun, jadi situs jalan penuh
tanpa nilai API. Kalau API backend ada di VM yang sama, isi mis.
`VITE_API_BASE_URL=https://api.baraka.co.id` dan pastikan CORS di backend mengizinkan domain frontend.

## 5. Verifikasi

```bash
curl -I http://IP_VM/                 # 200, Content-Type: text/html
curl -I http://IP_VM/our-projects     # 200 (harus index.html, bukan 404)
curl -I http://IP_VM/assets/          # aset dari dist/assets
```

Cek di browser: halaman home tampil lengkap (font, gambar, style), lalu refresh di
`/our-projects` — harus tetap tampil, tidak 404.

## 6. HTTPS (bila sudah punya domain)

Arahkan DNS A record domain ke IP VM, lalu:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d baraka.co.id -d www.baraka.co.id
```

Certbot mengubah config nginx (menambah `listen 443`, redirect 80→443) dan memperbarui
sertifikat otomatis lewat systemd timer.

## 7. Update rilis berikutnya

Ubah kode → jalankan `deploy.ps1` / `deploy.sh` lagi. Tidak ada service Node yang perlu
di-restart; `reload nginx` sudah cukup.

## Alternatif: build di dalam VM

Kalau lebih suka build di server (mis. untuk cron/CI):

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs git
git clone <repo-url> ~/baraka-web-compro && cd ~/baraka-web-compro
npm ci && npm run build
sudo rsync -a --delete --chmod=D755,F644 dist/ /var/www/baraka-web-compro/
sudo systemctl reload nginx
```

Butuh Node 20.19+ / 22.12+ (syarat Vite 6); Node 18 tidak didukung.
