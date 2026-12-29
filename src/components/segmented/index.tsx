import { cleanup, computed, effect, signal, View } from "nsh";
import type { JSX } from "nsh";
import { Button } from "nsh/base";
import { useMergedState } from "../_hooks";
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
    if (s === "small") {
      return { height: 20, padH: 7, padV: 0, fontSize: token().fontSizeSM, radius: isRound() ? 999 : token().borderRadiusXS };
    }
    if (s === "large") {
      return { height: 36, padH: 11, padV: 0, fontSize: token().fontSizeLG, radius: isRound() ? 999 : token().borderRadius };
    }
    return { height: 28, padH: 11, padV: 0, fontSize: token().fontSize, radius: isRound() ? 999 : token().borderRadiusSM };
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
    thumbRect.set(rect);
  });

  return (
    <View
      role="radiogroup"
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
          backgroundColor: token().isDark ? token().colorBgLayout : "#f5f5f5",
        },
        sem().styles.root,
        props.style,
      )}
    >
      {/* Animated sliding thumb */}
      <If when={thumbRect() !== null && activeIndex() >= 0}>
        <View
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
            transitionProperty: "all",
            transitionDuration: thumbAnimate() && token().motion !== false ? 300 : 0,
            transitionTimingFunction: "cubic-bezier(0.645, 0.045, 0.355, 1)",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      </If>

      <Each of={normalizedOptions()} key={(opt) => String(opt.value)}>
        {(opt) => {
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
              tooltip={tooltipText()}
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
                  transitionDuration: 200,
                },
                sem().styles.item,
                opt().style,
              )}
            >
              <If when={iconNode() !== undefined && iconNode() !== null && iconNode() !== false}>
                <View class={sem().classes.icon} style={mergeStyles({ alignItems: "center", justifyContent: "center" }, sem().styles.icon)}>
                  {() =>
                    renderNode(iconNode(), {
                      fontSize: metrics().fontSize,
                      color: itemDisabled()
                        ? token().colorTextDisabled
                        : isSelected()
                          ? token().colorText
                          : token().colorTextSecondary,
                    })
                  }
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
                        : isSelected()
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
