import { cleanup, PanResponder } from "nsh";
import type { TouchProps, ViewRef } from "nsh";
import { useThrottle } from "./useThrottle";

export interface MeasuredPanPoint {
  pageX: number;
  pageY: number;
  localX: number;
  localY: number;
  dx: number;
  dy: number;
  origin: { x: number; y: number };
  size: { width: number; height: number };
}

export interface UseMeasurePanOptions {
  getRef: () => ViewRef | null;
  enabled?: () => boolean;
  throttleMs?: number;
  onStart: (info: MeasuredPanPoint) => void;
  onMove: (info: MeasuredPanPoint) => void;
  onEnd?: (info: MeasuredPanPoint) => void;
  onTerminate?: () => void;
}

export interface UseMeasurePanReturn {
  panHandlers: TouchProps;
  updateBounds: (origin?: { x: number; y: number }, size?: { width: number; height: number }) => void;
  getOrigin: () => { x: number; y: number };
  getSize: () => { width: number; height: number };
}

/**
 * Shared PanResponder + async `ViewRef.measure()` + throttled drag controller.
 * Buffers early move/release events while initial measurement resolves so fast
 * taps and scroll-nested drags stay accurate and responsive at 60fps.
 */
export function useMeasurePan(options: UseMeasurePanOptions): UseMeasurePanReturn {
  const isEnabled = () => (options.enabled ? options.enabled() : true);
  let origin = { x: 0, y: 0 };
  let size = { width: 0, height: 0 };
  let gen = 0;
  let measuring = false;
  let grantPt: { px: number; py: number; dx: number; dy: number } | null = null;
  let pendingPt: { px: number; py: number; dx: number; dy: number } | null = null;
  let pendingRelease = false;

  const toInfo = (px: number, py: number, dx: number, dy: number): MeasuredPanPoint => ({
    pageX: px,
    pageY: py,
    localX: px - origin.x,
    localY: py - origin.y,
    dx,
    dy,
    origin,
    size,
  });

  const throttledMove = useThrottle(
    (px: number, py: number, dx: number, dy: number) => {
      options.onMove(toInfo(px, py, dx, dy));
    },
    options.throttleMs ?? 16,
    { leading: true, trailing: true },
  );

  cleanup(() => {
    gen += 1;
    measuring = false;
    grantPt = null;
    pendingPt = null;
    pendingRelease = false;
    throttledMove.cancel();
  });

  const pan = PanResponder.create({
    onStartShouldSetPanResponder: isEnabled,
    onStartShouldSetPanResponderCapture: isEnabled,
    onMoveShouldSetPanResponder: isEnabled,
    onPanResponderTerminationRequest: () => false,
    onShouldBlockNativeResponder: () => true,
    onPanResponderGrant: (e, g) => {
      if (!isEnabled()) return;
      const curGen = ++gen;
      const gx = Number.isFinite(e.pageX) ? e.pageX : g.x0;
      const gy = Number.isFinite(e.pageY) ? e.pageY : g.y0;
      grantPt = { px: gx, py: gy, dx: g.dx, dy: g.dy };
      pendingPt = null;
      pendingRelease = false;
      measuring = true;

      const finishMeasure = (
        m: { bounds: { size: { width: number; height: number } }; pagePosition: { x: number; y: number } } | null,
      ) => {
        if (curGen !== gen) return;
        measuring = false;
        if (m) {
          origin = m.pagePosition;
          size = m.bounds.size;
        }
        if (grantPt) {
          options.onStart(toInfo(grantPt.px, grantPt.py, grantPt.dx, grantPt.dy));
        }
        if (pendingPt) {
          const p = pendingPt;
          pendingPt = null;
          if (pendingRelease) {
            pendingRelease = false;
            throttledMove.cancel();
            const info = toInfo(p.px, p.py, p.dx, p.dy);
            if (options.onEnd) options.onEnd(info);
            else options.onMove(info);
          } else {
            options.onMove(toInfo(p.px, p.py, p.dx, p.dy));
          }
        } else if (pendingRelease) {
          pendingRelease = false;
          throttledMove.cancel();
          if (grantPt) {
            const info = toInfo(grantPt.px, grantPt.py, grantPt.dx, grantPt.dy);
            if (options.onEnd) options.onEnd(info);
          }
        }
      };

      const ref = options.getRef();
      if (ref) {
        ref.measure().then(finishMeasure, () => finishMeasure(null));
      } else {
        finishMeasure(null);
      }
    },
    onPanResponderMove: (e, g) => {
      const px = Number.isFinite(e.pageX) ? e.pageX : g.moveX;
      const py = Number.isFinite(e.pageY) ? e.pageY : g.moveY;
      if (measuring) {
        pendingPt = { px, py, dx: g.dx, dy: g.dy };
        return;
      }
      throttledMove(px, py, g.dx, g.dy);
    },
    onPanResponderRelease: (e, g) => {
      const px = Number.isFinite(e.pageX) ? e.pageX : g.moveX;
      const py = Number.isFinite(e.pageY) ? e.pageY : g.moveY;
      if (measuring) {
        pendingPt = { px, py, dx: g.dx, dy: g.dy };
        pendingRelease = true;
        return;
      }
      throttledMove.cancel();
      const info = toInfo(px, py, g.dx, g.dy);
      if (options.onEnd) options.onEnd(info);
      else options.onMove(info);
    },
    onPanResponderTerminate: () => {
      gen += 1;
      measuring = false;
      grantPt = null;
      pendingPt = null;
      pendingRelease = false;
      throttledMove.cancel();
      options.onTerminate?.();
    },
  });

  return {
    panHandlers: pan.panHandlers,
    updateBounds: (nextOrigin, nextSize) => {
      if (nextOrigin) origin = nextOrigin;
      if (nextSize) size = nextSize;
    },
    getOrigin: () => origin,
    getSize: () => size,
  };
}
