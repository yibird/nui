import { Animated, cleanup, createAnimatedValue, effect, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { useToken } from "../../theme";
import { EASE_OUT_BACK } from "../_utils/motion";
import { CheckCircleFilledIcon, CloseCircleFilledIcon, ExclamationCircleFilledIcon, LoadingIcon } from "../_icons";
import type { ValidateStatus } from "./context";

export interface FormFeedbackIconProps {
  status: ValidateStatus;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Ant Design `ant-form-item-feedback-icon` with `antZoomIn` entrance motion
 * (`0.2s cubic-bezier(0.12, 0.4, 0.29, 1.46)`).
 */
export function FormFeedbackIcon(props: FormFeedbackIconProps): JSX.Element {
  const { token } = useToken();
  const scale = createAnimatedValue(token().motion === false ? 1 : 0.2);
  const opacity = createAnimatedValue(token().motion === false ? 1 : 0);
  let activeAnim: { stop: () => void } | null = null;

  cleanup(() => {
    activeAnim?.stop();
    activeAnim = null;
  });

  effect(() => {
    const st = props.status;
    if (!st) return;
    activeAnim?.stop();
    activeAnim = null;
    if (token().motion === false) {
      scale.set(1);
      opacity.set(1);
      return;
    }
    scale.set(0.2);
    opacity.set(0);
    const anim = Animated.parallel([
      Animated.timing(scale, {
        toValue: 1,
        duration: 200,
        easing: EASE_OUT_BACK,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        easing: EASE_OUT_BACK,
      }),
    ]);
    activeAnim = anim;
    anim.start();
  });

  const sz = () => props.size ?? 14;

  const icon = () => {
    const st = props.status;
    if (st === "success") return <CheckCircleFilledIcon size={sz()} color={token().colorSuccess} />;
    if (st === "error") return <CloseCircleFilledIcon size={sz()} color={token().colorError} />;
    if (st === "warning") return <ExclamationCircleFilledIcon size={sz()} color={token().colorWarning} />;
    if (st === "validating") return <LoadingIcon size={sz()} color={token().colorPrimary} spin />;
    return null;
  };

  return (
    <If when={props.status !== ""}>
      <View
        style={[
          {
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            pointerEvents: "none",
            opacity,
            transform: [{ scale }],
          },
          props.style,
        ]}
      >
        {icon}
      </View>
    </If>
  );
}
