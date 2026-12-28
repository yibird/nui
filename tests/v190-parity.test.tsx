import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 900, platform: "windows" as const };

test("v1.9.0: componentDisabled override, Tag global closeIcon, Popconfirm empty labels", async () => {
  const app = await open("./fixtures/v190-parity.tsx", VIEWPORT);

  // Button/Segmented disabled={false} overrides ConfigProvider componentDisabled={true}
  let blockedRejected = false;
  try {
    await app.press("id:v190-btn-blocked");
  } catch {
    blockedRejected = true;
  }
  expect(blockedRejected).toBe(true);
  await app.press("id:v190-btn-override");
  await app.press("text:B");
  await app.wait(30);
  expect(app.shows("text:blocked:0")).toBe(true);
  expect(app.shows("text:override:1")).toBe(true);
  expect(app.shows("text:seg:B")).toBe(true);

  // Tag inherits ConfigProvider.components.tag.closeIcon unless closable={false}
  const tagInherit = app.shows("text:XMARK");
  expect(tagInherit).toBe(true);

  // Popconfirm empty okText/cancelText fall back to locale defaults
  await app.press("id:v190-popconfirm-trigger");
  await app.wait(120);
  expect(app.shows("text:OK")).toBe(true);
  expect(app.shows("text:Cancel")).toBe(true);
});

test("v1.9.0: Form.useInjectFormItemContext alias and setFieldValue clears stale validation", async () => {
  const app = await open("./fixtures/v190-parity.tsx", VIEWPORT);

  expect(app.shows("text:ctxSame:true")).toBe(true);
  await app.press("id:v190-form-submit");
  await app.wait(50);
  expect(app.shows("text:Username required")).toBe(true);

  await app.press("id:v190-form-set");
  await app.wait(50);
  expect(app.shows("text:Username required")).toBe(false);
});

test("v1.9.0: motion:false instant Modal/Drawer transitions and closable={null} inheritance", async () => {
  const app = await open("./fixtures/v190-parity.tsx", VIEWPORT);

  await app.press("id:v190-modal-open");
  await app.wait(20);
  expect(app.shows("text:V190ModalTitle")).toBe(true);
  expect(app.shows("label:Close")).toBe(false);
  expect(app.shows("text:modalAfter:true")).toBe(true);
  await app.press("id:v190-modal-close");
  await app.wait(20);
  expect(app.shows("text:V190ModalTitle")).toBe(false);
  expect(app.shows("text:modalAfter:false")).toBe(true);

  await app.press("id:v190-drawer-open");
  await app.wait(20);
  expect(app.shows("text:V190DrawerTitle")).toBe(true);
  expect(app.shows("label:Close")).toBe(false);
  expect(app.shows("text:drawerAfter:true")).toBe(true);
  await app.press("id:v190-drawer-close");
  await app.wait(20);
  expect(app.shows("text:V190DrawerTitle")).toBe(false);
  expect(app.shows("text:drawerAfter:false")).toBe(true);

  await app.press("id:v190-notif-open");
  await app.wait(20);
  expect(app.shows("text:NotifNullClosable")).toBe(true);
  expect(app.shows("label:Close")).toBe(false);
});

test("Slider handle dragging updates single and range values inside Scroll", async () => {
  const app = await open("./fixtures/v190-parity.tsx", VIEWPORT);

  // Drag single slider handle right by 60px (and 30px vertically off the 12px bar!)
  await app.drag("id:v190-slider-single >> label:Slider handle", { x: 60, y: 30 });
  await app.wait(50);
  const singleText = app.texts().find((t) => t.startsWith("sliderSingle:")) ?? "sliderSingle:30";
  const singleVal = Number(singleText.split(":")[1]);
  expect(singleVal).toBeGreaterThan(50);
  expect(app.shows(`text:sliderDone:${singleVal}`)).toBe(true);

  // Drag range slider's second handle right by 40px
  await app.drag("id:v190-slider-range >> label:Slider handle 2", { x: 40, y: -20 });
  await app.wait(50);
  const rangeText = app.texts().find((t) => t.startsWith("sliderRange:")) ?? "sliderRange:20-50";
  const [lo, hi] = rangeText.split(":")[1]!.split("-").map(Number);
  expect(lo).toBe(20);
  expect(hi).toBeGreaterThan(60);
});
