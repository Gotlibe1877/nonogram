#!/bin/sh
# Проверка здоровья сервера. Запускается по cron каждые 15 минут.
# При сбое отправляет письмо через msmtp; повторные письма — не чаще раза в 6 часов.
set -u

SITE="${SITE:-https://nonogramka.ru/}"
API="${API:-https://api.nonogramka.ru/api/health}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/nonogram}"
ALERT_EMAIL="${ALERT_EMAIL:-japcross@mail.ru}"
STATE_DIR="${STATE_DIR:-/var/lib/nonogram-monitor}"
THROTTLE="${THROTTLE:-21600}"
DISK_LIMIT="${DISK_LIMIT:-90}"
BACKUP_MAX_HOURS="${BACKUP_MAX_HOURS:-30}"
CERT_MIN_DAYS="${CERT_MIN_DAYS:-7}"

mkdir -p "$STATE_DIR"
failures=""

add_failure() {
  failures="$failures
- $1"
}

send_mail() {
  subject="$1"
  body="$2"

  logger -t nonogram-monitor "$subject: $body"

  if command -v msmtp >/dev/null 2>&1 && [ -f /etc/msmtprc ]; then
    {
      printf 'To: %s\nSubject: %s\n\n%s\n' "$ALERT_EMAIL" "$subject" "$body"
    } | msmtp -t >/dev/null 2>&1 || true
  fi
}

code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$SITE" || echo 000)"
[ "$code" = "200" ] || add_failure "Сайт $SITE отвечает HTTP $code"

api_body="$(curl -s --max-time 15 "$API" || true)"
case "$api_body" in
  *healthy*) ;;
  *) add_failure "API $API: ${api_body:-нет ответа}" ;;
esac

for service in pocketbase caddy; do
  systemctl is-active --quiet "$service" || add_failure "Сервис $service не работает"
done

disk="$(df -P / | awk 'NR==2 {gsub("%", "", $5); print $5}')"
if [ -n "$disk" ] && [ "$disk" -ge "$DISK_LIMIT" ]; then
  add_failure "Диск заполнен на ${disk}%"
fi

latest="$(find "$BACKUP_DIR" -name 'pocketbase-*.db' -type f 2>/dev/null | sort | tail -1)"
if [ -z "$latest" ]; then
  add_failure "Бэкапов нет в $BACKUP_DIR"
else
  age_hours=$(( ( $(date +%s) - $(stat -c %Y "$latest") ) / 3600 ))
  if [ "$age_hours" -gt "$BACKUP_MAX_HOURS" ]; then
    add_failure "Последний бэкап старше ${age_hours} ч"
  fi
fi

host="$(printf '%s' "$SITE" | sed -e 's#^https://##' -e 's#/.*##')"
if command -v openssl >/dev/null 2>&1 && [ -n "$host" ]; then
  end_date="$(echo | timeout 15 openssl s_client -servername "$host" -connect "$host:443" 2>/dev/null \
    | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)"
  if [ -n "$end_date" ]; then
    days_left=$(( ( $(date -d "$end_date" +%s) - $(date +%s) ) / 86400 ))
    if [ "$days_left" -lt "$CERT_MIN_DAYS" ]; then
      add_failure "Сертификат $host истекает через ${days_left} дн."
    fi
  else
    add_failure "Не удалось прочитать сертификат $host"
  fi
fi

stamp="$STATE_DIR/last-alert"

if [ -z "$failures" ]; then
  if [ -f "$stamp" ]; then
    send_mail "Нонограм: сервис снова работает" "Все проверки прошли успешно. Время: $(date -u '+%Y-%m-%d %H:%M UTC')."
    rm -f "$stamp"
  fi
  exit 0
fi

now="$(date +%s)"
if [ -f "$stamp" ]; then
  last="$(cat "$stamp" 2>/dev/null || echo 0)"
  if [ $((now - last)) -lt "$THROTTLE" ]; then
    echo "healthcheck: сбой, письмо не отправлено (троттлинг):$failures" >&2
    exit 1
  fi
fi

send_mail "Нонограм: проблема на сервере" "Проверки не прошли:$failures

Время: $(date -u '+%Y-%m-%d %H:%M UTC')
Сервер: $(hostname)"
echo "$now" > "$stamp"
echo "healthcheck: сбой:$failures" >&2
exit 1
