import { expect, open, test } from "nsh/test";
import {
  buildCalendarMonth,
  buildTreeMap,
  cachedSvgUri,
  computeCascadeCheck,
  createKeyedNotifier,
  createLruCache,
  createSvgUriCache,
  encodeSvgUri,
  generateQRMatrix,
  getDisplayCheckedKeys,
  isDateInRange,
  memoize,
  resolveSemantic,
  shallowEqual,
} from "../src/components/_utils";
import {
  buildVariableOffsets,
  computeMasonryPlacements,
  computeVariableRangeFromOffsets,
  computeVariableVirtualRange,
  computeVirtualMasonryLayout,
  cullVirtualMasonryItems,
} from "../src/components/_components";
import { computed } from "nsh";
import {
  computeAlphaColor,
  generatePalette,
  getAlphaColor,
  getDesignToken,
  parseColorToRgb,
  darkAlgorithm,
  compactAlgorithm,
  seedToken,
} from "../src/theme";
import { ConfigProvider, defaultConfig } from "../src/components/config-provider";

test("createLruCache enforces true LRU eviction and supports getOrSet/delete/clear", () => {
  const cache = createLruCache<string, number>(3);
  cache.set("a", 1);
  cache.set("b", 2);
  cache.set("c", 3);
  expect(cache.size).toBe(3);

  // Accessing "a" promotes it to most-recently-used; "b" becomes LRU
  expect(cache.get("a")).toBe(1);
  cache.set("d", 4);
  expect(cache.has("b")).toBe(false);
  expect(cache.has("a")).toBe(true);
  expect(cache.has("c")).toBe(true);
  expect(cache.has("d")).toBe(true);

  let factoryCalls = 0;
  expect(cache.getOrSet("c", () => { factoryCalls += 1; return 99; })).toBe(3);
  expect(factoryCalls).toBe(0);
  expect(cache.getOrSet("e", () => { factoryCalls += 1; return 5; })).toBe(5);
  expect(factoryCalls).toBe(1);
  expect(cache.size).toBe(3);
  expect(cache.has("a")).toBe(false);

  expect(cache.delete("c")).toBe(true);
  expect(cache.size).toBe(2);
  cache.clear();
  expect(cache.size).toBe(0);
});

test("memoize caches calls, supports custom keyResolver, bounds size, and clears", () => {
  let calls = 0;
  const add = memoize((a: number, b: number) => {
    calls += 1;
    return a + b;
  }, { maxSize: 2 });

  expect(add(1, 2)).toBe(3);
  expect(add(1, 2)).toBe(3);
  expect(calls).toBe(1);

  expect(add(2, 3)).toBe(5);
  expect(add(3, 4)).toBe(7);
  expect(calls).toBe(3);
  expect(add.cache.size).toBe(2);

  // (1, 2) was evicted
  expect(add(1, 2)).toBe(3);
  expect(calls).toBe(4);

  add.clear();
  expect(add.cache.size).toBe(0);

  let customCalls = 0;
  const byId = memoize((obj: { id: number; label: string }) => {
    customCalls += 1;
    return obj.label.toUpperCase();
  }, { keyResolver: (o) => String(o.id) });

  expect(byId({ id: 7, label: "ok" })).toBe("OK");
  expect(byId({ id: 7, label: "ignored" })).toBe("OK");
  expect(customCalls).toBe(1);
});

