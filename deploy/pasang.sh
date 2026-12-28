#!/usr/bin/env bash
# Memasang atau memperbarui SiagaGenang di VPS Ubuntu yang sudah punya Nginx, PHP-FPM 8.3+, dan MariaDB/MySQL.
# Pemakaian: sudo bash deploy/pasang.sh alamat.domain.id
#
# Aman untuk VPS yang dipakai bersama: Node.js, pool PHP, database, layanan, dan situs Nginx-nya
# terpisah dari situs lain. Boleh dijalankan ulang setelah `git pull`; data yang ada tidak dihapus.

set -Eeuo pipefail
trap 'echo; echo "GAGAL di baris $LINENO. Situs lain tidak diubah. Kirim pesan di atas untuk diperiksa." >&2' ERR

DOMAIN="${1:-}"
NAMA="siagagenang"
PORT="${PORT:-3010}"
NODE_DIR="/opt/$NAMA-node"
REPO="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
BACKEND="$REPO/backend"
FRONTEND="$REPO/frontend"
PEMILIK="$(stat -c %U "$REPO")"
SITUS="/etc/nginx/sites-available/$NAMA"
CATATAN="/root/$NAMA-akun.txt"

langkah() { printf '\n== %s\n' "$*"; }
berhenti() { echo "BERHENTI: $*" >&2; exit 1; }
sebagai_pemilik() { sudo -u "$PEMILIK" -H env PATH="$NODE_DIR/bin:/usr/local/bin:/usr/bin:/bin" "$@"; }

# ---------------------------------------------------------------- Pemeriksaan
langkah "Memeriksa server"
[[ $EUID -eq 0 ]] || berhenti "jalankan dengan sudo."
[[ $DOMAIN =~ ^([a-z0-9-]+\.)+[a-z]{2,}$ ]] || berhenti "tulis alamat domainnya, contoh: sudo bash deploy/pasang.sh siagagenang.contoh.id"
[[ $PEMILIK != root ]] || berhenti "folder $REPO milik root. Jalankan: sudo chown -R \$USER $REPO"

PHP="$(php -r 'echo PHP_MAJOR_VERSION.".".PHP_MINOR_VERSION;')"
POOL="/etc/php/$PHP/fpm/pool.d/$NAMA.conf"
SOKET="/run/php/php$PHP-fpm-$NAMA.sock"
[[ -d /etc/php/$PHP/fpm/pool.d ]] || berhenti "PHP-FPM $PHP belum terpasang."

if grep -RlsE "server_name[^;]*[[:space:]]${DOMAIN}[;[:space:]]" /etc/nginx/sites-enabled/ | grep -qv "/$NAMA\$"; then
  berhenti "$DOMAIN sudah dipakai situs Nginx lain."
fi
if ss -Hltn "sport = :$PORT" | grep -q . && [[ ! -f /etc/systemd/system/$NAMA.service ]]; then
  berhenti "port $PORT sudah dipakai. Ulangi dengan: sudo PORT=3011 bash deploy/pasang.sh $DOMAIN"
fi
echo "Domain $DOMAIN, PHP $PHP, port $PORT, pemilik berkas $PEMILIK"

# ---------------------------------------------------------------- Alat
langkah "Menyiapkan Node.js dan Composer"
if [[ ! -x $NODE_DIR/bin/node ]]; then
  case "$(uname -m)" in x86_64) CPU=x64 ;; aarch64) CPU=arm64 ;; *) berhenti "jenis prosesor tidak didukung." ;; esac
  SEMENTARA="$(mktemp -d)"
  (
    cd "$SEMENTARA"
    curl -fsSLO https://nodejs.org/dist/latest-v24.x/SHASUMS256.txt
    BERKAS="$(grep -oE "node-v[0-9.]+-linux-$CPU\.tar\.xz" SHASUMS256.txt | head -1)"
    curl -fsSLO "https://nodejs.org/dist/latest-v24.x/$BERKAS"
    grep " $BERKAS\$" SHASUMS256.txt | sha256sum -c -
    mkdir -p "$NODE_DIR"
    tar -xJf "$BERKAS" -C "$NODE_DIR" --strip-components=1
  )
  rm -rf "$SEMENTARA"
