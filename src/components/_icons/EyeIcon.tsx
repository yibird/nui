import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildEyeSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>`, color, strokeWidth);

export const EyeIcon = createSvgIcon(buildEyeSvg);

export default EyeIcon;