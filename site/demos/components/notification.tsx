import { cleanup, signal, Text, View } from "nsh";
import {
  Button,
  ConfigProvider,
  Divider,
  Flex,
  Icon,
  InputNumber,
  notification,
  Space,
  Switch,
  useNotification,
  type NotificationArgsProps,
  type NotificationPlacement,
} from "nui";
import type { DemoItemSpec } from "../../types";

const RADIUS_UP_LEFT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10a6 6 0 0 1 6-6h10"/></svg>`;
const RADIUS_UP_RIGHT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20V10a6 6 0 0 0-6-6H4"/></svg>`;
const RADIUS_BOTTOM_LEFT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v10a6 6 0 0 0 6 6h10"/></svg>`;
const RADIUS_BOTTOM_RIGHT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4v10a6 6 0 0 1-6 6H4"/></svg>`;
const BORDER_TOP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16"/><path d="M4 12h.01M12 12h.01M20 12h.01M4 20h.01M12 20h.01M20 20h.01"/></svg>`;
const BORDER_BOTTOM_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M4 4h.01M12 4h.01M20 4h.01M4 12h.01M12 12h.01M20 12h.01"/></svg>`;

export const NOTIFICATION_DEMOS: DemoItemSpec[] = [
  {
    id: "notification-demo-hooks",
    title: {
      zh: "Hooks 用法（推荐）",
      en: "Hooks usage (recommended)",
    },
    description: {
      zh: "通过 `notification.useNotification` 创建支持读取 context 的 `contextHolder`。请注意，我们推荐通过顶层注册的方式代替 `notification` 静态方法，因为静态方法无法消费上下文，因而 ConfigProvider 的数据也不会生效。",
      en: "Use `notification.useNotification` to get `contextHolder` with context accessible issue. Please note that, we recommend to use top level registration instead of `notification` static method, because static method cannot consume context, and ConfigProvider data will not work.",
    },
    code: `import { Text } from "nsh";
import { Button, Divider, Icon, Space, useNotification, type NotificationPlacement } from "nui";

const contextValue = { name: "Antdv Next" };
const [api, ContextHolder] = useNotification();

function openNotification(placement: NotificationPlacement) {
  api.info({
    title: \`Notification \${placement}\`,
    description: <Text>{\`Hello, \${contextValue.name}!\`}</Text>,
    placement,
  });
}

<>
  <ContextHolder />
  <Space>
    <Button type="primary" icon={<Icon svg={RADIUS_UP_LEFT_SVG} size={14} />} onPress={() => openNotification("topLeft")}>
      topLeft
    </Button>
    <Button type="primary" icon={<Icon svg={RADIUS_UP_RIGHT_SVG} size={14} />} onPress={() => openNotification("topRight")}>
      topRight
    </Button>
  </Space>
  <Divider />
  <Space>
    <Button type="primary" icon={<Icon svg={RADIUS_BOTTOM_LEFT_SVG} size={14} />} onPress={() => openNotification("bottomLeft")}>
      bottomLeft
    </Button>
    <Button type="primary" icon={<Icon svg={RADIUS_BOTTOM_RIGHT_SVG} size={14} />} onPress={() => openNotification("bottomRight")}>
      bottomRight
    </Button>
  </Space>
</>`,
    render: () => {
      const contextValue = { name: "Antdv Next" };
      const [api, ContextHolder] = useNotification();

      const openNotification = (placement: NotificationPlacement) => {
        api.info({
          title: `Notification ${placement}`,
          description: <Text>{`Hello, ${contextValue.name}!`}</Text>,
          placement,
        });
      };

      return (
        <>
          <ContextHolder />
          <Space>
            <Button
              type="primary"
              icon={<Icon svg={RADIUS_UP_LEFT_SVG} size={14} />}
              onPress={() => openNotification("topLeft")}
            >
              topLeft
            </Button>
            <Button
              type="primary"
              icon={<Icon svg={RADIUS_UP_RIGHT_SVG} size={14} />}
              onPress={() => openNotification("topRight")}
            >
              topRight
            </Button>
          </Space>
          <Divider />
          <Space>
            <Button
              type="primary"
              icon={<Icon svg={RADIUS_BOTTOM_LEFT_SVG} size={14} />}
              onPress={() => openNotification("bottomLeft")}
            >
              bottomLeft
            </Button>
            <Button
              type="primary"
              icon={<Icon svg={RADIUS_BOTTOM_RIGHT_SVG} size={14} />}
              onPress={() => openNotification("bottomRight")}
            >
              bottomRight
            </Button>
          </Space>
        </>
      );
    },
  },
  {
    id: "notification-demo-duration",
    title: {
      zh: "自动关闭延时",
      en: "Duration after which the notification box is closed",
    },
    description: {
      zh: "自定义通知框自动关闭的延时，默认 `4.5s`，取消自动关闭只要将该值设为 `0` 即可。",
      en: "`Duration` can be used to specify how long the notification stays open. After the duration time elapses, the notification closes automatically. If not specified, default value is 4.5 seconds. If you set the value to 0, the notification box will never close automatically.",
    },
    code: `import { Button, useNotification } from "nui";

const [api, ContextHolder] = useNotification();

function openNotification() {
  api.open({
    title: "Notification Title",
    description:
      "I will never close automatically. This is a purposely very very long description that has many many characters and words.",
    duration: 0,
  });
}

<>
  <ContextHolder />
  <Button type="primary" onPress={openNotification}>
    Open the notification box
  </Button>
</>`,
    render: () => {
      const [api, ContextHolder] = useNotification();

      const openNotification = () => {
        api.open({
          title: "Notification Title",
          description:
            "I will never close automatically. This is a purposely very very long description that has many many characters and words.",
          duration: 0,
        });
      };

      return (
        <>
          <ContextHolder />
          <Button type="primary" onPress={openNotification}>
            Open the notification box
          </Button>
        </>
      );
    },
  },
  {
    id: "notification-demo-with-icon",
    title: {
      zh: "带图标的通知",
      en: "Notification with icon",
    },
    description: {
      zh: "通知提醒框左侧有图标。",
      en: "A notification box with a icon at the left side.",
    },
    code: `import { Button, Flex, useNotification } from "nui";

const [api, ContextHolder] = useNotification();
type NotificationType = "success" | "info" | "warning" | "error";

function openNotificationWithIcon(type: NotificationType) {
  api[type]({
    title: "Notification Title",
    description:
      "This is the content of the notification. This is the content of the notification. This is the content of the notification.",
  });
}

<>
  <ContextHolder />
  <Flex gap={8} wrap>
    <Button color="green" variant="outlined" onPress={() => openNotificationWithIcon("success")}>Success</Button>
    <Button color="blue" variant="outlined" onPress={() => openNotificationWithIcon("info")}>Info</Button>
    <Button color="yellow" variant="outlined" onPress={() => openNotificationWithIcon("warning")}>Warning</Button>
    <Button color="red" variant="outlined" onPress={() => openNotificationWithIcon("error")}>Error</Button>
  </Flex>
</>`,
    render: () => {
      const [api, ContextHolder] = useNotification();
      type NotificationType = "success" | "info" | "warning" | "error";

      const openNotificationWithIcon = (type: NotificationType) => {
        api[type]({
          title: "Notification Title",
          description:
            "This is the content of the notification. This is the content of the notification. This is the content of the notification.",
        });
      };

      return (
        <>
          <ContextHolder />
          <Flex gap={8} wrap>
            <Button color="green" variant="outlined" onPress={() => openNotificationWithIcon("success")}>
              Success
            </Button>
            <Button color="blue" variant="outlined" onPress={() => openNotificationWithIcon("info")}>
              Info
            </Button>
            <Button color="yellow" variant="outlined" onPress={() => openNotificationWithIcon("warning")}>
              Warning
            </Button>
            <Button color="red" variant="outlined" onPress={() => openNotificationWithIcon("error")}>
              Error
            </Button>
          </Flex>
        </>
      );
    },
  },
  {
    id: "notification-demo-with-btn",
    title: {
      zh: "自定义操作按钮",
      en: "Custom close button",
    },
    description: {
      zh: "自定义关闭按钮的样式和文字。",
      en: "To customize the style or font of the close button.",
    },
    code: `import { Button, Space, useNotification } from "nui";

const [api, ContextHolder] = useNotification();

function openNotification() {
  const key = \`open\${Date.now()}\`;
  api.open({
    title: "Notification Title",
    description:
      'A function will be be called after the notification is closed (automatically after the "duration" time of manually).',
    key,
    onClose: () => console.log("Notification was closed."),
    actions: (
      <Space size={8}>
        <Button type="link" size="small" onPress={() => api.destroy()}>
          Destroy All
        </Button>
        <Button type="primary" size="small" onPress={() => api.destroy(key)}>
          Confirm
        </Button>
      </Space>
    ),
  });
}

<>
  <ContextHolder />
  <Button type="primary" onPress={openNotification}>
    Open the notification box
  </Button>
</>`,
    render: () => {
      const [api, ContextHolder] = useNotification();

      const close = () => {
        console.log("Notification was closed. Either the close button was clicked or duration time elapsed.");
      };

      const openNotification = () => {
        const key = `open${Date.now()}`;
        api.open({
          title: "Notification Title",
          description:
            'A function will be be called after the notification is closed (automatically after the "duration" time of manually).',
          key,
          onClose: close,
          actions: (
            <Space size={8}>
              <Button type="link" size="small" onPress={() => api.destroy()}>
                Destroy All
              </Button>
              <Button type="primary" size="small" onPress={() => api.destroy(key)}>
                Confirm
              </Button>
            </Space>
          ),
        });
      };

      return (
        <>
          <ContextHolder />
          <Button type="primary" onPress={openNotification}>
            Open the notification box
          </Button>
        </>
      );
    },
  },
  {
    id: "notification-demo-custom-icon",
    title: {
      zh: "自定义图标",
      en: "Customized icon",
    },
    description: {
      zh: "图标可以被自定义。",
      en: "The icon can be customized to any VueNode.",
    },
    code: `import { Button, Icon, useNotification } from "nui";

const [api, ContextHolder] = useNotification();

function openNotification() {
  api.open({
    title: "Notification Title",
    description:
      "This is the content of the notification. This is the content of the notification. This is the content of the notification.",
    icon: <Icon name="smile" size={24} color="#108ee9" />,
  });
}

<>
  <ContextHolder />
  <Button type="primary" onPress={openNotification}>
    Open the notification box
  </Button>
</>`,
    render: () => {
      const [api, ContextHolder] = useNotification();

      const openNotification = () => {
        api.open({
          title: "Notification Title",
          description:
            "This is the content of the notification. This is the content of the notification. This is the content of the notification.",
          icon: <Icon name="smile" size={24} color="#108ee9" />,
        });
      };

      return (
        <>
          <ContextHolder />
          <Button type="primary" onPress={openNotification}>
            Open the notification box
          </Button>
        </>
      );
    },
  },
  {
    id: "notification-demo-placement",
    title: {
      zh: "位置",
      en: "Placement",
    },
    description: {
      zh: "使用 `placement` 可以配置通知从上面、下面、左上角、右上角、左下角、右下角弹出。",
      en: "A notification box can appear from the `top` `bottom` `topLeft` `topRight` `bottomLeft` or `bottomRight` of the viewport via `placement`.",
    },
    code: `import { Button, Divider, Icon, Space, useNotification, type NotificationPlacement } from "nui";

const [api, ContextHolder] = useNotification();

function openNotification(placement: NotificationPlacement) {
  api.info({
    title: \`Notification \${placement}\`,
    description: "This is the content of the notification.",
    placement,
  });
}

<>
  <ContextHolder />
  <Space>
    <Button type="primary" onPress={() => openNotification("top")}>top</Button>
    <Button type="primary" onPress={() => openNotification("bottom")}>bottom</Button>
  </Space>
  <Divider />
  <Space>
    <Button type="primary" onPress={() => openNotification("topLeft")}>topLeft</Button>
    <Button type="primary" onPress={() => openNotification("topRight")}>topRight</Button>
  </Space>
  <Divider />
  <Space>
    <Button type="primary" onPress={() => openNotification("bottomLeft")}>bottomLeft</Button>
    <Button type="primary" onPress={() => openNotification("bottomRight")}>bottomRight</Button>
  </Space>
</>`,
    render: () => {
      const [api, ContextHolder] = useNotification();

      const openNotification = (placement: NotificationPlacement) => {
        api.info({
          title: `Notification ${placement}`,
          description: "This is the content of the notification.",
          placement,
        });
      };

      return (
        <>
          <ContextHolder />
          <Space>
            <Button type="primary" icon={<Icon svg={BORDER_TOP_SVG} size={14} />} onPress={() => openNotification("top")}>
              top
            </Button>
            <Button type="primary" icon={<Icon svg={BORDER_BOTTOM_SVG} size={14} />} onPress={() => openNotification("bottom")}>
              bottom
            </Button>
          </Space>
          <Divider />
          <Space>
            <Button type="primary" icon={<Icon svg={RADIUS_UP_LEFT_SVG} size={14} />} onPress={() => openNotification("topLeft")}>
              topLeft
            </Button>
            <Button type="primary" icon={<Icon svg={RADIUS_UP_RIGHT_SVG} size={14} />} onPress={() => openNotification("topRight")}>
              topRight
            </Button>
          </Space>
          <Divider />
          <Space>
            <Button type="primary" icon={<Icon svg={RADIUS_BOTTOM_LEFT_SVG} size={14} />} onPress={() => openNotification("bottomLeft")}>
              bottomLeft
            </Button>
            <Button type="primary" icon={<Icon svg={RADIUS_BOTTOM_RIGHT_SVG} size={14} />} onPress={() => openNotification("bottomRight")}>
              bottomRight
            </Button>
          </Space>
        </>
      );
    },
  },
  {
    id: "notification-demo-custom-style",
    title: {
      zh: "自定义样式",
      en: "Customized style",
    },
    description: {
      zh: "使用 style 和 class 来定义样式。",
      en: "The style and class are available to customize Notification.",
    },
    code: `import { Button, useNotification } from "nui";

const [api, ContextHolder] = useNotification();

function openNotification() {
  api.open({
    title: "Notification Title",
    description:
      "This is the content of the notification. This is the content of the notification. This is the content of the notification.",
    class: "custom-class",
    style: { width: 600 },
  });
}

<>
  <ContextHolder />
  <Button type="primary" onPress={openNotification}>
    Open the notification box
  </Button>
</>`,
    render: () => {
      const [api, ContextHolder] = useNotification();

      const openNotification = () => {
        api.open({
          title: "Notification Title",
          description:
            "This is the content of the notification. This is the content of the notification. This is the content of the notification.",
          class: "custom-class",
          style: {
            width: 600,
          },
        });
      };

      return (
        <>
          <ContextHolder />
          <Button type="primary" onPress={openNotification}>
            Open the notification box
          </Button>
        </>
      );
    },
  },
  {
    id: "notification-demo-update",
    title: {
      zh: "更新通知内容",
      en: "Update message content",
    },
    description: {
      zh: "可以通过唯一的 key 来更新内容。",
      en: "Update content with a unique key.",
    },
    code: `import { Button, useNotification } from "nui";

const key = "updatable";
const [api, ContextHolder] = useNotification();

function openNotification() {
  api.open({ key, title: "Notification Title", description: "description." });
  setTimeout(() => {
    api.open({ key, title: "New Title", description: "New description." });
  }, 1000);
}

<>
  <ContextHolder />
  <Button type="primary" onPress={openNotification}>
    Open the notification box
  </Button>
</>`,
    render: () => {
      const key = "updatable";
      const [api, ContextHolder] = useNotification();
      let timer: ReturnType<typeof setTimeout> | undefined;

      cleanup(() => {
        if (timer !== undefined) clearTimeout(timer);
      });

      const openNotification = () => {
        api.open({
          key,
          title: "Notification Title",
          description: "description.",
        });
        if (timer !== undefined) clearTimeout(timer);
        timer = setTimeout(() => {
          api.open({
            key,
            title: "New Title",
            description: "New description.",
          });
        }, 1000);
      };

      return (
        <>
          <ContextHolder />
          <Button type="primary" onPress={openNotification}>
            Open the notification box
          </Button>
        </>
      );
    },
  },
  {
    id: "notification-demo-stack",
    title: {
      zh: "堆叠",
      en: "Stack",
    },
    description: {
      zh: "堆叠配置，默认开启。超过 3 个以上的消息会被自动收起，可以通过 `threshold` 来设置不会被收起的最大数量。",
      en: "Stack configuration, enabled by default. More than 3 notifications will be automatically stacked, and could be changed by `threshold`.",
    },
    code: `import { signal, Text } from "nsh";
import { Button, Divider, InputNumber, Space, Switch, useNotification } from "nui";

const enabled = signal(true);
const threshold = signal(3);
const [api, ContextHolder] = useNotification();
let openKeys: string[] = [];
let seq = 0;

function openNotification() {
  const key = \`stack-\${++seq}\`;
  openKeys.push(key);
  if (enabled() && openKeys.length > threshold()) {
    const oldest = openKeys.shift();
    if (oldest) api.destroy(oldest);
  }
  api.open({
    key,
    title: "Notification Title",
    description: Array.from(
      { length: Math.round(Math.random() * 5) + 1 },
      () => "This is the content of the notification.",
    ).join("\\n"),
    duration: false,
    onClose: () => {
      openKeys = openKeys.filter((k) => k !== key);
    },
  });
}

<>
  <ContextHolder />
  <Space size="large">
    <Space>
      <Text>Enabled:</Text>
      <Switch checked={enabled()} onChange={(v) => enabled.set(Boolean(v))} />
    </Space>
    <Space>
      <Text>Threshold:</Text>
      <InputNumber
        value={threshold()}
        min={1}
        max={10}
        step={1}
        disabled={!enabled()}
        onChange={(v) => threshold.set(Number(v) || 1)}
      />
    </Space>
  </Space>
  <Divider />
  <Button type="primary" onPress={openNotification}>
    Open the notification box
  </Button>
</>`,
    render: () => {
      const enabled = signal(true);
      const threshold = signal(3);
      const [api, ContextHolder] = useNotification();
      let openKeys: string[] = [];
      let seq = 0;

      const openNotification = () => {
        const key = `stack-${++seq}`;
        openKeys.push(key);
        if (enabled()) {
          while (openKeys.length > threshold()) {
            const oldest = openKeys.shift();
            if (oldest) api.destroy(oldest);
          }
        }
        api.open({
          key,
          title: "Notification Title",
          description: Array.from(
            { length: Math.round(Math.random() * 5) + 1 },
            () => "This is the content of the notification.",
          ).join("\n"),
          duration: false,
          onClose: () => {
            openKeys = openKeys.filter((k) => k !== key);
          },
        });
      };

      return (
        <>
          <ContextHolder />
          <Space size="large" wrap>
            <Space>
              <Text>Enabled:</Text>
              <Switch checked={enabled()} onChange={(value) => enabled.set(Boolean(value))} />
            </Space>
            <Space>
              <Text>Threshold:</Text>
              <InputNumber
                value={threshold()}
                min={1}
                max={10}
                step={1}
                disabled={!enabled()}
                onChange={(value) => threshold.set(Number(value) || 1)}
              />
            </Space>
          </Space>
          <Divider />
          <View style={{ gap: 8, alignItems: "flex-start" }}>
            <Button type="primary" onPress={openNotification}>
              Open the notification box
            </Button>
            <Text style={{ fontSize: 12, color: "#8c8c8c" }}>
              NSH renders notifications vertically; when enabled, opening beyond the threshold dismisses the oldest item.
            </Text>
          </View>
        </>
      );
    },
  },
  {
    id: "notification-demo-show-with-progress",
    title: {
      zh: "显示进度条",
      en: "Show with progress",
    },
    description: {
      zh: "显示自动关闭通知框的进度条。",
      en: "Show progress bar for auto-closing notification.",
    },
    code: `import { Button, Space, useNotification } from "nui";

const [api, ContextHolder] = useNotification();

function openNotification(pauseOnHover: boolean) {
  api.open({
    title: "Notification Title",
    description:
      "This is the content of the notification. This is the content of the notification. This is the content of the notification.",
    showProgress: true,
    pauseOnHover,
  });
}

<>
  <ContextHolder />
  <Space>
    <Button type="primary" onPress={() => openNotification(true)}>Pause on hover</Button>
    <Button type="primary" onPress={() => openNotification(false)}>Don't pause on hover</Button>
  </Space>
</>`,
    render: () => {
      const [api, ContextHolder] = useNotification();

      const openNotification = (pauseOnHover: boolean) => {
        api.open({
          title: "Notification Title",
          description:
            "This is the content of the notification. This is the content of the notification. This is the content of the notification.",
          showProgress: true,
          pauseOnHover,
        });
      };

      return (
        <>
          <ContextHolder />
          <Space>
            <Button type="primary" onPress={() => openNotification(true)}>
              Pause on hover
            </Button>
            <Button type="primary" onPress={() => openNotification(false)}>
              Don't pause on hover
            </Button>
          </Space>
        </>
      );
    },
  },
  {
    id: "notification-demo-basic",
    title: {
      zh: "静态方法（不推荐）",
      en: "Static method (deprecated)",
    },
    description: {
      zh: "静态方法无法消费 Context，不能动态响应 ConfigProvider 提供的各项配置，启用 `layer` 时还可能导致样式异常。请优先使用 hooks 版本或者 App 组件提供的 `notification` 实例。",
      en: "Static methods cannot consume Context provided by `ConfigProvider`. When enable `layer`, they may also cause style errors. Please use hooks version or `App` provided instance first.",
    },
    code: `import { Button, notification } from "nui";

function openNotification() {
  notification.open({
    title: "Notification Title",
    description:
      "This is the content of the notification. This is the content of the notification. This is the content of the notification.",
    onClick: () => console.log("Notification Clicked!"),
  });
}

<Button type="primary" onPress={openNotification}>
  Open the notification box
</Button>`,
    render: () => {
      const openNotification = () => {
        notification.open({
          title: "Notification Title",
          description:
            "This is the content of the notification. This is the content of the notification. This is the content of the notification.",
          onClick: () => {
            console.log("Notification Clicked!");
          },
        });
      };

      return (
        <Button type="primary" onPress={openNotification}>
          Open the notification box
        </Button>
      );
    },
  },
  {
    id: "notification-demo-progress-color",
    title: {
      zh: "自定义进度条颜色",
      en: "Customize progress bar color",
    },
    description: {
      zh: "通过配置组件 token 来自定义进度条颜色。",
      en: "Customize the progress bar color by configuring the component token.",
    },
    code: `import { Button, ConfigProvider, useNotification } from "nui";

const [api, ContextHolder] = useNotification();

<ConfigProvider theme={{ token: { colorPrimary: "#6253e1" } }}>
  <ContextHolder />
  <Button
    type="primary"
    style={{ backgroundColor: "#6253e1", borderColor: "transparent" }}
    onPress={() =>
      api.open({
        title: "Customize progress bar color",
        description: "You can use component token to customize the progress bar color",
        showProgress: true,
        duration: 20,
      })
    }
  >
    Show custom progress color
  </Button>
</ConfigProvider>`,
    render: () => {
      const [api, ContextHolder] = useNotification();

      const openNotification = () => {
        api.open({
          title: "Customize progress bar color",
          description: "You can use component token to customize the progress bar color",
          showProgress: true,
          duration: 20,
        });
      };

      return (
        <ConfigProvider theme={{ token: { colorPrimary: "#6253e1" } }}>
          <ContextHolder />
          <Button
            type="primary"
            style={{ backgroundColor: "#6253e1", borderColor: "transparent" }}
            onPress={openNotification}
          >
            Show custom progress color
          </Button>
        </ConfigProvider>
      );
    },
  },
  {
    id: "notification-demo-style-class",
    title: {
      zh: "自定义语义化结构样式",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义通知的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Notification by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Button, Icon, Space, useNotification, type NotificationArgsProps } from "nui";

const [api, ContextHolder] = useNotification();

const defaultStyles: NotificationArgsProps["styles"] = {
  root: {
    backgroundColor: "#f6ffed",
    borderWidth: 2,
    borderColor: "#95de64",
    borderRadius: 16,
    boxShadow: "4px 4px 0 #d9f7be",
  },
  title: { color: "#237804", fontWeight: "600" },
  description: { color: "#3f6600" },
};

const styleFn: NotificationArgsProps["styles"] = (info) => {
  if (info.props.type === "error") {
    return {
      root: {
        backgroundColor: "#fff2f0",
        borderWidth: 2,
        borderColor: "#ffccc7",
        borderRadius: 16,
        boxShadow: "4px 4px 0 #ffccc7",
      },
      title: { color: "#cf1322", fontWeight: "600" },
      description: { color: "#5c0011" },
    };
  }
  return defaultStyles;
};`,
    render: () => {
      const [api, ContextHolder] = useNotification();

      const defaultStyles = {
        root: {
          backgroundColor: "#f6ffed",
          borderWidth: 2,
          borderColor: "#95de64",
          borderRadius: 16,
          boxShadow: "4px 4px 0 #d9f7be",
        },
        title: {
          color: "#237804",
          fontWeight: "600" as const,
        },
        description: {
          color: "#3f6600",
        },
      };

      const styleFn: NotificationArgsProps["styles"] = (info) => {
        if (info.props.type === "error") {
          return {
            root: {
              ...defaultStyles.root,
              backgroundColor: "#fff2f0",
              borderColor: "#ffccc7",
              boxShadow: "4px 4px 0 #ffccc7",
            },
            title: {
              color: "#cf1322",
              fontWeight: "600",
            },
            description: {
              color: "#5c0011",
            },
          };
        }
        return defaultStyles;
      };

      const sharedProps = {
        title: "Notification Title",
        description: "This is a notification description.",
        duration: false as const,
      };

      return (
        <>
          <ContextHolder />
          <Space>
            <Button
              type="primary"
              onPress={() =>
                api.info({
                  ...sharedProps,
                  icon: <Icon name="info-circle-filled" size={24} color="#237804" />,
                  styles: defaultStyles,
                })
              }
            >
              Default Notification
            </Button>
            <Button
              onPress={() =>
                api.error({
                  ...sharedProps,
                  type: "error",
                  icon: <Icon name="close-circle-filled" size={24} color="#cf1322" />,
                  styles: styleFn,
                })
              }
            >
              Error Notification
            </Button>
          </Space>
        </>
      );
    },
  },
];
