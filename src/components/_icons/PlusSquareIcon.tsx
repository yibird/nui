import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildPlusSquareSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/>`, color, strokeWidth);

export const PlusSquareIcon = createSvgIcon(buildPlusSquareSvg);

export default PlusSquareIcon;