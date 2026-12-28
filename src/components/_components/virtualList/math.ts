import { isFiniteNumber } from "../../_utils/is";

export interface VirtualRangeResult {
  startIndex: number;
  endIndex: number;
  topSpacer: number;
  bottomSpacer: number;
  totalSize: number;
}

export interface VariableVirtualRangeResult extends VirtualRangeResult {
  offsets: number[];
}

export interface VirtualMasonryItemInput {
  key: string | number;
  column?: number;
  height?: number;
}

export interface VirtualMasonryPlacement<T extends VirtualMasonryItemInput = VirtualMasonryItemInput> {
  item: T;
  index: number;
  column: number;
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface VirtualMasonryLayoutResult<T extends VirtualMasonryItemInput = VirtualMasonryItemInput> {
  placements: Array<VirtualMasonryPlacement<T>>;
  visible: Array<VirtualMasonryPlacement<T>>;
  totalHeight: number;
  sortInfo: Array<{ key: string | number; column: number }>;
}

/**
 * O(1) virtual window calculation for uniform/fixed-height rows.
 */
export function computeFixedVirtualRange(
  totalCount: number,
  itemSize: number,
  scrollOffset: number,
  viewportSize: number,
  overscan = 6,
): VirtualRangeResult {
  if (totalCount <= 0) {
    return { startIndex: 0, endIndex: 0, topSpacer: 0, bottomSpacer: 0, totalSize: 0 };
  }
  const safeItemSize = Math.max(1, itemSize);
  const safeViewport = Math.max(0, viewportSize);
  const safeScroll = Math.max(0, scrollOffset);
  const safeOverscan = Math.max(0, overscan);
  const totalSize = totalCount * safeItemSize;

  const startIndex = Math.max(0, Math.floor(safeScroll / safeItemSize) - safeOverscan);
  const endIndex = Math.min(totalCount, Math.ceil((safeScroll + safeViewport) / safeItemSize) + safeOverscan);

  return {
    startIndex,
    endIndex,
    topSpacer: startIndex * safeItemSize,
    bottomSpacer: Math.max(0, (totalCount - endIndex) * safeItemSize),
    totalSize,
  };
}

/**
 * O(log N) virtual window calculation for variable-height rows using prefix sums and binary search.
 */
export function computeVariableVirtualRange(
  totalCount: number,
  getItemSize: (index: number) => number,
  scrollOffset: number,
  viewportSize: number,
  overscan = 6,
): VariableVirtualRangeResult {
  if (totalCount <= 0) {
    return { startIndex: 0, endIndex: 0, offsets: [0], topSpacer: 0, bottomSpacer: 0, totalSize: 0 };
  }
  const safeViewport = Math.max(0, viewportSize);
  const safeScroll = Math.max(0, scrollOffset);
  const safeOverscan = Math.max(0, overscan);

  const offsets = new Array<number>(totalCount + 1);
  offsets[0] = 0;
  for (let i = 0; i < totalCount; i += 1) {
    offsets[i + 1] = offsets[i] + Math.max(1, getItemSize(i));
  }
  const totalSize = offsets[totalCount];

  // Binary search for the first item whose bottom exceeds scrollOffset
  let lo = 0;
  let hi = totalCount - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (offsets[mid + 1] <= safeScroll) lo = mid + 1;
    else hi = mid;
  }
  const firstVisible = lo;

  // Binary search for the first item whose top exceeds scrollOffset + viewportSize
  const bottomLimit = safeScroll + safeViewport;
  lo = firstVisible;
  hi = totalCount;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (offsets[mid] < bottomLimit) lo = mid + 1;
    else hi = mid;
  }
  const lastVisible = lo;

  const startIndex = Math.max(0, firstVisible - safeOverscan);
  const endIndex = Math.min(totalCount, lastVisible + safeOverscan);

  return {
    startIndex,
    endIndex,
    offsets,
    topSpacer: offsets[startIndex],
    bottomSpacer: Math.max(0, totalSize - offsets[endIndex]),
    totalSize,
  };
}

/**
 * Computes multi-column waterfall placements and filters items intersecting the scroll viewport.
 */
export function computeVirtualMasonryLayout<T extends VirtualMasonryItemInput>(
  items: readonly T[],
  options: {
    columns: number;
    containerWidth: number;
    columnGap: number;
    rowGap: number;
    scrollTop: number;
    viewportHeight: number;
    overscanPx?: number;
    getItemHeight: (item: T, index: number) => number;
  },
): VirtualMasonryLayoutResult<T> {
  const count = Math.max(1, Math.floor(options.columns));
  const totalGap = options.columnGap * Math.max(0, count - 1);
  const colWidth = options.containerWidth > 0 ? Math.max(0, (options.containerWidth - totalGap) / count) : 0;
  const colHeights = new Array<number>(count).fill(0);
  const placements: Array<VirtualMasonryPlacement<T>> = [];
  const sortInfo: Array<{ key: string | number; column: number }> = [];

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    let targetCol = 0;
    if (isFiniteNumber(item.column)) {
      targetCol = Math.max(0, Math.min(count - 1, Math.floor(item.column)));
    } else {
      let minH = colHeights[0];
      for (let c = 1; c < count; c += 1) {
        if (colHeights[c] < minH) {
          minH = colHeights[c];
          targetCol = c;
        }
      }
    }

    const h = Math.max(1, options.getItemHeight(item, i));
    const top = colHeights[targetCol];
    const left = targetCol * (colWidth + options.columnGap);

    placements.push({ item, index: i, column: targetCol, top, left, width: colWidth, height: h });
    sortInfo.push({ key: item.key, column: targetCol });
    colHeights[targetCol] = top + h + options.rowGap;
  }

  const maxH = colHeights.reduce((acc, h) => Math.max(acc, h), 0);
  const totalHeight = maxH > 0 ? Math.max(0, maxH - options.rowGap) : 0;

  const overscanPx = options.overscanPx ?? Math.max(160, options.viewportHeight * 0.5);
  const minY = Math.max(0, options.scrollTop - overscanPx);
  const maxY = options.scrollTop + Math.max(0, options.viewportHeight) + overscanPx;

  const visible = placements.filter((p) => p.top + p.height >= minY && p.top <= maxY);

  return { placements, visible, totalHeight, sortInfo };
}
