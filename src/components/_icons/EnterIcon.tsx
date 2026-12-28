import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildEnterSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M19 6v7H5M9 9l-4 4 4 4"/>`, color, strokeWidth);

export const EnterIcon = createSvgIcon(buildEnterSvg);

export default EnterIcon;