fi
if ! command -v composer >/dev/null; then
  SEMENTARA="$(mktemp -d)"
  curl -fsSL https://getcomposer.org/installer -o "$SEMENTARA/pasang.php"
  SEHARUSNYA="$(curl -fsSL https://composer.github.io/installer.sig)"
  [[ $(sha384sum "$SEMENTARA/pasang.php" | cut -d' ' -f1) == "$SEHARUSNYA" ]] || berhenti "berkas Composer tidak asli."
  php "$SEMENTARA/pasang.php" --quiet --install-dir=/usr/local/bin --filename=composer
  rm -rf "$SEMENTARA"
fi
echo "Node $("$NODE_DIR/bin/node" -v), $(sebagai_pemilik composer --version --no-ansi 2>/dev/null | head -1)"

# ---------------------------------------------------------------- Database dan .env
if [[ ! -f $BACKEND/.env ]]; then
  langkah "Membuat database dan berkas .env"
  SANDI_DB="$(openssl rand -hex 16)"
  if [[ -n $(mysql -Nse "SHOW DATABASES LIKE '$NAMA'") ]]; then
    berhenti "database $NAMA sudah ada, tetapi backend/.env belum. Periksa dulu supaya datanya tidak tertimpa."
  fi
  mysql <<SQL
CREATE DATABASE $NAMA CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '$NAMA'@'localhost';
ALTER USER '$NAMA'@'localhost' IDENTIFIED BY '$SANDI_DB';
GRANT ALL PRIVILEGES ON $NAMA.* TO '$NAMA'@'localhost';
SQL
  install -o "$PEMILIK" -g www-data -m 640 /dev/null "$BACKEND/.env"
  cat >"$BACKEND/.env" <<ENV
APP_NAME=SiagaGenang
APP_ENV=production
APP_KEY=
APP_DEBUG=false
APP_URL=https://$DOMAIN

LOG_CHANNEL=daily
LOG_LEVEL=warning

DB_CONNECTION=mysql
DB_HOST=localhost
DB_DATABASE=$NAMA
DB_USERNAME=$NAMA
DB_PASSWORD=$SANDI_DB

CACHE_STORE=database
SESSION_DRIVER=database
QUEUE_CONNECTION=sync
FILESYSTEM_DISK=local
ENV
fi

# ---------------------------------------------------------------- Backend
langkah "Memasang backend"
cd "$BACKEND"
mkdir -p storage/framework/{cache/data,sessions,views} storage/logs storage/app/public bootstrap/cache
chown -R "$PEMILIK":www-data storage bootstrap/cache
chmod -R ug+rwX storage bootstrap/cache
find storage bootstrap/cache -type d -exec chmod g+s {} +

sebagai_pemilik composer install --no-dev --optimize-autoloader --no-interaction --no-progress --quiet
grep -q '^APP_KEY=base64' .env || sebagai_pemilik php artisan key:generate --force --no-ansi
sebagai_pemilik php artisan config:clear --quiet
sebagai_pemilik php artisan migrate --force --no-ansi
[[ -e public/storage ]] || sebagai_pemilik php artisan storage:link --no-ansi

# Data awal hanya diisi sekali, saat tabel akun masih kosong
if [[ $(mysql -Nse "SELECT COUNT(*) FROM $NAMA.users") -eq 0 ]]; then
  sebagai_pemilik php artisan db:seed --force --no-ansi
fi
# README repo memuat sandi demo "password", jadi di server publik semuanya diganti
if [[ ! -f $CATATAN ]]; then
  SANDI_DEMO="siaga-$(openssl rand -hex 4)"
  sebagai_pemilik env SANDI_DEMO="$SANDI_DEMO" php artisan tinker --execute \
    'App\Models\User::query()->update(["password" => Illuminate\Support\Facades\Hash::make(getenv("SANDI_DEMO"))]);'
  (umask 077 && echo "Sandi semua akun petugas SiagaGenang: $SANDI_DEMO" >"$CATATAN")
