import { Animated, cleanup, computed, createAnimatedValue, effect, keymap, signal, View } from "nsh";
import type { JSX, ViewRef } from "nsh";
import { useMergedState } from "../_hooks";
import { EASE_CSS_IN_OUT } from "../_constant/motion";
import { motionDuration, useWave } from "../_internal";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useConfig } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { Loading, renderTintedNode } from "../_icons";
import { useToken } from "../../theme";
import type { SwitchCheckedValueType, SwitchProps } from "./types";

export type { SwitchSize, SwitchCheckedValueType, SwitchSemanticName, SwitchProps } from "./types";

export function Switch(props: SwitchProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const hovered = signal(false);
  const pressed = signal(false);
  const trackWidth = signal(0);
  const wave = useWave();

  let switchRef: ViewRef | null = null;
  let didAutoFocus = false;
  let unbindFocusKeys: (() => void) | null = null;

  const clearFocusKeys = () => {
    unbindFocusKeys?.();
    unbindFocusKeys = null;
  };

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
  const isSmall = () => (props.size ?? cfg.componentSize()) === "small";
  const isDisabled = () => Boolean(props.loading || (props.disabled ?? cfg.componentDisabled()));
  const isRtl = () => cfg.direction() === "rtl";
  const hasLabels = () => props.checkedChildren !== undefined || props.unCheckedChildren !== undefined;
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  effect(() => {
    if (props.autoFocus && !isDisabled() && !didAutoFocus) {
      didAutoFocus = true;
      queueMicrotask(() => switchRef?.focus());
    }
  });

  const metrics = computed(() =>
    isSmall()
      ? {
          height: 16,
          minWidth: 28,
          handle: 12,
          pad: 2,
          fontSize: token().fontSizeSM,
          innerMin: 6,
          innerMax: 18,
          activeNudge: 2,
          stretch: 3.6,
        }
      : {
          height: 22,
          minWidth: 44,
          handle: 18,
          pad: 2,
          fontSize: token().fontSizeSM,
          innerMin: 9,
          innerMax: 24,
          activeNudge: 4,
          stretch: 5.4,
        },
  );

  const computeTargets = () => {
    const m = metrics();
    const checked = isChecked();
    const rtl = isRtl();
    const dir = rtl ? -1 : 1;
    const isPressed = pressed() && !isDisabled();
    const w = trackWidth() > 0 ? trackWidth() : m.minWidth;
    const onRight = rtl ? !checked : checked;
    const thumbTarget = onRight ? Math.max(m.pad, w - m.handle - m.pad) : m.pad;
    const slideDist = Math.max(m.minWidth - m.handle, w - m.handle);
    const padDiff = m.innerMax - m.innerMin;
    const checkedTarget = checked ? (isPressed ? -dir * m.activeNudge : 0) : -dir * slideDist;
    const uncheckedTarget = checked
      ? dir * (padDiff + slideDist)
      : dir * (padDiff + (isPressed ? m.activeNudge : 0));
    return { thumbTarget, checkedTarget, uncheckedTarget, checked, isPressed, rtl };
  };

  const initial = computeTargets();
  const thumbX = createAnimatedValue(initial.thumbTarget);
  const checkedSlideX = createAnimatedValue(initial.checkedTarget);
  const uncheckedSlideX = createAnimatedValue(initial.uncheckedTarget);

  let lastChecked: boolean | undefined;
  let lastPressed: boolean | undefined;
  let lastRtl: boolean | undefined;
  let lastThumbTarget: number | undefined;
  let lastCheckedTarget: number | undefined;
  let lastUncheckedTarget: number | undefined;
  let activeAnim: { stop: () => void } | null = null;
  let animInFlight = false;

  cleanup(() => {
    activeAnim?.stop();
    activeAnim = null;
    clearFocusKeys();
  });

  effect(() => {
    if (isDisabled()) clearFocusKeys();
  });

  effect(() => {
    const { thumbTarget, checkedTarget, uncheckedTarget, checked, isPressed, rtl } = computeTargets();
    const labelsMounted = hasLabels();

    if (lastChecked === undefined || token().motion === false || lastRtl !== rtl) {
      activeAnim?.stop();
      activeAnim = null;
      animInFlight = false;
      thumbX.set(thumbTarget);
      if (labelsMounted) {
        checkedSlideX.set(checkedTarget);
        uncheckedSlideX.set(uncheckedTarget);
      }
      lastChecked = checked;
      lastPressed = isPressed;
      lastRtl = rtl;
      lastThumbTarget = thumbTarget;
      lastCheckedTarget = checkedTarget;
      lastUncheckedTarget = uncheckedTarget;
      return;
    }

    const checkedChanged = lastChecked !== checked;
    const pressedChanged = lastPressed !== isPressed;
    const thumbChanged = lastThumbTarget === undefined || Math.abs(lastThumbTarget - thumbTarget) > 0.5;
    const checkedXChanged = lastCheckedTarget === undefined || Math.abs(lastCheckedTarget - checkedTarget) > 0.5;
    const uncheckedXChanged = lastUncheckedTarget === undefined || Math.abs(lastUncheckedTarget - uncheckedTarget) > 0.5;
    const anyTargetChanged = thumbChanged || (labelsMounted && (checkedXChanged || uncheckedXChanged));

    if (!checkedChanged && !pressedChanged && !(animInFlight && anyTargetChanged)) {
      if (thumbChanged) {
        thumbX.set(thumbTarget);
        lastThumbTarget = thumbTarget;
      }
      if (labelsMounted) {
        if (checkedXChanged) {
          checkedSlideX.set(checkedTarget);
          lastCheckedTarget = checkedTarget;
        }
        if (uncheckedXChanged) {
          uncheckedSlideX.set(uncheckedTarget);
          lastUncheckedTarget = uncheckedTarget;
        }
      }
      return;
    }

    lastChecked = checked;
    lastPressed = isPressed;
    lastRtl = rtl;
    lastThumbTarget = thumbTarget;
    lastCheckedTarget = checkedTarget;
    lastUncheckedTarget = uncheckedTarget;

    const anims: ReturnType<typeof Animated.timing>[] = [];
    if (thumbChanged || checkedChanged) {
      anims.push(
        Animated.timing(thumbX, {
          toValue: thumbTarget,
          duration: 200,
          easing: EASE_CSS_IN_OUT,
        }),
      );
    }
    if (labelsMounted) {
      anims.push(
        Animated.timing(checkedSlideX, {
          toValue: checkedTarget,
          duration: 200,
          easing: EASE_CSS_IN_OUT,
        }),
        Animated.timing(uncheckedSlideX, {
          toValue: uncheckedTarget,
          duration: 200,
          easing: EASE_CSS_IN_OUT,
        }),
      );
    }

    if (anims.length === 0) return;

    activeAnim?.stop();
    animInFlight = true;
    const anim = anims.length === 1 ? anims[0] : Animated.parallel(anims);
    activeAnim = anim;
    anim.start(({ finished }) => {
      if (finished && activeAnim === anim) {
        animInFlight = false;
        activeAnim = null;
      }
    });
  });

  const triggerChange = (nextBool: boolean, fromClick = false) => {
    if (isDisabled() || nextBool === isChecked()) return;
    if (fromClick && nextBool) wave.trigger(token().colorPrimary);
    const next = nextBool ? trueVal() : falseVal();
    if (!isFormBound()) setRawVal(next);
    props.onChange?.(next);
    formCtx.onFieldChange?.(next);
  };

  const handlePress = () => {
    if (isDisabled()) return;
    const nextBool = !isChecked();
    const next = nextBool ? trueVal() : falseVal();
    triggerChange(nextBool, true);
    props.onClick?.(next);
  };

  const trackBg = () => {
    const t = token();
    if (isChecked()) {
      return hovered() && !isDisabled() ? t.colorPrimaryHover : t.colorPrimary;
    }
    return hovered() && !isDisabled() ? t.colorTextTertiary : t.colorTextQuaternary;
  };

  const handleOnRight = () => (isRtl() ? !isChecked() : isChecked());
  const stretchLeft = () => (pressed() && !isDisabled() && handleOnRight() ? -metrics().stretch : 0);
  const stretchRight = () => (pressed() && !isDisabled() && !handleOnRight() ? -metrics().stretch : 0);

  return (
    <View
      ref={(node) => {
        switchRef = node;
      }}
      role="switch"
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      class={cx(props.class ?? props.rootClass, sem().classes.root)}
      accessibilityState={{ checked: isChecked(), disabled: isDisabled(), busy: Boolean(props.loading) }}
      disabled={isDisabled()}
      focusable={!isDisabled()}
      focusVisibleStyle={
        !isDisabled() && token().lineWidthFocus > 0
          ? {
              outlineWidth: token().lineWidthFocus,
              outlineOffset: 1,
              outlineColor: token().colorPrimaryBorder,
              outlineStyle: "solid",
            }
          : undefined
      }
      onFocus={() => {
        clearFocusKeys();
        if (!isDisabled()) {
          unbindFocusKeys = keymap.bind(
            {
              left: () => triggerChange(isRtl()),
              right: () => triggerChange(!isRtl()),
            },
            { forFocus: true },
          );
        }
        props.onFocus?.();
      }}
      onBlur={() => {
        clearFocusKeys();
        pressed.set(false);
        props.onBlur?.();
        formCtx.onFieldBlur?.();
      }}
      onKeyDown={
        isDisabled()
          ? undefined
          : (e) => {
              if (e.repeat) return;
              if (e.key === " ") {
                pressed.set(true);
              } else if (e.key === "ArrowLeft") {
                triggerChange(isRtl());
              } else if (e.key === "ArrowRight") {
                triggerChange(!isRtl());
              }
            }
      }
      onKeyUp={
        isDisabled()
          ? undefined
          : (e) => {
              if (e.key === " ") pressed.set(false);
            }
      }
      onMouseEnter={() => {
        if (!isDisabled()) hovered.set(true);
      }}
      onMouseLeave={() => {
        hovered.set(false);
        pressed.set(false);
      }}
      onPressDown={() => {
        if (!isDisabled()) pressed.set(true);
      }}
      onPressUp={() => pressed.set(false)}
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
          opacity: isDisabled() ? token().opacityLoading : 1,
          cursor: isDisabled() ? "not-allowed" : "pointer",
          userSelect: "none",
          transitionProperty: "background-color, opacity",
          transitionDuration: motionDuration(token(), 200),
          flexShrink: 0,
        },
        props.style,
        sem().styles.root,
      )}
    >
      <If when={hasLabels()}>
        <View
          class={sem().classes.content}
          style={mergeStyles(
            {
              flexGrow: 1,
              height: metrics().height,
              borderRadius: metrics().height / 2,
              overflow: "hidden",
              paddingLeft: isRtl() ? metrics().innerMax : metrics().innerMin,
              paddingRight: isRtl() ? metrics().innerMin : metrics().innerMax,
              flexDirection: "column",
            },
            sem().styles.content,
          )}
        >
          <If when={props.checkedChildren !== undefined}>
            <View
              accessibilityElementsHidden={!isChecked()}
              style={{
                height: metrics().height,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
                opacity: isChecked() ? 1 : 0,
                transitionProperty: "opacity",
                transitionDuration: motionDuration(token(), 200),
                transform: [{ translateX: checkedSlideX }],
              }}
            >
              {renderTintedNode(props.checkedChildren, () => token().colorTextLightSolid, {
                color: token().colorTextLightSolid,
                fontSize: metrics().fontSize,
                lineHeight: metrics().height,
                numberOfLines: 1,
              })}
            </View>
          </If>
          <If when={props.unCheckedChildren !== undefined}>
            <View
              accessibilityElementsHidden={isChecked()}
              style={{
                height: metrics().height,
                marginTop: props.checkedChildren !== undefined ? -metrics().height : 0,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
                opacity: isChecked() ? 0 : 1,
                transitionProperty: "opacity",
                transitionDuration: motionDuration(token(), 200),
                transform: [{ translateX: uncheckedSlideX }],
              }}
            >
              {renderTintedNode(props.unCheckedChildren, () => token().colorTextLightSolid, {
                color: token().colorTextLightSolid,
                fontSize: metrics().fontSize,
                lineHeight: metrics().height,
                numberOfLines: 1,
              })}
            </View>
          </If>
        </View>
      </If>

      <View
        style={{
          position: "absolute",
          top: metrics().pad,
          left: 0,
          width: metrics().handle,
          height: metrics().handle,
          transform: [{ translateX: thumbX }],
          pointerEvents: "none",
        }}
      >
        <View
          class={sem().classes.indicator}
          style={mergeStyles(
            {
              position: "absolute",
              top: 0,
              bottom: 0,
              left: stretchLeft(),
              right: stretchRight(),
              borderRadius: metrics().handle / 2,
              backgroundColor: token().colorWhite,
              boxShadow: "0 2px 4px 0 rgba(0, 35, 11, 0.2)",
              transitionProperty: "all",
              transitionDuration: motionDuration(token(), 200),
              transitionTimingFunction: "ease-in-out",
            },
            sem().styles.indicator,
          )}
        />
        <If when={props.loading}>
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Loading
              spin
              size={isSmall() ? 9 : 12}
              color={isChecked() ? token().colorPrimary : "rgba(0, 0, 0, 0.65)"}
            />
          </View>
        </If>
      </View>
      {wave.view({ borderRadius: metrics().height / 2 })}
    </View>
  );
}

export default Switch;
