/// <reference path="../pb_data/types.d.ts" />

// Адрес сайта и письма для сброса пароля и подтверждения email.
migrate(
  (app) => {
    const settings = app.settings();
    settings.meta.appURL = "https://nonogramka.ru";
    settings.meta.senderName = "Нонограм";
    settings.meta.senderAddress = "noreply@nonogramka.ru";
    app.save(settings);

    const users = app.findCollectionByNameOrId("users");

    users.resetPasswordTemplate.subject = "Сброс пароля — Нонограм";
    users.resetPasswordTemplate.body = [
      "<p>Здравствуйте!</p>",
      "<p>Вы запросили новый пароль для аккаунта в «Нонограм».</p>",
      '<p><a href="{APP_URL}/reset-password/?token={TOKEN}">Задать новый пароль</a></p>',
      "<p>Если кнопка не открывается, скопируйте ссылку:</p>",
      "<p>{APP_URL}/reset-password/?token={TOKEN}</p>",
      "<p>Ссылка действует ограниченное время. Если вы не запрашивали сброс, просто проигнорируйте письмо — пароль останется прежним.</p>",
      "<p>— Нонограм</p>",
    ].join("\n");

    users.verificationTemplate.subject = "Подтверждение email — Нонограм";
    users.verificationTemplate.body = [
      "<p>Здравствуйте!</p>",
      "<p>Подтвердите адрес электронной почты для аккаунта в «Нонограм».</p>",
      '<p><a href="{APP_URL}/verify-email/?token={TOKEN}">Подтвердить email</a></p>',
      "<p>Если кнопка не открывается, скопируйте ссылку:</p>",
      "<p>{APP_URL}/verify-email/?token={TOKEN}</p>",
      "<p>Если вы не регистрировались, просто проигнорируйте письмо.</p>",
      "<p>— Нонограм</p>",
    ].join("\n");

    users.confirmEmailChangeTemplate.subject = "Новый email — Нонограм";
    users.confirmEmailChangeTemplate.body = [
      "<p>Здравствуйте!</p>",
      "<p>Подтвердите смену адреса электронной почты.</p>",
      "<p>{APP_URL}/_/#/auth/confirm-email-change/{TOKEN}</p>",
      "<p>— Нонограм</p>",
    ].join("\n");

    app.save(users);
  },
  (app) => {
    const settings = app.settings();
    settings.meta.appURL = "http://localhost:8090";
    settings.meta.senderName = "Support";
    settings.meta.senderAddress = "support@example.com";
    app.save(settings);
  },
);
