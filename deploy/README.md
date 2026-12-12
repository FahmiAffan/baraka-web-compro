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

Firewall (port 8080 untuk situs ini, 22 untuk SSH). Port 80/443 **tidak** dibuka di sini
karena sudah dipakai Apache httpd:

```bash
sudo ufw allow OpenSSH
sudo ufw allow 8080/tcp
sudo ufw enable
```

Siapkan folder web milik user deploy:

```bash
sudo mkdir -p /var/www/baraka-web-compro
sudo chown -R "$USER":"$USER" /var/www/baraka-web-compro
```

## 2. Pasang config nginx

Dari mesin lokal (sesuaikan `admin-mvm@192.168.17.183`):

```bash
scp deploy/nginx/baraka-web-compro.conf admin-mvm@192.168.17.183:/tmp/
ssh admin-mvm@192.168.17.183
sudo mv /tmp/baraka-web-compro.conf /etc/nginx/sites-available/baraka-web-compro
sudo ln -sf /etc/nginx/sites-available/baraka-web-compro /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

### Port: default 80, alternatif 8080

Di VM (`192.168.17.183`) config ini sudah terpasang di **port 80** dan situs diakses di
`http://192.168.17.183` (Apache tidak terpasang di VM ini; `systemctl is-active apache2` → inactive).

Kalau port 80 ternyata dipakai service lain (mis. Apache httpd):

- Ubah dua baris `listen 80; listen [::]:80;` menjadi `listen 8080; listen [::]:8080;`.
- Hapus site nginx yang masih `listen 80` bila bentrok: `sudo rm -f /etc/nginx/sites-enabled/default`.
- `sudo nginx -t && sudo systemctl reload nginx`, lalu `sudo ufw allow 8080/tcp`.
- Situs pindah ke `http://IP_VM:8080`; cek bentrok dengan `sudo ss -ltnp | grep ':8080 '`.

Config itu sudah menangani hal yang paling sering bikin SPA "tidak jalan" di produksi:

- `try_files $uri $uri/ /index.html` → `/our-projects`, `/our-teams`, `/app` tidak 404 saat di-refresh.
- `/assets/*` (nama file ber-hash dari Vite) di-cache 1 tahun, `index.html` tidak di-cache.
- gzip + header keamanan dasar, file tersembunyi (`.env`, `.git`) diblokir.

Kalau nanti ada domain, ganti `server_name _;` menjadi `server_name baraka.co.id;`.
Untuk memakai port 80 lewat Apache, lihat bagian 6 (reverse proxy).

## 3. Deploy

Windows (PowerShell, dari root project):

```powershell
.\deploy\deploy.ps1 -Target admin-mvm@192.168.17.183
```

Git Bash / WSL / Linux / macOS:

```bash
DEPLOY_HOST=admin-mvm@192.168.17.183 ./deploy/deploy.sh
```

Keduanya: `npm ci` → `npm run build` → upload isi `dist/` ke `/var/www/baraka-web-compro`
(isi lama diganti). Tidak memakai sudo karena folder web dimiliki user deploy; nginx
langsung menyajikan file baru. Tambahkan `-Reload` (PowerShell) atau `RELOAD=1` (bash)
hanya bila config nginx di server ikut berubah — itu yang butuh sudo.

Gunakan SSH key (`ssh-copy-id admin-mvm@192.168.17.183`) agar tidak mengetik password tiap deploy.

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
curl -I http://192.168.17.183/                 # 200, Content-Type: text/html
curl -I http://192.168.17.183/our-projects     # 200 (harus index.html, bukan 404)
curl -I http://192.168.17.183/assets/          # aset dari dist/assets
```

Cek di browser: halaman home tampil lengkap (font, gambar, style), lalu refresh di
`/our-projects` — harus tetap tampil, tidak 404.

## 6. Domain / HTTPS

Kalau nginx megang port 80 (kondisi VM ini), cukup:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d baraka.co.id -d www.baraka.co.id
```

