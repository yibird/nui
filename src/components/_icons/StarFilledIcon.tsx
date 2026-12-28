import { createSvgIcon, fillSvg } from "./IconBase";

export const buildStarFilledSvg = (color: string): string =>
  fillSvg(`<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5z" fill="${color}"/>`);

export const StarFilledIcon = createSvgIcon(buildStarFilledSvg);

export default StarFilledIcon;