import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildFilterSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<path d="M4 5h16l-6.2 7.2V19l-3.6-1.8v-5L4 5z"/>`, color, strokeWidth);

export const FilterIcon = createSvgIcon(buildFilterSvg);

export default FilterIcon;