#!/bin/sh
# Ежедневный бэкап SQLite PocketBase.
set -eu

PB_DATA="${PB_DATA:-/var/lib/pocketbase}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/nonogram}"
STAMP="$(date +%F-%H%M)"

mkdir -p "$BACKUP_DIR"
sqlite3 "$PB_DATA/data.db" ".backup '$BACKUP_DIR/pocketbase-$STAMP.db'"
find "$BACKUP_DIR" -name 'pocketbase-*.db' -mtime +14 -delete
