import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildFileTextSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M6 3.5h8.5L19 8v12.5H6V3.5z"/><path d="M14 3.5V8h5M9 12h6M9 16h6"/>`, color, strokeWidth);

export const FileTextIcon = createSvgIcon(buildFileTextSvg);

export default FileTextIcon;