# Бэкенд: аккаунты и синхронизация

Сайт остаётся статическим. Аккаунты и облачный прогресс обслуживает отдельный PocketBase на VPS.

## Архитектура

- Frontend: статический Next.js на VPS (`https://nonogramka.ru`), зеркало на GitHub Pages.
- Backend: PocketBase 0.40.6, `https://api.nonogramka.ru`.
- HTTPS: Caddy.
- Почта: SMTP для подтверждения email и сброса пароля.
- Прогресс: JSON-документ пользователя в коллекции `progress`.

Код фронтенда уже готов и включается переменной:

```bash
NEXT_PUBLIC_API_URL=https://api.nonogramka.ru
```

Без переменной блок «Облако» в кабинете скрыт, игра работает локально.

## Текущее состояние

Бэкенд развёрнут и работает с 05.12.2026.

| Что | Состояние |
|---|---|
| PocketBase | 0.40.6, systemd-сервис `pocketbase`, `127.0.0.1:8090` |
| Схема | миграция `pb_migrations/1765000000_create_progress.js` |
| Коллекции | `users`, `progress`, уникальный индекс `idx_progress_user` |
| Администратор | создан; email и пароль — только у владельца |
| SMTP | не настроен |
| Бэкап | `/etc/cron.d/nonogram-backup`, ежедневно 03:15 |
| Проверка | регистрация, вход и синхронизация на двух сессиях — успешно |

Проверено на живом API:

- регистрация и вход возвращают 200;
- прогресс загружается и скачивается;
- чужой пользователь видит 0 записей, чужую запись получает 404, записать чужой прогресс не может;
- повторная запись прогресса одного пользователя блокируется уникальным индексом.

## Коллекции PocketBase

### `users`

Встроенная auth-коллекция.

- вход по email и паролю;
- подтверждение email — по возможности;
- сброс пароля через SMTP;
- при необходимости Google OAuth.

### `progress`

| Поле | Тип | Смысл |
|---|---|---|
| `user` | relation → users | владелец прогресса |
| `data` | json | экспорт `AccountExport` |

API rules:

```text
list:   @request.auth.id != "" && user = @request.auth.id
view:   @request.auth.id != "" && user = @request.auth.id
create: @request.auth.id != "" && @request.body.user = @request.auth.id
update: @request.auth.id != "" && user = @request.auth.id
delete: @request.auth.id != "" && user = @request.auth.id
```

Один пользователь — одна запись `progress`: уникальный индекс `idx_progress_user` по `user` не даёт создать вторую.

Схема создаётся миграцией `pb_migrations/1765000000_create_progress.js` при первом запуске PocketBase. Вручную коллекцию создавать не нужно.

## Сервер

Текущий домен, IP и параметры VPS — `INFRASTRUCTURE.md`.

## Готовые файлы

- `deploy/setup.sh` — первичная настройка VPS.
- `deploy/Caddyfile` — домены и reverse proxy.
- `deploy/pocketbase.service` — systemd.
- `deploy/backup.sh` — бэкап SQLite.
- `deploy/README.md` — пошаговый запуск.
- `pb_migrations/` — схема коллекций PocketBase; применяется автоматически при старте.

## Установка

```bash
# пример для Debian/Ubuntu
mkdir -p /opt/pocketbase /var/lib/pocketbase
cd /opt/pocketbase
curl -LO https://github.com/pocketbase/pocketbase/releases/latest/download/pocketbase_linux_amd64.zip
unzip pocketbase_linux_amd64.zip
chmod +x pocketbase
./pocketbase --version
```

Systemd:

```ini
[Unit]
Description=PocketBase for Nonogram
After=network.target

[Service]
User=pocketbase
WorkingDirectory=/opt/pocketbase
ExecStart=/opt/pocketbase/pocketbase serve --http=127.0.0.1:8090 --dir=/var/lib/pocketbase --migrationsDir=/opt/nonogram/pb_migrations
Restart=always

[Install]
WantedBy=multi-user.target
```

Caddy:

```text
api.nonogramka.ru {
    reverse_proxy 127.0.0.1:8090
}
```

Миграции применяются при каждом старте сервиса: `systemctl restart pocketbase`.

## Первый администратор

```bash
# на сервере; пароль придумайте сами и сохраните в менеджере паролей
/opt/pocketbase/pocketbase superuser upsert admin@nonogramka.ru 'СИЛЬНЫЙ_ПАРОЛЬ' --dir=/var/lib/pocketbase
```

Либо открыть `https://api.nonogramka.ru/_/` и создать первого администратора в браузере.

## SMTP

Выбран Яндекс 360 для домена. Пока не настроен: письма не отправляются, сброс
пароля и подтверждение адреса не работают.

### Что сделать в Яндексе

