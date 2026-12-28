import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 1000, platform: "windows" as const };

test("Parity bugfixes: Drawer.PurePanel, Checkbox.Group onChange, Transfer toggle, Progress reactivity, Modal.confirm footer", async () => {
  const app = await open("./fixtures/parity-bugfixes.tsx", VIEWPORT);

  // Named export Drawer includes PurePanel
  expect(app.texts()).toContain("DrawerPure:true");

  // Checkbox.Group uncontrolled onChange reports true when checking, false when unchecking
  await app.press("text:OptA");
  expect(app.texts()).toContain("CB:A:true");
  await app.press("text:OptA");
  expect(app.texts()).toContain("CB:A:false");

  // Transfer clicking checkbox toggles once (not double-toggle no-op)
  await app.press("text:ItemOne");
  expect(app.texts()).toContain("TSel:k1");

  // Progress updates percent reactively
  expect(app.texts()).toContain("30%");
  await app.press("id:prog-bump");
  expect(app.texts()).toContain("85%");

  // Modal.confirm render-function footer OkBtn invokes onOk and closes
  await app.press("id:open-confirm-fn-footer");
  await app.waitFor("text:FnFooterConfirm");
  await app.press("text:OK");
  await app.waitFor("text:FnFooterConfirm", { state: "gone" });
  expect(app.texts()).toContain("ConfirmOk:1");

  // Tree defaultExpandedKeys autoExpandParent shows LeafOne
  expect(app.shows("text:LeafOne")).toBe(true);
});
