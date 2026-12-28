import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildSwapHorizontalSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M16 4l4 4-4 4M20 8H4M8 20l-4-4 4-4M4 16h16"/>`, color, strokeWidth);

export const SwapHorizontalIcon = createSvgIcon(buildSwapHorizontalSvg);

export default SwapHorizontalIcon;