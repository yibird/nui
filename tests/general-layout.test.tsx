import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 900, platform: "windows" as const };

test("Button handles press, disabled, and loading states", async () => {
  const app = await open("./fixtures/general-layout.tsx", VIEWPORT);

  await app.press("id:btn-primary");
  await app.press("id:btn-primary");
  expect(app.shows("text:btn-clicks:2")).toBe(true);

  expect(app.enabled("id:btn-disabled")).toBe(false);
  await expect(app.press("id:btn-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.shows("text:btn-clicks:2")).toBe(true);

  expect(app.accessibility("id:btn-loading")?.busy).toBe(true);
  await app.press("id:btn-loading");
  expect(app.shows("text:btn-clicks:2")).toBe(true);
  expect(app.shows("id:btn-danger")).toBe(true);
  expect(app.shows("id:btn-round")).toBe(true);
});

test("FloatButton, FloatButtonGroup, and BackTop respond to presses and scroll threshold", async () => {
  const app = await open("./fixtures/general-layout.tsx", VIEWPORT);

  await app.press("id:fb-single");
  expect(app.shows("text:float-clicks:1")).toBe(true);

  // Group item is hidden until trigger is clicked
  expect(app.shows("id:fb-group-item")).toBe(false);
  await app.press("label:Float Actions");
  expect(app.shows("text:float-group-open:true")).toBe(true);
  expect(app.shows("id:fb-group-item")).toBe(true);
  await app.press("id:fb-group-item");
  expect(app.shows("text:float-group-clicks:1")).toBe(true);

  // BackTop visibility toggles based on scrollTop vs visibilityHeight
  expect(app.shows("id:fb-backtop")).toBe(false);
  await app.press("id:btn-scroll-down");
  expect(app.shows("id:fb-backtop")).toBe(true);
  await app.press("id:fb-backtop");
  expect(app.shows("text:backtop-clicks:1")).toBe(true);
  expect(app.shows("id:fb-backtop")).toBe(false);
});

test("Typography supports copy, edit, and collapsible ellipsis", async () => {
  const app = await open("./fixtures/general-layout.tsx", VIEWPORT);

  // Copy (note: nsh.json does not grant "clipboard": true, so verify callback and icon swap)
  await app.press("CopyNow");
  expect(app.shows("text:copied:1")).toBe(true);
  expect(app.shows("CopiedDone")).toBe(true);

  // Edit
  await app.press("EditNow");
  await app.clear("id:typo-edit-wrap");
  await app.type("id:typo-edit-wrap", "Updated Value");
  await app.press("CommitEdit");
  expect(app.shows("text:edited:Updated Value")).toBe(true);

  // Ellipsis expand / collapse
  expect(app.shows("text:expanded:false")).toBe(true);
  await app.press("ExpandBio");
  expect(app.shows("text:expanded:true")).toBe(true);
  await app.press("CollapseBio");
  expect(app.shows("text:expanded:false")).toBe(true);

  expect(app.shows("id:typo-title")).toBe(true);
  expect(app.shows("id:typo-link")).toBe(true);
});

test("Divider, Flex, Row/Col, Masonry, and Space render expected layout", async () => {
  const app = await open("./fixtures/general-layout.tsx", VIEWPORT);

  // Divider
  expect(app.shows("text:Section Split")).toBe(true);
  expect(app.shows("text:Dashed Left")).toBe(true);
  expect(app.shows("id:divider-vertical")).toBe(true);

  // Flex horizontal vs vertical
  const fh1 = app.layout("id:flex-item-1")!;
  const fh2 = app.layout("id:flex-item-2")!;
  expect(fh2.x).toBeGreaterThan(fh1.x);

  const fv1 = app.layout("id:flex-v-1")!;
  const fv2 = app.layout("id:flex-v-2")!;
  expect(fv2.y).toBeGreaterThan(fv1.y);

  // Grid Row / Col
  const colA = app.layout("id:grid-col-a")!;
  const colB = app.layout("id:grid-col-b")!;
  expect(Math.abs(colA.width - colB.width)).toBeLessThanOrEqual(2);
  expect(colB.x).toBeGreaterThan(colA.x);

  const colOffset = app.layout("id:grid-col-offset")!;
  expect(colOffset.x).toBeGreaterThan(colA.x + 100);

  // Masonry distributes items across 3 columns
  expect(app.shows("text:Card 1")).toBe(true);
  expect(app.shows("text:Card 4")).toBe(true);
  expect(app.shows("text:m1@0,m2@1,m3@2,m4@0")).toBe(false); // prefix is masonry:
  const texts = app.texts();
  expect(texts.some((t) => t.startsWith("masonry:m1@0,m2@1,m3@2,m4@0:"))).toBe(true);

  // Space / SpaceCompact / SpaceAddon
  expect(app.shows("text:|")).toBe(true);
  expect(app.shows("text:https://")).toBe(true);
  await app.press("id:compact-go");
  expect(app.shows("text:compact-clicks:1")).toBe(true);
});

test("Layout Sider collapses and Splitter arranges horizontal and vertical panes", async () => {
  const app = await open("./fixtures/general-layout.tsx", VIEWPORT);

  // Layout Sider
  expect(app.shows("text:sider:expanded:none")).toBe(true);
  const expandedLayout = app.layout("id:layout-sider")!;
  expect(Math.round(expandedLayout.width)).toBe(200);

  await app.press("ToggleSider");
  expect(app.shows("text:sider:collapsed:clickTrigger")).toBe(true);
  await app.wait(300);
  const collapsedLayout = app.layout("id:layout-sider")!;
  expect(collapsedLayout.width).toBeLessThan(expandedLayout.width);

  // Splitter horizontal & vertical panes
  const left = app.layout("id:panel-left")!;
  const right = app.layout("id:panel-right")!;
  expect(left.width).toBeGreaterThan(0);
  expect(right.width).toBeGreaterThan(0);
  expect(right.x).toBeGreaterThan(left.x);

  const top = app.layout("id:panel-top")!;
  const bottom = app.layout("id:panel-bottom")!;
  expect(top.height).toBeGreaterThan(0);
  expect(bottom.height).toBeGreaterThan(0);
  expect(bottom.y).toBeGreaterThan(top.y);
});
