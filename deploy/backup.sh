#!/bin/sh
# Ежедневный бэкап SQLite PocketBase с проверкой целостности.
set -eu

PB_DATA="${PB_DATA:-/var/lib/pocketbase}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/nonogram}"
KEEP_DAYS="${KEEP_DAYS:-14}"
STAMP="$(date -u +%Y-%m-%d-%H%M)"
TARGET="$BACKUP_DIR/pocketbase-$STAMP.db"
TMP="$TARGET.part"

mkdir -p "$BACKUP_DIR"
rm -f "$TMP"

sqlite3 "$PB_DATA/data.db" ".backup '$TMP'"

CHECK="$(sqlite3 "$TMP" 'pragma integrity_check;')"
if [ "$CHECK" != "ok" ]; then
  rm -f "$TMP"
  echo "backup: проверка целостности не прошла ($CHECK)" >&2
  exit 1
fi

chmod 600 "$TMP"
mv "$TMP" "$TARGET"

find "$BACKUP_DIR" -name 'pocketbase-*.db' -mtime "+$KEEP_DAYS" -delete
find "$BACKUP_DIR" -name 'pocketbase-*.db.part' -delete

echo "backup: $TARGET ($(du -h "$TARGET" | cut -f1))"
