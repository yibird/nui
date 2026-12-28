import type { JSX, StyleProp, ViewStyle } from "nsh";

export interface AffixEmits {
  change: (affixed: boolean) => void;
}

export interface AffixEmitsProps {
  onChange?: (affixed: boolean) => void;
}

export interface AffixProps extends AffixEmitsProps {
  /** Triggered when the specified offset is reached from the top of the scroll viewport */
  offsetTop?: number;
  /** Triggered when the specified offset is reached from the bottom of the scroll viewport */
  offsetBottom?: number;
  /** Accepted for antdv-next API parity; NSH sticky positioning binds to the nearest scroll viewport */
  target?: () => unknown;
  prefixCls?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface AffixRef {
  updatePosition: () => void;
}
