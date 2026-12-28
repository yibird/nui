import { createSvgIcon, fillSvg } from "./IconBase";

export const buildCaretDownSvg = (color: string): string =>
  fillSvg(`<path d="M12 17L5 8h14l-7 9z" fill="${color}"/>`);

export const CaretDown = createSvgIcon(buildCaretDownSvg);

export default CaretDown;