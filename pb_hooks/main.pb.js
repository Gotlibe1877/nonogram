/// <reference path="../../pb_data/types.d.ts" />

console.log("[hooks] cleanup-inactive-users: ежедневно в 04:30");

// Удаляет аккаунты, в которые не входили больше года.
// lastSeenAt обновляет фронтенд при каждом входе и синхронизации.
cronAdd("cleanup-inactive-users", "30 4 * * *", () => {
  const cutoff = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000)
    .toISOString()
    .replace("T", " ");

  const records = $app.findRecordsByFilter(
    "users",
    "lastSeenAt != '' && lastSeenAt < {:cutoff}",
    "",
    500,
    0,
    { cutoff },
  );

  for (const record of records) {
    $app.delete(record);
  }

  if (records.length > 0) {
    console.log(
      "cleanup-inactive-users: удалено " + records.length + " аккаунтов",
    );
  }
});
