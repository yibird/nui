import { Animated, cleanup, createAnimatedValue, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { useToken } from "../../theme";
import { EASE_OUT } from "../_constant/motion";

export interface TransitionBoxProps {
  mode?: "fade" | "pop" | "slide-up" | "slide-down" | "slide-left" | "slide-right";
  duration?: number;
  style?: StyleProp<ViewStyle>;
  class?: string;
  children?: JSX.Element;
}

export function TransitionBox(props: TransitionBoxProps) {
  const { token } = useToken();
  const useMotion = token().motion !== false;
  const mode = props.mode ?? "fade";
  const dur = props.duration ?? 200;
  const initX = mode === "slide-right" ? -24 : mode === "slide-left" ? 24 : 0;
  const initY = mode === "slide-up" ? 16 : mode === "slide-down" ? -16 : 0;
  const initScale = mode === "pop" ? 0.94 : 1;
  const opacity = createAnimatedValue(useMotion ? 0 : 1);
  const tx = createAnimatedValue(useMotion ? initX : 0);
  const ty = createAnimatedValue(useMotion ? initY : 0);
  const scale = createAnimatedValue(useMotion ? initScale : 1);

  if (useMotion) {
    const anims = [Animated.timing(opacity, { toValue: 1, duration: dur, easing: EASE_OUT })];
    if (initX !== 0) anims.push(Animated.timing(tx, { toValue: 0, duration: dur, easing: EASE_OUT }));
    if (initY !== 0) anims.push(Animated.timing(ty, { toValue: 0, duration: dur, easing: EASE_OUT }));
    if (initScale !== 1) anims.push(Animated.timing(scale, { toValue: 1, duration: dur, easing: EASE_OUT }));
    const anim = anims.length === 1 ? anims[0] : Animated.parallel(anims);
    anim.start();
    cleanup(() => anim.stop());
  }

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
