import { signal, Text, View } from "nsh";
import {
  Alert,
  App,
  Button,
  Card,
  compactAlgorithm,
  ConfigProvider,
  darkAlgorithm,
  defaultAlgorithm,
  Drawer,
  Empty,
  enUS,
  Flex,
  Icon,
  Input,
  message,
  Modal,
  Pagination,
  Popconfirm,
  Progress,
  RadioGroup,
  Result,
  Segmented,
  Skeleton,
  SkeletonAvatar,
  SkeletonButton,
  SkeletonImage,
  SkeletonInput,
  SkeletonNode,
  Space,
  Spin,
  Switch,
  Tag,
  useApp,
  useMessage,
  useModal,
  useNotification,
  useToken,
  Watermark,
  zhCN,
  type AlertType,
  type AlertVariant,
  type DrawerPlacement,
  type MessageInstance,
  type ModalHookAPI,
  type NotificationInstance,
  type NotificationPlacement,
  type ProgressStatus,
  type ResultStatusType,
  type SizeType,
  type WatermarkFont,
} from "nui";
import { t } from "../state";
import type { ComponentDocSpec } from "../types";

// ---------------------------------------------------------------------------
// Local helper components (keep reactive `useToken()` inside provider scopes)
// ---------------------------------------------------------------------------

function NestedThemePreview(props: { isDarkMode: () => boolean; primary: () => string; radius: () => number }) {
  const { token } = useToken();
  return (
    <View
      style={{
        padding: 16,
        borderRadius: token().borderRadiusLG,
        borderWidth: token().lineWidth,
        borderColor: token().colorBorderSecondary,
        backgroundColor: token().colorBgContainer,
        gap: 12,
      }}
    >
      <Flex justify="space-between" align="center" wrap gap="small">
        <Text style={{ fontSize: token().fontSizeLG, fontWeight: "600", color: token().colorTextHeading }}>
          {t("嵌套主题预览卡片", "Nested Theme Preview")}
        </Text>
        <Tag color={props.isDarkMode() ? "blue" : "default"}>
          {`${token().colorPrimary} · ${token().borderRadius}px`}
        </Tag>
      </Flex>
      <Text style={{ fontSize: token().fontSize, color: token().colorTextSecondary }}>
        {t(
          "当前区域通过嵌套 ConfigProvider 覆盖主题算法与主色，不会影响外层页面。",
          "This region overrides theme algorithms and primary color via nested ConfigProvider.",
        )}
      </Text>
      <Space wrap size="small">
        <Button type="primary">{t("主按钮", "Primary")}</Button>
        <Button>{t("默认按钮", "Default")}</Button>
        <Input placeholder={t("跟随主题圆角", "Themed radius")} style={{ width: 160 }} />
      </Space>
      <Alert
        type="info"
        showIcon
        title={t(`Token 主色: ${props.primary()}，圆角: ${props.radius()}px`, `Primary: ${props.primary()}, Radius: ${props.radius()}px`)}
      />
    </View>
  );
}

function NestedLocalePreview() {
  const { token } = useToken();
  return (
    <View
      style={{
        padding: 16,
        borderRadius: token().borderRadiusLG,
        borderWidth: token().lineWidth,
        borderColor: token().colorBorderSecondary,
        backgroundColor: token().colorBgContainer,
        gap: 14,
      }}
    >
      <Pagination total={80} defaultCurrent={1} showSizeChanger showQuickJumper />
      <Space wrap size="small">
        <Popconfirm
          title={t("确认执行操作？", "Confirm this action?")}
          description={t("按钮文案会随 ConfigProvider locale 自动切换。", "Buttons follow ConfigProvider locale automatically.")}
        >
          <Button type="primary">{t("打开确认气泡", "Open Popconfirm")}</Button>
        </Popconfirm>
        <Button>{t("常规按钮", "Button")}</Button>
        <Input placeholder={t("尺寸与禁用态继承", "Inherits size & disabled")} style={{ width: 180 }} />
      </Space>
    </View>
  );
}

function AppWrapperPreview(props: { transparent: boolean; label: string }) {
  const { token } = useToken();
  return (
    <View
      style={{
        padding: 14,
        borderRadius: token().borderRadius,
        borderWidth: token().lineWidth,
        borderColor: token().colorBorderSecondary,
        backgroundColor: props.transparent ? "transparent" : token().colorBgElevated,
        gap: 4,
      }}
    >
      <Text style={{ fontSize: token().fontSize, fontWeight: "600", color: token().colorTextHeading }}>
        {props.label}
      </Text>
      <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
        {props.transparent
          ? t("component={false} 不注入默认背景色", "component={false} skips default container background")
          : t("默认挂载 colorBgContainer 背景容器", "Mounts themed container with colorBgContainer")}
      </Text>
    </View>
  );
}

function UseAppDemoBody() {
  const { token } = useToken();
  const app = useApp();
  const msgApi = app.message as MessageInstance | null;
  const notifApi = app.notification as NotificationInstance | null;
  const modalApi = app.modal as ModalHookAPI | null;
  const lastAction = signal<string>("");

  const showMessage = () => {
    msgApi?.success(t("来自 useApp().message 的成功提示", "Success from useApp().message"));
    lastAction.set("message.success");
  };

  const showNotification = () => {
    notifApi?.info({
      title: t("来自 useApp().notification", "From useApp().notification"),
      description: t("自动继承当前 ConfigProvider 主题与语言。", "Inherits active ConfigProvider theme and locale."),
      placement: "topRight",
    });
    lastAction.set("notification.info");
  };

  const showModal = () => {
    modalApi?.confirm({
      title: t("来自 useApp().modal.confirm", "From useApp().modal.confirm"),
      content: t("点击确定完成模拟操作。", "Click OK to complete the simulated action."),
      onOk: () => lastAction.set("modal.confirm -> OK"),
      onCancel: () => lastAction.set("modal.confirm -> Cancel"),
    });
    lastAction.set("modal.confirm");
  };

  return (
    <View style={{ gap: 12 }}>
      <Space wrap size="small">
        <Tag color={msgApi ? "success" : "default"}>
          {`message: ${msgApi ? "ready" : "missing"}`}
        </Tag>
        <Tag color={notifApi ? "success" : "default"}>
          {`notification: ${notifApi ? "ready" : "missing"}`}
        </Tag>
        <Tag color={modalApi ? "success" : "default"}>
          {`modal: ${modalApi ? "ready" : "missing"}`}
        </Tag>
      </Space>

      <Space wrap size="small">
        <Button type="primary" onPress={showMessage}>
          {t("调用 message", "Open message")}
        </Button>
        <Button onPress={showNotification}>
          {t("调用 notification", "Open notification")}
        </Button>
        <Button onPress={showModal}>
          {t("调用 modal.confirm", "Open modal.confirm")}
        </Button>
      </Space>

      <If when={lastAction().length > 0}>
        <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
          {`${t("最近触发：", "Last call: ")}${lastAction()}`}
        </Text>
      </If>
    </View>
  );
}

// ---------------------------------------------------------------------------
// FEEDBACK_DOCS (10 components)
// ---------------------------------------------------------------------------

