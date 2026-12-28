import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildMinusSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M5 12h14"/>`, color, strokeWidth);

export const MinusIcon = createSvgIcon(buildMinusSvg);

export default MinusIcon;