import { createSvgIcon, fillSvg } from "./IconBase";

export const buildCaretUpSvg = (color: string): string =>
  fillSvg(`<path d="M12 7l7 9H5l7-9z" fill="${color}"/>`);

export const CaretUpIcon = createSvgIcon(buildCaretUpSvg);

export default CaretUpIcon;