1. Подключить домен `nonogramka.ru` в Яндекс 360 для бизнеса.
2. Пройти проверку домена — Яндекс выдаст TXT-запись вида
   `yandex-verification: ...` для добавления на `@`.
3. Создать ящик `noreply@nonogramka.ru`.
4. Включить доступ по протоколам (Настройки → Почтовые программы) или создать
   пароль приложения, если включена двухфакторная защита.

### DNS в reg.ru

```text
MX    @               10 mx.yandex.net.
TXT   @               v=spf1 redirect=_spf.yandex.net
TXT   @               yandex-verification: <код из панели Яндекса>
TXT   mail._domainkey v=DKIM1; k=rsa; p=<ключ из панели Яндекса>
TXT   _dmarc          v=DMARC1; p=none;
```

MX направляет почту домена в Яндекс, SPF и DKIM отвечают за доставляемость.
Записи `A` и `NS` не трогать.

### Настройки PocketBase

Settings → Mail settings:

| Поле | Значение |
|---|---|
| Enabled | да |
| Sender name | `Нонограм` (уже задано миграцией) |
| Sender address | `noreply@nonogramka.ru` (уже задано) |
| SMTP host | `smtp.yandex.ru` |
| Port | `465` |
| Username | `noreply@nonogramka.ru` |
| Password | пароль приложения Яндекса |
| TLS | включено (для 465 — неявный TLS) |

После сохранения — «Send test email». Пароль приложения в репозиторий и чат не
писать, вводить только в админке.

### Что уже готово в коде

- миграция `pb_migrations/1765000001_email_templates.js` задаёт `appURL`,
  имя и адрес отправителя и шаблоны писем;
- ссылка сброса: `https://nonogramka.ru/reset-password/?token=...`;
- ссылка подтверждения: `https://nonogramka.ru/verify-email/?token=...`;
- страницы `/reset-password/` и `/verify-email/` закрыты от индексации;
- в кабинете есть «Забыли пароль?»;
- после регистрации фронтенд сам запрашивает письмо подтверждения, потому что
  PocketBase не отправляет его автоматически.

Проверено на тестовом PocketBase с локальным SMTP-приёмником: письма собираются,
токены подставляются, `confirm-verification` выставляет `verified=true`,
`confirm-password-reset` меняет пароль и вход с новым паролем проходит.

### Обязательное подтверждение

Сейчас подтверждение не блокирует вход: `authRule` коллекции `users` пустой.
Чтобы требовать подтверждённый адрес, задать правило:

```text
authRule: verified = true
```

Это делается отдельной миграцией, когда в интерфейсе появится понятное
сообщение «подтвердите email» после неудачного входа.

## Обновление серверной части

```bash
ssh -i ~/.ssh/nonogramka_deploy root@195.19.12.141 \
  'cd /opt/nonogram && git fetch --depth 1 origin main && git reset --hard origin/main \
   && cp deploy/pocketbase.service /etc/systemd/system/ && systemctl daemon-reload \
   && systemctl restart pocketbase'
```

Новые миграции из `pb_migrations/` применяются при старте сервиса.

## Синхронизация

1. Игрок может играть без входа — прогресс в `localStorage`.
2. При входе фронтенд собирает локальный экспорт.
3. Загружает облачный `data`.
4. `mergeAccountExports` сливает:
   - муралы — по `updatedAt`;
   - головоломки — по победе и времени;
   - рейтинги — максимум;
   - аватар — локальный, если есть.
5. Объединённый прогресс применяется локально и сохраняется в PocketBase.
6. Кнопка «Синхронизировать» запускает то же вручную.
7. При открытии кабинета с сохранённым входом синхронизация запускается автоматически.

Ограничение MVP: у головоломок нет `updatedAt`, поэтому при конфликте выбирается решённая/более долгая попытка. Для строгого разрешения конфликтов нужно добавить `updatedAt` в прогресс головоломок.

## Проверка API

```bash
# регистрация
curl -X POST https://api.nonogramka.ru/api/collections/users/records \
  -H 'Content-Type: application/json' \
  -d '{"email":"test@example.com","password":"password123","passwordConfirm":"password123"}'

# вход
curl -X POST https://api.nonogramka.ru/api/collections/users/auth-with-password \
  -H 'Content-Type: application/json' \
  -d '{"identity":"test@example.com","password":"password123"}'
```

## Безопасность и приватность

- HTTPS обязателен.
- Админка PocketBase — только по сильному паролю, лучше ограничить по IP.
- Бэкап SQLite — ежедневно, с проверкой восстановления.
- Не хранить платёжные данные: донаты остаются внешними.
- Обновить `/privacy/`: email, серверный прогресс, удаление аккаунта.
- Для российской аудитории VPS лучше в РФ.
