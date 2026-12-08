#!/bin/sh
# Статистика по access-логам Caddy: без cookies и внешних счётчиков.
# Использование: sh deploy/log-stats.sh [часы] [файл лога]
set -eu

LOG="${2:-${LOG:-/var/log/caddy/access.log}}"
HOURS="${1:-24}"

python3 - "$LOG" "$HOURS" <<'PY'
import json
import sys
import time
from collections import Counter
from urllib.parse import urlparse

path, hours = sys.argv[1], int(sys.argv[2])
cutoff = time.time() - hours * 3600
host = "nonogramka.ru"

assets = ("/_next/", "/fonts/", "/images/", "/avatars/", "/donate/")
skip_suffix = (".css", ".js", ".woff2", ".png", ".jpg", ".jpeg", ".svg",
               ".webp", ".ico", ".webmanifest", ".txt", ".xml", ".json")

pages = Counter()
bot_pages = Counter()
visitors = set()
bot_visitors = set()
referrers = Counter()
statuses = Counter()
missing = Counter()
total = 0
bots = 0

bot_markers = ("bot", "crawl", "spider", "slurp", "yandex", "google", "bing",
               "python", "curl", "wget", "headless", "scrapy", "httpclient",
               "okhttp", "facebookexternalhit", "semrush", "ahrefs", "mj12",
               "dotbot", "petalbot", "applebot", "uptime", "monitor",
               "wordpress", "go-http", "java/", "libwww", "perl", "ruby",
               "node-fetch", "axios", "zgrab", "masscan", "nmap", "nikto",
               "sqlmap", "censys", "shodan", "expanse")

bot_paths = ("wp-", "cgi-bin", ".php", ".env", "/cache/", "/config",
             "/js/env", "/api/config", "/vendor/", "/.git", "/shell",
             "/etc/", "/setup", "/admin/")

def is_bot(ua: str, uri: str) -> bool:
    ua = ua.lower()
    path = uri.lower()
    if not ua:
        return True
    if any(marker in ua for marker in bot_markers):
        return True
    return any(marker in path for marker in bot_paths)

def is_page(uri: str) -> bool:
    u = uri.split("?", 1)[0]
    return not (u.startswith(assets) or u.endswith(skip_suffix))

def source(referer: str) -> str:
    if not referer:
        return "прямой заход"
    try:
        hostname = urlparse(referer).hostname or ""
    except ValueError:
        return "другое"
    if not hostname:
        return "другое"
    hostname = hostname.lower()
    for name in ("yandex", "google", "bing", "duckduckgo", "mail.ru", "rambler"):
        if name in hostname:
            return name
    if hostname == host:
        return "внутренний переход"
    return hostname

with open(path, "r", encoding="utf-8", errors="replace") as log:
    for line in log:
        line = line.strip()
        if not line:
            continue
        try:
            entry = json.loads(line)
        except json.JSONDecodeError:
            continue

        ts = entry.get("ts")
        if not isinstance(ts, (int, float)) or ts < cutoff:
            continue

        request = entry.get("request") or {}
        if request.get("host") != host:
            continue

        uri = request.get("uri") or "/"
        status = int(entry.get("status") or 0)
        headers = request.get("headers") or {}
        ua = (headers.get("User-Agent") or [""])[0]
        referer = (headers.get("Referer") or [""])[0]
        remote = request.get("remote_ip") or ""

        total += 1
        statuses[f"{status // 100}xx"] += 1
        bot = is_bot(ua, uri)
        if bot:
            bots += 1

        path_only = uri.split("?", 1)[0]

        if status == 404 and not bot:
            missing[path_only] += 1

        if status < 200 or status >= 300:
            continue

        if is_page(uri):
            if bot:
                bot_pages[path_only] += 1
                bot_visitors.add((remote, ua))
            else:
                pages[path_only] += 1
                visitors.add((remote, ua))
                referrers[source(referer)] += 1

print(f"Период: последние {hours} ч")
print(f"Запросов: {total} (люди {total - bots}, боты {bots})")
print(f"Просмотров страниц: {sum(pages.values()) + sum(bot_pages.values())} (люди {sum(pages.values())}, боты {sum(bot_pages.values())})")
print(f"Посетителей: {len(visitors) + len(bot_visitors)} (люди {len(visitors)}, боты {len(bot_visitors)})")
if statuses:
    print("Статусы: " + ", ".join(f"{k} {v}" for k, v in sorted(statuses.items())))

if pages:
    print("\nПопулярные страницы (люди):")
    for uri, count in pages.most_common(15):
        print(f"  {count:5d}  {uri}")

if missing:
    print("\nЧастые ошибки (4xx):")
    for uri, count in missing.most_common(10):
        print(f"  {count:5d}  {uri}")

if referrers:
    print("\nИсточники:")
    for name, count in referrers.most_common(10):
        print(f"  {count:5d}  {name}")
PY
