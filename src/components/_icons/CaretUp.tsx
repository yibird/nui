import { createSvgIcon, fillSvg } from "./IconBase";

export const buildCaretUpSvg = (color: string): string =>
  fillSvg(`<path d="M12 7l7 9H5l7-9z" fill="${color}"/>`);

export const CaretUp = createSvgIcon(buildCaretUpSvg);

export default CaretUp;