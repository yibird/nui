import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 900, platform: "windows" as const };

test("Form supports validateOnly, default validateMessages, optional mark, and cross-field dependencies", async () => {
  const app = await open("./fixtures/parity-fixes.tsx", VIEWPORT);

  // Optional mark rendered for non-required fields; Confirm is vertical (label above control)
  expect(app.shows("text:(optional)")).toBe(true);

  // validateOnly rejects without mutating UI error list
  await app.press("id:pf-validate-only");
  await app.wait(50);
  expect(app.shows("text:pf-vo:invalid")).toBe(true);
  expect(app.shows("text:Please enter Email")).toBe(false);

  // Full submit renders localized defaultValidateMessages from enUS
  await app.press("id:pf-form-submit");
  await app.wait(50);
  expect(app.shows("text:Please enter Email")).toBe(true);
  expect(app.shows("text:Please enter Password")).toBe(true);

  // Dependencies: entering mismatched password and confirm triggers mismatch; fixing pwd clears it
  await app.type("id:pf-pwd", "abcd");
  await app.type("id:pf-confirm", "abce");
  await app.wait(50);
  expect(app.shows("text:Password mismatch")).toBe(true);

  await app.clear("id:pf-pwd");
  await app.type("id:pf-pwd", "abce");
  await app.wait(50);
  expect(app.shows("text:Password mismatch")).toBe(false);
});

test("Menu collapses to 80px and Dropdown renders popupRender footer", async () => {
  const app = await open("./fixtures/parity-fixes.tsx", VIEWPORT);

  // Menu inlineCollapsed switches to 80px
  expect(app.shows("text:MenuHome")).toBe(true);
  await app.press("id:pf-menu-toggle");
  await app.wait(350);
  const menuBox = app.layout("id:pf-menu-wrap")!;
  expect(Math.round(menuBox.width)).toBe(80);
  expect(app.shows("text:MenuHome")).toBe(false);

  // Dropdown popupRender footer works
  await app.press("id:pf-drop-trigger");
  expect(app.shows("text:DropOptOne")).toBe(true);
  expect(app.shows("text:DropFooterBtn")).toBe(true);
  await app.press("id:pf-drop-footer");
  expect(app.shows("text:pf-drop:none:1")).toBe(true);
  await app.press("DropOptOne");
  expect(app.shows("text:pf-drop:opt1:1")).toBe(true);
});

test("Splitter prioritizes orientation over vertical and collapses/restores panel", async () => {
  const app = await open("./fixtures/parity-fixes.tsx", VIEWPORT);

  // orientation="horizontal" wins over vertical
  const left = app.layout("id:pf-sp-left")!;
  const right = app.layout("id:pf-sp-right")!;
  expect(right.x).toBeGreaterThan(left.x);

  // Always-visible collapse button collapses left panel
  await app.press("label:Toggle start panel");
  await app.wait(50);
  expect(app.shows("text:pf-split:true,false")).toBe(true);
  const collapsedLeft = app.layout("id:pf-sp-left");
  expect(collapsedLeft === null || Math.round(collapsedLeft.width) === 0).toBe(true);
  expect(app.shows("text:SplitLeft")).toBe(false);

  // Click again to restore left panel
  await app.press("label:Toggle start panel");
  await app.wait(50);
  expect(app.shows("text:pf-split:false,false")).toBe(true);
  expect(app.layout("id:pf-sp-left")!.width).toBeGreaterThan(100);
});

test("Select matches exact size heights, clears without opening, enforces maxCount, splits tokens, and shows Empty", async () => {
  const app = await open("./fixtures/parity-fixes.tsx", VIEWPORT);

  // Exact antdv-next heights: small=24, middle=32, large=40
  expect(Math.round(app.layout("id:pf-sel-sm")!.height)).toBe(24);
  expect(Math.round(app.layout("id:pf-sel-mid")!.height)).toBe(32);
  expect(Math.round(app.layout("id:pf-sel-lg")!.height)).toBe(40);

  // Hover & click clear button clears value without opening popup
  await app.hover("id:pf-sel-clear >> role:combobox");
  await app.press("id:pf-sel-clear >> label:Clear");
  expect(app.shows("text:pf-sel:none|a|")).toBe(true);
  expect(app.shows("text:OrangeItem")).toBe(false);

  // maxCount={2} displays counter and disables unselected 3rd option once limit hit
  expect(app.shows("text:1 / 2")).toBe(true);
  await app.press("id:pf-sel-max");
  await app.press("MaxOptB");
  expect(app.shows("text:2 / 2")).toBe(true);
  expect(app.shows("text:pf-sel:none|a,b|")).toBe(true);
  expect(app.enabled("MaxOptC")).toBe(false);
  await app.keyboard.press("Escape");

  // tokenSeparators auto-splits comma input into tags
  await app.press("id:pf-sel-tags");
  await app.type("id:pf-sel-tags", "alpha,beta,");
  expect(app.shows("text:pf-sel:none|a,b|alpha,beta")).toBe(true);
  await app.keyboard.press("Escape");

  // Empty search renders Empty.PRESENTED_IMAGE_SIMPLE description ("No data")
  await app.press("id:pf-sel-empty");
  await app.type("id:pf-sel-empty", "zzznotfound");
  expect(app.shows("text:No data")).toBe(true);
});
