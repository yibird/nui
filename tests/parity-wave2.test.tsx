import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 900, platform: "windows" as const };

test("Popover honors controlled open, title minWidth 177, and arrow={false}", async () => {
  const app = await open("./fixtures/parity-wave2.tsx", VIEWPORT);

  expect(app.shows("text:w2-pop:closed")).toBe(true);
  await app.press("id:w2-pop-btn");
  await app.wait(60);
  expect(app.shows("text:w2-pop:open")).toBe(true);
  expect(app.shows("text:PopBodyContent")).toBe(true);
  const titleBox = app.layout("id:w2-pop-title");
  expect(titleBox).not.toBeNull();
  expect(Math.round(titleBox!.width)).toBeGreaterThanOrEqual(177);

  await app.keyboard.press("Escape");
  expect(app.shows("text:w2-pop:closed")).toBe(true);

  await app.press("id:w2-pop-noarrow");
  await app.wait(60);
  expect(app.shows("text:NoArrowBody")).toBe(true);
});

test("Popconfirm uses small NuiButton, supports showCancel={false}, and handles async onConfirm", async () => {
  const app = await open("./fixtures/parity-wave2.tsx", VIEWPORT);

  await app.press("id:w2-pc-async");
  await app.wait(60);
  expect(app.shows("text:DeleteItem?")).toBe(true);
  const okBox = app.layout("text:ConfirmAsync");
  expect(okBox).not.toBeNull();

  await app.press("ConfirmAsync");
  await app.waitFor("text:w2-pc:loading->done", { timeout: 2000 });
  expect(app.shows("text:DeleteItem?")).toBe(false);

  await app.press("id:w2-pc-nocancel");
  await app.wait(60);
  expect(app.shows("text:OnlyOkTitle")).toBe(true);
  expect(app.shows("text:GotIt")).toBe(true);
  expect(app.shows("text:HiddenCancel")).toBe(false);
});

test("Alert filled matches outlined height and fires afterClose after smooth transition", async () => {
  const app = await open("./fixtures/parity-wave2.tsx", VIEWPORT);

  const outlined = app.layout("id:w2-alert-outlined")!;
  const filled = app.layout("id:w2-alert-filled")!;
  expect(Math.round(filled.height)).toBe(Math.round(outlined.height));

  expect(app.shows("text:ClosableWithDesc")).toBe(true);
  await app.press("label:Close");
  await app.waitFor("text:ClosableWithDesc", { state: "gone", timeout: 1500 });
  expect(app.shows("text:w2-alert-after:yes")).toBe(true);
});

test("Steps supports filled/outlined, panel, navigation, inline, dot, and click change", async () => {
  const app = await open("./fixtures/parity-wave2.tsx", VIEWPORT);

  expect(app.shows("text:w2-steps:1:0")).toBe(true);
  await app.press("StepThree");
  expect(app.shows("text:w2-steps:2:0")).toBe(true);

  await app.press("PanelB");
  expect(app.shows("text:w2-steps:2:1")).toBe(true);

  expect(app.shows("text:OutErr")).toBe(true);
  expect(app.shows("text:NavTwo")).toBe(true);
  expect(app.shows("text:InTwo")).toBe(true);
  expect(app.shows("text:DotTwo")).toBe(true);
});

test("Pagination matches exact heights, readOnly simple, itemRender, and Select size changer", async () => {
  const app = await open("./fixtures/parity-wave2.tsx", VIEWPORT);

  expect(Math.round(app.layout("id:w2-pg-sm")!.height)).toBe(24);
  expect(Math.round(app.layout("id:w2-pg-md")!.height)).toBe(32);
  expect(Math.round(app.layout("id:w2-pg-lg")!.height)).toBe(40);

  expect(app.shows("text:2/5")).toBe(true);
  expect(app.shows("text:PrevTxt")).toBe(true);
  expect(app.shows("text:NextTxt")).toBe(true);

  await app.press("id:w2-pg-changer >> 10 / page");
  await app.press("20 / page");
  expect(app.shows("text:w2-pg:1:20")).toBe(true);
});
