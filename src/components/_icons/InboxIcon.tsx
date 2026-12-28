import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildInboxSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M4 13l3-8h10l3 8v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6z"/><path d="M4 13h4.5l1.5 2.5h4l1.5-2.5H20"/>`, color, strokeWidth);

export const InboxIcon = createSvgIcon(buildInboxSvg);

export default InboxIcon;