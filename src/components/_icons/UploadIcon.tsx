import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildUploadSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M12 16V4M7.5 8.5L12 4l4.5 4.5M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"/>`, color, strokeWidth);

export const UploadIcon = createSvgIcon(buildUploadSvg);

export default UploadIcon;