import { createSvgIcon, fillSvg } from "./IconBase";

export const buildInfoCircleFilledSvg = (color: string): string =>
  fillSvg(`<circle cx="12" cy="12" r="10" fill="${color}"/><circle cx="12" cy="8" r="1.1" fill="#ffffff"/><path d="M12 11.2v5.3" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>`, true);

export const InfoCircleFilledIcon = createSvgIcon(buildInfoCircleFilledSvg);

export default InfoCircleFilledIcon;