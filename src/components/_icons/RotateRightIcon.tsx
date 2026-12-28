import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildRotateRightSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5"/><path d="M20 4v4.5h-4.5"/>`, color, strokeWidth);

export const RotateRightIcon = createSvgIcon(buildRotateRightSvg);

export default RotateRightIcon;