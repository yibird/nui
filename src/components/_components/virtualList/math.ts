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

export interface MasonryPlacementsResult<T extends VirtualMasonryItemInput = VirtualMasonryItemInput> {
  placements: Array<VirtualMasonryPlacement<T>>;
  totalHeight: number;
  sortInfo: Array<{ key: string | number; column: number }>;
}

export interface VirtualMasonryLayoutResult<T extends VirtualMasonryItemInput = VirtualMasonryItemInput>
  extends MasonryPlacementsResult<T> {
  visible: Array<VirtualMasonryPlacement<T>>;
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
 * Build cumulative prefix-sum offsets for variable-height virtualization.
 * Keep this memoized independently from `scrollOffset` so scrolling stays O(log N).
 */
export function buildVariableOffsets(
  totalCount: number,
  getItemSize: (index: number) => number,
): number[] {
  if (totalCount <= 0) return [0];
  const offsets = new Array<number>(totalCount + 1);
  offsets[0] = 0;
  for (let i = 0; i < totalCount; i += 1) {
    offsets[i + 1] = offsets[i]! + Math.max(1, getItemSize(i));
  }
  return offsets;
}

/**
 * O(log N) binary-search window calculation against precomputed prefix-sum `offsets`.
 */
export function computeVariableRangeFromOffsets(
  offsets: readonly number[],
  scrollOffset: number,
  viewportSize: number,
  overscan = 6,
): VariableVirtualRangeResult {
  const totalCount = Math.max(0, offsets.length - 1);
  if (totalCount <= 0) {
    return { startIndex: 0, endIndex: 0, offsets: offsets as number[], topSpacer: 0, bottomSpacer: 0, totalSize: 0 };
  }
  const safeViewport = Math.max(0, viewportSize);
  const safeScroll = Math.max(0, scrollOffset);
  const safeOverscan = Math.max(0, overscan);
  const totalSize = offsets[totalCount]!;

  // Binary search for the first item whose bottom exceeds scrollOffset
  let lo = 0;
  let hi = totalCount - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (offsets[mid + 1]! <= safeScroll) lo = mid + 1;
    else hi = mid;
  }
  const firstVisible = lo;

  // Binary search for the first item whose top exceeds scrollOffset + viewportSize
  const bottomLimit = safeScroll + safeViewport;
  lo = firstVisible;
  hi = totalCount;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (offsets[mid]! < bottomLimit) lo = mid + 1;
    else hi = mid;
  }
  const lastVisible = lo;

  const startIndex = Math.max(0, firstVisible - safeOverscan);
  const endIndex = Math.min(totalCount, lastVisible + safeOverscan);

  return {
    startIndex,
    endIndex,
    offsets: offsets as number[],
    topSpacer: offsets[startIndex]!,
    bottomSpacer: Math.max(0, totalSize - offsets[endIndex]!),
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
  const offsets = buildVariableOffsets(totalCount, getItemSize);
  return computeVariableRangeFromOffsets(offsets, scrollOffset, viewportSize, overscan);
}

/**
 * Computes multi-column waterfall placements independently of scroll position.
 */
export function computeMasonryPlacements<T extends VirtualMasonryItemInput>(
  items: readonly T[],
  options: {
    columns: number;
    containerWidth: number;
    columnGap: number;
    rowGap: number;
    getItemHeight: (item: T, index: number) => number;
  },
): MasonryPlacementsResult<T> {
  const count = Math.max(1, Math.floor(options.columns));
  const totalGap = options.columnGap * Math.max(0, count - 1);
  const colWidth = options.containerWidth > 0 ? Math.max(0, (options.containerWidth - totalGap) / count) : 0;
  const colHeights = new Array<number>(count).fill(0);
  const placements: Array<VirtualMasonryPlacement<T>> = [];
  const sortInfo: Array<{ key: string | number; column: number }> = [];

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i]!;
    let targetCol = 0;
    if (isFiniteNumber(item.column)) {
      targetCol = Math.max(0, Math.min(count - 1, Math.floor(item.column)));
    } else {
      let minH = colHeights[0]!;
      for (let c = 1; c < count; c += 1) {
        if (colHeights[c]! < minH) {
          minH = colHeights[c]!;
          targetCol = c;
        }
      }
    }

    const h = Math.max(1, options.getItemHeight(item, i));
    const top = colHeights[targetCol]!;
    const left = targetCol * (colWidth + options.columnGap);

    placements.push({ item, index: i, column: targetCol, top, left, width: colWidth, height: h });
    sortInfo.push({ key: item.key, column: targetCol });
    colHeights[targetCol] = top + h + options.rowGap;
  }

  let maxH = 0;
  for (let c = 0; c < colHeights.length; c += 1) {
    if (colHeights[c]! > maxH) maxH = colHeights[c]!;
  }
  const totalHeight = maxH > 0 ? Math.max(0, maxH - options.rowGap) : 0;

  return { placements, totalHeight, sortInfo };
}

/**
 * Filters precomputed waterfall placements to those intersecting the scroll viewport.
 */
export function cullVirtualMasonryItems<T extends VirtualMasonryItemInput>(
  placements: readonly VirtualMasonryPlacement<T>[],
  scrollTop: number,
  viewportHeight: number,
  overscanPx?: number,
): Array<VirtualMasonryPlacement<T>> {
  const safeOverscan = overscanPx ?? Math.max(160, viewportHeight * 0.5);
  const minY = Math.max(0, scrollTop - safeOverscan);
  const maxY = scrollTop + Math.max(0, viewportHeight) + safeOverscan;
  const visible: Array<VirtualMasonryPlacement<T>> = [];
  for (let i = 0; i < placements.length; i += 1) {
    const p = placements[i]!;
    if (p.top + p.height >= minY && p.top <= maxY) {
      visible.push(p);
    }
  }
  return visible;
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
  const { placements, totalHeight, sortInfo } = computeMasonryPlacements(items, options);
  const visible = cullVirtualMasonryItems(
    placements,
    options.scrollTop,
    options.viewportHeight,
    options.overscanPx,
  );
  return { placements, visible, totalHeight, sortInfo };
}
