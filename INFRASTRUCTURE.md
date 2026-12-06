# Инфраструктура

Несекретные факты о домене и сервере. Пароли, приватные ключи и API-токены здесь не хранятся.

## Домен

| Параметр | Значение |
|---|---|
| Домен | `nonogramka.ru` |
| Регистратор | reg.ru |
| Зарегистрирован до | 05.12.2027 |
| Автопродление | включено |
| DNS | `ns1.reg.ru`, `ns2.reg.ru` |
| WhoIs | скрыт |

Записи, которые уже стоят в reg.ru:

```text
A  @   195.19.12.141
A  www 195.19.12.141
A  api 195.19.12.141
```

Старая запись `95.163.244.138` (Host-0) удалена. Делегирование в зоне `.ru`
появилось 05.12.2026 около 21:20 (Самара). `www` отдаёт 301 на основной домен.

## HTTPS

| Домен | Сертификат | Действует до |
|---|---|---|
| `nonogramka.ru` | Let's Encrypt (Caddy, автоматически) | 05.03.2027 |
| `api.nonogramka.ru` | Let's Encrypt (Caddy, автоматически) | 05.03.2027 |

Продление автоматическое, вмешиваться не нужно.

## Почта

Письма отправляются через личный ящик `nonogramka@yandex.ru` (SMTP `smtp.yandex.ru:465`).
Почты на домене нет: `MX` не настроен, адреса `@nonogramka.ru` почту не принимают.

Почему не Яндекс 360: минимальный тариф для домена — 319 ₽/мес, а первый тариф
требует от 10 сотрудников (2790 ₽/мес). Для писем сброса пароля это избыточно.

Состояние: поля SMTP в PocketBase заполнены, обычный пароль Яндекс отклоняет
(`535 5.7.8`). Нужен пароль приложения; он начинает действовать через 2–3 часа
после создания. Порядок — в `BACKEND.md`.

Адреса писем:

```text
сброс пароля     https://nonogramka.ru/reset-password/?token=...
подтверждение    https://nonogramka.ru/verify-email/?token=...
отправитель      «Нонограм» <nonogramka@yandex.ru>
```

Настройки SMTP и пароль приложения — в `BACKEND.md`, раздел «SMTP».

## VPS

| Параметр | Значение |
|---|---|
| Провайдер | Рег.облако |
| Сервер | Blond Neodymium |
| ID | 8449441 |
| Статус | активен |
| Публичный IPv4 | `195.19.12.141` |
| Приватный IPv4 | `192.168.0.127` |
| Регион | Москва-3 |
| ОС | Ubuntu 26.04 LTS |
| CPU | 1 ядро, 2.2 ГГц |
| RAM | 1 ГБ DDR4 |
| Диск | 10 ГБ SSD NVMe |
| Защита | базовая DDoS |
| Цена | около 700 ₽/мес |

Публичный IP — плавающий. Для DNS и HTTPS используется IPv4.

## SSH

| Параметр | Значение |
|---|---|
| Имя ключа | `nonogramka_deploy` |
| Публичный ключ | `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIHCgGC9DTiKvEbEQcU9Q5BtQr/a8sqMkJqEdCQ1bF05b opencode@nonogramka` |
| Приватный ключ | только локально, в репозиторий не попадает |

В Рег.облаке SSH-ключи добавляются к серверу **только при создании**. Для уже созданного сервера ключ добавляется вручную через веб-консоль:

```bash
mkdir -p /root/.ssh
echo 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIHCgGC9DTiKvEbEQcU9Q5BtQr/a8sqMkJqEdCQ1bF05b opencode@nonogramka' >> /root/.ssh/authorized_keys
chmod 700 /root/.ssh
chmod 600 /root/.ssh/authorized_keys
```

Проверка с локального компьютера:

```bash
ssh -i ~/.ssh/nonogramka_deploy root@195.19.12.141
```

## Что лежит на сервере

