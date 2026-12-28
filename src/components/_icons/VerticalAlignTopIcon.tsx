import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildVerticalAlignTopSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M5 5h14M12 20V9M7.5 13.5L12 9l4.5 4.5"/>`, color, strokeWidth);

export const VerticalAlignTopIcon = createSvgIcon(buildVerticalAlignTopSvg);

export default VerticalAlignTopIcon;