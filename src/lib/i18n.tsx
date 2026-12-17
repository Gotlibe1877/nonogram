"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Locale = "ru" | "en";

const ru = {
  "brand": "Нонограм",
  "brand.kana": "ののぐらむ",
  "nav.label": "Основная навигация",
  "nav.puzzles": "Головоломки",
  "nav.how": "Как играть",
  "nav.about": "О проекте",
  "nav.account": "Кабинет",

  "account.eyebrow": "Ваш прогресс",
  "account.title": "Личный кабинет",
  "account.lead":
    "Пока это локальный профиль: прогресс хранится в этом браузере. Вход и синхронизация появятся на следующем этапе.",
  "account.local": "Локально",
  "account.cloud": "Облако",
  "account.cloud.lead":
    "Войдите, чтобы синхронизировать прогресс между устройствами. Играть можно и без входа.",
  "account.cloud.login": "Вход",
  "account.cloud.register": "Регистрация",
  "account.cloud.email": "Email",
  "account.cloud.password": "Пароль",
  "account.cloud.loginAction": "Войти",
  "account.cloud.registerAction": "Создать аккаунт",
  "account.cloud.logout": "Выйти",
  "account.cloud.sync": "Синхронизировать",
  "account.cloud.syncing": "Синхронизация…",
  "account.cloud.synced": "Прогресс синхронизирован.",
  "account.cloud.error": "Не удалось синхронизировать. Попробуйте ещё раз.",
  "account.cloud.authError": "Не удалось войти. Проверьте email и пароль.",
  "account.cloud.emailError": "Введите корректный email.",
  "account.cloud.passwordError": "Пароль должен быть не короче 8 символов.",
  "account.cloud.forgot": "Забыли пароль?",
  "account.cloud.resetLead":
    "Укажите email аккаунта — пришлём ссылку для нового пароля.",
  "account.cloud.resetAction": "Отправить ссылку",
  "account.cloud.resetSent":
    "Если такой email зарегистрирован, письмо отправлено. Проверьте почту и папку «Спам».",
  "account.cloud.resetError": "Не удалось отправить письмо. Попробуйте позже.",
  "account.cloud.verifySent":
    "Аккаунт создан. Проверьте почту и подтвердите адрес — так его не сможет занять кто-то другой.",
  "account.cloud.export": "Скачать из облака",
  "account.cloud.exportDone": "Файл с облачным прогрессом сохранён.",
  "account.cloud.exportEmpty": "В облаке пока нет прогресса.",
  "account.cloud.exportError": "Не удалось скачать облачный прогресс.",
  "account.cloud.delete": "Удалить аккаунт",
  "account.cloud.deleteLead":
    "Аккаунт и облачный прогресс удаляются навсегда. Отменить это нельзя.",
  "account.cloud.deletePassword": "Пароль для подтверждения",
  "account.cloud.deleteLocal": "Удалить прогресс и из этого браузера",
  "account.cloud.deleteAction": "Удалить навсегда",
  "account.cloud.deleteCancel": "Отмена",
  "account.cloud.deleteDone": "Аккаунт удалён. Локальный прогресс сохранён, если вы его не удаляли.",
  "account.cloud.deleteError": "Не удалось удалить аккаунт. Попробуйте ещё раз.",
  "account.cloud.deleteWrongPassword": "Неверный пароль.",
  "account.cloud.consent": "Я согласен с",
  "account.cloud.policy": "политикой конфиденциальности",
  "account.cloud.consentError": "Подтвердите согласие с политикой конфиденциальности.",
  "account.cloud.backToLogin": "Вернуться ко входу",

  "reset.eyebrow": "Восстановление",
  "reset.title": "Новый пароль",
  "reset.lead": "Придумайте новый пароль для входа в кабинет.",
  "reset.password": "Новый пароль",
  "reset.confirm": "Повторите пароль",
  "reset.submit": "Сохранить пароль",
  "reset.saving": "Сохраняем…",
  "reset.success": "Пароль обновлён. Теперь можно войти.",
  "reset.error": "Ссылка не подошла или устарела. Запросите новую.",
  "reset.mismatch": "Пароли не совпадают.",
  "reset.tooShort": "Пароль должен быть не короче 8 символов.",
  "reset.noToken": "В ссылке нет токена. Запросите письмо ещё раз.",
  "reset.toAccount": "Перейти в кабинет",

  "verify.eyebrow": "Подтверждение",
  "verify.title": "Подтверждение email",
  "verify.lead": "Проверяем ссылку из письма. Ничего нажимать не нужно.",
  "verify.checking": "Проверяем ссылку…",
  "verify.success": "Email подтверждён. Спасибо!",
  "verify.error": "Ссылка не подошла или устарела. Запросите новую в кабинете.",
  "verify.noToken": "В ссылке нет токена.",
  "verify.toAccount": "Перейти в кабинет",
  "account.avatar": "Аватар",
  "account.avatar.lead":
    "Выберите образ для профиля. Позже он будет привязан к аккаунту.",
  "account.avatar.clear": "Без аватара",
  "account.loading": "Загружаем прогресс…",
  "account.stat.sectors": "Секторов собрано",
  "account.stat.murals": "Картин собрано",
  "account.stat.hints": "Подсказок муралов",
  "account.progress": "Прогресс",
  "account.progress.lead": "Большие картины и прогресс по секторам.",
  "account.murals": "Муралы",
  "account.ink": "Тушь",
  "account.assembled": "Собрана",
  "account.notAssembled": "Не собрана",
  "account.hints": "Подсказки",
  "account.hints.lead": "Три на картинку, одна возвращается каждые 30 минут.",
  "account.hints.left": "Осталось",
  "account.hints.next": "Следующая через",
  "account.hints.full": "Полный запас",
  "account.hints.used": "Истрачено",
  "account.hints.mural":
    "Подсказки мурала общие для 5×5, 10×10 и режима «Целиком».",
  "account.settings": "Настройки",
  "account.settings.language": "Язык",
  "account.settings.theme": "Тема",
  "account.settings.light": "Светлая",
  "account.settings.dark": "Тёмная",
  "account.settings.reset": "Сбросить прогресс",
  "account.settings.resetAction": "Сбросить",
  "account.settings.resetText":
    "Удалить решения, рекорды и подсказки в этом браузере. Язык и тема останутся.",
  "account.settings.confirm": "Сбросить прогресс без возможности вернуть?",
  "account.settings.confirmYes": "Да, сбросить",
  "account.cancel": "Отмена",
  "account.resetDone": "Прогресс сброшен.",
  "account.storageError": "Не удалось изменить данные в этом браузере.",
  "account.data": "Данные",
  "account.data.lead": "Сохраните прогресс в файл или восстановите из копии.",
  "account.data.export": "Экспорт",
  "account.data.import": "Импорт",
  "account.data.exported": "Файл сохранён.",
  "account.data.importReady": "Файл проверен. Заменить текущий прогресс?",
  "account.data.importConfirm": "Заменить прогресс",
  "account.data.importDone": "Прогресс восстановлен.",
  "account.data.error":
    "Не удалось прочитать файл. Нужен JSON, сохранённый на этом сайте.",
  "account.data.note":
    "Импорт заменяет решения, рекорды, подсказки и аватар; язык и тема не меняются.",
  "account.sync": "Аккаунт и синхронизация",
  "account.sync.text":
    "Следующий этап: вход по email и Google, облачная копия и общий прогресс на всех устройствах.",
  "account.sync.soon": "Скоро",

  "hero.eyebrow": "Бесплатно и без регистрации",
  "hero.title1": "Японские",
  "hero.title2a": "кроссворды ",
  "hero.title2b": "онлайн",
  "hero.lead":
    "Клетки, тушь и тишина. Короткие головоломки на десять минут и большие картины из секторов — без регистрации, таймеров и спешки.",
  "hero.cta": "Начать с журавля",
  "hero.cta2": "Как это устроено",

  "stats.art": "обучающих",
  "stats.size": "клеток в ряд",
  "stats.level": "уровня",

  "painting.alt":
    "Акварель: самурай в доспехах и девушка в кимоно среди цветущей сакуры, пагода и тории",
  "painting.caption": "весенний сад",
  "painting.medium": "акварель",

  "gate.ask": "Хочешь попробовать?",
  "gate.hint":
    "Шесть маленьких картин, чтобы освоиться. Остальные — в «Головоломках».",
  "filter.label": "Фильтр по размеру",
  "filter.all": "Все",

  "diff.easy": "лёгкая",
  "diff.medium": "средняя",
  "diff.hard": "сложная",

  "how.eyebrow": "Три движения кисти",
  "how.title": "Как играть",
  "how.lead":
    "Правила умещаются в одну фразу: числа говорят, сколько клеток закрашено подряд.",
  "how.1.title": "Прочтите числа",
  "how.1.alt":
    "Схема: подсказка 3 и 2 — три закрашенные клетки, пропуск и ещё две закрашенные.",
  "how.1.text":
    "Числа у строки или столбца — это длины групп тёмных клеток по порядку. Между группами всегда есть хотя бы одна пустая клетка.",
  "how.2.title": "Закрасьте группы",
  "how.2.alt":
    "Схема: подсказка 7 — две крайние расстановки группы, четыре общие клетки закрашены.",
  "how.2.text":
    "Считайте от краёв, отмечайте пересечения и постепенно сужайте варианты. Тушь не ошибается — ошибается рука.",
  "how.3.title": "Отметьте пустое",
  "how.3.alt":
    "Схема: подсказка 3 и 2 — закрашенные клетки и крестики в пустых.",
  "how.3.text":
    "Ставьте крестики там, где клетка точно остаётся пустой. Так доска сама подсказывает следующий ход.",

  "how.note.text":
    "Те же три правила действуют и для столбцов: числа над доской задают группы сверху вниз — так же, как числа слева задают их для строк.",

  "puzzle.back": "К обучению",
  "puzzle.eyebrow": "Головоломка",
  "puzzle.tool.fill": "Тушь",
  "puzzle.tool.cross": "Крестик",
  "puzzle.tool.erase": "Ластик",
  "puzzle.tools": "Инструменты",
  "puzzle.undo": "Отменить",
  "puzzle.clear": "Очистить",
  "puzzle.hint": "Подсказка",
  "puzzle.hintIn": "через",
  "puzzle.hintEmpty": "Нет подсказок",
  "puzzle.pause": "Пауза",
  "puzzle.resume": "Продолжить",
  "puzzle.paused": "Доска спрятана",
  "puzzle.hints": "Подсказок",
  "puzzle.time": "Время",
  "puzzle.best": "Рекорд",
  "puzzle.best.none": "—",
  "puzzle.solved": "Решено",
  "puzzle.board": "Поле головоломки",
  "puzzle.row": "Строка",
  "puzzle.col": "столбец",
  "puzzle.cell.filled": "закрашено",
  "puzzle.cell.empty": "пусто",
  "puzzle.cell.cross": "крестик",
  "puzzle.win.title": "Картина готова",
  "puzzle.win.text":
    "Все клетки на месте. Тушь легла ровно — можно выдохнуть и выбрать следующую гравюру.",
  "puzzle.win.time": "Ваше время",
  "puzzle.win.record": "Новый рекорд",
  "puzzle.win.again": "Заново",
  "puzzle.win.gallery": "Другая картина",
  "puzzle.win.close": "Закрыть",
  "puzzle.error.title": "В решении есть ошибка",
  "puzzle.error.text":
    "Все клетки отмечены, но картина не сходится с подсказками. Показать клетки, которые расходятся?",
  "puzzle.error.show": "Показать ошибки",
  "puzzle.error.later": "Позже",
  "puzzle.error.bar": "В решении есть ошибка.",
  "puzzle.error.hint":
    "Киноварью отмечены клетки, которые не сходятся с картиной.",

  "puzzle.tip":
    "Тяните мышью или пальцем, чтобы закрасить несколько клеток. Правый клик ставит крестик; с клавиатуры работают стрелки, пробел и X.",

  "notFound.eyebrow": "Путь не найден",
  "notFound.title": "Страница не найдена",
  "notFound.lead": "Такой картины здесь нет. Возможно, она ещё не написана.",
  "notFound.back": "На главную",
  "rating.label": "Нравится",
  "rating.none": "Без оценки",
  "mural.eyebrow": "Большая картина",
  "mural.back": "К головоломкам",
  "mural.lead":
    "Одна картина, много секторов. Решайте по частям — прогресс общий для всех размеров.",
  "mural.mode": "Размер сектора",
  "mural.scrollHint": "Карту можно прокручивать вбок",
  "mural.progress": "Собрано",
  "mural.of": "из",
  "mural.sectors": "секторов",
  "mural.open": "Открыть сектор",
  "mural.sector": "Сектор",
  "mural.solvedSector": "Сектор решён",
  "mural.emptySector": "Пустой сектор, решать нечего",
  "mural.toMap": "К картине",
  "mural.close": "Закрыть",
  "mural.done": "Картина собрана",
  "mural.done.text": "Все сектора на месте — можно смотреть целиком.",
  "mural.view": "Смотреть картину",
  "mural.error": "В секторе есть ошибка.",
  "mural.full": "Целиком",
  "mural.fullLead":
    "Вся картина на одном поле. Подсказки общие для всех режимов.",
  "mural.fullError": "В картине есть ошибка.",
  "mural.zoomIn": "Приблизить",
  "mural.zoomOut": "Отдалить",
  "mural.fit": "Вписать",
  "mural.canvasHint":
    "Колесо мыши — масштаб, полосы — панорама. С клавиатуры: стрелки — клетка, пробел — тушь, X — крестик, Backspace — очистка.",
  "mural.hints": "Подсказки",
  "mural.catalog.cta": "Собрать картину",

  "training.eyebrow": "Обучение",
  "training.title": "Начните с малого",
  "training.lead":
    "Шесть маленьких картин, чтобы освоиться. Остальные — в разделе «Головоломки».",

  "collection.eyebrow": "Собрание картин",
  "collection.title": "Головоломки",
  "collection.lead": "Большие картины. Коллекция пополняется со временем.",
  "collection.pictures": "Картин",
  "collection.solved": "Собрано",
  "collection.soon": "Скоро",
  "collection.soonText": "Новые картины появятся позже",

  "about.title": "О проекте",
  "about.haiku1": "Тушь на бумаге.",
  "about.haiku2": "Из пустых клеток — сад.",
  "about.haiku3": "Вместе теплее.",
  "about.text":
    "Меня зовут Даньшин Илья. Я люблю японские кроссворды (нонограммы) и в этом проекте хочу объединить любителей этого хобби.",
  "about.more": "Подробнее о проекте",
  "about.signature": "Искренне ваш, Даньшин И. М.",

  "donate.label": "Поддержать",
  "donate.aria": "Открыть окно поддержки проекта",
  "donate.note":
    "Проект живёт на добровольные разовые донаты. Все картины и режимы остаются бесплатными.",
  "donate.dialogTitle": "Поддержать проект",
  "donate.dialogLead":
    "Выберите удобный способ. Донат разовый, все картины и режимы остаются бесплатными.",
  "donate.cardTab": "Картой / ЮMoney",
  "donate.sbpTab": "СБП по QR",
  "donate.cardLead":
    "Перевод на визитку ЮMoney. Откроется в новой вкладке.",
  "donate.cardAction": "Перейти к оплате",
  "donate.sbpLead":
    "Откройте приложение банка, выберите СБП и отсканируйте QR. Сумму можно указать любую.",
  "donate.sbpStep1": "Откройте приложение банка.",
  "donate.sbpStep2": "Выберите СБП и сканирование QR.",
  "donate.sbpStep3": "Введите сумму и подтвердите перевод.",
  "donate.sbpAlt": "QR-код для перевода по СБП",
  "donate.bank.sber": "СберБанк",
  "donate.bank.ozon": "Ozon Банк",
  "donate.openSber": "Открыть в СберБанк Онлайн",
  "donate.openOzon": "Открыть в Ozon Банк",
  "donate.close": "Закрыть",

  "quote": (
    <>
      Пустая клетка — <span>тоже часть картины.</span>
      <br />
      Не спешите: тушь ляжет сама.
    </>
  ),

  "footer.about":
    "Спокойные японские кроссворды. Без таймеров на виду, без рекламы и без спешки.",
  "footer.play": "Играть",
  "footer.more": "Ещё",
  "footer.crosswords": "Японские кроссворды",
  "footer.vk": "ВКонтакте",
  "footer.max": "Канал в MAX",
  "footer.ok": "Группа в ОК",
  "analytics.noticeTitle": "Аналитика",
  "analytics.notice":
    "Разрешить Яндекс.Метрику? Она использует cookies и помогает понять, какими страницами пользуются. Без согласия счётчик не загружается.",
  "analytics.accept": "Разрешить аналитику",
  "analytics.decline": "Только необходимое",
  "footer.privacy": "Конфиденциальность",
  "footer.top": "Наверх",
  "footer.copy": "© 2026 Нонограм · сделано неспешно",

  "theme.toLight": "Включить светлую тему",
  "theme.toDark": "Включить тёмную тему",
  "lang.label": "Язык интерфейса",
} satisfies Record<string, ReactNode>;

