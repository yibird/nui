import { signal, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { cx, mergeStyles } from "../_utils/style";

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

export function Affix(props: AffixProps): JSX.Element {
  const affixed = signal(false);
  let initialY: number | null = null;
  let lastY: number | null = null;

  const updateAffixState = (y: number | null) => {
    if (y === null) return;
    if (initialY === null) {
      initialY = y;
    }
    const useBottom = props.offsetBottom !== undefined;
    const thresholdTop = props.offsetTop ?? 0;
    const next = useBottom ? y !== initialY : y <= thresholdTop && y !== initialY;
    if (next !== affixed()) {
      affixed.set(next);
      props.onChange?.(next);
    }
  };

  const stickyStyle = (): StyleProp<ViewStyle> => {
    const useBottom = props.offsetBottom !== undefined;
    return mergeStyles(
      {
        position: "sticky",
        top: useBottom ? undefined : (props.offsetTop ?? 0),
        bottom: useBottom ? props.offsetBottom : undefined,
        zIndex: affixed() ? 10 : undefined,
      },
      props.style,
    );
  };

  return (
    <View
      class={cx(props.rootClass, props.class)}
      style={stickyStyle()}
      onLayout={(e) => {
        lastY = e.bounds.origin.y;
        updateAffixState(lastY);
      }}
    >
      {props.children}
    </View>
  );
}

export default Affix;
