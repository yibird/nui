import { cleanup, signal, Text, View, windowSize } from "nsh";
import {
  Button,
  Divider,
  Icon,
  InputNumber,
  message,
  Space,
  Switch,
  useToken,
  type MessageArgsProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

export const MESSAGE_DEMOS: DemoItemSpec[] = [
  {
    id: "message-demo-hooks",
    title: {
      zh: "Hooks 用法（推荐）",
      en: "Hooks usage (recommended)",
    },
    description: {
      zh: "通过 `message.useMessage` 创建支持读取 context 的 `contextHolder`。请注意，我们推荐通过顶层注册的方式代替 `message` 静态方法，因为静态方法无法消费上下文，因而 ConfigProvider 的数据也不会生效。",
      en: "Use `message.useMessage` to get `contextHolder` with context accessible issue. Please note that, we recommend to use top level registration instead of `message` static method, because static method cannot consume context, and ConfigProvider data will not work.",
    },
    code: `import { View } from "nsh";
import { Button, message } from "nui";

const [messageApi, ContextHolder] = message.useMessage();

<View>
  <ContextHolder />
  <Button type="primary" onClick={() => messageApi.info("Hello, Antdv Next!")}>
    Display normal message
  </Button>
</View>`,
    render: () => {
      const [messageApi, ContextHolder] = message.useMessage();
      return (
        <View style={{ alignItems: "flex-start" }}>
          <ContextHolder />
          <Button type="primary" onClick={() => messageApi.info("Hello, Antdv Next!")}>
            Display normal message
          </Button>
        </View>
      );
    },
  },
  {
    id: "message-demo-other",
    title: {
      zh: "其他类型",
      en: "Other types of message",
    },
    description: {
      zh: "包括成功、失败、警告。",
      en: "Messages of success, error and warning types.",
    },
    code: `import { View } from "nsh";
import { Button, message, Space } from "nui";

const [messageApi, ContextHolder] = message.useMessage();

<View>
  <ContextHolder />
  <Space wrap>
    <Button onClick={() => messageApi.open({ type: "success", content: "This is a success message" })}>
      Success
    </Button>
    <Button onClick={() => messageApi.open({ type: "error", content: "This is an error message" })}>
      Error
    </Button>
    <Button onClick={() => messageApi.open({ type: "warning", content: "This is a warning message" })}>
      Warning
    </Button>
  </Space>
</View>`,
    render: () => {
      const [messageApi, ContextHolder] = message.useMessage();
      return (
        <View style={{ alignItems: "flex-start" }}>
          <ContextHolder />
          <Space wrap>
            <Button
              onClick={() =>
                messageApi.open({ type: "success", content: "This is a success message" })
              }
            >
              Success
            </Button>
            <Button
              onClick={() =>
                messageApi.open({ type: "error", content: "This is an error message" })
              }
            >
              Error
            </Button>
            <Button
              onClick={() =>
                messageApi.open({ type: "warning", content: "This is a warning message" })
              }
            >
              Warning
            </Button>
          </Space>
        </View>
      );
    },
  },
  {
    id: "message-demo-duration",
    title: {
      zh: "自定义时长",
      en: "Customize duration",
    },
    description: {
      zh: "自定义时长 `10s`，默认时长为 `3s`。",
      en: "Customize message display duration from default `3s` to `10s`.",
    },
    code: `import { View } from "nsh";
import { Button, message } from "nui";

const [messageApi, ContextHolder] = message.useMessage();

<View>
  <ContextHolder />
  <Button
    onClick={() =>
      messageApi.open({
        type: "success",
        content: "This is a prompt message for success, and it will disappear in 10 seconds",
        duration: 10,
      })
    }
  >
    Customized display duration
  </Button>
</View>`,
    render: () => {
      const [messageApi, ContextHolder] = message.useMessage();
      return (
        <View style={{ alignItems: "flex-start" }}>
          <ContextHolder />
          <Button
            onClick={() =>
              messageApi.open({
                type: "success",
                content:
                  "This is a prompt message for success, and it will disappear in 10 seconds",
                duration: 10,
              })
            }
          >
            Customized display duration
          </Button>
        </View>
      );
    },
  },
  {
    id: "message-demo-stack",
    title: {
      zh: "堆叠消息",
      en: "Stacked messages",
    },
    description: {
      zh: "堆叠配置，默认关闭。超过阈值后的消息会被自动收起，可以通过 `threshold` 设置触发堆叠的数量。折叠状态下仅展示最新的消息。",
      en: "Stack configuration, disabled by default. Messages will be stacked when the amount is over `threshold`. Only the latest message is shown in the collapsed stack.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Divider, InputNumber, message, Space, Switch } from "nui";

const enabled = signal(true);
const threshold = signal(3);
const indexRef = signal(0);
const [messageApi, ContextHolder] = message.useMessage();

const openMessage = () => {
  const next = indexRef() + 1;
  indexRef.set(next);
  const isOdd = next % 2 === 1;
  messageApi.open({
    type: "info",
    content: isOdd
      ? \`Message \${next}: This is a stacked message.\`
      : \`Message \${next}: This is a slightly longer stacked message.\`,
    duration: 0,
  });
};

<View>
  <ContextHolder />
  <Space size="large" wrap>
    <Space>
      <Text>Enabled:</Text>
      <Switch checked={enabled()} onChange={(v) => enabled.set(Boolean(v))} />
    </Space>
    <Space>
      <Text>Threshold:</Text>
      <InputNumber
        value={threshold()}
        disabled={!enabled()}
        step={1}
        min={1}
        max={10}
        onChange={(v) => {
          if (typeof v === "number") threshold.set(v);
        }}
      />
    </Space>
  </Space>
  <Divider />
  <Space>
    <Button type="primary" onClick={openMessage}>Open the message box</Button>
    <Button onClick={() => messageApi.destroy()}>Destroy all</Button>
  </Space>
</View>`,
    render: () => {
      const { token } = useToken();
      const enabled = signal(true);
      const threshold = signal(3);
      const indexRef = signal(0);
      const [messageApi, ContextHolder] = message.useMessage();

      const openMessage = () => {
        const next = indexRef() + 1;
        indexRef.set(next);
        const isOdd = next % 2 === 1;
        messageApi.open({
          type: "info",
          content: isOdd
            ? `Message ${next}: This is a stacked message.`
            : `Message ${next}: This is a slightly longer stacked message.`,
          duration: 0,
        });
      };

      return (
        <View>
          <ContextHolder />
          <Space size="large" wrap>
            <Space>
              <Text style={{ color: token().colorText }}>Enabled:</Text>
              <Switch
                checked={enabled()}
                accessibilityLabel="Enable message stack"
                onChange={(v) => enabled.set(Boolean(v))}
              />
            </Space>
            <Space>
              <Text style={{ color: token().colorText }}>Threshold:</Text>
              <InputNumber
                value={threshold()}
                disabled={!enabled()}
                step={1}
                min={1}
                max={10}
                onChange={(v) => {
                  if (typeof v === "number") threshold.set(v);
                }}
              />
            </Space>
          </Space>
          <Divider />
          <Space wrap>
            <Button type="primary" onClick={openMessage}>
              Open the message box
            </Button>
            <Button onClick={() => messageApi.destroy()}>Destroy all</Button>
          </Space>
        </View>
      );
    },
  },
  {
    id: "message-demo-loading",
    title: {
      zh: "加载中",
      en: "Message with loading indicator",
    },
    description: {
      zh: "进行全局 loading，异步自行移除。",
      en: "Display a global loading indicator, which is dismissed by itself asynchronously.",
    },
    code: `import { cleanup, View } from "nsh";
import { Button, message } from "nui";

const [messageApi, ContextHolder] = message.useMessage();
let timer: ReturnType<typeof setTimeout> | null = null;
cleanup(() => {
  if (timer !== null) clearTimeout(timer);
});

const show = () => {
  const close = messageApi.open({
    type: "loading",
    content: "Action in progress..",
    duration: 0,
  });
  timer = setTimeout(() => {
    timer = null;
    close();
  }, 2500);
};

<View>
  <ContextHolder />
  <Button onClick={show}>Display a loading indicator</Button>
</View>`,
    render: () => {
      const [messageApi, ContextHolder] = message.useMessage();
      let timer: ReturnType<typeof setTimeout> | null = null;
      cleanup(() => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
      });

      const show = () => {
        if (timer !== null) clearTimeout(timer);
        const close = messageApi.open({
          type: "loading",
          content: "Action in progress..",
          duration: 0,
        });
        timer = setTimeout(() => {
          timer = null;
          close();
        }, 2500);
      };

      return (
        <View style={{ alignItems: "flex-start" }}>
          <ContextHolder />
          <Button onClick={show}>Display a loading indicator</Button>
        </View>
      );
    },
  },
  {
    id: "message-demo-thenable",
    title: {
      zh: "Promise 接口",
      en: "Promise interface",
    },
    description: {
      zh: "可以通过 then 接口在关闭后运行 callback。以上用例将在每个 message 将要结束时通过 then 显示新的 message。",
      en: "`message` provides a promise interface for `onClose`. The above example will display a new message when the old message is about to close.",
    },
    code: `import { View } from "nsh";
import { Button, message } from "nui";

const [messageApi, ContextHolder] = message.useMessage();

const show = () => {
  messageApi
    .open({
      type: "loading",
      content: "Action in progress..",
      duration: 2.5,
    })
    .then(() => message.success("Loading finished", 2.5))
    .then(() => message.info("Loading Finished ", 2.5));
};

<View>
  <ContextHolder />
  <Button onClick={show}>Display a loading indicator</Button>
</View>`,
    render: () => {
      const [messageApi, ContextHolder] = message.useMessage();
      const show = () => {
        messageApi
          .open({
            type: "loading",
            content: "Action in progress..",
            duration: 2.5,
          })
          .then(() => message.success("Loading finished", 2.5))
          .then(() => message.info("Loading Finished ", 2.5));
      };
      return (
        <View style={{ alignItems: "flex-start" }}>
          <ContextHolder />
          <Button onClick={show}>Display a loading indicator</Button>
        </View>
      );
    },
  },
  {
    id: "message-demo-custom-style",
    title: {
      zh: "自定义样式",
      en: "Customized style",
    },
    description: {
      zh: "使用 `style` 和 `class` 来定义样式。",
      en: "The `style` and `class` are available to customize Message.",
    },
    code: `import { View, windowSize } from "nsh";
import { Button, message } from "nui";

const [messageApi, ContextHolder] = message.useMessage();

<View>
  <ContextHolder />
  <Button
    onClick={() =>
      messageApi.open({
        type: "success",
        content: "This is a prompt message with custom class and style",
        class: "custom-message",
        style: {
          marginTop: Math.round((windowSize().height || 768) * 0.2),
        },
      })
    }
  >
    Customized style
  </Button>
</View>`,
    render: () => {
      const [messageApi, ContextHolder] = message.useMessage();
      return (
        <View style={{ alignItems: "flex-start" }}>
          <ContextHolder />
          <Button
            onClick={() =>
              messageApi.open({
                type: "success",
                content: "This is a prompt message with custom class and style",
                class: "custom-message",
                style: {
                  marginTop: Math.round((windowSize().height || 768) * 0.2),
                },
              })
            }
          >
            Customized style
          </Button>
        </View>
      );
    },
  },
  {
    id: "message-demo-style-class",
    title: {
      zh: "自定义语义化结构样式",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义消息的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of messages by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { View } from "nsh";
import { Button, Icon, message, Space, type MessageArgsProps } from "nui";

const [messageApi, ContextHolder] = message.useMessage();

const defaultStyles: NonNullable<MessageArgsProps["styles"]> = {
  root: {
    backgroundColor: "#f6ffed",
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: "#95de64",
    borderRadius: 16,
    boxShadow: "4px 4px 0 #d9f7be",
  },
  title: {
    color: "#237804",
    fontWeight: "600",
  },
};

const stylesFn: MessageArgsProps["styles"] = (info) => {
  if (info.props.type === "error") {
    return {
      root: {
        backgroundColor: "#fff2f0",
        borderWidth: 2,
        borderStyle: "solid",
        borderColor: "#ffccc7",
        borderRadius: 16,
        boxShadow: "4px 4px 0 #ffccc7",
      },
      title: {
        color: "#cf1322",
        fontWeight: "600",
      },
    };
  }
  return defaultStyles;
};

<View>
  <ContextHolder />
  <Space>
    <Button
      onClick={() =>
        messageApi.open({
          type: "success",
          icon: <Icon name="check-circle-filled" size={16} color="#237804" />,
          content: "This is a message with object styles",
          styles: defaultStyles,
        })
      }
    >
      Object style
    </Button>
    <Button
      type="primary"
      onClick={() =>
        messageApi.open({
          type: "error",
          icon: <Icon name="close-circle-filled" size={16} color="#cf1322" />,
          content: "This is a message with function styles",
          styles: stylesFn,
        })
      }
    >
      Function style
    </Button>
  </Space>
</View>`,
    render: () => {
      const [messageApi, ContextHolder] = message.useMessage();

      const defaultStyles = {
        root: {
          backgroundColor: "#f6ffed",
          borderWidth: 2,
          borderStyle: "solid" as const,
          borderColor: "#95de64",
          borderRadius: 16,
          boxShadow: "4px 4px 0 #d9f7be",
        },
        title: {
          color: "#237804",
          fontWeight: "600" as const,
        },
      };

      const stylesFn: MessageArgsProps["styles"] = (info) => {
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
          };
        }
        return defaultStyles;
      };

      return (
        <View style={{ alignItems: "flex-start" }}>
          <ContextHolder />
          <Space wrap>
            <Button
              onClick={() =>
                messageApi.open({
                  type: "success",
                  icon: <Icon name="check-circle-filled" size={16} color="#237804" />,
                  content: "This is a message with object styles",
                  styles: defaultStyles,
                })
              }
            >
              Object style
            </Button>
            <Button
              type="primary"
              onClick={() =>
                messageApi.open({
                  type: "error",
                  icon: <Icon name="close-circle-filled" size={16} color="#cf1322" />,
                  content: "This is a message with function styles",
                  styles: stylesFn,
                })
              }
            >
              Function style
            </Button>
          </Space>
        </View>
      );
    },
  },
  {
    id: "message-demo-update",
    title: {
      zh: "更新消息内容",
      en: "Update Message Content",
    },
    description: {
      zh: "可以通过唯一的 `key` 来更新内容。",
      en: "Update message content with unique `key`.",
    },
    code: `import { cleanup, View } from "nsh";
import { Button, message } from "nui";

const key = "updatable";
const [messageApi, ContextHolder] = message.useMessage();
let timer: ReturnType<typeof setTimeout> | null = null;
cleanup(() => {
  if (timer !== null) clearTimeout(timer);
});

const openMessage = () => {
  messageApi.open({ key, type: "loading", content: "Loading..." });
  timer = setTimeout(() => {
    timer = null;
    messageApi.open({ key, type: "success", content: "Loaded!", duration: 2 });
  }, 2500);
};

<View>
  <ContextHolder />
  <Button type="primary" onClick={openMessage}>
    Open the message box
  </Button>
</View>`,
    render: () => {
      const key = "updatable";
      const [messageApi, ContextHolder] = message.useMessage();
      let timer: ReturnType<typeof setTimeout> | null = null;
      cleanup(() => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
      });

      const openMessage = () => {
        if (timer !== null) clearTimeout(timer);
        messageApi.open({
          key,
          type: "loading",
          content: "Loading...",
        });
        timer = setTimeout(() => {
          timer = null;
          messageApi.open({
            key,
            type: "success",
            content: "Loaded!",
            duration: 2,
          });
        }, 2500);
      };

      return (
        <View style={{ alignItems: "flex-start" }}>
          <ContextHolder />
          <Button type="primary" onClick={openMessage}>
            Open the message box
          </Button>
        </View>
      );
    },
  },
  {
    id: "message-demo-info",
    title: {
      zh: "静态方法（不推荐）",
      en: "Static method (deprecated)",
    },
    description: {
      zh: "静态方法无法消费 Context，不能动态响应 ConfigProvider 提供的各项配置，启用 `layer` 时还可能导致样式异常。请优先使用 hooks 版本或者 App 组件提供的 `message` 实例。",
      en: "Static methods cannot consume Context provided by `ConfigProvider`. When enable `layer`, they may also cause style errors. Please use hooks version or `App` provided instance first.",
    },
    code: `import { Button, message } from "nui";

<Button type="primary" onClick={() => message.info("This is an info message")}>
  Static Method
</Button>`,
    render: () => (
      <View style={{ alignItems: "flex-start" }}>
        <Button type="primary" onClick={() => message.info("This is an info message")}>
          Static Method
        </Button>
      </View>
    ),
  },
];
