import { cleanup, Scroll, signal, Text, View } from "nsh";
import {
  Button,
  Flex,
  Icon,
  Popconfirm,
  Switch,
  useMessage,
  type PopconfirmProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

export const POPCONFIRM_DEMOS: DemoItemSpec[] = [
  {
    id: "popconfirm-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "最简单的用法，支持确认标题和描述。",
      en: "The basic example supports the title and description props of confirmation.",
    },
    code: `import { Button, Popconfirm, useMessage } from "nui";

const [messageApi, ContextHolder] = useMessage();

<>
  <ContextHolder />
  <Popconfirm
    title="Delete the task"
    description="Are you sure to delete this task?"
    okText="Yes"
    cancelText="No"
    onConfirm={() => messageApi.success("Click on Yes")}
    onCancel={() => messageApi.error("Click on No")}
  >
    <Button danger>Delete</Button>
  </Popconfirm>
</>`,
    render: () => {
      const [messageApi, ContextHolder] = useMessage();

      const confirm = () => {
        messageApi.success("Click on Yes");
      };

      const cancel = () => {
        messageApi.error("Click on No");
      };

      return (
        <>
          <ContextHolder />
          <Popconfirm
            title="Delete the task"
            description="Are you sure to delete this task?"
            okText="Yes"
            cancelText="No"
            onConfirm={confirm}
            onCancel={cancel}
          >
            <Button danger>Delete</Button>
          </Popconfirm>
        </>
      );
    },
  },
  {
    id: "popconfirm-demo-locale",
    title: {
      zh: "国际化",
      en: "Locale text",
    },
    description: {
      zh: "使用 `okText` 和 `cancelText` 自定义按钮文字。",
      en: "Set `okText` and `cancelText` props to customize the button's labels.",
    },
    code: `import { Button, Popconfirm } from "nui";

<Popconfirm
  title="Delete the task"
  description="Are you sure to delete this task?"
  okText="Yes"
  cancelText="No"
>
  <Button danger>Delete</Button>
</Popconfirm>`,
    render: () => (
      <Popconfirm
        title="Delete the task"
        description="Are you sure to delete this task?"
        okText="Yes"
        cancelText="No"
      >
        <Button danger>Delete</Button>
      </Popconfirm>
    ),
  },
  {
    id: "popconfirm-demo-placement",
    title: {
      zh: "位置",
      en: "Placement",
    },
    description: {
      zh: "位置有十二个方向。如需箭头指向目标元素中心，可以设置 `arrow` 并指定 `pointAtCenter: true`。",
      en: "There are 12 `placement` options available. Set `arrow` with `pointAtCenter: true` if you want the arrow to point at the center of target.",
    },
    code: `import { Button, Flex, Popconfirm } from "nui";

const title = "Are you sure to delete this task?";
const description = "Delete the task";
const buttonWidth = 80;
const btnStyle = { width: buttonWidth, margin: 4 };

<Flex vertical justify="center" align="center">
  <Flex justify="center" align="center">
    <Popconfirm placement="topLeft" title={title} description={description} okText="Yes" cancelText="No">
      <Button style={btnStyle}>TL</Button>
    </Popconfirm>
    <Popconfirm placement="top" title={title} description={description} okText="Yes" cancelText="No">
      <Button style={btnStyle}>Top</Button>
    </Popconfirm>
    <Popconfirm placement="topRight" title={title} description={description} okText="Yes" cancelText="No">
      <Button style={btnStyle}>TR</Button>
    </Popconfirm>
  </Flex>
  {/* leftTop/left/leftBottom and rightTop/right/rightBottom */}
  {/* bottomLeft/bottom/bottomRight */}
</Flex>`,
    render: () => {
      const title = "Are you sure to delete this task?";
      const description = "Delete the task";
      const buttonWidth = 80;
      const btnStyle = { width: buttonWidth, margin: 4 };

      return (
        <Flex vertical justify="center" align="center">
          <Flex justify="center" align="center" wrap>
            <Popconfirm placement="topLeft" title={title} description={description} okText="Yes" cancelText="No">
              <Button style={btnStyle}>TL</Button>
            </Popconfirm>
            <Popconfirm placement="top" title={title} description={description} okText="Yes" cancelText="No">
              <Button style={btnStyle}>Top</Button>
            </Popconfirm>
            <Popconfirm placement="topRight" title={title} description={description} okText="Yes" cancelText="No">
              <Button style={btnStyle}>TR</Button>
            </Popconfirm>
          </Flex>
          <Flex style={{ width: buttonWidth * 5 + 32, maxWidth: "100%" }} justify="space-between" align="center">
            <Flex align="center" vertical>
              <Popconfirm placement="leftTop" title={title} description={description} okText="Yes" cancelText="No">
                <Button style={btnStyle}>LT</Button>
              </Popconfirm>
              <Popconfirm placement="left" title={title} description={description} okText="Yes" cancelText="No">
                <Button style={btnStyle}>Left</Button>
              </Popconfirm>
              <Popconfirm placement="leftBottom" title={title} description={description} okText="Yes" cancelText="No">
                <Button style={btnStyle}>LB</Button>
              </Popconfirm>
            </Flex>
            <Flex align="center" vertical>
              <Popconfirm placement="rightTop" title={title} description={description} okText="Yes" cancelText="No">
                <Button style={btnStyle}>RT</Button>
              </Popconfirm>
              <Popconfirm placement="right" title={title} description={description} okText="Yes" cancelText="No">
                <Button style={btnStyle}>Right</Button>
              </Popconfirm>
              <Popconfirm placement="rightBottom" title={title} description={description} okText="Yes" cancelText="No">
                <Button style={btnStyle}>RB</Button>
              </Popconfirm>
            </Flex>
          </Flex>
          <Flex justify="center" align="center" wrap>
            <Popconfirm placement="bottomLeft" title={title} description={description} okText="Yes" cancelText="No">
              <Button style={btnStyle}>BL</Button>
            </Popconfirm>
            <Popconfirm placement="bottom" title={title} description={description} okText="Yes" cancelText="No">
              <Button style={btnStyle}>Bottom</Button>
            </Popconfirm>
            <Popconfirm placement="bottomRight" title={title} description={description} okText="Yes" cancelText="No">
              <Button style={btnStyle}>BR</Button>
            </Popconfirm>
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "popconfirm-demo-shift",
    title: {
      zh: "贴边偏移",
      en: "Auto Shift",
    },
    description: {
      zh: "当 Popconfirm 贴边时，自动偏移并且调整箭头位置。当超出过多时，则一同滚出屏幕。",
      en: "Auto adjust Popup and arrow position when Popconfirm is close to the edge of the screen. Will be out of screen when exceed limitation.",
    },
    code: `import { Scroll, View } from "nsh";
import { Button, Popconfirm } from "nui";

<Scroll style={{ height: 180 }}>
  <View style={{ height: 320, alignItems: "center", justifyContent: "center" }}>
    <Popconfirm title="Thanks for using antd. Have a nice day !">
      <Button type="primary">Scroll The Window</Button>
    </Popconfirm>
  </View>
</Scroll>`,
    render: () => {
      const open = signal(false);

      return (
        <Scroll
          style={{
            height: 180,
            borderWidth: 1,
            borderColor: "#f0f0f0",
            borderRadius: 8,
          }}
        >
          <View
            style={{
              height: 360,
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: 16,
            }}
          >
            <Popconfirm
              title="Thanks for using antd. Have a nice day !"
              open={open()}
              onOpenChange={(next) => open.set(next)}
            >
              <Button type="primary">Scroll The Window</Button>
            </Popconfirm>
            <Text style={{ fontSize: 12, color: "#8c8c8c" }}>
              Click the button and scroll to observe floating alignment near viewport edges.
            </Text>
          </View>
        </Scroll>
      );
    },
  },
  {
    id: "popconfirm-demo-dynamic-trigger",
    title: {
      zh: "条件触发",
      en: "Conditional trigger",
    },
    description: {
      zh: "可以判断是否需要弹出。",
      en: "Make it pop up under some conditions.",
    },
    code: `import { signal, Text } from "nsh";
import { Button, Flex, Popconfirm, Switch, useMessage } from "nui";

const [messageApi, ContextHolder] = useMessage();
const open = signal(false);
const condition = signal(true);

const confirm = () => {
  open.set(false);
  messageApi.success("Next step.");
};

const cancel = () => {
  open.set(false);
  messageApi.error("Click on cancel.");
};

const handleOpenChange = (value: boolean) => {
  if (!value) {
    open.set(value);
    return;
  }
  if (condition()) {
    confirm();
  } else {
    open.set(value);
  }
};

<>
  <ContextHolder />
  <Flex vertical gap={16} align="flex-start">
    <Popconfirm
      title="Delete the task"
      description="Are you sure to delete this task?"
      open={open()}
      okText="Yes"
      cancelText="No"
      onOpenChange={handleOpenChange}
      onConfirm={confirm}
      onCancel={cancel}
    >
      <Button danger>Delete a task</Button>
    </Popconfirm>
    <Flex align="center" gap="small">
      <Text>Whether directly execute:</Text>
      <Switch checked={condition()} onChange={(checked) => condition.set(Boolean(checked))} />
    </Flex>
  </Flex>
</>`,
    render: () => {
      const [messageApi, ContextHolder] = useMessage();
      const open = signal(false);
      const condition = signal(true);

      const confirm = () => {
        open.set(false);
        messageApi.success("Next step.");
      };

      const cancel = () => {
        open.set(false);
        messageApi.error("Click on cancel.");
      };

      const handleOpenChange = (value: boolean) => {
        if (!value) {
          open.set(value);
          return;
        }
        if (condition()) {
          confirm();
        } else {
          open.set(value);
        }
      };

      return (
        <>
          <ContextHolder />
          <Flex vertical gap={16} align="flex-start">
            <Popconfirm
              title="Delete the task"
              description="Are you sure to delete this task?"
              open={open()}
              okText="Yes"
              cancelText="No"
              onOpenChange={handleOpenChange}
              onConfirm={confirm}
              onCancel={cancel}
            >
              <Button danger>Delete a task</Button>
            </Popconfirm>
            <Flex align="center" gap="small">
              <Text>Whether directly execute:</Text>
              <Switch
                checked={condition()}
                onChange={(checked) => condition.set(Boolean(checked))}
              />
            </Flex>
          </Flex>
        </>
      );
    },
  },
  {
    id: "popconfirm-demo-icon",
    title: {
      zh: "自定义 Icon 图标",
      en: "Customize icon",
    },
    description: {
      zh: "自定义提示 `icon`。",
      en: "Set `icon` props to customize the icon.",
    },
    code: `import { Button, Icon, Popconfirm } from "nui";

<Popconfirm
  title="Delete the task"
  description="Are you sure to delete this task?"
  icon={<Icon name="question-circle" size={14} color="red" />}
>
  <Button danger>Delete</Button>
</Popconfirm>`,
    render: () => (
      <Popconfirm
        title="Delete the task"
        description="Are you sure to delete this task?"
        icon={<Icon name="question-circle" size={14} color="#ff4d4f" />}
      >
        <Button danger>Delete</Button>
      </Popconfirm>
    ),
  },
  {
    id: "popconfirm-demo-async",
    title: {
      zh: "异步关闭",
      en: "Asynchronously close",
    },
    description: {
      zh: "点击确定后异步关闭气泡确认框，例如提交表单。",
      en: "Asynchronously close a popconfirm when a the OK button is pressed. For example, you can use this pattern when you submit a form.",
    },
    code: `import { signal } from "nsh";
import { Button, Popconfirm } from "nui";

const open = signal(false);
const confirmLoading = signal(false);

const showPopconfirm = () => open.set(true);
const handleOk = () => {
  confirmLoading.set(true);
  setTimeout(() => {
    open.set(false);
    confirmLoading.set(false);
  }, 2000);
};
const handleCancel = () => open.set(false);

<Popconfirm
  title="Title"
  description="Open Popconfirm with async logic"
  open={open()}
  okButtonProps={{ loading: confirmLoading() }}
  onConfirm={handleOk}
  onCancel={handleCancel}
>
  <Button type="primary" onPress={showPopconfirm}>
    Open Popconfirm with async logic
  </Button>
</Popconfirm>`,
    render: () => {
      const open = signal(false);
      const confirmLoading = signal(false);
      let timer: ReturnType<typeof setTimeout> | undefined;

      cleanup(() => {
        if (timer !== undefined) clearTimeout(timer);
      });

      const showPopconfirm = () => {
        open.set(true);
      };

      const handleOk = () => {
        confirmLoading.set(true);
        if (timer !== undefined) clearTimeout(timer);
        timer = setTimeout(() => {
          open.set(false);
          confirmLoading.set(false);
        }, 2000);
      };

      const handleCancel = () => {
        console.log("Clicked cancel button");
        open.set(false);
      };

      return (
        <Popconfirm
          title="Title"
          description="Open Popconfirm with async logic"
          open={open()}
          okButtonProps={{ loading: confirmLoading() }}
          onConfirm={handleOk}
          onCancel={handleCancel}
        >
          <Button type="primary" onPress={showPopconfirm}>
            Open Popconfirm with async logic
          </Button>
        </Popconfirm>
      );
    },
  },
  {
    id: "popconfirm-demo-promise",
    title: {
      zh: "基于 Promise 的异步关闭",
      en: "Asynchronously close on Promise",
    },
    description: {
      zh: "点击确定后异步关闭 Popconfirm，例如提交表单。",
      en: "Asynchronously close a popconfirm when the OK button is pressed. For example, you can use this pattern when you submit a form.",
    },
    code: `import { Button, Popconfirm } from "nui";

const confirm = () =>
  new Promise((resolve) => {
    setTimeout(() => resolve(null), 3000);
  });

<Popconfirm
  title="Title"
  description="Open Popconfirm with Promise"
  onConfirm={confirm}
  onOpenChange={() => console.log("open change")}
>
  <Button type="primary">Open Popconfirm with Promise</Button>
</Popconfirm>`,
    render: () => {
      const confirm = () =>
        new Promise((resolve) => {
          setTimeout(() => resolve(null), 3000);
        });

      const handleOpenChange = () => {
        console.log("open change");
      };

      return (
        <Popconfirm
          title="Title"
          description="Open Popconfirm with Promise"
          onConfirm={confirm}
          onOpenChange={handleOpenChange}
        >
          <Button type="primary">Open Popconfirm with Promise</Button>
        </Popconfirm>
      );
    },
  },
  {
    id: "popconfirm-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Popconfirm 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Popconfirm by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Button, Flex, Popconfirm, type PopconfirmProps } from "nui";

const classes: PopconfirmProps["classes"] = {
  container: "demo-popconfirm-container",
};

const stylesObject: PopconfirmProps["styles"] = {
  container: {
    backgroundColor: "#eee",
    padding: 10,
    boxShadow: "inset 5px 5px 3px #fff, inset -5px -5px 3px #ddd, 0 0 3px rgba(0,0,0,0.2)",
  },
  title: { color: "#262626" },
  content: { color: "#262626" },
};

const stylesFn: PopconfirmProps["styles"] = (info) => {
  if (info?.props?.arrow === false) {
    return {
      container: {
        backgroundColor: "rgba(53, 71, 125, 0.8)",
        padding: 12,
        borderRadius: 4,
      },
      title: { color: "#fff" },
      content: { color: "#fff" },
    };
  }
  return {};
};`,
    render: () => {
      const classes: PopconfirmProps["classes"] = {
        container: "demo-popconfirm-container",
      };

      const stylesObject: PopconfirmProps["styles"] = {
        container: {
          backgroundColor: "#eee",
          padding: 10,
          boxShadow: "inset 5px 5px 3px #fff, inset -5px -5px 3px #ddd, 0 0 3px rgba(0,0,0,0.2)",
        },
        title: {
          color: "#262626",
        },
        content: {
          color: "#262626",
        },
      };

      const stylesFn: PopconfirmProps["styles"] = (info) => {
        if (info?.props?.arrow === false) {
          return {
            container: {
              backgroundColor: "rgba(53, 71, 125, 0.8)",
              padding: 12,
              borderRadius: 4,
            },
            title: {
              color: "#fff",
            },
            content: {
              color: "#fff",
            },
          };
        }
        return {};
      };

      return (
        <Flex gap="medium">
          <Popconfirm
            title="Object text"
            description="Object description"
            classes={classes}
            styles={stylesObject}
            arrow={false}
          >
            <Button>Object Style</Button>
          </Popconfirm>
          <Popconfirm
            title="Function text"
            description="Function description"
            classes={classes}
            styles={stylesFn}
            arrow={false}
            okButtonProps={{ style: { backgroundColor: "rgba(53, 71, 125, 0.6)" } }}
            cancelButtonProps={{ style: { borderColor: "rgba(53, 71, 125, 0.6)", backgroundColor: "#fff" } }}
          >
            <Button type="primary">Function Style</Button>
          </Popconfirm>
        </Flex>
      );
    },
  },
];
