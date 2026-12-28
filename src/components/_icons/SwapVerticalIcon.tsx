import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildSwapVerticalSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M4 8l4-4 4 4M8 4v16M20 16l-4 4-4-4M16 20V4"/>`, color, strokeWidth);

export const SwapVerticalIcon = createSvgIcon(buildSwapVerticalSvg);

export default SwapVerticalIcon;