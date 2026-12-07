# VPS: Nonogram

Текущие параметры сервера и домена — `INFRASTRUCTURE.md`.

Пошаговый запуск фронтенда, PocketBase и HTTPS на одном VPS.

Сервер уже развёрнут по этой инструкции; текущее состояние — в `INFRASTRUCTURE.md`.
Здесь описан порядок с нуля: при пересоздании VPS или переносе на другого провайдера.

## 1. VPS

Минимум:

- Ubuntu 24.04;
- 2 ГБ RAM;
- 2 vCPU;
- 20–40 ГБ SSD;
- root или sudo;
- SSH-ключ.

Подойдёт российский провайдер: Timeweb, Beget, reg.ru, Selectel.

## 2. DNS

В панели reg.ru замените старые A-записи:

```text
A     @      <IP VPS>
A     www    <IP VPS>
A     api    <IP VPS>
```

Старый `95.163.244.138` нужно убрать, если Host-0 не используется.

## 3. Установка

Скопируйте репозиторий или папку `deploy/` на VPS и выполните:

```bash
sudo sh deploy/setup.sh
```

Скрипт поставит Caddy, PocketBase, systemd-сервис и UFW.

Проверьте:

```bash
systemctl status pocketbase
systemctl status caddy
```

## 4. PocketBase

Откройте:

```text
https://api.nonogramka.ru/_/
```

Создайте администратора. Коллекции `users` и `progress` уже создаются миграцией
`pb_migrations/1765000000_create_progress.js` при старте сервиса — вручную их создавать не нужно.

Правила `progress` задаются в миграции и выглядят так:

```text
list:   @request.auth.id != "" && user = @request.auth.id
view:   @request.auth.id != "" && user = @request.auth.id
create: @request.auth.id != "" && @request.body.user = @request.auth.id
update: @request.auth.id != "" && user = @request.auth.id
delete: @request.auth.id != "" && user = @request.auth.id
```

В Settings → Mail settings подключите SMTP.

## 5. Фронтенд

Соберите статический сайт под корень домена:

```bash
export PATH="$HOME/.local/node/bin:$PATH"
NEXT_PUBLIC_BASE_PATH="" \
NEXT_PUBLIC_SITE_URL="https://nonogramka.ru" \
NEXT_PUBLIC_API_URL="https://api.nonogramka.ru" \
NEXT_PUBLIC_DONATE_URL="https://yoomoney.ru/to/4100119701710828" \
NEXT_PUBLIC_METRICA_ID="114925932" \
npm run build
```

Скопируйте `out/` на VPS:

```bash
rsync -az --delete out/ root@<IP VPS>:/var/www/nonogram/
```

Caddy сам выдаст HTTPS.

## 6. Проверка

- `https://nonogramka.ru` — сайт;
- `https://api.nonogramka.ru/_/` — админка PocketBase;
- регистрация в кабинете;
- прогресс на другом устройстве;
- SMTP-письмо сброса пароля.

## 7. Бэкапы

Добавьте в cron:

```cron
15 3 * * * /opt/nonogram/deploy/backup.sh >> /var/log/nonogram-backup.log 2>&1
```

Скрипт проверяет целостность копии, ставит права `600` и хранит 14 дней.
Проверьте восстановление из копии.

Вывоз на локальную машину (рекомендуется раз в неделю):

```bash
sh deploy/pull-backup.sh
```

## 8. Мониторинг

Внутренние проверки каждые 15 минут:

```cron
*/15 * * * * root /opt/nonogram/deploy/healthcheck.sh >> /var/log/nonogram-health.log 2>&1
```

Письма отправляются через `msmtp` (конфиг `/etc/msmtprc`, права `600`).
Внешняя проверка — `.github/workflows/uptime.yml`. Подробности —
`INFRASTRUCTURE.md`, раздел «Мониторинг».

## 8. Обновление сайта

Повторите сборку и `rsync`. Для автоматизации можно добавить GitHub Actions с SSH-ключом, но только после ручной проверки.

Серверную часть обновляйте отдельно:

```bash
ssh -i ~/.ssh/nonogramka_deploy root@195.19.12.141 \
  'cd /opt/nonogram && git fetch --depth 1 origin main && git reset --hard origin/main \
   && cp deploy/pocketbase.service /etc/systemd/system/ && systemctl daemon-reload \
   && systemctl restart pocketbase'
```

Миграции из `pb_migrations/` применяются автоматически при старте.

## 9. Если что-то пошло не так

| Симптом | Причина | Решение |
|---|---|---|
| `dig` отдаёт `NXDOMAIN`, WHOIS — `DELEGATED` | задержка публикации в зоне `.ru` | подождать до нескольких часов, затем тикет регистратору |
| Главная — «Страница не найдена» | `try_files` без `{path}/index.html` | обновить `deploy/Caddyfile`, `systemctl reload-or-restart caddy` |
| Caddy отдаёт стандартную страницу «Caddy works!» | сервис запущен с дефолтным конфигом до копирования | `systemctl reload-or-restart caddy` |
| `/_/` просит логин при отсутствии админа | служебный `__pbinstaller@example.com` | ссылка установщика из лога или `superuser upsert` |
| Блок «Облако» не виден | сборка без `NEXT_PUBLIC_API_URL` | пересобрать `out/` и залить заново |
| `cp: cannot stat 'deploy/pocketbase.service'` | старый `setup.sh` без `SCRIPT_DIR` | обновить репозиторий на сервере |
