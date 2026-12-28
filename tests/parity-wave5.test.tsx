import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 1000, platform: "windows" as const };

test("InputNumber sizes/spinner/clear, AutoComplete popup, Slider orientation, and Collapse sizes", async () => {
  const app = await open("./fixtures/parity-wave5.tsx", VIEWPORT);

  // InputNumber heights: 24 / 32 / 40
  expect(Math.round(app.layout("id:w5-in-sm")!.height)).toBe(24);
  expect(Math.round(app.layout("id:w5-in-md")!.height)).toBe(32);
  expect(Math.round(app.layout("id:w5-in-lg")!.height)).toBe(40);

  // InputNumber spinner mode +/- and clear
  await app.press("id:w5-in-spin >> label:Increase Value");
  expect(app.shows("text:w5-in:6")).toBe(true);
  await app.press("id:w5-in-spin >> label:Decrease Value");
  expect(app.shows("text:w5-in:5")).toBe(true);
  await app.press("id:w5-in-spin >> label:Clear");
  expect(app.shows("text:w5-in:empty")).toBe(true);

  // AutoComplete height 32, filter & select, clear
  expect(Math.round(app.layout("id:w5-ac")!.height)).toBe(32);
  await app.type("id:w5-ac", "beta");
  expect(app.shows("text:BetaItem")).toBe(true);
  await app.press("BetaItem");
  expect(app.shows("text:w5-ac:BetaItem")).toBe(true);
  await app.press("id:w5-ac >> label:Clear");
  expect(app.shows("text:w5-ac:empty")).toBe(true);

  // Slider marks & orientation="vertical" precedence over vertical={false}
  expect(app.shows("text:w5-sl:25")).toBe(true);
  await app.press("S50");
  expect(app.shows("text:w5-sl:50")).toBe(true);
  const vLayout = app.layout("id:w5-sl-v")!;
  expect(vLayout.height).toBeGreaterThan(vLayout.width);

  // Collapse header heights & expand toggle (small ~38, md ~46, large ~56)
  expect(Math.round(app.layout("id:w5-col-sm >> text:ColSmHdr")!.height)).toBeLessThanOrEqual(24);
  expect(Math.round(app.layout("id:w5-col-sm")!.height)).toBe(40); // 38 header + 2 border
  expect(Math.round(app.layout("id:w5-col-md")!.height)).toBe(48); // 46 header + 2 border
  expect(Math.round(app.layout("id:w5-col-lg")!.height)).toBe(58); // 56 header + 2 border
  await app.press("ColMdHdr");
  expect(app.shows("text:ColMdBody")).toBe(true);
});

test("Image lightbox, Tooltip zoom trigger, Calendar card mode, and Tabs metrics", async () => {
  const app = await open("./fixtures/parity-wave5.tsx", VIEWPORT);

  // Image lightbox opens & closes with Escape
  await app.press("id:w5-img-wrap >> text:Preview");
  expect(app.shows("label:Close preview")).toBe(true);
  expect(app.shows("label:Zoom in")).toBe(true);
  await app.keyboard.press("Escape");
  expect(app.shows("label:Close preview")).toBe(false);

  // Tooltip opens with click & closes on Escape
  await app.press("id:w5-tip-btn");
  expect(app.shows("text:W5TipText")).toBe(true);
  await app.keyboard.press("Escape");
  expect(app.shows("text:W5TipText")).toBe(false);

  // Calendar switches to year mode
  await app.press("id:w5-cal >> text:Year");
  expect(app.shows("text:Jan")).toBe(true);

  // Tabs line heights (small 38, md 46) & tab switch + editable-card
  expect(Math.round(app.layout("id:w5-tabs-sm >> role:tab")!.height)).toBe(38);
  expect(Math.round(app.layout("id:w5-tabs-md >> role:tab >> nth=0")!.height)).toBe(46);
  await app.press("id:w5-tabs-md >> text:MdTab2");
  expect(app.shows("text:MdBody2")).toBe(true);
  expect(Math.round(app.layout("id:w5-tabs-card >> role:tab")!.height)).toBe(40);
});
