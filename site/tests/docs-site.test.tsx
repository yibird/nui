import { expect, open, test } from "nsh/test";
import { highlightCode } from "../components/highlightCode";
import { ALL_COMPONENT_DOCS } from "../demos/registry";

test("docs registry has exact 71/71 unique component specs", () => {
  expect(ALL_COMPONENT_DOCS.length).toBe(71);
  const names = new Set(ALL_COMPONENT_DOCS.map((d) => d.name));
  expect(names.size).toBe(71);
  const tableDoc = ALL_COMPONENT_DOCS.find((d) => d.name === "table")!;
  expect(tableDoc.demos.length).toBe(46);
  expect(tableDoc.semantic?.length).toBe(13);
  const totalDemos = ALL_COMPONENT_DOCS.reduce((sum, d) => sum + d.demos.length, 0);
  expect(totalDemos).toBe(867);
});

test("highlightCode tokenizes TSX, JSON, and SH losslessly", () => {
  const tsx = `import { Button } from "nui";\n// demo\nexport const Demo = () => (\n  <Button type="primary" block disabled={false}>{123}</Button>\n);`;
  const tsxTokens = highlightCode(tsx, "TSX");
  expect(tsxTokens.map((t) => t.value).join("")).toBe(tsx);
  expect(tsxTokens.some((t) => t.type === "keyword" && t.value === "import")).toBe(true);
  expect(tsxTokens.some((t) => t.type === "string" && t.value === '"nui"')).toBe(true);
  expect(tsxTokens.some((t) => t.type === "comment" && t.value === "// demo")).toBe(true);
  expect(tsxTokens.some((t) => t.type === "tag" && t.value === "Button")).toBe(true);
  expect(tsxTokens.some((t) => t.type === "attr" && t.value === "block")).toBe(true);
  expect(tsxTokens.some((t) => t.type === "boolean" && t.value === "false")).toBe(true);
  expect(tsxTokens.some((t) => t.type === "number" && t.value === "123")).toBe(true);

  const json = `{\n  "colorPrimary": "#1677ff",\n  "borderRadius": 6,\n  "enabled": true\n}`;
  const jsonTokens = highlightCode(json, "JSON");
  expect(jsonTokens.map((t) => t.value).join("")).toBe(json);
  expect(jsonTokens.some((t) => t.type === "attr" && t.value === '"colorPrimary"')).toBe(true);
  expect(jsonTokens.some((t) => t.type === "string" && t.value === '"#1677ff"')).toBe(true);
  expect(jsonTokens.some((t) => t.type === "number" && t.value === "6")).toBe(true);
  expect(jsonTokens.some((t) => t.type === "boolean" && t.value === "true")).toBe(true);

  const sh = `nsh run --target web # preview`;
  const shTokens = highlightCode(sh, "SH");
  expect(shTokens.map((t) => t.value).join("")).toBe(sh);
  expect(shTokens.some((t) => t.type === "command" && t.value === "nsh")).toBe(true);
  expect(shTokens.some((t) => t.type === "flag" && t.value === "--target")).toBe(true);
  expect(shTokens.some((t) => t.type === "comment" && t.value === "# preview")).toBe(true);

  const tmpl = "const msg = `count: ${count()}`;";
  const tmplTokens = highlightCode(tmpl, "TSX");
  expect(tmplTokens.map((t) => t.value).join("")).toBe(tmpl);
  expect(tmplTokens.some((t) => t.type === "fn" && t.value === "count")).toBe(true);
});

