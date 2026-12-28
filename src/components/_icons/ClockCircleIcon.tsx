import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildClockCircleSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>`, color, strokeWidth);

export const ClockCircleIcon = createSvgIcon(buildClockCircleSvg);

export default ClockCircleIcon;