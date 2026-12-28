import { Animated, cleanup, computed, createAnimatedValue, PanResponder, signal, Text, View } from "nsh";
import type { JSX, KeyEvent, ViewRef, ViewStyle } from "nsh";
import { useMergedState, useThrottle } from "../_hooks";
import { EASE_OUT } from "../_constant/motion";
import { isArray, isNumber, isObject, isPlainObject } from "../_utils/is";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { alphaColor, clamp, cx, mergeStyles } from "../_utils/style";
import { useConfig } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { useToken } from "../../theme";
import type {
  SliderMarkObj,
  SliderProps,
  SliderRangeConfig,
  SliderTooltipPlacement,
  SliderValue,
} from "./types";

export type {
  SliderMarkObj,
  SliderMarks,
  SliderProps,
  SliderRangeConfig,
  SliderRef,
  SliderSemanticName,
  SliderTooltipPlacement,
  SliderTooltipProps,
  SliderValue,
} from "./types";

function getDecimalPrecision(num: number): number {
  const s = String(num);
  const idx = s.indexOf(".");
  return idx === -1 ? 0 : s.length - idx - 1;
}

function SliderTooltipBubble(props: {
  placement: SliderTooltipPlacement;
  content: JSX.Element;
  handleSize: number;
}): JSX.Element {
  const { token } = useToken();
  const useMotion = token().motion !== false;
  const opacity = createAnimatedValue(useMotion ? 0 : 1);
  const scale = createAnimatedValue(useMotion ? 0.85 : 1);

  if (useMotion) {
    const anim = Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 120, easing: EASE_OUT }),
      Animated.timing(scale, { toValue: 1, duration: 120, easing: EASE_OUT }),
    ]);
    anim.start();
    cleanup(() => anim.stop());
  }

  const bg = () => token().colorBgSpotlight;
  const arrowSize = 6;

  const anchorStyle = (): ViewStyle => {
    const gap = 8;
    if (props.placement === "bottom") {
      return {
        position: "absolute",
        top: props.handleSize + gap,
        left: props.handleSize / 2,
        width: 0,
        height: 0,
        alignItems: "center",
        justifyContent: "flex-start",
        pointerEvents: "none",
        zIndex: 20,
      };
    }
    if (props.placement === "left") {
      return {
        position: "absolute",
        right: props.handleSize + gap,
        top: props.handleSize / 2,
        width: 0,
        height: 0,
        justifyContent: "center",
        alignItems: "flex-end",
        pointerEvents: "none",
        zIndex: 20,
      };
    }
    if (props.placement === "right") {
      return {
        position: "absolute",
        left: props.handleSize + gap,
        top: props.handleSize / 2,
        width: 0,
        height: 0,
        justifyContent: "center",
        alignItems: "flex-start",
        pointerEvents: "none",
        zIndex: 20,
      };
    }
    return {
      position: "absolute",
      bottom: props.handleSize + gap,
      left: props.handleSize / 2,
      width: 0,
      height: 0,
      alignItems: "center",
      justifyContent: "flex-end",
      pointerEvents: "none",
      zIndex: 20,
    };
  };

  const arrowStyle = (): ViewStyle => {
    const base: ViewStyle = {
      position: "absolute",
      width: arrowSize,
      height: arrowSize,
      backgroundColor: bg(),
      transform: [{ rotate: "45deg" }],
    };
    if (props.placement === "bottom") {
      return { ...base, top: -arrowSize / 2, left: "50%", marginLeft: -arrowSize / 2 };
    }
    if (props.placement === "left") {
      return { ...base, right: -arrowSize / 2, top: "50%", marginTop: -arrowSize / 2 };
    }
    if (props.placement === "right") {
      return { ...base, left: -arrowSize / 2, top: "50%", marginTop: -arrowSize / 2 };
    }
    return { ...base, bottom: -arrowSize / 2, left: "50%", marginLeft: -arrowSize / 2 };
  };

  return (
    <View style={anchorStyle()}>
      <View
        style={{
          position: "relative",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          minWidth: 28,
          minHeight: 24,
          width: "max-content",
          paddingHorizontal: 8,
          paddingVertical: 4,
          borderRadius: token().borderRadius,
          backgroundColor: bg(),
          boxShadow: token().boxShadowSecondary,
          opacity,
          transform: [{ scale }],
        }}
      >
        {props.content}
        <View style={arrowStyle()} />
      </View>
    </View>
  );
}

