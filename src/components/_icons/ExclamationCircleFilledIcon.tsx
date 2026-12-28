import { createSvgIcon, fillSvg } from "./IconBase";

export const buildExclamationCircleFilledSvg = (color: string): string =>
  fillSvg(`<circle cx="12" cy="12" r="10" fill="${color}"/><path d="M12 7.2v5.6" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.2" r="1.1" fill="#ffffff"/>`, true);

export const ExclamationCircleFilledIcon = createSvgIcon(buildExclamationCircleFilledSvg);

export default ExclamationCircleFilledIcon;