import { computed, windowSize } from "nsh";
import { matchBreakpoints, type Breakpoint, type ScreenMap } from "../_utils/responsive";
import { shallowEqual } from "../_utils/shallowEqual";

export function useBreakpoint(): () => Record<Breakpoint, boolean> {
  return computed(() => matchBreakpoints(windowSize().width), { equals: shallowEqual });
}

export function useResponsive(): () => ScreenMap {
  return useBreakpoint();
}
