"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { withBase } from "@/lib/basePath";
import { MuralPreview } from "@/components/MuralPreview";
import {
  adminStorage,
  isAdminUnlocked,
  lockAdmin,
  unlockAdmin,
  verifyAdminPassword,
} from "@/lib/admin";
import { sectorDifficulty } from "@/lib/difficulty";
import type { Cell } from "@/lib/game";
import {
  isWholeBoardAvailable,
  muralStats,
  type MuralModeStats,
} from "@/lib/mural-stats";
import { murals, type Mural } from "@/lib/murals";
import { cluesFromRows, solve } from "@/lib/solver";

const STEP = 5;
const THRESHOLD = 128;
const CHUNK = 20;

function muralCells(mural: Mural): Cell[] {
  return mural.solution.flatMap((line) =>
    [...line].map((cell) => (cell === "#" ? 1 : 0) as Cell),
  );
}

function difficultyText(mode: MuralModeStats) {
  if (!mode.difficulty) return "—";
  const { min, max, average, hard } = mode.difficulty;
  return `${min}–${max} проходов, средняя ${average}; требуют перебора: ${hard}`;
}

export function AdminView() {
  const [unlocked, setUnlocked] = useState<boolean | null>(null);

  useEffect(() => {
    setUnlocked(isAdminUnlocked(adminStorage()));
  }, []);

  if (unlocked === null) {
    return (
      <section className="admin">
        <p className="admin__loading">Проверяем доступ…</p>
      </section>
    );
  }

  if (!unlocked) {
    return <AdminGate onUnlock={() => setUnlocked(true)} />;
  }

  return (
    <section className="admin">
      <header className="admin__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true"></span>
            Скрытая страница · не индексируется
          </p>
          <h1 className="admin__title">Админка</h1>
          <p className="admin__lead">
            Решённые картины и проверка новых файлов. Всё считается в браузере,
            ничего не отправляется на сервер.
          </p>
        </div>
        <div className="admin__actions">
          <span className="admin__badge">Картин: {murals.length}</span>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              lockAdmin(adminStorage());
              setUnlocked(false);
            }}
          >
            Заблокировать
          </button>
        </div>
      </header>

      <div className="admin__grid">
        {murals.map((mural) => (
          <AdminMuralCard key={mural.id} mural={mural} />
        ))}
      </div>

      <AdminImageCheck />
    </section>
  );
}

