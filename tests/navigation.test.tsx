import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 900, platform: "windows" as const };

test("Affix renders sticky bar and Anchor switches active link", async () => {
  const app = await open("./fixtures/navigation.tsx", VIEWPORT);

  // Affix renders header bar
  const bar = app.layout("id:affix-bar");
  expect(bar).not.toBeNull();
  expect(bar!.height).toBeGreaterThan(0);
  expect(app.shows("text:Affix Header (init)")).toBe(true);

  // Anchor switches active link on click
  expect(app.shows("text:anchor:#sec-one")).toBe(true);
  await app.press("Section Two");
  expect(app.shows("text:anchor:#sec-two")).toBe(true);
  await app.press("Section Three");
  expect(app.shows("text:anchor:#sec-three")).toBe(true);
});

test("Breadcrumb handles item press and nested dropdown menu selection", async () => {
  const app = await open("./fixtures/navigation.tsx", VIEWPORT);

  await app.press("Crumb Home");
  expect(app.shows("text:crumb:home")).toBe(true);

  // Catalog item has a hover-triggered dropdown menu by default
  await app.hover("Crumb Catalog");
  await app.wait(250);
  await app.press("Sub Books");
  expect(app.shows("text:crumb:menu:books")).toBe(true);
});

test("Dropdown opens on click, selects item, and closes", async () => {
  const app = await open("./fixtures/navigation.tsx", VIEWPORT);

  expect(app.shows("text:dropdown:closed:none")).toBe(true);
  expect(app.shows("text:Rename Record")).toBe(false);

  await app.press("id:dropdown-trigger");
  expect(app.shows("text:dropdown:open:none")).toBe(true);
  expect(app.shows("text:Rename Record")).toBe(true);

  await app.press("Rename Record");
  expect(app.shows("text:dropdown:closed:rename")).toBe(true);
  expect(app.shows("text:Rename Record")).toBe(false);
});

test("Menu inline mode expands submenu and selects child item", async () => {
  const app = await open("./fixtures/navigation.tsx", VIEWPORT);

  expect(app.shows("text:menu:dashboard:open=")).toBe(true);
  expect(app.shows("text:Menu Profile Page")).toBe(false);

  await app.press("Menu Settings Group");
  expect(app.shows("text:menu:dashboard:open=sub-settings")).toBe(true);
  expect(app.shows("text:Menu Profile Page")).toBe(true);

  await app.press("Menu Profile Page");
  expect(app.shows("text:menu:profile:open=sub-settings")).toBe(true);

  // Collapse submenu
  await app.press("Menu Settings Group");
  expect(app.shows("text:menu:profile:open=")).toBe(true);
  expect(app.shows("text:Menu Profile Page")).toBe(false);
});

test("Pagination changes page via number buttons, next/prev, and page size changer", async () => {
  const app = await open("./fixtures/navigation.tsx", VIEWPORT);

  expect(app.shows("text:page:1:size:10")).toBe(true);

  await app.press("id:pagination-wrap >> 2");
  expect(app.shows("text:page:2:size:10")).toBe(true);

  await app.press("label:Next Page");
  expect(app.shows("text:page:3:size:10")).toBe(true);

  await app.press("label:Previous Page");
  expect(app.shows("text:page:2:size:10")).toBe(true);

  await app.press("10 / page");
  await app.press("20 / page");
  expect(app.shows("text:page:2:size:20")).toBe(true);
});

test("Steps changes active step when clicked", async () => {
  const app = await open("./fixtures/navigation.tsx", VIEWPORT);

  expect(app.shows("text:step:0")).toBe(true);
  await app.press("Step Build");
  expect(app.shows("text:step:1")).toBe(true);
  await app.press("Step Ship");
  expect(app.shows("text:step:2")).toBe(true);
});
