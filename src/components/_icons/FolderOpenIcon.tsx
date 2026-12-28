import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildFolderOpenSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M3 7a2 2 0 0 1 2-2h4.2l2 2.2H19a2 2 0 0 1 2 2v1H6l-3 9V7z"/><path d="M3 19l2.5-8h16l-2.5 8H3z"/>`, color, strokeWidth);

export const FolderOpenIcon = createSvgIcon(buildFolderOpenSvg);

export default FolderOpenIcon;