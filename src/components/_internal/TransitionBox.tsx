import { Animated, createAnimatedValue, Easing, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";

export interface TransitionBoxProps {
  mode?: "fade" | "pop" | "slide-up" | "slide-down" | "slide-left" | "slide-right";
  duration?: number;
  style?: StyleProp<ViewStyle>;
  class?: string;
  children?: JSX.Element;
}

export function TransitionBox(props: TransitionBoxProps) {
  const mode = props.mode ?? "fade";
  const dur = props.duration ?? 200;
  const opacity = createAnimatedValue(0);
  const tx = createAnimatedValue(mode === "slide-right" ? -24 : mode === "slide-left" ? 24 : 0);
  const ty = createAnimatedValue(mode === "slide-up" ? 16 : mode === "slide-down" ? -16 : 0);
  const scale = createAnimatedValue(mode === "pop" ? 0.94 : 1);

  Animated.parallel([
    Animated.timing(opacity, { toValue: 1, duration: dur, easing: Easing.bezier(0.215, 0.61, 0.355, 1) }),
    Animated.timing(tx, { toValue: 0, duration: dur, easing: Easing.bezier(0.215, 0.61, 0.355, 1) }),
    Animated.timing(ty, { toValue: 0, duration: dur, easing: Easing.bezier(0.215, 0.61, 0.355, 1) }),
    Animated.timing(scale, { toValue: 1, duration: dur, easing: Easing.bezier(0.215, 0.61, 0.355, 1) }),
  ]).start();

  return (
    <View
      class={props.class}
      style={[
        {
          opacity,
          transform: [{ translateX: tx }, { translateY: ty }, { scale }],
        },
        props.style,
      ]}
    >
      {props.children}
    </View>
  );
}
