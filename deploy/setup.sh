#!/bin/sh
# Первичная настройка VPS под Nonogram.
# Запускать от root на Ubuntu 24.04.
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)

DOMAIN="${DOMAIN:-nonogramka.ru}"
API_DOMAIN="${API_DOMAIN:-api.${DOMAIN}}"
PB_VERSION="${PB_VERSION:-}"

if [ "$(id -u)" -ne 0 ]; then
  echo "Запустите от root: sudo sh deploy/setup.sh"
  exit 1
fi

apt-get update
apt-get install -y curl unzip sqlite3 ufw debian-keyring debian-archive-keyring apt-transport-https

# Caddy
if ! command -v caddy >/dev/null 2>&1; then
  curl -1sLf "https://dl.cloudsmith.io/public/caddy/stable/gpg.key" \
    | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf "https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt" \
    > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update
  apt-get install -y caddy
fi

id -u pocketbase >/dev/null 2>&1 || useradd --system --home /opt/pocketbase --shell /usr/sbin/nologin pocketbase

mkdir -p /opt/pocketbase /var/lib/pocketbase /var/www/nonogram /var/backups/nonogram
chown -R pocketbase:pocketbase /var/lib/pocketbase

if [ ! -x /opt/pocketbase/pocketbase ]; then
  if [ -z "$PB_VERSION" ]; then
    PB_VERSION="$(curl -fsSL https://api.github.com/repos/pocketbase/pocketbase/releases/latest \
      | sed -n 's/.*"tag_name": "v\([^"]*\)".*/\1/p' | head -1)"
  fi
  if [ -z "$PB_VERSION" ]; then
    echo "Не удалось определить версию PocketBase. Задайте PB_VERSION вручную."
    exit 1
  fi
  cd /opt/pocketbase
  curl -fLO "https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_amd64.zip"
  unzip -o "pocketbase_${PB_VERSION}_linux_amd64.zip"
  rm -f "pocketbase_${PB_VERSION}_linux_amd64.zip"
  chmod +x pocketbase
fi

cp "$SCRIPT_DIR/pocketbase.service" /etc/systemd/system/pocketbase.service
cp "$SCRIPT_DIR/Caddyfile" /etc/caddy/Caddyfile
systemctl daemon-reload
systemctl enable --now pocketbase
systemctl enable caddy
# Пакет caddy стартует с дефолтным конфигом, поэтому нужен явный перезапуск.
systemctl reload-or-restart caddy

ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "Готово. Домен: ${DOMAIN}, API: ${API_DOMAIN}"
echo "Откройте https://${API_DOMAIN}/_/ для первичной настройки PocketBase."
