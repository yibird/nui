import { Animated, computed, createAnimatedValue, Easing, effect, signal, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { useMergedState } from "../_hooks";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, type SizeType } from "../config-provider";

export type SegmentedValue = string | number;
export type SegmentedSemanticName = "root" | "icon" | "label" | "item";

export interface SegmentedLabeledOption<ValueType extends SegmentedValue = SegmentedValue> {
  value: ValueType;
  label?: JSX.Element;
  icon?: JSX.Element;
  disabled?: boolean;
  title?: string;
  tooltip?: string | { title?: string };
  class?: string;
  style?: StyleProp<ViewStyle>;
}

export type SegmentedOption<ValueType extends SegmentedValue = SegmentedValue> =
  | ValueType
  | SegmentedLabeledOption<ValueType>;

export type SegmentedOptions<ValueType extends SegmentedValue = SegmentedValue> =
  SegmentedOption<ValueType>[];

export interface SegmentedProps<ValueType extends SegmentedValue = SegmentedValue> {
  options: SegmentedOptions<ValueType>;
  value?: ValueType;
  defaultValue?: ValueType;
  block?: boolean;
  disabled?: boolean;
  size?: SizeType;
  shape?: "default" | "round";
  vertical?: boolean;
  orientation?: "horizontal" | "vertical";
  name?: string;
  onChange?: (value: ValueType) => void;
  iconRender?: (option: SegmentedLabeledOption<ValueType>) => JSX.Element;
  labelRender?: (option: SegmentedLabeledOption<ValueType>) => JSX.Element;
  classes?: SemanticClassNamesType<SegmentedProps<ValueType>, SegmentedSemanticName>;
  styles?: SemanticStylesType<SegmentedProps<ValueType>, SegmentedSemanticName>;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
}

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
  const isDisabled = () => Boolean(props.disabled || cfg.componentDisabled());
  const mergedSize = () => normalizeSize(props.size ?? cfg.componentSize());
  const isRound = () => props.shape === "round";

  const metrics = computed(() => {
    const s = mergedSize();
    if (s === "small") {
      return { height: 20, padH: 8, padV: 2, fontSize: token().fontSizeSM, radius: isRound() ? 999 : token().borderRadiusXS };
    }
    if (s === "large") {
      return { height: 36, padH: 14, padV: 6, fontSize: token().fontSizeLG, radius: isRound() ? 999 : token().borderRadius };
    }
    return { height: 28, padH: 12, padV: 4, fontSize: token().fontSize, radius: isRound() ? 999 : token().borderRadiusSM };
  });

  const trackRadius = computed(() => {
    if (isRound()) return 999;
    const s = mergedSize();
    return s === "small" ? token().borderRadiusSM : s === "large" ? token().borderRadiusLG : token().borderRadius;
  });

  // Measured rects for each option item to drive the sliding thumb
  const rects = new Map<number, ItemRect>();
  const layoutVersion = signal(0);
  const thumbReady = signal(false);
  const thumbW = signal(0);
  const thumbH = signal(0);
  const thumbX = createAnimatedValue(0);
  const thumbY = createAnimatedValue(0);

  effect(() => {
    void layoutVersion();
    const idx = activeIndex();
    const rect = idx >= 0 ? rects.get(idx) : undefined;
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    if (!thumbReady()) {
      thumbX.set(rect.x);
      thumbY.set(rect.y);
      thumbW.set(rect.width);
      thumbH.set(rect.height);
      thumbReady.set(true);
      return;
    }

    thumbW.set(rect.width);
    thumbH.set(rect.height);
    const ease = Easing.bezier(0.645, 0.045, 0.355, 1);
    Animated.parallel([
      Animated.timing(thumbX, { toValue: rect.x, duration: 200, easing: ease }),
      Animated.timing(thumbY, { toValue: rect.y, duration: 200, easing: ease }),
    ]).start();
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
          backgroundColor: token().colorFillSecondary,
          opacity: isDisabled() ? 0.65 : 1,
        },
        sem().styles.root,
        props.style,
      )}
    >
      {/* Animated sliding thumb */}
      <If when={thumbReady() && activeIndex() >= 0}>
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: thumbW(),
            height: thumbH(),
            borderRadius: metrics().radius,
            backgroundColor: token().isDark ? token().colorBgElevated : token().colorBgContainer,
            boxShadow: token().boxShadowTertiary,
            transform: [{ translateX: thumbX }, { translateY: thumbY }],
            transitionProperty: "all",
            transitionDuration: 200,
            transitionTimingFunction: "cubic-bezier(0.645, 0.045, 0.355, 1)",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      </If>

      <Each of={normalizedOptions()}>
        {(opt, idx) => {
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
                const prev = rects.get(idx());
                if (
                  !prev ||
                  Math.abs(prev.x - origin.x) > 0.5 ||
                  Math.abs(prev.y - origin.y) > 0.5 ||
                  Math.abs(prev.width - size.width) > 0.5 ||
                  Math.abs(prev.height - size.height) > 0.5
                ) {
                  rects.set(idx(), {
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
                  ? { backgroundColor: token().colorFillTertiary }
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
                  opacity: itemDisabled() ? 0.45 : 1,
                  transitionProperty: "background-color",
                  transitionDuration: 150,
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
                      color: isSelected() ? token().colorText : token().colorTextSecondary,
                    })
                  }
                </View>
              </If>
              <If when={labelNode() !== undefined && labelNode() !== null && labelNode() !== false}>
                <View class={sem().classes.label} style={sem().styles.label}>
                  {() =>
                    renderNode(labelNode(), {
                      fontSize: metrics().fontSize,
                      fontWeight: isSelected() ? "500" : "400",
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
