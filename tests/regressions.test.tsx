import { expect, open, test } from "nsh/test";

const VIEWPORT = { width: 1200, height: 900, platform: "windows" as const };

test("Button nested inside Popconfirm, Popover, Tooltip, Dropdown, and Upload triggers cleanly once", async () => {
  const app = await open("./fixtures/regressions.tsx", VIEWPORT);

  // Popconfirm
  await app.press("id:nested-popconfirm-btn");
  expect(app.shows("text:Confirm nested delete?")).toBe(true);
  await app.press("Yes Delete");
  expect(app.shows("text:popconfirm:confirmed")).toBe(true);
  expect(app.shows("text:Confirm nested delete?")).toBe(false);

  // Popover
  await app.press("id:nested-popover-btn");
  expect(app.shows("text:Nested Popover Content")).toBe(true);
  await app.keyboard.press("Escape");
  expect(app.shows("text:Nested Popover Content")).toBe(false);

  // Tooltip
  await app.press("id:nested-tooltip-btn");
  expect(app.shows("text:Nested Tooltip Title")).toBe(true);
  await app.keyboard.press("Escape");
  expect(app.shows("text:Nested Tooltip Title")).toBe(false);

  // Dropdown
  await app.press("id:nested-dropdown-btn");
  expect(app.shows("text:Copy Item")).toBe(true);
  await app.press("Copy Item");
  expect(app.shows("text:dropdown:copy")).toBe(true);
  expect(app.shows("text:Copy Item")).toBe(false);

  // Upload (must invoke picker exactly once, not twice!)
  app.onPick(() => [
    {
      name: "nested.txt",
      type: "text/plain",
      data: new TextEncoder().encode("ok"),
    },
  ]);
  await app.press("id:nested-upload-btn");
  expect(app.picks()).toHaveLength(1);
  expect(app.shows("text:upload:nested.txt")).toBe(true);
});

test("Direct JSX FormItem binding validates, submits, and resets cleanly", async () => {
  const app = await open("./fixtures/regressions.tsx", VIEWPORT);

  // 1. Submit empty -> validation fails
  await app.press("id:direct-form-submit");
  expect(app.shows("text:form:failed:Direct name required")).toBe(true);
  expect(app.shows("text:Direct name required")).toBe(true);

  // 2. Type directly into FormItem child <Input /> without render prop
  await app.type("id:direct-name-input", "nui-user");
  await app.press("id:direct-form-submit");
  expect(app.shows("text:form:submitted:nui-user")).toBe(true);

  // 3. Reset clears the direct-bound <Input /> value back to empty string
  await app.press("id:direct-form-reset");
  expect(app.shows("text:form:reset")).toBe(true);
  expect(app.value("id:direct-name-input")).toBe("");
});

test("Rate accessibility labels and Typography editable testID forwarding work", async () => {
  const app = await open("./fixtures/regressions.tsx", VIEWPORT);

  // Rate star click via role/accessibilityLabel
  expect(app.shows("text:rate:2")).toBe(true);
  await app.press("id:reg-rate >> label:4 star");
  expect(app.shows("text:rate:4")).toBe(true);

  // Typography edit mode preserves testID
  await app.press("id:typo-direct-edit >> label:Edit inline");
  expect(app.shows("id:typo-direct-edit")).toBe(true);
});

test("3-level Tree marks root ancestor indeterminate and Image recovers from broken src", async () => {
  const app = await open("./fixtures/regressions.tsx", VIEWPORT);

  // 3-level Tree: leaf-1 is checked, both sub and root must be mixed (indeterminate)
  const treeAcc = app.accessibility("id:reg-tree");
  const checkboxes: Array<{ checked?: string | null }> = [];
  const walk = (node: { role?: string | null; checked?: string | null; children: unknown[] } | null) => {
    if (!node) return;
    if (node.role === "checkbox") checkboxes.push(node);
    for (const ch of node.children) walk(ch as typeof node);
  };
  walk(treeAcc);
  expect(checkboxes.length).toBe(4);
  expect(checkboxes[0].checked).toBe("mixed");
  expect(checkboxes[1].checked).toBe("mixed");
  expect(checkboxes[2].checked).toBe("true");
  expect(checkboxes[3].checked).toBe("false");

  // Image switches to broken then restores without error
  await app.press("id:reg-img-break");
  await app.press("id:reg-img-restore");
  expect(app.shows("id:reg-image-wrap")).toBe(true);
});