export function Slider(props: SliderProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const trackLength = signal(200);
  const draggingIdx = signal(-1);
  const trackDragging = signal(false);
  const hoveredIdx = signal(-1);
  const focusedIdx = signal(-1);
  const trackHovered = signal(false);
  let trackRef: ViewRef | null = null;
  let cachedPageOrigin = { x: 0, y: 0 };
  let dragStartRatio = 0;
  let dragStartValues: number[] = [];
  let dragRemoved = false;
  let gestureGen = 0;
  let measuring = false;
  let grantPoint: { x: number; y: number } | null = null;
  let pendingPoint: { x: number; y: number } | null = null;
  let pendingRelease = false;
  const handleRefs = new Map<number, ViewRef>();

  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const isVertical = () =>
    props.orientation !== undefined ? props.orientation === "vertical" : Boolean(props.vertical);
  const isReverse = () => Boolean(props.reverse);
  const isRange = () => Boolean(props.range);
  const rangeConfig = (): SliderRangeConfig =>
    isObject(props.range) ? props.range : {};
  const isDraggableTrack = () => isRange() && Boolean(rangeConfig().draggableTrack);
  const isEditable = () => isRange() && Boolean(rangeConfig().editable);
  const minCount = () => rangeConfig().minCount ?? 1;
  const maxCount = () => rangeConfig().maxCount;
  const isIncluded = () => props.included !== false;
  const isKeyboardEnabled = () => props.keyboard !== false;
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const isAllDisabled = () => {
    if (isArray(props.disabled)) return props.disabled.every(Boolean);
    return Boolean(props.disabled ?? cfg.componentDisabled());
  };

  const isHandleDisabled = (idx: number) => {
    if (isArray(props.disabled)) return Boolean(props.disabled[idx]);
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

  const values = computed<number[]>(() => {
    const cur = rawVal();
    if (isRange()) {
      if (isArray(cur) && cur.length > 0) {
        return cur.map((v) => clamp(v, min(), max()));
      }
      return [min(), clamp(isNumber(cur) ? cur : min(), min(), max())];
    }
    const n = isArray(cur) ? (cur[0] ?? min()) : (cur ?? min());
    return [clamp(n, min(), max())];
  });

  const markKeys = computed<number[]>(() => {
    if (!props.marks) return [];
    return Object.keys(props.marks)
      .map(Number)
      .filter((k) => Number.isFinite(k) && k >= min() && k <= max())
      .sort((a, b) => a - b);
  });

  const dotValues = computed<number[]>(() => {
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
  });

  const ratioOf = (v: number): number => {
    const span = max() - min();
    if (span <= 0) return 0;
    const r = clamp((v - min()) / span, 0, 1);
    return isReverse() ? 1 - r : r;
  };

  const snapValue = (raw: number): number => {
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

  const valueFromRatio = (rawRatio: number): number => {
    const r = isReverse() ? 1 - clamp(rawRatio, 0, 1) : clamp(rawRatio, 0, 1);
    return snapValue(min() + r * (max() - min()));
  };

  const commitValue = (nextArr: number[], complete = false) => {
    const prevArr = values();
    const unchanged =
      prevArr.length === nextArr.length && prevArr.every((v, i) => v === nextArr[i]);
    const out: SliderValue = isRange() ? [...nextArr] : nextArr[0]!;
    if (!unchanged) {
      setRawVal(out);
      props.onChange?.(out);
      formCtx.onFieldChange?.(out);
    }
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
      // Do not allow dragging past a disabled handle when per-handle disabled flags are set.
      if (isArray(props.disabled)) {
        let loBound = min();
        let hiBound = max();
        for (let i = 0; i < idx; i += 1) {
          if (isHandleDisabled(i)) loBound = Math.max(loBound, arr[i]!);
        }
        for (let i = idx + 1; i < arr.length; i += 1) {
          if (isHandleDisabled(i)) hiBound = Math.min(hiBound, arr[i]!);
        }
        nextV = clamp(nextV, loBound, hiBound);
      }
      arr[idx] = nextV;
      // Sort handles cleanly when crossing past one another, keeping dragged handle active.
      const tagged = arr.map((val, i) => ({ val, isTarget: i === idx }));
      tagged.sort((a, b) => a.val - b.val);
      const nextIdx = tagged.findIndex((item) => item.isTarget);
      if (nextIdx >= 0 && nextIdx !== idx) {
        if (draggingIdx() === idx) draggingIdx.set(nextIdx);
        if (focusedIdx() === idx) focusedIdx.set(nextIdx);
      }
      commitValue(tagged.map((item) => item.val), complete);
    } else {
      commitValue([nextV], complete);
    }
  };

  const removeHandleAt = (idx: number) => {
    if (!isEditable()) return;
    const arr = values();
    if (arr.length <= minCount() || isHandleDisabled(idx)) return;
    const next = arr.filter((_, i) => i !== idx);
    draggingIdx.set(-1);
    hoveredIdx.set(-1);
    focusedIdx.set(-1);
    commitValue(next, true);
  };

  const applyTrackDrag = (pageX: number, pageY: number) => {
    if (!trackDragging() || dragStartValues.length === 0) return;
    const curRatio = ratioFromPage(pageX, pageY);
    const ratioDelta = isReverse() ? dragStartRatio - curRatio : curRatio - dragStartRatio;
    const span = max() - min();
    let valDelta = ratioDelta * span;
    const minStart = Math.min(...dragStartValues);
    const maxStart = Math.max(...dragStartValues);
    valDelta = clamp(valDelta, min() - minStart, max() - maxStart);
    const step = props.step ?? 1;
    if (props.step !== null && step > 0) {
      valDelta = Math.round(valDelta / step) * step;
      valDelta = clamp(valDelta, min() - minStart, max() - maxStart);
    }
    const dp = props.step && props.step > 0 ? Math.max(getDecimalPrecision(props.step), getDecimalPrecision(min())) : 2;
    const next = dragStartValues.map((sv) => clamp(Number((sv + valDelta).toFixed(dp)), min(), max()));
    commitValue(next, false);
  };

  const beginAtPagePoint = (pageX: number, pageY: number) => {
    if (isAllDisabled()) return;
    const ratio = ratioFromPage(pageX, pageY);
    const v = valueFromRatio(ratio);
    const arr = values();
    const span = Math.max(1e-6, max() - min());
    const rawValAtPtr = min() + (isReverse() ? 1 - clamp(ratio, 0, 1) : clamp(ratio, 0, 1)) * span;

    // Pressing directly on a disabled handle must be ignored (never grab a neighbor handle).
    if (isArray(props.disabled)) {
      for (let i = 0; i < arr.length; i += 1) {
        if (isHandleDisabled(i) && Math.abs(arr[i]! - rawValAtPtr) / span <= 0.04) {
          return;
        }
      }
    }

    // Draggable track when pressing strictly inside the selected range away from handles
    if (isDraggableTrack() && arr.length >= 2) {
      const lo = Math.min(...arr);
      const hi = Math.max(...arr);
      const distToClosest = Math.min(...arr.map((hv) => Math.abs(hv - rawValAtPtr))) / span;
      if (rawValAtPtr > lo && rawValAtPtr < hi && distToClosest > 0.04) {
        dragStartRatio = ratio;
        dragStartValues = [...arr];
        trackDragging.set(true);
        return;
      }
    }

    // Editable range adds a new handle when clicking away from existing handles
    if (isEditable() && (maxCount() === undefined || arr.length < maxCount()!)) {
      const minDistRatio = Math.min(...arr.map((hv) => Math.abs(hv - v))) / span;
      if (minDistRatio > 0.04) {
        const next = [...arr, v].sort((a, b) => a - b);
        const insertedIdx = next.indexOf(v);
        draggingIdx.set(insertedIdx);
        commitValue(next, false);
        return;
      }
    }

    const idx = pickHandleIndex(v);
    if (isHandleDisabled(idx)) return;
    draggingIdx.set(idx);
    if (isKeyboardEnabled()) handleRefs.get(idx)?.focus();
    updateAtIndex(idx, v, false);
  };

  const throttledMove = useThrottle(
    (pageX: number, pageY: number) => handlePointerMove(pageX, pageY),
    16,
    { leading: true, trailing: true },
  );

  const pan = PanResponder.create({
    onStartShouldSetPanResponder: () => !isAllDisabled(),
    onStartShouldSetPanResponderCapture: () => !isAllDisabled(),
    onMoveShouldSetPanResponder: () => !isAllDisabled(),
    onPanResponderTerminationRequest: () => false,
    onShouldBlockNativeResponder: () => true,
    onPanResponderGrant: (e, g) => {
      if (isAllDisabled()) return;
      const gen = ++gestureGen;
      dragRemoved = false;
      const gx = Number.isFinite(e.pageX) ? e.pageX : g.x0;
      const gy = Number.isFinite(e.pageY) ? e.pageY : g.y0;
      grantPoint = { x: gx, y: gy };
      pendingPoint = null;
      pendingRelease = false;
      measuring = true;

      const startWithMeasured = (m: { bounds: { size: { width: number; height: number } }; pagePosition: { x: number; y: number } } | null) => {
        if (gen !== gestureGen) return;
        measuring = false;
        if (m) {
          cachedPageOrigin = m.pagePosition;
          const len = isVertical() ? m.bounds.size.height : m.bounds.size.width;
          if (len > 0) trackLength.set(len);
        }
        if (grantPoint) {
          beginAtPagePoint(grantPoint.x, grantPoint.y);
        }
        if (pendingPoint) {
          handlePointerMove(pendingPoint.x, pendingPoint.y);
          pendingPoint = null;
        }
        if (pendingRelease) {
          pendingRelease = false;
          finishDrag();
        }
      };

      if (trackRef) {
        trackRef.measure().then(startWithMeasured, () => startWithMeasured(null));
      } else {
        startWithMeasured(null);
      }
    },
    onPanResponderMove: (e, g) => {
      const px = Number.isFinite(e.pageX) ? e.pageX : g.moveX;
      const py = Number.isFinite(e.pageY) ? e.pageY : g.moveY;
      if (measuring) {
        pendingPoint = { x: px, y: py };
        return;
      }
      throttledMove(px, py);
    },
    onPanResponderRelease: (e, g) => {
      const px = Number.isFinite(e.pageX) ? e.pageX : g.moveX;
      const py = Number.isFinite(e.pageY) ? e.pageY : g.moveY;
      throttledMove.cancel();
      if (measuring) {
        pendingPoint = { x: px, y: py };
        pendingRelease = true;
        return;
      }
      handlePointerMove(px, py);
      finishDrag();
    },
    onPanResponderTerminate: () => {
      gestureGen += 1;
      throttledMove.cancel();
      measuring = false;
      grantPoint = null;
      pendingPoint = null;
      pendingRelease = false;
      finishDrag();
    },
  });

  const handlePointerMove = (pageX: number, pageY: number) => {
    if (trackDragging()) {
      applyTrackDrag(pageX, pageY);
      return;
    }
    const idx = draggingIdx();
    if (idx < 0 || dragRemoved) return;
    if (isEditable() && values().length > minCount() && !isHandleDisabled(idx)) {
      const perp = isVertical() ? Math.abs(pageX - (cachedPageOrigin.x + 6)) : Math.abs(pageY - (cachedPageOrigin.y + 6));
      if (perp > 48) {
        dragRemoved = true;
        removeHandleAt(idx);
        return;
      }
    }
    const r = ratioFromPage(pageX, pageY);
    updateAtIndex(idx, valueFromRatio(r), false);
  };

  const finishDrag = () => {
    if (trackDragging()) {
      trackDragging.set(false);
      dragStartValues = [];
      props.onChangeComplete?.([...values()]);
      return;
    }
    const idx = draggingIdx();
    if (idx < 0) return;
    draggingIdx.set(-1);
    const out: SliderValue = isRange() ? [...values()] : values()[0]!;
    props.onChangeComplete?.(out);
  };

  const handleKeyDown = (idx: number, e: KeyEvent) => {
    if (!isKeyboardEnabled() || isHandleDisabled(idx)) return;
    const key = e.key || e.code;
    const arr = values();
    const cur = arr[idx]!;
    const step = props.step ?? 1;
    const stepDir = (delta: number) => (isReverse() && (key === "ArrowLeft" || key === "ArrowRight") ? -delta : delta);

    let nextVal: number | undefined;
    if (props.step === null) {
      const keys = markKeys();
      if (keys.length === 0) return;
      const exactIdx = keys.findIndex((k) => k === cur);
      if (key === "ArrowRight" || key === "ArrowUp" || key === "PageUp") {
        const move = stepDir(1);
        const baseIdx =
          exactIdx >= 0
            ? exactIdx + move
            : move > 0
              ? keys.findIndex((k) => k > cur)
              : keys.findLastIndex((k) => k < cur);
        const ni = clamp(baseIdx === -1 ? (move > 0 ? keys.length - 1 : 0) : baseIdx, 0, keys.length - 1);
        nextVal = keys[ni];
      } else if (key === "ArrowLeft" || key === "ArrowDown" || key === "PageDown") {
        const move = stepDir(-1);
        const baseIdx =
          exactIdx >= 0
            ? exactIdx + move
            : move < 0
              ? keys.findLastIndex((k) => k < cur)
              : keys.findIndex((k) => k > cur);
        const ni = clamp(baseIdx === -1 ? (move < 0 ? 0 : keys.length - 1) : baseIdx, 0, keys.length - 1);
        nextVal = keys[ni];
      } else if (key === "Home") {
        nextVal = keys[0];
      } else if (key === "End") {
        nextVal = keys[keys.length - 1];
      }
    } else if (key === "ArrowRight" || key === "ArrowUp") {
      nextVal = snapValue(cur + stepDir(step));
    } else if (key === "ArrowLeft" || key === "ArrowDown") {
      nextVal = snapValue(cur + stepDir(-step));
    } else if (key === "PageUp") {
      nextVal = snapValue(cur + stepDir(step * 10));
    } else if (key === "PageDown") {
      nextVal = snapValue(cur + stepDir(-step * 10));
    } else if (key === "Home") {
      nextVal = min();
    } else if (key === "End") {
      nextVal = max();
    } else if ((key === "Delete" || key === "Backspace") && isEditable()) {
      removeHandleAt(idx);
      return;
    }

    if (nextVal !== undefined && nextVal !== cur) {
      updateAtIndex(idx, nextVal, true);
    }
  };

  const trackRangeStyle = (): ViewStyle => {
    const arr = values();
    const startVal = isRange()
      ? Math.min(...arr)
      : props.startPoint !== undefined
        ? Math.min(props.startPoint, arr[0]!)
        : min();
    const endVal = isRange()
      ? Math.max(...arr)
      : props.startPoint !== undefined
        ? Math.max(props.startPoint, arr[0]!)
        : arr[0]!;
    const rA = ratioOf(startVal);
    const rB = ratioOf(endVal);
    const startRatio = Math.min(rA, rB);
    const endRatio = Math.max(rA, rB);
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
      const lo = Math.min(...arr);
      const hi = Math.max(...arr);
      return v >= lo && v <= hi;
    }
    if (props.startPoint !== undefined) {
      const lo = Math.min(props.startPoint, arr[0]!);
      const hi = Math.max(props.startPoint, arr[0]!);
      return v >= lo && v <= hi;
    }
    return v <= arr[0]!;
  };

  const shouldShowTooltip = (idx: number): boolean => {
    if (props.tooltip?.formatter === null) return false;
    if (props.tooltip?.open === true) return true;
    if (props.tooltip?.open === false) return false;
    return draggingIdx() === idx || hoveredIdx() === idx || focusedIdx() === idx || trackDragging();
  };

  const tooltipPlacement = (): SliderTooltipPlacement => {
    if (props.tooltip?.placement) return props.tooltip.placement;
    return isVertical() ? "right" : "top";
  };

  const formatTooltip = (v: number): JSX.Element => {
    if (props.tooltip?.formatter) {
      return renderNode(props.tooltip.formatter(v), { fontSize: token().fontSizeSM, lineHeight: 16, color: token().colorTextLightSolid });
    }
    return <Text style={{ fontSize: token().fontSizeSM, lineHeight: 16, color: token().colorTextLightSolid }}>{String(v)}</Text>;
  };

  const hasMarks = () => markKeys().length > 0;
  const railThickness = 4;
  const handleSize = 10;
  const disabledHandleColor = () => (token().isDark ? "#434343" : "#bfbfbf");

  return (
    <View
      testID={props.testID}
      class={cx(props.class ?? props.rootClass, sem().classes.root)}
      onMouseEnter={() => trackHovered.set(true)}
      onMouseLeave={() => {
        trackHovered.set(false);
        if (draggingIdx() < 0) hoveredIdx.set(-1);
      }}
      style={mergeStyles(
        {
          position: "relative",
          flexDirection: isVertical() ? "row" : "column",
          width: isVertical() ? (hasMarks() ? 64 : 12) : "100%",
          height: isVertical() ? 200 : undefined,
          paddingVertical: isVertical() ? 5 : 4,
          paddingHorizontal: isVertical() ? 4 : 5,
          paddingBottom: !isVertical() && hasMarks() ? 26 : 4,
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
          trackRef?.measure().then((m) => {
            if (m) cachedPageOrigin = m.pagePosition;
          });
        }}
        {...pan.panHandlers}
        style={{
          position: "relative",
          width: isVertical() ? 12 : "100%",
          height: isVertical() ? "100%" : 12,
          alignItems: "center",
          justifyContent: "center",
          cursor: isAllDisabled()
            ? "not-allowed"
            : trackDragging()
              ? "grabbing"
              : isDraggableTrack()
                ? "grab"
                : "pointer",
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
              borderRadius: token().borderRadiusXS,
              backgroundColor: trackHovered() && !isAllDisabled() ? token().colorFillSecondary : token().colorFillTertiary,
              transitionProperty: "colors",
              transitionDuration: 200,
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
                  borderRadius: token().borderRadiusXS,
                  backgroundColor: isAllDisabled()
                    ? token().colorFillTertiary
                    : trackHovered() || trackDragging()
                      ? token().colorPrimaryBorderHover
                      : token().colorPrimaryBorder,
                  transitionProperty: "colors",
                  transitionDuration: 200,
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
                    borderColor: isAllDisabled()
                      ? token().colorFillTertiary
                      : active()
                        ? trackHovered() || trackDragging()
                          ? token().colorPrimaryBorderHover
                          : token().colorPrimaryBorder
                        : trackHovered()
                          ? token().colorFillContentHover
                          : token().colorBorderSecondary,
                    left: isVertical() ? -2 : rPct(),
                    bottom: isVertical() ? rPct() : -2,
                    marginLeft: isVertical() ? 0 : -4,
                    marginBottom: isVertical() ? -4 : 0,
                    pointerEvents: "none",
                    transitionProperty: "colors",
                    transitionDuration: 300,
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
              const active = () => draggingIdx() === idx() || hoveredIdx() === idx() || focusedIdx() === idx();
              const disabled = () => isHandleDisabled(idx());
              const sz = () => (active() && !disabled() ? 12 : handleSize);
              return (
                <View
                  ref={(el) => {
                    if (el) handleRefs.set(idx(), el);
                    else handleRefs.delete(idx());
                  }}
                  role="adjustable"
                  focusable={!disabled() && isKeyboardEnabled()}
                  accessibilityLabel={isRange() ? `Slider handle ${idx() + 1}` : "Slider handle"}
                  accessibilityState={{ disabled: disabled() }}
                  accessibilityValue={{ min: min(), max: max(), now: hv() }}
                  onFocus={() => { if (!disabled()) focusedIdx.set(idx()); }}
                  onBlur={() => { if (focusedIdx() === idx()) focusedIdx.set(-1); }}
                  onKeyDown={(e) => handleKeyDown(idx(), e)}
                  onMouseEnter={() => { if (!disabled()) hoveredIdx.set(idx()); }}
                  onMouseLeave={() => { if (hoveredIdx() === idx() && draggingIdx() !== idx()) hoveredIdx.set(-1); }}
                  style={mergeStyles(
                    {
                      position: "absolute",
                      width: sz(),
                      height: sz(),
                      borderRadius: sz() / 2,
                      backgroundColor: token().colorBgElevated,
                      borderWidth: active() && !disabled() ? 2.5 : 2,
                      borderColor: disabled()
                        ? disabledHandleColor()
                        : active()
                          ? token().colorPrimary
                          : trackHovered() || trackDragging()
                            ? token().colorPrimaryBorderHover
                            : token().colorPrimaryBorder,
                      left: isVertical() ? -(sz() - railThickness) / 2 : rPct(),
                      bottom: isVertical() ? rPct() : -(sz() - railThickness) / 2,
                      marginLeft: isVertical() ? 0 : -sz() / 2,
                      marginBottom: isVertical() ? -sz() / 2 : 0,
                      boxShadow: active() && !disabled()
                        ? `0 0 0 6px ${alphaColor(token().colorPrimary, 0.2)}`
                        : undefined,
                      zIndex: active() ? 3 : 2,
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: disabled()
                        ? "not-allowed"
                        : draggingIdx() === idx()
                          ? "grabbing"
                          : "pointer",
                      transitionProperty: "all",
                      transitionDuration: draggingIdx() >= 0 || trackDragging() ? 0 : 200,
                    },
                    sem().styles.handle,
                  )}
                >
                  <If when={shouldShowTooltip(idx())}>
                    <SliderTooltipBubble
                      placement={tooltipPlacement()}
                      handleSize={sz()}
                      content={formatTooltip(hv())}
                    />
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
            left: isVertical() ? 18 : 5,
            right: isVertical() ? undefined : 5,
            top: isVertical() ? 5 : 16,
            bottom: isVertical() ? 5 : undefined,
            height: isVertical() ? undefined : 20,
          }}
        >
          <Each of={markKeys()} key="index">
            {(mk) => {
              const rPct = () => `${ratioOf(mk()) * 100}%` as `${number}%`;
              const markPosStyle = (): ViewStyle => {
                if (isVertical()) {
                  return {
                    left: 0,
                    bottom: rPct(),
                    height: 0,
                    justifyContent: "center",
                  };
                }
                return {
                  left: rPct(),
                  top: 0,
                  width: 0,
                  alignItems: "center",
                };
              };
              const entry = () => props.marks?.[mk()];
              const isObj = () => {
                const e = entry();
                return isPlainObject(e) && ("label" in e || "style" in e);
              };
              const label = () => (isObj() ? (entry() as SliderMarkObj).label : (entry() as JSX.Element));
              const customStyle = () => (isObj() ? (entry() as SliderMarkObj).style : undefined);
              const active = () => isIncluded() && isValueInRange(mk());
              return (
                <View
                  style={{
                    position: "absolute",
                    ...markPosStyle(),
                  }}
                >
                  <View
                    onPress={() => {
                      if (!isAllDisabled()) {
                        const idx = pickHandleIndex(mk());
                        updateAtIndex(idx, mk(), true);
                      }
                    }}
                    style={mergeStyles(
                      {
                        width: "max-content",
                        cursor: isAllDisabled() ? "not-allowed" : "pointer",
                      },
                      customStyle(),
                    )}
                  >
                    {renderNode(label(), {
                      fontSize: token().fontSize,
                      lineHeight: 18,
                      color: isAllDisabled()
                        ? token().colorTextDisabled
                        : active()
                          ? token().colorText
                          : token().colorTextDescription,
                    })}
                  </View>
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
