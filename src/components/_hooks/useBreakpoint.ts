import { computed, windowSize } from "nsh";
import { matchBreakpoints, type Breakpoint, type ScreenMap } from "../_utils/responsive";

export function useBreakpoint(): () => Record<Breakpoint, boolean> {
  return computed(() => matchBreakpoints(windowSize().width));
}

export function useResponsive(): () => ScreenMap {
  return useBreakpoint();
}
