import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildLeftSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M15 6l-6 6 6 6"/>`, color, strokeWidth);

export const LeftIcon = createSvgIcon(buildLeftSvg);

export default LeftIcon;