import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildPlusSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M12 5v14M5 12h14"/>`, color, strokeWidth);

export const Plus = createSvgIcon(buildPlusSvg);

export default Plus;