import { computed, setColorScheme, signal, UrlScheme } from "nsh";
import {
  compactAlgorithm,
  darkAlgorithm,
  defaultAlgorithm,
  enUS,
  getDesignToken,
  zhCN,
  type DirectionType,
  type Locale,
  type MappingAlgorithm,
  type SizeType,
  type ThemeConfig,
} from "nui";

export type SiteRoute =
  | { kind: "home" }
  | { kind: "docs"; section: DocsSection }
  | { kind: "overview" }
  | { kind: "themes" }
  | { kind: "component"; name: string };

export type DocsSection =
  | "introduce"
  | "getting-started"
  | "customize-theme"
  | "i18n"
  | "semantic-dom"
  | "changelog";

export const DOCS_SECTIONS: Array<{
  id: DocsSection;
  title: { zh: string; en: string };
}> = [
  { id: "introduce", title: { zh: "介绍", en: "Introduction" } },
  { id: "getting-started", title: { zh: "快速上手", en: "Getting Started" } },
  { id: "customize-theme", title: { zh: "定制主题", en: "Customize Theme" } },
  { id: "i18n", title: { zh: "国际化", en: "Internationalization" } },
  { id: "semantic-dom", title: { zh: "语义化 DOM", en: "Semantic DOM" } },
  { id: "changelog", title: { zh: "更新日志", en: "Changelog" } },
];

export interface ThemePreset {
  id: string;
  name: { zh: string; en: string };
  primary: string;
  borderRadius: number;
  fontSize: number;
  compact?: boolean;
  dark?: boolean;
  description: { zh: string; en: string };
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "default",
    name: { zh: "默认蓝", en: "Default Blue" },
    primary: "#1677ff",
    borderRadius: 6,
    fontSize: 14,
    description: { zh: "Ant Design 经典拂晓蓝企业级主题", en: "Classic Ant Design Daybreak Blue" },
  },
  {
    id: "emerald",
    name: { zh: "极客绿", en: "Geek Green" },
    primary: "#00b96b",
    borderRadius: 6,
    fontSize: 14,
    description: { zh: "清新高效的翡翠绿，适合数据与协作平台", en: "Fresh emerald green for data apps" },
  },
  {
    id: "violet",
    name: { zh: "酱紫", en: "Purple" },
    primary: "#722ed1",
    borderRadius: 8,
    fontSize: 14,
    description: { zh: "优雅深邃的紫色调，适合创意与 AI 工具", en: "Elegant purple for creative & AI tools" },
  },
  {
    id: "sunset",
    name: { zh: "日暮橙", en: "Sunset Orange" },
    primary: "#fa541c",
    borderRadius: 4,
    fontSize: 14,
    description: { zh: "温暖有活力的橙红主色，强调关键转化", en: "Warm vibrant orange for key actions" },
  },
  {
    id: "rose",
    name: { zh: "法式玫瑰", en: "Rose" },
    primary: "#eb2f96",
    borderRadius: 10,
    fontSize: 14,
    description: { zh: "精致柔和的圆角玫瑰主题", en: "Refined rounded magenta theme" },
  },
  {
    id: "dark-compact",
    name: { zh: "暗夜紧凑", en: "Dark Compact" },
    primary: "#1677ff",
    borderRadius: 4,
    fontSize: 14,
    dark: true,
    compact: true,
    description: { zh: "高密度暗黑模式，适合监控与金融终端", en: "Dense dark mode for dashboards" },
  },
];

const VALID_DOCS_SECTIONS = new Set<DocsSection>(DOCS_SECTIONS.map((s) => s.id));

export function routeToHash(r: SiteRoute): string {
  switch (r.kind) {
    case "home":
      return "#/";
    case "docs":
      return `#/docs/${r.section}`;
    case "overview":
      return "#/overview";
    case "themes":
      return "#/themes";
    case "component":
      return `#/components/${r.name}`;
  }
}

