import { expect, open, test } from "nsh/test";

test("Wave 5A: Avatar/Group, Badge/Ribbon, BorderBeam, Card, Carousel, Collapse", async () => {
  const app = await open("./fixtures/data-display.tsx", {
    width: 1200,
    height: 900,
    platform: "windows",
  });

  // Avatar & AvatarGroup popover
  expect(app.texts()).toContain("U1");
  expect(app.texts()).toContain("MA");
  expect(app.texts()).toContain("MB");
  expect(app.texts()).toContain("+2");
  await app.press("id:avatar-section >> text:+2");
  expect(app.texts()).toContain("Extra Members");
  expect(app.texts()).toContain("MC");
  expect(app.texts()).toContain("MD");
  await app.keyboard.press("escape");

  // Badge & BadgeRibbon
  const badgeTexts = app.texts().join(" ");
  expect(badgeTexts).toContain("5");
  expect(badgeTexts).toContain("99+");
  expect(badgeTexts).toContain("Syncing");
  expect(badgeTexts).toContain("NEW");
  expect(badgeTexts).toContain("Ribbon Card");

  // BorderBeam
  expect(app.shows("id:border-beam-box")).toBe(true);
  expect(app.texts()).toContain("Beam Content");

  // Card tabs, meta, loading
  expect(app.texts()).toContain("Overview Title");
  expect(app.texts()).toContain("Overview Body");
  await app.press("id:card-section >> text:Metrics");
  expect(app.texts()).toContain("Metrics Title");
  expect(app.texts()).toContain("Metrics Body");
  await app.press("id:toggle-card-loading");
  expect(app.texts()).not.toContain("Metrics Title");
  await app.press("id:toggle-card-loading");
  expect(app.texts()).toContain("Metrics Title");

  // Carousel next / prev
  expect(app.texts()).toContain("SlideIdx:0");
  await app.press("id:carousel-section >> label:下一张幻灯片");
  await app.wait(650);
  expect(app.texts()).toContain("SlideIdx:1");
  await app.press("id:carousel-section >> label:上一张幻灯片");
  await app.wait(650);
  expect(app.texts()).toContain("SlideIdx:0");

  // Collapse accordion
  expect(app.texts()).toContain("CollapseActive:p1");
  expect(app.texts()).toContain("Body One");
  await app.press("id:collapse-section >> text:Panel Two");
  expect(app.texts()).toContain("CollapseActive:p2");
  expect(app.texts()).toContain("Body Two");
});

test("Wave 5B: Descriptions, Empty, Image lightbox, Listy, Segmented", async () => {
  const app = await open("./fixtures/data-display.tsx", {
    width: 1200,
    height: 900,
    platform: "windows",
  });

  await app.press("id:nav-w5b");

  // Descriptions
  const all = app.texts().join(" ");
  expect(all).toContain("User Info");
  expect(all).toContain("Alice Smith");
  expect(all).toContain("Engineer");
  expect(all).toContain("APAC");

  // Empty (default & simple)
  expect(all).toContain("暂无数据");
  expect(all).toContain("Nothing here");

  // Image lightbox open & close
  await app.press("id:image-section >> label:Sample graphic");
  await app.waitFor("label:Close preview");
  expect(app.shows("label:Rotate right")).toBe(true);
  expect(app.shows("label:Zoom in")).toBe(true);
  await app.press("label:Close preview");
  await app.waitFor("label:Close preview", { state: "gone" });

  // Listy header, footer, pagination
  expect(app.texts()).toContain("Items Header");
  expect(app.texts()).toContain("Items Footer");
  expect(app.texts()).toContain("ListItem 1");
  expect(app.texts()).toContain("ListItem 2");
  expect(app.texts()).toContain("1");
  expect(app.texts()).toContain("2");
  await app.press("id:listy-section >> text:2");
  expect(app.texts()).toContain("ListItem 3");
  expect(app.texts()).toContain("ListItem 4");
  await app.press("id:listy-section >> text:1");
  expect(app.texts()).toContain("ListItem 1");

  // Segmented switch
  expect(app.texts()).toContain("Seg:Daily");
  await app.press("id:segmented-section >> text:Monthly");
  expect(app.texts()).toContain("Seg:Monthly");
  await app.press("id:segmented-section >> text:Weekly");
  expect(app.texts()).toContain("Seg:Weekly");
});