function AdminGate({ onUnlock }: { onUnlock: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      if (await verifyAdminPassword(password)) {
        unlockAdmin(adminStorage());
        onUnlock();
        return;
      }
      setError("Неверный пароль.");
      setPassword("");
      inputRef.current?.focus();
    } catch {
      setError("Браузер не может проверить пароль. Нужен https или localhost.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin">
      <div className="admin-gate">
        <div className="admin-gate__card">
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true"></span>
            Только для проверки
          </p>
          <h1 className="admin__title">Админка</h1>
          <p className="admin-gate__lead">
            Здесь видно решённые картины и метрики секторов. Введите пароль,
            чтобы открыть галерею.
          </p>

          <form className="admin-gate__form" onSubmit={submit}>
            <label className="admin-gate__label" htmlFor="admin-password">
              Пароль
            </label>
            <div className="admin-gate__row">
              <input
                ref={inputRef}
                id="admin-password"
                className="admin-gate__input"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button type="submit" className="btn btn--shu" disabled={busy}>
                {busy ? "Проверяем…" : "Открыть"}
              </button>
            </div>
            {error ? (
              <p className="admin-gate__error" role="alert">
                {error}
              </p>
            ) : null}
          </form>

          <p className="admin-gate__note">
            Страница скрыта от меню и поисковиков. На статическом сайте это
            удобство, а не защита: решения картин есть в бандле.
          </p>
        </div>
      </div>
    </section>
  );
}

function AdminMuralCard({ mural }: { mural: Mural }) {
  const stats = muralStats.find((item) => item.id === mural.id);
  const [size, setSize] = useState(() =>
    mural.sectorSizes.includes(10) ? 10 : mural.sectorSizes[0],
  );
  const cells = useMemo(() => muralCells(mural), [mural]);
  const mode = stats?.modes.find((item) => item.size === size);

  return (
    <article className="admin-card">
      <div className="admin-card__picture">
        <MuralPreview mural={mural} cells={cells} gridStep={size} />
      </div>

      <div className="admin-card__body">
        <div className="admin-card__head">
          <h2>
            {mural.ru}
            <span className="kanji" aria-hidden="true">
              {mural.jp}
            </span>
          </h2>
          <p className="admin-card__meta">
            {mural.width} × {mural.height} · тушь {stats ? `${stats.ink}%` : "—"}
          </p>
        </div>

        <div
          className="admin-card__modes"
          role="group"
          aria-label={`Размер сектора для «${mural.ru}»`}
        >
          {mural.sectorSizes.map((value) => (
            <button
              key={value}
              type="button"
              className="admin-card__mode"
              aria-pressed={value === size}
              onClick={() => setSize(value)}
            >
              {value}×{value}
            </button>
          ))}
        </div>

        {mode ? (
          <table className="admin-table">
            <tbody>
              <tr>
                <th scope="row">Секторов</th>
                <td>{mode.total}</td>
                <td className="admin-table__hint">пустых {mode.empty}</td>
              </tr>
              <tr>
                <th scope="row">Игровых</th>
                <td>{mode.playable}</td>
                <td className="admin-table__hint">
                  уникальных {mode.unique}
                </td>
              </tr>
              <tr>
                <th scope="row">Проблемных</th>
                <td>{mode.ambiguous + mode.unsolvable}</td>
                <td className="admin-table__hint">
                  неоднозначных {mode.ambiguous}, нерешаемых {mode.unsolvable}
                </td>
              </tr>
            </tbody>
          </table>
        ) : (
          <p className="admin-card__note">
            Нет статистики: запустите <code>npm run stats</code>.
          </p>
        )}

        {mode ? (
          <p className="admin-card__note">Сложность: {difficultyText(mode)}</p>
        ) : null}

        <p className="admin-card__note">
          Целиком:{" "}
          {isWholeBoardAvailable(mural.width, mural.height)
            ? "доступно"
            : "только сектора"}
        </p>

        <div className="admin-card__links">
          <a className="admin-card__link" href={withBase(`/mural/${mural.id}/`)}>
            Открыть мурал →
          </a>
        </div>
      </div>
    </article>
  );
}

type SectorSummary = {
  size: number;
  total: number;
  empty: number;
  playable: number;
};

type ProcessedImage = {
  name: string;
  sourceWidth: number;
  sourceHeight: number;
  cropWidth: number;
  cropHeight: number;
  width: number;
  height: number;
  ink: number;
  rows: string[];
  preview: string;
  modes: SectorSummary[];
};

type SectorCheck = SectorSummary & {
  unique: number;
  ambiguous: number;
  unsolvable: number;
  unknown: number;
  problems: string[];
  difficulty: { min: number; max: number; average: number; hard: number } | null;
};

function summarizeSectors(rows: string[], size: number): SectorSummary {
  const rowsCount = rows.length / size;
  const colsCount = rows[0].length / size;
  let empty = 0;

  for (let row = 0; row < rowsCount; row += 1) {
    for (let col = 0; col < colsCount; col += 1) {
      let ink = false;
      for (let r = 0; r < size && !ink; r += 1) {
        for (let c = 0; c < size; c += 1) {
          if (rows[row * size + r][col * size + c] === "#") {
            ink = true;
            break;
          }
        }
      }
      if (!ink) empty += 1;
    }
  }

  return { size, total: rowsCount * colsCount, empty, playable: rowsCount * colsCount - empty };
}

function crop(rows: string[], size: number, row: number, col: number) {
  return rows
    .slice(row * size, row * size + size)
    .map((line) => line.slice(col * size, col * size + size));
}

async function checkSectors(
  rows: string[],
  summary: SectorSummary,
  onProgress: (done: number) => void,
): Promise<SectorCheck> {
  const size = summary.size;
  const rowsCount = rows.length / size;
  const colsCount = rows[0].length / size;

  let unique = 0;
  let ambiguous = 0;
  let unsolvable = 0;
  let unknown = 0;
  let done = 0;
  const sweeps: number[] = [];
  let hard = 0;
  const problems: string[] = [];

  for (let row = 0; row < rowsCount; row += 1) {
    for (let col = 0; col < colsCount; col += 1) {
      done += 1;

      const sector = crop(rows, size, row, col);
      if (!sector.some((line) => line.includes("#"))) continue;

      const result = solve(cluesFromRows(sector), {
        limit: 2,
        nodeLimit: 100_000,
        deadline: Date.now() + 2_000,
      });

      if (result.capped) {
        unknown += 1;
        problems.push(`${row}-${col} (не проверено)`);
      } else if (result.count === 0) {
        unsolvable += 1;
        problems.push(`${row}-${col} (нерешаемый)`);
      } else if (result.count > 1) {
        ambiguous += 1;
        problems.push(`${row}-${col} (неоднозначный)`);
      } else {
        unique += 1;
        const difficulty = sectorDifficulty(sector);
        sweeps.push(difficulty.sweeps);
        if (!difficulty.solved) hard += 1;
      }

      if (done % CHUNK === 0) {
        onProgress(done);
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }
  }

  onProgress(done);

  return {
    ...summary,
    unique,
    ambiguous,
    unsolvable,
    unknown,
    problems,
    difficulty:
      sweeps.length > 0
        ? {
            min: Math.min(...sweeps),
            max: Math.max(...sweeps),
            average:
              Math.round(
                (sweeps.reduce((sum, value) => sum + value, 0) /
                  sweeps.length) *
                  10,
              ) / 10,
            hard,
          }
        : null,
  };
}

async function processImage(file: File, trim: boolean): Promise<ProcessedImage> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;

  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Не удалось прочитать картинку.");

  context.drawImage(bitmap, 0, 0);
  bitmap.close();

  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const width = canvas.width;
  const height = canvas.height;

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  let ink = 0;

  const isInk = (x: number, y: number) => {
    const index = (y * width + x) * 4;
    if (data[index + 3] < 128) return false;
    const luminance =
      0.2126 * data[index] + 0.7152 * data[index + 1] + 0.0722 * data[index + 2];
    return luminance < THRESHOLD;
  };

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!isInk(x, y)) continue;
      ink += 1;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX < 0) throw new Error("На картинке нет чёрных клеток.");

  const offsetX = trim ? minX : 0;
  const offsetY = trim ? minY : 0;
  const cropWidth = trim ? maxX - minX + 1 : width;
  const cropHeight = trim ? maxY - minY + 1 : height;
  const paddedWidth = Math.ceil(cropWidth / STEP) * STEP;
  const paddedHeight = Math.ceil(cropHeight / STEP) * STEP;

  const rows: string[] = [];
  const preview = document.createElement("canvas");
  preview.width = paddedWidth;
  preview.height = paddedHeight;
  const previewContext = preview.getContext("2d");
  if (!previewContext) throw new Error("Не удалось собрать превью.");
  previewContext.fillStyle = "#ffffff";
  previewContext.fillRect(0, 0, paddedWidth, paddedHeight);
  previewContext.fillStyle = "#1b1916";

  for (let y = 0; y < paddedHeight; y += 1) {
    let line = "";
    for (let x = 0; x < paddedWidth; x += 1) {
      const inside = x < cropWidth && y < cropHeight;
      const on = inside && isInk(offsetX + x, offsetY + y);
      line += on ? "#" : ".";
      if (on) previewContext.fillRect(x, y, 1, 1);
    }
    rows.push(line);
  }

  const modes: number[] = [5];
  if (paddedWidth % 10 === 0 && paddedHeight % 10 === 0) modes.push(10);

  return {
    name: file.name,
    sourceWidth: width,
    sourceHeight: height,
    cropWidth,
    cropHeight,
    width: paddedWidth,
    height: paddedHeight,
    ink: Math.round((ink / (paddedWidth * paddedHeight)) * 1000) / 10,
    rows,
    preview: preview.toDataURL("image/png"),
    modes: modes.map((size) => summarizeSectors(rows, size)),
  };
}