Certbot menambah `listen 443 ssl`, redirect 80→443, dan memperbarui sertifikat otomatis.
Arahkan DNS A record domain ke IP VM lebih dulu.

Kalau port 80 dipakai Apache httpd (nginx dipindah ke 8080), pilih salah satu:

**Opsi A — Apache reverse proxy (paling rapi, situs tetap di port 80/443).**
Tambahkan virtual host Apache yang meneruskan ke nginx lokal:

```apache
<VirtualHost *:80>
    ServerName baraka.co.id
    ProxyPreserveHost On
    ProxyPass / http://127.0.0.1:8080/
    ProxyPassReverse / http://127.0.0.1:8080/
</VirtualHost>
```

```bash
sudo a2enmod proxy proxy_http
sudo a2ensite baraka.conf
sudo apache2ctl configtest && sudo systemctl reload apache2
sudo apt install -y certbot python3-certbot-apache
sudo certbot --apache -d baraka.co.id
```

TLS diurus Apache; nginx tetap di 8080 dan tidak perlu diubah.

**Opsi B — biarkan di port 8080.** Tanpa domain, situs jalan di `http://IP_VM:8080`
(http, tidak ada HTTPS). Kalau butuh HTTPS tanpa mengubah port 80, pakai
`certbot certonly --webroot` (butuh port 80 sementara) atau DNS challenge, lalu arahkan
`listen 8443 ssl;` di nginx.

**Opsi C — subdomain langsung ke 8080.** Arahkan DNS `baraka.domain.com` → IP VM, dan
gunakan reverse proxy Apache seperti Opsi A dengan `ServerName baraka.domain.com`.

## 7. Edit & publish langsung di VM (alur terverifikasi)

Kode sumber **tidak** boleh ditaruh di `/var/www/baraka-web-compro`: folder itu diisi
ulang setiap deploy. Di VM ini sumbernya ada di `~/baraka-web-compro`, hasil build di
`/var/www/baraka-web-compro`.

```bash
# 1. edit file (langsung di VM, atau lewat VS Code Remote-SSH)
cd ~/baraka-web-compro
nano src/components/home/HomeHero.tsx

# 2. lihat hasil sambil edit (opsional)
npm run dev -- --host 0.0.0.0     # buka http://192.168.17.183:5173

# 3. build + lint
npm run build                     # tsc -b && vite build
npm run lint

# 4. publish ke web root nginx (tanpa sudo: folder dimiliki admin-mvm)
rsync -a --delete --chmod=D755,F644 dist/ /var/www/baraka-web-compro/
```

Tidak perlu restart/reload apa pun: nginx membaca file baru dari disk. Reload hanya
perlu bila config di `/etc/nginx` berubah (butuh password sudo).

Simpan perubahan ke Git supaya laptop dan VM tidak berbeda:

```bash
git add -A && git commit -m "fix: ..." && git push
```

## 8. Update rilis berikutnya

Dari laptop: ubah kode → jalankan `deploy.ps1` / `deploy.sh` lagi. Dari VM:
`~/baraka-web-compro/deploy/publish.sh` (git pull → npm ci → build → rsync). Tidak ada
service Node yang perlu di-restart.

## 9. CMS (Content Manager) di `/admin/`

CMS memakai **Sveltia CMS** (`public/admin/index.html`, versi dipin ke `@sveltia/cms@5.7.4`)
dengan backend **GitHub + personal access token** (`public/admin/config.yml`), sehingga
**tidak perlu OAuth proxy maupun domain sendiri**. CMS menulis ke repo GitHub, bukan ke VM.

**Satu syarat penting:** Sveltia CMS hanya berjalan di **HTTPS atau localhost**. Situs ini
masih HTTP di IP LAN (`http://192.168.17.183`), jadi membuka `/admin/` langsung akan
menampilkan halaman pemberitahuan (bukan CMS). Buka lewat tunnel SSH:

```bash
ssh -L 8080:localhost:80 admin-mvm@192.168.17.183
# lalu di browser: http://localhost:8080/admin/
```

Langkah memakai CMS:

