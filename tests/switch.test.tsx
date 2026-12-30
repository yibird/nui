import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 800, height: 600, platform: "web" as const };

test("Switch supports autoFocus, Space/Enter/Arrow keys, onClick vs onChange, and disabled/loading guards", async () => {
  const app = await open("./fixtures/switch.tsx", VIEWPORT);

  // autoFocus focuses the primary switch on mount
  expect(app.shows("text:kbd:false|ch:0|ck:0|foc:true")).toBe(true);
  expect(app.accessibility("id:sw-kbd")?.checked).toBe("false");

  // Space toggles once (no double toggle) and fires both onChange and onClick
  await app.keyboard.press("space");
  expect(app.shows("text:kbd:true|ch:1|ck:1|foc:true")).toBe(true);
  expect(app.accessibility("id:sw-kbd")?.checked).toBe("true");

  // Enter toggles once back to false
  await app.keyboard.press("enter");
  expect(app.shows("text:kbd:false|ch:2|ck:2|foc:true")).toBe(true);

  // ArrowRight checks (fires onChange only, not onClick); pressing again is a no-op
  await app.keyboard.press("right");
  expect(app.shows("text:kbd:true|ch:3|ck:2|foc:true")).toBe(true);
  await app.keyboard.press("right");
  expect(app.shows("text:kbd:true|ch:3|ck:2|foc:true")).toBe(true);

  // ArrowLeft unchecks (fires onChange only, not onClick); pressing again is a no-op
  await app.keyboard.press("left");
  expect(app.shows("text:kbd:false|ch:4|ck:2|foc:true")).toBe(true);
  await app.keyboard.press("left");
  expect(app.shows("text:kbd:false|ch:4|ck:2|foc:true")).toBe(true);

  // Pointer press toggles and fires both onChange and onClick
  await app.press("id:sw-kbd");
  expect(app.shows("text:kbd:true|ch:5|ck:3|foc:true")).toBe(true);

  // Disabled and loading switches reject pointer presses and report accessibility state
  expect(app.accessibility("id:sw-disabled")?.disabled).toBe(true);
  expect(app.accessibility("id:sw-loading")?.disabled).toBe(true);
  expect(app.accessibility("id:sw-loading")?.busy).toBe(true);
  await expect(app.press("id:sw-disabled")).rejects.toMatchObject({ code: "ERR_NSH_TEST_DISABLED" });
  await expect(app.press("id:sw-loading")).rejects.toMatchObject({ code: "ERR_NSH_TEST_DISABLED" });
  expect(app.shows("text:blocked:0:0")).toBe(true);

  // Custom checkedValue / unCheckedValue
  expect(app.shows("text:custom:manual")).toBe(true);
  await app.press("id:sw-custom");
  expect(app.shows("text:custom:auto")).toBe(true);
  await app.press("id:sw-custom");
  expect(app.shows("text:custom:manual")).toBe(true);

  // Exact antdv-next track dimensions: default 44x22, small 28x16
  expect(Math.round(app.layout("id:sw-default")!.width)).toBe(44);
  expect(Math.round(app.layout("id:sw-default")!.height)).toBe(22);
  expect(Math.round(app.layout("id:sw-small")!.width)).toBe(28);
  expect(Math.round(app.layout("id:sw-small")!.height)).toBe(16);
});
