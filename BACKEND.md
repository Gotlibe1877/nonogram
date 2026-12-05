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
- самостоятельное удаление аккаунта: `deleteRule` разрешает удалять только свою запись;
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

## Удаление аккаунта

Пользователь удаляет аккаунт сам, без участия владельца:

1. в кабинете нажимает «Удалить аккаунт»;
2. вводит текущий пароль — фронтенд заново выполняет
   `auth-with-password`, это подтверждает, что действие делает владелец;
3. при желании ставит галочку «Удалить прогресс и из этого браузера»;
4. запрос `DELETE /api/collections/users/records/{id}` с новым токеном;
5. `progress` удаляется каскадом (`cascadeDelete` у поля `user`);
6. фронтенд очищает сохранённый вход и показывает подтверждение.

Проверено на живом API:

- неверный пароль → «Неверный пароль», аккаунт остаётся;
- верный пароль → 204, запись `users` и `progress` исчезают;
- вход старым паролем после удаления → 400;
- повторная регистрация тем же email возможна.

Локальный прогресс по умолчанию сохраняется: удаление облака не должно стирать
результаты на устройстве без явного выбора.

## Согласие на обработку

При регистрации обязателен чекбокс «Я согласен с политикой конфиденциальности»
со ссылкой на `/privacy/`. Без согласия аккаунт не создаётся. Согласие
отзывается удалением аккаунта.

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

Письма отправляются через личный ящик Яндекса `nonogramka@yandex.ru` по SMTP.
Почты на домене нет: адреса вида `noreply@nonogramka.ru` почту не принимают и не
нужны — сайту достаточно отправлять письма.

Состояние на 05.12.2026: SMTP-поля в PocketBase заполнены, но отправка падает с
`535`, потому что используется обычный пароль. Ждём активации пароля приложения.

Почему так: Яндекс 360 для домена просит от 319 ₽/мес (а первый тариф — от
10 сотрудников, 2790 ₽/мес). Для нескольких писем в день это неоправданно.

### Пароль приложения

Обычный пароль от ящика SMTP не принимает: Яндекс отвечает
`535 5.7.8 Error: authentication failed: Invalid user or password`, а в настройках
почты способ авторизации указан как «Пароли приложений и OAuth-токены».

Порядок:

1. `https://id.yandex.ru/security` → блок «Доступ к вашим данным» →
   **«Пароли приложений»**.
2. «Создать пароль приложения» → тип **почтовый клиент** → название, например
   `Nonogram SMTP`.
3. Скопировать пароль: он показывается один раз.
4. Вставить в PocketBase → Mail settings → Password, сохранить.

Важно:

- **пароль начинает действовать через 2–3 часа** — ошибка `535` сразу после
  создания ожидаема;
- если пароль потерян, его удаляют и создают новый;
- сброс доступа («Выйти на всех устройствах») аннулирует все пароли приложений;
- пароль приложения даёт доступ только к почте, не ко всему аккаунту.

Двухфакторная защита для паролей приложений не обязательна, но если раздела
«Пароли приложений» нет — её нужно включить.

В Почте → Настройки → Почтовые программы должен быть включён доступ по IMAP.

Записи `MX`, `SPF` и `DKIM` для домена не нужны: отправляет сервер Яндекса, а его
собственные SPF и DKIM уже настроены.

### Настройки PocketBase

Settings → Mail settings:

| Поле | Значение |
|---|---|
| Enabled | да |
| Sender name | `Нонограм` (задано миграцией) |
| Sender address | `nonogramka@yandex.ru` (задано миграцией) |
| SMTP host | `smtp.yandex.ru` |
| Port | `465` |
| Username | `nonogramka@yandex.ru` |
| Password | пароль приложения из Яндекс ID (не обычный пароль) |
| TLS | включено (для 465 — неявный TLS) |

`Sender address` обязан совпадать с `Username`, иначе Яндекс отклонит письмо или
подменит отправителя. Пароль приложения вводится только в админке: в репозиторий
и чат он не попадает.

После сохранения — «Send test email».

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
