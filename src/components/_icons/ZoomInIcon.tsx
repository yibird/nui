import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildZoomInSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<circle cx="11" cy="11" r="6.5"/><path d="M19.5 19.5L16 16M11 8v6M8 11h6"/>`, color, strokeWidth);

export const ZoomInIcon = createSvgIcon(buildZoomInSvg);

export default ZoomInIcon;