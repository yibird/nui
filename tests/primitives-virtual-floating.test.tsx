import { expect, open, test } from "nsh/test";
import {
  computeFixedVirtualRange,
  computeVariableVirtualRange,
  computeVirtualMasonryLayout,
} from "../src/components/_components";
import {
  computeFloatingPosition,
  resolveFloatingSurfaceColors,
} from "../src/components/_utils/floating";
import { debounce } from "../src/components/_utils/debounce";
import { throttle } from "../src/components/_utils/throttle";

test("VirtualList math: fixed, variable binary search, and masonry culling", () => {
  // Empty input
  expect(computeFixedVirtualRange(0, 40, 0, 200)).toEqual({
    startIndex: 0,
    endIndex: 0,
    topSpacer: 0,
    bottomSpacer: 0,
    totalSize: 0,
  });

  // Fixed height O(1)
  const fixed = computeFixedVirtualRange(1000, 32, 320, 256, 2);
  expect(fixed.startIndex).toBe(8);
  expect(fixed.endIndex).toBe(20);
  expect(fixed.topSpacer).toBe(8 * 32);
  expect(fixed.bottomSpacer).toBe((1000 - 20) * 32);
  expect(fixed.totalSize).toBe(32000);

  // Variable height O(log N)
  const heights = [20, 80, 40, 100, 60, 50];
  const variable = computeVariableVirtualRange(
    heights.length,
    (i) => heights[i],
    105,
    100,
    0,
  );
  // Prefix sums: [0, 20, 100, 140, 240, 300, 350]
  // [105, 205] intersects index 2 (100..140) and index 3 (140..240)
  expect(variable.startIndex).toBe(2);
  expect(variable.endIndex).toBe(4);
  expect(variable.topSpacer).toBe(100);
  expect(variable.bottomSpacer).toBe(110);
  expect(variable.totalSize).toBe(350);

  // Virtual masonry culling
  const items = Array.from({ length: 100 }, (_, i) => ({
    key: `k-${i}`,
    height: 100,
  }));
  const layout = computeVirtualMasonryLayout(items, {
    columns: 2,
    containerWidth: 420,
    columnGap: 20,
    rowGap: 10,
    scrollTop: 0,
    viewportHeight: 250,
    overscanPx: 0,
    getItemHeight: (it) => it.height,
  });
  expect(layout.placements[0].width).toBe(200);
  expect(layout.placements[1].left).toBe(220);
  expect(layout.visible.length).toBeLessThan(10);
  expect(layout.totalHeight).toBe(50 * 100 + 49 * 10);
});

test("floating positioning engine: flip, shift, arrowOffset, surface colors", () => {
  // Flips bottom -> top when near viewport bottom
  const flipped = computeFloatingPosition({
    reference: { x: 100, y: 560, width: 60, height: 30 },
    floating: { width: 120, height: 80 },
    viewport: { width: 800, height: 600 },
    placement: "bottom",
    offset: 8,
    margin: 8,
  });
  expect(flipped.side).toBe("top");
  expect(flipped.flipped).toBe(true);
  expect(flipped.y).toBe(560 - 80 - 8);

  // Shifts horizontally inside left margin while tracking arrowOffset to reference center
  const shifted = computeFloatingPosition({
    reference: { x: 4, y: 200, width: 40, height: 30 },
    floating: { width: 160, height: 60 },
    viewport: { width: 800, height: 600 },
    placement: "bottom",
    offset: 8,
    margin: 8,
  });
  expect(shifted.x).toBe(8);
  expect(shifted.arrowOffset).toBe(24 - 8);

  // High-contrast surface colors
  const lightSurface = resolveFloatingSurfaceColors("#ffffff", "#000000", {});
  expect(lightSurface.fg).toBe("rgba(0,0,0,0.88)");
  const darkSurface = resolveFloatingSurfaceColors("#1677ff", "#ffffff", {});
  expect(darkSurface.fg).toBe("#ffffff");
});

test("UI integration: virtual Select (1000), virtual Masonry (300), Listy native, floating overlays", async () => {
  const app = await open("./fixtures/primitives-virtual-floating.tsx", {
    width: 1000,
    height: 800,
    platform: "windows",
  });

  // Virtual Masonry culls bottom items
  expect(app.texts()).toContain("Card-1");
  expect(app.texts()).not.toContain("Card-300");

  // Listy via VirtualList(mode="native")
  expect(app.texts()).toContain("ListRow-1");
  expect(app.texts()).not.toContain("ListRow-200");

  // Virtual Select opens with 1000 options, culls Opt-1000, and selects Opt-1
  await app.press("id:v-select-section >> role:combobox");
  await app.waitFor("text:Opt-1");
  expect(app.texts()).not.toContain("Opt-1000");
  await app.press("text:Opt-1");
  expect(app.texts()).toContain("Picked:opt-1");

  // Tooltip via useFloating
  await app.press("id:ft-tooltip");
  await app.waitFor("text:FloatTipText");
  await app.keyboard.press("Escape");
  await app.waitFor("text:FloatTipText", { state: "gone" });

  // Popover via useFloating
  await app.press("id:ft-popover");
  await app.waitFor("text:FloatPopTitle");
  expect(app.texts()).toContain("FloatPopBody");
  await app.keyboard.press("Escape");
  await app.waitFor("text:FloatPopTitle", { state: "gone" });

  // Popconfirm via useFloating
  await app.press("id:ft-popconfirm");
  await app.waitFor("text:Confirm action?");
  await app.press("text:确 定");
  expect(app.texts()).toContain("Confirmed:true");
});

test("throttle and debounce utilities honor leading, trailing, cancel, flush, and pending", async () => {
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  // throttle: leading fires immediately, rapid calls coalesce to trailing latest arg
  const tCalls: number[] = [];
  const th = throttle((v: number) => tCalls.push(v), 40);
  th(1);
  th(2);
  th(3);
  expect(tCalls).toEqual([1]);
  expect(th.pending()).toBe(true);
  await sleep(100);
  expect(tCalls).toEqual([1, 3]);
  expect(th.pending()).toBe(false);

  // throttle: flush invokes trailing immediately; cancel drops trailing
  th(10);
  th(20);
  expect(tCalls).toEqual([1, 3, 10]);
  th.flush();
  expect(tCalls).toEqual([1, 3, 10, 20]);
  await sleep(60);
  th(30);
  th(40);
  th.cancel();
  await sleep(60);
  expect(tCalls).toEqual([1, 3, 10, 20, 30]);

  // debounce: trailing collapses burst; cancel prevents call
  const dCalls: string[] = [];
  const db = debounce((s: string) => dCalls.push(s), 40);
  db("a");
  db("b");
  db("c");
  expect(dCalls).toEqual([]);
  expect(db.pending()).toBe(true);
  await sleep(60);
  expect(dCalls).toEqual(["c"]);
  expect(db.pending()).toBe(false);

  // debounce: leading + trailing
  const dlCalls: string[] = [];
  const dbl = debounce((s: string) => dlCalls.push(s), 40, { leading: true, trailing: true });
  dbl("first");
  expect(dlCalls).toEqual(["first"]);
  await sleep(60);
  expect(dlCalls).toEqual(["first"]);
  dbl("x");
  dbl("y");
  dbl.flush();
  expect(dlCalls).toEqual(["first", "x", "y"]);

  // debounce: cancel discards pending call
  db("drop");
  db.cancel();
  expect(db.pending()).toBe(false);
  await sleep(60);
  expect(dCalls).toEqual(["c"]);
});
