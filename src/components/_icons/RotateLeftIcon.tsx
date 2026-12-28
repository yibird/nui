import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildRotateLeftSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>`, color, strokeWidth);

export const RotateLeftIcon = createSvgIcon(buildRotateLeftSvg);

export default RotateLeftIcon;