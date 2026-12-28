import { signal, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { cx, mergeStyles } from "../_utils/style";
import type { AffixProps } from "./types";

export type { AffixEmits, AffixEmitsProps, AffixProps, AffixRef } from "./types";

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
