import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildUpSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M6 15l6-6 6 6"/>`, color, strokeWidth);

export const UpIcon = createSvgIcon(buildUpSvg);

export default UpIcon;