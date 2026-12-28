import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildQuestionCircleSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.9.7c0 1.7-2.4 2-2.4 3.5"/><circle cx="12" cy="16.6" r="0.7" fill="${color}"/>`, color, strokeWidth);

export const QuestionCircleIcon = createSvgIcon(buildQuestionCircleSvg);

export default QuestionCircleIcon;