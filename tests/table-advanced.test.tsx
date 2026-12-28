import { expect, open, test } from "nsh/test";

test("Table advanced: multi-sort, tree filter, filterOnClose, controlled reset", async () => {
  const app = await open("./fixtures/table-advanced.tsx", {
    width: 1100,
    height: 800,
    platform: "windows",
  });

  // Multi-column sort: click Chinese (asc: 80,90,90,95), then Math (asc: preserves Chinese order -> Alice 70 before Bob 95)
  await app.press("text:Chinese");
  expect(app.texts()).toContain("SortLog:chinese:ascend");
  await app.press("text:Math");
  expect(app.texts()).toContain("SortLog:chinese:ascend|math:ascend");

  // Tree filter mode
  await app.press("id:sort-filter-section >> role:button >> nth=0");
  await app.waitFor("text:GroupA");
  await app.press("role:menuitem[GroupA]");
  await app.press("text:确定");
  await app.wait(80);
  const afterTree = app.texts();
  const multiSlice = afterTree.slice(afterTree.indexOf("Group"), afterTree.indexOf("SetDesc"));
  expect(multiSlice).toContain("Alice");
  expect(multiSlice).toContain("Carol");
  expect(multiSlice).not.toContain("Dave");
  expect(multiSlice).not.toContain("Bob");

  // Controlled sortOrder: null reset
  await app.press("id:btn-set-sort");
  const descTexts = app.texts();
  const descSlice = descTexts.slice(descTexts.indexOf("RMath"));
  expect(descSlice.indexOf("Bob")).toBeLessThan(descSlice.indexOf("Dave"));
  await app.press("id:btn-clear-all");
  const resetTexts = app.texts();
  const resetSlice = resetTexts.slice(resetTexts.indexOf("RMath"));
  expect(resetSlice.indexOf("Alice")).toBeLessThan(resetSlice.indexOf("Bob"));

  // filterOnClose: false discards draft on Escape without committing
  await app.press("id:controlled-table >> role:button >> nth=0");
  await app.waitFor("id:custom-filter-pick-bob");
  await app.press("id:custom-filter-pick-bob");
  expect(app.texts()).toContain("Draft:Bob");
  await app.keyboard.press("Escape");
  await app.waitFor("id:custom-filter-pick-bob", { state: "gone" });
  expect(app.texts()).toContain("FilterClose:none");

  // Confirm commits filter; clear resets filter
  await app.press("id:controlled-table >> role:button >> nth=0");
  await app.waitFor("id:custom-filter-pick-bob");
  await app.press("id:custom-filter-pick-bob");
  await app.press("id:custom-filter-confirm");
  await app.wait(80);
  expect(app.texts()).toContain("FilterClose:Bob");
});

test("Table advanced: tree checkStrictly:false cascade and preserveSelectedRowKeys", async () => {
  const app = await open("./fixtures/table-advanced.tsx", {
    width: 1100,
    height: 800,
    platform: "windows",
  });

  await app.press("id:tab-tree-sel");
  // Parent 1 already expanded (defaultExpandAllRows: true)
  expect(app.texts()).toContain("Child 1");
  expect(app.texts()).toContain("Child 2");

  // Check Parent 1 -> cascades to Child 1 & Child 2
  await app.press("id:tree-sel-section >> role:checkbox >> nth=1");
  const selAfter = app.texts().find((t) => t.startsWith("TreeSel:")) ?? "";
  expect(selAfter).toContain("p1");
  expect(selAfter).toContain("c1");
  expect(selAfter).toContain("c2");

  // Uncheck Child 1 -> Parent 1 becomes indeterminate (unchecked in selectedRowKeys)
  await app.press("id:tree-sel-section >> role:checkbox >> nth=2");
  const selPartial = app.texts().find((t) => t.startsWith("TreeSel:")) ?? "";
  expect(selPartial).not.toContain("p1");
  expect(selPartial).not.toContain("c1");
  expect(selPartial).toContain("c2");

  // preserveSelectedRowKeys across pagination
  await app.press("id:preserve-table >> role:checkbox >> nth=1");
  expect(app.texts()).toContain("Preserved:PageRow1");
  await app.press("id:preserve-table >> text:2");
  await app.press("id:preserve-table >> role:checkbox >> nth=1");
  expect(app.texts()).toContain("Preserved:PageRow1,PageRow3");
});

test("Table advanced: showExpandAll, EXPAND_COLUMN order, colSpan, hidden, fixed top summary", async () => {
  const app = await open("./fixtures/table-advanced.tsx", {
    width: 1100,
    height: 800,
    platform: "windows",
  });

  await app.press("id:tab-expand-merge");

  // Hidden column is excluded initially, then revealed
  expect(app.texts()).not.toContain("SecretCol");
  await app.press("id:btn-toggle-secret");
  expect(app.texts()).toContain("SecretCol");
  expect(app.texts()).toContain("TopSecret");

  // colSpan: 0 hides merged cell in row 0
  expect(app.texts()).toContain("MergedVal");
  expect(app.texts()).not.toContain("HiddenCell");

  // Fixed top summary renders
  expect(app.texts()).toContain("TopSum");
  expect(app.texts()).toContain("SumBody");

  // Expand all toggle
  await app.press("id:expand-merge-section >> label:展开所有行");
  expect(app.texts()).toContain("ExpandAll:true:2");
  expect(app.texts()).toContain("ExpBody:First");
  expect(app.texts()).toContain("ExpBody:Second");
  await app.press("id:expand-merge-section >> label:收起所有行");
  expect(app.texts()).toContain("ExpandAll:false:0");
  expect(app.texts()).not.toContain("ExpBody:First");
});

test("Table advanced: virtual list (1,200 rows), headerCell/bodyCell slots, custom emptyText", async () => {
  const app = await open("./fixtures/table-advanced.tsx", {
    width: 1100,
    height: 800,
    platform: "windows",
  });

  await app.press("id:tab-virtual-slot");

  // Slots render custom content
  expect(app.texts()).toContain("HDR:VName");
  expect(app.texts()).toContain("#1");
  // Virtualized: row #1200 is NOT mounted in initial viewport!
  expect(app.texts()).not.toContain("VRow-1200");
  // Custom emptyText renders
  expect(app.texts()).toContain("CustomNoData");
});
