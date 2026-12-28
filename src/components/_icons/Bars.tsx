import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildBarsSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M4 6h16M4 12h16M4 18h16"/>`, color, strokeWidth);

export const Bars = createSvgIcon(buildBarsSvg);

export default Bars;