test("nui docs site: home, theme presets, guides, overview, all 7 categories, code toggle, search, i18n, dark/compact", async () => {
  const app = await open("../App.tsx", {
    width: 1280,
    height: 840,
    platform: "windows",
  });

  // 1. Home page renders hero, showcase, features, presets
  const homeTexts = app.texts().join(" ");
  expect(homeTexts).toContain("nui — Native Shell 企业级组件库");
  expect(homeTexts).toContain("实时主题预览工作台");
  expect(homeTexts).toContain("按需加载");
  expect(homeTexts).toContain("类型安全");
  expect(homeTexts).toContain("一键切换主题预设");
  expect(homeTexts).not.toContain("基于 NSH 0.9.0 · 对标 antdv-next v1.8.7");
  expect(homeTexts).not.toContain("v0.0.1 · 71 个组件");

  // SiteHeader utility controls are vertically centered in the 60px header bar
  for (const sel of ["label:切换语言", "label:紧凑模式", "label:RTL", "label:暗黑模式", "label:主题编辑器", "text:v0.0.1"]) {
    const box = app.layout(sel)!;
    const centerY = box.y + box.height / 2;
    expect(Math.abs(centerY - 30)).toBeLessThanOrEqual(3);
  }

  // Switching dark-compact preset back to default clears dark & compact modes
  await app.press("暗夜紧凑");
  expect(app.shows("label:亮色模式")).toBe(true);
  await app.press("默认蓝");
  expect(app.shows("label:暗黑模式")).toBe(true);

  // Click preset on Home page
  await app.press("极客绿");
  expect(app.texts().join(" ")).toContain("当前");

  // 2. Navigate to Docs Guide
  await app.press("label:文档");
  expect(app.texts().join(" ")).toContain("nui 介绍");
  const collapseBox = app.layout("label:收起菜单")!;
  expect(Math.abs(collapseBox.y + collapseBox.height / 2 - 30)).toBeLessThanOrEqual(3);
  await app.press("label:快速上手");
  const gettingStartedTexts = app.texts().join(" ");
  expect(gettingStartedTexts).toContain("安装 nui");
  expect(gettingStartedTexts).toContain("nsh add github:yibird/nui");
  expect(gettingStartedTexts).toContain("nui/theme");
  expect(gettingStartedTexts).toContain("Capabilities");
  await app.press("label:定制主题");
  expect(app.texts().join(" ")).toContain("当前激活的核心 Token");
  await app.press("label:国际化");
  expect(app.texts().join(" ")).toContain("zhCN");
  await app.press("label:更新日志");
  expect(app.texts().join(" ")).toContain("v0.0.1");

  // 3. Navigate to Components Overview & filter
  await app.press("label:组件");
  expect(app.texts().join(" ")).toContain("组件总览");
  expect(app.texts()).toContain("71");
  const overviewRow = app.layout("label:组件总览")!;
  const badge71 = app.layout("text:71 >> nth=0")!;
  expect(Math.abs(badge71.y + badge71.height / 2 - (overviewRow.y + overviewRow.height / 2))).toBeLessThanOrEqual(3);
  await app.type("搜索组件（英文名 / 中文名 / 描述）...", "QRCode");
  expect(app.texts().join(" ")).toContain("QRCode");

  // Open QRCode component page across Data Display
  await app.press("label:QRCode 二维码 >> nth=0");
  expect(app.texts().join(" ")).toContain("import { QRCode } from \"nui\";");
  expect(app.texts().join(" ")).toContain("何时使用");
  expect(app.texts().join(" ")).toContain("API");

  // Navigate to components across all 7 categories
  await app.press("label:Button 按钮");
  expect(app.texts().join(" ")).toContain("import { Button } from \"nui\";");

  // Toggle demo code viewer
  const showCodeBtn = app.texts().find((t) => t === "查看代码");
  if (showCodeBtn) {
    await app.press("查看代码 >> nth=0");
    expect(app.texts().join(" ")).toContain("收起代码");
  }

  await app.press("label:Splitter 分割面板 >> nth=0");
  expect(app.texts().join(" ")).toContain("import { Splitter } from \"nui\";");

  await app.press("label:Pagination 分页 >> nth=0");
  expect(app.texts().join(" ")).toContain("import { Pagination } from \"nui\";");
  await app.wait(450);

  await app.press("label:Table 表格 >> nth=0");
  await app.waitFor("text:import { Table } from \"nui\";");
  const tablePageTexts = app.texts().join(" ");
  expect(tablePageTexts).toContain("import { Table } from \"nui\";");
  expect(tablePageTexts).toContain("多列排序");
  expect(tablePageTexts).toContain("树形筛选");
  expect(tablePageTexts).toContain("虚拟列表");
  expect(tablePageTexts).toContain("表头与单元格插槽");

  await app.press("label:Form 表单 >> nth=0");
  expect(app.texts().join(" ")).toContain("import { Form } from \"nui\";");

  await app.press("label:Modal 对话框 >> nth=0");
  expect(app.texts().join(" ")).toContain("import { Modal } from \"nui\";");

  await app.press("label:Watermark 水印 >> nth=0");
  expect(app.texts().join(" ")).toContain("import { Watermark } from \"nui\";");

  // 4. Command Search modal
  await app.press("label:搜索文档");
  expect(app.texts().join(" ")).toContain("搜索文档与组件");
  await app.type("输入组件英文名、中文名或分类...", "BorderBeam");
  await app.press("id:search-item-border-beam");
  await app.waitFor("text:搜索文档与组件", { state: "gone" });
  expect(app.texts().join(" ")).toContain("import { BorderBeam } from \"nui\";");

  // 5. Bilingual ZH <-> EN toggle
  await app.press("label:切换语言");
  expect(app.texts().join(" ")).toContain("Components Overview");
  expect(app.texts().join(" ")).toContain("When To Use");
  await app.press("label:Switch language");
  expect(app.texts().join(" ")).toContain("组件总览");

  // 6. Dark mode & Compact mode & Theme Editor Drawer
  await app.press("label:暗黑模式");
  await app.press("label:紧凑模式");
  await app.press("label:主题编辑器");
  expect(app.texts().join(" ")).toContain("实时主题编辑器");
  expect(app.texts().join(" ")).toContain("导出配置代码");
  await app.keyboard.press("Escape");
  await app.press("label:亮色模式");
  await app.press("label:紧凑模式");
});
