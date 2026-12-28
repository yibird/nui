import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 900, platform: "windows" as const };

test("Cascader matches 184px width, 24/32/40 heights, and clears without opening", async () => {
  const app = await open("./fixtures/parity-wave3.tsx", VIEWPORT);

  expect(Math.round(app.layout("id:w3-cas-sm")!.height)).toBe(24);
  expect(Math.round(app.layout("id:w3-cas-md")!.height)).toBe(32);
  expect(Math.round(app.layout("id:w3-cas-lg")!.height)).toBe(40);
  expect(Math.round(app.layout("id:w3-cas-md")!.width)).toBeGreaterThanOrEqual(184);

  await app.hover("id:w3-cas-md >> text:ZJProv / HZCity / XHDist");
  await app.press("id:w3-cas-md >> label:Clear");
  expect(app.shows("text:w3-cas:empty")).toBe(true);
  expect(app.shows("text:ZJProv")).toBe(false);
});

test("DatePicker, TimePicker, and Mentions match exact 24/32/40 heights and minWidths", async () => {
  const app = await open("./fixtures/parity-wave3.tsx", VIEWPORT);

  expect(Math.round(app.layout("id:w3-dp-sm")!.height)).toBe(24);
  expect(Math.round(app.layout("id:w3-dp-md")!.height)).toBe(32);
  expect(Math.round(app.layout("id:w3-dp-lg")!.height)).toBe(40);
  expect(Math.round(app.layout("id:w3-dpr")!.width)).toBeGreaterThanOrEqual(288);

  expect(Math.round(app.layout("id:w3-tp-sm")!.height)).toBe(24);
  expect(Math.round(app.layout("id:w3-tp-md")!.height)).toBe(32);
  expect(Math.round(app.layout("id:w3-tpr")!.width)).toBeGreaterThanOrEqual(262);

  expect(Math.round(app.layout("id:w3-men-sm")!.height)).toBe(24);
  expect(Math.round(app.layout("id:w3-men-md")!.height)).toBe(32);
  expect(Math.round(app.layout("id:w3-men-lg")!.height)).toBe(40);
});

test("Transfer, Upload, Avatar, and Badge match exact antdv-next dimensions", async () => {
  const app = await open("./fixtures/parity-wave3.tsx", VIEWPORT);

  // Transfer basic: 180 + 8 + 24 + 8 + 180 = 400 x 200
  const tfBasic = app.layout("id:w3-tf-basic")!;
  expect(Math.round(tfBasic.height)).toBe(200);
  expect(Math.round(tfBasic.width)).toBe(400);

  // Transfer paginated: 250 + 8 + 24 + 8 + 250 = 540
  const tfPg = app.layout("id:w3-tf-pg")!;
  expect(Math.round(tfPg.width)).toBe(540);

  // Upload dragger >= 163, picture-card 102
  expect(Math.round(app.layout("id:w3-up-drag")!.height)).toBeGreaterThanOrEqual(163);
  expect(Math.round(app.layout("id:w3-up-card")!.height)).toBe(102);

  // Avatar.Group keeps exact 32px height (border inside box-sizing)
  expect(Math.round(app.layout("id:w3-av-group")!.height)).toBe(32);
  expect(Math.round(app.layout("id:w3-av-lg")!.height)).toBe(40);

  // Badge counts: 20 / 14 / 6
  expect(Math.round(app.layout("id:w3-bg-md")!.height)).toBe(20);
  expect(Math.round(app.layout("id:w3-bg-sm")!.height)).toBe(14);
  expect(Math.round(app.layout("id:w3-bg-dot")!.height)).toBe(6);
  expect(app.shows("text:VIP")).toBe(true);
});
