import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildSwapRightSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M4 13h16l-4-4"/>`, color, strokeWidth);

export const SwapRightIcon = createSvgIcon(buildSwapRightSvg);

export default SwapRightIcon;