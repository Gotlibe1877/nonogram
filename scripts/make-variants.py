#!/usr/bin/env python3
"""
Делает 10 чёрно-белых вариантов будущей картины и контактный лист.

Примеры:
  python3 scripts/make-variants.py --source input.png --id castle
  python3 scripts/make-variants.py --source input.png --id castle --fit pad
  python3 scripts/make-variants.py --source input.png --id face --crop 40,20,400,400
  python3 scripts/make-variants.py --source statue.png --id statue --fit pad --pad-color black --invert
  python3 scripts/make-variants.py --source engraving.png --id venus --crop 15,10,500,800 --min-component 6

Результат: murals/<id>/variants/01.png … 10.png и contact.png.
Рабочий image.png скрипт не трогает.
"""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageOps

THRESHOLDS = (110, 130, 150, 170, 190)
MODES = ("soft", "sharp")


def parse_crop(value: str) -> tuple[int, int, int, int]:
    parts = [int(part.strip()) for part in value.split(",")]
    if len(parts) != 4:
        raise argparse.ArgumentTypeError("--crop ждёт x,y,w,h")
    return tuple(parts)  # type: ignore[return-value]


def square_source(
    image: Image.Image,
    fit: str,
    crop: tuple[int, int, int, int] | None,
    pad_color: str,
) -> tuple[Image.Image, str]:
    if crop is not None:
        left, top, width, height = crop
        if width <= 0 or height <= 0:
            raise SystemExit("--crop: ширина и высота должны быть больше нуля")
        if left < 0 or top < 0 or left + width > image.width or top + height > image.height:
            raise SystemExit("--crop выходит за границы исходника")
        box = image.crop((left, top, left + width, top + height))
        label = f"crop {left},{top},{width},{height}"
    elif fit == "pad":
        side = max(image.width, image.height)
        box = Image.new("RGB", (side, side), pad_color)
        box.paste(
            image,
            ((side - image.width) // 2, (side - image.height) // 2),
        )
        label = "fit pad"
    else:
        side = min(image.width, image.height)
        left = (image.width - side) // 2
        top = (image.height - side) // 2
        box = image.crop((left, top, left + side, top + side))
        label = "fit crop"

    if box.width != box.height:
        side = max(box.width, box.height)
        canvas = Image.new("RGB", (side, side), pad_color)
        canvas.paste(box, ((side - box.width) // 2, (side - box.height) // 2))
        box = canvas

    return box, label


def remove_small_black(image: Image.Image, minimum: int = 3) -> Image.Image:
    """Убирает одиночные чёрные точки, не трогая глаза и мелкие детали."""
    width, height = image.size
    pixels = image.load()
    seen = [[False] * width for _ in range(height)]

    for y in range(height):
        for x in range(width):
            if pixels[x, y] != 0 or seen[y][x]:
                continue

            stack = [(x, y)]
            seen[y][x] = True
            component: list[tuple[int, int]] = []

            while stack:
                cx, cy = stack.pop()
                component.append((cx, cy))
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if (
                        0 <= nx < width
                        and 0 <= ny < height
                        and not seen[ny][nx]
                        and pixels[nx, ny] == 0
                    ):
                        seen[ny][nx] = True
                        stack.append((nx, ny))

            if len(component) < minimum:
                for cx, cy in component:
                    pixels[cx, cy] = 255

    return image


def threshold(image: Image.Image, value: int) -> Image.Image:
    return image.point(lambda pixel: 0 if pixel < value else 255)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", required=True, help="исходная картинка")
    parser.add_argument("--id", required=True, help="id будущего мурала")
    parser.add_argument("--size", type=int, default=100, help="сторона, по умолчанию 100")
    parser.add_argument("--fit", choices=("crop", "pad"), default="crop")
    parser.add_argument("--crop", type=parse_crop, default=None, help="x,y,w,h")
    parser.add_argument(
        "--pad-color",
        default="white",
        help="цвет полей при --fit pad: имя или #rrggbb",
    )
    parser.add_argument(
        "--invert",
        action="store_true",
        help="инвертировать тона: тёмный фон станет светлым, светлый объект — тушью",
    )
    parser.add_argument(
        "--thicken",
        type=int,
        choices=(0, 1, 2),
        default=0,
        help="утолщить линии: 1 или 2 (для гравюр и контуров)",
    )
    parser.add_argument(
        "--min-component",
        type=int,
        default=3,
        help="удалять чёрные островки меньше N клеток (по умолчанию 3)",
    )
    parser.add_argument(
        "--out",
        type=Path,
        default=None,
        help="папка вариантов; по умолчанию murals/<id>/variants",
    )
    args = parser.parse_args()

    if args.size < 10 or args.size % 10 != 0:
        raise SystemExit("--size должен быть кратен 10")

    source = Image.open(args.source).convert("RGB")
    square, frame_label = square_source(
        source, args.fit, args.crop, args.pad_color
    )
    out_dir = args.out or Path("murals") / args.id / "variants"
    out_dir.mkdir(parents=True, exist_ok=True)

    gray = ImageOps.autocontrast(square.convert("L"))
    if args.invert:
        gray = ImageOps.invert(gray)
    soft = gray.filter(ImageFilter.MedianFilter(3)).resize(
        (args.size, args.size), Image.LANCZOS
    )
    sharp = gray.resize((args.size, args.size), Image.LANCZOS).filter(
        ImageFilter.UnsharpMask(radius=2, percent=220, threshold=2)
    )

    variants: list[tuple[Path, str, float]] = []
    number = 0

    for threshold_value in THRESHOLDS:
        for mode in MODES:
            number += 1
            base = soft if mode == "soft" else sharp
            result = threshold(base, threshold_value)
            if args.thicken > 0:
                result = result.filter(
                    ImageFilter.MinFilter(args.thicken * 2 + 1)
                )
            result = remove_small_black(result, args.min_component)
            name = f"{number:02d}.png"
            path = out_dir / name
            result.save(path)
            ink = sum(1 for pixel in result.getdata() if pixel == 0) / (
                args.size * args.size
            ) * 100
            label = f"#{number:02d} t={threshold_value} {mode} {ink:.1f}%"
            variants.append((path, label, ink))
            print(f"{path}  {label}")

    # Контактный лист 5×2 с номерами и параметрами
    preview = 200
    label_height = 34
    cell_width = preview + 20
    cell_height = preview + label_height
    columns = 5
    rows = 2
    sheet = Image.new(
        "RGB",
        (columns * cell_width, rows * cell_height + 34),
        "#f2e8d3",
    )
    draw = ImageDraw.Draw(sheet)
    inversion = " · invert" if args.invert else ""
    thickening = f" · thick{args.thicken}" if args.thicken else ""
    draw.text(
        (12, 10),
        f"{args.id} · {args.size}×{args.size} · {frame_label}{inversion}{thickening}",
        fill="#1b1916",
    )

    for index, (path, label, _) in enumerate(variants):
        row, col = divmod(index, columns)
        x = col * cell_width + 10
        y = row * cell_height + 34
        variant = Image.open(path).convert("L")
        variant = variant.resize((preview, preview), Image.NEAREST)
        sheet.paste(variant, (x, y))
        draw.rectangle(
            (x, y, x + preview, y + preview),
            outline="#8a7d66",
        )
        draw.text((x + 2, y + preview + 6), label, fill="#1b1916")

    contact = out_dir / "contact.png"
    sheet.save(contact)
    print(f"\nконтактный лист: {contact}")


if __name__ == "__main__":
    main()
