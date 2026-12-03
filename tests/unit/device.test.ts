import { describe, expect, it } from "vitest";
import {
  canUseFullBoard,
  classifyDevice,
  type DeviceInput,
} from "@/lib/device";

const desktop: DeviceInput = {
  userAgent:
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
  maxTouchPoints: 0,
  screenWidth: 1920,
  screenHeight: 1080,
  viewportWidth: 1280,
  coarsePointer: false,
};

describe("определение устройства", () => {
  it("iPhone — телефон", () => {
    expect(
      classifyDevice({
        ...desktop,
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
        mobile: true,
        maxTouchPoints: 5,
        screenWidth: 390,
        screenHeight: 844,
        viewportWidth: 390,
        coarsePointer: true,
      }),
    ).toBe("phone");
  });

  it("Android-планшет — планшет", () => {
    expect(
      classifyDevice({
        ...desktop,
        userAgent:
          "Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
        maxTouchPoints: 5,
        screenWidth: 800,
        screenHeight: 1280,
        viewportWidth: 800,
        coarsePointer: true,
      }),
    ).toBe("tablet");
  });

  it("iPadOS с UA Macintosh определяется как планшет", () => {
    expect(
      classifyDevice({
        ...desktop,
        userAgent:
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15",
        maxTouchPoints: 5,
        screenWidth: 1024,
        screenHeight: 1366,
        viewportWidth: 1024,
        coarsePointer: true,
      }),
    ).toBe("tablet");
  });

  it("обычный компьютер — компьютер", () => {
    expect(classifyDevice(desktop)).toBe("desktop");
  });

  it("ноутбук с тачскрином — компьютер даже при coarse-указателе", () => {
    expect(
      classifyDevice({
        ...desktop,
        userAgent:
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
        maxTouchPoints: 10,
        coarsePointer: true,
        viewportWidth: 900,
      }),
    ).toBe("desktop");
  });

  it("тач и маленький экран без мобильного UA — телефон", () => {
    expect(
      classifyDevice({
        ...desktop,
        userAgent:
          "Mozilla/5.0 (Unknown; Touch) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
        maxTouchPoints: 5,
        screenWidth: 600,
        screenHeight: 900,
        viewportWidth: 600,
        coarsePointer: true,
      }),
    ).toBe("phone");
  });
});

describe("режим «Целиком» по устройству", () => {
  it("на телефоне недоступен", () => {
    expect(canUseFullBoard("phone", 500, 50, 50)).toBe(false);
  });

  it("на планшете только от 1024 px", () => {
    expect(canUseFullBoard("tablet", 1023, 50, 50)).toBe(false);
    expect(canUseFullBoard("tablet", 1024, 50, 50)).toBe(true);
    expect(canUseFullBoard("tablet", 1180, 50, 50)).toBe(true);
  });

  it("на компьютере доступен даже в узком окне", () => {
    expect(canUseFullBoard("desktop", 700, 50, 50)).toBe(true);
  });

  it("на больших картинах недоступен", () => {
    expect(canUseFullBoard("desktop", 1280, 51, 50)).toBe(false);
    expect(canUseFullBoard("desktop", 1280, 50, 51)).toBe(false);
  });
});
