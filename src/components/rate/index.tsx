import { signal, Text, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { renderNode } from "../_utils/render";
import { clamp, mergeStyles } from "../_utils/style";
import { normalizeSize, useConfig, type SizeType } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { Icon } from "../icon";
import { useToken } from "../../theme";

export interface RateCharacterInfo {
  index: number;
  value: number;
  count: number;
  disabled: boolean;
}

export interface RateProps {
  count?: number;
  value?: number;
  defaultValue?: number;
  allowHalf?: boolean;
  allowClear?: boolean;
  disabled?: boolean;
  character?: JSX.Element | ((info: RateCharacterInfo) => JSX.Element);
  tooltips?: Array<string | { title?: string }>;
  size?: SizeType;
  class?: string;
  rootClass?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  onChange?: (value: number) => void;
  onHoverChange?: (value: number) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export function Rate(props: RateProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const hoverValue = signal<number | null>(null);

  const count = () => Math.max(1, props.count ?? 5);
  const isDisabled = () => Boolean(props.disabled ?? cfg.componentDisabled());
  const allowClear = () => props.allowClear !== false;

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [val, setVal] = useMergedState<number>(0, {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return fv === undefined || fv === null ? 0 : (fv as number);
      }
      return undefined;
    },
    defaultValue: () => props.defaultValue ?? 0,
    onChange: (next) => {
      props.onChange?.(next);
      formCtx.onFieldChange?.(next);
    },
  });

  const starSize = () => {
    const s = normalizeSize(props.size ?? cfg.componentSize());
    if (s === "small") return 16;
    if (s === "large") return 26;
    return 20;
  };

  const activeColor = () => token().yellow6 ?? "#fadb14";
  const inactiveColor = () => (token().isDark ? "rgba(255,255,255,0.16)" : token().colorFill);
  const displayValue = () => hoverValue() ?? val();
  const indices = () => Array.from({ length: count() }, (_, i) => i);

  const setHover = (v: number | null) => {
    if (isDisabled()) return;
    if (hoverValue() !== v) {
      hoverValue.set(v);
      props.onHoverChange?.(v ?? 0);
    }
  };

  const handleSelect = (picked: number) => {
    if (isDisabled()) return;
    const clamped = clamp(picked, 0, count());
    const next = allowClear() && clamped === val() ? 0 : clamped;
    setVal(next);
  };

  const renderChar = (idx: number, filled: boolean): JSX.Element => {
    const sz = starSize();
    const color = filled ? activeColor() : inactiveColor();
    if (props.character !== undefined) {
      const node =
        typeof props.character === "function"
          ? props.character({
              index: idx,
              value: displayValue(),
              count: count(),
              disabled: isDisabled(),
            })
          : props.character;
      return renderNode(node, { fontSize: sz, lineHeight: sz, color });
    }
    return <Icon name="star-filled" size={sz} color={color} />;
  };

  const getTooltipText = (idx: number): string | null => {
    const entry = props.tooltips?.[idx];
    if (!entry) return null;
    return typeof entry === "string" ? entry : (entry.title ?? null);
  };

  return (
    <View
      role="group"
      testID={props.testID}
      class={props.class ?? props.rootClass}
      focusable={!isDisabled()}
      onFocus={() => props.onFocus?.()}
      onBlur={() => {
        props.onBlur?.();
        formCtx.onFieldBlur?.();
      }}
      onMouseLeave={() => setHover(null)}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "center",
          gap: Math.max(4, Math.round(starSize() * 0.3)),
          opacity: isDisabled() ? 0.6 : 1,
        },
        props.style,
      )}
    >
      <Each of={indices()} key="index">
        {(idxAcc) => {
          const idx = () => idxAcc();
          const starNum = () => idx() + 1;
          const isFull = () => displayValue() >= starNum();
          const isHalf = () => Boolean(props.allowHalf) && !isFull() && displayValue() >= starNum() - 0.5;
          const isHoveredStar = () => {
            const hv = hoverValue();
            return hv !== null && Math.ceil(hv) === starNum();
          };
          const tipText = () => (isHoveredStar() ? getTooltipText(idx()) : null);
          const sz = () => starSize();

          return (
            <View
              style={{
                position: "relative",
                width: sz(),
                height: sz(),
                alignItems: "center",
                justifyContent: "center",
                cursor: isDisabled() ? "not-allowed" : "pointer",
                transform: isHoveredStar() && !isDisabled() ? [{ scale: 1.1 }] : undefined,
                transitionProperty: "transform",
                transitionDuration: 150,
              }}
            >
              {/* Background (inactive) character */}
              <View style={{ width: sz(), height: sz(), alignItems: "center", justifyContent: "center" }}>
                {renderChar(idx(), false)}
              </View>

              {/* Foreground (full or half-clipped) active character */}
              <If when={isFull() || isHalf()}>
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: isHalf() ? sz() / 2 : sz(),
                    height: sz(),
                    overflow: "hidden",
                    alignItems: "flex-start",
                    justifyContent: "center",
                    pointerEvents: "none",
                  }}
                >
                  <View style={{ width: sz(), height: sz(), alignItems: "center", justifyContent: "center" }}>
                    {renderChar(idx(), true)}
                  </View>
                </View>
              </If>

              {/* Split left/right interaction targets for half-star support */}
              <If
                when={props.allowHalf}
                else={
                  <View
                    role="radio"
                    accessibilityLabel={getTooltipText(idx()) ?? `${starNum()} star`}
                    accessibilityState={{ checked: isFull(), disabled: isDisabled() }}
                    onMouseEnter={() => setHover(starNum())}
                    onPress={() => handleSelect(starNum())}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                    }}
                  />
                }
              >
                <View
                  role="radio"
                  accessibilityLabel={getTooltipText(idx()) ? `${getTooltipText(idx())} half` : `${starNum() - 0.5} star`}
                  accessibilityState={{ checked: isHalf() || isFull(), disabled: isDisabled() }}
                  onMouseEnter={() => setHover(starNum() - 0.5)}
                  onPress={() => handleSelect(starNum() - 0.5)}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: sz() / 2,
                    height: sz(),
                  }}
                />
                <View
                  role="radio"
                  accessibilityLabel={getTooltipText(idx()) ?? `${starNum()} star`}
                  accessibilityState={{ checked: isFull(), disabled: isDisabled() }}
                  onMouseEnter={() => setHover(starNum())}
                  onPress={() => handleSelect(starNum())}
                  style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    width: sz() / 2,
                    height: sz(),
                  }}
                />
              </If>

              {/* Tooltip bubble */}
              <If when={tipText() !== null}>
                <View
                  style={{
                    position: "absolute",
                    bottom: sz() + 8,
                    width: "max-content",
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                    borderRadius: token().borderRadiusSM,
                    backgroundColor: token().colorBgSpotlight,
                    pointerEvents: "none",
                    zIndex: 10,
                  }}
                >
                  <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextLightSolid }}>
                    {tipText()!}
                  </Text>
                </View>
              </If>
            </View>
          );
        }}
      </Each>
    </View>
  );
}

export default Rate;
