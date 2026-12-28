import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildRightSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M9 6l6 6-6 6"/>`, color, strokeWidth);

export const RightIcon = createSvgIcon(buildRightSvg);

export default RightIcon;