import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 900, platform: "windows" as const };

test("Input, TextArea, Password, Search, and OTP accept input and actions", async () => {
  const app = await open("./fixtures/data-entry-a.tsx", VIEWPORT);

  await app.type("id:inp-basic", "hello");
  await app.type("id:inp-area", "line one");
  await app.type("id:inp-password", "s3cr3t");

  // Password visibility toggle
  expect(app.shows("label:Show password")).toBe(true);
  await app.press("label:Show password");
  expect(app.shows("label:Hide password")).toBe(true);

  // Search button trigger
  await app.type("id:inp-search", "widgets");
  await app.press("label:Search");

  // OTP entry distributes pasted/typed digits across cells
  await app.type("id:inp-otp", "1234");

  expect(app.shows("text:inputs:hello|line one|s3cr3t|widgets|1234")).toBe(true);
});

test("InputNumber steps values and clamps at min and max", async () => {
  const app = await open("./fixtures/data-entry-a.tsx", VIEWPORT);

  expect(app.shows("text:num:2")).toBe(true);

  // Step up to max (4)
  await app.press("label:Increase Value");
  expect(app.shows("text:num:4")).toBe(true);

  // Further increase is disabled/clamped at 4
  expect(app.accessibility("label:Increase Value")?.disabled).toBe(true);
  await expect(app.press("label:Increase Value")).rejects.toThrow();
  expect(app.shows("text:num:4")).toBe(true);

  // Step down twice to min (0)
  await app.press("label:Decrease Value");
  expect(app.shows("text:num:2")).toBe(true);
  await app.press("label:Decrease Value");
  expect(app.shows("text:num:0")).toBe(true);
  expect(app.accessibility("label:Decrease Value")?.disabled).toBe(true);
});

test("Checkbox and CheckboxGroup handle indeterminate check-all state", async () => {
  const app = await open("./fixtures/data-entry-a.tsx", VIEWPORT);

  const getAllState = () => app.accessibility("id:cb-all")?.children?.[0]?.checked;
  expect(getAllState()).toBe("mixed");

  await app.press("BetaTopic");
  expect(getAllState()).toBe("mixed");

  await app.press("GammaTopic");
  expect(getAllState()).toBe("true");
  expect(app.shows("text:cb:AlphaTopic,BetaTopic,GammaTopic")).toBe(true);

  await app.press("Select All Topics");
  expect(getAllState()).toBe("false");
  expect(app.shows("text:cb:")).toBe(true);

  await app.press("Select All Topics");
  expect(getAllState()).toBe("true");
});

test("Radio, RadioButton, Switch, Rate, and Slider update values", async () => {
  const app = await open("./fixtures/data-entry-a.tsx", VIEWPORT);

  // Radio & RadioButton
  expect(app.shows("text:radio:optA:day")).toBe(true);
  await app.press("Radio Opt B");
  await app.press("Week Mode");
  expect(app.shows("text:radio:optB:week")).toBe(true);

  // Switch toggle
  expect(app.shows("text:switch:false")).toBe(true);
  expect(app.accessibility("id:switch-wrap")?.children?.[0]?.checked).toBe("false");
  await app.press("id:switch-wrap >> OFF");
  expect(app.shows("text:switch:true")).toBe(true);
  expect(app.accessibility("id:switch-wrap")?.children?.[0]?.checked).toBe("true");
  await app.press("id:switch-wrap >> ON");
  expect(app.shows("text:switch:false")).toBe(true);

  // Rate updates value via star accessibilityLabel
  expect(app.shows("text:rate:2")).toBe(true);
  expect(app.layout("id:rate-wrap")?.width).toBeGreaterThan(100);
  await app.press("id:rate-wrap >> label:4 star");
  expect(app.shows("text:rate:4")).toBe(true);

  // Slider updates value when clicking a mark label
  expect(app.shows("text:slider:20")).toBe(true);
  await app.press("M50");
  expect(app.shows("text:slider:50")).toBe(true);
});

test("Select supports single, multiple, and search modes, and AutoComplete selects suggestion", async () => {
  const app = await open("./fixtures/data-entry-a.tsx", VIEWPORT);

  // Single Select
  await app.press("id:sel-single");
  await app.press("BananaFruit");
  expect(app.shows("text:select:banana||")).toBe(true);

  // Multiple Select
  await app.press("id:sel-multi");
  await app.press("RedTag");
  await app.press("BlueTag");
  expect(app.shows("text:select:banana|red,blue|")).toBe(true);
  // Close multi popup before opening next select
  await app.press("id:sel-multi");

  // Searchable Select
  await app.press("id:sel-search");
  await app.type("id:sel-search", "zur");
  expect(app.shows("text:ZurichCity")).toBe(true);
  expect(app.shows("text:TokyoCity")).toBe(false);
  await app.press("ZurichCity");
  expect(app.shows("text:select:banana|red,blue|zurich")).toBe(true);

  // AutoComplete
  await app.type("id:ac-wrap", "nsh");
  expect(app.shows("text:nsh.dev")).toBe(true);
  await app.press("nsh.dev");
  expect(app.shows("text:ac:nsh.dev")).toBe(true);
});
