import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildPictureSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15l-4.5-4.5L7 19.5"/>`, color, strokeWidth);

export const PictureIcon = createSvgIcon(buildPictureSvg);

export default PictureIcon;