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

## Что будет на сервере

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
- [x] первый администратор PocketBase создан (`japcross@mail.ru`);
- [ ] SMTP настроен;
- [x] фронтенд собран с `NEXT_PUBLIC_API_URL` и залит на сервер;
- [x] HTTPS-сертификаты выданы и проверены;
- [x] аккаунты и синхронизация проверены вживую: регистрация, вход, синхронизация на второй сессии.

## Переменные сборки фронтенда

| Переменная | Для VPS | По умолчанию (GitHub Pages) |
|---|---|---|
| `NEXT_PUBLIC_BASE_PATH` | пусто | `/nonogram` |
| `NEXT_PUBLIC_SITE_URL` | `https://nonogramka.ru` | `https://gotlibe1877.github.io` |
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

## Безопасность

- Пароли root и PocketBase-админа не хранятся в репозитории.
- Приватные SSH-ключи не коммитятся.
- API-токен Рег.облака не хранится в документации. Если токен попал в скриншот или чат — перевыпустить.
- Бэкапы SQLite — ежедневно, с проверкой восстановления.
- Порт PocketBase `8090` слушает только `127.0.0.1`, наружу смотрит Caddy.