1. Buat GitHub token (fine-grained): Settings → Developer settings → Personal access tokens
   → **Contents: Read and write** untuk repo `FahmiAffan/baraka-web-compro`.
2. Buka `http://localhost:8080/admin/` → **Sign In with Token** → tempel token.
3. Edit **Our Projects** / **Our Teams** → **Save** (commit ke branch `main`).
4. Publish ke VM:

   ```bash
   ~/baraka-web-compro/deploy/publish.sh
   ```

   atau dari laptop: `git pull && .\deploy\deploy.ps1 -Target admin-mvm@192.168.17.183`.

Setelah domain + HTTPS terpasang (`certbot`), CMS bisa dibuka langsung di
`https://domain-anda/admin/` tanpa tunnel.

Catatan konten:

- **Our Projects** (`src/content/our_projects/*.md`) tampil di section Projects; field
  `image` boleh kosong → memakai gambar pengganti `/images/project-photo.png`.
- **Our Teams** (`src/content/our_teams/*.md`) ditulis CMS, tetapi section-nya sedang
  dinonaktifkan di `src/pages/home/HomePage.tsx` (`<HomeTeams />` dikomentari), jadi belum
  tampil di halaman. Buka komentar baris itu bila ingin menampilkannya.
- Home (hero/services/about) masih di `src/content/home.ts`, belum ada di config CMS.

## 10. Akses dari internet: Cloudflare Tunnel

VM ini hanya punya alamat privat (`192.168.17.183`), jadi dari internet tidak bisa diakses
tanpa port forwarding atau tunnel. Dipakai **Cloudflare Tunnel** (`deploy/cloudflare-tunnel.sh`),
yang membuka koneksi **keluar** dari VM — tidak perlu IP publik, tidak perlu buka port di
router, dan tetap jalan di ISP CGNAT. `cloudflared` dipasang sebagai binary di
`~/.local/bin` (tanpa sudo).

### Quick tunnel (uji, tanpa akun, tanpa domain)

```bash
ssh admin-mvm@192.168.17.183
~/baraka-web-compro/deploy/cloudflare-tunnel.sh          # unduh cloudflared + jalankan tunnel
~/baraka-web-compro/deploy/cloudflare-tunnel.sh --status # URL yang sedang aktif
~/baraka-web-compro/deploy/cloudflare-tunnel.sh --stop   # hentikan
```

URL acak `https://xxx.trycloudflare.com` ditulis ke `~/cloudflared-quick.url`, log di
`~/cloudflared-quick.log`. Tunnel berjalan dengan `setsid nohup` sehingga tetap hidup
setelah SSH ditutup, **tetapi URL berganti setiap kali dijalankan ulang** dan tidak ada SLA —
hanya untuk uji coba / demo.

Karena sudah HTTPS, CMS bisa dibuka langsung di `https://xxx.trycloudflare.com/admin/`
(tidak perlu tunnel SSH localhost lagi). Perlu diingat: siapa pun yang tahu URL itu bisa
membuka halaman login CMS.

### Named tunnel (permanen, butuh domain)

1. Pindahkan domain ke Cloudflare (NS di registrar → nameserver Cloudflare).
2. Login sekali, interaktif, buka URL yang muncul di browser:

   ```bash
   ~/.local/bin/cloudflared tunnel login
   ```

3. Buat tunnel + DNS + config (skrip menulis `~/.cloudflared/config.yml` dan unit systemd user):

   ```bash
   ~/baraka-web-compro/deploy/cloudflare-tunnel.sh --named baraka.domainanda.com
   systemctl --user enable --now cloudflared
   ```

4. Agar service user tetap jalan tanpa login, minta admin menyalakan linger:

   ```bash
   sudo loginctl enable-linger admin-mvm
   ```

Hasil: `https://baraka.domainanda.com` permanen, TLS diurus Cloudflare, nginx tetap di
port 80 lokal. Setelah itu batasi `/admin/` dengan **Cloudflare Access** (gratis sampai
50 user) supaya panel CMS tidak terbuka untuk umum.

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
