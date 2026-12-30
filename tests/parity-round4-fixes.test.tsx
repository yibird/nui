import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 900, platform: "windows" as const };

test("Round 4: Grid flex, Divider orientation, Badge dot count=0, Tabs disabled first, Descriptions no-label, RTL Switch", async () => {
  const app = await open("./fixtures/parity-round4-fixes.tsx", VIEWPORT);

  // 1. Grid.Col flex="2" vs flex="1" (flexBasis: "auto", grows 2:1 across 300px)
  const c2 = app.layout("id:r4-col2")!;
  const c1 = app.layout("id:r4-col1")!;
  expect(c2.width).toBeGreaterThan(c1.width + 40);
  expect(Math.round(c2.width + c1.width)).toBe(300);

  // 2. Divider legacy orientation="left" renders title
  expect(app.shows("text:LegacyLeftTitle")).toBe(true);

  // 3. Badge dot count={0} hides dot; showZero keeps dot
  expect(app.shows("text:ZeroHide")).toBe(true);
  expect(app.shows("text:ZeroShow")).toBe(true);

  // 4. Tabs skips disabled first tab and shows second tab body
  expect(app.shows("text:EnabledTabBody")).toBe(true);
  expect(app.shows("text:DisabledTabBody")).toBe(false);

  // 5. Descriptions bordered item without label renders content cleanly
  expect(app.shows("text:NoLabelContentOnly")).toBe(true);
  expect(app.shows("text:WithLabel")).toBe(true);

  // 6. RTL Switch (autoFocus): ArrowLeft turns ON, ArrowRight turns OFF, without firing onClick
  await app.keyboard.press("ArrowLeft");
  expect(app.shows("text:rtlSw:true|clicks:0")).toBe(true);
  await app.keyboard.press("ArrowRight");
  expect(app.shows("text:rtlSw:false|clicks:0")).toBe(true);
});

test("Round 4: Tree cascade/strict/DirectoryTree/showIcon, Form validation & List seed, Input.Password disabled, Pagination custom pageSize, Alert/Modal/Result, Calendar cellRender", async () => {
  const app = await open("./fixtures/parity-round4-fixes.tsx", VIEWPORT);

  // 1. Tree showIcon={false} hides data.icon
  expect(app.shows("text:HIDDEN_NODE_ICON")).toBe(false);

  // 2. Tree checkStrictly preserves halfChecked on toggle (nth=2 is c2 checkbox)
  await app.press("id:r4-tree-strict >> role:checkbox >> nth=2");
  expect(app.shows("text:chk:c1,c2|half:p1")).toBe(true);

  // 3. DirectoryTree doubleClick expands folder AND keeps folder selected
  await app.press("id:r4-dir-tree >> text:FolderOne");
  await app.press("id:r4-dir-tree >> text:FolderOne");
  expect(app.shows("text:FileOne")).toBe(true);
  expect(app.shows("text:dirSel:folder1")).toBe(true);

  // 4. Form.List seeds initialValue into store + setFieldValue clears validated flag
  await app.press("id:r4-form-check");
  await app.waitFor("text:seed:2|val:true->false");
  expect(app.shows("text:seed:2|val:true->false")).toBe(true);

  // 5. Input.Password under ConfigProvider componentDisabled marks toggle button disabled
  expect(app.shows("id:r4-pw-disabled >> label:Show password")).toBe(true);
  await app.press("id:r4-pw-disabled >> label:Show password").catch(() => {});
  expect(app.shows("text:pwToggle:0")).toBe(true);

  // 6. Pagination custom pageSize=15 displays "15 / page"
  expect(app.shows("id:r4-pg-custom >> text:15 / page")).toBe(true);

  // 7. Alert closable={{ closeIcon: null }} hides close button
  expect(app.shows("id:r4-alert-noclose >> label:Close")).toBe(false);

  // 8. Modal closeIcon={null} hides close button & okType="danger" works
  await app.press("id:r4-modal-open");
  await app.waitFor("text:ModalBodyR4");
  expect(app.shows("label:Close")).toBe(false);
  await app.press("text:OK");
  await app.waitFor("text:ModalBodyR4", { state: "gone" });

  // 9. Calendar fullscreen cellRender preserves date numbers alongside custom content
  expect(app.shows("id:r4-cal >> text:15")).toBe(true);
  expect(app.shows("id:r4-cal >> text:EventOn15")).toBe(true);
});
