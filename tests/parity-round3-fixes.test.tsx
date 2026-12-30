import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 900, platform: "windows" as const };

test("Round 3: Default solid wave, Typography cancel, Pagination simple, InputNumber precision, Checkbox child override, CheckableTagGroup, Modal keepAlive, Tabs fallback", async () => {
  const app = await open("./fixtures/parity-round3-fixes.tsx", VIEWPORT);

  // 1. Default solid Button click works cleanly
  await app.press("id:r3-def-solid");
  expect(app.shows("text:defSolid:1")).toBe(true);

  // 2. Typography editable Cancel does not commit edit
  await app.press("id:r3-typo >> label:Edit");
  await app.waitFor("label:Cancel edit");
  await app.press("label:Cancel edit");
  expect(app.shows("text:typo:InitTypo|X")).toBe(true);

  // 3. Pagination simple with total=100 omits SizeChanger by default
  expect(app.shows("id:r3-pg-simple >> text:10 / page")).toBe(false);

  // 4. InputNumber precision rounds on Enter
  await app.type("id:r3-num-prec", "1.2345");
  await app.keyboard.press("Enter");
  expect(app.shows("text:prec:1.23")).toBe(true);

  // 5. Checkbox.Group disabled with child disabled={false} toggles cleanly
  await app.press("text:EnabledChild");
  expect(app.shows("text:cb:c1")).toBe(true);

  // 6. CheckableTagGroup primitive options toggle
  await app.press("id:r3-tags >> text:Beta");
  expect(app.shows("text:tag:Beta")).toBe(true);

  // 7. Modal default keepAlive preserves child state across close and reopen
  await app.press("id:r3-modal-open");
  await app.waitFor("text:mCnt:0");
  await app.press("id:r3-modal-inc");
  expect(app.shows("text:mCnt:1")).toBe(true);
  await app.press("text:OK");
  await app.waitFor("text:KeepModal", { state: "gone" });
  await app.press("id:r3-modal-open");
  await app.waitFor("text:mCnt:1");
  await app.press("text:Cancel");
  await app.waitFor("text:KeepModal", { state: "gone" });

  // 8. Tabs uncontrolled active tab deletion falls back to TabOne
  expect(app.shows("text:PanelTwo")).toBe(true);
  await app.press("id:r3-del-tab2");
  expect(app.shows("text:PanelOne")).toBe(true);
});

test("Round 3: Cascader search checkbox, TreeSelect labelInValue tag remove, Select search Enter, Form.List onValuesChange, Table custom filterDropdown", async () => {
  const app = await open("./fixtures/parity-round3-fixes.tsx", VIEWPORT);

  // 1. Cascader multiple + showSearch checkbox toggles once (not double-toggled)
  await app.press("id:r3-cas");
  await app.waitFor("text:Zhejiang");
  await app.type("Please select", "Hang");
  await app.waitFor("text:Zhejiang / Hangzhou");
  await app.press("text:Zhejiang / Hangzhou");
  expect(app.shows("text:cas:zhejiang")).toBe(true);
  await app.keyboard.press("Escape");

  // 2. TreeSelect multiple + labelInValue preserves LabeledValue[] on tag removal
  await app.press("id:r3-ts >> label:Remove NodeOne");
  expect(app.shows("text:ts:obj:k2")).toBe(true);

  // 3. Select showSearch Enter selects once and closes without re-opening
  await app.press("id:r3-sel");
  await app.waitFor("text:AppleOpt");
  await app.type("id:r3-sel", "App");
  await app.keyboard.press("Enter");
  expect(app.shows("text:sel:apple")).toBe(true);
  await app.waitFor("text:BananaOpt", { state: "gone" });

  // 4. Form.List add triggers Form onValuesChange
  await app.press("id:r3-list-add");
  expect(app.shows("text:listLen:2")).toBe(true);
  expect(app.shows("text:flvc:1")).toBe(true);

  // 5. Table custom filterDropdown keeps Input mounted across keystrokes
  await app.press("label:Filter menu name");
  await app.waitFor("text:ApplyF");
  await app.type("id:r3-tbl-finput", "Bob");
  await app.press("id:r3-tbl-fok");
  expect(app.shows("text:tf:Bob")).toBe(true);
});
