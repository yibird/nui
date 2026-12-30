import { cleanup, computed, effect, keymap, signal, View } from "nsh";
import type { JSX, ViewRef } from "nsh";
import { Button } from "nsh/base";
import { useMergedState } from "../_hooks";
import { renderTintedNode } from "../_icons";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig } from "../config-provider";
import type { SegmentedValue, SegmentedLabeledOption, SegmentedOption, SegmentedProps } from "./types";

export type { SegmentedValue, SegmentedSemanticName, SegmentedLabeledOption, SegmentedOption, SegmentedOptions, SegmentedProps } from "./types";

interface ItemRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

function normalizeOption<ValueType extends SegmentedValue>(
  opt: SegmentedOption<ValueType>,
): SegmentedLabeledOption<ValueType> {
  if (typeof opt === "object" && opt !== null && "value" in opt) {
    return opt;
  }
  return {
    value: opt,
    label: String(opt),
  };
}

export function Segmented<ValueType extends SegmentedValue = SegmentedValue>(
  props: SegmentedProps<ValueType>,
): JSX.Element {
  const cfg = useConfig();
  const { token } = useToken();

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const normalizedOptions = computed<SegmentedLabeledOption<ValueType>[]>(() =>
    (props.options ?? []).map(normalizeOption),
  );

  const [selectedValue, setSelectedValue] = useMergedState<ValueType>(
    () => normalizedOptions()[0]?.value as ValueType,
    {
      value: () => props.value,
      defaultValue: () => props.defaultValue ?? (normalizedOptions()[0]?.value as ValueType),
      onChange: (val) => props.onChange?.(val),
    },
  );

  const activeIndex = computed(() =>
    normalizedOptions().findIndex((opt) => opt.value === selectedValue()),
  );

  const isVertical = () => props.vertical === true || props.orientation === "vertical";
  const isBlock = () => Boolean(props.block);
  const isDisabled = () => Boolean(props.disabled ?? cfg.componentDisabled());
  const mergedSize = () => normalizeSize(props.size ?? cfg.componentSize());
  const isRound = () => props.shape === "round";

  const metrics = computed(() => {
    const s = mergedSize();
    const t = token();
    if (s === "small") {
      return { height: Math.max(18, t.controlHeightSM - 4), padH: 7, padV: 0, fontSize: t.fontSizeSM, radius: isRound() ? 999 : t.borderRadiusXS };
    }
    if (s === "large") {
      return { height: Math.max(28, t.controlHeightLG - 4), padH: 11, padV: 0, fontSize: t.fontSizeLG, radius: isRound() ? 999 : t.borderRadius };
    }
    return { height: Math.max(22, t.controlHeight - 4), padH: 11, padV: 0, fontSize: t.fontSize, radius: isRound() ? 999 : t.borderRadiusSM };
  });

  const trackRadius = computed(() => {
    if (isRound()) return 999;
    const s = mergedSize();
    return s === "small" ? token().borderRadiusSM : s === "large" ? token().borderRadiusLG : token().borderRadius;
  });

  // Measured rects keyed by option value to drive the sliding thumb
  const rects = new Map<SegmentedValue, ItemRect>();
  cleanup(() => rects.clear());
  const layoutVersion = signal(0);
  const thumbRect = signal<ItemRect | null>(null);
  const thumbAnimate = signal(false);
  const thumbRef = signal<ViewRef | null>(null);
  let lastValue: SegmentedValue | undefined;

  effect(() => {
    void layoutVersion();
    const val = selectedValue();
    const idx = activeIndex();
    const rect = idx >= 0 ? rects.get(val) : undefined;
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    const prev = thumbRect();
    const valueChanged = lastValue !== undefined && lastValue !== val;
    lastValue = val;

    if (!prev) {
      thumbAnimate.set(false);
      thumbRect.set(rect);
      return;
    }

    const sameRect =
      Math.abs(prev.x - rect.x) <= 0.5 &&
      Math.abs(prev.y - rect.y) <= 0.5 &&
      Math.abs(prev.width - rect.width) <= 0.5 &&
      Math.abs(prev.height - rect.height) <= 0.5;
    if (sameRect) return;

    thumbAnimate.set(valueChanged);
    if (valueChanged && token().motion !== false) {
      thumbRef()?.animateLayout?.({
        type: "bezier",
        bezier: [0.645, 0.045, 0.355, 1],
        duration: 250,
      });
    }
    thumbRect.set(rect);
  });

  const handleGroupKeyDown = (e: { key: string }) => {
    if (isDisabled()) return;
    const opts = normalizedOptions();
    if (!opts.length) return;
    const isRtlHoriz = !isVertical() && cfg.direction() === "rtl";
    const forward = isVertical()
      ? e.key === "ArrowDown"
      : e.key === (isRtlHoriz ? "ArrowLeft" : "ArrowRight");
    const backward = isVertical()
      ? e.key === "ArrowUp"
      : e.key === (isRtlHoriz ? "ArrowRight" : "ArrowLeft");
    if (!forward && !backward) return;
    const step = forward ? 1 : -1;
    let idx = activeIndex();
    for (let i = 0; i < opts.length; i += 1) {
      idx = idx < 0 ? (step === 1 ? 0 : opts.length - 1) : (idx + step + opts.length) % opts.length;
      if (!opts[idx]?.disabled) {
        setSelectedValue(opts[idx]!.value);
        break;
      }
    }
  };

  let unbindGroupKeys: (() => void) | null = null;
  const clearGroupKeys = () => {
    unbindGroupKeys?.();
    unbindGroupKeys = null;
  };
  cleanup(clearGroupKeys);

  return (
    <View
      role="radiogroup"
      onFocusIn={() => {
        clearGroupKeys();
        if (!isDisabled()) {
          unbindGroupKeys = keymap.bind(
            {
              left: () => handleGroupKeyDown({ key: "ArrowLeft" }),
              right: () => handleGroupKeyDown({ key: "ArrowRight" }),
              up: () => handleGroupKeyDown({ key: "ArrowUp" }),
              down: () => handleGroupKeyDown({ key: "ArrowDown" }),
            },
            { forFocus: true },
          );
        }
      }}
      onFocusOut={clearGroupKeys}
      class={cx(
        props.rootClass,
        props.class,
        sem().classes.root,
      )}
      style={mergeStyles(
        {
          position: "relative",
          flexDirection: isVertical() ? "column" : "row",
          alignItems: isVertical() ? "stretch" : "center",
          width: isBlock() ? "100%" : "fit-content",
          padding: 2,
          borderRadius: trackRadius(),
          backgroundColor: token().colorBgLayout,
        },
        sem().styles.root,
        props.style,
      )}
    >
      {/* Animated sliding thumb */}
      <If when={thumbRect() !== null && activeIndex() >= 0}>
        <View
          ref={(el) => thumbRef.set(el)}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: thumbRect()?.width ?? 0,
            height: thumbRect()?.height ?? 0,
            borderRadius: metrics().radius,
            backgroundColor: token().isDark ? token().colorBgElevated : token().colorBgContainer,
            boxShadow: token().boxShadowTertiary,
            transform: [
              { translateX: thumbRect()?.x ?? 0 },
              { translateY: thumbRect()?.y ?? 0 },
            ],
            transitionProperty: "transform",
            transitionDuration: thumbAnimate() && token().motion !== false ? 250 : 0,
            transitionTimingFunction: "cubic-bezier(0.645, 0.045, 0.355, 1)",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      </If>

      <Each of={normalizedOptions()} key={(opt) => String(opt.value)}>
        {(opt) => {
          const itemHovered = signal(false);
          const isSelected = () => selectedValue() === opt().value;
          const itemDisabled = () => isDisabled() || Boolean(opt().disabled);
          const tooltipText = () => {
            const tt = opt().tooltip;
            if (typeof tt === "string") return tt;
            if (tt && typeof tt === "object") return tt.title;
            return opt().title;
          };

          const iconNode = () =>
            props.iconRender ? props.iconRender(opt()) : opt().icon;

          const labelNode = () =>
            props.labelRender ? props.labelRender(opt()) : opt().label;

          return (
            <Button
              role="radio"
              selected={isSelected()}
              disabled={itemDisabled()}
              focusVisibleStyle={{
                outlineWidth: 2,
                outlineOffset: 1,
                outlineColor: token().colorPrimaryBorder,
                outlineStyle: "solid",
              }}
              tooltip={tooltipText()}
              onMouseEnter={() => { if (!itemDisabled()) itemHovered.set(true); }}
              onMouseLeave={() => itemHovered.set(false)}
              onPress={() => {
                if (!itemDisabled()) setSelectedValue(opt().value);
              }}
              onLayout={(e) => {
                const { origin, size } = e.bounds;
                const val = opt().value;
                const prev = rects.get(val);
                if (
                  !prev ||
                  Math.abs(prev.x - origin.x) > 0.5 ||
                  Math.abs(prev.y - origin.y) > 0.5 ||
                  Math.abs(prev.width - size.width) > 0.5 ||
                  Math.abs(prev.height - size.height) > 0.5
                ) {
                  rects.set(val, {
                    x: origin.x,
                    y: origin.y,
                    width: size.width,
                    height: size.height,
                  });
                  layoutVersion.update((v) => v + 1);
                }
              }}
              hoverStyle={
                !itemDisabled() && !isSelected()
                  ? { backgroundColor: token().colorFillSecondary }
                  : undefined
              }
              class={cx(opt().class, sem().classes.item)}
              style={mergeStyles(
                {
                  position: "relative",
                  zIndex: 1,
                  flex: isBlock() && !isVertical() ? 1 : undefined,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  minHeight: metrics().height,
                  paddingHorizontal: metrics().padH,
                  paddingVertical: metrics().padV,
                  borderRadius: metrics().radius,
                  cursor: itemDisabled() ? "not-allowed" : "pointer",
                  transitionProperty: "background-color, color",
                  transitionDuration: token().motion === false ? 0 : 200,
                },
                sem().styles.item,
                opt().style,
              )}
            >
              <If when={iconNode() !== undefined && iconNode() !== null && iconNode() !== false}>
                <View class={sem().classes.icon} style={mergeStyles({ alignItems: "center", justifyContent: "center" }, sem().styles.icon)}>
                  {() => {
                    const iconColor = () =>
                      itemDisabled()
                        ? token().colorTextDisabled
                        : isSelected() || itemHovered()
                          ? token().colorText
                          : token().colorTextSecondary;
                    return renderTintedNode(iconNode(), iconColor, {
                      fontSize: metrics().fontSize,
                      color: iconColor(),
                    });
                  }}
                </View>
              </If>
              <If when={labelNode() !== undefined && labelNode() !== null && labelNode() !== false}>
                <View class={sem().classes.label} style={sem().styles.label}>
                  {() =>
                    renderNode(labelNode(), {
                      fontSize: metrics().fontSize,
                      fontWeight: "400",
                      color: itemDisabled()
                        ? token().colorTextDisabled
                        : isSelected() || itemHovered()
                          ? token().colorText
                          : token().colorTextSecondary,
                      textAlign: "center",
                    })
                  }
                </View>
              </If>
            </Button>
          );
        }}
      </Each>
    </View>
  );
}

export default Segmented;
