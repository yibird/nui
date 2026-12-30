import { Animated, cleanup, createAnimatedValue, signal, Text, View } from "nsh";
import {
  Alert,
  Button,
  ConfigProvider,
  Flex,
  Icon,
  Switch,
  useToken,
  type AlertProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

export const ALERT_DEMOS: DemoItemSpec[] = [
  {
    id: "alert-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "最简单的用法，适用于简短的警告提示。",
      en: "The simplest usage for short messages.",
    },
    code: `import { Alert } from "nui";

<Alert title="Success Text" type="success" />`,
    render: () => <Alert title="Success Text" type="success" />,
  },
  {
    id: "alert-demo-style",
    title: {
      zh: "更多类型",
      en: "More types",
    },
    description: {
      zh: "共有四种样式 `success`、`info`、`warning`、`error`。",
      en: "There are 4 types of Alert: `success`, `info`, `warning`, `error`.",
    },
    code: `import { Flex } from "nui";
import { Alert } from "nui";

<Flex vertical gap={16}>
  <Alert title="Success Text" type="success" />
  <Alert title="Info Text" type="info" />
  <Alert title="Warning Text" type="warning" />
  <Alert title="Error Text" type="error" />
</Flex>`,
    render: () => (
      <Flex vertical gap={16}>
        <Alert title="Success Text" type="success" />
        <Alert title="Info Text" type="info" />
        <Alert title="Warning Text" type="warning" />
        <Alert title="Error Text" type="error" />
      </Flex>
    ),
  },
  {
    id: "alert-demo-filled",
    title: {
      zh: "无边框",
      en: "Filled",
    },
    description: {
      zh: "通过 `variant=\"filled\"` 隐藏边框。",
      en: "Hide the border with `variant=\"filled\"`.",
    },
    code: `import { Alert } from "nui";

<Alert title="Info Text" type="info" variant="filled" />`,
    render: () => <Alert title="Info Text" type="info" variant="filled" />,
  },
  {
    id: "alert-demo-closable",
    title: {
      zh: "可关闭",
      en: "Closable",
    },
    description: {
      zh: "显示关闭按钮，点击可关闭警告提示。",
      en: "To show close button.",
    },
    code: `import { Alert, Flex } from "nui";

function onClose() {
  console.log("I was closed.");
}

<Flex vertical gap={16}>
  <Alert
    title="Warning Title"
    type="warning"
    closable={{ "aria-label": "close" }}
    onClose={onClose}
  />
  <Alert
    title="Success Title"
    type="success"
    closable={{ "aria-label": "close" }}
    onClose={onClose}
  />
  <Alert
    title="Info Title"
    type="info"
    closable={{ "aria-label": "close" }}
    onClose={onClose}
  />
  <Alert
    title="Error Title"
    type="error"
    closable={{ "aria-label": "close" }}
    onClose={onClose}
  />
</Flex>`,
    render: () => {
      const onClose = () => {
        console.log("I was closed.");
      };
      return (
        <Flex vertical gap={16}>
          <Alert
            title="Warning Title"
            type="warning"
            closable={{ "aria-label": "close" }}
            onClose={onClose}
          />
          <Alert
            title="Success Title"
            type="success"
            closable={{ "aria-label": "close" }}
            onClose={onClose}
          />
          <Alert
            title="Info Title"
            type="info"
            closable={{ "aria-label": "close" }}
            onClose={onClose}
          />
          <Alert
            title="Error Title"
            type="error"
            closable={{ "aria-label": "close" }}
            onClose={onClose}
          />
        </Flex>
      );
    },
  },
  {
    id: "alert-demo-description",
    title: {
      zh: "含辅助性文字",
      en: "Description",
    },
    description: {
      zh: "含有辅助性文字介绍的警告提示。",
      en: "Additional description for alert message.",
    },
    code: `import { Alert, Flex } from "nui";

<Flex vertical gap={16}>
  <Alert
    title="Success Text"
    description="Success Description Success Description Success Description"
    type="success"
  />
  <Alert
    title="Info Text"
    description="Info Description Info Description Info Description Info Description"
    type="info"
  />
  <Alert
    title="Warning Text"
    description="Warning Description Warning Description Warning Description Warning Description"
    type="warning"
  />
  <Alert
    title="Error Text"
    description="Error Description Error Description Error Description Error Description"
    type="error"
  />
</Flex>`,
    render: () => (
      <Flex vertical gap={16}>
        <Alert
          title="Success Text"
          description="Success Description Success Description Success Description"
          type="success"
        />
        <Alert
          title="Info Text"
          description="Info Description Info Description Info Description Info Description"
          type="info"
        />
        <Alert
          title="Warning Text"
          description="Warning Description Warning Description Warning Description Warning Description"
          type="warning"
        />
        <Alert
          title="Error Text"
          description="Error Description Error Description Error Description Error Description"
          type="error"
        />
      </Flex>
    ),
  },
  {
    id: "alert-demo-icon",
    title: {
      zh: "图标",
      en: "Icon",
    },
    description: {
      zh: "可口的图标让信息类型更加醒目。",
      en: "A relevant icon will make information clearer and more friendly.",
    },
    code: `import { Alert, Flex } from "nui";

<Flex vertical gap={16}>
  <Alert title="Success Tips" type="success" showIcon />
  <Alert title="Informational Notes" type="info" showIcon />
  <Alert title="Warning" type="warning" showIcon closable />
  <Alert title="Error" type="error" showIcon />
  <Alert
    title="Success Tips"
    description="Detailed description and advice about successful copywriting."
    type="success"
    showIcon
  />
  <Alert
    title="Informational Notes"
    description="Additional description and information about copywriting."
    type="info"
    showIcon
  />
  <Alert
    title="Warning"
    description="This is a warning notice about copywriting."
    type="warning"
    showIcon
    closable
  />
  <Alert
    title="Error"
    description="This is an error message about copywriting."
    type="error"
    showIcon
  />
</Flex>`,
    render: () => (
      <Flex vertical gap={16}>
        <Alert title="Success Tips" type="success" showIcon />
        <Alert title="Informational Notes" type="info" showIcon />
        <Alert title="Warning" type="warning" showIcon closable />
        <Alert title="Error" type="error" showIcon />
        <Alert
          title="Success Tips"
          description="Detailed description and advice about successful copywriting."
          type="success"
          showIcon
        />
        <Alert
          title="Informational Notes"
          description="Additional description and information about copywriting."
          type="info"
          showIcon
        />
        <Alert
          title="Warning"
          description="This is a warning notice about copywriting."
          type="warning"
          showIcon
          closable
        />
        <Alert
          title="Error"
          description="This is an error message about copywriting."
          type="error"
          showIcon
        />
      </Flex>
    ),
  },
  {
    id: "alert-demo-banner",
    title: {
      zh: "顶部公告",
      en: "Banner",
    },
    description: {
      zh: "页面顶部通告形式，默认有图标且 `type` 为 'warning'。",
      en: "Display Alert as a banner at top of page.",
    },
    code: `import { Alert, Flex } from "nui";

<Flex vertical gap={16}>
  <Alert title="Warning text" banner />
  <Alert
    title="Very long warning text warning text text text text text text text"
    banner
    closable
  />
  <Alert showIcon={false} title="Warning text without icon" banner />
  <Alert type="error" title="Error text" banner />
</Flex>`,
    render: () => (
      <Flex vertical gap={16}>
        <Alert title="Warning text" banner />
        <Alert
          title="Very long warning text warning text text text text text text text"
          banner
          closable
        />
        <Alert showIcon={false} title="Warning text without icon" banner />
        <Alert type="error" title="Error text" banner />
      </Flex>
    ),
  },
  {
    id: "alert-demo-loop-banner",
    title: {
      zh: "轮播公告",
      en: "Loop Banner",
    },
    description: {
      zh: "通过 CSS 动画实现轮播通知栏。",
      en: "Use CSS animation to create a loop banner.",
    },
    code: `import { Animated, cleanup, createAnimatedValue, signal, Text, View } from "nsh";
import { Alert } from "nui";

const progress = createAnimatedValue(0);
const containerWidth = signal(360);
const textWidth = signal(420);
let anim = Animated.loop(
  Animated.timing(progress, { toValue: 1, duration: 12000, easing: "linear" }),
);
anim.start();
cleanup(() => anim.stop());

<Alert
  banner
  title={
    <View
      style={{ overflow: "hidden", width: "100%" }}
      onLayout={(e) => {
        if (e.bounds.size.width > 0) containerWidth.set(e.bounds.size.width);
      }}
      onMouseEnter={() => anim.stop()}
      onMouseLeave={() => {
        anim = Animated.loop(
          Animated.timing(progress, { toValue: 1, duration: 12000, easing: "linear" }),
        );
        anim.start();
      }}
    >
      <View
        onLayout={(e) => {
          if (e.bounds.size.width > 0) textWidth.set(e.bounds.size.width);
        }}
        style={{
          alignSelf: "flex-start",
          transform: [
            {
              translateX: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [containerWidth(), -textWidth()],
              }),
            },
          ],
        }}
      >
        <Text style={{ numberOfLines: 1 }}>
          I can be a NSH component, multiple components, or just some text.
        </Text>
      </View>
    </View>
  }
/>`,
    render: () => {
      const { token } = useToken();
      const progress = createAnimatedValue(0);
      const containerWidth = signal(360);
      const textWidth = signal(420);
      let paused = false;

      const startLoop = () => {
        const anim = Animated.loop(
          Animated.sequence([
            Animated.timing(progress, { toValue: 0, duration: 0 }),
            Animated.timing(progress, { toValue: 1, duration: 12000, easing: "linear" }),
          ]),
        );
        anim.start();
        return anim;
      };

      let currentAnim = token().motion !== false ? startLoop() : null;
      cleanup(() => {
        currentAnim?.stop();
        currentAnim = null;
      });

      const handleMouseEnter = () => {
        paused = true;
        currentAnim?.stop();
      };

      const handleMouseLeave = () => {
        if (!paused || token().motion === false) return;
        paused = false;
        currentAnim?.stop();
        currentAnim = startLoop();
      };

      return (
        <Alert
          banner
          title={
            <View
              style={{ overflow: "hidden", width: "100%" }}
              onLayout={(e) => {
                if (e.bounds.size.width > 0) containerWidth.set(e.bounds.size.width);
              }}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <View
                onLayout={(e) => {
                  if (e.bounds.size.width > 0) textWidth.set(e.bounds.size.width);
                }}
                style={{
                  alignSelf: "flex-start",
                  transform: [
                    {
                      translateX: progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [containerWidth(), -textWidth()],
                      }),
                    },
                  ],
                }}
              >
                <Text
                  style={{
                    color: token().colorText,
                    fontSize: token().fontSize,
                    numberOfLines: 1,
                  }}
                >
                  I can be a NSH component, multiple components, or just some text.
                </Text>
              </View>
            </View>
          }
        />
      );
    },
  },
  {
    id: "alert-demo-smooth-closed",
    title: {
      zh: "平滑卸载",
      en: "Smoothly Unmount",
    },
    description: {
      zh: "平滑、自然的卸载提示。",
      en: "Smoothly unmount Alert upon close.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Alert, Switch } from "nui";

const visible = signal(true);

<View style={{ gap: 12, alignItems: "flex-start" }}>
  <If when={visible()}>
    <Alert
      title="Alert Message Text"
      type="success"
      closable
      afterClose={() => visible.set(false)}
    />
  </If>
  <Text>click the close button to see the effect</Text>
  <Switch
    checked={visible()}
    accessibilityLabel="Alert visibility"
    disabled={visible()}
    onChange={(checked) => visible.set(Boolean(checked))}
  />
</View>`,
    render: () => {
      const { token } = useToken();
      const visible = signal(true);
      return (
        <View style={{ gap: 12, alignItems: "flex-start" }}>
          <If when={visible()}>
            <Alert
              title="Alert Message Text"
              type="success"
              closable
              afterClose={() => visible.set(false)}
              style={{ width: "100%" }}
            />
          </If>
          <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
            click the close button to see the effect
          </Text>
          <Switch
            checked={visible()}
            accessibilityLabel="Alert visibility"
            disabled={visible()}
            onChange={(checked) => visible.set(Boolean(checked))}
          />
        </View>
      );
    },
  },
  {
    id: "alert-demo-custom-icon",
    title: {
      zh: "自定义图标",
      en: "Custom Icon",
    },
    description: {
      zh: "可口的图标让信息类型更加醒目。",
      en: "A relevant icon makes information clearer and more friendly.",
    },
    code: `import { Alert, Flex, Icon } from "nui";

<Flex vertical gap={16}>
  <Alert icon={<Icon name="smile" size={14} />} title="showIcon = false" type="success" />
  <Alert icon={<Icon name="smile" size={14} />} title="Success Tips" type="success" showIcon />
  <Alert icon={<Icon name="smile" size={14} />} title="Informational Notes" type="info" showIcon />
  <Alert icon={<Icon name="smile" size={14} />} title="Warning" type="warning" showIcon />
  <Alert icon={<Icon name="smile" size={14} />} title="Error" type="error" showIcon />
  <Alert
    icon={<Icon name="smile" size={24} />}
    title="Success Tips"
    description="Detailed description and advice about successful copywriting."
    type="success"
    showIcon
  />
  <Alert
    icon={<Icon name="smile" size={24} />}
    title="Informational Notes"
    description="Additional description and information about copywriting."
    type="info"
    showIcon
  />
  <Alert
    icon={<Icon name="smile" size={24} />}
    title="Warning"
    description="This is a warning notice about copywriting."
    type="warning"
    showIcon
  />
  <Alert
    icon={<Icon name="smile" size={24} />}
    title="Error"
    description="This is an error message about copywriting."
    type="error"
    showIcon
  />
</Flex>`,
    render: () => {
      const { token } = useToken();
      return (
        <Flex vertical gap={16}>
          <Alert
            icon={<Icon name="smile" size={14} color={token().colorSuccess} />}
            title="showIcon = false"
            type="success"
          />
          <Alert
            icon={<Icon name="smile" size={14} color={token().colorSuccess} />}
            title="Success Tips"
            type="success"
            showIcon
          />
          <Alert
            icon={<Icon name="smile" size={14} color={token().colorInfo} />}
            title="Informational Notes"
            type="info"
            showIcon
          />
          <Alert
            icon={<Icon name="smile" size={14} color={token().colorWarning} />}
            title="Warning"
            type="warning"
            showIcon
          />
          <Alert
            icon={<Icon name="smile" size={14} color={token().colorError} />}
            title="Error"
            type="error"
            showIcon
          />
          <Alert
            icon={<Icon name="smile" size={24} color={token().colorSuccess} />}
            title="Success Tips"
            description="Detailed description and advice about successful copywriting."
            type="success"
            showIcon
          />
          <Alert
            icon={<Icon name="smile" size={24} color={token().colorInfo} />}
            title="Informational Notes"
            description="Additional description and information about copywriting."
            type="info"
            showIcon
          />
          <Alert
            icon={<Icon name="smile" size={24} color={token().colorWarning} />}
            title="Warning"
            description="This is a warning notice about copywriting."
            type="warning"
            showIcon
          />
          <Alert
            icon={<Icon name="smile" size={24} color={token().colorError} />}
            title="Error"
            description="This is an error message about copywriting."
            type="error"
            showIcon
          />
        </Flex>
      );
    },
  },
  {
    id: "alert-demo-action",
    title: {
      zh: "自定义操作",
      en: "Custom action",
    },
    description: {
      zh: "可以在右上角自定义操作项。",
      en: "Custom action.",
    },
    code: `import { Alert, Button, Flex } from "nui";

<Flex vertical gap={16}>
  <Alert
    title="Success Tips"
    type="success"
    showIcon
    closable
    action={<Button type="text" size="small">UNDO</Button>}
  />
  <Alert
    title="Error Text"
    showIcon
    description="Error Description Error Description Error Description Error Description"
    type="error"
    action={<Button size="small" danger>Detail</Button>}
  />
  <Alert
    title="Warning Text"
    type="warning"
    closable
    action={<Button size="small" type="text">Done</Button>}
  />
  <Alert
    title="Info Text"
    description="Info Description Info Description Info Description Info Description"
    type="info"
    closable
    action={
      <Flex vertical gap="small" style={{ minWidth: 80 }}>
        <Button size="small" type="primary" block>Accept</Button>
        <Button size="small" danger ghost block>Decline</Button>
      </Flex>
    }
  />
</Flex>`,
    render: () => (
      <Flex vertical gap={16}>
        <Alert
          title="Success Tips"
          type="success"
          showIcon
          closable
          action={
            <Button type="text" size="small">
              UNDO
            </Button>
          }
        />
        <Alert
          title="Error Text"
          showIcon
          description="Error Description Error Description Error Description Error Description"
          type="error"
          action={
            <Button size="small" danger>
              Detail
            </Button>
          }
        />
        <Alert
          title="Warning Text"
          type="warning"
          closable
          action={
            <Button size="small" type="text">
              Done
            </Button>
          }
        />
        <Alert
          title="Info Text"
          description="Info Description Info Description Info Description Info Description"
          type="info"
          closable
          action={
            <Flex vertical gap="small" style={{ minWidth: 80 }}>
              <Button size="small" type="primary" block>
                Accept
              </Button>
              <Button size="small" danger ghost block>
                Decline
              </Button>
            </Flex>
          }
        />
      </Flex>
    ),
  },
  {
    id: "alert-demo-component-token",
    title: {
      zh: "组件 Token",
      en: "Component Token",
    },
    description: {
      zh: "自定义组件 Token。",
      en: "Custom component token.",
    },
    code: `import { Alert, ConfigProvider, Icon } from "nui";

<ConfigProvider
  theme={{
    components: {
      Alert: {
        withDescriptionIconSize: 32,
        withDescriptionPadding: 16,
      },
    },
  }}
>
  <Alert
    icon={<Icon name="smile" size={32} />}
    title="Success Tips"
    description="Detailed description and advice about successful copywriting."
    type="success"
    showIcon
  />
</ConfigProvider>`,
    render: () => {
      const { token } = useToken();
      return (
        <ConfigProvider
          theme={{
            components: {
              Alert: {
                withDescriptionIconSize: 32,
                withDescriptionPadding: 16,
              },
            },
          }}
        >
          <Alert
            icon={<Icon name="smile" size={32} color={token().colorSuccess} />}
            title="Success Tips"
            description="Detailed description and advice about successful copywriting."
            type="success"
            showIcon
            styles={{
              root: { paddingVertical: 16, paddingHorizontal: 16 },
            }}
          />
        </ConfigProvider>
      );
    },
  },
  {
    id: "alert-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Alert 的 [语义化结构](#semantic-dom) 样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Alert by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Alert, Button, Flex, useToken, type AlertProps } from "nui";

const { token } = useToken();

const classes: AlertProps["classes"] = {
  root: "demo-alert-root",
};

const stylesObject: AlertProps["styles"] = {
  root: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: token().colorBorder,
    borderRadius: token().borderRadius,
    padding: token().paddingXS,
  },
  icon: { width: 20, height: 20 },
  title: { fontWeight: "500" },
};

const stylesFn: AlertProps["styles"] = (info) => {
  if (info?.props?.type === "success") {
    return {
      root: {
        borderWidth: 2,
        borderStyle: "dashed",
        borderRadius: token().borderRadius,
        padding: token().paddingXS,
        backgroundColor: "rgba(82, 196, 26, 0.1)",
        borderColor: "#b7eb8f",
      },
      icon: { width: 20, height: 20 },
    };
  }
  return {};
};

<Flex vertical gap="small">
  <Alert
    title="Object styles"
    type="info"
    showIcon
    classes={classes}
    styles={stylesObject}
    action={<Button size="small">Action</Button>}
  />
  <Alert
    title="Function styles"
    type="success"
    showIcon
    classes={classes}
    styles={stylesFn}
  />
</Flex>`,
    render: () => {
      const { token } = useToken();
      const classes: AlertProps["classes"] = {
        root: "demo-alert-root",
      };
      const stylesObject: AlertProps["styles"] = {
        root: {
          borderWidth: 2,
          borderStyle: "dashed",
          borderColor: token().colorBorder,
          borderRadius: token().borderRadius,
          padding: token().paddingXS,
        },
        icon: {
          transform: [{ scale: 1.15 }],
        },
        title: {
          fontWeight: "500",
        },
      };
      const stylesFn: AlertProps["styles"] = (info) => {
        if (info?.props?.type === "success") {
          return {
            root: {
              borderWidth: 2,
              borderStyle: "dashed",
              borderRadius: token().borderRadius,
              padding: token().paddingXS,
              backgroundColor: "rgba(82, 196, 26, 0.1)",
              borderColor: "#b7eb8f",
            },
            icon: {
              transform: [{ scale: 1.15 }],
            },
          };
        }
        if (info?.props?.type === "warning") {
          return {
            root: {
              backgroundColor: "rgba(250, 173, 20, 0.1)",
              borderColor: "#ffe58f",
            },
          };
        }
        return {};
      };

      return (
        <Flex vertical gap="small">
          <Alert
            title="Object styles"
            type="info"
            showIcon
            classes={classes}
            styles={stylesObject}
            action={<Button size="small">Action</Button>}
          />
          <Alert
            title="Function styles"
            type="success"
            showIcon
            classes={classes}
            styles={stylesFn}
          />
        </Flex>
      );
    },
  },
];
