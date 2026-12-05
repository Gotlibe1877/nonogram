<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Правила работы

- Актуальный план работ — `ROADMAP.md`: при закрытии пункта отмечать его там.
- Любое изменение вносится и локально, и в Git: правка → проверка → коммит → пуш в `main`.
- Незакоммиченных изменений в конце задачи не остаётся.
- Перед коммитом: `npm run typecheck`, `npm test` и `npm run check:art`; для интерфейсных правок — `npm run test:e2e`.
- Пуш в `main` автоматически публикует сайт на GitHub Pages. После пуша проверить зелёный workflow `Deploy to GitHub Pages`.
- Не коммитить: `.env*`, `.vercel`, `out/`, `.next/`, `node_modules/`.
- Не делать force-push в `main`.
- Хук: `npm run hooks` подключает `.githooks/pre-push` (блокирует грязное дерево, гоняет typecheck и юнит-тесты).
- Личный кабинет показывает только муралы: прогресс и подсказки обучающих головоломок туда не выводятся.
- Админка `/admin/` скрытая: без ссылок в интерфейсе, с `noindex` и `Disallow` в `robots.txt`; пароль — только SHA-256 в `src/lib/admin.ts`. Статистика для неё генерируется `npm run stats` (входит в `npm run mural`), файл `src/lib/mural-stats.generated.ts` не правится вручную. Инструкция — `ADMIN.md`.
- Механику муралов тестировать на `tests/unit/mural-fixture.ts`; e2e выбирает карточку и сектор динамически, без привязки к id.
- «Целиком»: компьютер — всегда для всех картин, телефон — никогда, планшет — от 1024 px. Большие картины — canvas-доска с зумом; клавиатура: стрелки, пробел/Enter, X, Backspace.
- Фиксы муралов отключены (решение 03.12, вариант A): победа во всех режимах по подсказкам, конкретные ошибки в муралах не подсвечиваются. Флаг — `MURAL_GIVENS_ENABLED` в `src/lib/mural-givens.ts` (сейчас `false`). Данные в `src/lib/mural-givens.ts` и `npm run givens` не удалять — это резерв; включать обратно только по решению владельца.
- Донаты — только разовые: карта через внешнюю ссылку (`NEXT_PUBLIC_DONATE_URL`) и статические QR СБП (`public/donate/sbp-qr.png` — СберБанк, `public/donate/ozon-qr.png` — Ozon Банк), без платёжных форм и хранения карт. QR должен быть многоразовым, без фиксированной суммы. Цели сбора, счётчики, подписки и бонусы не добавлять.
- При изменении localStorage, донатов, аналитики или аккаунтов обновлять `/privacy/` (`src/components/PrivacyView.tsx`).
- Бэкенд и синхронизация включаются только через `NEXT_PUBLIC_API_URL`; без неё кабинет остаётся локальным. Схема — `BACKEND.md`.
- Несекретные параметры сервера и DNS вести в `INFRASTRUCTURE.md`; пароли, приватные ключи и API-токены туда не записывать.
- Оценки картин личные: `nonogram:rating:<id>`, в админку не выводятся; общий рейтинг требует бэкенда.
- При замене рисунка у существующей картины поднимать `art` в `mural.json`; прогресс хранит подпись решения, старые записи без подписи отбрасываются для изменённых картин.
- Картинка мурала: объект 40–60% кадра (портрет до 70%), кадр заполнен — фон-узор или плотная обрезка; туши 45–55%, только ч/б без сглаживания, 3–8 серий в строке/столбце (однородные ≤30); размер — под сюжет, стороны кратны 10, обычно 100–150 по большей стороне. У человека важны черты лица (глаза, брови, рот), у остальных сюжетов — контур и силуэт, лишняя штриховка убирается. Из фото выделить главный объект, лишний фон и мелкий шум отбросить. Готовая картинка-кроссворд принимается как есть: без обрезки и масштабирования, размеры сохраняются; у новых картин стороны кратны 10 (у старых допускается 5); мурал может быть неквадратным, превью и просмотр держат его пропорции.

- Новая картина: источник только CC0/public domain, автор и лицензия — в `SOURCE.md`; сначала 10 ч/б вариантов в `murals/<id>/variants/`, владелец утверждает финальный вариант, затем `image.png`; размер переменный, стороны кратны 10 (обычно 100–150 по большей стороне); папка `variants/` не коммитится; фиксы по умолчанию не добавлять.
- У каждой картины обязателен `release` в `mural.json` (`YYYY-MM`). Коллекция группируется по месяцам: последний открыт, старые свёрнуты, раскрытые месяцы хранятся в `nonogram:mural-months`.
- Название картины до сборки — только `jp`; после сборки — `ru` или `en` по языку интерфейса. Правило действует на странице, в карточке и в кабинете (оба списка).
- Сайт живёт на `https://nonogramka.ru` (VPS), API — на `https://api.nonogramka.ru` (PocketBase за Caddy). GitHub Pages — только страница-редирект на домен, копии сайта там нет. Параметры — `INFRASTRUCTURE.md`, запуск — `deploy/README.md`.
- Схема PocketBase меняется только миграцией в `pb_migrations/`, руками в админке — никогда: миграции применяются при старте сервиса и должны воспроизводить базу с нуля.
- Сборка под VPS: `NEXT_PUBLIC_BASE_PATH=""`, `NEXT_PUBLIC_SITE_URL=https://nonogramka.ru`, `NEXT_PUBLIC_API_URL=https://api.nonogramka.ru`; готовый `out/` заливается в `/var/www/nonogram`.
- Пароли, приватные ключи, пароли приложений и API-токены не попадают ни в репозиторий, ни в `INFRASTRUCTURE.md`, ни в чат.
