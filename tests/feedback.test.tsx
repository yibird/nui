import { expect, open, test } from "nsh/test";

test("Wave 7 core: App context, Alert close, Drawer, message/useMessage, Modal/confirm, notification, Popconfirm", async () => {
  const app = await open("./fixtures/feedback.tsx", {
    width: 1200,
    height: 900,
    platform: "windows",
  });

  // App context APIs wired
  expect(app.texts()).toContain("AppAPIs:true");

  // Alert close
  expect(app.texts()).toContain("Closable Info Alert");
  expect(app.texts()).toContain("Success Alert");
  expect(app.texts()).toContain("AlertClosed:false");
  await app.press("label:Close info alert");
  await app.waitFor("text:Closable Info Alert", { state: "gone" });
  expect(app.texts()).toContain("AlertClosed:true");

  // Drawer open & close
  expect(app.shows("text:Drawer Body Content")).toBe(false);
  await app.press("id:open-drawer-btn");
  await app.waitFor("text:Drawer Body Content");
  expect(app.texts()).toContain("Drawer Title");
  expect(app.texts()).toContain("Drawer Footer");
  await app.press("label:Close drawer panel");
  await app.waitFor("text:Drawer Body Content", { state: "gone" });
  expect(app.texts()).toContain("Drawer:false:1");

  // message.success & useMessage
  await app.press("id:global-msg-btn");
  await app.waitFor("text:Global Saved OK");
  await app.press("id:hook-msg-btn");
  await app.waitFor("text:Hook Notice OK");
  await app.press("id:destroy-msg-btn");
  await app.waitFor("text:Global Saved OK", { state: "gone" });
  await app.waitFor("text:Hook Notice OK", { state: "gone" });

  // Modal open / ok / cancel
  await app.press("id:open-modal-btn");
  await app.waitFor("text:Modal Body Content");
  await app.press("text:Save Changes");
  await app.waitFor("text:Modal Body Content", { state: "gone" });
  expect(app.texts()).toContain("Modal:ok");

  await app.press("id:open-modal-btn");
  await app.waitFor("text:Modal Body Content");
  await app.press("text:Dismiss Modal");
  await app.waitFor("text:Modal Body Content", { state: "gone" });
  expect(app.texts()).toContain("Modal:cancel");

  // Modal.confirm
  await app.press("id:open-confirm-btn");
  await app.waitFor("text:Confirm Action?");
  await app.press("text:Yes Proceed");
  await app.waitFor("text:Confirm Action?", { state: "gone" });
  expect(app.texts()).toContain("Confirm:confirmed");

  await app.press("id:open-confirm-btn");
  await app.waitFor("text:Confirm Action?");
  await app.press("text:No Stop");
  await app.waitFor("text:Confirm Action?", { state: "gone" });
  expect(app.texts()).toContain("Confirm:cancelled");

  // notification.open & close
  await app.press("id:open-notif-btn");
  await app.waitFor("text:Build Ready");
  expect(app.texts()).toContain("Version 2.0 deployed");
  expect(app.texts()).toContain("Notif:opened");
  await app.press("label:Close build notification");
  await app.waitFor("text:Build Ready", { state: "gone" });
  expect(app.texts()).toContain("Notif:closed");

  // Popconfirm confirm & cancel
  await app.press("id:popconfirm-btn");
  await app.waitFor("text:Delete this item?");
  await app.press("text:Confirm Delete");
  await app.waitFor("text:Delete this item?", { state: "gone" });
  expect(app.texts()).toContain("Popconfirm:confirmed");

  await app.press("id:popconfirm-btn");
  await app.waitFor("text:Delete this item?");
  await app.press("text:Keep Item");
  await app.waitFor("text:Delete this item?", { state: "gone" });
  expect(app.texts()).toContain("Popconfirm:cancelled");
});

test("Wave 7 status: Progress line/circle/dashboard, Result 404/success, Skeleton, Spin, Watermark", async () => {
  const app = await open("./fixtures/feedback.tsx", {
    width: 1200,
    height: 900,
    platform: "windows",
  });

  await app.press("id:nav-status");

  // Progress line / circle / dashboard
  const progTexts = app.texts();
  expect(progTexts).toContain("65%");
  expect(progTexts).toContain("80%");
  expect(progTexts).toContain("45%");
  await app.press("id:progress-complete-btn");
  expect(app.texts()).not.toContain("65%");

  // Result 404 & success
  const all = app.texts().join(" ");
  expect(all).toContain("404 Not Found");
  expect(all).toContain("Sorry, the page does not exist.");
  expect(all).toContain("Order Complete");
  expect(all).toContain("Tracking #12345");

  // Skeleton toggle loading -> reveal children
  expect(app.texts()).not.toContain("Loaded Skeleton Content");
  await app.press("id:toggle-skeleton-btn");
  expect(app.texts()).toContain("Loaded Skeleton Content");
  await app.press("id:toggle-skeleton-btn");
  expect(app.texts()).not.toContain("Loaded Skeleton Content");

  // Spin toggle spinning
  expect(app.texts()).toContain("Loading data...");
  expect(app.texts()).toContain("Protected Panel");
  await app.press("id:toggle-spin-btn");
  expect(app.texts()).not.toContain("Loading data...");
  expect(app.texts()).toContain("Protected Panel");

  // Watermark renders wrapped content
  expect(app.shows("id:watermark-box")).toBe(true);
  expect(app.texts()).toContain("Watermarked Content");
});
