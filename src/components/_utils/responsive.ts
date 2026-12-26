export type Breakpoint = "xxl" | "xl" | "lg" | "md" | "sm" | "xs";
export type ScreenMap = Partial<Record<Breakpoint, boolean>>;
export type ResponsiveValue<T> = T | Partial<Record<Breakpoint, T>>;

export const BREAKPOINT_MAP: Record<Breakpoint, number> = {
  xxl: 1600,
  xl: 1200,
  lg: 992,
  md: 768,
  sm: 576,
  xs: 0,
};

export const RESPONSIVE_ARRAY: Breakpoint[] = ["xxl", "xl", "lg", "md", "sm", "xs"];

export function matchBreakpoints(width: number): Record<Breakpoint, boolean> {
  return {
    xs: width < 576,
    sm: width >= 576,
    md: width >= 768,
    lg: width >= 992,
    xl: width >= 1200,
    xxl: width >= 1600,
  };
}

export function resolveResponsiveValue<T>(
  value: ResponsiveValue<T> | undefined,
  screens: ScreenMap,
  fallback?: T,
): T | undefined {
  if (value === undefined || value === null) return fallback;
  if (typeof value === "object" && !Array.isArray(value)) {
    const map = value as Partial<Record<Breakpoint, T>>;
    for (const bp of RESPONSIVE_ARRAY) {
      if (screens[bp] && map[bp] !== undefined) return map[bp];
    }
    if (map.xs !== undefined) return map.xs;
    return fallback;
  }
  return value as T;
}
