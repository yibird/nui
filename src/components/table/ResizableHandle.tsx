import { PanResponder, signal, View } from "nsh";
import type { JSX } from "nsh";
import { useThrottle } from "../_hooks";
import type { ColumnType } from "./types";

export interface ResizableHandleProps<T> {
  col: ColumnType<T>;
  colKey: string;
  getCurrentWidth: () => number;
  onResize: (width: number) => void;
  borderColor: string;
  activeColor: string;
}

export function ResizableHandle<T>(props: ResizableHandleProps<T>): JSX.Element {
  const dragging = signal(false);
  const hovered = signal(false);
  let startW = 120;

  const throttledResize = useThrottle(
    (width: number) => props.onResize(width),
    16,
    { leading: true, trailing: true },
  );

  const pan = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      startW = props.getCurrentWidth();
      dragging.set(true);
    },
    onPanResponderMove: (_e, g) => {
      const minW = props.col.minWidth ?? 50;
      const next = Math.max(minW, Math.round(startW + g.dx));
      throttledResize(next);
    },
    onPanResponderRelease: (_e, g) => {
      throttledResize.cancel();
      const minW = props.col.minWidth ?? 50;
      const next = Math.max(minW, Math.round(startW + g.dx));
      dragging.set(false);
      props.onResize(next);
    },
    onPanResponderTerminate: () => {
      throttledResize.cancel();
      dragging.set(false);
    },
  });

  return (
    <View
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      {...pan.panHandlers}
      style={{
        position: "absolute",
        top: 0,
        right: -4,
        bottom: 0,
        width: 8,
        cursor: "col-resize",
        zIndex: 6,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: dragging() ? 2 : 1,
          height: dragging() || hovered() ? "100%" : 0,
          backgroundColor: dragging() || hovered() ? props.activeColor : props.borderColor,
          pointerEvents: "none",
        }}
      />
    </View>
  );
}
