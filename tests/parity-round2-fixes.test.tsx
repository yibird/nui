import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 900, platform: "windows" as const };

test("Round 2: Space Each horizontal, Dropdown.Button, Table ColumnGroup/selections, Timeline end, Notification persist, Drawer body pad", async () => {
  const app = await open("./fixtures/parity-round2-fixes.tsx", VIEWPORT);

  // Space with <Each> renders horizontally
  const a = app.layout("id:r2-sp-SpA")!;
  const b = app.layout("id:r2-sp-SpB")!;
  const c = app.layout("id:r2-sp-SpC")!;
  expect(Math.round(a.y)).toBe(Math.round(b.y));
  expect(b.x).toBeGreaterThan(a.x + a.width);
  expect(c.x).toBeGreaterThan(b.x + b.width);

  // Dropdown.Button click + open menu
  await app.press("text:DDMain");
  expect(app.shows("text:dd:1:false")).toBe(true);
  await app.press("label:Open menu");
  await app.waitFor("text:DDItemOne");
  expect(app.shows("text:dd:1:true")).toBe(true);
  await app.keyboard.press("Escape");
  await app.waitFor("text:DDItemOne", { state: "gone" });

  // Table ColumnGroup header alignment: AgeCol & CityCol share row below Profile, Name spans vertically
  const nameL = app.layout("text:Name")!;
  const ageL = app.layout("text:AgeCol")!;
  const cityL = app.layout("text:CityCol")!;
  expect(ageL.y).toBeGreaterThan(nameL.y);
  expect(Math.round(ageL.y)).toBe(Math.round(cityL.y));
  expect(cityL.x).toBeGreaterThan(ageL.x);

  // Table selections.onSelect receives changeableRowKeys
  await app.press("label:Selection menu");
  await app.waitFor("text:PickChangeable");
  await app.press("text:PickChangeable");
  expect(app.shows("text:tblSel:r1,r2")).toBe(true);

  // Calendar cellRender renders cleanly in card mode without duplicating originNode ("15")
  expect(app.shows("id:r2-cal-card >> text:C")).toBe(true);
  const cal15 = app.texts().filter((t) => t === "15");
  expect(cal15.length).toBe(1);

  // Timeline mode="end" puts content left of label (matching antdv-next right/end mode)
  const tlDate = app.layout("text:TLDate1")!;
  const tlBody = app.layout("text:TLBody1")!;
  expect(tlBody.x).toBeLessThan(tlDate.x);

  // Notification duration: null stays persistent
  await app.press("id:r2-notif-open");
  await app.waitFor("text:PersistNotif");
  await app.wait(400);
  expect(app.shows("text:PersistNotif")).toBe(true);

  // Drawer styles={{ body: { padding: 0 } }} removes default body padding
  await app.press("id:r2-drawer-open");
  await app.waitFor("text:NoPadBody");
  const childL = app.layout("id:r2-drawer-child")!;
  const titleL = app.layout("text:PadDrawer")!;
  expect(childL.x).toBeLessThanOrEqual(titleL.x);
});

test("Round 2: Listy showSizeChanger, Form.List prefix & programmatic setFieldValue, TextArea onPressEnter, InputNumber stringMode/formatter, Mentions keys, Checkbox, DatePicker", async () => {
  const app = await open("./fixtures/parity-round2-fixes.tsx", VIEWPORT);

  // Form.List relative prefix + programmatic setFieldValue does not trigger onValuesChange
  expect(app.shows("text:formVC:0|sub:")).toBe(true);
  await app.press("id:r2-prog-set");
  expect(app.shows("text:formVC:0|sub:")).toBe(true);
  await app.press("id:r2-form-submit");
  await app.waitFor("text:formVC:0|sub:Bob");

  // InputNumber stringMode preserves 15+ digit precision
  expect(app.shows("text:numStr:1000000000000000.01")).toBe(true);
  await app.press("id:r2-num-str >> label:Increase Value");
  expect(app.shows("text:numStr:1000000000000000.02")).toBe(true);

  // Checkbox indeterminate + checked renders
  expect(app.shows("id:r2-cb-indet")).toBe(true);

  // DatePicker YYYY-[Q]Q preserves literal Q
  expect(app.shows("text:2026-Q4")).toBe(true);

  // Listy showSizeChanger updates pageSize
  await app.press("id:r2-listy >> 2 / page");
  await app.waitFor("text:10 / page");
  await app.press("text:10 / page");
  expect(app.shows("text:listPS:10")).toBe(true);

  // InputNumber formatter preserves trailing decimal dot while typing
  await app.type("id:r2-num-fmt", "1000.");
  expect(app.shows("text:numFmt:1000")).toBe(true);

  // Input.TextArea fires onPressEnter
  await app.type("id:r2-ta", "hello");
  await app.keyboard.press("Enter");
  expect(app.shows("text:taEnter:1")).toBe(true);

  // Mentions keyboard Enter selects active option (alice)
  await app.type("id:r2-mentions", "@");
  await app.waitFor("text:AliceM");
  await app.keyboard.press("Enter");
  expect(app.shows("text:mVal:@alice ")).toBe(true);

  // DateRangePicker showTime edits end time
  await app.press("text:2026-05-01 09:00:00");
  await app.waitFor("text:10:00:00");
  await app.press("text:10:00:00");
  await app.press("text:15 >> nth=3");
  await app.press("text:OK");
  expect(app.shows("text:rngH:9-15")).toBe(true);
});
