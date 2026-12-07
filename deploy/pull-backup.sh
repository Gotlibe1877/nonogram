#!/bin/sh
# Забирает бэкапы с сервера на локальную машину.
# Использование: sh deploy/pull-backup.sh [каталог]
# По умолчанию: ~/nonogram-backups
set -eu

DEST="${1:-$HOME/nonogram-backups}"
KEY="${SSH_KEY:-$HOME/.ssh/nonogramka_deploy}"
HOST="${VPS_HOST:-root@195.19.12.141}"

mkdir -p "$DEST"

rsync -az --delete \
  -e "ssh -i $KEY -o BatchMode=yes" \
  "$HOST:/var/backups/nonogram/" "$DEST/"

echo "Готово: $DEST"
ls -lh "$DEST" | tail -3
