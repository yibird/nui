import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildDeleteSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M4 7h16M9 7V4.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V7M6.5 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5L17.5 7"/>`, color, strokeWidth);

export const DeleteIcon = createSvgIcon(buildDeleteSvg);

export default DeleteIcon;