test("shallowEqual compares primitives, NaN, arrays, and plain objects accurately", () => {
  expect(shallowEqual(1, 1)).toBe(true);
  expect(shallowEqual(NaN, NaN)).toBe(true);
  expect(shallowEqual(1, 2)).toBe(false);
  expect(shallowEqual(null, {})).toBe(false);
  expect(shallowEqual([1, 2, 3], [1, 2, 3])).toBe(true);
  expect(shallowEqual([1, 2], [1, 2, 3])).toBe(false);
  expect(shallowEqual([1, 2], [2, 1])).toBe(false);
  expect(shallowEqual({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true);
  expect(shallowEqual({ a: 1, b: 2 }, { a: 1, b: 3 })).toBe(false);
  expect(shallowEqual({ a: 1 }, { a: 1, b: 1 })).toBe(false);
  expect(shallowEqual({ nested: { x: 1 } }, { nested: { x: 1 } })).toBe(false);
  expect(shallowEqual([1], { 0: 1, length: 1 })).toBe(false);
});

test("svg URI cache, resolveSemantic fast path, theme tokens, palette, date, and QR memoization", () => {
  const svg = `<svg viewBox="0 0 1 1"><rect width="1" height="1"/></svg>`;
  const uri1 = encodeSvgUri(svg);
  const uri2 = encodeSvgUri(svg);
  expect(uri1).toBe(uri2);
  expect(uri1.startsWith("data:image/svg+xml;utf8,")).toBe(true);

  const svgCache = createSvgUriCache(4);
  let built = 0;
  const k1 = cachedSvgUri(svgCache, "k1", () => { built += 1; return svg; });
  const k2 = cachedSvgUri(svgCache, "k1", () => { built += 1; return "<svg/>"; });
  expect(k1).toBe(k2);
  expect(built).toBe(1);

  // resolveSemantic returns shared frozen singleton when classes & styles are omitted
  const s1 = resolveSemantic({ foo: 1 });
  const s2 = resolveSemantic({ foo: 2 });
  expect(s1).toBe(s2);
  expect(Object.isFrozen(s1)).toBe(true);

  // getDesignToken returns identical cached reference for default & matching configs
  const tDefault1 = getDesignToken();
  const tDefault2 = getDesignToken();
  expect(tDefault1).toBe(tDefault2);

  const tCustom1 = getDesignToken({ token: { colorPrimary: "#1677ff", borderRadius: 6 } });
  const tCustom2 = getDesignToken({ token: { borderRadius: 6, colorPrimary: "#1677ff" } });
  expect(tCustom1).toBe(tCustom2);

  const tDark1 = getDesignToken({ algorithm: darkAlgorithm });
  const tDark2 = getDesignToken({ algorithm: darkAlgorithm });
  expect(tDark1).toBe(tDark2);
  expect(tDark1.isDark).toBe(true);

  const tDarkCompact = getDesignToken({ algorithm: [darkAlgorithm, compactAlgorithm] });
  expect(tDarkCompact.isDark).toBe(true);
  expect(tDarkCompact.controlHeight).toBe(28);

  // Palette caches remain accurate and mutation-safe for parseColorToRgb
  const rgb1 = parseColorToRgb("#1677ff");
  rgb1.r = 0;
  expect(parseColorToRgb("#1677ff").r).toBe(22);
  expect(getAlphaColor("#1677ff", 0.5)).toBe("rgba(22, 119, 255, 0.5)");
  expect(computeAlphaColor("#f0f0f0", "#ffffff")).toBe("rgba(5, 5, 5, 0.06)");
  expect(generatePalette("#1677ff")).toBe(generatePalette("#1677ff"));

  // Date helpers: zero-Date-allocation isDateInRange + memoized buildCalendarMonth
  expect(isDateInRange(new Date(2026, 5, 10), new Date(2026, 5, 1), new Date(2026, 5, 20))).toBe(true);
  expect(isDateInRange(new Date(2026, 5, 25), new Date(2026, 5, 1), new Date(2026, 5, 20))).toBe(false);
  expect(buildCalendarMonth(2026, 11, 0)).toBe(buildCalendarMonth(2026, 11, 0));

  // QR matrix memoization
  expect(generateQRMatrix("https://nsh.dev", "M")).toBe(generateQRMatrix("https://nsh.dev", "M"));
});

test("defaultConfig.token reflects ConfigProvider.config global theme updates and resets cleanly", () => {
  try {
    ConfigProvider.config({ theme: { token: { colorPrimary: "#eb2f96" } } });
    expect(defaultConfig.token().colorPrimary).toBe("#eb2f96");
  } finally {
    ConfigProvider.config({ theme: {} });
  }
  expect(defaultConfig.token().colorPrimary).toBe("#1677ff");
});

test("ConfigProvider nested non-theme provider reuses parent token reference", async () => {
  const app = await open("./fixtures/perf-utils.tsx", {
    width: 800,
    height: 600,
    platform: "windows",
  });
  expect(app.shows("text:sameTokenRef:true")).toBe(true);
  expect(app.shows("text:diffTokenRef:true")).toBe(true);

  await app.press("UpdateA");
  expect(app.shows("text:watchA:changed")).toBe(true);
  expect(app.shows("text:watchBCount:1")).toBe(true);

  await app.press("UpdateNested");
  expect(app.shows("text:watchUserName:Alice")).toBe(true);
  expect(app.shows("text:watchBCount:1")).toBe(true);
});

test("createKeyedNotifier isolates per-key reactive notifications and supports batch operations", () => {
  const notifier = createKeyedNotifier<string>();
  let aRuns = 0;
  let bRuns = 0;
  const aComp = computed(() => {
    aRuns += 1;
    return notifier.subscribe("a");
  });
  const bComp = computed(() => {
    bRuns += 1;
    return notifier.subscribe("b");
  });

  expect(aComp()).toBe(0);
  expect(bComp()).toBe(0);
  expect(notifier.size).toBe(2);

  notifier.notify("a");
  expect(aComp()).toBe(1);
  expect(bComp()).toBe(0);
  expect(aRuns).toBe(2);
  expect(bRuns).toBe(1);

  notifier.notifyMany(["a", "missing"]);
  expect(aComp()).toBe(2);
  expect(bComp()).toBe(0);

  notifier.notifyMatching((k) => k === "b");
  expect(aComp()).toBe(2);
  expect(bComp()).toBe(1);

  notifier.notifyAll();
  expect(aComp()).toBe(3);
  expect(bComp()).toBe(2);

  expect(notifier.delete("a")).toBe(true);
  expect(notifier.size).toBe(1);
  notifier.clear();
  expect(notifier.size).toBe(0);
});

test("split-phase virtualization helpers match combined APIs and preserve references", () => {
  const sizes = [30, 50, 40, 80, 25, 60, 45, 70];
  const offsets = buildVariableOffsets(sizes.length, (i) => sizes[i]!);
  const splitRange = computeVariableRangeFromOffsets(offsets, 95, 110, 1);
  const fullRange = computeVariableVirtualRange(sizes.length, (i) => sizes[i]!, 95, 110, 1);
  expect(splitRange).toEqual(fullRange);
  expect(splitRange.offsets).toBe(offsets);

  const items = Array.from({ length: 12 }, (_, i) => ({ key: `k${i}`, height: 40 + (i % 3) * 30 }));
  const placed = computeMasonryPlacements(items, {
    columns: 3,
    containerWidth: 320,
    columnGap: 10,
    rowGap: 12,
    getItemHeight: (it) => it.height,
  });
  const vis0 = cullVirtualMasonryItems(placed.placements, 0, 120, 20);
  const vis1 = cullVirtualMasonryItems(placed.placements, 10, 120, 20);
  const combined = computeVirtualMasonryLayout(items, {
    columns: 3,
    containerWidth: 320,
    columnGap: 10,
    rowGap: 12,
    scrollTop: 0,
    viewportHeight: 120,
    overscanPx: 20,
    getItemHeight: (it) => it.height,
  });
  expect(placed.totalHeight).toBe(combined.totalHeight);
  expect(placed.sortInfo).toEqual(combined.sortInfo);
  expect(vis0).toEqual(combined.visible);
  expect(vis0[0]).toBe(vis1[0]);
});

test("tree cascade helpers reuse existingMap and darkAlgorithm standalone matches expected tokens", () => {
  const tree = [
    {
      key: "root",
      title: "Root",
      children: [
        { key: "c1", title: "C1" },
        { key: "c2", title: "C2", disabled: true },
        { key: "c3", title: "C3" },
      ],
    },
  ];
  const map = buildTreeMap(tree);
  expect(computeCascadeCheck(tree, [], "c1", true, undefined, map)).toEqual(
    computeCascadeCheck(tree, [], "c1", true),
  );
  expect(computeCascadeCheck(tree, ["c1"], "c3", true, undefined, map)).toEqual(
    computeCascadeCheck(tree, ["c1"], "c3", true),
  );
  expect(getDisplayCheckedKeys(tree, ["root", "c1", "c3"], "SHOW_CHILD", undefined, map)).toEqual(
    getDisplayCheckedKeys(tree, ["root", "c1", "c3"], "SHOW_CHILD"),
  );

  const darkMap = darkAlgorithm(seedToken);
  expect(darkMap.isDark).toBe(true);
  expect(typeof darkMap.colorBgContainer).toBe("string");
  expect(typeof darkMap.colorText).toBe("string");
  expect(darkMap.fontSize).toBe(seedToken.fontSize);
  expect(darkMap.controlHeight).toBe(seedToken.controlHeight);
  expect(typeof (darkMap as Record<string, unknown>).blue6).toBe("string");
  expect(typeof (darkMap as Record<string, unknown>).blueHover).toBe("string");
});
