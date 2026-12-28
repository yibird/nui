import { createSvgIcon, fillSvg } from "./IconBase";

export const buildCheckCircleFilledSvg = (color: string): string =>
  fillSvg(`<circle cx="12" cy="12" r="10" fill="${color}"/><path d="M8 12.4l2.7 2.7L16.4 9.4" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`, true);

export const CheckCircleFilledIcon = createSvgIcon(buildCheckCircleFilledSvg);

export default CheckCircleFilledIcon;