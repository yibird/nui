import { computed, signal, Text, View } from "nsh";
import type { JSX, ViewRef } from "nsh";
import { useMergedState } from "../_hooks";
import { motionDuration, PopupOverlay } from "../_internal";
import { clamp, mergeStyles } from "../_utils/style";
import { normalizeSize, useConfig } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { renderTintedNode, StarFilled } from "../_icons";
import { useToken } from "../../theme";
import type { RateProps } from "./types";

export type { RateCharacterInfo, RateProps } from "./types";

export function Rate(props: RateProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const hoverValue = signal<number | null>(null);
  const focused = signal(false);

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
    if (s === "small") return 15;
    if (s === "large") return 25;
    return 20;
  };

  const activeColor = () => token().yellow6 ?? "#fadb14";
  const inactiveColor = () => (token().isDark ? "rgba(255,255,255,0.16)" : token().colorFillSecondary);
  const displayValue = () => hoverValue() ?? val();
  const indices = computed(() => Array.from({ length: count() }, (_, i) => i));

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
      return renderTintedNode(node, () => color, { fontSize: sz, lineHeight: sz, color });
    }
    return <StarFilled size={sz} color={color} />;
  };

  const getTooltipText = (idx: number): string | null => {
    const entry = props.tooltips?.[idx];
    if (!entry) return null;
    return typeof entry === "string" ? entry : (entry.title ?? null);
  };

  const handleKeyDown = (e: { key: string }) => {
    if (isDisabled() || props.keyboard === false) return;
    const step = props.allowHalf ? 0.5 : 1;
    const isRtl = cfg.direction() === "rtl";
    const incKey = isRtl ? "ArrowLeft" : "ArrowRight";
    const decKey = isRtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === incKey || e.key === "ArrowUp") {
      setVal(clamp(val() + step, 0, count()));
    } else if (e.key === decKey || e.key === "ArrowDown") {
      const next = val() - step;
      setVal(next <= 0 && allowClear() ? 0 : clamp(next, allowClear() ? 0 : step, count()));
    }
  };

  return (
    <View
      role="group"
      testID={props.testID}
      class={props.class ?? props.rootClass}
      focusable={!isDisabled()}
      onKeyDown={handleKeyDown}
      onFocus={() => {
        focused.set(true);
        props.onFocus?.();
      }}
      onBlur={() => {
        focused.set(false);
        props.onBlur?.();
        formCtx.onFieldBlur?.();
      }}
      onMouseLeave={() => setHover(null)}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          borderRadius: token().borderRadiusSM,
          boxShadow: focused() && !isDisabled() && token().focusOutline ? `0 0 0 ${token().controlOutlineWidth}px ${token().controlOutline}` : undefined,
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
          const starRef = signal<ViewRef | null>(null);

          return (
            <View
              ref={(el) => starRef.set(el)}
              style={{
                position: "relative",
                minWidth: sz(),
                height: sz(),
                alignItems: "center",
                justifyContent: "center",
                cursor: isDisabled() ? "default" : "pointer",
                transform: isHoveredStar() && !isDisabled() ? [{ scale: 1.1 }] : undefined,
                transitionProperty: "transform",
                transitionDuration: motionDuration(token(), 200),
              }}
            >
              {/* Background (inactive) character */}
              <View style={{ minWidth: sz(), height: sz(), alignItems: "center", justifyContent: "center" }}>
                {renderChar(idx(), false)}
              </View>

              {/* Foreground (full or half-clipped) active character */}
              <If when={isFull() || isHalf()}>
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    ...(cfg.direction() === "rtl"
                      ? { left: isHalf() ? "50%" : 0, right: 0, alignItems: "flex-end" }
                      : { left: 0, right: isHalf() ? "50%" : 0, alignItems: "flex-start" }),
                    height: sz(),
                    overflow: "hidden",
                    justifyContent: "center",
                    pointerEvents: "none",
                  }}
                >
                  <View style={{ minWidth: sz(), height: sz(), alignItems: "center", justifyContent: "center" }}>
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
                  accessibilityLabel={
                    cfg.direction() === "rtl"
                      ? (getTooltipText(idx()) ?? `${starNum()} star`)
                      : (getTooltipText(idx()) ? `${getTooltipText(idx())} half` : `${starNum() - 0.5} star`)
                  }
                  accessibilityState={{ checked: cfg.direction() === "rtl" ? isFull() : (isHalf() || isFull()), disabled: isDisabled() }}
                  onMouseEnter={() => setHover(cfg.direction() === "rtl" ? starNum() : starNum() - 0.5)}
                  onPress={() => handleSelect(cfg.direction() === "rtl" ? starNum() : starNum() - 0.5)}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: "50%",
                    height: sz(),
                  }}
                />
                <View
                  role="radio"
                  accessibilityLabel={
                    cfg.direction() === "rtl"
                      ? (getTooltipText(idx()) ? `${getTooltipText(idx())} half` : `${starNum() - 0.5} star`)
                      : (getTooltipText(idx()) ?? `${starNum()} star`)
                  }
                  accessibilityState={{ checked: cfg.direction() === "rtl" ? (isHalf() || isFull()) : isFull(), disabled: isDisabled() }}
                  onMouseEnter={() => setHover(cfg.direction() === "rtl" ? starNum() - 0.5 : starNum())}
                  onPress={() => handleSelect(cfg.direction() === "rtl" ? starNum() - 0.5 : starNum())}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: "50%",
                    right: 0,
                    height: sz(),
                  }}
                />
              </If>

              {/* Tooltip bubble via Overlay so overflow:hidden ancestors cannot clip it */}
              <PopupOverlay
                open={tipText() !== null}
                anchor={starRef()}
                placement="top"
                motion="zoom"
                duration={120}
                arrow
                arrowColor={token().colorBgSpotlight}
                offset={10}
              >
                <View
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 6,
                    borderRadius: token().borderRadius,
                    backgroundColor: token().colorBgSpotlight,
                    alignItems: "center",
                    pointerEvents: "none",
                  }}
                >
                  <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextLightSolid }}>
                    {tipText() ?? ""}
                  </Text>
                </View>
              </PopupOverlay>
            </View>
          );
        }}
      </Each>
    </View>
  );
}

export default Rate;
