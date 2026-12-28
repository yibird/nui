import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildDownSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M6 9l6 6 6-6"/>`, color, strokeWidth);

export const DownIcon = createSvgIcon(buildDownSvg);

export default DownIcon;