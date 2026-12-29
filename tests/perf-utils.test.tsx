import { expect, open, test } from "nsh/test";
import {
  buildCalendarMonth,
  cachedSvgUri,
  createLruCache,
  createSvgUriCache,
  encodeSvgUri,
  generateQRMatrix,
  isDateInRange,
  memoize,
  resolveSemantic,
  shallowEqual,
} from "../src/components/_utils";
import {
  computeAlphaColor,
  generatePalette,
  getAlphaColor,
  getDesignToken,
  parseColorToRgb,
  darkAlgorithm,
  compactAlgorithm,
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
});