| Путь / сервис | Назначение |
|---|---|
| `/opt/nonogram` | клон репозитория |
| `/var/www/nonogram` | собранный статический фронтенд |
| `/var/lib/pocketbase` | данные PocketBase и SQLite |
| `/opt/nonogram/pb_migrations` | миграции схемы PocketBase |
| `/opt/pocketbase/pocketbase` | бинарник PocketBase |
| `/var/backups/nonogram` | бэкапы базы |
| `caddy` | HTTPS, статика и reverse proxy |
| `pocketbase` | API, аккаунты, синхронизация |
| `api.nonogramka.ru` | PocketBase |
| `nonogramka.ru` | фронтенд |
| `/etc/cron.d/nonogram-backup` | ежедневный бэкап в 03:15 |

Бэкап: `sqlite3 .backup` в `/var/backups/nonogram`, хранение 14 дней. Первый бэкап
снят и проверен чтением таблиц из копии. Восстановление — заменить `data.db`
остановленного сервиса копией и запустить `systemctl start pocketbase`.

## Что уже работает на сервере

| Компонент | Версия / состояние |
|---|---|
| Caddy | 2.11.9, слушает 80/443, конфиг `/etc/caddy/Caddyfile` |
| PocketBase | 0.40.6, слушает `127.0.0.1:8090` |
| Схема БД | миграция `pb_migrations/1765000000_create_progress.js` |
| Коллекции | `users`, `progress` (уникальный индекс по `user`) |
| Фронтенд | собран с `NEXT_PUBLIC_API_URL`, лежит в `/var/www/nonogram` |
| Firewall | UFW: 22, 80, 443 |

## Текущий статус

- [x] домен куплен;
- [x] VPS создан и активен;
- [x] SSH-ключ добавлен в аккаунт Рег.облака;
- [x] SSH-ключ добавлен на сервер, вход по ключу работает;
- [x] DNS переключён на VPS, зона `.ru` отдаёт домен;
- [x] Caddy и PocketBase установлены и запущены;
- [x] коллекции созданы миграцией;
- [x] первый администратор PocketBase создан (email хранится только у владельца);
- [ ] SMTP работает: ждём активации пароля приложения Яндекса;
- [x] страницы сброса пароля и подтверждения email готовы;
- [x] фронтенд собран с `NEXT_PUBLIC_API_URL` и залит на сервер;
- [x] HTTPS-сертификаты выданы и проверены;
- [x] аккаунты и синхронизация проверены вживую: регистрация, вход, синхронизация на второй сессии;
- [x] 143 юнит-теста, 56 e2e и `check:art` зелёные после всех правок;
- [ ] подтверждение email и сброс пароля (нужен SMTP);
- [ ] 2FA для администратора PocketBase.

Проверка аккаунтов шла через Playwright в реальном Chrome по адресу
`https://nonogramka.ru/account/`: регистрация → «Прогресс синхронизирован» →
вход в чистом профиле → снова «Прогресс синхронизирован». Ошибок в консоли нет.
Тестовые аккаунты удалены, коллекции пусты.

### Ограничение до подтверждения email

SMTP пока не настроен, поэтому письма подтверждения не уходят и адрес при
регистрации не проверяется: любой может занять чужой email. До настройки SMTP не
стоит анонсировать аккаунты широко.

После настройки SMTP письмо подтверждения уходит при регистрации, но вход
не блокируется: `authRule` коллекции `users` пустой. Обязательное подтверждение
включается отдельной миграцией (`authRule: verified = true`) вместе с понятным
сообщением в интерфейсе.

## Администратор PocketBase

Первый администратор создан; email и пароль хранятся только у владельца в менеджере паролей.
В документации и репозитории их нет: репозиторий публичный.

PocketBase при первом старте создаёт служебного суперпользователя `__pbinstaller@example.com`,
поэтому `/_/` показывает форму входа, а не установку. Варианты создания администратора:

1. открыть одноразовую ссылку установщика из лога (действует 30 минут):

   ```bash
   journalctl -u pocketbase -n 40 --no-pager | grep -o 'http://127.0.0.1:8090/_/#/pbinstall/[^ ]*' | tail -1
   ```

   и заменить хост на `https://api.nonogramka.ru`;
2. или создать из консоли сервера:

   ```bash
   /opt/pocketbase/pocketbase superuser upsert admin@nonogramka.ru 'СИЛЬНЫЙ_ПАРОЛЬ' --dir=/var/lib/pocketbase
   ```

После создания администратора служебный `__pbinstaller` удаляется автоматически.

## Переменные сборки фронтенда

| Переменная | Для VPS | По умолчанию (GitHub Pages) |
|---|---|---|
| `NEXT_PUBLIC_BASE_PATH` | пусто | `/nonogram` |
| `NEXT_PUBLIC_SITE_URL` | `https://nonogramka.ru` | не используется: на Pages только редирект |
| `NEXT_PUBLIC_API_URL` | `https://api.nonogramka.ru` | пусто |
| `NEXT_PUBLIC_DONATE_URL` | `https://yoomoney.ru/to/4100119701710828` | то же |

`NEXT_PUBLIC_SITE_URL` задаёт canonical, OG-теги, `sitemap.xml` и `robots.txt`.

## Обновление сайта на VPS

```bash
export PATH="$HOME/.local/node/bin:$PATH"
NEXT_PUBLIC_BASE_PATH="" \
NEXT_PUBLIC_SITE_URL="https://nonogramka.ru" \
NEXT_PUBLIC_API_URL="https://api.nonogramka.ru" \
NEXT_PUBLIC_DONATE_URL="https://yoomoney.ru/to/4100119701710828" \
npm run build

rsync -az --delete -e "ssh -i ~/.ssh/nonogramka_deploy" out/ root@195.19.12.141:/var/www/nonogram/
```

Серверный код обновляется отдельно:

```bash
ssh -i ~/.ssh/nonogramka_deploy root@195.19.12.141 \
  'cd /opt/nonogram && git fetch --depth 1 origin main && git reset --hard origin/main && systemctl restart pocketbase'
```

## Команды развёртывания

```bash
ssh -i ~/.ssh/nonogramka_deploy root@195.19.12.141

apt update
apt install -y git
git clone https://github.com/Gotlibe1877/nonogram.git /opt/nonogram
cd /opt/nonogram
sh deploy/setup.sh
```

Проверка:

```bash
systemctl status pocketbase
systemctl status caddy
```

## Зеркало на GitHub Pages

`https://gotlibe1877.github.io/nonogram/` больше не отдаёт копию сайта — это
**страница-редирект** на `https://nonogramka.ru` (решение 05.12.2026, вариант 3).

Как устроено:

- workflow `pages.yml` собирает сайт, прогоняет тесты и `check:art`, а затем
  заменяет содержимое `out/` скриптом `scripts/make-pages-redirect.mjs`;
- в артефакте остаются только `index.html`, `404.html` и `.nojekyll`;
- скрипт срезает префикс `/nonogram` и сохраняет путь, query и hash:
  `/nonogram/privacy/?x=1#top` → `https://nonogramka.ru/privacy/?x=1#top`;
- без JavaScript работает запасной `meta refresh` на корень домена;
- страница помечена `noindex, nofollow`, canonical указывает на домен;
- глубокие ссылки Pages отдаёт со статусом 404 и тем же редиректом: для поисковика это не дубль, а браузер всё равно переходит на домен.

Зачем так:

- прогресс и аккаунты живут в одном origin, а не расходятся между адресами;
- нет дублей контента для поисковиков;
- старые закладки и внешние ссылки не ломаются;
- поддерживается одна сборка вместо двух.

Минус: полноценного резерва больше нет — при недоступности VPS редирект ведёт
на недоступный домен.

Поменять адрес редиректа можно переменными окружения при сборке:

```bash
REDIRECT_TARGET=https://example.com REDIRECT_PREFIX=/nonogram \
  node scripts/make-pages-redirect.mjs out
```

