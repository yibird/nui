import { createSvgIcon, fillSvg } from "./IconBase";

export const buildCloseCircleFilledSvg = (color: string): string =>
  fillSvg(`<circle cx="12" cy="12" r="10" fill="${color}"/><path d="M9 9l6 6M15 9l-6 6" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>`, true);

export const CloseCircleFilledIcon = createSvgIcon(buildCloseCircleFilledSvg);

export default CloseCircleFilledIcon;