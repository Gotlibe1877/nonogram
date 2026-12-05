"use client";

import { DocumentTitle } from "@/components/DocumentTitle";
import { apiEnabled } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

const EMAIL = "japcross@mail.ru";

const content = {
  ru: {
    eyebrow: "Документы",
    title: "Конфиденциальность",
    lead: "Коротко: сайт статический, прогресс хранится в вашем браузере, платежи идут через банки, аналитика — без cookies.",
    updated: "Обновлено 5 декабря 2026 года.",
    sections: [
      {
        title: "Какие данные хранятся в браузере",
        text: "Сайт использует localStorage, чтобы не терять прогресс. Эти данные не отправляются на сервер проекта.",
        list: [
          "тема и язык интерфейса;",
          "прогресс головоломок, муралов и подсказок;",
          "лучшее время и личные оценки картин;",
          "выбранный аватар;",
          "отметка о входе в скрытую админку.",
        ],
        after: "Удалить эти данные можно очисткой данных сайта в браузере или кнопкой сброса прогресса.",
      },
      {
        title: "Донаты",
        text: "Донаты разовые и добровольные. Сайт не принимает карты и не хранит платёжные данные: кнопки открывают страницы ЮMoney, СберБанк Онлайн или Ozon Банка. Эти сервисы обрабатывают платёж по своим правилам и политикам конфиденциальности.",
      },
      {
        title: "Аналитика",
        text: "Если включён GoatCounter, браузер загружает скрипт с gc.zgo.at. Он считает просмотры страниц и событие устройства — телефон, планшет или компьютер. GoatCounter не использует cookies и не создаёт рекламный профиль; технические данные обрабатываются по правилам GoatCounter.",
        after: "Сейчас аналитика выключена, пока не задан код сайта.",
      },
      {
        title: "Хостинг",
        text: "Сайт размещён на GitHub Pages. GitHub может обрабатывать технические данные запроса — IP-адрес и user-agent — для выдачи страниц, по своей политике конфиденциальности.",
      },
      {
        title: "Аккаунты и облако",
        text: "Если включена облачная синхронизация, при регистрации на сервере хранятся email, хеш пароля, прогресс, подсказки, оценки и настройки. Эти данные нужны только для входа и синхронизации; мы не продаём их и не используем для рекламы.",
      },
      {
        title: "Чего на сайте нет",
        list: [
          "рекламы и рекламных cookies;",
          "продажи данных третьим лицам;",
          "аккаунтов и серверного хранения прогресса, пока облако выключено;",
          "скрытого сбора email или телефона.",
        ],
      },
      {
        title: "Связь",
        text: "По вопросам данных и удаления информации пишите на почту проекта.",
      },
    ],
    links: {
      goatcounter: "Политика GoatCounter",
      github: "Политика GitHub",
    },
    cloudOn: "Сейчас облачная синхронизация включена.",
    cloudOff: "Сейчас облачная синхронизация выключена.",

  },
  en: {
    eyebrow: "Documents",
    title: "Privacy",
    lead: "In short: this is a static site, progress stays in your browser, payments go through banks, analytics is cookie-less.",
    updated: "Updated 5 December 2026.",
    sections: [
      {
        title: "What is stored in your browser",
        text: "The site uses localStorage so progress is not lost. This data is not sent to the project server.",
        list: [
          "interface theme and language;",
          "puzzle, mural and hint progress;",
          "best times and personal picture ratings;",
          "the selected avatar;",
          "a sign-in mark for the hidden admin page.",
        ],
        after: "You can delete this data by clearing site data in your browser or using the progress reset button.",
      },
      {
        title: "Donations",
        text: "Donations are one-time and voluntary. The site does not accept cards or store payment data: buttons open YooMoney, SberBank Online or Ozon Bank pages. Those services process the payment under their own terms and privacy policies.",
      },
      {
        title: "Analytics",
        text: "If GoatCounter is enabled, the browser loads a script from gc.zgo.at. It counts page views and a device event — phone, tablet or desktop. GoatCounter does not use cookies or build an advertising profile; technical data is processed under GoatCounter's rules.",
        after: "Analytics is currently off until a site code is configured.",
      },
      {
        title: "Hosting",
        text: "The site is hosted on GitHub Pages. GitHub may process technical request data — IP address and user-agent — to serve pages, under its own privacy policy.",
      },
      {
        title: "Accounts and cloud",
        text: "If cloud sync is enabled, registration stores your email, password hash, progress, hints, ratings and settings on the server. This data is used only for sign-in and sync; we do not sell it or use it for advertising.",
      },
      {
        title: "What the site does not do",
        list: [
          "no ads or advertising cookies;",
          "no selling data to third parties;",
          "no accounts or server-side progress storage while cloud is off;",
          "no hidden collection of email or phone numbers.",
        ],
      },
      {
        title: "Contact",
        text: "For questions about data or deletion, email the project.",
      },
    ],
    links: {
      goatcounter: "GoatCounter privacy",
      github: "GitHub privacy",
    },
    cloudOn: "Cloud sync is currently enabled.",
    cloudOff: "Cloud sync is currently disabled.",

  },
} as const;

export function PrivacyView() {
  const { locale } = useI18n();
  const copy = content[locale];

  return (
    <section className="section wrap privacy">
      <DocumentTitle
        ru="Конфиденциальность — Нонограм"
        en="Privacy — Nonogram"
      />
      <div className="section__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true"></span>
            <span>{copy.eyebrow}</span>
          </p>
          <h1 className="section__title">{copy.title}</h1>
          <p className="section__lead">{copy.lead}</p>
        </div>
        <span className="section__kanji" aria-hidden="true">
          文
        </span>
      </div>

      <div className="privacy__body">
        {copy.sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {"text" in section ? <p>{section.text}</p> : null}
            {"list" in section ? (
              <ul>
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {"after" in section ? <p>{section.after}</p> : null}
            {section.title === "Связь" || section.title === "Contact" ? (
              <p>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </p>
            ) : null}
            {section.title === "Аналитика" || section.title === "Analytics" ? (
              <p className="privacy__links">
                <a
                  href="https://www.goatcounter.com/help/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {copy.links.goatcounter}
                </a>
              </p>
            ) : null}
            {section.title === "Хостинг" || section.title === "Hosting" ? (
              <p className="privacy__links">
                <a
                  href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {copy.links.github}
                </a>
              </p>
            ) : null}
            {section.title === "Аккаунты и облако" ||
            section.title === "Accounts and cloud" ? (
              <p className="privacy__links">
                {apiEnabled ? copy.cloudOn : copy.cloudOff}
              </p>
            ) : null}
          </section>
        ))}
        <p className="privacy__meta">{copy.updated}</p>
      </div>
    </section>
  );
}
