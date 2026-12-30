import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 1400, platform: "windows" as const };

test("Round 5A/5B: Breadcrumb params & declarative, Menu reactive items, Checkbox Space, Radio.Group button arrows, OTP formatter, Select placeholder & disabled tag, Upload, Form", async () => {
  const app = await open("./fixtures/parity-round5-fixes.tsx", VIEWPORT);

  // 1. Checkbox Space single-toggle (autoFocused on mount -> Space checks once, Space unchecks once!)
  expect(app.shows("text:cb:false")).toBe(true);
  await app.keyboard.press("space");
  expect(app.shows("text:cb:true")).toBe(true);
  await app.keyboard.press("space");
  expect(app.shows("text:cb:false")).toBe(true);

  // 1b. Radio.Group optionType="button" with <Radio> children ArrowRight advances without sticking
  await app.press("id:r5-mount-radio");
  await app.waitFor("text:OptA");
  expect(app.shows("text:rad:a")).toBe(true);
  await app.keyboard.press("ArrowRight");
  expect(app.shows("text:rad:b")).toBe(true);
  await app.keyboard.press("ArrowRight");
  expect(app.shows("text:rad:c")).toBe(true);

  // 2. Breadcrumb params interpolation & resolved click payload
  expect(app.shows("id:r5-bc-params >> text:Org nui")).toBe(true);
  expect(app.shows("id:r5-bc-params >> text:Issue #42")).toBe(true);
  await app.press("id:r5-bc-params >> text:Org nui");
  expect(app.shows("text:bcClick:/nui|Org nui")).toBe(true);

  // 2b. Declarative Breadcrumb.Item auto-inserts separator between items only
  expect(app.shows("id:r5-bc-decl >> text:HomeDecl")).toBe(true);
  expect(app.shows("id:r5-bc-decl >> text:>")).toBe(true);
  expect(app.shows("id:r5-bc-decl >> text:LeafDecl")).toBe(true);

  // 3. Menu reactive items update
  expect(app.shows("id:r5-menu >> text:MenuLabelV1")).toBe(true);
  await app.press("id:r5-menu-upd");
  expect(app.shows("id:r5-menu >> text:MenuLabelV2")).toBe(true);

  // 4. Input.OTP calls formatter once per edit (not double-called)
  await app.type("id:r5-otp-wrap", "a");
  expect(app.shows("text:otp:A|calls:1")).toBe(true);

  // 5. Select static maxTagPlaceholder + disabled pre-selected tag has no remove button
  expect(app.shows("id:r5-sel-wrap >> text:STATIC_MORE")).toBe(true);
  expect(app.shows("id:r5-sel-wrap >> label:Remove")).toBe(false);

  // 6. Upload showUploadList={false} keeps trigger; children={null} hides trigger
  expect(app.shows("id:r5-up-show >> text:KeepTrigger")).toBe(true);
  expect(app.shows("id:r5-up-null >> text:Upload")).toBe(false);

  // 7. Form useWatch([]) reacts to setFieldValue + validateFirst stops at first error
  await app.press("id:r5-form-btn");
  await app.waitFor('text:watch:{"title":"abc"}|errs:ERR_MIN');
  expect(app.shows('text:watch:{"title":"abc"}|errs:ERR_MIN')).toBe(true);
});

test("Round 5C: Carousel infinite autoplay, Table summary & Select All uncheck, Timeline position, Progress steps size, Statistic SS, Modal.useModal thenable, Cascader disabled sibling", async () => {
  const app = await open("./fixtures/parity-round5-fixes.tsx", VIEWPORT);

  // 8. Table summary receives pagedRows (2 rows on page 1, not 4)
  expect(app.shows("id:r5-table-wrap >> text:sumCount:2")).toBe(true);

  // 8b. Table Select All check & uncheck both pass info.type === "all"
  await app.press("id:r5-table-wrap >> role:checkbox >> nth=0");
  expect(app.shows("text:tblSel:2:all")).toBe(true);
  await app.press("id:r5-table-wrap >> role:checkbox >> nth=0");
  expect(app.shows("text:tblSel:0:all")).toBe(true);

  // 9. Timeline item with position="right" under default mode="start" still renders
  expect(app.shows("id:r5-tl-wrap >> text:TL_DefaultLeft")).toBe(true);
  expect(app.shows("id:r5-tl-wrap >> text:TL_ExplicitRight")).toBe(true);

  // 10. Progress steps={5} with size={[20, 10]} renders 5 steps of 20px each (not crushed into 20px total)
  const progBox = app.layout("id:r5-prog-wrap >> role:progressbar")!;
  expect(progBox.width).toBeGreaterThan(100);

  // 11. Statistic formatTimeStr(50, "ss.SS") === "00.05"
  expect(app.shows("text:msFmt:00.05")).toBe(true);

  // 12. Modal.useModal thenable resolves true on OK and false on Cancel
  await app.press("id:r5-modal-ok");
  await app.waitFor("text:ConfirmR5OK");
  await app.press("text:OK");
  await app.waitFor("text:modalRes:ok:true");
  expect(app.shows("text:modalRes:ok:true")).toBe(true);

  await app.press("id:r5-modal-cancel");
  await app.waitFor("text:ConfirmR5Cancel");
  await app.press("text:Cancel");
  await app.waitFor("text:modalRes:cancel:false");
  expect(app.shows("text:modalRes:cancel:false")).toBe(true);

  // 13. Cascader multiple with disabled sibling checks parent cleanly when enabled sibling is checked
  await app.press("id:r5-casc-wrap >> role:combobox");
  await app.waitFor("text:ParentOne");
  await app.press("text:ParentOne");
  await app.waitFor("text:EnabledLeaf");
  await app.press("text:EnabledLeaf");
  expect(app.shows('text:casc:[["p1"]]')).toBe(true);

  // 14. Carousel infinite autoplay advances past slide 1 (0 -> 1 -> 2)
  await app.press("id:r5-car-toggle");
  await app.waitFor("text:carIdx:2", { timeout: 2500 });
  expect(app.shows("text:carIdx:2")).toBe(true);
  await app.press("id:r5-car-toggle");
});
