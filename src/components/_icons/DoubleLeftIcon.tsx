import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildDoubleLeftSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M13 6l-6 6 6 6M19 6l-6 6 6 6"/>`, color, strokeWidth);

export const DoubleLeftIcon = createSvgIcon(buildDoubleLeftSvg);

export default DoubleLeftIcon;