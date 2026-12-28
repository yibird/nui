import { createSvgIcon, fillSvg } from "./IconBase";

export const buildEllipsisSvg = (color: string): string =>
  fillSvg(`<circle cx="5.5" cy="12" r="1.8" fill="${color}"/><circle cx="12" cy="12" r="1.8" fill="${color}"/><circle cx="18.5" cy="12" r="1.8" fill="${color}"/>`);

export const EllipsisIcon = createSvgIcon(buildEllipsisSvg);

export default EllipsisIcon;