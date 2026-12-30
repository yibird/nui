import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 1000, platform: "windows" as const };

test("Timeline titleSpan, Pagination total=0, Grid Col order, and Steps initial offset", async () => {
  const app = await open("./fixtures/parity-audit-fixes.tsx", VIEWPORT);

  // 1. Timeline titleSpan={76}: title stays compact (~76px wide, not giant flex ratio)
  const tlTitle = app.layout("id:tl-title-1")!;
  const tlContent = app.layout("id:tl-content-1")!;
  expect(tlTitle.width).toBeLessThanOrEqual(80);
  expect(tlContent.x - tlTitle.x).toBeLessThanOrEqual(130);

  // 2. Pagination total={0}: 0 page number buttons, prev/next disabled
  expect(app.shows("id:pg-empty >> text:1")).toBe(false);
  expect(app.enabled("id:pg-empty >> label:Previous Page")).toBe(false);
  expect(app.enabled("id:pg-empty >> label:Next Page")).toBe(false);

  // 3. Grid Col order: order={2} renders to the right of order={1}
  const colA = app.layout("id:grid-ord-a")!;
  const colB = app.layout("id:grid-ord-b")!;
  expect(colA.x).toBeGreaterThan(colB.x);

  // 4. Steps initial={2}: displays step numbers starting at 3, onChange includes initial offset
  expect(app.shows("text:3")).toBe(true);
  expect(app.shows("text:4")).toBe(true);
  expect(app.shows("text:step:2")).toBe(true);
  await app.press("text:StepB");
  expect(app.shows("text:step:3")).toBe(true);
});

test("Tabs.TabPane, Mentions.Option, reactive Form.Item render-prop, and Button circle/CJK spacing", async () => {
  const app = await open("./fixtures/parity-audit-fixes.tsx", VIEWPORT);

  // 5. Tabs.TabPane children
  expect(app.shows("text:PaneAContent")).toBe(true);
  await app.press("text:Pane B");
  expect(app.shows("text:PaneBContent")).toBe(true);

  // 6. Mentions.Option children
  await app.type("id:mentions-opt-wrap", "@");
  expect(app.shows("text:Alice")).toBe(true);
  await app.press("text:Alice");
  expect(app.shows("text:mention:@alice ")).toBe(true);

  // 7. Reactive Form.Item render-prop
  expect(app.shows("text:note:Initial")).toBe(true);
  await app.press("id:btn-update-note");
  expect(app.shows("text:note:Updated")).toBe(true);

  // 8. Button shape="circle" is square/round; 2 CJK chars insert space unless icon is present
  const circle = app.layout("id:btn-circle")!;
  expect(Math.abs(circle.width - circle.height)).toBeLessThanOrEqual(2);
  expect(app.shows("id:btn-cjk-plain >> text:确 定")).toBe(true);
  expect(app.shows("id:btn-cjk-icon >> text:确定")).toBe(true);
});
