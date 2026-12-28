import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildEyeInvisibleSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M3 3l18 18"/><path d="M10.6 6.1A9.8 9.8 0 0 1 12 5.9c6 0 9.5 6.1 9.5 6.1a17 17 0 0 1-3.1 3.8M6.5 8.5A16 16 0 0 0 2.5 12S6 18.1 12 18.1c1.2 0 2.3-.2 3.3-.6"/>`, color, strokeWidth);

export const EyeInvisibleIcon = createSvgIcon(buildEyeInvisibleSvg);

export default EyeInvisibleIcon;