export type MessageKey = keyof typeof ru;

const en: Record<MessageKey, ReactNode> = {
  "brand": "Nonogram",
  "brand.kana": "ののぐらむ",
  "nav.label": "Main navigation",
  "nav.puzzles": "Puzzles",
  "nav.how": "How to play",
  "nav.about": "About",
  "nav.account": "Account",

  "account.eyebrow": "Your progress",
  "account.title": "Your account",
  "account.lead":
    "This is a local profile for now: progress lives in this browser. Sign-in and sync are coming next.",
  "account.local": "Local",
  "account.cloud": "Cloud",
  "account.cloud.lead":
    "Sign in to sync progress between devices. You can still play without an account.",
  "account.cloud.login": "Sign in",
  "account.cloud.register": "Register",
  "account.cloud.email": "Email",
  "account.cloud.password": "Password",
  "account.cloud.loginAction": "Sign in",
  "account.cloud.registerAction": "Create account",
  "account.cloud.logout": "Sign out",
  "account.cloud.sync": "Sync",
  "account.cloud.syncing": "Syncing…",
  "account.cloud.synced": "Progress synced.",
  "account.cloud.error": "Could not sync. Try again.",
  "account.cloud.authError": "Could not sign in. Check your email and password.",
  "account.cloud.emailError": "Enter a valid email.",
  "account.cloud.passwordError": "Password must be at least 8 characters.",
  "account.cloud.forgot": "Forgot your password?",
  "account.cloud.resetLead":
    "Enter your account email and we will send a link to set a new password.",
  "account.cloud.resetAction": "Send link",
  "account.cloud.resetSent":
    "If this email is registered, the message is on its way. Check your inbox and spam folder.",
  "account.cloud.resetError": "Could not send the email. Try again later.",
  "account.cloud.verifySent":
    "Account created. Check your inbox and verify the address so nobody else can claim it.",
  "account.cloud.export": "Download cloud copy",
  "account.cloud.exportDone": "Cloud progress saved to a file.",
  "account.cloud.exportEmpty": "No cloud progress yet.",
  "account.cloud.exportError": "Could not download cloud progress.",
  "account.cloud.delete": "Delete account",
  "account.cloud.deleteLead":
    "The account and cloud progress are deleted forever. This cannot be undone.",
  "account.cloud.deletePassword": "Password to confirm",
  "account.cloud.deleteLocal": "Also erase progress in this browser",
  "account.cloud.deleteAction": "Delete permanently",
  "account.cloud.deleteCancel": "Cancel",
  "account.cloud.deleteDone": "Account deleted. Local progress is kept unless you erased it.",
  "account.cloud.deleteError": "Could not delete the account. Try again.",
  "account.cloud.deleteWrongPassword": "Wrong password.",
  "account.cloud.consent": "I agree to the",
  "account.cloud.policy": "privacy policy",
  "account.cloud.consentError": "Please accept the privacy policy.",
  "account.cloud.backToLogin": "Back to sign in",

  "reset.eyebrow": "Recovery",
  "reset.title": "New password",
  "reset.lead": "Choose a new password for your account.",
  "reset.password": "New password",
  "reset.confirm": "Repeat password",
  "reset.submit": "Save password",
  "reset.saving": "Saving…",
  "reset.success": "Password updated. You can sign in now.",
  "reset.error": "This link is invalid or expired. Request a new one.",
  "reset.mismatch": "Passwords do not match.",
  "reset.tooShort": "Password must be at least 8 characters.",
  "reset.noToken": "The link has no token. Request a new email.",
  "reset.toAccount": "Go to account",

  "verify.eyebrow": "Verification",
  "verify.title": "Email verification",
  "verify.lead": "Checking the link from your email. Nothing to click.",
  "verify.checking": "Checking the link…",
  "verify.success": "Email verified. Thank you!",
  "verify.error": "This link is invalid or expired. Request a new one in your account.",
  "verify.noToken": "The link has no token.",
  "verify.toAccount": "Go to account",
  "account.avatar": "Avatar",
  "account.avatar.lead":
    "Choose an image for your profile. Later it will be linked to your account.",
  "account.avatar.clear": "No avatar",
  "account.loading": "Loading progress…",
  "account.stat.sectors": "Sectors solved",
  "account.stat.murals": "Murals completed",
  "account.stat.hints": "Mural hints used",
  "account.progress": "Progress",
  "account.progress.lead": "Large pictures and sector progress.",
  "account.murals": "Murals",
  "account.ink": "Ink",
  "account.assembled": "Completed",
  "account.notAssembled": "Not completed",
  "account.hints": "Hints",
  "account.hints.lead": "Three per picture, one returns every 30 minutes.",
  "account.hints.left": "Left",
  "account.hints.next": "Next in",
  "account.hints.full": "Full stock",
  "account.hints.used": "Used",
  "account.hints.mural":
    "Mural hints are shared across 5×5, 10×10 and the full picture.",
  "account.settings": "Settings",
  "account.settings.language": "Language",
  "account.settings.theme": "Theme",
  "account.settings.light": "Light",
  "account.settings.dark": "Dark",
  "account.settings.reset": "Reset progress",
  "account.settings.resetAction": "Reset",
  "account.settings.resetText":
    "Delete solutions, records and hints in this browser. Language and theme stay.",
  "account.settings.confirm": "Reset progress permanently?",
  "account.settings.confirmYes": "Yes, reset",
  "account.cancel": "Cancel",
  "account.resetDone": "Progress reset.",
  "account.storageError": "Could not change data in this browser.",
  "account.data": "Data",
  "account.data.lead": "Save progress to a file or restore from a copy.",
  "account.data.export": "Export",
  "account.data.import": "Import",
  "account.data.exported": "File saved.",
  "account.data.importReady": "File checked. Replace current progress?",
  "account.data.importConfirm": "Replace progress",
  "account.data.importDone": "Progress restored.",
  "account.data.error":
    "Could not read the file. Use a JSON file exported from this site.",
  "account.data.note":
    "Import replaces solutions, records, hints and the avatar; language and theme stay.",
  "account.sync": "Account and sync",
  "account.sync.text":
    "Next: email and Google sign-in, cloud backup and progress across devices.",
  "account.sync.soon": "Soon",

  "hero.eyebrow": "Free, no sign-up",
  "hero.title1": "Japanese",
  "hero.title2a": "crosswords ",
  "hero.title2b": "online",
  "hero.lead":
    "Cells, ink and quiet. Ten-minute puzzles and large pictures split into sectors — no sign-up, no timers, no rush.",
  "hero.cta": "Start with the crane",
  "hero.cta2": "How it works",

  "stats.art": "training prints",
  "stats.size": "cells per side",
  "stats.level": "levels",

  "painting.alt":
    "Watercolour: a samurai in armour and a woman in a kimono among blossoming sakura, a pagoda and a torii gate",
  "painting.caption": "spring garden",
  "painting.medium": "watercolour",

  "gate.ask": "Want to try?",
  "gate.hint":
    "Six small pictures to get comfortable. The rest are in Puzzles.",
  "filter.label": "Filter by size",
  "filter.all": "All",

  "diff.easy": "easy",
  "diff.medium": "medium",
  "diff.hard": "hard",

  "how.eyebrow": "Three brush strokes",
  "how.title": "How to play",
  "how.lead":
    "The rules fit in one sentence: numbers say how many cells are filled in a row.",
  "how.1.title": "Read the numbers",
  "how.1.alt":
    "Diagram: clues 3 and 2 — three filled cells, a gap and two more filled cells.",
  "how.1.text":
    "Numbers by a row or column are the lengths of dark groups in order. Groups are always separated by at least one empty cell.",
  "how.2.title": "Fill the groups",
  "how.2.alt":
    "Diagram: clue 7 — the two extreme placements of the group, with four shared cells filled.",
  "how.2.text":
    "Count from the edges, mark overlaps and narrow the options. Ink never errs — the hand does.",
  "how.3.title": "Mark the empty",
  "how.3.alt":
    "Diagram: clues 3 and 2 — filled cells and crosses in the empty ones.",
  "how.3.text":
    "Cross out cells that must stay empty. The board starts suggesting the next move.",

  "how.note.text":
    "The same three rules work for columns: the numbers above the board set groups from top to bottom, just as the numbers on the left do for rows.",

  "puzzle.back": "Back to training",
  "puzzle.eyebrow": "Puzzle",
  "puzzle.tool.fill": "Ink",
  "puzzle.tool.cross": "Cross",
  "puzzle.tool.erase": "Eraser",
  "puzzle.tools": "Tools",
  "puzzle.undo": "Undo",
  "puzzle.clear": "Clear",
  "puzzle.hint": "Hint",
  "puzzle.hintIn": "in",
  "puzzle.hintEmpty": "No hints",
  "puzzle.pause": "Pause",
  "puzzle.resume": "Resume",
  "puzzle.paused": "Board hidden",
  "puzzle.hints": "Hints",
  "puzzle.time": "Time",
  "puzzle.best": "Best",
  "puzzle.best.none": "—",
  "puzzle.solved": "Solved",
  "puzzle.board": "Puzzle board",
  "puzzle.row": "Row",
  "puzzle.col": "column",
  "puzzle.cell.filled": "filled",
  "puzzle.cell.empty": "empty",
  "puzzle.cell.cross": "crossed",
  "puzzle.win.title": "The picture is ready",
  "puzzle.win.text":
    "Every cell is in place. The ink has settled — breathe out and pick the next print.",
  "puzzle.win.time": "Your time",
  "puzzle.win.record": "New record",
  "puzzle.win.again": "Play again",
  "puzzle.win.gallery": "Another picture",
  "puzzle.win.close": "Close",
  "puzzle.error.title": "There is a mistake",
  "puzzle.error.text":
    "Every cell is marked, but the picture does not match the clues. Show the cells that differ?",
  "puzzle.error.show": "Show mistakes",
  "puzzle.error.later": "Later",
  "puzzle.error.bar": "There is a mistake in the solution.",
  "puzzle.error.hint":
    "Cells that do not match the picture are marked in vermilion.",

  "puzzle.tip":
    "Drag with the mouse or a finger to fill several cells. Right click marks a cross; the keyboard uses arrows, Space and X.",

  "notFound.eyebrow": "Path not found",
  "notFound.title": "Page not found",
  "notFound.lead": "There is no such picture here. Maybe it has not been painted yet.",
  "notFound.back": "Back home",
  "rating.label": "Like",
  "rating.none": "Not rated",
  "mural.eyebrow": "Large picture",
  "mural.back": "Back to puzzles",
  "mural.lead":
    "One picture, many sectors. Solve it piece by piece — progress is shared across sizes.",
  "mural.mode": "Sector size",
  "mural.scrollHint": "Scroll the map sideways",
  "mural.progress": "Assembled",
  "mural.of": "of",
  "mural.sectors": "sectors",
  "mural.open": "Open sector",
  "mural.sector": "Sector",
  "mural.solvedSector": "Sector solved",
  "mural.emptySector": "Empty sector, nothing to solve",
  "mural.toMap": "Back to picture",
  "mural.close": "Close",
  "mural.done": "The picture is assembled",
  "mural.done.text": "Every sector is in place — view it as a whole.",
  "mural.view": "View the picture",
  "mural.error": "There is a mistake in this sector.",
  "mural.full": "Full picture",
  "mural.fullLead":
    "The whole picture on one board. Hints are shared across every mode.",
  "mural.fullError": "There is a mistake in the picture.",
  "mural.zoomIn": "Zoom in",
  "mural.zoomOut": "Zoom out",
  "mural.fit": "Fit",
  "mural.canvasHint":
    "Mouse wheel zooms, scrollbars pan. Keyboard: arrows move, Space fills, X crosses, Backspace clears.",
  "mural.hints": "Hints",
  "mural.catalog.cta": "Assemble the picture",

  "training.eyebrow": "Training",
  "training.title": "Start small",
  "training.lead":
    "Six small pictures to get comfortable. The rest are in Puzzles.",

  "collection.eyebrow": "The collection",
  "collection.title": "Puzzles",
  "collection.lead": "Large pictures. The collection grows over time.",
  "collection.pictures": "Pictures",
  "collection.solved": "Solved",
  "collection.soon": "Soon",
  "collection.soonText": "New pictures are on their way",

  "about.title": "About",
  "about.haiku1": "Ink on the paper.",
  "about.haiku2": "Empty cells turn into a garden.",
  "about.haiku3": "Warmer together.",
  "about.text":
    "My name is Ilya Danshin. I love Japanese crosswords (nonograms), and in this project I want to bring together fans of this hobby.",
  "about.more": "More about the project",
  "about.signature": "Sincerely yours, I. M. Danshin",

  "donate.label": "Support",
  "donate.aria": "Open the project support window",
  "donate.note":
    "The project runs on voluntary one-time donations. Every picture and mode stays free.",
  "donate.dialogTitle": "Support the project",
  "donate.dialogLead":
    "Choose a convenient method. Donations are one-time; every picture and mode stays free.",
  "donate.cardTab": "Card / YooMoney",
  "donate.sbpTab": "SBP QR",
  "donate.cardLead":
    "A transfer to the YooMoney card. It opens in a new tab.",
  "donate.cardAction": "Go to payment",
  "donate.sbpLead":
    "Open your bank app, choose SBP and scan the QR. You can enter any amount.",
  "donate.sbpStep1": "Open your bank app.",
  "donate.sbpStep2": "Choose SBP and scan the QR.",
  "donate.sbpStep3": "Enter the amount and confirm the transfer.",
  "donate.sbpAlt": "QR code for an SBP transfer",
  "donate.bank.sber": "SberBank",
  "donate.bank.ozon": "Ozon Bank",
  "donate.openSber": "Open in SberBank",
  "donate.openOzon": "Open in Ozon Bank",
  "donate.close": "Close",

  "quote": (
    <>
      An empty cell is <span>part of the picture too.</span>
      <br />
      Don&apos;t hurry: the ink will settle by itself.
    </>
  ),

  "footer.about":
    "Quiet Japanese puzzles. No timers in sight, no ads, no rush.",
  "footer.play": "Play",
  "footer.more": "More",
  "footer.crosswords": "Japanese crosswords",
  "footer.vk": "VK",
  "footer.max": "MAX channel",
  "footer.ok": "OK group",
  "analytics.noticeTitle": "Analytics",
  "analytics.notice":
    "Allow Yandex Metrica? It uses cookies and helps to see which pages are used. Without consent the counter does not load.",
  "analytics.accept": "Allow analytics",
  "analytics.decline": "Essential only",
  "footer.privacy": "Privacy",
  "footer.top": "Back to top",
  "footer.copy": "© 2026 Nonogram · made unhurriedly",

  "theme.toLight": "Switch to light theme",
  "theme.toDark": "Switch to dark theme",
  "lang.label": "Interface language",
};

const dictionaries: Record<Locale, Record<MessageKey, ReactNode>> = { ru, en };

type I18nValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey) => ReactNode;
};

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("ru");

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem("nonogram:locale");
    } catch {
      stored = null;
    }
    if (stored === "ru" || stored === "en") {
      setLocaleState(stored);
      document.documentElement.lang = stored;
    }
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem("nonogram:locale", next);
    } catch {
      /* localStorage может быть недоступен */
    }
  }, []);

  const t = useCallback(
    (key: MessageKey) => dictionaries[locale][key] ?? ru[key],
    [locale],
  );

  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used inside I18nProvider");
  }
  return context;
}
