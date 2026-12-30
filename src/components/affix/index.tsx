import { signal, View, windowSize } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { cx, mergeStyles } from "../_utils/style";
import type { AffixProps } from "./types";

export type { AffixEmits, AffixEmitsProps, AffixProps, AffixRef } from "./types";

export function Affix(props: AffixProps): JSX.Element {
  const affixed = signal(false);
  let initialMeasured = false;

  const updateAffixState = (y: number, h: number) => {
    if (!initialMeasured) {
      initialMeasured = true;
      return;
    }
    const useBottom = props.offsetBottom !== undefined;
    const thresholdTop = props.offsetTop ?? 0;
    const next = useBottom
      ? y + h >= windowSize().height - (props.offsetBottom ?? 0) - 0.5
      : y <= thresholdTop;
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
        updateAffixState(e.bounds.origin.y, e.bounds.size.height);
      }}
    >
      {props.children}
    </View>
  );
}

export default Affix;
