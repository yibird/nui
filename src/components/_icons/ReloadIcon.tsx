import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildReloadSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>`, color, strokeWidth);

export const ReloadIcon = createSvgIcon(buildReloadSvg);

export default ReloadIcon;