function AdminImageCheck() {
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [trim, setTrim] = useState(true);
  const [image, setImage] = useState<ProcessedImage | null>(null);
  const [checking, setChecking] = useState<{
    size: number;
    done: number;
    total: number;
  } | null>(null);
  const [results, setResults] = useState<SectorCheck[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fileRef = useRef<File | null>(null);

  async function load(file: File | undefined, withTrim = trim) {
    if (!file || busy) return;

    fileRef.current = file;
    setBusy(true);
    setError("");
    setResults([]);
    setImage(null);

    try {
      setImage(await processImage(file, withTrim));
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Не удалось прочитать файл.",
      );
    } finally {
      setBusy(false);
    }
  }

  function onTrimChange(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.checked;
    setTrim(next);
    void load(fileRef.current ?? undefined, next);
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    void load(event.target.files?.[0]);
    event.target.value = "";
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    void load(event.dataTransfer.files?.[0]);
  }

  async function runCheck() {
    if (!image || checking) return;

    const collected: SectorCheck[] = [];
    setResults([]);

    for (const summary of image.modes) {
      setChecking({ size: summary.size, done: 0, total: summary.total });
      const result = await checkSectors(image.rows, summary, (done) =>
        setChecking({ size: summary.size, done, total: summary.total }),
      );
      collected.push(result);
    }

    setResults(collected);
    setChecking(null);
  }

  const downloadName = image
    ? `${image.name.replace(/\.[^.]+$/, "")}-${image.width}x${image.height}.png`
    : "mural.png";

  return (
    <section className="admin-check">
      <header className="admin-check__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true"></span>
            Без деплоя
          </p>
          <h2>Проверка новой картинки</h2>
          <p className="admin-check__lead">
            Перетащите PNG или JPEG: страница обрежет поля, добьёт размер до
            кратного 5, посчитает тушь и проверит сектора решателем. Файл не
            покидает браузер.
          </p>
        </div>
      </header>

      <div
        className={
          dragging ? "admin-check__drop admin-check__drop--over" : "admin-check__drop"
        }
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <input
          ref={inputRef}
          className="admin-check__input"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={onChange}
          aria-label="Файл картинки"
        />
        <p className="admin-check__hint">
          {busy
            ? "Читаем картинку…"
            : "Перетащите файл сюда или выберите на диске"}
        </p>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
        >
          Выбрать файл
        </button>
      </div>

      <label className="admin-check__toggle">
        <input
          type="checkbox"
          checked={trim}
          onChange={onTrimChange}
          disabled={busy}
        />
        Обрезать пустые поля по рисунку
      </label>

      {error ? (
        <p className="admin-check__error" role="alert">
          {error}
        </p>
      ) : null}

      {image ? (
        <div className="admin-check__result">
          <div className="admin-check__picture">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="admin-check__image"
              src={image.preview}
              alt="Обработанная картинка"
            />
          </div>

          <div className="admin-check__info">
            <p className="admin-check__file">{image.name}</p>
            <dl className="admin-check__stats">
              <div>
                <dt>Исходник</dt>
                <dd>
                  {image.sourceWidth} × {image.sourceHeight}
                </dd>
              </div>
              <div>
                <dt>По рисунку</dt>
                <dd>
                  {image.cropWidth} × {image.cropHeight}
                </dd>
              </div>
              <div>
                <dt>Размер мурала</dt>
                <dd>
                  {image.width} × {image.height}
                </dd>
              </div>
              <div>
                <dt>Тушь</dt>
                <dd>{image.ink}%</dd>
              </div>
            </dl>

            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Режим</th>
                  <th scope="col">Секторов</th>
                  <th scope="col">Пустых</th>
                  <th scope="col">Игровых</th>
                </tr>
              </thead>
              <tbody>
                {image.modes.map((mode) => (
                  <tr key={mode.size}>
                    <th scope="row">
                      {mode.size}×{mode.size}
                    </th>
                    <td>{mode.total}</td>
                    <td>{mode.empty}</td>
                    <td>{mode.playable}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="admin-check__actions">
              <button
                type="button"
                className="btn btn--shu"
                onClick={runCheck}
                disabled={Boolean(checking)}
              >
                {checking
                  ? `Проверяем ${checking.size}×${checking.size}: ${checking.done} из ${checking.total}`
                  : "Проверить сектора"}
              </button>
              <a className="btn btn--ghost" href={image.preview} download={downloadName}>
                Скачать PNG
              </a>
            </div>

            {results.map((result) => (
              <div className="admin-check__verdict" key={result.size}>
                <h3>
                  {result.size}×{result.size}
                </h3>
                <p>
                  Уникальных {result.unique} из {result.playable}; неоднозначных{" "}
                  {result.ambiguous}, нерешаемых {result.unsolvable}
                  {result.unknown > 0 ? `, не проверено ${result.unknown}` : ""}.
                </p>
                <p>
                  {result.difficulty
                    ? `Сложность: ${result.difficulty.min}–${result.difficulty.max} проходов, средняя ${result.difficulty.average}; требуют перебора: ${result.difficulty.hard}.`
                    : "Сложность: —"}
                </p>
                {result.problems.length > 0 ? (
                  <p className="admin-check__problems">
                    {result.problems.slice(0, 12).join(", ")}
                    {result.problems.length > 12
                      ? ` и ещё ${result.problems.length - 12}`
                      : ""}
                  </p>
                ) : (
                  <p className="admin-check__ok">
                    Все сектора уникальны — фиксы не нужны.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
