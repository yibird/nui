import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildCloseSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M6 6l12 12M18 6L6 18"/>`, color, strokeWidth);

export const CloseIcon = createSvgIcon(buildCloseSvg);

export default CloseIcon;