import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildDoubleRightSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M5 6l6 6-6 6M11 6l6 6-6 6"/>`, color, strokeWidth);

export const DoubleRight = createSvgIcon(buildDoubleRightSvg);

export default DoubleRight;