test("Wave 6A: Calendar, Popover, Tooltip, QRCode, Statistic/Timer, Tag/Group", async () => {
  const app = await open("./fixtures/data-display.tsx", {
    width: 1200,
    height: 900,
    platform: "windows",
  });

  await app.press("id:nav-w6a");

  // Calendar select date & switch mode
  expect(app.texts()).toContain("CalDate:2026-05-15");
  expect(app.texts()).toContain("CalMode:month");
  await app.press("id:calendar-section >> text:20");
  expect(app.texts()).toContain("CalDate:2026-5-20");
  await app.press("id:calendar-section >> text:年");
  expect(app.texts()).toContain("CalMode:year");
  await app.press("id:calendar-section >> text:月");
  expect(app.texts()).toContain("CalMode:month");

  // Popover open & close
  await app.press("id:popover-trigger");
  await app.waitFor("text:Popover Title");
  expect(app.texts()).toContain("Popover Body");
  await app.keyboard.press("escape");
  await app.waitFor("text:Popover Title", { state: "gone" });

  // Tooltip open & close
  await app.press("id:tooltip-trigger");
  await app.waitFor("text:Helpful tip");
  await app.keyboard.press("escape");
  await app.waitFor("text:Helpful tip", { state: "gone" });

  // QRCode active -> expired -> refresh
  expect(app.texts()).toContain("QR:active:0");
  await app.press("id:qr-expire-btn");
  expect(app.texts()).toContain("二维码过期");
  expect(app.texts()).toContain("点击刷新");
  await app.press("id:qrcode-section >> text:点击刷新");
  expect(app.texts()).toContain("QR:active:1");

  // Statistic & StatisticTimer
  const statTexts = app.texts().join(" ");
  expect(statTexts).toContain("Revenue");
  expect(statTexts).toContain("1,234,567");
  expect(statTexts).toContain(".89");
  expect(statTexts).toContain("Countdown");
  expect(statTexts).toMatch(/\d{2}:\d{2}:\d{2}/);

  // Tag close & CheckableTagGroup
  expect(app.texts()).toContain("RemovableTag");
  expect(app.texts()).toContain("TagClosed:false");
  await app.press("id:tag-section >> label:Close removable tag");
  expect(app.texts()).not.toContain("RemovableTag");
  expect(app.texts()).toContain("TagClosed:true");

  expect(app.texts()).toContain("TagGroup:Alpha");
  await app.press("id:tag-section >> text:Beta");
  expect(app.texts()).toContain("TagGroup:Alpha,Beta");
  await app.press("id:tag-section >> text:Alpha");
  expect(app.texts()).toContain("TagGroup:Beta");
});

