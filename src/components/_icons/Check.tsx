import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildCheckSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M5 12.5l4.5 4.5L19 7"/>`, color, strokeWidth);

export const Check = createSvgIcon(buildCheckSvg);

export default Check;