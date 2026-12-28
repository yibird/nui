import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildPaperClipSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M20 11.5l-8.5 8.5a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.6 1.6 0 0 1-2.3-2.3l7.8-7.8"/>`, color, strokeWidth);

export const PaperClipIcon = createSvgIcon(buildPaperClipSvg);

export default PaperClipIcon;