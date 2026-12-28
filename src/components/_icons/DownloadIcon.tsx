import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildDownloadSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M12 4v12M7.5 11.5L12 16l4.5-4.5M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"/>`, color, strokeWidth);

export const DownloadIcon = createSvgIcon(buildDownloadSvg);

export default DownloadIcon;