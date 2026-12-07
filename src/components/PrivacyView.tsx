"use client";

import { DocumentTitle } from "@/components/DocumentTitle";
import { apiEnabled } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

const EMAIL = "japcross@mail.ru";

const content = {
  ru: {
    eyebrow: "Документы",
    title: "Конфиденциальность",
    lead: "Коротко: сайт статический, прогресс хранится в вашем браузере, платежи идут через банки, аналитика — только с вашего согласия.",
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
          "согласие на аналитику;",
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
        text: "Сайт может использовать Яндекс.Метрику: она считает просмотры, использует cookies и может записывать клики, прокрутку и поведение на странице (Вебвизор), чтобы показать владельцу, какими страницами пользуются. Метрика загружается только после нажатия «Разрешить аналитику»; отказ не мешает играть и означает, что счётчик не загружается.",
        after: "Решение хранится в браузере (nonogram:analytics-consent) и сбрасывается очисткой данных сайта. Отказаться можно в любой момент — на игру это не влияет.",
      },
      {
        title: "Хостинг",
        text: "Сайт и серверная часть размещены на сервере в России (Рег.облако). Сервер обрабатывает технические данные запроса — IP-адрес и user-agent — чтобы выдать страницу и обеспечить вход в аккаунт. Старый адрес на GitHub Pages теперь только перенаправляет на основной домен. Сервер ведёт технические логи запросов — IP-адрес, user-agent и адрес страницы — и хранит их до 7 дней для безопасности и обезличенной статистики посещений.",
      },
      {
        title: "Аккаунты и облако",
        text: "Аккаунт создаётся по желанию. На сервере хранятся email, хеш пароля, прогресс, подсказки, оценки и настройки — только для входа и синхронизации между устройствами. Мы не продаём эти данные и не используем их для рекламы. Служебные письма (подтверждение адреса и сброс пароля) отправляются через Яндекс с адреса nonogramka@yandex.ru.",
      },
      {
        title: "Удаление аккаунта",
        text: "Удалить аккаунт можно самостоятельно в кабинете: кнопка «Удалить аккаунт», подтверждение паролем. Вместе с аккаунтом сразу удаляются облачный прогресс, подсказки, оценки, настройки и сам адрес. Локальный прогресс в браузере остаётся, если не поставить галочку «Удалить прогресс и из этого браузера».",
      },
      {
        title: "Срок хранения",
        text: "Аккаунт, в который не входили больше 12 месяцев, удаляется автоматически вместе с облачным прогрессом. Облачную копию можно скачать в кабинете кнопкой «Скачать из облака».",
      },
      {
        title: "Согласие",
        text: "Аккаунт создаётся только с вашего согласия: при регистрации нужно подтвердить согласие с этой политикой. Согласие можно отозвать в любой момент, удалив аккаунт.",
      },
      {
        title: "Чего на сайте нет",
        list: [
          "рекламы и рекламных cookies;",
          "продажи данных третьим лицам;",
          "скрытой регистрации: аккаунт появляется только после вашего решения;",
          "скрытого сбора email или телефона.",
        ],
      },
      {
        title: "Связь",
        text: "По вопросам данных и удаления информации пишите на почту проекта.",
      },
    ],
    links: {
      metrica: "Политика Яндекса",
      metricaOptOut: "Как отказаться от Метрики",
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
        text: "The site may use Yandex Metrica: it counts page views, uses cookies and can record clicks, scrolling and on-page behaviour (Webvisor) to show the owner which pages are used. Metrica loads only after you press “Allow analytics”; declining does not affect the game and means the counter never loads.",
        after: "The choice is stored in your browser (nonogram:analytics-consent) and is cleared with site data. You can opt out at any time; it does not affect play.",
      },
      {
        title: "Hosting",
        text: "The site and backend run on a server in Russia (Reg.cloud). The server processes technical request data — IP address and user-agent — to serve pages and support account sign-in. The old GitHub Pages address now only redirects to the main domain. The server keeps technical request logs — IP address, user-agent and page address — for up to 7 days for security and aggregated visit statistics.",
      },
      {
        title: "Accounts and cloud",
        text: "An account is optional. The server stores your email, password hash, progress, hints, ratings and settings only for sign-in and cross-device sync. We do not sell this data or use it for advertising. Service emails (address verification and password reset) are sent through Yandex from nonogramka@yandex.ru.",
      },
      {
        title: "Deleting an account",
        text: "You can delete your account yourself in the account area: the “Delete account” button, confirmed with your password. The account, cloud progress, hints, ratings, settings and the email address are removed immediately. Progress in this browser stays unless you tick “Also erase progress in this browser”.",
      },
      {
        title: "Retention",
        text: "An account with no sign-in for more than 12 months is deleted automatically along with its cloud progress. You can download a cloud copy in the account area with the “Download cloud copy” button.",
      },
      {
        title: "Consent",
        text: "An account is created only with your consent: registration requires accepting this policy. You can withdraw consent at any time by deleting the account.",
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
      metrica: "Yandex privacy policy",
      metricaOptOut: "How to opt out of Metrica",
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
                  href="https://yandex.ru/legal/confidential/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {copy.links.metrica}
                </a>
                {" · "}
                <a
                  href="https://yandex.ru/support/metrica/general/opt-out.html"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {copy.links.metricaOptOut}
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
