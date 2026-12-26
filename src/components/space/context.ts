import { context } from "nsh";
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