export function parseRouteFromUrl(rawUrl: string | null | undefined): SiteRoute | null {
  if (!rawUrl) return null;
  let target = "";
  const hashIdx = rawUrl.indexOf("#");
  if (hashIdx >= 0) {
    target = rawUrl.slice(hashIdx + 1);
  } else {
    const schemeIdx = rawUrl.indexOf("://");
    const pathStart = schemeIdx >= 0 ? rawUrl.indexOf("/", schemeIdx + 3) : 0;
    target = pathStart >= 0 ? rawUrl.slice(pathStart).split("?")[0] : "";
  }
  const cleaned = target.replace(/^\/+/, "").replace(/\/+$/, "").trim();
  if (!cleaned || cleaned === "home") return { kind: "home" };
  if (cleaned === "overview") return { kind: "overview" };
  if (cleaned === "themes") return { kind: "themes" };
  if (cleaned.startsWith("docs/")) {
    const sec = cleaned.slice(5) as DocsSection;
    if (VALID_DOCS_SECTIONS.has(sec)) return { kind: "docs", section: sec };
    return { kind: "docs", section: "introduce" };
  }
  if (cleaned.startsWith("components/")) {
    const name = cleaned.slice(11);
    if (name) return { kind: "component", name };
  }
  return null;
}

function getInitialRoute(): SiteRoute {
  try {
    const parsed = parseRouteFromUrl(UrlScheme.url());
    if (parsed) return parsed;
  } catch {
    // Ignore outside environments supporting UrlScheme
  }
  return { kind: "home" };
}

// Global reactive site state
export const route = signal<SiteRoute>(getInitialRoute());
export const lang = signal<"zh" | "en">("zh");
export const isDark = signal(false);
export const isCompact = signal(false);
export const isRtl = signal(false);
export const primaryColor = signal("#1677ff");
export const borderRadius = signal(6);
export const fontSize = signal(14);
export const componentSize = signal<SizeType>(undefined);
export const searchOpen = signal(false);
export const themeDrawerOpen = signal(false);
export const activePresetId = signal("default");
export const sidebarOpen = signal(true);

export function t(zh: string, en: string): string {
  return lang() === "zh" ? zh : en;
}

export const currentLocale = computed<Locale>(() => (lang() === "zh" ? zhCN : enUS));

export const currentDirection = computed<DirectionType>(() => (isRtl() ? "rtl" : "ltr"));

export const activeAlgorithms = computed<MappingAlgorithm[]>(() => {
  const list: MappingAlgorithm[] = [isDark() ? darkAlgorithm : defaultAlgorithm];
  if (isCompact()) list.push(compactAlgorithm);
  return list;
});

export const activeThemeConfig = computed<ThemeConfig>(() => ({
  algorithm: activeAlgorithms(),
  token: {
    colorPrimary: primaryColor(),
    borderRadius: borderRadius(),
    fontSize: fontSize(),
  },
}));

export const siteToken = computed(() => getDesignToken(activeThemeConfig()));

export function toggleDark(next?: boolean): void {
  const target = next !== undefined ? next : !isDark();
  isDark.set(target);
  try {
    setColorScheme(target ? "dark" : "light");
  } catch {
    // Ignore in headless envs if unavailable
  }
}

export function applyPreset(preset: ThemePreset): void {
  activePresetId.set(preset.id);
  primaryColor.set(preset.primary);
  borderRadius.set(preset.borderRadius);
  fontSize.set(preset.fontSize);
  toggleDark(Boolean(preset.dark));
  isCompact.set(Boolean(preset.compact));
}

export function resetTheme(): void {
  applyPreset(THEME_PRESETS[0]);
  isRtl.set(false);
  componentSize.set(undefined);
}

export function navigateTo(next: SiteRoute): void {
  route.set(next);
  try {
    const hash = routeToHash(next);
    const cur = UrlScheme.url();
    if (!cur || !cur.endsWith(hash)) {
      UrlScheme.setUrl(hash, { history: "push" });
    }
  } catch {
    // Ignore in environments without UrlScheme
  }
}

export function goComponent(name: string): void {
  navigateTo({ kind: "component", name });
}
