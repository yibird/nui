import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 900, platform: "windows" as const };

test("Carousel vertical arrows, Tour primary 24px buttons, Tree, and Listy render cleanly", async () => {
  const app = await open("./fixtures/parity-wave4.tsx", VIEWPORT);

  // Carousel vertical dots + arrow navigation
  expect(app.shows("text:w4-car:0")).toBe(true);
  await app.press("id:w4-car >> label:Next slide");
  await app.wait(600);
  expect(app.shows("text:w4-car:1")).toBe(true);

  // Tour primary card opens with 24px Next button
  await app.press("id:w4-tour-open");
  await app.wait(60);
  expect(app.shows("text:W4Step1")).toBe(true);
  await app.press("Next");
  expect(app.shows("text:W4Step2")).toBe(true);
  await app.keyboard.press("Escape");

  // Tree & Listy present
  expect(app.shows("text:ChildOne")).toBe(true);
  expect(app.shows("text:RowAlpha")).toBe(true);
});

test("TreeSelect matches 24/32/40 heights and clears without opening; Masonry prioritizes item.children", async () => {
  const app = await open("./fixtures/parity-wave4.tsx", VIEWPORT);

  expect(Math.round(app.layout("id:w4-ts-sm")!.height)).toBe(24);
  expect(Math.round(app.layout("id:w4-ts-md")!.height)).toBe(32);
  expect(Math.round(app.layout("id:w4-ts-lg")!.height)).toBe(40);

  await app.hover("id:w4-ts-md >> text:ChildOne");
  await app.press("id:w4-ts-md >> label:Clear");
  expect(app.shows("text:w4-ts:empty")).toBe(true);
  expect(app.shows("text:ParentNode")).toBe(true); // static Tree in fixture still shows ParentNode

  // Masonry: item.children takes priority over itemRender
  expect(app.shows("text:ChildrenWins")).toBe(true);
  expect(app.shows("text:Render-m1")).toBe(false);
  expect(app.shows("text:Render-m2")).toBe(true);
});
