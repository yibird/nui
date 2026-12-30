import { Easing } from "nsh";

/** Shared module-level bezier curves matching antdv-next motion tokens (avoids per-call allocations). */
export const EASE_OUT = Easing.bezier(0.215, 0.61, 0.355, 1);
export const EASE_IN_OUT = Easing.bezier(0.645, 0.045, 0.355, 1);
export const EASE_CSS_IN_OUT = Easing.bezier(0.42, 0, 0.58, 1);
export const EASE_OUT_CIRC = Easing.bezier(0.08, 0.82, 0.17, 1);
export const EASE_IN_OUT_CIRC = Easing.bezier(0.78, 0.14, 0.15, 0.86);
export const EASE_OUT_QUINT = Easing.bezier(0.23, 1, 0.32, 1);
export const EASE_OUT_BACK = Easing.bezier(0.12, 0.4, 0.29, 1.46);
export const EASE_DRAWER_LEAVE = Easing.bezier(0.7, 0.3, 0.1, 1);
export const EASE_MATERIAL = Easing.bezier(0.4, 0, 0.2, 1);