Проверка после деплоя:

```bash
curl -s https://gotlibe1877.github.io/nonogram/ | grep -o 'noindex[^"]*'
curl -s https://gotlibe1877.github.io/nonogram/privacy/ | grep -o 'nonogramka.ru'
```

## IndexNow

Сообщает Яндексу, Bing и Seznam о новых и изменённых страницах, чтобы они
переобходили их быстрее. Google IndexNow не поддерживает — ему нужен sitemap и
Search Console.

| Параметр | Значение |
|---|---|
| Ключ | `bc5b9ab67d462efa0e5e3e00bcdeec51` |
| Файл ключа | `public/bc5b9ab67d462efa0e5e3e00bcdeec51.txt` → `https://nonogramka.ru/bc5b9ab67d462efa0e5e3e00bcdeec51.txt` |
| Скрипт | `scripts/indexnow.mjs`, `npm run indexnow` |
| Endpoint | `https://api.indexnow.org/indexnow` |

Отправка всех адресов из собранного `out/sitemap.xml`:

```bash
npm run indexnow
```

Отправка конкретных страниц:

```bash
node scripts/indexnow.mjs https://nonogramka.ru/mural/new-picture/
```

Проверка без отправки:

```bash
node scripts/indexnow.mjs --dry
```

Ответ `202` — запрос принят, `200` — принят и обработан, `4xx` — ошибка ключа
или адресов. Запускать после публикации на VPS, когда `out/` уже собран с
`NEXT_PUBLIC_SITE_URL=https://nonogramka.ru`.

Ключ менять не нужно: смена ключа требует нового файла и ломает отправку.

## Типичные проблемы

| Симптом | Причина | Решение |
|---|---|---|
| `dig nonogramka.ru` → `NXDOMAIN`, хотя WHOIS `DELEGATED` | задержка публикации в зоне `.ru` | ждать до нескольких часов, затем тикет в reg.ru |
| Главная отдаёт «Страница не найдена» | в `try_files` нет `{path}/index.html` | обновить `deploy/Caddyfile` и перезапустить Caddy |
| `/_/` просит логин, хотя админ не создан | служебный `__pbinstaller@example.com` | ссылка установщика или `superuser upsert` |
| Аккаунты не появились на сайте | сборка без `NEXT_PUBLIC_API_URL` | пересобрать и залить `out/` |
| Письма не отправляются, `535 5.7.8` | используется обычный пароль Яндекса | создать пароль приложения и подождать 2–3 часа |
| Тестовое письмо не приходит, ошибок нет | письмо в спаме или ждёт активации пароль | проверить «Спам», подождать |

## Персональные данные

| Требование 152-ФЗ | Состояние |
|---|---|
| Локализация данных в РФ | выполнено: VPS в Москве, почта Яндекса в РФ |
| Согласие на обработку | чекбокс при регистрации со ссылкой на политику |
| Право на удаление | самостоятельно в кабинете, подтверждение паролем, каскадное удаление прогресса |
| Право на доступ | экспорт локального и облачного прогресса в JSON |
| Политика конфиденциальности | `/privacy/`: данные, хостинг, письма, удаление, сроки |
| Срок хранения | аккаунт удаляется после 365 дней без входа (cron 04:30) |
| Уведомление Роскомнадзора | по решению владельца не подаётся |

## Безопасность

- Пароли root и PocketBase-админа не хранятся в репозитории.
- Приватные SSH-ключи не коммитятся.
- API-токен Рег.облака не хранится в документации. Если токен попал в скриншот или чат — перевыпустить.
- Бэкапы SQLite — ежедневно, с проверкой восстановления.
- Порт PocketBase `8090` слушает только `127.0.0.1`, наружу смотрит Caddy.
- Админка `https://api.nonogramka.ru/_/` открыта в интернет — включить 2FA и следить за обновлениями PocketBase.
- Регистрация без подтверждения email пока открыта всем: это осознанное временное состояние до SMTP.
