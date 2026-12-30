import type { JSX } from "nsh";

export type CategoryId =
  | "general"
  | "layout"
  | "navigation"
  | "data-entry"
  | "data-display"
  | "feedback"
  | "other";

export interface CategoryMeta {
  id: CategoryId;
  title: { zh: string; en: string };
  order: number;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: "general", title: { zh: "通用", en: "General" }, order: 1 },
  { id: "layout", title: { zh: "布局", en: "Layout" }, order: 2 },
  { id: "navigation", title: { zh: "导航", en: "Navigation" }, order: 3 },
  { id: "data-entry", title: { zh: "数据录入", en: "Data Entry" }, order: 4 },
  { id: "data-display", title: { zh: "数据展示", en: "Data Display" }, order: 5 },
  { id: "feedback", title: { zh: "反馈", en: "Feedback" }, order: 6 },
  { id: "other", title: { zh: "其他", en: "Other" }, order: 7 },
];

export interface DemoItemSpec {
  id: string;
  title: { zh: string; en: string };
  description: { zh: string; en: string };
  span?: 1 | 2;
  code: string;
  render: () => JSX.Element;
}

export interface ApiRowSpec {
  name: string;
  description: { zh: string; en: string };
  type: string;
  defaultValue?: string;
}

export interface SemanticRowSpec {
  name: string;
  description: { zh: string; en: string };
}

export interface TokenRowSpec {
  name: string;
  description: { zh: string; en: string };
  type: string;
  defaultValue: string;
}

export interface ExtraApiSectionSpec {
  title: { zh: string; en: string };
  rows: ApiRowSpec[];
}

export interface ComponentDocSpec {
  /** URL / route slug (matches antdv-next directory name, e.g. "button", "date-picker", "icon") */
  name: string;
  /** PascalCase display name (e.g. "Button", "DatePicker") */
  title: string;
  /** Chinese subtitle (e.g. "按钮", "日期选择器") */
  subtitle: string;
  category: CategoryId;
  description: { zh: string; en: string };
  whenToUse: { zh: string[]; en: string[] };
  /** 1-line summary for overview card */
  badge?: string;
  demos: DemoItemSpec[];
  api: ApiRowSpec[];
  events?: ApiRowSpec[];
  methods?: ApiRowSpec[];
  extraApiSections?: ExtraApiSectionSpec[];
  semantic?: SemanticRowSpec[];
  tokens?: TokenRowSpec[];
}
