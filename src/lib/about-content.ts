export type AboutSection = {
  title: string;
  text: string;
};

export type AboutContent = {
  eyebrow: string;
  title: string;
  lead: string;
  sections: AboutSection[];
  donateNote: string;
  privacyLabel: string;
  privacyPath: string;
  email: string;
};

const EMAIL = "japcross@mail.ru";

const ru: AboutContent = {
  eyebrow: "О проекте",
  title: "О проекте",
  lead: "«Нонограм» — спокойные японские кроссворды без таймеров, рекламы и обязательной регистрации.",
  sections: [
    {
      title: "Что это",
      text: "Сайт с японскими кроссвордами: шесть обучающих головоломок 8×8–12×12 и коллекция больших картин, разбитых на сектора 5×5 и 10×10. Играть можно сразу, прогресс сохраняется в браузере.",
    },
    {
      title: "Как сделано",
      text: "Статический сайт на Next.js в эстетике рисовой бумаги и туши. Рисунки чёрно-белые, без полутонов: так клетка остаётся клеткой. Серверная часть — PocketBase в России, она нужна только для аккаунтов и синхронизации между устройствами.",
    },
    {
      title: "Кто делает",
      text: "Проект ведёт Илья Даньшин, адрес — nonogramka.ru. Это личная работа без рекламы, подписок и обязательных платежей.",
    },
    {
      title: "Обратная связь",
      text: "Ошибки, идеи и вопросы по данным — на почту japcross@mail.ru. Отвечаю не мгновенно, но читаю всё.",
    },
    {
      title: "Данные и приватность",
      text: "Прогресс хранится в браузере, аккаунт создаётся только по желанию. Политика конфиденциальности описывает, какие данные и зачем обрабатываются, и как удалить аккаунт.",
    },
  ],
  donateNote:
    "Донаты разовые и добровольные: карта ЮMoney и QR СБП. Платежи проходят на стороне банков, сайт не хранит данные карт.",
  privacyLabel: "Политика конфиденциальности",
  privacyPath: "/privacy/",
  email: EMAIL,
};

const en: AboutContent = {
  eyebrow: "About",
  title: "About the project",
  lead: "Nonogram is a quiet place for Japanese crosswords: no timers, no ads and no mandatory sign-up.",
  sections: [
    {
      title: "What it is",
      text: "A website with Japanese crosswords: six tutorial puzzles from 8×8 to 12×12 and a collection of large pictures split into 5×5 and 10×10 sectors. You can play right away and progress is kept in your browser.",
    },
    {
      title: "How it is made",
      text: "A static Next.js site in the spirit of rice paper and ink. The drawings are black and white without halftones, so a cell stays a cell. The backend is PocketBase hosted in Russia and is used only for accounts and syncing between devices.",
    },
    {
      title: "Who makes it",
      text: "The project is run by Ilya Danshin at nonogramka.ru. It is a personal work without ads, subscriptions or mandatory payments.",
    },
    {
      title: "Contact",
      text: "Bugs, ideas and data questions: japcross@mail.ru. I do not reply instantly, but I read everything.",
    },
    {
      title: "Data and privacy",
      text: "Progress lives in your browser and an account is optional. The privacy policy explains what data is processed, why, and how to delete an account.",
    },
  ],
  donateNote:
    "Donations are one-off and voluntary: a card via YooMoney and SBP QR codes. Payments happen on the bank side; the site never stores card data.",
  privacyLabel: "Privacy policy",
  privacyPath: "/privacy/",
  email: EMAIL,
};

export const aboutContent = { ru, en } as const;
