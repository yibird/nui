import { signal, Text, View } from "nsh";
import type { JSX, StyleProp, ViewRef, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { alphaColor, clamp, cx, mergeStyles } from "../_utils/style";
import { useConfig } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { useToken } from "../../theme";

export type SliderValue = number | number[];

export interface SliderMarkObj {
  style?: StyleProp<ViewStyle>;
  label?: JSX.Element;
}

export type SliderMarks = Record<number, JSX.Element | SliderMarkObj>;

export interface SliderTooltipProps {
  open?: boolean;
  formatter?: ((value?: number) => JSX.Element) | null;
  placement?: string;
}

export type SliderSemanticName = "root" | "tracks" | "track" | "rail" | "handle";

export interface SliderProps {
  min?: number;
  max?: number;
  step?: number | null;
  value?: SliderValue;
  defaultValue?: SliderValue;
  range?: boolean;
  vertical?: boolean;
  reverse?: boolean;
  disabled?: boolean | boolean[];
  dots?: boolean;
  included?: boolean;
  marks?: SliderMarks;
  tooltip?: SliderTooltipProps;
  class?: string;
  rootClass?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<SliderProps, SliderSemanticName>;
  styles?: SemanticStylesType<SliderProps, SliderSemanticName>;
  onChange?: (value: SliderValue) => void;
  onChangeComplete?: (value: SliderValue) => void;
}

function getDecimalPrecision(num: number): number {
  const s = String(num);
  const idx = s.indexOf(".");
  return idx === -1 ? 0 : s.length - idx - 1;
}

export function Slider(props: SliderProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const trackLength = signal(200);
  const draggingIdx = signal(-1);
  const hoveredIdx = signal(-1);
  const trackHovered = signal(false);
  let trackRef: ViewRef | null = null;
  let cachedPageOrigin = { x: 0, y: 0 };

  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const isVertical = () => Boolean(props.vertical);
  const isReverse = () => Boolean(props.reverse);
  const isRange = () => Boolean(props.range);
  const isIncluded = () => props.included !== false;
  const sem = () => resolveSemantic(props, props.classes, props.styles);

  const isAllDisabled = () => {
    if (Array.isArray(props.disabled)) return props.disabled.every(Boolean);
    return Boolean(props.disabled ?? cfg.componentDisabled());
  };

  const isHandleDisabled = (idx: number) => {
    if (Array.isArray(props.disabled)) return Boolean(props.disabled[idx]);
    return Boolean(props.disabled ?? cfg.componentDisabled());
  };

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [rawVal, setRawVal] = useMergedState<SliderValue>(
    () => (props.range ? [min(), min()] : min()),
    {
      value: () => {
        if (props.value !== undefined) return props.value;
        if (isFormBound()) {
          const fv = formCtx.value?.();
          if (fv === undefined || fv === null) return props.range ? [min(), min()] : min();
          return fv as SliderValue;
        }
        return undefined;
      },
      defaultValue: () => props.defaultValue,
    },
  );

  const values = (): number[] => {
    const cur = rawVal();
    if (isRange()) {
      if (Array.isArray(cur) && cur.length >= 2) {
        return cur.map((v) => clamp(v, min(), max()));
      }
      return [min(), clamp(typeof cur === "number" ? cur : min(), min(), max())];
    }
    const n = Array.isArray(cur) ? (cur[0] ?? min()) : (cur ?? min());
    return [clamp(n, min(), max())];
  };

  const markKeys = (): number[] => {
    if (!props.marks) return [];
    return Object.keys(props.marks)
      .map(Number)
      .filter((k) => Number.isFinite(k) && k >= min() && k <= max())
      .sort((a, b) => a - b);
  };

  const dotValues = (): number[] => {
    const set = new Set<number>();
    for (const k of markKeys()) set.add(k);
    if (props.dots && props.step && props.step > 0) {
      const span = max() - min();
      const count = Math.floor(span / props.step);
      if (count <= 100) {
        const dp = getDecimalPrecision(props.step);
        for (let i = 0; i <= count; i += 1) {
          set.add(Number((min() + i * props.step).toFixed(dp)));
        }
        set.add(max());
      }
    }
    return Array.from(set).sort((a, b) => a - b);
  };

  const ratioOf = (v: number): number => {
    const span = max() - min();
    if (span <= 0) return 0;
    const r = clamp((v - min()) / span, 0, 1);
    return isReverse() ? 1 - r : r;
  };

  const valueFromRatio = (rawRatio: number): number => {
    const r = isReverse() ? 1 - clamp(rawRatio, 0, 1) : clamp(rawRatio, 0, 1);
    const raw = min() + r * (max() - min());
    if (props.step === null) {
      const keys = markKeys();
      if (keys.length === 0) return clamp(raw, min(), max());
      let best = keys[0]!;
      let bestDist = Math.abs(raw - best);
      for (const k of keys) {
        const d = Math.abs(raw - k);
        if (d < bestDist) {
          best = k;
          bestDist = d;
        }
      }
      return best;
    }
    const step = props.step ?? 1;
    if (step <= 0) return clamp(raw, min(), max());
    const dp = Math.max(getDecimalPrecision(step), getDecimalPrecision(min()));
    const snapped = Math.round((raw - min()) / step) * step + min();
    return clamp(Number(snapped.toFixed(dp)), min(), max());
  };

  const commitValue = (nextArr: number[], complete = false) => {
    const out: SliderValue = isRange() ? [...nextArr] : nextArr[0]!;
    setRawVal(out);
    props.onChange?.(out);
    formCtx.onFieldChange?.(out);
    if (complete) props.onChangeComplete?.(out);
  };

  const ratioFromPage = (pageX: number, pageY: number): number => {
    const len = Math.max(1, trackLength());
    if (isVertical()) {
      const offset = pageY - cachedPageOrigin.y;
      return clamp(1 - offset / len, 0, 1);
    }
    return clamp((pageX - cachedPageOrigin.x) / len, 0, 1);
  };

  const ratioFromLocal = (localX: number, localY: number): number => {
    const len = Math.max(1, trackLength());
    if (isVertical()) return clamp(1 - localY / len, 0, 1);
    return clamp(localX / len, 0, 1);
  };

  const pickHandleIndex = (targetVal: number): number => {
    if (!isRange()) return 0;
    const arr = values();
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < arr.length; i += 1) {
      if (isHandleDisabled(i)) continue;
      const d = Math.abs(arr[i]! - targetVal);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  const updateAtIndex = (idx: number, nextV: number, complete = false) => {
    if (isHandleDisabled(idx)) return;
    const arr = [...values()];
    if (isRange()) {
      arr[idx] = nextV;
      // Keep handles sorted smoothly when dragging past one another
      if (arr.length === 2 && arr[0]! > arr[1]!) {
        const tmp = arr[0]!;
        arr[0] = arr[1]!;
        arr[1] = tmp;
        if (draggingIdx() === idx) {
          draggingIdx.set(idx === 0 ? 1 : 0);
        }
      }
      commitValue(arr, complete);
    } else {
      commitValue([nextV], complete);
    }
  };

  const refreshOriginAndStart = (localX: number, localY: number, pageX: number, pageY: number) => {
    if (isAllDisabled()) return;
    cachedPageOrigin = { x: pageX - localX, y: pageY - localY };
    const ratio = ratioFromLocal(localX, localY);
    const v = valueFromRatio(ratio);
    const idx = pickHandleIndex(v);
    if (isHandleDisabled(idx)) return;
    draggingIdx.set(idx);
    updateAtIndex(idx, v, false);
    trackRef?.measure().then((m) => {
      if (m) cachedPageOrigin = m.pagePosition;
    });
  };

  const finishDrag = () => {
    const idx = draggingIdx();
    if (idx < 0) return;
    draggingIdx.set(-1);
    const out: SliderValue = isRange() ? [...values()] : values()[0]!;
    props.onChangeComplete?.(out);
  };

  const trackRangeStyle = (): ViewStyle => {
    const arr = values();
    const startRatio = isRange()
      ? Math.min(ratioOf(arr[0]!), ratioOf(arr[1]!))
      : isReverse()
        ? ratioOf(arr[0]!)
        : 0;
    const endRatio = isRange()
      ? Math.max(ratioOf(arr[0]!), ratioOf(arr[1]!))
      : isReverse()
        ? 1
        : ratioOf(arr[0]!);
    const spanPct = `${(endRatio - startRatio) * 100}%` as `${number}%`;
    const offsetPct = `${startRatio * 100}%` as `${number}%`;
    if (isVertical()) {
      return {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: offsetPct,
        height: spanPct,
      };
    }
    return {
      position: "absolute",
      top: 0,
      bottom: 0,
      left: offsetPct,
      width: spanPct,
    };
  };

  const isValueInRange = (v: number): boolean => {
    const arr = values();
    if (isRange()) {
      const lo = Math.min(arr[0]!, arr[1]!);
      const hi = Math.max(arr[0]!, arr[1]!);
      return v >= lo && v <= hi;
    }
    return v <= arr[0]!;
  };

  const shouldShowTooltip = (idx: number): boolean => {
    if (props.tooltip?.formatter === null) return false;
    if (props.tooltip?.open === true) return true;
    if (props.tooltip?.open === false) return false;
    return draggingIdx() === idx || hoveredIdx() === idx;
  };

  const formatTooltip = (v: number): JSX.Element => {
    if (props.tooltip?.formatter) {
      return renderNode(props.tooltip.formatter(v), { fontSize: token().fontSizeSM, color: token().colorTextLightSolid });
    }
    return <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextLightSolid }}>{String(v)}</Text>;
  };

  const hasMarks = () => markKeys().length > 0;
  const railThickness = 4;
  const handleSize = 12;

  return (
    <View
      testID={props.testID}
      class={cx(props.class ?? props.rootClass, sem().classes.root)}
      onMouseEnter={() => trackHovered.set(true)}
      onMouseLeave={() => {
        trackHovered.set(false);
        hoveredIdx.set(-1);
        if (draggingIdx() >= 0) finishDrag();
      }}
      onMouseMove={(e) => {
        if (draggingIdx() >= 0 && e.pressedButton !== null) {
          const r = ratioFromPage(e.pagePosition.x, e.pagePosition.y);
          updateAtIndex(draggingIdx(), valueFromRatio(r), false);
        }
      }}
      onMouseUp={() => finishDrag()}
      style={mergeStyles(
        {
          position: "relative",
          flexDirection: isVertical() ? "row" : "column",
          width: isVertical() ? (hasMarks() ? 64 : 28) : "100%",
          height: isVertical() ? 200 : undefined,
          paddingVertical: isVertical() ? 6 : 8,
          paddingHorizontal: isVertical() ? 8 : 6,
          paddingBottom: !isVertical() && hasMarks() ? 26 : 8,
          opacity: isAllDisabled() ? 0.6 : 1,
          userSelect: "none",
        },
        props.style,
        sem().styles.root,
      )}
    >
      {/* Interactive track hit region */}
      <View
        ref={(n) => { trackRef = n; }}
        onLayout={(e) => {
          const len = isVertical() ? e.bounds.size.height : e.bounds.size.width;
          if (len > 0) trackLength.set(len);
        }}
        onPressDown={(e) => refreshOriginAndStart(e.position.x, e.position.y, e.pagePosition.x, e.pagePosition.y)}
        onPressUp={() => finishDrag()}
        onTouchStart={(e) => refreshOriginAndStart(e.locationX, e.locationY, e.pageX, e.pageY)}
        onTouchMove={(e) => {
          if (draggingIdx() >= 0) {
            const r = ratioFromPage(e.pageX, e.pageY);
            updateAtIndex(draggingIdx(), valueFromRatio(r), false);
          }
        }}
        onTouchEnd={() => finishDrag()}
        onTouchCancel={() => finishDrag()}
        onStartShouldSetResponder={() => !isAllDisabled()}
        onResponderMove={(e) => {
          if (draggingIdx() >= 0) {
            const r = ratioFromPage(e.pageX, e.pageY);
            updateAtIndex(draggingIdx(), valueFromRatio(r), false);
          }
        }}
        onResponderRelease={() => finishDrag()}
        onResponderTerminate={() => finishDrag()}
        style={{
          position: "relative",
          width: isVertical() ? 16 : "100%",
          height: isVertical() ? "100%" : 16,
          alignItems: "center",
          justifyContent: "center",
          cursor: isAllDisabled() ? "not-allowed" : "pointer",
        }}
      >
        {/* Rail */}
        <View
          class={sem().classes.rail}
          style={mergeStyles(
            {
              position: "relative",
              width: isVertical() ? railThickness : "100%",
              height: isVertical() ? "100%" : railThickness,
              borderRadius: railThickness / 2,
              backgroundColor: trackHovered() && !isAllDisabled() ? token().colorFillSecondary : token().colorFillTertiary,
            },
            sem().styles.rail,
          )}
        >
          {/* Active included track */}
          <If when={isIncluded()}>
            <View
              class={cx(sem().classes.tracks, sem().classes.track)}
              style={mergeStyles(
                trackRangeStyle(),
                {
                  borderRadius: railThickness / 2,
                  backgroundColor: isAllDisabled()
                    ? token().colorTextQuaternary
                    : trackHovered()
                      ? token().colorPrimaryHover
                      : token().colorPrimaryBorderHover,
                },
                sem().styles.tracks,
                sem().styles.track,
              )}
            />
          </If>

          {/* Dots */}
          <Each of={dotValues()} key="index">
            {(dv) => {
              const rPct = () => `${ratioOf(dv()) * 100}%` as `${number}%`;
              const active = () => isIncluded() && isValueInRange(dv());
              return (
                <View
                  style={{
                    position: "absolute",
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: token().colorBgContainer,
                    borderWidth: 2,
                    borderColor: active() ? token().colorPrimaryBorder : token().colorBorderSecondary,
                    left: isVertical() ? -2 : rPct(),
                    bottom: isVertical() ? rPct() : -2,
                    marginLeft: isVertical() ? 0 : -4,
                    marginBottom: isVertical() ? -4 : 0,
                    pointerEvents: "none",
                  }}
                />
              );
            }}
          </Each>

          {/* Handles */}
          <Each of={values()} key="index">
            {(hv, idxAcc) => {
              const idx = () => idxAcc();
              const rPct = () => `${ratioOf(hv()) * 100}%` as `${number}%`;
              const active = () => draggingIdx() === idx() || hoveredIdx() === idx();
              const disabled = () => isHandleDisabled(idx());
              const sz = () => (active() && !disabled() ? handleSize + 2 : handleSize);
              return (
                <View
                  role="adjustable"
                  accessibilityLabel={isRange() ? `Slider handle ${idx() + 1}` : "Slider handle"}
                  accessibilityState={{ disabled: disabled() }}
                  accessibilityValue={{ min: min(), max: max(), now: hv() }}
                  onMouseEnter={() => { if (!disabled()) hoveredIdx.set(idx()); }}
                  onMouseLeave={() => { if (hoveredIdx() === idx() && draggingIdx() !== idx()) hoveredIdx.set(-1); }}
                  style={mergeStyles(
                    {
                      position: "absolute",
                      width: sz(),
                      height: sz(),
                      borderRadius: sz() / 2,
                      backgroundColor: token().colorBgElevated,
                      borderWidth: active() && !disabled() ? 3 : 2,
                      borderColor: disabled()
                        ? token().colorTextQuaternary
                        : active()
                          ? token().colorPrimary
                          : token().colorPrimaryBorderHover,
                      left: isVertical() ? -(sz() - railThickness) / 2 : rPct(),
                      bottom: isVertical() ? rPct() : -(sz() - railThickness) / 2,
                      marginLeft: isVertical() ? 0 : -sz() / 2,
                      marginBottom: isVertical() ? -sz() / 2 : 0,
                      boxShadow: active() && !disabled()
                        ? `0 0 0 4px ${alphaColor(token().colorPrimary, 0.16)}`
                        : undefined,
                      zIndex: active() ? 3 : 2,
                      alignItems: "center",
                      justifyContent: "center",
                    },
                    sem().styles.handle,
                  )}
                >
                  <If when={shouldShowTooltip(idx())}>
                    <View
                      style={{
                        position: "absolute",
                        bottom: isVertical() ? undefined : sz() + 8,
                        left: isVertical() ? sz() + 10 : undefined,
                        width: "max-content",
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                        borderRadius: token().borderRadiusSM,
                        backgroundColor: token().colorBgSpotlight,
                        pointerEvents: "none",
                        zIndex: 10,
                      }}
                    >
                      {formatTooltip(hv())}
                    </View>
                  </If>
                </View>
              );
            }}
          </Each>
        </View>
      </View>

      {/* Marks labels */}
      <If when={hasMarks()}>
        <View
          style={{
            position: "absolute",
            left: isVertical() ? 30 : 6,
            right: isVertical() ? undefined : 6,
            top: isVertical() ? 6 : undefined,
            bottom: isVertical() ? 6 : 2,
            height: isVertical() ? undefined : 18,
          }}
        >
          <Each of={markKeys()} key="index">
            {(mk) => {
              const ratio = () => ratioOf(mk());
              const rPct = () => `${ratio() * 100}%` as `${number}%`;
              const markPosStyle = (): ViewStyle => {
                if (isVertical()) {
                  return {
                    left: 0,
                    bottom: rPct(),
                    transform: [{ translateY: 7 }],
                  };
                }
                if (ratio() <= 0.02) {
                  return { left: 0, bottom: 0 };
                }
                if (ratio() >= 0.98) {
                  return { right: 0, bottom: 0 };
                }
                return {
                  left: rPct(),
                  bottom: 0,
                  transform: [{ translateX: -14 }],
                };
              };
              const entry = () => props.marks?.[mk()];
              const isObj = () => {
                const e = entry();
                return e !== null && typeof e === "object" && !Array.isArray(e) && ("label" in e || "style" in e);
              };
              const label = () => (isObj() ? (entry() as SliderMarkObj).label : (entry() as JSX.Element));
              const customStyle = () => (isObj() ? (entry() as SliderMarkObj).style : undefined);
              const active = () => isIncluded() && isValueInRange(mk());
              return (
                <View
                  onPress={() => {
                    if (!isAllDisabled()) {
                      const idx = pickHandleIndex(mk());
                      updateAtIndex(idx, mk(), true);
                    }
                  }}
                  style={mergeStyles(
                    {
                      position: "absolute",
                      cursor: isAllDisabled() ? "not-allowed" : "pointer",
                    },
                    markPosStyle(),
                    customStyle(),
                  )}
                >
                  {renderNode(label(), {
                    fontSize: token().fontSizeSM,
                    color: active() ? token().colorText : token().colorTextDescription,
                  })}
                </View>
              );
            }}
          </Each>
        </View>
      </If>
    </View>
  );
}

export default Slider;
