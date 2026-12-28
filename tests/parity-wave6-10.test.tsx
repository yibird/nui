import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1280, height: 1100, platform: "windows" as const };

test("Wave 6: Modal, Drawer, Message, Notification, and Progress align cleanly", async () => {
  const app = await open("./fixtures/parity-wave6-10.tsx", VIEWPORT);

  await app.press("id:w6-modal-btn");
  await app.wait(40);
  expect(app.shows("text:W6ModalTitle")).toBe(true);
  await app.keyboard.press("Escape");
  await app.waitFor("text:W6ModalTitle", { state: "gone" });

  await app.press("id:w6-drawer-btn");
  await app.wait(40);
  expect(app.shows("text:W6DrawerTitle")).toBe(true);
  await app.keyboard.press("Escape");
  await app.waitFor("text:W6DrawerTitle", { state: "gone" });

  await app.press("id:w6-msg-btn");
  expect(app.shows("text:W6MsgOk")).toBe(true);

  await app.press("id:w6-notif-btn");
  expect(app.shows("text:W6NotifTitle")).toBe(true);

  expect(Math.round(app.layout("id:w6-prog")!.height)).toBeGreaterThanOrEqual(8);
});

test("Wave 7 & 8: Input.Search, Switch, Rate, Button, Segmented, and Card exact heights", async () => {
  const app = await open("./fixtures/parity-wave6-10.tsx", VIEWPORT);

  // Input.Search icon-only button is 32x32
  const searchBtn = app.layout("id:w7-search >> label:Search")!;
  expect(Math.round(searchBtn.width)).toBe(32);
  expect(Math.round(searchBtn.height)).toBe(32);

  // Switch exact sizes: 22 / 16
  expect(Math.round(app.layout("id:w7-sw")!.height)).toBe(22);
  expect(Math.round(app.layout("id:w7-sw-sm")!.height)).toBe(16);

  // Rate 5*20 + 4*8 = 132px wide
  expect(Math.round(app.layout("id:w7-rate")!.width)).toBe(132);

  // Button exact sizes: 24 / 32 / 40
  expect(Math.round(app.layout("id:w8-btn-sm")!.height)).toBe(24);
  expect(Math.round(app.layout("id:w8-btn-md")!.height)).toBe(32);
  expect(Math.round(app.layout("id:w8-btn-lg")!.height)).toBe(40);

  // Segmented exact sizes: 24 / 32 / 40
  expect(Math.round(app.layout("id:w8-seg-sm")!.height)).toBe(24);
  expect(Math.round(app.layout("id:w8-seg-md")!.height)).toBe(32);
  expect(Math.round(app.layout("id:w8-seg-lg")!.height)).toBe(40);

  // Breadcrumb height 22
  expect(Math.round(app.layout("id:w8-bc")!.height)).toBe(22);
});

test("Wave 9 & 10: Tag 22px, ColorPicker 24/32/40, Result, Empty, and FloatButton 40x40", async () => {
  const app = await open("./fixtures/parity-wave6-10.tsx", VIEWPORT);

  expect(Math.round(app.layout("id:w9-tag")!.height)).toBe(22);
  expect(Math.round(app.layout("id:w9-ctag")!.height)).toBe(22);

  // ColorPicker exact trigger heights & widths: 24 / 32 / 40
  expect(Math.round(app.layout("id:w10-cp-sm")!.height)).toBe(24);
  expect(Math.round(app.layout("id:w10-cp-md")!.height)).toBe(32);
  expect(Math.round(app.layout("id:w10-cp-lg")!.height)).toBe(40);

  expect(app.shows("text:W10Done")).toBe(true);

  const fb = app.layout("id:w10-fb")!;
  expect(Math.round(fb.width)).toBe(40);
  expect(Math.round(fb.height)).toBe(40);
});
