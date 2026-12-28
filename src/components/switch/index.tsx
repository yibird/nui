import { Animated, cleanup, computed, createAnimatedValue, effect, signal, View } from "nsh";
import type { JSX } from "nsh";
import { useMergedState } from "../_hooks";
import { EASE_MATERIAL } from "../_constant/motion";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useConfig } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { Loading } from "../_icons";
import { useToken } from "../../theme";
import type { SwitchCheckedValueType, SwitchProps } from "./types";

export type { SwitchSize, SwitchCheckedValueType, SwitchSemanticName, SwitchProps } from "./types";

export function Switch(props: SwitchProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const hovered = signal(false);
  const trackWidth = signal(0);

  const trueVal = () => (props.checkedValue !== undefined ? props.checkedValue : true);
  const falseVal = () => (props.unCheckedValue !== undefined ? props.unCheckedValue : false);

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [rawVal, setRawVal] = useMergedState<SwitchCheckedValueType>(
    () => (props.unCheckedValue !== undefined ? props.unCheckedValue : false),
    {
      value: () => {
        if (props.checked !== undefined) return props.checked;
        if (props.value !== undefined) return props.value;
        if (isFormBound()) {
          const fv = formCtx.value?.();
          if (fv === undefined) return props.unCheckedValue !== undefined ? props.unCheckedValue : false;
          if (props.checkedValue !== undefined || props.unCheckedValue !== undefined) {
            return fv as SwitchCheckedValueType;
          }
          return Boolean(fv);
        }
        return undefined;
      },
      defaultValue: () => (props.defaultChecked !== undefined ? props.defaultChecked : props.defaultValue),
    },
  );

  const isChecked = () => rawVal() === trueVal();
  const isSmall = () => props.size === "small";
  const isDisabled = () => Boolean(props.loading || (props.disabled ?? cfg.componentDisabled()));
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const metrics = computed(() =>
    isSmall()
      ? { height: 16, minWidth: 28, handle: 12, pad: 2, fontSize: 12, innerMin: 6, innerMax: 18 }
      : { height: 22, minWidth: 44, handle: 18, pad: 2, fontSize: 12, innerMin: 9, innerMax: 24 },
  );

  const thumbX = createAnimatedValue(isChecked() ? metrics().minWidth - metrics().handle - metrics().pad : metrics().pad);
  let lastChecked: boolean | undefined;
  let activeThumbAnim: { stop: () => void } | null = null;

  cleanup(() => {
    activeThumbAnim?.stop();
    activeThumbAnim = null;
  });

  effect(() => {
    const m = metrics();
    const checked = isChecked();
    const w = trackWidth() > 0 ? trackWidth() : m.minWidth;
    const targetX = checked ? Math.max(m.pad, w - m.handle - m.pad) : m.pad;
    if (lastChecked === undefined || lastChecked === checked || token().motion === false) {
      activeThumbAnim?.stop();
      activeThumbAnim = null;
      thumbX.set(targetX);
      lastChecked = checked;
      return;
    }
    lastChecked = checked;
    activeThumbAnim?.stop();
    const anim = Animated.timing(thumbX, {
      toValue: targetX,
      duration: 200,
      easing: EASE_MATERIAL,
    });
    activeThumbAnim = anim;
    anim.start();
  });

  const handlePress = () => {
    if (isDisabled()) return;
    const next = isChecked() ? falseVal() : trueVal();
    if (!isFormBound()) setRawVal(next);
    props.onClick?.(next);
    props.onChange?.(next);
    formCtx.onFieldChange?.(next);
  };

  const trackBg = () => {
    const t = token();
    if (isChecked()) {
      return hovered() && !isDisabled() ? t.colorPrimaryHover : t.colorPrimary;
    }
    return hovered() && !isDisabled() ? t.colorTextTertiary : t.colorTextQuaternary;
  };

  return (
    <View
      role="switch"
      class={cx(props.class ?? props.rootClass, sem().classes.root)}
      accessibilityState={{ checked: isChecked(), disabled: isDisabled(), busy: Boolean(props.loading) }}
      focusable={!isDisabled()}
      onMouseEnter={() => { if (!isDisabled()) hovered.set(true); }}
      onMouseLeave={() => hovered.set(false)}
      onLayout={(e) => {
        if (e.bounds.size.width > 0) trackWidth.set(e.bounds.size.width);
      }}
      onPress={handlePress}
      style={mergeStyles(
        {
          position: "relative",
          flexDirection: "row",
          alignItems: "center",
          width: "fit-content",
          minWidth: metrics().minWidth,
          height: metrics().height,
          borderRadius: metrics().height / 2,
          backgroundColor: trackBg(),
          opacity: isDisabled() ? 0.65 : 1,
          paddingLeft: isChecked() ? metrics().innerMin : metrics().innerMax,
          paddingRight: isChecked() ? metrics().innerMax : metrics().innerMin,
          justifyContent: "center",
          cursor: isDisabled() ? "not-allowed" : "pointer",
          transitionProperty: "all",
          transitionDuration: 200,
          flexShrink: 0,
        },
        props.style,
        sem().styles.root,
      )}
    >
      <View
        class={sem().classes.content}
        style={mergeStyles(
          {
            alignItems: "center",
            justifyContent: "center",
            minHeight: metrics().height - 4,
            flexShrink: 0,
            paddingHorizontal: 1,
          },
          sem().styles.content,
        )}
      >
        <If
          when={isChecked()}
          else={
            <If when={props.unCheckedChildren !== undefined}>
              {renderNode(props.unCheckedChildren, {
                color: token().colorTextLightSolid,
                fontSize: metrics().fontSize,
                lineHeight: metrics().height,
              })}
            </If>
          }
        >
          <If when={props.checkedChildren !== undefined}>
            {renderNode(props.checkedChildren, {
              color: token().colorTextLightSolid,
              fontSize: metrics().fontSize,
              lineHeight: metrics().height,
            })}
          </If>
        </If>
      </View>

      <View
        class={sem().classes.indicator}
        style={mergeStyles(
          {
            position: "absolute",
            top: metrics().pad,
            left: 0,
            width: metrics().handle,
            height: metrics().handle,
            borderRadius: metrics().handle / 2,
            backgroundColor: token().colorWhite,
            boxShadow: "0 2px 4px 0 rgba(0, 35, 11, 0.2)",
            alignItems: "center",
            justifyContent: "center",
            transform: [{ translateX: thumbX }],
          },
          sem().styles.indicator,
        )}
      >
        <If when={props.loading}>
          <Loading spin size={isSmall() ? 9 : 14} color={isChecked() ? token().colorPrimary : token().colorTextSecondary} />
        </If>
      </View>
    </View>
  );
}

export default Switch;