test("Wave 6B: Table (sort/filter/select/expand/pagination), Tabs, Timeline, Tour, Tree/DirectoryTree", async () => {
  const app = await open("./fixtures/data-display.tsx", {
    width: 1200,
    height: 900,
    platform: "windows",
  });

  await app.press("id:nav-w6b");

  // Table pagination (page 1 -> Alice, Bob; page 2 -> Carol, Dave)
  expect(app.texts()).toContain("Alice");
  expect(app.texts()).toContain("Bob");
  expect(app.texts()).not.toContain("Carol");
  await app.press("id:table-section >> text:2");
  expect(app.texts()).toContain("Carol");
  expect(app.texts()).toContain("Dave");
  await app.press("id:table-section >> text:1");
  expect(app.texts()).toContain("Alice");

  // Table sort by Age ascending (Bob 24, Dave 28 on page 1)
  await app.press("id:table-section >> text:Age");
  expect(app.texts()).toContain("Bob");
  expect(app.texts()).toContain("Dave");
  expect(app.texts()).not.toContain("Carol");

  // Table row select
  await app.press("id:table-section >> role:checkbox >> nth=1");
  expect(app.texts()).toContain("Selected:r2");
  // Clear row select
  await app.press("id:table-section >> role:checkbox >> nth=1");
  expect(app.texts()).toContain("Selected:");

  // Table expand row
  await app.press("id:tbl-expand-r2");
  expect(app.texts()).toContain("Expanded:r2");
  expect(app.texts()).toContain("Detail:Bob");
  await app.press("id:tbl-expand-r2");
  expect(app.texts()).not.toContain("Detail:Bob");

  // Table filter by Team = Eng (Alice, Carol)
  await app.press("id:table-section >> role:button >> nth=0");
  await app.waitFor("text:Eng");
  await app.press("role:menuitem[Eng]");
  await app.press("text:确定");
  await app.wait(100);
  expect(app.texts()).toContain("Alice");
  expect(app.texts()).toContain("Carol");
  expect(app.texts()).not.toContain("Bob");

  // Tabs switch & add / remove
  expect(app.texts()).toContain("ActiveTab:t1");
  expect(app.texts()).toContain("TabOneContent");
  await app.press("id:tabs-section >> text:Tab Two");
  expect(app.texts()).toContain("ActiveTab:t2");
  expect(app.texts()).toContain("TabTwoContent");
  await app.press("id:tabs-section >> text:+Add");
  expect(app.texts()).toContain("ActiveTab:t3");
  expect(app.texts()).toContain("Tab3Content");
  await app.press("id:tabs-section >> label:关闭 >> nth=0");
  expect(app.texts()).not.toContain("Tab One");

  // Timeline
  const tlTexts = app.texts().join(" ");
  expect(tlTexts).toContain("Created");
  expect(tlTexts).toContain("Deployed");
  expect(tlTexts).toContain("Pending step");

  // Tour step navigation (next -> prev -> next -> next -> finish)
  await app.press("id:start-tour-btn");
  await app.waitFor("text:Step One");
  expect(app.texts()).toContain("First tour step");
  await app.press("text:下一步");
  await app.waitFor("text:Step Two");
  await app.press("text:上一步");
  await app.waitFor("text:Step One");
  await app.press("text:下一步");
  await app.waitFor("text:Step Two");
  await app.press("text:下一步");
  await app.waitFor("text:Step Three");
  await app.press("text:结束导览");
  await app.waitFor("text:Step Three", { state: "gone" });
  expect(app.texts()).toContain("Tour:2:Done=true");

  // Tree check cascade: check Child A -> Parent becomes half-checked; check Parent -> all checked; uncheck Parent -> empty
  await app.press("id:tree-section >> role:checkbox >> nth=1");
  expect(app.texts()).toContain("Checked:c1");
  expect(app.texts()).toContain("Half:p1");
  const parentCb = app.accessibility("id:tree-section >> role:checkbox >> nth=0");
  expect(parentCb?.checked).toBe("mixed");

  await app.press("id:tree-section >> role:checkbox >> nth=0");
  const checkedAll = app.texts().find((t) => t.startsWith("Checked:")) ?? "";
  expect(checkedAll).toContain("c1");
  expect(checkedAll).toContain("c2");
  expect(checkedAll).toContain("p1");
  expect(app.texts()).toContain("Half:");

  await app.press("id:tree-section >> role:checkbox >> nth=0");
  expect(app.texts()).toContain("Checked:");

  // DirectoryTree click-to-expand
  expect(app.texts()).not.toContain("README.md");
  await app.press("id:dir-tree-section >> text:DocsFolder");
  expect(app.texts()).toContain("README.md");
  await app.press("id:dir-tree-section >> text:DocsFolder");
  expect(app.texts()).not.toContain("README.md");
});
