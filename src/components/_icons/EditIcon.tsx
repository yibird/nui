import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildEditSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M14 5l5 5L8 21H3v-5L14 5z"/><path d="M12 7l5 5"/>`, color, strokeWidth);

export const EditIcon = createSvgIcon(buildEditSvg);

export default EditIcon;