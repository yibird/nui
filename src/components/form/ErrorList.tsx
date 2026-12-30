import { Animated, cleanup, createAnimatedValue, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { EASE_IN_OUT } from "../_constant/motion";
import { motionDuration } from "../_internal";
import { renderNode } from "../_utils/render";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import type { ErrorListProps } from "./types";
import { FormContext } from "./useForm";

function HelpMotionItem(props: {
  children: JSX.Element;
  class?: string;
  style?: StyleProp<ViewStyle>;
}): JSX.Element {
  const { token } = useToken();
  const useMotion = token().motion !== false;
  const opacity = createAnimatedValue(useMotion ? 0 : 1);
  const ty = createAnimatedValue(useMotion ? -5 : 0);

  if (useMotion) {
    const anim = Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: motionDuration(token(), 200), easing: EASE_IN_OUT }),
      Animated.timing(ty, { toValue: 0, duration: motionDuration(token(), 200), easing: EASE_IN_OUT }),
    ]);
    anim.start();
    cleanup(() => anim.stop());
  }

  return (
    <View
      class={props.class}
      style={mergeStyles(
        {
          overflow: "hidden",
          opacity,
          transform: [{ translateY: ty }],
        },
        props.style,
      )}
    >
      {props.children}
    </View>
  );
}

export function ErrorList(props: ErrorListProps): JSX.Element {
  const { token } = useToken();
  const formCtx = FormContext();
  const errs = () => props.errors ?? [];
  const warns = () => props.warnings ?? [];
  const hasContent = () => props.help !== undefined || errs().length > 0 || warns().length > 0;
  const lh = () => Math.round(token().fontSize * token().lineHeight);

  return (
    <If when={hasContent()}>
      <View
        class={cx(formCtx?.classes().help, props.class)}
        style={mergeStyles({ minHeight: 24 }, formCtx?.styles().help as StyleProp<ViewStyle>, props.style)}
      >
        <If when={props.help !== undefined}>
          <HelpMotionItem
            class={formCtx?.classes().helpItem}
            style={formCtx?.styles().helpItem as StyleProp<ViewStyle>}
          >
            {renderNode(props.help, {
              fontSize: token().fontSize,
              lineHeight: lh(),
              color:
                props.helpStatus === "error"
                  ? token().colorError
                  : props.helpStatus === "warning"
                    ? token().colorWarning
                    : props.helpStatus === "success"
                      ? token().colorSuccess
                      : token().colorTextDescription,
            })}
          </HelpMotionItem>
        </If>
        <If when={props.help === undefined}>
          <Each of={errs()} key={(msg, idx) => `err-${idx}-${String(msg)}`}>
            {(msg) => (
              <HelpMotionItem
                class={formCtx?.classes().helpItem}
                style={formCtx?.styles().helpItem as StyleProp<ViewStyle>}
              >
                {renderNode(msg, {
                  fontSize: token().fontSize,
                  lineHeight: lh(),
                  color: token().colorError,
                })}
              </HelpMotionItem>
            )}
          </Each>
          <Each of={warns()} key={(msg, idx) => `warn-${idx}-${String(msg)}`}>
            {(msg) => (
              <HelpMotionItem
                class={formCtx?.classes().helpItem}
                style={formCtx?.styles().helpItem as StyleProp<ViewStyle>}
              >
                {renderNode(msg, {
                  fontSize: token().fontSize,
                  lineHeight: lh(),
                  color: token().colorWarning,
                })}
              </HelpMotionItem>
            )}
          </Each>
        </If>
      </View>
    </If>
  );
}
