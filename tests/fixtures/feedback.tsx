import { mount, signal, Text, View } from "nsh";
import { Button } from "nsh/base";
import {
  Alert,
  App,
  ConfigProvider,
  Drawer,
  Modal,
  Popconfirm,
  Progress,
  Result,
  Skeleton,
  SkeletonAvatar,
  SkeletonButton,
  SkeletonImage,
  SkeletonInput,
  Spin,
  Watermark,
  message,
  notification,
  useApp,
  useMessage,
} from "nui";

type SectionKey = "core" | "status";

function CoreFeedback() {
  const appCtx = useApp();
  const [msgApi, msgHolder] = useMessage();

  const alertClosed = signal(false);
  const drawerOpen = signal(false);
  const drawerClosedCount = signal(0);
  const modalOpen = signal(false);
  const modalStatus = signal("idle");
  const confirmStatus = signal("idle");
  const notifStatus = signal("idle");
  const popStatus = signal("idle");

  const hasAppApis = () =>
    Boolean(appCtx.message && appCtx.notification && appCtx.modal);

  return (
    <View style={{ flex: 1, gap: 14 }}>
      {msgHolder()}
      <Text testID="app-ctx-status">{`AppAPIs:${hasAppApis()}`}</Text>

      <View testID="alert-section" style={{ gap: 8 }}>
        <Text testID="alert-status">{`AlertClosed:${alertClosed()}`}</Text>
        <Alert
          type="info"
          showIcon
          title="Closable Info Alert"
          description="Alert details body"
          closable={{
            "aria-label": "Close info alert",
            onClose: () => alertClosed.set(true),
          }}
        />
        <Alert type="success" showIcon title="Success Alert" />
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <Button
          testID="open-drawer-btn"
          onPress={() => drawerOpen.set(true)}
          style={{ padding: 8, borderWidth: 1, borderColor: "#d9d9d9" }}
        >
          <Text>Open Drawer</Text>
        </Button>

        <Button
          testID="global-msg-btn"
          onPress={() => message.success("Global Saved OK", 0)}
          style={{ padding: 8, borderWidth: 1, borderColor: "#d9d9d9" }}
        >
          <Text>Global Message</Text>
        </Button>

        <Button
          testID="hook-msg-btn"
          onPress={() => msgApi.info("Hook Notice OK", 0)}
          style={{ padding: 8, borderWidth: 1, borderColor: "#d9d9d9" }}
        >
          <Text>Hook Message</Text>
        </Button>

        <Button
          testID="destroy-msg-btn"
          onPress={() => {
            message.destroy();
            msgApi.destroy();
          }}
          style={{ padding: 8, borderWidth: 1, borderColor: "#d9d9d9" }}
        >
          <Text>Destroy Messages</Text>
        </Button>

        <Button
          testID="open-modal-btn"
          onPress={() => modalOpen.set(true)}
          style={{ padding: 8, borderWidth: 1, borderColor: "#d9d9d9" }}
        >
          <Text>Open Modal</Text>
        </Button>

        <Button
          testID="open-confirm-btn"
          onPress={() => {
            Modal.confirm({
              title: "Confirm Action?",
              content: "Are you sure you want to proceed?",
              okText: "Yes Proceed",
              cancelText: "No Stop",
              onOk: () => confirmStatus.set("confirmed"),
              onCancel: () => confirmStatus.set("cancelled"),
            });
          }}
          style={{ padding: 8, borderWidth: 1, borderColor: "#d9d9d9" }}
        >
          <Text>Open Confirm</Text>
        </Button>

        <Button
          testID="open-notif-btn"
          onPress={() => {
            notifStatus.set("opened");
            notification.open({
              title: "Build Ready",
              description: "Version 2.0 deployed",
              duration: false,
              closable: {
                "aria-label": "Close build notification",
              },
              onClose: () => notifStatus.set("closed"),
            });
          }}
          style={{ padding: 8, borderWidth: 1, borderColor: "#d9d9d9" }}
        >
          <Text>Show Notification</Text>
        </Button>

        <Popconfirm
          title="Delete this item?"
          description="This cannot be undone"
          okText="Confirm Delete"
          cancelText="Keep Item"
          onConfirm={() => popStatus.set("confirmed")}
          onCancel={() => popStatus.set("cancelled")}
        >
          <View
            testID="popconfirm-btn"
            role="button"
            style={{ padding: 8, borderWidth: 1, borderColor: "#ff4d4f" }}
          >
            <Text>Delete Item</Text>
          </View>
        </Popconfirm>
      </View>

      <View style={{ gap: 4 }}>
        <Text testID="drawer-status">{`Drawer:${drawerOpen()}:${drawerClosedCount()}`}</Text>
        <Text testID="modal-status">{`Modal:${modalStatus()}`}</Text>
        <Text testID="confirm-status">{`Confirm:${confirmStatus()}`}</Text>
        <Text testID="notif-status">{`Notif:${notifStatus()}`}</Text>
        <Text testID="popconfirm-status">{`Popconfirm:${popStatus()}`}</Text>
      </View>

      <Drawer
        open={drawerOpen()}
        title="Drawer Title"
        footer="Drawer Footer"
        closable={{ "aria-label": "Close drawer panel" }}
        onClose={() => {
          drawerOpen.set(false);
          drawerClosedCount.update((n) => n + 1);
        }}
      >
        <Text>Drawer Body Content</Text>
      </Drawer>

      <Modal
        open={modalOpen()}
        title="Edit Settings"
        okText="Save Changes"
        cancelText="Dismiss Modal"
        closable={{ "aria-label": "Close edit modal" }}
        onOk={() => {
          modalStatus.set("ok");
          modalOpen.set(false);
        }}
        onCancel={() => {
          modalStatus.set("cancel");
          modalOpen.set(false);
        }}
      >
        <Text>Modal Body Content</Text>
      </Modal>
    </View>
  );
}

