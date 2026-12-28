import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildCopySvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M5 15.5H4.5a1.5 1.5 0 0 1-1.5-1.5V4.5A1.5 1.5 0 0 1 4.5 3H14a1.5 1.5 0 0 1 1.5 1.5V5"/>`, color, strokeWidth);

export const CopyIcon = createSvgIcon(buildCopySvg);

export default CopyIcon;