export type DeviceClass = "phone" | "tablet" | "desktop";

export type DeviceInput = {
  userAgent: string;
  maxTouchPoints: number;
  screenWidth: number;
  screenHeight: number;
  viewportWidth: number;
  /** navigator.userAgentData.mobile, если браузер его отдаёт. */
  mobile?: boolean;
  coarsePointer: boolean;
};

/**
 * Телефон, планшет или компьютер. Эвристика по UA, тачу и экрану:
 * точного device type в браузере нет, но для «Целиком» этого достаточно.
 */
export function classifyDevice(input: DeviceInput): DeviceClass {
  const ua = input.userAgent;
  const touch = input.maxTouchPoints > 0;
  const android = /Android/i.test(ua);
  const ipad = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && input.maxTouchPoints > 1);

  const mobileUa =
    input.mobile === true ||
    /iPhone|iPod|Windows Phone|IEMobile|Opera Mini/i.test(ua) ||
    (android && /Mobile/i.test(ua));

  const tabletUa =
    ipad ||
    /Tablet|PlayBook|Silk/i.test(ua) ||
    (android && !/Mobile/i.test(ua));

  const smallScreen = Math.min(input.screenWidth, input.screenHeight) < 768;
  const desktopOs = /Windows|Macintosh|Linux|CrOS/i.test(ua);

  if (mobileUa) return "phone";
  if (tabletUa) return "tablet";

  // Тачскрин на Windows/Mac/Linux — это компьютер, даже если указатель
  // определяется как coarse: иначе ноутбук с тачем теряет «Целиком».
  if (touch && input.coarsePointer && smallScreen && !desktopOs) {
    return "phone";
  }

  return "desktop";
}

export function detectDeviceClass(): DeviceClass {
  if (typeof window === "undefined") return "desktop";

  const navigatorWithData = navigator as Navigator & {
    userAgentData?: { mobile?: boolean };
  };

  return classifyDevice({
    userAgent: navigatorWithData.userAgent,
    maxTouchPoints: navigatorWithData.maxTouchPoints ?? 0,
    screenWidth: window.screen?.width ?? window.innerWidth,
    screenHeight: window.screen?.height ?? window.innerHeight,
    viewportWidth: window.innerWidth,
    mobile: navigatorWithData.userAgentData?.mobile,
    coarsePointer: window.matchMedia?.("(pointer: coarse)").matches ?? false,
  });
}

/**
 * «Целиком» только для картин до 50×50:
 * компьютер — всегда, телефон — никогда, планшет — от 1024 px.
 */
export function canUseFullBoard(
  device: DeviceClass,
  viewportWidth: number,
  width: number,
  height: number,
) {
  if (width > 50 || height > 50) return false;
  if (device === "phone") return false;
  if (device === "tablet") return viewportWidth >= 1024;
  return true;
}