fi
sebagai_pemilik php artisan optimize --no-ansi
chmod -R ug+rwX storage bootstrap/cache

# ---------------------------------------------------------------- Frontend
langkah "Membangun frontend (beberapa menit)"
cd "$FRONTEND"
echo "NEXT_PUBLIC_API_URL=https://$DOMAIN/api" >.env.production.local
chown "$PEMILIK" .env.production.local
sebagai_pemilik nice -n 10 npm ci --no-audit --no-fund --loglevel=error
sebagai_pemilik nice -n 10 env NEXT_TELEMETRY_DISABLED=1 npm run build
mkdir -p .next/cache
chown -R "$PEMILIK":www-data .next/cache
chmod -R ug+rwX .next/cache

# ---------------------------------------------------------------- Layanan
langkah "Menyalakan layanan"
cat >"/etc/systemd/system/$NAMA.service" <<UNIT
[Unit]
Description=SiagaGenang (Next.js)
After=network.target

[Service]
User=www-data
WorkingDirectory=$FRONTEND
Environment=NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
ExecStart=$NODE_DIR/bin/node node_modules/next/dist/bin/next start -H 127.0.0.1 -p $PORT
Restart=always
RestartSec=3
MemoryMax=700M

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --quiet "$NAMA"
systemctl restart "$NAMA"

# Pool PHP sendiri, supaya batas unggah dan bebannya tidak bercampur dengan situs lain
cat >"$POOL" <<FPM
[$NAMA]
user = www-data
group = www-data
listen = $SOKET
listen.owner = www-data
listen.group = www-data
pm = ondemand
pm.max_children = 8
pm.process_idle_timeout = 30s
php_admin_value[upload_max_filesize] = 6M
php_admin_value[post_max_size] = 8M
FPM
if ! "php-fpm$PHP" -t 2>/dev/null; then
  rm -f "$POOL"
  berhenti "konfigurasi PHP-FPM ditolak dan sudah dibatalkan."
fi
systemctl reload "php$PHP-fpm"

# ---------------------------------------------------------------- Nginx
# Berkas yang sudah ada tidak ditimpa, karena Certbot menambahkan HTTPS di dalamnya
if [[ ! -f $SITUS ]]; then
  langkah "Menambahkan situs Nginx"
  cat >"$SITUS" <<NGINX
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN;

    root $BACKEND/public;
    client_max_body_size 8M;

    # Laravel: API dan foto laporan
    location ^~ /api/ {
        try_files \$uri /index.php?\$query_string;
    }
    location ^~ /storage/ {
        try_files \$uri =404;
        add_header X-Content-Type-Options nosniff;
    }
    location = /index.php {
        internal;
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME \$realpath_root/index.php;
        fastcgi_param DOCUMENT_ROOT \$realpath_root;
        fastcgi_pass unix:$SOKET;
    }

    # Next.js: semua halaman
    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
NGINX
  ln -sfn "$SITUS" "/etc/nginx/sites-enabled/$NAMA"
  if ! nginx -t; then
    rm -f "/etc/nginx/sites-enabled/$NAMA" "$SITUS"
    berhenti "konfigurasi Nginx ditolak dan sudah dibatalkan."
  fi
  systemctl reload nginx
fi

# ---------------------------------------------------------------- Uji
langkah "Menguji"
for _ in $(seq 20); do curl -fs -o /dev/null "http://127.0.0.1:$PORT/" && break; sleep 1; done
uji() { printf '%-22s %s\n' "$1" "$(curl -sLk -o /dev/null -w '%{http_code}' --resolve "$DOMAIN:80:127.0.0.1" --resolve "$DOMAIN:443:127.0.0.1" "http://$DOMAIN$1")"; }
uji /
uji /api/ping
uji /api/ringkasan

echo
echo "SELESAI. Semua angka di atas harus 200."
cat "$CATATAN"
echo "Catatan itu tersimpan di $CATATAN. Berikan sandinya ke juri lewat berkas pengumpulan."
grep -q "listen 443" "$SITUS" || echo "Langkah terakhir, pasang HTTPS: sudo certbot --nginx -d $DOMAIN --redirect"
