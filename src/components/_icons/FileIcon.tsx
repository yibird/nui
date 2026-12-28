import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildFileSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M6 3.5h8.5L19 8v12.5H6V3.5z"/><path d="M14 3.5V8h5"/>`, color, strokeWidth);

export const FileIcon = createSvgIcon(buildFileSvg);

export default FileIcon;