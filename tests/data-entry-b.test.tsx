import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 900, platform: "windows" as const };

test("Cascader and CascaderPanel navigate multi-level options", async () => {
  const app = await open("./fixtures/data-entry-b.tsx", VIEWPORT);

  await app.press("Pick region");
  await app.press("Zhejiang");
  await app.press("Hangzhou");
  await app.press("West Lake");
  expect(app.shows("text:cascader:zhejiang/hangzhou/west-lake|panel:")).toBe(true);

  await app.press("PanelFruit");
  await app.press("PanelCitrus");
  expect(app.shows("text:cascader:zhejiang/hangzhou/west-lake|panel:fruit/citrus")).toBe(true);
});

test("TreeSelect checkable selects descendant nodes", async () => {
  const app = await open("./fixtures/data-entry-b.tsx", VIEWPORT);

  await app.press("Select teams");
  await app.press("FrontendNode");
  expect(app.shows("text:tree:fe")).toBe(true);
  await app.press("BackendNode");
  expect(app.shows("text:tree:fe,be")).toBe(true);
});

test("DatePicker, DateRangePicker, and TimePicker update formatted values", async () => {
  const app = await open("./fixtures/data-entry-b.tsx", VIEWPORT);

  // DatePicker selects day 18 in May 2026
  await app.press("2026-05-15");
  await app.press("18");
  expect(app.shows("text:date:2026-05-18|range:2026-05-01~2026-05-05")).toBe(true);

  // DateRangePicker applies preset span
  await app.press("2026-05-01");
  await app.press("Preset May Span");
  expect(app.shows("text:date:2026-05-18|range:2026-05-10~2026-05-20")).toBe(true);

  // TimePicker selects unique hour 22 and minute 45, then confirms OK
  await app.press("09:30");
  await app.press("22");
  await app.press("45");
  await app.press("OK");
  expect(app.shows("text:time:22:45")).toBe(true);
});

test("ColorPicker cycles format and accepts hex input", async () => {
  const app = await open("./fixtures/data-entry-b.tsx", VIEWPORT);

  expect(app.shows("text:color:#1677FF:hex")).toBe(true);
  await app.press("#1677FF");
  await app.press("HEX");
  expect(app.shows("text:color:#1677FF:rgb")).toBe(true);

  // Cycle RGB -> HSB -> HEX
  await app.press("RGB");
  await app.press("HSB");
  expect(app.shows("text:color:#1677FF:hex")).toBe(true);
});

test("Mentions triggers popup on @ and inserts selected handle", async () => {
  const app = await open("./fixtures/data-entry-b.tsx", VIEWPORT);

  await app.type("id:mentions-wrap", "Hi @al");
  expect(app.shows("text:AliceDev")).toBe(true);
  await app.press("AliceDev");
  expect(app.shows("text:mentions:Hi @alice ")).toBe(true);
});

test("Transfer moves items between source and target lists", async () => {
  const app = await open("./fixtures/data-entry-b.tsx", VIEWPORT);

  expect(app.shows("text:transfer:")).toBe(true);
  await app.press("MoveAlpha");
  await app.press("MoveRight");
  expect(app.shows("text:transfer:k1")).toBe(true);

  await app.press("MoveAlpha");
  await app.press("MoveLeft");
  expect(app.shows("text:transfer:")).toBe(true);
});

test("Upload receives picked file through app.onPick", async () => {
  const app = await open("./fixtures/data-entry-b.tsx", VIEWPORT);

  app.onPick(() => [
    {
      name: "report.txt",
      type: "text/plain",
      data: new TextEncoder().encode("hello nui"),
    },
  ]);

  await app.press("id:upload-trigger");
  expect(app.picks()).toHaveLength(1);
  expect(app.shows("text:upload:report.txt")).toBe(true);
  expect(app.shows("text:report.txt")).toBe(true);
});

test("Form validates failure, shows errors, fixes input, and submits", async () => {
  const app = await open("./fixtures/data-entry-b.tsx", VIEWPORT);

  // 1. Submit empty -> fails validation for both fields
  await app.press("id:form-submit");
  expect(app.shows("text:form:failed:2:Username is required;Email is required")).toBe(true);
  expect(app.shows("text:Username is required")).toBe(true);
  expect(app.shows("text:Email is required")).toBe(true);

  // 2. Enter invalid values -> shows updated rule errors both in callback and inline ErrorList
  await app.type("id:form-username", "ab");
  await app.type("id:form-email", "not-an-email");
  await app.press("id:form-submit");
  expect(app.shows("text:form:failed:2:Username min 3 chars;Invalid email format")).toBe(true);
  expect(app.shows("text:Username min 3 chars")).toBe(true);
  expect(app.shows("text:Invalid email format")).toBe(true);

  // 3. Fix values -> submits cleanly
  await app.clear("id:form-username");
  await app.type("id:form-username", "alice");
  await app.clear("id:form-email");
  await app.type("id:form-email", "alice@example.com");
  await app.press("id:form-submit");
  expect(app.shows("text:form:submitted:alice:alice@example.com")).toBe(true);
});
