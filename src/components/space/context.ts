import { cleanup, computed, context, type Accessor } from "nsh";
import type { ViewStyle } from "nsh";
import { genUid } from "../_utils/render";
import type { SizeType } from "../config-provider";

export interface SpaceCompactPosition {
  index: number;
  total: number;
  isFirst: boolean;
  isLast: boolean;
}

export interface SpaceCompactItemContextValue {
  compactSize: () => SizeType;
  compactDirection: () => "horizontal" | "vertical";
  isFirstItem: () => boolean;
  isLastItem: () => boolean;
  register?: (id: string) => () => void;
  getPosition?: (id: string) => SpaceCompactPosition;
}

export const SpaceCompactContext = context<SpaceCompactItemContextValue | null>(null);

export function useCompactItem(prefix: string): {
  compact: SpaceCompactItemContextValue | null;
  compactPos: Accessor<SpaceCompactPosition | null>;
} {
  const compact = SpaceCompactContext();
  if (compact?.register) {
    const id = genUid(prefix);
    const unregister = compact.register(id);
    cleanup(unregister);
    const compactPos = computed<SpaceCompactPosition | null>(() =>
      compact.getPosition
        ? compact.getPosition(id)
        : {
            index: compact.isFirstItem() ? 0 : 1,
            total: compact.isFirstItem() && compact.isLastItem() ? 1 : 2,
            isFirst: compact.isFirstItem(),
            isLast: compact.isLastItem(),
          },
    );
    return { compact, compactPos };
  }
  const compactPos = computed<SpaceCompactPosition | null>(() => {
    if (!compact) return null;
    const isFirst = compact.isFirstItem();
    const isLast = compact.isLastItem();
    return {
      index: isFirst ? 0 : 1,
      total: isFirst && isLast ? 1 : 2,
      isFirst,
      isLast,
    };
  });
  return { compact, compactPos };
}

export function getCompactRadiusStyle(
  baseRadius: number,
  pos: SpaceCompactPosition | null,
  isVertical: boolean,
  overlapBorderWidth = 0,
  isRtl = false,
): ViewStyle {
  if (!pos) return { borderRadius: baseRadius };
  if (isVertical) {
    return {
      borderTopLeftRadius: pos.isFirst ? baseRadius : 0,
      borderTopRightRadius: pos.isFirst ? baseRadius : 0,
      borderBottomLeftRadius: pos.isLast ? baseRadius : 0,
      borderBottomRightRadius: pos.isLast ? baseRadius : 0,
      ...(overlapBorderWidth ? { marginTop: pos.isFirst ? 0 : -overlapBorderWidth } : undefined),
    };
  }
  const startIsLeft = !isRtl;
  return {
    borderTopLeftRadius: (startIsLeft ? pos.isFirst : pos.isLast) ? baseRadius : 0,
    borderBottomLeftRadius: (startIsLeft ? pos.isFirst : pos.isLast) ? baseRadius : 0,
    borderTopRightRadius: (startIsLeft ? pos.isLast : pos.isFirst) ? baseRadius : 0,
    borderBottomRightRadius: (startIsLeft ? pos.isLast : pos.isFirst) ? baseRadius : 0,
    ...(overlapBorderWidth
      ? isRtl
        ? { marginRight: pos.isFirst ? 0 : -overlapBorderWidth }
        : { marginLeft: pos.isFirst ? 0 : -overlapBorderWidth }
      : undefined),
  };
}
