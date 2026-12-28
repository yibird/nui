import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildLoadingSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M12 3a9 9 0 1 0 9 9" stroke-linecap="round"/>`, color, strokeWidth);

export const LoadingIcon = createSvgIcon(buildLoadingSvg);

export default LoadingIcon;