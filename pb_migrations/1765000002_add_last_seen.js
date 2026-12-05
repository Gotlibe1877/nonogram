/// <reference path="../pb_data/types.d.ts" />

// Отметка последней активности: по ней удаляются аккаунты, в которые не входили год.
migrate(
  (app) => {
    const users = app.findCollectionByNameOrId("users");

    if (!users.fields.getByName("lastSeenAt")) {
      users.fields.add(new DateField({ name: "lastSeenAt", required: false }));
    }

    app.save(users);
  },
  (app) => {
    const users = app.findCollectionByNameOrId("users");
    users.fields.removeByName("lastSeenAt");
    app.save(users);
  },
);