export const FEEDBACK_DOCS: ComponentDocSpec[] = [
  // 1. Alert
  {
    name: "alert",
    title: "Alert",
    subtitle: "警告提示",
    category: "feedback",
    description: {
      zh: "警告提示，展现需要关注的信息。",
      en: "Alert component for feedback, displaying messages that require attention.",
    },
    whenToUse: {
      zh: [
        "当某个页面需要向用户显示警告或状态提示信息时。",
        "非浮层的静态展现形式，始终展现，不会自动消失，用户可以点击关闭。",
      ],
      en: [
        "When you need to show alert or status messages to users.",
        "When a non-floating static banner is needed that stays visible until dismissed.",
      ],
    },
    demos: [
      {
        id: "alert-types",
        title: { zh: "四种类型与图标", en: "Four types & icon toggle" },
        description: {
          zh: "共有 success、info、warning、error 四种样式，可切换 showIcon。",
          en: "There are four types: success, info, warning, and error, with optional icons.",
        },
        code: `const showIcon = signal(true);
<Switch checked={showIcon()} onChange={(v) => showIcon.set(Boolean(v))} />
<Alert title="Success Tips" type="success" showIcon={showIcon()} />
<Alert title="Informational Notes" type="info" showIcon={showIcon()} />
<Alert title="Warning" type="warning" showIcon={showIcon()} />
<Alert title="Error" type="error" showIcon={showIcon()} />`,
        render: () => {
          const showIcon = signal(true);
          return (
            <View style={{ gap: 12 }}>
              <Flex align="center" gap="small">
                <Switch checked={showIcon()} onChange={(v) => showIcon.set(Boolean(v))} />
                <Text>{t("显示图标 (showIcon)", "Show icon")}</Text>
              </Flex>
              <Alert title={t("成功提示文案", "Success Tips")} type="success" showIcon={showIcon()} />
              <Alert title={t("信息提示文案", "Informational Notes")} type="info" showIcon={showIcon()} />
              <Alert title={t("警告提示文案", "Warning")} type="warning" showIcon={showIcon()} />
              <Alert title={t("错误提示文案", "Error")} type="error" showIcon={showIcon()} />
            </View>
          );
        },
      },
      {
        id: "alert-variant-desc",
        title: { zh: "变体、描述与操作区", en: "Variants, description & actions" },
        description: {
          zh: "通过 variant 切换 outlined / filled，配合 description 和 action 展示更多内容。",
          en: "Switch between outlined and filled variants with description and action controls.",
        },
        code: `const variant = signal<AlertVariant>("outlined");
<Segmented
  options={["outlined", "filled"]}
  value={variant()}
  onChange={(v) => variant.set(v as AlertVariant)}
/>
<Alert
  type="info"
  variant={variant()}
  showIcon
  title="Info Text"
  description="Detailed description and advice about copywriting."
  action={<Button size="small" type="primary">Detail</Button>}
/>`,
        render: () => {
          const variant = signal<AlertVariant>("outlined");
          const handled = signal(false);
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                options={[
                  { label: "outlined", value: "outlined" },
                  { label: "filled", value: "filled" },
                ]}
                value={variant()}
                onChange={(v) => variant.set(v as AlertVariant)}
              />
              <Alert
                type="info"
                variant={variant()}
                showIcon
                title={t("信息提示标题", "Info Text")}
                description={t(
                  "这里可以展示更详细的说明信息与操作建议。",
                  "Additional description and information about copywriting.",
                )}
                action={
                  <Button size="small" type="primary" onPress={() => handled.set(true)}>
                    {handled() ? t("已查看", "Viewed") : t("查看详情", "Detail")}
                  </Button>
                }
              />
              <Alert
                type="warning"
                variant={variant()}
                showIcon
                title={t("配额即将达到上限", "Quota nearly reached")}
                description={t("当前工作空间已使用 92% 存储空间。", "Workspace storage is at 92% capacity.")}
              />
            </View>
          );
        },
      },
      {
        id: "alert-closable",
        title: { zh: "可关闭的警告提示", en: "Closable" },
        description: {
          zh: "设置 closable 显示关闭按钮，关闭动画结束后触发 afterClose。",
          en: "Enable closable to dismiss the alert; afterClose fires when animation finishes.",
        },
        code: `const visible = signal(true);
const closedCount = signal(0);
<If when={visible()} else={<Button onPress={() => visible.set(true)}>Restore</Button>}>
  <Alert
    type="warning"
    closable
    showIcon
    title="Warning Text"
    afterClose={() => {
      visible.set(false);
      closedCount.update((n) => n + 1);
    }}
  />
</If>`,
        render: () => {
          const visible = signal(true);
          const closedCount = signal(0);
          return (
            <View style={{ gap: 12 }}>
              <If
                when={visible()}
                else={
                  <Space size="small">
                    <Text>{`${t("已触发 afterClose：", "afterClose count: ")}${closedCount()}`}</Text>
                    <Button size="small" onPress={() => visible.set(true)}>
                      {t("重新显示", "Restore")}
                    </Button>
                  </Space>
                }
              >
                <Alert
                  type="warning"
                  closable
                  showIcon
                  title={t("可关闭的警告提示", "Closable Warning Alert")}
                  description={t("点击右侧关闭按钮将播放收起动画。", "Click the close icon to dismiss with fade animation.")}
                  afterClose={() => {
                    visible.set(false);
                    closedCount.update((n) => n + 1);
                  }}
                />
              </If>
            </View>
          );
        },
      },
      {
        id: "alert-banner",
        title: { zh: "顶部公告", en: "Banner" },
        description: {
          zh: "开启 banner 模式后默认无边框、无圆角并自动显示图标，默认为 warning 类型。",
          en: "Banner mode removes border and radius, shows an icon automatically, and defaults to warning.",
        },
        code: `<Alert banner title="Warning text" />
<Alert banner type="info" title="System maintenance at 02:00 UTC" />`,
        render: () => {
          const type = signal<AlertType>("warning");
          return (
            <View style={{ gap: 12 }}>
              <RadioGroup
                optionType="button"
                size="small"
                value={type()}
                options={[
                  { label: "warning", value: "warning" },
                  { label: "info", value: "info" },
                  { label: "success", value: "success" },
                  { label: "error", value: "error" },
                ]}
                onChange={(v) => type.set(v as AlertType)}
              />
              <Alert
                banner
                type={type()}
                title={t("顶部通栏公告：系统将于今晚 02:00 进行例行维护。", "Banner notice: scheduled maintenance tonight at 02:00 UTC.")}
              />
            </View>
          );
        },
      },
    ],
    api: [
      { name: "type", description: { zh: "指定警告提示的样式", en: "Type of Alert styles" }, type: '"success" | "info" | "warning" | "error"', defaultValue: '"info"' },
      { name: "variant", description: { zh: "视觉变体", en: "Visual variant" }, type: '"outlined" | "filled"', defaultValue: '"outlined"' },
      { name: "title", description: { zh: "警告提示内容", en: "Content of Alert" }, type: "JSX.Element" },
      { name: "description", description: { zh: "警告提示的辅助性文字介绍", en: "Additional description content" }, type: "JSX.Element" },
      { name: "showIcon", description: { zh: "是否显示辅助图标", en: "Whether to show icon" }, type: "boolean", defaultValue: "false" },
      { name: "closable", description: { zh: "默认不显示关闭按钮，可传配置对象", en: "Whether Alert can be closed" }, type: "boolean | AlertClosableType", defaultValue: "false" },
      { name: "action", description: { zh: "自定义操作项", en: "Customized action area" }, type: "JSX.Element" },
      { name: "banner", description: { zh: "是否用作顶部公告", en: "Whether to show as top banner" }, type: "boolean", defaultValue: "false" },
      { name: "onClose", description: { zh: "关闭时触发的回调", en: "Callback when Alert is closed" }, type: "() => void" },
      { name: "afterClose", description: { zh: "关闭动画结束后触发的回调", en: "Called when close animation ends" }, type: "() => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根元素", en: "Root container element" } },
      { name: "icon", description: { zh: "图标容器", en: "Icon wrapper element" } },
      { name: "section", description: { zh: "标题与描述区域", en: "Section wrapping title and description" } },
      { name: "title", description: { zh: "标题文本", en: "Title text element" } },
      { name: "description", description: { zh: "描述文本", en: "Description text element" } },
      { name: "actions", description: { zh: "操作区容器", en: "Action area container" } },
      { name: "close", description: { zh: "关闭按钮", en: "Close button element" } },
    ],
    tokens: [
      { name: "colorSuccessBg", description: { zh: "成功态背景色", en: "Success background color" }, type: "string", defaultValue: "#f6ffed" },
      { name: "colorInfoBg", description: { zh: "信息态背景色", en: "Info background color" }, type: "string", defaultValue: "#e6f4ff" },
      { name: "colorWarningBg", description: { zh: "警告态背景色", en: "Warning background color" }, type: "string", defaultValue: "#fffbe6" },
      { name: "colorErrorBg", description: { zh: "错误态背景色", en: "Error background color" }, type: "string", defaultValue: "#fff2f0" },
      { name: "borderRadiusLG", description: { zh: "卡片圆角", en: "Alert border radius" }, type: "number", defaultValue: "8" },
      { name: "paddingXS", description: { zh: "紧凑垂直内边距", en: "Compact vertical padding" }, type: "number", defaultValue: "8" },
    ],
  },

  // 2. Drawer
  {
    name: "drawer",
    title: "Drawer",
    subtitle: "抽屉",
    category: "feedback",
    description: {
      zh: "屏幕边缘滑出的浮层面板。",
      en: "A panel which slides in from the edge of the screen.",
    },
    whenToUse: {
      zh: [
        "抽屉从父窗体边缘滑入，覆盖住部分父窗体内容，用户在抽屉内操作时不必离开当前任务。",
        "适合需要较多信息编辑或查看详情，但不希望整页跳转的场景。",
      ],
      en: [
        "When a task requires additional context or form editing without leaving the current page.",
        "When you want a focused side/top/bottom overlay panel that preserves page flow.",
      ],
    },
    demos: [
      {
        id: "drawer-basic",
        title: { zh: "基础抽屉与加载态", en: "Basic & loading state" },
        description: {
          zh: "点击打开右侧抽屉，包含 extra 操作、footer 页脚以及 loading 骨架屏切换。",
          en: "Open a right-hand drawer with extra actions, footer, and loading skeleton toggle.",
        },
        code: `const open = signal(false);
const loading = signal(false);
<Button type="primary" onPress={() => open.set(true)}>Open Drawer</Button>
<Drawer
  title="Basic Drawer"
  open={open()}
  loading={loading()}
  onClose={() => open.set(false)}
  extra={<Button size="small" onPress={() => open.set(false)}>Done</Button>}
  footer={<Button type="primary" onPress={() => open.set(false)}>OK</Button>}
>
  <Text>Some contents...</Text>
</Drawer>`,
        render: () => {
          const open = signal(false);
          const loading = signal(false);
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size="small">
                <Button type="primary" onPress={() => open.set(true)}>
                  {t("打开抽屉", "Open Drawer")}
                </Button>
                <Flex align="center" gap="small">
                  <Switch checked={loading()} onChange={(v) => loading.set(Boolean(v))} />
                  <Text>{t("加载态", "Loading")}</Text>
                </Flex>
              </Space>
              <Drawer
                title={t("基础抽屉", "Basic Drawer")}
                open={open()}
                loading={loading()}
                onClose={() => open.set(false)}
                extra={
                  <Space size="small">
                    <Button size="small" onPress={() => loading.update((v) => !v)}>
                      {loading() ? t("显示内容", "Show content") : t("骨架态", "Skeleton")}
                    </Button>
                    <Button size="small" type="primary" onPress={() => open.set(false)}>
                      {t("完成", "Done")}
                    </Button>
                  </Space>
                }
                footer={
                  <Flex justify="flex-end" gap="small">
                    <Button onPress={() => open.set(false)}>{t("取消", "Cancel")}</Button>
                    <Button type="primary" onPress={() => open.set(false)}>{t("确定", "OK")}</Button>
                  </Flex>
                }
              >
                <View style={{ gap: 10 }}>
                  <Text>{t("这里是抽屉主体内容，支持滚动与异步加载骨架屏。", "Drawer body content with scroll support and loading skeleton.")}</Text>
                  <Text>{t("点击遮罩层、关闭按钮或按下 ESC 均可关闭。", "Click the mask, close button, or press ESC to dismiss.")}</Text>
                </View>
              </Drawer>
            </View>
          );
        },
      },
      {
        id: "drawer-placement",
        title: { zh: "四个弹出方向", en: "Custom placement" },
        description: {
          zh: "支持 top、right、bottom、left 四个方向滑出。",
          en: "Slide out from top, right, bottom, or left edge.",
        },
        code: `const placement = signal<DrawerPlacement>("right");
const open = signal(false);
<RadioGroup
  optionType="button"
  value={placement()}
  options={["top", "right", "bottom", "left"]}
  onChange={(v) => placement.set(v as DrawerPlacement)}
/>
<Drawer placement={placement()} open={open()} onClose={() => open.set(false)} title="Drawer" />`,
        render: () => {
          const placement = signal<DrawerPlacement>("right");
          const open = signal(false);
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size="small">
                <RadioGroup
                  optionType="button"
                  value={placement()}
                  options={[
                    { label: "top", value: "top" },
                    { label: "right", value: "right" },
                    { label: "bottom", value: "bottom" },
                    { label: "left", value: "left" },
                  ]}
                  onChange={(v) => placement.set(v as DrawerPlacement)}
                />
                <Button type="primary" onPress={() => open.set(true)}>
                  {t("打开", "Open")}
                </Button>
              </Space>
              <Drawer
                title={`${t("弹出方向：", "Placement: ")}${placement()}`}
                placement={placement()}
                open={open()}
                size={placement() === "left" || placement() === "right" ? 360 : 260}
                onClose={() => open.set(false)}
              >
                <Text>{t("可通过 RadioGroup 切换四个弹出方向。", "Switch placement across all four screen edges.")}</Text>
              </Drawer>
            </View>
          );
        },
      },
      {
        id: "drawer-resizable",
        title: { zh: "可拖拽调整尺寸", en: "Resizable" },
        description: {
          zh: "启用 resizable 后拖拽边缘手柄即可实时调整抽屉宽度或高度。",
          en: "Enable resizable to drag the drawer edge and resize dynamically.",
        },
        code: `const width = signal(400);
<Drawer
  title="Resizable Drawer"
  open={open()}
  size={width()}
  resizable={{ onResize: (sz) => width.set(sz) }}
  onClose={() => open.set(false)}
/>`,
        render: () => {
          const open = signal(false);
          const width = signal(400);
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size="small">
                <Button type="primary" onPress={() => open.set(true)}>
                  {t("打开可拖拽抽屉", "Open Resizable Drawer")}
                </Button>
                <Tag color="processing">{`${width()}px`}</Tag>
              </Space>
              <Drawer
                title={t("可拖拽抽屉", "Resizable Drawer")}
                open={open()}
                size={width()}
                resizable={{ onResize: (sz) => width.set(sz) }}
                onClose={() => open.set(false)}
              >
                <View style={{ gap: 10 }}>
                  <Text>{t("拖拽抽屉左侧边缘手柄以实时调整宽度。", "Drag the left edge handle to resize this drawer.")}</Text>
                  <Tag color="blue">{`${t("当前宽度：", "Current width: ")}${width()}px`}</Tag>
                </View>
              </Drawer>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "open", description: { zh: "抽屉是否可见", en: "Whether the Drawer dialog is visible" }, type: "boolean", defaultValue: "false" },
      { name: "placement", description: { zh: "抽屉的方向", en: "The placement of the Drawer" }, type: '"top" | "right" | "bottom" | "left"', defaultValue: '"right"' },
      { name: "title", description: { zh: "标题", en: "The title for Drawer" }, type: "JSX.Element" },
      { name: "extra", description: { zh: "抽屉右上角的操作区域", en: "Extra operations in the top right" }, type: "JSX.Element" },
      { name: "footer", description: { zh: "抽屉的页脚", en: "The footer for Drawer" }, type: "JSX.Element" },
      { name: "size", description: { zh: "预设或自定义宽高尺寸", en: "Preset or custom drawer size" }, type: '"default" | "large" | number | string', defaultValue: '"default"' },
      { name: "loading", description: { zh: "是否显示骨架屏加载状态", en: "Whether to show loading skeleton" }, type: "boolean", defaultValue: "false" },
      { name: "resizable", description: { zh: "是否可拖拽调整大小", en: "Allow dragging edge to resize" }, type: "boolean | DrawerResizableConfig", defaultValue: "false" },
      { name: "mask", description: { zh: "遮罩层配置", en: "Mask configuration" }, type: "boolean | { enabled?: boolean; closable?: boolean; blur?: boolean }", defaultValue: "true" },
      { name: "onClose", description: { zh: "点击遮罩或关闭按钮的回调", en: "Callback when closing the Drawer" }, type: "() => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper element" } },
      { name: "mask", description: { zh: "遮罩层", en: "Backdrop mask element" } },
      { name: "wrapper", description: { zh: "滑出面板定位容器", en: "Content wrapper positioning panel" } },
      { name: "section", description: { zh: "抽屉主体面板", en: "Drawer panel container" } },
      { name: "header", description: { zh: "头部区域", en: "Header container" } },
      { name: "title", description: { zh: "标题文本", en: "Title element" } },
      { name: "extra", description: { zh: "右上角操作区", en: "Extra action area" } },
      { name: "body", description: { zh: "滚动内容区", en: "Scrollable body container" } },
      { name: "footer", description: { zh: "底部页脚区", en: "Footer container" } },
      { name: "dragger", description: { zh: "拖拽缩放手柄", en: "Resize drag handle" } },
      { name: "close", description: { zh: "关闭按钮", en: "Close button" } },
    ],
    tokens: [
      { name: "colorBgElevated", description: { zh: "浮层面板背景色", en: "Elevated panel background" }, type: "string", defaultValue: "#ffffff" },
      { name: "colorBgMask", description: { zh: "遮罩背景色", en: "Mask overlay color" }, type: "string", defaultValue: "rgba(0,0,0,0.45)" },
      { name: "colorSplit", description: { zh: "头部与页脚分割线色", en: "Header/footer divider color" }, type: "string", defaultValue: "rgba(5,5,5,0.06)" },
      { name: "paddingLG", description: { zh: "内容区内边距", en: "Drawer body padding" }, type: "number", defaultValue: "24" },
      { name: "padding", description: { zh: "头部垂直内边距", en: "Header padding" }, type: "number", defaultValue: "16" },
    ],
  },

  // 3. Message
  {
    name: "message",
    title: "Message",
    subtitle: "全局提示",
    category: "feedback",
    description: {
      zh: "全局展示操作反馈信息。",
      en: "Display global messages as feedback in response to user operations.",
    },
    whenToUse: {
      zh: [
        "可提供成功、警告和错误等反馈信息。",
        "顶部居中显示并自动消失，是一种不打断用户操作的轻量级提示方式。",
      ],
      en: [
        "To provide feedback such as success, warning, or error.",
        "When you need a lightweight top-center notification that auto-dismisses.",
      ],
    },
    demos: [
      {
        id: "message-types",
        title: { zh: "五种提示类型", en: "Message types" },
        description: {
          zh: "使用 useMessage() 获取上下文安全的实例，支持 success / error / warning / info / loading。",
          en: "Use useMessage() for context-aware toast feedback across all 5 types.",
        },
        code: `const [msgApi, contextHolder] = useMessage();
<>
  {contextHolder()}
  <Button onPress={() => msgApi.success("Saved!")}>Success</Button>
  <Button onPress={() => msgApi.error("Failed!")}>Error</Button>
  <Button onPress={() => msgApi.warning("Warning!")}>Warning</Button>
  <Button onPress={() => msgApi.info("Info")}>Info</Button>
  <Button onPress={() => msgApi.loading("Loading...")}>Loading</Button>
</>`,
        render: () => {
          const [msgApi, contextHolder] = useMessage();
          return (
            <View>
              {contextHolder()}
              <Space wrap size="small">
                <Button onPress={() => msgApi.success(t("操作成功", "This is a success message"))}>
                  {t("成功", "Success")}
                </Button>
                <Button onPress={() => msgApi.error(t("操作失败", "This is an error message"))}>
                  {t("错误", "Error")}
                </Button>
                <Button onPress={() => msgApi.warning(t("请注意风险", "This is a warning message"))}>
                  {t("警告", "Warning")}
                </Button>
                <Button onPress={() => msgApi.info(t("这是一条普通提示", "This is an info message"))}>
                  {t("信息", "Info")}
                </Button>
                <Button onPress={() => msgApi.loading(t("正在加载中...", "Action in progress..."))}>
                  {t("加载中", "Loading")}
                </Button>
              </Space>
            </View>
          );
        },
      },
      {
        id: "message-update",
        title: { zh: "更新内容与Promise链式", en: "Update by key & duration" },
        description: {
          zh: "通过唯一 key 原地更新提示状态（loading -> success），支持手动 destroy。",
          en: "Update an active message in place using a shared key and custom duration.",
        },
        code: `const [msgApi, contextHolder] = useMessage();
const run = () => {
  const key = "save-key";
  msgApi.open({ key, type: "loading", content: "Saving...", duration: 0 });
  setTimeout(() => {
    msgApi.open({ key, type: "success", content: "Saved!", duration: 2 });
  }, 1200);
};`,
        render: () => {
          const [msgApi, contextHolder] = useMessage();
          const running = signal(false);
          const trigger = () => {
            if (running()) return;
            running.set(true);
            const key = "nui-demo-update";
            msgApi.open({ key, type: "loading", content: t("正在提交...", "Submitting..."), duration: 0 });
            setTimeout(() => {
              msgApi.open({ key, type: "success", content: t("提交成功！", "Submitted successfully!"), duration: 2 });
              running.set(false);
            }, 1200);
          };
          return (
            <View>
              {contextHolder()}
              <Space wrap size="small">
                <Button type="primary" loading={running()} onPress={trigger}>
                  {t("更新消息内容", "Update message by key")}
                </Button>
                <Button onPress={() => msgApi.destroy()}>
                  {t("清除全部", "Destroy all")}
                </Button>
              </Space>
            </View>
          );
        },
      },
      {
        id: "message-custom-icon",
        title: { zh: "自定义图标与点击回调", en: "Custom icon & onClick" },
        description: {
          zh: "通过 icon 替换状态图标，并通过 onClick / onClose 响应用户点击与关闭事件。",
          en: "Override the leading status icon and handle onClick / onClose events.",
        },
        code: `const [msgApi, contextHolder] = useMessage();
msgApi.open({
  type: "info",
  icon: <Icon name="smile" size={16} color="#722ed1" />,
  content: "Click me to view details",
  duration: 4,
  onClick: () => msgApi.success("Clicked!"),
});`,
        render: () => {
          const [msgApi, contextHolder] = useMessage();
          const lastEvent = signal("");
          return (
            <View style={{ gap: 10 }}>
              {contextHolder()}
              <Space wrap size="small">
                <Button
                  type="primary"
                  onPress={() =>
                    msgApi.open({
                      type: "info",
                      icon: <Icon name="smile" size={16} color="#722ed1" />,
                      content: t("点击此提示查看详情", "Click this toast for details"),
                      duration: 4,
                      onClick: () => lastEvent.set(t("已点击自定义提示", "Clicked custom toast")),
                      onClose: () => lastEvent.set(t("自定义提示已关闭", "Custom toast closed")),
                    })
                  }
                >
                  {t("自定义图标提示", "Custom icon toast")}
                </Button>
                <Button
                  onPress={() =>
                    msgApi.open({
                      type: "warning",
                      icon: <Icon name="bell" size={16} color="#fa541c" />,
                      content: t("有 3 条待审工单", "3 pending tickets to review"),
                      duration: 3,
                    })
                  }
                >
                  {t("提醒图标提示", "Alert icon toast")}
                </Button>
              </Space>
              <If when={lastEvent().length > 0}>
                <Text style={{ fontSize: 12 }}>{`${t("最近事件：", "Last event: ")}${lastEvent()}`}</Text>
              </If>
            </View>
          );
        },
      },
      {
        id: "message-duration-pause",
        title: { zh: "自定义时长与悬停暂停", en: "Duration & pauseOnHover" },
        description: {
          zh: "配置不同的自动关闭秒数，duration 为 0 时需手动调用返回的关闭函数；pauseOnHover 控制悬停暂停。",
          en: "Customize auto-dismiss seconds, use duration: 0 for sticky messages, and toggle pauseOnHover.",
        },
        code: `const [msgApi, contextHolder] = useMessage();
let closeFn: (() => void) | null = null;
closeFn = msgApi.open({
  type: "info",
  content: "Persistent notice",
  duration: 0,
  pauseOnHover: true,
});
// Call closeFn() to dismiss`,
        render: () => {
          const [msgApi, contextHolder] = useMessage();
          const { token } = useToken();
          const pause = signal(true);
          const stickyClose = signal<(() => void) | null>(null);
          const openSticky = () => {
            stickyClose()?.();
            const hide = msgApi.open({
              key: "nui-msg-sticky",
              type: "info",
              content: t("duration: 0 常驻提示（点击按钮关闭）", "Sticky message (duration: 0)"),
              duration: 0,
              pauseOnHover: pause(),
              onClose: () => stickyClose.set(null),
            });
            stickyClose.set(() => hide);
          };
          return (
            <View style={{ gap: 10 }}>
              {contextHolder()}
              <Space wrap size="small" align="center">
                <Switch size="small" checked={pause()} onChange={(v) => pause.set(Boolean(v))} />
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>pauseOnHover</Text>
                <Button
                  size="small"
                  onPress={() =>
                    msgApi.success({
                      content: t("展示 6 秒（悬停可暂停）", "Shows for 6s (pause on hover)"),
                      duration: 6,
                      pauseOnHover: pause(),
                    })
                  }
                >
                  {t("6 秒提示", "6s toast")}
                </Button>
                <Button size="small" type="primary" onPress={openSticky}>
                  {t("常驻提示", "Sticky (0s)")}
                </Button>
                <Button size="small" disabled={!stickyClose()} onPress={() => { stickyClose()?.(); stickyClose.set(null); }}>
                  {t("关闭常驻", "Close sticky")}
                </Button>
              </Space>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "content", description: { zh: "提示内容", en: "Content of the message" }, type: "JSX.Element" },
      { name: "duration", description: { zh: "自动关闭延迟（秒），0 表示不自动关闭", en: "Delay in seconds before closing (0 disables)" }, type: "number", defaultValue: "3" },
      { name: "type", description: { zh: "提示类型", en: "Notice type" }, type: '"info" | "success" | "error" | "warning" | "loading"' },
      { name: "key", description: { zh: "当前提示的唯一标志，用于原地更新", en: "Unique key for updating or closing" }, type: "string | number" },
      { name: "icon", description: { zh: "自定义图标", en: "Custom icon" }, type: "JSX.Element" },
      { name: "pauseOnHover", description: { zh: "悬停时暂停自动关闭计时", en: "Pause auto-close countdown on hover" }, type: "boolean", defaultValue: "true" },
      { name: "onClose", description: { zh: "关闭时触发的回调函数", en: "Callback triggered on close" }, type: "() => void" },
    ],
    semantic: [
      { name: "list", description: { zh: "消息列表外层容器", en: "Outer toast list container" } },
      { name: "root", description: { zh: "单条消息根容器", en: "Toast notice root" } },
      { name: "wrapper", description: { zh: "消息卡片包裹层", en: "Toast card wrapper" } },
      { name: "icon", description: { zh: "左侧状态图标", en: "Status icon container" } },
      { name: "title", description: { zh: "消息文本容器", en: "Message content text" } },
    ],
    tokens: [
      { name: "colorBgElevated", description: { zh: "浮层背景色", en: "Toast background color" }, type: "string", defaultValue: "#ffffff" },
      { name: "colorSuccess", description: { zh: "成功图标色", en: "Success icon color" }, type: "string", defaultValue: "#52c41a" },
      { name: "colorError", description: { zh: "错误图标色", en: "Error icon color" }, type: "string", defaultValue: "#ff4d4f" },
      { name: "colorWarning", description: { zh: "警告图标色", en: "Warning icon color" }, type: "string", defaultValue: "#faad14" },
      { name: "borderRadiusLG", description: { zh: "提示卡片圆角", en: "Notice border radius" }, type: "number", defaultValue: "8" },
    ],
  },

  // 4. Modal
  {
    name: "modal",
    title: "Modal",
    subtitle: "对话框",
    category: "feedback",
    description: {
      zh: "模态对话框。",
      en: "Display a modal dialog box, providing a title, content area, and action buttons.",
    },
    whenToUse: {
      zh: [
        "需要用户处理事务，又不希望跳转页面以致打断工作流程时。",
        "使用 Modal.confirm 或 useModal() 快速弹出确认对话框。",
      ],
      en: [
        "When requiring users to interact with the application without switching pages.",
        "When a quick confirmation dialog is needed via Modal.confirm or useModal().",
      ],
    },
    demos: [
      {
        id: "modal-basic",
        title: { zh: "基础对话框与异步确认", en: "Basic & async confirmLoading" },
        description: {
          zh: "支持 confirmLoading 异步关闭，并可切换 loading 骨架屏状态。",
          en: "Supports async confirmLoading and built-in loading skeleton state.",
        },
        code: `const open = signal(false);
const confirmLoading = signal(false);
const handleOk = () => {
  confirmLoading.set(true);
  setTimeout(() => {
    confirmLoading.set(false);
    open.set(false);
  }, 1200);
};
<Modal title="Basic Modal" open={open()} confirmLoading={confirmLoading()} onOk={handleOk} onCancel={() => open.set(false)}>
  <Text>Some contents...</Text>
</Modal>`,
        render: () => {
          const open = signal(false);
          const confirmLoading = signal(false);
          const skeleton = signal(false);
          const handleOk = () => {
            confirmLoading.set(true);
            setTimeout(() => {
              confirmLoading.set(false);
              open.set(false);
            }, 1200);
          };
          return (
            <View>
              <Space wrap size="small">
                <Button type="primary" onPress={() => { skeleton.set(false); open.set(true); }}>
                  {t("打开对话框", "Open Modal")}
                </Button>
                <Button onPress={() => { skeleton.set(true); open.set(true); }}>
                  {t("打开加载态", "Open Loading Modal")}
                </Button>
              </Space>
              <Modal
                title={t("基础对话框", "Basic Modal")}
                open={open()}
                loading={skeleton()}
                confirmLoading={confirmLoading()}
                onOk={handleOk}
                onCancel={() => { if (!confirmLoading()) open.set(false); }}
              >
                <View style={{ gap: 8 }}>
                  <Text>{t("点击确定将模拟 1.2 秒异步提交。", "Clicking OK simulates a 1.2s async submission.")}</Text>
                  <Text>{t("支持键盘 ESC 与遮罩点击关闭。", "Supports ESC key and mask click dismissal.")}</Text>
                </View>
              </Modal>
            </View>
          );
        },
      },
      {
        id: "modal-centered",
        title: { zh: "垂直居中与自定义页脚", en: "Centered & custom footer" },
        description: {
          zh: "设置 centered 让对话框垂直居中，通过 footer 渲染函数复用内置按钮。",
          en: "Center the dialog vertically and customize footer actions using extra.OkBtn and CancelBtn.",
        },
        code: `<Modal
  title="Centered Modal"
  centered
  width={460}
  open={open()}
  onOk={() => open.set(false)}
  onCancel={() => open.set(false)}
  footer={({ extra }) => (
    <>
      <Button onPress={() => open.set(false)}>Later</Button>
      <extra.CancelBtn />
      <extra.OkBtn />
    </>
  )}
/>`,
        render: () => {
          const open = signal(false);
          return (
            <View style={{ alignItems: "flex-start" }}>
              <Button onPress={() => open.set(true)}>
                {t("垂直居中对话框", "Vertically Centered Modal")}
              </Button>
              <Modal
                title={t("垂直居中对话框", "Vertically Centered Modal")}
                centered
                width={460}
                open={open()}
                onOk={() => open.set(false)}
                onCancel={() => open.set(false)}
                footer={({ extra }) => (
                  <>
                    <Button type="text" onPress={() => open.set(false)}>
                      {t("稍后再说", "Remind Later")}
                    </Button>
                    <extra.CancelBtn />
                    <extra.OkBtn />
                  </>
                )}
              >
                <Text>
                  {t(
                    "对话框在视口中垂直居中展示，并自定义了 footer 中的附加操作按钮。",
                    "Vertically centered dialog with a custom extra action injected into footer.",
                  )}
                </Text>
              </Modal>
            </View>
          );
        },
      },
      {
        id: "modal-confirm",
        title: { zh: "命令式确认框 (useModal)", en: "Confirm dialogs (useModal)" },
        description: {
          zh: "通过 useModal() 调用 confirm、info、success、warning、error，onOk 返回 Promise 自动显示加载。",
          en: "Invoke confirm, info, success, warning, and error dialogs imperatively with async Promise support.",
        },
        code: `const [modalApi, contextHolder] = useModal();
<>
  {contextHolder()}
  <Button onPress={() => modalApi.confirm({
    title: "Delete this item?",
    content: "This action cannot be undone.",
    okType: "danger",
    onOk: () => new Promise((r) => setTimeout(r, 1000)),
  })}>Confirm</Button>
</>`,
        render: () => {
          const [modalApi, contextHolder] = useModal();
          return (
            <View>
              {contextHolder()}
              <Space wrap size="small">
                <Button
                  type="primary"
                  onPress={() =>
                    modalApi.confirm({
                      title: t("确定删除这条记录？", "Delete this record?"),
                      content: t("删除后无法恢复，确定继续吗？", "This action cannot be undone."),
                      okType: "danger",
                      onOk: () => new Promise<void>((resolve) => setTimeout(resolve, 900)),
                    })
                  }
                >
                  Confirm
                </Button>
                <Button
                  onPress={() =>
                    modalApi.info({
                      title: t("提示信息", "Info"),
                      content: t("系统已完成数据同步。", "Data synchronization finished."),
                    })
                  }
                >
                  Info
                </Button>
                <Button
                  onPress={() =>
                    modalApi.success({
                      title: t("操作成功", "Success"),
                      content: t("新配置已生效。", "Configuration is now live."),
                    })
                  }
                >
                  Success
                </Button>
                <Button
                  onPress={() =>
                    modalApi.warning({
                      title: t("注意风险", "Warning"),
                      content: t("请先备份当前环境变量。", "Please back up environment variables first."),
                    })
                  }
                >
                  Warning
                </Button>
                <Button
                  danger
                  onPress={() =>
                    modalApi.error({
                      title: t("执行失败", "Error"),
                      content: t("连接远端服务超时，请稍后重试。", "Upstream service timed out."),
                    })
                  }
                >
                  Error
                </Button>
              </Space>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "open", description: { zh: "对话框是否可见", en: "Whether the modal dialog is visible" }, type: "boolean", defaultValue: "false" },
      { name: "title", description: { zh: "标题", en: "The modal dialog's title" }, type: "JSX.Element" },
      { name: "centered", description: { zh: "垂直居中展示 Modal", en: "Centered Modal" }, type: "boolean", defaultValue: "false" },
      { name: "width", description: { zh: "宽度（支持响应式对象）", en: "Width of the modal dialog" }, type: "string | number | Record<string, string | number>", defaultValue: "520" },
      { name: "confirmLoading", description: { zh: "确定按钮 loading", en: "Loading state for OK button" }, type: "boolean", defaultValue: "false" },
      { name: "footer", description: { zh: "底部内容或渲染函数，传 null 隐藏", en: "Footer content or render function" }, type: "JSX.Element | false | null | ((params) => JSX.Element)" },
      { name: "mask", description: { zh: "遮罩配置", en: "Mask configuration" }, type: "boolean | { enabled?: boolean; closable?: boolean; blur?: boolean }", defaultValue: "true" },
      { name: "loading", description: { zh: "显示骨架屏加载态", en: "Show skeleton loading state" }, type: "boolean", defaultValue: "false" },
      { name: "onOk", description: { zh: "点击确定回调", en: "Callback when OK is clicked" }, type: "() => void" },
      { name: "onCancel", description: { zh: "点击取消或遮罩回调", en: "Callback when Cancel or mask is clicked" }, type: "() => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "mask", description: { zh: "遮罩层", en: "Backdrop mask" } },
      { name: "wrapper", description: { zh: "居中定位层", en: "Dialog positioning wrapper" } },
      { name: "container", description: { zh: "对话框卡片主体", en: "Dialog panel container" } },
      { name: "header", description: { zh: "头部区域", en: "Header container" } },
      { name: "title", description: { zh: "标题文本", en: "Title element" } },
      { name: "body", description: { zh: "内容区域", en: "Body container" } },
      { name: "footer", description: { zh: "底部按钮区", en: "Footer actions container" } },
      { name: "close", description: { zh: "关闭按钮", en: "Close icon button" } },
    ],
    tokens: [
      { name: "colorBgElevated", description: { zh: "弹窗背景色", en: "Dialog background color" }, type: "string", defaultValue: "#ffffff" },
      { name: "colorBgMask", description: { zh: "遮罩背景色", en: "Mask color" }, type: "string", defaultValue: "rgba(0,0,0,0.45)" },
      { name: "borderRadiusLG", description: { zh: "弹窗圆角", en: "Dialog border radius" }, type: "number", defaultValue: "8" },
      { name: "zIndexPopupBase", description: { zh: "浮层基础层级", en: "Base popup z-index" }, type: "number", defaultValue: "1000" },
    ],
  },

  // 5. Notification
  {
    name: "notification",
    title: "Notification",
    subtitle: "通知提醒框",
    category: "feedback",
    description: {
      zh: "全局展示通知提醒信息。",
      en: "Display a notification message globally at any corner or edge of the viewport.",
    },
    whenToUse: {
      zh: [
        "在系统四个角或上下居中显示通知提醒信息，常用于系统级状态推送。",
        "通知内容较丰富，可包含标题、描述、进度条及操作按钮。",
      ],
      en: [
        "For system-level notifications with title, description, progress bar, and optional actions.",
        "When users should see non-blocking alerts anchored to a screen corner or edge.",
      ],
    },
    demos: [
      {
        id: "notification-placement",
        title: { zh: "六个弹出位置", en: "Six placements" },
        description: {
          zh: "支持 top、topLeft、topRight、bottom、bottomLeft、bottomRight 六个弹出位置。",
          en: "Notifications can appear at top, topLeft, topRight, bottom, bottomLeft, or bottomRight.",
        },
        code: `const [api, contextHolder] = useNotification();
const placements: NotificationPlacement[] = ["top", "topLeft", "topRight", "bottom", "bottomLeft", "bottomRight"];
placements.map((p) => (
  <Button onPress={() => api.info({ title: \`Notification \${p}\`, description: "Hello", placement: p })}>
    {p}
  </Button>
));`,
        render: () => {
          const [api, contextHolder] = useNotification();
          const placements: NotificationPlacement[] = [
            "top",
            "topLeft",
            "topRight",
            "bottom",
            "bottomLeft",
            "bottomRight",
          ];
          return (
            <View>
              {contextHolder()}
              <Space wrap size="small">
                <Each of={placements} key={(p) => p}>
                  {(p) => (
                    <Button
                      onPress={() =>
                        api.info({
                          title: `${t("通知位置：", "Placement: ")}${p()}`,
                          description: t("这是从指定位置弹出的通知提醒框。", "Notification anchored at the selected placement."),
                          placement: p(),
                        })
                      }
                    >
                      {p()}
                    </Button>
                  )}
                </Each>
              </Space>
            </View>
          );
        },
      },
      {
        id: "notification-progress",
        title: { zh: "状态类型与倒计时进度条", en: "Types, progress bar & actions" },
        description: {
          zh: "开启 showProgress 展示自动关闭进度条，悬停可暂停倒计时，支持自定义 actions。",
          en: "Enable showProgress for an animated countdown bar with hover-to-pause and custom actions.",
        },
        code: `const [api, contextHolder] = useNotification();
api.success({
  title: "Deploy Complete",
  description: "Production v2.4 is now live.",
  showProgress: true,
  pauseOnHover: true,
  duration: 4.5,
  actions: <Button size="small" type="primary" onPress={() => api.destroy()}>Dismiss</Button>,
});`,
        render: () => {
          const [api, contextHolder] = useNotification();
          const trigger = (type: "success" | "info" | "warning" | "error") => {
            const key = `notif-${type}-${Date.now()}`;
            api[type]({
              key,
              title: `${type.toUpperCase()} ${t("通知", "Notification")}`,
              description: t("悬停在卡片上可暂停底部进度条倒计时。", "Hover over the card to pause the countdown bar."),
              showProgress: true,
              pauseOnHover: true,
              duration: 4.5,
              actions: (
                <Button size="small" type="primary" onPress={() => api.destroy(key)}>
                  {t("知道了", "Dismiss")}
                </Button>
              ),
            });
          };
          return (
            <View>
              {contextHolder()}
              <Space wrap size="small">
                <Button type="primary" onPress={() => trigger("success")}>Success</Button>
                <Button onPress={() => trigger("info")}>Info</Button>
                <Button onPress={() => trigger("warning")}>Warning</Button>
                <Button danger onPress={() => trigger("error")}>Error</Button>
                <Button type="text" onPress={() => api.destroy()}>
                  {t("清空", "Clear all")}
                </Button>
              </Space>
            </View>
          );
        },
      },
      {
        id: "notification-custom-icon-persistent",
        title: { zh: "自定义图标与常驻通知", en: "Custom icon & persistent" },
        description: {
          zh: "设置 duration={false} 创建不会自动关闭的常驻通知，并通过 icon 与 closable 定制外观。",
          en: "Set duration: false for persistent notifications and customize icon or closable.",
        },
        code: `const [api, contextHolder] = useNotification();
api.open({
  title: "New Release",
  description: "NUI 1.x is ready to install.",
  icon: <Icon name="rocket" size={20} color="#722ed1" />,
  duration: false,
  actions: <Button size="small" type="primary" onPress={() => api.destroy()}>OK</Button>,
});`,
        render: () => {
          const [api, contextHolder] = useNotification();
          return (
            <View>
              {contextHolder()}
              <Space wrap size="small">
                <Button
                  type="primary"
                  onPress={() => {
                    const key = `notif-custom-${Date.now()}`;
                    api.open({
                      key,
                      title: t("版本更新提醒", "New Release Ready"),
                      description: t("该通知设为 duration: false，需手动点击按钮关闭。", "This notice persists until manually dismissed."),
                      icon: <Icon name="bulb" size={20} color="#722ed1" />,
                      duration: false,
                      actions: (
                        <Button size="small" type="primary" onPress={() => api.destroy(key)}>
                          {t("立即关闭", "Dismiss")}
                        </Button>
                      ),
                    });
                  }}
                >
                  {t("自定义图标常驻", "Custom persistent")}
                </Button>
                <Button
                  onPress={() => {
                    const key = `notif-noclose-${Date.now()}`;
                    api.info({
                      key,
                      title: t("强制确认通知", "Action Required"),
                      description: t("已隐藏右上角关闭按钮，请点击下方操作完成确认。", "Close icon is hidden; use the action button below."),
                      closable: false,
                      duration: 0,
                      actions: (
                        <Button size="small" type="primary" onPress={() => api.destroy(key)}>
                          {t("确认已知晓", "Acknowledge")}
                        </Button>
                      ),
                    });
                  }}
                >
                  {t("隐藏关闭按钮", "closable={false}")}
                </Button>
              </Space>
            </View>
          );
        },
      },
      {
        id: "notification-update-key",
        title: { zh: "通过 key 原地更新内容", en: "Update content by key" },
        description: {
          zh: "使用相同的 key 调用 api.open / api.success，可原地更新已弹出通知的标题、状态与操作区。",
          en: "Reuse the same key to update title, type, description, and actions in place.",
        },
        code: `const [api, contextHolder] = useNotification();
const key = "updatable-job";
api.info({ key, title: "Syncing...", description: "Uploading 0%", duration: false });
setTimeout(() => {
  api.success({ key, title: "Sync Complete", description: "Uploaded 100%", duration: 3 });
}, 1200);`,
        render: () => {
          const [api, contextHolder] = useNotification();
          const syncing = signal(false);
          const runSync = () => {
            if (syncing()) return;
            syncing.set(true);
            const key = "nui-notif-updatable";
            api.info({
              key,
              title: t("正在同步数据...", "Syncing data..."),
              description: t("步骤 1 / 2：正在上传变更记录。", "Step 1 / 2: Uploading changes."),
              duration: false,
            });
            setTimeout(() => {
              api.success({
                key,
                title: t("同步完成", "Sync complete"),
                description: t("步骤 2 / 2：所有变更已安全保存。", "Step 2 / 2: All changes saved safely."),
                duration: 3,
                showProgress: true,
              });
              syncing.set(false);
            }, 1200);
          };
          return (
            <View>
              {contextHolder()}
              <Space wrap size="small">
                <Button type="primary" loading={syncing()} onPress={runSync}>
                  {t("触发原地更新", "Update notification")}
                </Button>
                <Button onPress={() => api.destroy("nui-notif-updatable")}>
                  {t("关闭此通知", "Close notice")}
                </Button>
              </Space>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "title", description: { zh: "通知提醒标题", en: "Title of notification" }, type: "JSX.Element" },
      { name: "description", description: { zh: "通知提醒内容", en: "Content of notification" }, type: "JSX.Element" },
      { name: "placement", description: { zh: "弹出位置", en: "Position of notification" }, type: '"top" | "topLeft" | "topRight" | "bottom" | "bottomLeft" | "bottomRight"', defaultValue: '"topRight"' },
      { name: "duration", description: { zh: "自动关闭时间（秒），false 不自动关闭", en: "Auto close delay in seconds" }, type: "number | false", defaultValue: "4.5" },
      { name: "showProgress", description: { zh: "显示自动关闭进度条", en: "Show countdown progress bar" }, type: "boolean", defaultValue: "false" },
      { name: "pauseOnHover", description: { zh: "悬停时暂停计时", en: "Pause timer on mouse hover" }, type: "boolean", defaultValue: "true" },
      { name: "actions", description: { zh: "自定义操作按钮区域", en: "Custom action group" }, type: "JSX.Element" },
      { name: "closable", description: { zh: "是否显示关闭按钮", en: "Whether close button is shown" }, type: "boolean | NotificationClosableType", defaultValue: "true" },
      { name: "onClose", description: { zh: "关闭时触发的回调", en: "Callback fired when closed" }, type: "() => void" },
    ],
    semantic: [
      { name: "list", description: { zh: "位置列表容器", en: "Placement list container" } },
      { name: "wrapper", description: { zh: "通知卡片包裹层", en: "Card wrapper element" } },
      { name: "root", description: { zh: "卡片根元素", en: "Notice root element" } },
      { name: "icon", description: { zh: "左侧图标", en: "Status icon element" } },
      { name: "section", description: { zh: "内容区", en: "Main content section" } },
      { name: "title", description: { zh: "标题元素", en: "Title element" } },
      { name: "description", description: { zh: "描述元素", en: "Description element" } },
      { name: "actions", description: { zh: "操作区", en: "Actions area" } },
      { name: "progress", description: { zh: "底部倒计时进度条", en: "Countdown progress bar" } },
      { name: "close", description: { zh: "关闭按钮", en: "Close button" } },
    ],
    tokens: [
      { name: "colorBgElevated", description: { zh: "通知卡片背景色", en: "Notification background" }, type: "string", defaultValue: "#ffffff" },
      { name: "colorPrimary", description: { zh: "默认进度条色", en: "Default progress bar color" }, type: "string", defaultValue: "#1677ff" },
      { name: "borderRadiusLG", description: { zh: "卡片圆角", en: "Card border radius" }, type: "number", defaultValue: "8" },
      { name: "marginSM", description: { zh: "图标与文本间距", en: "Icon to content gap" }, type: "number", defaultValue: "12" },
    ],
  },

  // 6. Popconfirm
  {
    name: "popconfirm",
    title: "Popconfirm",
    subtitle: "气泡确认框",
    category: "feedback",
    description: {
      zh: "点击元素，弹出气泡式的确认框。",
      en: "A simple and compact confirmation dialog of an action.",
    },
    whenToUse: {
      zh: [
        "目标元素的操作需要用户进一步的确认时，在目标元素附近弹出浮层提示。",
        "交互形式比 Modal.confirm 更轻量化，不打断整体视觉焦点。",
      ],
      en: [
        "When an inline action like delete requires lightweight confirmation next to the trigger.",
        "When a full modal dialog would feel too heavy.",
      ],
    },
    demos: [
      {
        id: "popconfirm-basic",
        title: { zh: "基础用法", en: "Basic confirm & cancel" },
        description: {
          zh: "最简单的气泡确认框，支持 title、description 及确认/取消回调。",
          en: "Compact confirmation popover with title, description, and callbacks.",
        },
        code: `<Popconfirm
  title="Delete the task"
  description="Are you sure to delete this task?"
  onConfirm={() => msgApi.success("Deleted")}
  onCancel={() => msgApi.info("Canceled")}
>
  <Button danger>Delete</Button>
</Popconfirm>`,
        render: () => {
          const [msgApi, contextHolder] = useMessage();
          return (
            <View>
              {contextHolder()}
              <Popconfirm
                title={t("删除任务", "Delete the task")}
                description={t("确定要删除这个任务吗？", "Are you sure to delete this task?")}
                okText={t("确定", "Yes")}
                cancelText={t("取消", "No")}
                onConfirm={() => {
                  msgApi.success(t("已删除", "Task deleted"));
                }}
                onCancel={() => {
                  msgApi.info(t("已取消", "Canceled"));
                }}
              >
                <Button danger>{t("删除", "Delete")}</Button>
              </Popconfirm>
            </View>
          );
        },
      },
      {
        id: "popconfirm-async",
        title: { zh: "异步确认", en: "Async close with Promise" },
        description: {
          zh: "onConfirm 返回 Promise 时，确认按钮自动进入 loading 状态并在结束后关闭。",
          en: "Return a Promise from onConfirm to show a loading spinner until resolved.",
        },
        code: `<Popconfirm
  title="Submit release?"
  description="Builds will be deployed to staging."
  onConfirm={() => new Promise<void>((resolve) => setTimeout(resolve, 1500))}
  onCancel={() => msgApi.warning("Aborted")}
>
  <Button type="primary">Async Confirm</Button>
</Popconfirm>`,
        render: () => {
          const [msgApi, contextHolder] = useMessage();
          return (
            <View>
              {contextHolder()}
              <Space wrap size="small">
                <Popconfirm
                  title={t("发布版本？", "Publish release?")}
                  description={t("将异步等待 1.5 秒后自动关闭。", "Automatically closes after a 1.5s Promise resolves.")}
                  onConfirm={() =>
                    new Promise<void>((resolve) => {
                      setTimeout(() => {
                        msgApi.success(t("发布完成", "Published successfully"));
                        resolve();
                      }, 1500);
                    })
                  }
                  onCancel={() => msgApi.info(t("已取消发布", "Publish canceled"))}
                >
                  <Button type="primary">{t("异步确认", "Async Confirm")}</Button>
                </Popconfirm>
                <Popconfirm
                  title={t("清空缓存？", "Clear cache?")}
                  okType="danger"
                  icon={<Icon name="question-circle" size={15} color="#ff4d4f" />}
                  onConfirm={() => {
                    msgApi.success(t("缓存已清空", "Cache cleared"));
                  }}
                >
                  <Button>{t("自定义图标", "Custom icon")}</Button>
                </Popconfirm>
              </Space>
            </View>
          );
        },
      },
      {
        id: "popconfirm-placement",
        title: { zh: "弹出方向", en: "Placements" },
        description: {
          zh: "支持 top、right、bottom、left 等方向，也可隐藏取消按钮。",
          en: "Supports multiple popup placements and optional showCancel={false}.",
        },
        code: `<Popconfirm placement="left" title="Confirm?"><Button>Left</Button></Popconfirm>
<Popconfirm placement="top" title="Confirm?"><Button>Top</Button></Popconfirm>
<Popconfirm placement="bottom" title="Confirm?"><Button>Bottom</Button></Popconfirm>
<Popconfirm placement="right" showCancel={false} title="Acknowledged?"><Button>Right</Button></Popconfirm>`,
        render: () => {
          const [msgApi, contextHolder] = useMessage();
          return (
            <View>
              {contextHolder()}
              <Space wrap size="small">
                <Popconfirm
                  placement="top"
                  title={t("顶部确认？", "Confirm on top?")}
                  onConfirm={() => {
                    msgApi.success("top");
                  }}
                >
                  <Button>Top</Button>
                </Popconfirm>
                <Popconfirm
                  placement="bottom"
                  title={t("底部确认？", "Confirm on bottom?")}
                  onConfirm={() => {
                    msgApi.success("bottom");
                  }}
                >
                  <Button>Bottom</Button>
                </Popconfirm>
                <Popconfirm
                  placement="left"
                  title={t("左侧确认？", "Confirm on left?")}
                  onConfirm={() => {
                    msgApi.success("left");
                  }}
                >
                  <Button>Left</Button>
                </Popconfirm>
                <Popconfirm
                  placement="right"
                  showCancel={false}
                  title={t("仅确认按钮提示", "OK-only confirmation")}
                  onConfirm={() => {
                    msgApi.success("right");
                  }}
                >
                  <Button>Right</Button>
                </Popconfirm>
              </Space>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "title", description: { zh: "确认框标题", en: "Title of the confirmation box" }, type: "JSX.Element" },
      { name: "description", description: { zh: "确认内容详细描述", en: "Detailed description" }, type: "JSX.Element" },
      { name: "okText", description: { zh: "确认按钮文字", en: "Text of the Confirm button" }, type: "JSX.Element" },
      { name: "cancelText", description: { zh: "取消按钮文字", en: "Text of the Cancel button" }, type: "JSX.Element" },
      { name: "okType", description: { zh: "确认按钮类型", en: "Button type of the Confirm button" }, type: '"primary" | "default" | "dashed" | "link" | "text" | "danger"', defaultValue: '"primary"' },
      { name: "showCancel", description: { zh: "是否显示取消按钮", en: "Whether to show the Cancel button" }, type: "boolean", defaultValue: "true" },
      { name: "placement", description: { zh: "气泡框位置", en: "Popup placement" }, type: "AntdPlacement", defaultValue: '"top"' },
      { name: "arrow", description: { zh: "是否显示箭头", en: "Show rounded directional arrow" }, type: "boolean | { pointAtCenter?: boolean }", defaultValue: "true" },
      { name: "zIndex", description: { zh: "浮层层级", en: "Overlay z-index" }, type: "number", defaultValue: "1060" },
      { name: "mouseEnterDelay / mouseLeaveDelay", description: { zh: "hover 触发延迟（秒）", en: "Hover enter/leave delay in seconds" }, type: "number", defaultValue: "0.1 / 0.1" },
      { name: "icon", description: { zh: "自定义图标，传 null 隐藏", en: "Custom icon (null to hide)" }, type: "JSX.Element" },
      { name: "onConfirm", description: { zh: "点击确认回调，返回 Promise 自动加载", en: "Callback on confirm (supports Promise)" }, type: "() => void | Promise<unknown>" },
      { name: "onCancel", description: { zh: "点击取消回调", en: "Callback on cancel" }, type: "() => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "气泡框根容器", en: "Popup root container" } },
      { name: "container", description: { zh: "面板内容容器", en: "Panel container" } },
      { name: "icon", description: { zh: "左侧提示图标", en: "Warning icon container" } },
      { name: "title", description: { zh: "标题文本", en: "Title element" } },
      { name: "content", description: { zh: "描述文本", en: "Description element" } },
    ],
    tokens: [
      { name: "colorBgElevated", description: { zh: "浮层背景色", en: "Popup background color" }, type: "string", defaultValue: "#ffffff" },
      { name: "colorWarning", description: { zh: "默认警示图标色", en: "Default warning icon color" }, type: "string", defaultValue: "#faad14" },
      { name: "borderRadiusLG", description: { zh: "浮层圆角", en: "Popup border radius" }, type: "number", defaultValue: "8" },
      { name: "paddingSM", description: { zh: "浮层内边距", en: "Popup inner padding" }, type: "number", defaultValue: "12" },
    ],
  },

  // 7. Progress
  {
    name: "progress",
    title: "Progress",
    subtitle: "进度条",
    category: "feedback",
    description: {
      zh: "展示操作的当前进度。",
      en: "Display the current progress of an operation flow.",
    },
    whenToUse: {
      zh: [
        "当操作需要较长时间才能完成时，为用户显示该操作的当前进度和状态。",
        "支持线形、环形、仪表盘、步骤条与渐变色渲染。",
      ],
      en: [
        "When an operation takes multiple seconds and benefits from visible completion status.",
        "Supports line, circle, dashboard, segmented steps, and gradient strokes.",
      ],
    },
    demos: [
      {
        id: "progress-line",
        title: { zh: "线形进度条与渐变色", en: "Line, status & gradient" },
        description: {
          zh: "使用 +/- 按钮动态控制百分比，展示 active 动画、exception、success 分段与渐变色。",
          en: "Adjust percent dynamically with +/- buttons; includes active shimmer, statuses, and gradient.",
        },
        code: `const percent = signal(60);
<Progress percent={percent()} status="active" />
<Progress percent={percent()} strokeColor={{ "0%": "#108ee9", "100%": "#87d068" }} />
<Progress percent={percent()} success={{ percent: Math.min(30, percent()) }} />
<Progress percent={70} status="exception" />`,
        render: () => {
          const percent = signal(60);
          const status = signal<ProgressStatus>("active");
          const dec = () => percent.update((p) => Math.max(0, p - 10));
          const inc = () => percent.update((p) => Math.min(100, p + 10));
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size="small">
                <Button size="small" icon={<Icon name="minus" size={12} />} onPress={dec} />
                <Button size="small" icon={<Icon name="plus" size={12} />} onPress={inc} />
                <RadioGroup
                  optionType="button"
                  size="small"
                  value={status()}
                  options={["normal", "active", "exception", "success"]}
                  onChange={(v) => status.set(v as ProgressStatus)}
                />
              </Space>
              <Progress percent={percent()} status={status()} />
              <Progress
                percent={percent()}
                strokeColor={{ "0%": "#108ee9", "100%": "#87d068" }}
              />
              <Progress percent={percent()} success={{ percent: Math.min(30, percent()) }} />
            </View>
          );
        },
      },
      {
        id: "progress-circle",
        title: { zh: "进度圈与仪表盘", en: "Circle & dashboard" },
        description: {
          zh: "基于 Canvas 抗锯齿渲染的 circle 与 dashboard 进度指示器。",
          en: "Anti-aliased Canvas circular and dashboard progress gauges with custom formatting.",
        },
        code: `const percent = signal(75);
<Progress type="circle" percent={percent()} />
<Progress type="dashboard" percent={percent()} strokeColor={{ from: "#108ee9", to: "#87d068" }} />
<Progress type="circle" percent={percent()} format={(p) => \`\${p} Days\`} />`,
        render: () => {
          const percent = signal(75);
          const dec = () => percent.update((p) => Math.max(0, p - 10));
          const inc = () => percent.update((p) => Math.min(100, p + 10));
          return (
            <View style={{ gap: 14 }}>
              <Space size="small">
                <Button size="small" icon={<Icon name="minus" size={12} />} onPress={dec} />
                <Button size="small" icon={<Icon name="plus" size={12} />} onPress={inc} />
                <Tag color="blue">{`${percent()}%`}</Tag>
              </Space>
              <Space wrap size="large">
                <Progress type="circle" percent={percent()} size={96} />
                <Progress
                  type="dashboard"
                  percent={percent()}
                  size={96}
                  strokeColor={{ from: "#108ee9", to: "#87d068" }}
                />
                <Progress
                  type="circle"
                  percent={percent()}
                  size={96}
                  format={(p) => `${p ?? 0} Days`}
                />
              </Space>
            </View>
          );
        },
      },
      {
        id: "progress-steps",
        title: { zh: "步骤进度条", en: "Steps" },
        description: {
          zh: "通过 steps 将线形或环形进度条分段展示。",
          en: "Render segmented steps for both line and circular progress bars.",
        },
        code: `<Progress percent={50} steps={8} />
<Progress percent={60} steps={5} strokeColor={["#52c41a", "#52c41a", "#faad14", "#ff4d4f", "#ff4d4f"]} />
<Progress type="circle" percent={62} steps={{ count: 8, gap: 4 }} size={96} />`,
        render: () => {
          const pct = signal(60);
          return (
            <View style={{ gap: 12 }}>
              <Space size="small">
                <Button size="small" onPress={() => pct.update((v) => Math.max(0, v - 20))}>-20%</Button>
                <Button size="small" onPress={() => pct.update((v) => Math.min(100, v + 20))}>+20%</Button>
              </Space>
              <Progress percent={pct()} steps={8} />
              <Progress
                percent={pct()}
                steps={5}
                strokeColor={["#52c41a", "#52c41a", "#faad14", "#ff4d4f", "#ff4d4f"]}
              />
              <Progress type="circle" percent={pct()} steps={{ count: 8, gap: 5 }} size={92} />
            </View>
          );
        },
      },
    ],
    api: [
      { name: "type", description: { zh: "类型", en: "Type of progress" }, type: '"line" | "circle" | "dashboard"', defaultValue: '"line"' },
      { name: "percent", description: { zh: "百分比 (0-100)", en: "Completion percentage" }, type: "number", defaultValue: "0" },
      { name: "status", description: { zh: "状态", en: "Progress status" }, type: '"normal" | "exception" | "active" | "success"' },
      { name: "strokeColor", description: { zh: "进度条色彩，支持渐变对象或数组", en: "Color, gradient object, or step color array" }, type: "string | string[] | ProgressGradient" },
      { name: "steps", description: { zh: "步骤总数及间距配置", en: "Segmented step count/gap" }, type: "number | { count: number; gap: number }" },
      { name: "size", description: { zh: "进度条尺寸", en: "Progress size" }, type: '"small" | "medium" | "default" | number | [number | string, number]' },
      { name: "showInfo", description: { zh: "是否显示进度数值或状态图标", en: "Display value or status icon" }, type: "boolean", defaultValue: "true" },
      { name: "format", description: { zh: "内容的模板函数", en: "Custom indicator formatter" }, type: "(percent?: number, successPercent?: number) => JSX.Element" },
      { name: "success", description: { zh: "成功分段配置", en: "Success segment config" }, type: "{ percent?: number; strokeColor?: string }" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root container" } },
      { name: "body", description: { zh: "进度图形/轨道外层", en: "Track or Canvas wrapper" } },
      { name: "rail", description: { zh: "背景轨道", en: "Background rail" } },
      { name: "track", description: { zh: "高亮填充条", en: "Active progress track" } },
      { name: "indicator", description: { zh: "百分比文字/图标", en: "Percent indicator text" } },
    ],
    tokens: [
      { name: "colorInfo", description: { zh: "默认进度条颜色", en: "Default track color" }, type: "string", defaultValue: "#1677ff" },
      { name: "colorSuccess", description: { zh: "完成状态颜色", en: "Success track color" }, type: "string", defaultValue: "#52c41a" },
      { name: "colorError", description: { zh: "异常状态颜色", en: "Exception track color" }, type: "string", defaultValue: "#ff4d4f" },
      { name: "colorFillSecondary", description: { zh: "未完成轨道背景色", en: "Rail background color" }, type: "string", defaultValue: "rgba(0,0,0,0.06)" },
    ],
  },

  // 8. Result
  {
    name: "result",
    title: "Result",
    subtitle: "结果",
    category: "feedback",
    description: {
      zh: "用于反馈一系列操作任务的处理结果。",
      en: "Used to feed back the results of a series of operational tasks.",
    },
    whenToUse: {
      zh: [
        "当有重要操作需告知用户处理结果，且反馈内容较为复杂时使用。",
        "内置 403、404、500 异常状态插画，以及 success / error / info / warning 状态。",
      ],
      en: [
        "To summarize the outcome of an important workflow such as payment or deployment.",
        "Built-in 403, 404, and 500 exception illustrations plus status icons.",
      ],
    },
    demos: [
      {
        id: "result-status",
        title: { zh: "四种结果状态", en: "Status results" },
        description: {
          zh: "切换 success、info、warning、error 状态查看图标与色彩反馈。",
          en: "Switch between success, info, warning, and error states with action buttons.",
        },
        span: 2,
        code: `const status = signal<ResultStatusType>("success");
<Result
  status={status()}
  title="Successfully Purchased Cloud Server!"
  subTitle="Order number: 2017182818828182881"
  extra={
    <Space>
      <Button type="primary">Go Console</Button>
      <Button>Buy Again</Button>
    </Space>
  }
/>`,
        render: () => {
          const status = signal<ResultStatusType>("success");
          const titles: Record<string, { zh: string; en: string }> = {
            success: { zh: "云服务购买成功！", en: "Successfully Purchased!" },
            info: { zh: "操作已进入处理队列", en: "Your operation has been queued" },
            warning: { zh: "存在待确认的配置项", en: "There are warnings to review" },
            error: { zh: "提交失败", en: "Submission Failed" },
          };
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                options={["success", "info", "warning", "error"]}
                value={String(status())}
                onChange={(v) => status.set(v as ResultStatusType)}
              />
              <Result
                status={status()}
                title={t(titles[String(status())]!.zh, titles[String(status())]!.en)}
                subTitle={t("订单编号: 202612250081，预计 1-3 分钟内完成部署。", "Order #202612250081 takes 1–3 minutes to provision.")}
                extra={
                  <Space size="small">
                    <Button type="primary" onPress={() => message.info(t("正在前往控制台…", "Opening console…"))}>
                      {t("前往控制台", "Go Console")}
                    </Button>
                    <Button onPress={() => message.info(t("已触发返回首页", "Triggered Back Home"))}>
                      {t("返回首页", "Back Home")}
                    </Button>
                  </Space>
                }
              />
            </View>
          );
        },
      },
      {
        id: "result-exception",
        title: { zh: "异常页面 (403 / 404 / 500)", en: "Exception pages (403 / 404 / 500)" },
        description: {
          zh: "内置 SVG 矢量插画，开箱即用地展示无权限、未找到、服务异常页。",
          en: "Built-in exception illustrations for 403, 404, and 500 HTTP error states.",
        },
        span: 2,
        code: `const code = signal<ResultStatusType>("404");
<Result status={code()} title={String(code())} subTitle="Sorry, the page you visited does not exist." />`,
        render: () => {
          const code = signal<ResultStatusType>("404");
          const subs: Record<string, { zh: string; en: string }> = {
            "403": { zh: "抱歉，您没有权限访问此页面。", en: "Sorry, you are not authorized to access this page." },
            "404": { zh: "抱歉，您访问的页面不存在。", en: "Sorry, the page you visited does not exist." },
            "500": { zh: "抱歉，服务器出错了。", en: "Sorry, something went wrong on the server." },
          };
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                options={["403", "404", "500"]}
                value={String(code())}
                onChange={(v) => code.set(v as ResultStatusType)}
              />
              <Result
                status={code()}
                title={String(code())}
                subTitle={t(subs[String(code())]!.zh, subs[String(code())]!.en)}
                extra={
                  <Button type="primary" onPress={() => message.info(t("已触发返回首页", "Triggered Back Home"))}>
                    {t("返回首页", "Back Home")}
                  </Button>
                }
              />
            </View>
          );
        },
      },
      {
        id: "result-custom",
        title: { zh: "自定义图标与详情内容", en: "Custom icon & detail body" },
        description: {
          zh: "通过 icon 自定义顶部图形，通过 children 展示高亮详情卡片。",
          en: "Pass a custom icon and children to render a structured diagnostic block.",
        },
        code: `<Result
  icon={<Icon name="star-filled" size={56} color="#1677ff" />}
  title="All checks passed!"
  subTitle="Ready to merge."
>
  <Text>Unit tests: 42 passed · Type check: 0 errors</Text>
</Result>`,
        render: () => {
          const { token } = useToken();
          return (
            <Result
              icon={<Icon name="star-filled" size={56} color={token().colorPrimary} />}
              title={t("所有检查均已通过！", "All checks passed!")}
              subTitle={t("当前分支已满足合并条件。", "This branch is ready to merge.")}
            >
              <View style={{ gap: 6 }}>
                <Text style={{ fontWeight: "600", color: token().colorTextHeading }}>
                  {t("检查摘要", "Verification summary")}
                </Text>
                <Text style={{ color: token().colorTextSecondary }}>
                  {t("✓ 类型检查通过 (0 errors)", "✓ Type check passed (0 errors)")}
                </Text>
                <Text style={{ color: token().colorTextSecondary }}>
                  {t("✓ 单元测试全部通过", "✓ All unit tests passed")}
                </Text>
              </View>
            </Result>
          );
        },
      },
    ],
    api: [
      { name: "status", description: { zh: "结果的状态，决定图标与颜色", en: "Result status determining icon and color" }, type: '"success" | "error" | "info" | "warning" | 403 | 404 | 500 | "403" | "404" | "500"', defaultValue: '"info"' },
      { name: "title", description: { zh: "标题文字", en: "Title content" }, type: "JSX.Element" },
      { name: "subTitle", description: { zh: "副标题文字", en: "Subtitle content" }, type: "JSX.Element" },
      { name: "icon", description: { zh: "自定义图标，传 null 隐藏", en: "Custom icon (null to hide)" }, type: "JSX.Element" },
      { name: "extra", description: { zh: "操作区", en: "Operating area below subtitle" }, type: "JSX.Element" },
      { name: "children", description: { zh: "详情内容卡片", en: "Content displayed inside the detail box" }, type: "JSX.Element" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root container" } },
      { name: "icon", description: { zh: "顶部图标/插画容器", en: "Icon or illustration container" } },
      { name: "title", description: { zh: "标题元素", en: "Title element" } },
      { name: "subTitle", description: { zh: "副标题元素", en: "Subtitle element" } },
      { name: "extra", description: { zh: "操作按钮区域", en: "Extra action bar" } },
      { name: "body", description: { zh: "底部详情卡片", en: "Children detail box" } },
    ],
    tokens: [
      { name: "colorSuccess", description: { zh: "成功图标色", en: "Success icon color" }, type: "string", defaultValue: "#52c41a" },
      { name: "colorError", description: { zh: "错误图标色", en: "Error icon color" }, type: "string", defaultValue: "#ff4d4f" },
      { name: "colorWarning", description: { zh: "警告图标色", en: "Warning icon color" }, type: "string", defaultValue: "#faad14" },
      { name: "colorInfo", description: { zh: "信息图标色", en: "Info icon color" }, type: "string", defaultValue: "#1677ff" },
      { name: "colorFillAlter", description: { zh: "详情内容卡片背景", en: "Body detail card background" }, type: "string", defaultValue: "rgba(0,0,0,0.02)" },
      { name: "marginLG", description: { zh: "区块垂直间距", en: "Vertical spacing between blocks" }, type: "number", defaultValue: "24" },
    ],
  },

  // 9. Skeleton
  {
    name: "skeleton",
    title: "Skeleton",
    subtitle: "骨架屏",
    category: "feedback",
    description: {
      zh: "在需要等待加载内容的位置提供一个占位图形组合。",
      en: "Provide a placeholder while you wait for content to load.",
    },
    whenToUse: {
      zh: [
        "网络较慢，需要长时间等待加载处理的情况下。",
        "图文信息内容较多的列表/卡片中，避免整页白屏或剧烈布局抖动。",
      ],
      en: [
        "When a resource needs long time to load on a slow network.",
        "In content-heavy cards or lists to avoid layout shift and jarring spinners.",
      ],
    },
    demos: [
      {
        id: "skeleton-basic",
        title: { zh: "动画、头像与圆角配置", en: "Active, avatar & round" },
        description: {
          zh: "动态切换 active 呼吸动画、avatar 占位与 round 圆角条。",
          en: "Toggle active pulse animation, avatar placeholder, and rounded bars.",
        },
        code: `<Skeleton active={active()} avatar={avatar()} round={round()} paragraph={{ rows: 3 }} />`,
        render: () => {
          const active = signal(true);
          const avatar = signal(true);
          const round = signal(false);
          return (
            <View style={{ gap: 16 }}>
              <Space wrap size="middle">
                <Flex align="center" gap="small">
                  <Switch size="small" checked={active()} onChange={(v) => active.set(Boolean(v))} />
                  <Text>active</Text>
                </Flex>
                <Flex align="center" gap="small">
                  <Switch size="small" checked={avatar()} onChange={(v) => avatar.set(Boolean(v))} />
                  <Text>avatar</Text>
                </Flex>
                <Flex align="center" gap="small">
                  <Switch size="small" checked={round()} onChange={(v) => round.set(Boolean(v))} />
                  <Text>round</Text>
                </Flex>
              </Space>
              <Skeleton active={active()} avatar={avatar()} round={round()} paragraph={{ rows: 3 }} />
            </View>
          );
        },
      },
      {
        id: "skeleton-elements",
        title: { zh: "骨架屏元素组合", en: "Skeleton elements" },
        description: {
          zh: "独立使用 SkeletonButton、SkeletonAvatar、SkeletonInput、SkeletonImage 与 SkeletonNode。",
          en: "Compose standalone SkeletonButton, Avatar, Input, Image, and Node placeholders.",
        },
        code: `<Space wrap>
  <SkeletonButton active={active()} size={size()} />
  <SkeletonAvatar active={active()} size={size()} />
  <SkeletonInput active={active()} size={size()} />
</Space>
<Space wrap>
  <SkeletonImage active={active()} />
  <SkeletonNode active={active()}><Icon name="heart-filled" size={28} /></SkeletonNode>
</Space>`,
        render: () => {
          const active = signal(true);
          const size = signal<SizeType>("middle");
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size="small">
                <Flex align="center" gap="small">
                  <Switch size="small" checked={active()} onChange={(v) => active.set(Boolean(v))} />
                  <Text>active</Text>
                </Flex>
                <RadioGroup
                  optionType="button"
                  size="small"
                  value={size()}
                  options={[
                    { label: "small", value: "small" },
                    { label: "middle", value: "middle" },
                    { label: "large", value: "large" },
                  ]}
                  onChange={(v) => size.set(v as SizeType)}
                />
              </Space>
              <Space wrap size="small">
                <SkeletonButton active={active()} size={size()} />
                <SkeletonAvatar active={active()} size={size()} />
                <SkeletonInput active={active()} size={size()} />
              </Space>
              <Space wrap size="small">
                <SkeletonImage active={active()} />
                <SkeletonNode active={active()}>
                  <Icon name="heart-filled" size={28} color="#bfbfbf" />
                </SkeletonNode>
              </Space>
            </View>
          );
        },
      },
      {
        id: "skeleton-loading",
        title: { zh: "包含子组件切换", en: "Contains sub-component (loading toggle)" },
        description: {
          zh: "切换 loading 属性，在骨架屏与真实内容之间平滑切换。",
          en: "Toggle loading to switch between the skeleton placeholder and real content.",
        },
        code: `const loading = signal(true);
<Switch checked={loading()} onChange={(v) => loading.set(Boolean(v))} />
<Skeleton loading={loading()} avatar active>
  <Card title="Ant Design NSH">Content loaded!</Card>
</Skeleton>`,
        render: () => {
          const loading = signal(true);
          return (
            <View style={{ gap: 14 }}>
              <Flex align="center" gap="small">
                <Switch checked={loading()} onChange={(v) => loading.set(Boolean(v))} />
                <Text>{loading() ? t("加载中 (loading=true)", "Loading (true)") : t("已就绪 (loading=false)", "Loaded (false)")}</Text>
              </Flex>
              <Skeleton loading={loading()} avatar active>
                <Card
                  size="small"
                  title={t("发布报告", "Release Report")}
                  extra={<Tag color="success">{t("已完成", "Ready")}</Tag>}
                >
                  <Text>
                    {t(
                      "所有构建产物已生成并完成签名校验，可立即发布至生产环境。",
                      "All artifacts are built and signed, ready for production release.",
                    )}
                  </Text>
                </Card>
              </Skeleton>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "active", description: { zh: "是否展示动画效果", en: "Show animation effect" }, type: "boolean", defaultValue: "false" },
      { name: "loading", description: { zh: "为 true 时显示占位图", en: "Display skeleton when true" }, type: "boolean", defaultValue: "true" },
      { name: "avatar", description: { zh: "是否显示头像占位图", en: "Show avatar placeholder" }, type: "boolean | SkeletonAvatarProps", defaultValue: "false" },
      { name: "title", description: { zh: "是否显示标题占位图", en: "Show title placeholder" }, type: "boolean | SkeletonTitleProps", defaultValue: "true" },
      { name: "paragraph", description: { zh: "是否显示段落占位图", en: "Show paragraph placeholder" }, type: "boolean | SkeletonParagraphProps", defaultValue: "true" },
      { name: "round", description: { zh: "标题与段落显示圆角", en: "Show round corners on bars" }, type: "boolean", defaultValue: "false" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root container" } },
      { name: "header", description: { zh: "左侧头像外层容器", en: "Header avatar wrapper" } },
      { name: "avatar", description: { zh: "头像占位块", en: "Avatar placeholder" } },
      { name: "section", description: { zh: "标题与段落容器", en: "Title & paragraph wrapper" } },
      { name: "title", description: { zh: "标题占位条", en: "Title placeholder bar" } },
      { name: "paragraph", description: { zh: "段落占位容器", en: "Paragraph bars container" } },
    ],
    tokens: [
      { name: "colorFill", description: { zh: "占位块填充色", en: "Placeholder block color" }, type: "string", defaultValue: "rgba(0,0,0,0.15)" },
      { name: "colorTextQuaternary", description: { zh: "图片占位图标色", en: "Image icon color" }, type: "string", defaultValue: "rgba(0,0,0,0.25)" },
      { name: "borderRadiusXS", description: { zh: "标题与段落条圆角", en: "Bar border radius" }, type: "number", defaultValue: "2" },
      { name: "borderRadiusSM", description: { zh: "元素占位圆角", en: "Element border radius" }, type: "number", defaultValue: "4" },
      { name: "controlHeight", description: { zh: "默认元素高度", en: "Default element height" }, type: "number", defaultValue: "32" },
    ],
  },

  // 10. Spin
  {
    name: "spin",
    title: "Spin",
    subtitle: "加载中",
    category: "feedback",
    description: {
      zh: "用于页面和区块的加载中状态。",
      en: "A spinner for displaying loading state of a page or a section.",
    },
    whenToUse: {
      zh: [
        "页面局部处于等待异步数据或正在渲染过程时，合适的加载动效会有效缓解用户的焦虑。",
        "支持小/中/大三种尺寸、嵌套遮罩、延时展示与百分比进度环。",
      ],
      en: [
        "When part of the page is waiting for asynchronous data or rendering.",
        "Supports small/default/large sizes, nested overlays, delay, and percent ring mode.",
      ],
    },
    demos: [
      {
        id: "spin-size",
        title: { zh: "尺寸与描述文案", en: "Sizes & description" },
        description: {
          zh: "提供 small、default、large 三种尺寸，并通过 description（或兼容 tip）添加说明文案。",
          en: "Three sizes (small, default, large) with optional description label.",
        },
        code: `<Space size="large">
  <Spin size="small" />
  <Spin />
  <Spin size="large" description="Loading..." />
</Space>`,
        render: () => (
          <Space wrap size="large" align="center">
            <Spin size="small" />
            <Spin />
            <Spin size="large" />
            <Spin description={t("加载中...", "Loading...")} />
          </Space>
        ),
      },
      {
        id: "spin-nested",
        title: { zh: "卡片加载中与延迟", en: "Nested loading & delay" },
        description: {
          zh: "包裹任意内容即可使其处于模糊加载态，可配置 delay 避免闪烁。",
          en: "Wrap any content to display a centered loading overlay, with optional delay.",
        },
        code: `const spinning = signal(false);
<Spin spinning={spinning()} description="Loading...">
  <Alert type="info" title="Alert title" description="Further details." />
</Spin>
<Switch checked={spinning()} onChange={(v) => spinning.set(Boolean(v))} />`,
        render: () => {
          const spinning = signal(false);
          const delay = signal(false);
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size="middle">
                <Flex align="center" gap="small">
                  <Switch checked={spinning()} onChange={(v) => spinning.set(Boolean(v))} />
                  <Text>{t("加载态 (spinning)", "Spinning")}</Text>
                </Flex>
                <Flex align="center" gap="small">
                  <Switch size="small" checked={delay()} onChange={(v) => delay.set(Boolean(v))} />
                  <Text>{t("延迟 500ms", "Delay 500ms")}</Text>
                </Flex>
              </Space>
              <Spin spinning={spinning()} delay={delay() ? 500 : 0} description={t("正在刷新数据...", "Refreshing data...")}>
                <Alert
                  type="info"
                  showIcon
                  title={t("数据概览卡片", "Dashboard Overview")}
                  description={t(
                    "切换上方开关可预览局部加载遮罩与 500ms 防闪烁延迟。",
                    "Toggle the switch above to preview the nested overlay and 500ms delay.",
                  )}
                />
              </Spin>
            </View>
          );
        },
      },
      {
        id: "spin-percent",
        title: { zh: "进度环模式", en: "Percent ring mode" },
        description: {
          zh: "传入数值百分比或 \"auto\" 时，自动切换为 Canvas 圆环进度指示器。",
          en: "Pass a numeric percent (0-100) or \"auto\" to render a Canvas progress ring.",
        },
        code: `const auto = signal(false);
const pct = signal(45);
<Spin percent={auto() ? "auto" : pct()} size="large" description="Syncing" />`,
        render: () => {
          const auto = signal(false);
          const pct = signal(45);
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size="small">
                <Flex align="center" gap="small">
                  <Switch size="small" checked={auto()} onChange={(v) => auto.set(Boolean(v))} />
                  <Text>auto</Text>
                </Flex>
                <Button size="small" disabled={auto()} onPress={() => pct.update((p) => Math.max(0, p - 15))}>
                  -15%
                </Button>
                <Button size="small" disabled={auto()} onPress={() => pct.update((p) => Math.min(100, p + 15))}>
                  +15%
                </Button>
                <Tag color="blue">{auto() ? "auto" : `${pct()}%`}</Tag>
              </Space>
              <Space size="large" align="center">
                <Spin percent={auto() ? "auto" : pct()} size="large" />
                <Spin percent={auto() ? "auto" : pct()} description={t("正在同步", "Syncing")} />
              </Space>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "spinning", description: { zh: "是否为加载中状态", en: "Whether Spin is spinning" }, type: "boolean", defaultValue: "true" },
      { name: "size", description: { zh: "组件大小", en: "Size of Spin" }, type: '"small" | "default" | "medium" | "large"', defaultValue: '"default"' },
      { name: "description", description: { zh: "当作为包裹元素时自定义描述文案", en: "Description content below spinner" }, type: "JSX.Element" },
      { name: "delay", description: { zh: "延迟显示加载效果的时间（毫秒）", en: "Delay in ms before showing spinner" }, type: "number", defaultValue: "0" },
      { name: "percent", description: { zh: "展示进度百分比或 auto 自动递增", en: "Progress ring percentage or 'auto'" }, type: 'number | "auto"' },
      { name: "indicator", description: { zh: "加载指示符", en: "Custom spinning indicator" }, type: "JSX.Element" },
      { name: "fullscreen", description: { zh: "显示带有背景的全屏加载", en: "Display full-screen backdrop" }, type: "boolean", defaultValue: "false" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "section", description: { zh: "指示器与文案区域", en: "Indicator & description wrapper" } },
      { name: "indicator", description: { zh: "旋转指示器容器", en: "Spinner indicator element" } },
      { name: "description", description: { zh: "描述文案", en: "Description label text" } },
      { name: "container", description: { zh: "嵌套子内容容器", en: "Nested content container" } },
    ],
    tokens: [
      { name: "colorPrimary", description: { zh: "指示器与文案主色", en: "Spinner & label color" }, type: "string", defaultValue: "#1677ff" },
      { name: "colorFillSecondary", description: { zh: "进度环底轨色", en: "Progress ring track color" }, type: "string", defaultValue: "rgba(0,0,0,0.06)" },
      { name: "colorBgMask", description: { zh: "全屏遮罩背景色", en: "Fullscreen backdrop color" }, type: "string", defaultValue: "rgba(0,0,0,0.45)" },
      { name: "marginXS", description: { zh: "指示器与文案间距", en: "Indicator to label gap" }, type: "number", defaultValue: "8" },
    ],
  },
];

// ---------------------------------------------------------------------------
// OTHER_DOCS (3 foundation / other components)
// ---------------------------------------------------------------------------

export const OTHER_DOCS: ComponentDocSpec[] = [
  // 1. App
  {
    name: "app",
    title: "App",
    subtitle: "包裹组件",
    category: "other",
    description: {
      zh: "提供上下文可消费的 message、notification、modal 反馈实例及基础容器样式。",
      en: "Provides theme-aware message, notification, and modal instances via useApp() context.",
    },
    whenToUse: {
      zh: [
        "作为应用根部包裹组件，让 message、notification、Modal.confirm 自动挂载在 ConfigProvider 主题上下文内。",
        "避免在业务代码中反复声明 contextHolder，统一通过 useApp() 调用全局反馈。",
      ],
      en: [
        "Wrap your application root so global message, notification, and Modal.confirm inherit ConfigProvider tokens.",
        "Consume { message, notification, modal } cleanly via useApp() without managing contextHolders.",
      ],
    },
    demos: [
      {
        id: "app-use-app",
        title: { zh: "useApp 上下文调用", en: "Using useApp()" },
        description: {
          zh: "通过 useApp() 获取已注册的 message、notification 与 modal 实例。",
          en: "Retrieve themed message, notification, and modal instances directly from useApp().",
        },
        code: `function MyPage() {
  const { message, notification, modal } = useApp();
  return (
    <Space>
      <Button type="primary" onPress={() => message.success("Saved!")}>Message</Button>
      <Button onPress={() => notification.info({ title: "Notice", description: "Updated." })}>Notification</Button>
      <Button onPress={() => modal.confirm({ title: "Confirm?" })}>Modal</Button>
    </Space>
  );
}`,
        render: () => <UseAppDemoBody />,
      },
      {
        id: "app-wrapper",
        title: { zh: "容器背景与配置", en: "Container component & config" },
        description: {
          zh: "App 默认渲染带 colorBgContainer 背景的容器；设置 component={false} 可禁用默认背景色。",
          en: "App applies colorBgContainer by default; pass component={false} to omit the background fill.",
        },
        code: `<App message={{ maxCount: 3 }} notification={{ placement: "topRight" }}>
  <MyPage />
</App>
{/* Or transparent container */}
<App component={false}>
  <MyPage />
</App>`,
        render: () => {
          const transparent = signal(false);
          return (
            <View style={{ gap: 12 }}>
              <Flex align="center" gap="small">
                <Switch checked={transparent()} onChange={(v) => transparent.set(Boolean(v))} />
                <Text>{transparent() ? "component={false}" : 'component="div"'}</Text>
              </Flex>
              <AppWrapperPreview
                transparent={transparent()}
                label={t("App 容器样式模拟", "App container style preview")}
              />
            </View>
          );
        },
      },
      {
        id: "app-modal-variants",
        title: { zh: "useApp modal 静态方法", en: "useApp().modal methods" },
        description: {
          zh: "通过 useApp() 统一呼出 info / success / warning / error 信息对话框，自动继承主题上下文。",
          en: "Invoke info, success, warning, and error dialogs directly via useApp().modal.",
        },
        code: `const { modal } = useApp();
modal.info({ title: "Info", content: "Details ready." });
modal.success({ title: "Success", content: "Published." });
modal.warning({ title: "Warning", content: "Check quota." });
modal.error({ title: "Error", content: "Sync failed." });`,
        render: () => {
          const { modal } = useApp();
          return (
            <Space wrap size="small">
              <Button onPress={() => modal?.info({ title: t("信息提示", "Info"), content: t("来自 useApp().modal.info。", "Opened via useApp().modal.info.") })}>
                info
              </Button>
              <Button onPress={() => modal?.success({ title: t("发布成功", "Success"), content: t("配置已生效。", "Changes are now active.") })}>
                success
              </Button>
              <Button onPress={() => modal?.warning({ title: t("注意风险", "Warning"), content: t("即将达到配额上限。", "Approaching quota limit.") })}>
                warning
              </Button>
              <Button danger onPress={() => modal?.error({ title: t("操作失败", "Error"), content: t("请检查网络连接后重试。", "Please check your network and retry.") })}>
                error
              </Button>
            </Space>
          );
        },
      },
      {
        id: "app-themed-context",
        title: { zh: "与 ConfigProvider 嵌套", en: "Nested inside ConfigProvider" },
        description: {
          zh: "在局部主题域内挂载 App 容器，容器背景与内部按钮会自动随算法和品牌色切换。",
          en: "Mount App inside a nested ConfigProvider so its background and children inherit local tokens.",
        },
        code: `<ConfigProvider theme={{ algorithm: dark ? darkAlgorithm : defaultAlgorithm, token: { colorPrimary: "#722ed1" } }}>
  <App style={{ padding: 16, borderRadius: 8 }}>
    <Button type="primary">Themed Action</Button>
  </App>
</ConfigProvider>`,
        render: () => {
          const dark = signal(false);
          return (
            <View style={{ gap: 12 }}>
              <Flex align="center" gap="small">
                <Switch size="small" checked={dark()} onChange={(v) => dark.set(Boolean(v))} />
                <Text>{dark() ? "darkAlgorithm" : "defaultAlgorithm"}</Text>
              </Flex>
              <ConfigProvider
                theme={{
                  algorithm: dark() ? [darkAlgorithm] : [defaultAlgorithm],
                  token: { colorPrimary: "#722ed1" },
                }}
              >
                <App
                  style={{
                    flex: undefined,
                    padding: 16,
                    borderRadius: 8,
                    gap: 10,
                  }}
                >
                  <Text style={{ color: dark() ? "#ffffff" : "#1f1f1f", fontWeight: "600" }}>
                    {t("局部 App 容器", "Scoped App Container")}
                  </Text>
                  <Space wrap size="small">
                    <Button type="primary">{t("品牌主按钮", "Primary")}</Button>
                    <Button>{t("次要按钮", "Default")}</Button>
                  </Space>
                </App>
              </ConfigProvider>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "component", description: { zh: "设为 false 时不应用默认容器背景色", en: "Pass false to skip default background fill" }, type: 'false | "div"', defaultValue: '"div"' },
      { name: "message", description: { zh: "App 内 message 的全局配置", en: "Global message configuration" }, type: "{ maxCount?: number; duration?: number; top?: number }" },
      { name: "notification", description: { zh: "App 内 notification 的全局配置", en: "Global notification configuration" }, type: "{ maxCount?: number; placement?: string; top?: number; bottom?: number }" },
      { name: "class", description: { zh: "容器类名", en: "Wrapper class name" }, type: "string" },
      { name: "style", description: { zh: "容器样式", en: "Wrapper inline style" }, type: "StyleProp<ViewStyle>" },
      { name: "children", description: { zh: "子元素", en: "Child content" }, type: "JSX.Element" },
    ],
    semantic: [
      { name: "root", description: { zh: "App 根 View 容器（无额外语义插槽）", en: "App root View container (no extra semantic slots)" } },
    ],
    tokens: [
      { name: "colorBgContainer", description: { zh: "默认包裹容器背景色", en: "Default wrapper background color" }, type: "string", defaultValue: "#ffffff" },
    ],
  },

  // 2. ConfigProvider
  {
    name: "config-provider",
    title: "ConfigProvider",
    subtitle: "全局化配置",
    category: "other",
    description: {
      zh: "为组件提供统一的全局化配置（主题、算法、国际化、方向、尺寸与禁用态）。",
      en: "Provide a uniform configuration support for components including theme, algorithms, locale, direction, size, and disabled state.",
    },
    whenToUse: {
      zh: [
        "在应用顶层或局部模块统一配置品牌主色、圆角、暗黑/紧凑算法。",
        "切换 zhCN / enUS 国际化文案、RTL 书写方向或批量设置组件尺寸与禁用态。",
      ],
      en: [
        "Configure brand primary color, border radius, dark/compact algorithms globally or per subtree.",
        "Switch between zhCN and enUS locales, RTL direction, or shared size/disabled defaults.",
      ],
    },
    demos: [
      {
        id: "config-provider-theme",
        title: { zh: "嵌套主题与算法", en: "Nested theme & algorithms" },
        description: {
          zh: "嵌套 ConfigProvider 会与外层主题合并，可局部切换主色、圆角、darkAlgorithm 与 compactAlgorithm。",
          en: "Nested ConfigProvider merges with parent tokens to override primary color, radius, dark, or compact mode locally.",
        },
        span: 2,
        code: `<ConfigProvider
  theme={{
    algorithm: [dark ? darkAlgorithm : defaultAlgorithm, ...(compact ? [compactAlgorithm] : [])],
    token: { colorPrimary: primary, borderRadius: radius },
  }}
>
  <NestedThemePreview />
</ConfigProvider>`,
        render: () => {
          const primary = signal("#00b96b");
          const radius = signal(6);
          const dark = signal(false);
          const compact = signal(false);
          const swatches = ["#1677ff", "#00b96b", "#722ed1", "#fa541c", "#eb2f96"];
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size="middle">
                <Space size="small">
                  <Each of={swatches} key={(c) => c}>
                    {(c) => (
                      <View
                        onPress={() => primary.set(c())}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 12,
                          backgroundColor: c(),
                          borderWidth: primary() === c() ? 2 : 0,
                          borderColor: "#00000033",
                          cursor: "pointer",
                        }}
                      />
                    )}
                  </Each>
                </Space>
                <RadioGroup
                  optionType="button"
                  size="small"
                  value={radius()}
                  options={[
                    { label: "2px", value: 2 },
                    { label: "6px", value: 6 },
                    { label: "12px", value: 12 },
                  ]}
                  onChange={(v) => radius.set(Number(v))}
                />
                <Flex align="center" gap="small">
                  <Switch size="small" checked={dark()} onChange={(v) => dark.set(Boolean(v))} />
                  <Text>dark</Text>
                </Flex>
                <Flex align="center" gap="small">
                  <Switch size="small" checked={compact()} onChange={(v) => compact.set(Boolean(v))} />
                  <Text>compact</Text>
                </Flex>
              </Space>

              <ConfigProvider
                theme={{
                  algorithm: compact()
                    ? [dark() ? darkAlgorithm : defaultAlgorithm, compactAlgorithm]
                    : [dark() ? darkAlgorithm : defaultAlgorithm],
                  token: {
                    colorPrimary: primary(),
                    borderRadius: radius(),
                  },
                }}
              >
                <NestedThemePreview isDarkMode={dark} primary={primary} radius={radius} />
              </ConfigProvider>
            </View>
          );
        },
      },
      {
        id: "config-provider-locale",
        title: { zh: "国际化、方向与全局尺寸", en: "Locale, direction & size" },
        description: {
          zh: "动态切换 zhCN / enUS、ltr / rtl、componentSize 与 componentDisabled。",
          en: "Toggle zhCN/enUS locale, LTR/RTL direction, componentSize, and componentDisabled.",
        },
        span: 2,
        code: `<ConfigProvider
  locale={isZh ? zhCN : enUS}
  direction={rtl ? "rtl" : "ltr"}
  componentSize={size}
  componentDisabled={disabled}
>
  <Pagination total={80} showSizeChanger showQuickJumper />
  <Popconfirm title="Confirm?"><Button type="primary">Open</Button></Popconfirm>
</ConfigProvider>`,
        render: () => {
          const isZh = signal(true);
          const rtl = signal(false);
          const size = signal<SizeType>("middle");
          const disabled = signal(false);
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size="middle">
                <Segmented
                  options={[
                    { label: "中文 (zhCN)", value: "zh" },
                    { label: "English (enUS)", value: "en" },
                  ]}
                  value={isZh() ? "zh" : "en"}
                  onChange={(v) => isZh.set(v === "zh")}
                />
                <RadioGroup
                  optionType="button"
                  size="small"
                  value={size()}
                  options={[
                    { label: "small", value: "small" },
                    { label: "middle", value: "middle" },
                    { label: "large", value: "large" },
                  ]}
                  onChange={(v) => size.set(v as SizeType)}
                />
                <Flex align="center" gap="small">
                  <Switch size="small" checked={rtl()} onChange={(v) => rtl.set(Boolean(v))} />
                  <Text>RTL</Text>
                </Flex>
                <Flex align="center" gap="small">
                  <Switch size="small" checked={disabled()} onChange={(v) => disabled.set(Boolean(v))} />
                  <Text>disabled</Text>
                </Flex>
              </Space>

              <ConfigProvider
                locale={isZh() ? zhCN : enUS}
                direction={rtl() ? "rtl" : "ltr"}
                componentSize={size()}
                componentDisabled={disabled()}
              >
                <NestedLocalePreview />
              </ConfigProvider>
            </View>
          );
        },
      },
      {
        id: "config-provider-variant-wave",
        title: { zh: "全局表单变体与波纹反馈", en: "Global variant & wave" },
        description: {
          zh: "通过 variant 批量切换输入框等控件的外观变体，并通过 wave={{ disabled }} 控制点击波纹。",
          en: "Set default input variant globally and toggle button click ripple via wave={{ disabled }}.",
        },
        span: 2,
        code: `<ConfigProvider variant={variant} wave={{ disabled: !waveEnabled }}>
  <Input placeholder="Inherits variant" />
  <Button type="primary">Click wave</Button>
</ConfigProvider>`,
        render: () => {
          const variant = signal<"outlined" | "filled" | "borderless" | "underlined">("outlined");
          const waveEnabled = signal(true);
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size="middle" align="center">
                <Segmented
                  options={[
                    { label: "outlined", value: "outlined" },
                    { label: "filled", value: "filled" },
                    { label: "borderless", value: "borderless" },
                    { label: "underlined", value: "underlined" },
                  ]}
                  value={variant()}
                  onChange={(v) => variant.set(v as "outlined" | "filled" | "borderless" | "underlined")}
                />
                <Flex align="center" gap="small">
                  <Switch size="small" checked={waveEnabled()} onChange={(v) => waveEnabled.set(Boolean(v))} />
                  <Text>wave</Text>
                </Flex>
              </Space>
              <ConfigProvider variant={variant()} wave={{ disabled: !waveEnabled() }}>
                <Space wrap size="small" align="center">
                  <Input placeholder={t(`当前变体: ${variant()}`, `Variant: ${variant()}`)} style={{ width: 220 }} />
                  <Button type="primary">{waveEnabled() ? t("带点击波纹", "Wave ON") : t("已关闭波纹", "Wave OFF")}</Button>
                </Space>
              </ConfigProvider>
            </View>
          );
        },
      },
      {
        id: "config-provider-render-empty",
        title: { zh: "自定义空状态 (renderEmpty)", en: "Custom empty state" },
        description: {
          zh: "通过 renderEmpty 全局定制组件无数据时的占位视图，支持按 componentName 区分展示。",
          en: "Customize empty-state rendering across descendants using renderEmpty(componentName).",
        },
        span: 2,
        code: `<ConfigProvider
  renderEmpty={(name) => (
    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={\`No data for \${name ?? "view"}\`} />
  )}
>
  <Empty />
</ConfigProvider>`,
        render: () => {
          const custom = signal(true);
          return (
            <View style={{ gap: 12 }}>
              <Flex align="center" gap="small">
                <Switch size="small" checked={custom()} onChange={(v) => custom.set(Boolean(v))} />
                <Text>{custom() ? t("启用自定义 renderEmpty", "Custom renderEmpty ON") : t("默认 Empty", "Default Empty")}</Text>
              </Flex>
              <ConfigProvider
                renderEmpty={
                  custom()
                    ? (componentName) => (
                        <Card size="small">
                          <Empty
                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                            description={t(
                              `自定义占位（${componentName ?? "Global"} 暂无内容）`,
                              `Custom empty state for ${componentName ?? "Global"}`,
                            )}
                          >
                            <Tag color="blue">renderEmpty</Tag>
                          </Empty>
                        </Card>
                      )
                    : undefined
                }
              >
                <Empty />
              </ConfigProvider>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "theme", description: { zh: "设置主题配置（token、algorithm、components）", en: "Theme configuration object" }, type: "ThemeConfig" },
      { name: "locale", description: { zh: "语言包配置", en: "Locale object (zhCN / enUS)" }, type: "Locale", defaultValue: "zhCN" },
      { name: "direction", description: { zh: "文本方向", en: "Text layout direction" }, type: '"ltr" | "rtl"', defaultValue: '"ltr"' },
      { name: "componentSize", description: { zh: "设置组件默认尺寸", en: "Default component size" }, type: '"small" | "middle" | "large"', defaultValue: '"middle"' },
      { name: "componentDisabled", description: { zh: "设置组件全局禁用态", en: "Disable descendant components" }, type: "boolean", defaultValue: "false" },
      { name: "variant", description: { zh: "表单等组件默认变体", en: "Default input variant" }, type: '"outlined" | "filled" | "borderless" | "underlined"' },
      { name: "prefixCls", description: { zh: "自定义 class 前缀", en: "Custom CSS class prefix" }, type: "string", defaultValue: '"n"' },
      { name: "components", description: { zh: "按组件名下发默认配置", en: "Per-component config map" }, type: "ComponentConfigMap" },
    ],
    semantic: [
      { name: "root", description: { zh: "内部方向布局容器 View", en: "Direction wrapper View container" } },
    ],
    tokens: [
      { name: "colorPrimary", description: { zh: "品牌主色种子 Token", en: "Primary brand seed token" }, type: "string", defaultValue: "#1677ff" },
      { name: "borderRadius", description: { zh: "基础圆角种子 Token", en: "Base border radius seed token" }, type: "number", defaultValue: "6" },
      { name: "fontSize", description: { zh: "基础字号种子 Token", en: "Base font size seed token" }, type: "number", defaultValue: "14" },
      { name: "controlHeight", description: { zh: "控件基础高度", en: "Base control height" }, type: "number", defaultValue: "32" },
    ],
  },

  // 3. Watermark
  {
    name: "watermark",
    title: "Watermark",
    subtitle: "水印",
    category: "other",
    description: {
      zh: "给页面的某个区域加上水印。",
      en: "Add specific text or patterns to the page to protect content ownership.",
    },
    whenToUse: {
      zh: [
        "需要防止信息盗用时添加用户名、日期或机密标识水印。",
        "基于原生 Canvas 高清平铺绘制，不响应指针事件（pointerEvents: none）。",
      ],
      en: [
        "To discourage unauthorized screenshots or redistribution with owner/date stamps.",
        "Renders via Canvas overlay with pointerEvents: none so inner controls remain interactive.",
      ],
    },
    demos: [
      {
        id: "watermark-basic",
        title: { zh: "基础水印", en: "Basic" },
        description: {
          zh: "最简单的单行文字水印，自动适配明暗主题透明度。",
          en: "Simple single-line text watermark that adapts opacity for light and dark themes.",
        },
        code: `<Watermark content="Ant Design NSH">
  <View style={{ height: 180, padding: 16 }}>
    <Text>Protected content area.</Text>
  </View>
</Watermark>`,
        render: () => {
          const { token } = useToken();
          return (
            <Watermark content="NUI Design">
              <View
                style={{
                  height: 180,
                  padding: 16,
                  borderRadius: token().borderRadiusLG,
                  borderWidth: token().lineWidth,
                  borderColor: token().colorBorderSecondary,
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <Text style={{ fontWeight: "600", color: token().colorTextHeading }}>
                  {t("受保护的业务内容区域", "Protected business content area")}
                </Text>
                <Text style={{ color: token().colorTextSecondary }}>
                  {t("水印覆盖在内容上方，不影响点击或滚动交互。", "Watermark overlays cleanly without blocking pointer interactions.")}
                </Text>
              </View>
            </Watermark>
          );
        },
      },
      {
        id: "watermark-multiline",
        title: { zh: "多行水印", en: "Multi-line" },
        description: {
          zh: "通过 string[] 传入多行文字内容。",
          en: "Pass a string array to content to render multi-line watermarks.",
        },
        code: `<Watermark content={["NUI Design", "Confidential · 2026"]}>
  <View style={{ height: 180 }} />
</Watermark>`,
        render: () => {
          const { token } = useToken();
          return (
            <Watermark content={["NUI Design", "Confidential · 2026"]}>
              <View
                style={{
                  height: 180,
                  padding: 16,
                  borderRadius: token().borderRadiusLG,
                  borderWidth: token().lineWidth,
                  borderColor: token().colorBorderSecondary,
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <Text style={{ fontWeight: "600", color: token().colorTextHeading }}>
                  {t("内部机密文档", "Internal Confidential Document")}
                </Text>
                <Text style={{ color: token().colorTextSecondary }}>
                  {t("支持多行居中排布与交错平铺。", "Supports multi-line centered text with staggered tiling.")}
                </Text>
              </View>
            </Watermark>
          );
        },
      },
      {
        id: "watermark-custom",
        title: { zh: "自定义字体、旋转与间距", en: "Custom font, rotate & gap" },
        description: {
          zh: "实时调整水印文字、颜色、字号、旋转角度与间距。",
          en: "Customize text, font color/size/weight, rotation angle, and tiling gap live.",
        },
        span: 2,
        code: `<Watermark
  content={text()}
  rotate={rotate()}
  gap={[gap(), gap()]}
  font={{ color: color(), fontSize: fontSize(), fontWeight: "weight" }}
>
  <View style={{ height: 220 }} />
</Watermark>`,
        render: () => {
          const { token } = useToken();
          const text = signal("Ant Design NSH");
          const rotate = signal(-22);
          const fontSize = signal(16);
          const gap = signal(80);
          const color = signal("rgba(22, 119, 255, 0.18)");
          const weight = signal<WatermarkFont["fontWeight"]>("normal");
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size="middle">
                <Input
                  value={text()}
                  onChange={(e) => text.set(e.value)}
                  style={{ width: 180 }}
                  placeholder={t("水印文案", "Watermark text")}
                />
                <RadioGroup
                  optionType="button"
                  size="small"
                  value={rotate()}
                  options={[
                    { label: "-22°", value: -22 },
                    { label: "0°", value: 0 },
                    { label: "22°", value: 22 },
                  ]}
                  onChange={(v) => rotate.set(Number(v))}
                />
                <RadioGroup
                  optionType="button"
                  size="small"
                  value={fontSize()}
                  options={[
                    { label: "12px", value: 12 },
                    { label: "16px", value: 16 },
                    { label: "20px", value: 20 },
                  ]}
                  onChange={(v) => fontSize.set(Number(v))}
                />
                <RadioGroup
                  optionType="button"
                  size="small"
                  value={gap()}
                  options={[
                    { label: "50", value: 50 },
                    { label: "80", value: 80 },
                    { label: "120", value: 120 },
                  ]}
                  onChange={(v) => gap.set(Number(v))}
                />
                <RadioGroup
                  optionType="button"
                  size="small"
                  value={String(weight())}
                  options={[
                    { label: "normal", value: "normal" },
                    { label: "bold", value: "weight" },
                  ]}
                  onChange={(v) => weight.set(v as WatermarkFont["fontWeight"])}
                />
                <RadioGroup
                  optionType="button"
                  size="small"
                  value={color()}
                  options={[
                    { label: t("蓝", "Blue"), value: "rgba(22, 119, 255, 0.18)" },
                    { label: t("红", "Red"), value: "rgba(255, 77, 79, 0.18)" },
                    { label: t("绿", "Green"), value: "rgba(82, 196, 26, 0.22)" },
                  ]}
                  onChange={(v) => color.set(String(v))}
                />
              </Space>

              <Watermark
                content={text()}
                rotate={rotate()}
                gap={[gap(), gap()]}
                font={{
                  color: color(),
                  fontSize: fontSize(),
                  fontWeight: weight(),
                }}
              >
                <View
                  style={{
                    height: 210,
                    padding: 20,
                    borderRadius: token().borderRadiusLG,
                    borderWidth: token().lineWidth,
                    borderColor: token().colorBorderSecondary,
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  <Text style={{ fontSize: token().fontSizeLG, fontWeight: "600", color: token().colorTextHeading }}>
                    {t("实时水印配置预览", "Live Watermark Configuration")}
                  </Text>
                  <Text style={{ color: token().colorTextSecondary }}>
                    {`${t("角度", "Rotate")}: ${rotate()}° · ${t("字号", "Size")}: ${fontSize()}px · ${t("间距", "Gap")}: [${gap()}, ${gap()}]`}
                  </Text>
                </View>
              </Watermark>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "content", description: { zh: "水印文字内容，数组可显示多行", en: "Watermark text or array of lines" }, type: "string | string[]" },
      { name: "image", description: { zh: "图片源（优先级高于文字）", en: "Image URL (takes precedence over text)" }, type: "string" },
      { name: "font", description: { zh: "文字样式配置", en: "Font configuration" }, type: "WatermarkFont" },
      { name: "rotate", description: { zh: "旋转角度（度）", en: "Rotation angle in degrees" }, type: "number", defaultValue: "-22" },
      { name: "gap", description: { zh: "水印之间的间距 [x, y]", en: "Horizontal and vertical gap [x, y]" }, type: "[number, number]", defaultValue: "[100, 100]" },
      { name: "offset", description: { zh: "左上角偏移量 [x, y]", en: "Top-left offset [x, y]" }, type: "[number, number]", defaultValue: "[gap/2, gap/2]" },
      { name: "width", description: { zh: "单个水印宽度", en: "Width of each watermark tile" }, type: "number", defaultValue: "120" },
      { name: "height", description: { zh: "单个水印高度", en: "Height of each watermark tile" }, type: "number" },
      { name: "zIndex", description: { zh: "水印层 z-index", en: "Overlay layer z-index" }, type: "number", defaultValue: "9" },
    ],
    semantic: [
      { name: "root", description: { zh: "包含子内容与 Canvas 水印层的相对定位容器", en: "Relative container wrapping content and Canvas overlay" } },
    ],
    tokens: [
      { name: "isDark", description: { zh: "根据明暗模式自动切换默认水印透明度与色值", en: "Adjusts default watermark ink opacity for dark mode" }, type: "boolean", defaultValue: "false" },
    ],
  },
];