function StatusFeedback() {
  const pct = signal(65);
  const skelLoading = signal(true);
  const spinning = signal(true);

  return (
    <View style={{ flexDirection: "row", gap: 16, flex: 1 }}>
      {/* Left column: Progress + Skeleton + Spin + Watermark */}
      <View style={{ flex: 1, gap: 14 }}>
        <View testID="progress-section" style={{ gap: 8 }}>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <Text style={{ fontWeight: "600" }}>Progress</Text>
            <Button
              testID="progress-complete-btn"
              onPress={() => pct.set(100)}
              style={{ padding: 4, borderWidth: 1, borderColor: "#d9d9d9" }}
            >
              <Text>Set 100%</Text>
            </Button>
          </View>
          <Progress type="line" percent={pct()} />
          <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
            <Progress type="circle" percent={80} size={84} />
            <Progress type="dashboard" percent={45} size={84} />
          </View>
        </View>

        <View testID="skeleton-section" style={{ gap: 8 }}>
          <Button
            testID="toggle-skeleton-btn"
            onPress={() => skelLoading.update((v) => !v)}
            style={{ padding: 6, borderWidth: 1, borderColor: "#d9d9d9", alignSelf: "flex-start" }}
          >
            <Text>{skelLoading() ? "Finish Skeleton" : "Show Skeleton"}</Text>
          </Button>
          <Skeleton active avatar loading={skelLoading()}>
            <Text>Loaded Skeleton Content</Text>
          </Skeleton>
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
            <SkeletonAvatar active size="small" />
            <SkeletonButton active size="small" />
            <SkeletonInput active size="small" />
            <SkeletonImage active style={{ width: 48, height: 48 }} />
          </View>
        </View>

        <View testID="spin-section" style={{ gap: 8 }}>
          <Button
            testID="toggle-spin-btn"
            onPress={() => spinning.update((v) => !v)}
            style={{ padding: 6, borderWidth: 1, borderColor: "#d9d9d9", alignSelf: "flex-start" }}
          >
            <Text>{spinning() ? "Stop Spin" : "Start Spin"}</Text>
          </Button>
          <Spin spinning={spinning()} description="Loading data..." percent={60}>
            <View style={{ padding: 12, borderWidth: 1, borderColor: "#d9d9d9" }}>
              <Text>Protected Panel</Text>
            </View>
          </Spin>
        </View>

        <View testID="watermark-section">
          <Watermark content={["nui", "Confidential"]}>
            <View testID="watermark-box" style={{ padding: 16, height: 80, borderWidth: 1, borderColor: "#d9d9d9" }}>
              <Text>Watermarked Content</Text>
            </View>
          </Watermark>
        </View>
      </View>

      {/* Right column: Result */}
      <View testID="result-section" style={{ flex: 1, gap: 10 }}>
        <Result
          status="404"
          title="404 Not Found"
          subTitle="Sorry, the page does not exist."
          extra={<Text>Back Home</Text>}
          style={{ paddingVertical: 12, paddingHorizontal: 12 }}
        />
        <Result
          status="success"
          title="Order Complete"
          subTitle="Tracking #12345"
          style={{ paddingVertical: 12, paddingHorizontal: 12 }}
        />
      </View>
    </View>
  );
}

function FeedbackFixture() {
  const section = signal<SectionKey>("core");

  return (
    <ConfigProvider>
      <App>
        <View style={{ flex: 1, padding: 16, gap: 12 }}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button
              testID="nav-core"
              onPress={() => section.set("core")}
              style={{
                paddingVertical: 6,
                paddingHorizontal: 12,
                borderWidth: 1,
                borderColor: section() === "core" ? "#1677ff" : "#d9d9d9",
                backgroundColor: section() === "core" ? "#e6f4ff" : "#ffffff",
                borderRadius: 6,
              }}
            >
              <Text>Core Feedback</Text>
            </Button>
            <Button
              testID="nav-status"
              onPress={() => section.set("status")}
              style={{
                paddingVertical: 6,
                paddingHorizontal: 12,
                borderWidth: 1,
                borderColor: section() === "status" ? "#1677ff" : "#d9d9d9",
                backgroundColor: section() === "status" ? "#e6f4ff" : "#ffffff",
                borderRadius: 6,
              }}
            >
              <Text>Status & Watermark</Text>
            </Button>
          </View>

          <If when={section() === "core"}><CoreFeedback /></If>
          <If when={section() === "status"}><StatusFeedback /></If>
        </View>
      </App>
    </ConfigProvider>
  );
}

mount(() => <FeedbackFixture />);
