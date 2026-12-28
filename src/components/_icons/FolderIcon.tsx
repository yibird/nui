import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildFolderSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M3 7a2 2 0 0 1 2-2h4.2l2 2.2H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>`, color, strokeWidth);

export const FolderIcon = createSvgIcon(buildFolderSvg);

export default FolderIcon;