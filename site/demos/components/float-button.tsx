import { Scroll, signal, Text, View } from "nsh";
import type { ScrollRef } from "nsh";
import {
  Flex,
  FloatButton,
  Icon,
  message,
  Switch,
  Tooltip,
  useToken,
  type FloatButtonPlacement,
  type FloatButtonProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const BOX_SIZE = 100;
const BUTTON_SIZE = 40;
const SCROLL_LINES = Array.from({ length: 16 }, (_, i) => i + 1);

export const FLOAT_BUTTON_DEMOS: DemoItemSpec[] = [
  {
    id: "float-button-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "最简单的用法。",
      en: "The most basic usage.",
    },
    code: `import { FloatButton, message } from "nui";

<FloatButton onClick={() => message.info("onClick")} />`,
    render: () => {
      const { token } = useToken();
      return (
        <View
          style={{
            position: "relative",
            width: "100%",
            height: 200,
            overflow: "hidden",
            borderRadius: token().borderRadiusLG,
            backgroundColor: token().colorFillQuaternary,
          }}
        >
          <FloatButton
            style={{ position: "absolute", right: 24, bottom: 24 }}
            onClick={() => message.info("onClick")}
          />
        </View>
      );
    },
  },
  {
    id: "float-button-demo-type",
    title: {
      zh: "类型",
      en: "Type",
    },
    description: {
      zh: "通过 `type` 改变悬浮按钮的类型。",
      en: "Change the type of the FloatButton with the `type` property.",
    },
    code: `import { FloatButton, Icon } from "nui";

<FloatButton
  type="primary"
  style={{ position: "absolute", right: 24, bottom: 24 }}
  icon={<Icon name="question-circle" size={18} />}
/>
<FloatButton
  type="default"
  style={{ position: "absolute", right: 94, bottom: 24 }}
  icon={<Icon name="question-circle" size={18} />}
/>`,
    render: () => {
      const { token } = useToken();
      return (
        <View
          style={{
            position: "relative",
            width: "100%",
            height: 200,
            overflow: "hidden",
            borderRadius: token().borderRadiusLG,
            backgroundColor: token().colorFillQuaternary,
          }}
        >
          <FloatButton
            type="primary"
            style={{ position: "absolute", right: 24, bottom: 24 }}
            icon={<Icon name="question-circle" size={18} />}
          />
          <FloatButton
            type="default"
            style={{ position: "absolute", right: 94, bottom: 24 }}
            icon={<Icon name="question-circle" size={18} />}
          />
        </View>
      );
    },
  },
  {
    id: "float-button-demo-shape",
    title: {
      zh: "形状",
      en: "Shape",
    },
    description: {
      zh: "通过 `shape` 设置不同的形状。",
      en: "Change the shape of the FloatButton with the `shape` property.",
    },
    code: `import { FloatButton, Icon } from "nui";

<FloatButton
  shape="circle"
  type="primary"
  style={{ position: "absolute", right: 94, bottom: 24 }}
  icon={<Icon name="customer-service" size={18} />}
/>
<FloatButton
  shape="square"
  type="primary"
  style={{ position: "absolute", right: 24, bottom: 24 }}
  icon={<Icon name="customer-service" size={18} />}
/>`,
    render: () => {
      const { token } = useToken();
      return (
        <View
          style={{
            position: "relative",
            width: "100%",
            height: 200,
            overflow: "hidden",
            borderRadius: token().borderRadiusLG,
            backgroundColor: token().colorFillQuaternary,
          }}
        >
          <FloatButton
            shape="circle"
            type="primary"
            style={{ position: "absolute", right: 94, bottom: 24 }}
            icon={<Icon name="customer-service" size={18} />}
          />
          <FloatButton
            shape="square"
            type="primary"
            style={{ position: "absolute", right: 24, bottom: 24 }}
            icon={<Icon name="customer-service" size={18} />}
          />
        </View>
      );
    },
  },
  {
    id: "float-button-demo-content",
    title: {
      zh: "描述",
      en: "Content",
    },
    description: {
      zh: "可以通过 `content` 设置文字内容。 > 仅当 `shape` 属性为 `square` 时支持。由于空间较小，推荐使用比较精简的双数文字。",
      en: "Setting the `content` property allows you to show a FloatButton with a description. > supported only when `shape` is `square`. Due to narrow space for text, short sentence is recommended.",
    },
    code: `import { FloatButton, Icon } from "nui";

<FloatButton
  shape="square"
  content="HELP INFO"
  icon={<Icon name="file-text" size={18} />}
  style={{ position: "absolute", right: 24, bottom: 24 }}
/>
<FloatButton
  shape="square"
  content="HELP INFO"
  style={{ position: "absolute", right: 94, bottom: 24 }}
/>
<FloatButton
  shape="square"
  content="HELP"
  icon={<Icon name="file-text" size={18} />}
  style={{ position: "absolute", right: 164, bottom: 24 }}
/>`,
    render: () => {
      const { token } = useToken();
      return (
        <View
          style={{
            position: "relative",
            width: "100%",
            height: 200,
            overflow: "hidden",
            borderRadius: token().borderRadiusLG,
            backgroundColor: token().colorFillQuaternary,
          }}
        >
          <FloatButton
            shape="square"
            content="HELP INFO"
            icon={<Icon name="file-text" size={18} />}
            style={{ position: "absolute", right: 24, bottom: 24 }}
          />
          <FloatButton
            shape="square"
            content="HELP INFO"
            style={{ position: "absolute", right: 94, bottom: 24 }}
          />
          <FloatButton
            shape="square"
            content="HELP"
            icon={<Icon name="file-text" size={18} />}
            style={{ position: "absolute", right: 164, bottom: 24 }}
          />
        </View>
      );
    },
  },
  {
    id: "float-button-demo-tooltip",
    title: {
      zh: "含有气泡卡片的悬浮按钮",
      en: "FloatButton with tooltip",
    },
    description: {
      zh: "设置 tooltip 属性，即可开启气泡卡片。",
      en: "Setting the `tooltip` property shows the FloatButton with a tooltip.",
    },
    code: `import { View } from "nsh";
import { FloatButton, Tooltip } from "nui";

<View style={{ position: "absolute", right: 24, bottom: 92 }}>
  <Tooltip title="Tooltip" color="blue" placement="top">
    <FloatButton style={{ position: "relative", right: 0, bottom: 0 }} />
  </Tooltip>
</View>
<FloatButton
  tooltip="Documents"
  style={{ position: "absolute", right: 24, bottom: 24 }}
/>`,
    render: () => {
      const { token } = useToken();
      return (
        <View
          style={{
            position: "relative",
            width: "100%",
            height: 220,
            overflow: "hidden",
            borderRadius: token().borderRadiusLG,
            backgroundColor: token().colorFillQuaternary,
          }}
        >
          <View style={{ position: "absolute", right: 24, bottom: 92 }}>
            <Tooltip title="Tooltip" color="blue" placement="top">
              <FloatButton style={{ position: "relative", right: 0, bottom: 0 }} />
            </Tooltip>
          </View>
          <FloatButton
            tooltip="Documents"
            style={{ position: "absolute", right: 24, bottom: 24 }}
          />
        </View>
      );
    },
  },
  {
    id: "float-button-demo-group",
    title: {
      zh: "悬浮按钮组",
      en: "FloatButton Group",
    },
    description: {
      zh: "按钮组合使用时，推荐使用 `<a-float-button-group />`，并通过设置 `shape` 属性改变悬浮按钮组的形状。悬浮按钮组的 `shape` 会覆盖内部 FloatButton 的 `shape` 属性。",
      en: "When multiple buttons are used together, `<a-float-button-group />` is recommended. By setting the `shape` property of FloatButton.Group, you can change the shape of group. The `shape` of the FloatButton.Group will override the `shape` of FloatButtons inside.",
    },
    code: `import { FloatButton, Icon } from "nui";

<FloatButton.Group shape="circle" style={{ position: "absolute", right: 24, bottom: 24 }}>
  <FloatButton icon={<Icon name="question-circle" size={18} />} />
  <FloatButton />
  <FloatButton.BackTop visibilityHeight={0} />
</FloatButton.Group>
<FloatButton.Group shape="square" style={{ position: "absolute", right: 94, bottom: 24 }}>
  <FloatButton icon={<Icon name="question-circle" size={18} />} />
  <FloatButton />
  <FloatButton icon={<Icon name="sync" size={18} />} />
  <FloatButton.BackTop visibilityHeight={0} />
</FloatButton.Group>`,
    render: () => {
      const { token } = useToken();
      return (
        <View
          style={{
            position: "relative",
            width: "100%",
            height: 240,
            overflow: "hidden",
            borderRadius: token().borderRadiusLG,
            backgroundColor: token().colorFillQuaternary,
          }}
        >
          <FloatButton.Group
            shape="circle"
            style={{ position: "absolute", right: 24, bottom: 24 }}
          >
            <FloatButton icon={<Icon name="question-circle" size={18} />} />
            <FloatButton />
            <FloatButton.BackTop visibilityHeight={0} />
          </FloatButton.Group>
          <FloatButton.Group
            shape="square"
            style={{ position: "absolute", right: 94, bottom: 24 }}
          >
            <FloatButton icon={<Icon name="question-circle" size={18} />} />
            <FloatButton />
            <FloatButton icon={<Icon name="sync" size={18} />} />
            <FloatButton.BackTop visibilityHeight={0} />
          </FloatButton.Group>
        </View>
      );
    },
  },
  {
    id: "float-button-demo-group-menu",
    title: {
      zh: "菜单模式",
      en: "Menu mode",
    },
    description: {
      zh: "设置 `trigger` 属性即可开启菜单模式。提供 `hover` 和 `click` 两种触发方式。",
      en: "Open menu mode with `trigger`, which could be `hover` or `click`.",
    },
    code: `import { FloatButton, Icon } from "nui";

<FloatButton.Group
  trigger="click"
  type="primary"
  shape="square"
  style={{ position: "absolute", right: 24, bottom: 24 }}
  icon={<Icon name="customer-service" size={18} />}
>
  <FloatButton />
  <FloatButton icon={<Icon name="comment" size={18} />} />
</FloatButton.Group>
<FloatButton.Group
  trigger="hover"
  type="primary"
  style={{ position: "absolute", right: 94, bottom: 24 }}
  icon={<Icon name="customer-service" size={18} />}
>
  <FloatButton />
  <FloatButton icon={<Icon name="comment" size={18} />} />
</FloatButton.Group>`,
    render: () => {
      const { token } = useToken();
      return (
        <View
          style={{
            position: "relative",
            width: "100%",
            height: 220,
            overflow: "hidden",
            borderRadius: token().borderRadiusLG,
            backgroundColor: token().colorFillQuaternary,
          }}
        >
          <FloatButton.Group
            trigger="click"
            type="primary"
            shape="square"
            style={{ position: "absolute", right: 24, bottom: 24 }}
            icon={<Icon name="customer-service" size={18} />}
          >
            <FloatButton />
            <FloatButton icon={<Icon name="comment" size={18} />} />
          </FloatButton.Group>
          <FloatButton.Group
            trigger="hover"
            type="primary"
            style={{ position: "absolute", right: 94, bottom: 24 }}
            icon={<Icon name="customer-service" size={18} />}
          >
            <FloatButton />
            <FloatButton icon={<Icon name="comment" size={18} />} />
          </FloatButton.Group>
        </View>
      );
    },
  },
  {
    id: "float-button-demo-controlled",
    title: {
      zh: "受控模式",
      en: "Controlled mode",
    },
    description: {
      zh: "通过 `open` 设置组件为受控模式，需要配合 `trigger` 一起使用。",
      en: "Set the component to controlled mode through `open`, which need to be used together with `trigger`.",
    },
    code: `import { signal } from "nsh";
import { FloatButton, Icon, Switch } from "nui";

const open = signal(true);

<Switch checked={open()} onChange={(v) => open.set(Boolean(v))} />
<FloatButton.Group
  open={open()}
  onOpenChange={(v) => open.set(v)}
  trigger="click"
  icon={<Icon name="customer-service" size={18} />}
>
  <FloatButton />
  <FloatButton />
  <FloatButton icon={<Icon name="comment" size={18} />} />
</FloatButton.Group>`,
    render: () => {
      const { token } = useToken();
      const open = signal(true);
      return (
        <View
          style={{
            position: "relative",
            width: "100%",
            height: 250,
            overflow: "hidden",
            borderRadius: token().borderRadiusLG,
            backgroundColor: token().colorFillQuaternary,
          }}
        >
          <View style={{ padding: 16 }}>
            <Switch checked={open()} onChange={(v) => open.set(Boolean(v))} />
          </View>
          <FloatButton.Group
            open={open()}
            onOpenChange={(v) => open.set(v)}
            trigger="click"
            style={{ position: "absolute", right: 24, bottom: 24 }}
            icon={<Icon name="customer-service" size={18} />}
          >
            <FloatButton />
            <FloatButton />
            <FloatButton icon={<Icon name="comment" size={18} />} />
          </FloatButton.Group>
          <FloatButton.Group
            open={open()}
            onOpenChange={(v) => open.set(v)}
            shape="square"
            trigger="click"
            style={{ position: "absolute", right: 88, bottom: 24 }}
            icon={<Icon name="customer-service" size={18} />}
          >
            <FloatButton />
            <FloatButton />
            <FloatButton icon={<Icon name="comment" size={18} />} />
          </FloatButton.Group>
        </View>
      );
    },
  },
  {
    id: "float-button-demo-placement",
    title: {
      zh: "弹出方向",
      en: "placement",
    },
    description: {
      zh: "自定义弹出位置，提供了四个预设值：`top`、`right`、`bottom`、`left`，默认值为 `top`。",
      en: "Customize animation placement, providing four preset placement: `top`, `right`, `bottom`, `left`, the `top` position by default.",
    },
    span: 2,
    code: `import { Flex, FloatButton, Icon, type FloatButtonPlacement } from "nui";

const placements: FloatButtonPlacement[] = ["top", "right", "bottom", "left"];

<Flex justify="space-evenly" align="center" style={{ height: 260, position: "relative" }}>
  <View style={{ width: 100, height: 100, position: "relative" }}>
    {placements.map((placement, i) => (
      <FloatButton.Group
        trigger="click"
        placement={placement}
        icon={<Icon name={icons[i]} size={16} />}
        style={{ position: "absolute", right: rights[i], bottom: bottoms[i] }}
      >
        <FloatButton />
        <FloatButton icon={<Icon name="comment" size={18} />} />
      </FloatButton.Group>
    ))}
  </View>
</Flex>`,
    render: () => {
      const { token } = useToken();
      const placements: FloatButtonPlacement[] = ["top", "right", "bottom", "left"];
      const icons = ["up", "right", "down", "left"] as const;
      const rights = [
        (BOX_SIZE - BUTTON_SIZE) / 2,
        -(BUTTON_SIZE / 2),
        (BOX_SIZE - BUTTON_SIZE) / 2,
        BOX_SIZE - BUTTON_SIZE / 2,
      ];
      const bottoms = [
        BOX_SIZE - BUTTON_SIZE / 2,
        (BOX_SIZE - BUTTON_SIZE) / 2,
        -(BUTTON_SIZE / 2),
        (BOX_SIZE - BUTTON_SIZE) / 2,
      ];

      return (
        <Flex
          justify="space-evenly"
          align="center"
          style={{
            width: "100%",
            height: 260,
            overflow: "hidden",
            position: "relative",
            borderRadius: token().borderRadiusLG,
            backgroundColor: token().colorFillQuaternary,
          }}
        >
          <View style={{ width: BOX_SIZE, height: BOX_SIZE, position: "relative" }}>
            <Each of={placements} key={(p) => p}>
              {(placement, i) => (
                <FloatButton.Group
                  trigger="click"
                  placement={placement()}
                  style={{
                    position: "absolute",
                    right: rights[i()],
                    bottom: bottoms[i()],
                  }}
                  icon={<Icon name={icons[i()]} size={16} />}
                >
                  <FloatButton />
                  <FloatButton icon={<Icon name="comment" size={18} />} />
                </FloatButton.Group>
              )}
            </Each>
          </View>
        </Flex>
      );
    },
  },
  {
    id: "float-button-demo-back-top",
    title: {
      zh: "回到顶部",
      en: "BackTop",
    },
    description: {
      zh: "返回页面顶部的操作按钮。",
      en: "`BackTop` makes it easy to go back to the top of the page.",
    },
    code: `import { Scroll, signal, Text, View } from "nsh";
import type { ScrollRef } from "nsh";
import { FloatButton } from "nui";

const scrollRef = signal<ScrollRef | null>(null);
const scrollTop = signal(0);

<View style={{ position: "relative", height: 220, overflow: "hidden" }}>
  <Scroll
    ref={(el) => scrollRef.set(el)}
    onScroll={(e) => scrollTop.set(e.offset.y)}
    style={{ height: 220, padding: 12 }}
  >
    <Text>Scroll to bottom</Text>
  </Scroll>
  <FloatButton.BackTop
    scrollRef={() => scrollRef()}
    scrollTop={scrollTop()}
    visibilityHeight={60}
    style={{ position: "absolute", right: 24, bottom: 24 }}
  />
</View>`,
    render: () => {
      const { token } = useToken();
      const scrollRef = signal<ScrollRef | null>(null);
      const scrollTop = signal(0);
      return (
        <View
          style={{
            position: "relative",
            width: "100%",
            height: 220,
            overflow: "hidden",
            borderRadius: token().borderRadiusLG,
            borderWidth: token().lineWidth,
            borderColor: token().colorBorderSecondary,
            backgroundColor: token().colorFillQuaternary,
          }}
        >
          <Scroll
            ref={(el) => scrollRef.set(el)}
            onScroll={(e) => scrollTop.set(e.offset.y)}
            style={{ height: 220, padding: 12 }}
          >
            <View style={{ gap: 16 }}>
              <Each of={SCROLL_LINES} key={(n) => n}>
                {(n) => (
                  <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                    {`Scroll to bottom (${n()})`}
                  </Text>
                )}
              </Each>
            </View>
          </Scroll>
          <FloatButton.BackTop
            scrollRef={() => scrollRef()}
            scrollTop={scrollTop()}
            visibilityHeight={60}
            style={{ position: "absolute", right: 24, bottom: 24 }}
          />
        </View>
      );
    },
  },
  {
    id: "float-button-demo-progress-ring",
    title: {
      zh: "滚动进度",
      en: "Progress ring",
    },
    description: {
      zh: "通过 `showProgress` 在回到顶部按钮边缘展示当前滚动进度。",
      en: "Use `showProgress` to display the current scroll progress around the BackTop button edge.",
    },
    code: `import { Scroll, signal, Text, View } from "nsh";
import type { ScrollRef } from "nsh";
import { FloatButton } from "nui";

const scrollRef = signal<ScrollRef | null>(null);
const scrollTop = signal(0);

<View style={{ position: "relative", height: 220, overflow: "hidden" }}>
  <Scroll
    ref={(el) => scrollRef.set(el)}
    onScroll={(e) => scrollTop.set(e.offset.y)}
    style={{ height: 220, padding: 12 }}
  >
    <Text>Scroll to bottom</Text>
  </Scroll>
  <FloatButton.BackTop
    showProgress
    visibilityHeight={0}
    shape="circle"
    scrollRef={() => scrollRef()}
    scrollTop={scrollTop()}
    style={{ position: "absolute", right: 24, bottom: 24 }}
  />
  <FloatButton.BackTop
    showProgress
    visibilityHeight={0}
    shape="square"
    scrollRef={() => scrollRef()}
    scrollTop={scrollTop()}
    style={{ position: "absolute", right: 88, bottom: 24 }}
  />
</View>`,
    render: () => {
      const { token } = useToken();
      const scrollRef = signal<ScrollRef | null>(null);
      const scrollTop = signal(0);
      return (
        <View
          style={{
            position: "relative",
            width: "100%",
            height: 220,
            overflow: "hidden",
            borderRadius: token().borderRadiusLG,
            borderWidth: token().lineWidth,
            borderColor: token().colorBorderSecondary,
            backgroundColor: token().colorFillQuaternary,
          }}
        >
          <Scroll
            ref={(el) => scrollRef.set(el)}
            onScroll={(e) => scrollTop.set(e.offset.y)}
            style={{ height: 220, padding: 12 }}
          >
            <View style={{ gap: 16 }}>
              <Each of={SCROLL_LINES} key={(n) => n}>
                {(n) => (
                  <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                    {`Scroll to bottom (${n()})`}
                  </Text>
                )}
              </Each>
            </View>
          </Scroll>
          <FloatButton.BackTop
            showProgress
            visibilityHeight={0}
            shape="circle"
            scrollRef={() => scrollRef()}
            scrollTop={scrollTop()}
            style={{ position: "absolute", right: 24, bottom: 24 }}
          />
          <FloatButton.BackTop
            showProgress
            visibilityHeight={0}
            shape="square"
            scrollRef={() => scrollRef()}
            scrollTop={scrollTop()}
            style={{ position: "absolute", right: 88, bottom: 24 }}
          />
        </View>
      );
    },
  },
  {
    id: "float-button-demo-badge",
    title: {
      zh: "徽标数",
      en: "badge",
    },
    description: {
      zh: "右上角附带圆形徽标数字的悬浮按钮。",
      en: "FloatButton with Badge.",
    },
    code: `import { FloatButton, Icon } from "nui";

<FloatButton
  shape="circle"
  badge={{ dot: true }}
  style={{ position: "absolute", right: 164, bottom: 24 }}
/>
<FloatButton.Group shape="circle" style={{ position: "absolute", right: 94, bottom: 24 }}>
  <FloatButton badge={{ count: 5, color: "blue" }} tooltip="Custom badge color" />
  <FloatButton badge={{ count: 5 }} />
</FloatButton.Group>
<FloatButton.Group shape="circle" style={{ position: "absolute", right: 24, bottom: 24 }}>
  <FloatButton badge={{ count: 12 }} icon={<Icon name="question-circle" size={18} />} />
  <FloatButton badge={{ count: 123, overflowCount: 999 }} />
  <FloatButton.BackTop visibilityHeight={0} />
</FloatButton.Group>`,
    render: () => {
      const { token } = useToken();
      return (
        <View
          style={{
            position: "relative",
            width: "100%",
            height: 220,
            overflow: "hidden",
            borderRadius: token().borderRadiusLG,
            backgroundColor: token().colorFillQuaternary,
          }}
        >
          <FloatButton
            shape="circle"
            badge={{ dot: true }}
            style={{ position: "absolute", right: 164, bottom: 24 }}
          />
          <FloatButton.Group
            shape="circle"
            style={{ position: "absolute", right: 94, bottom: 24 }}
          >
            <FloatButton
              badge={{ count: 5, color: "blue" }}
              tooltip="Custom badge color"
            />
            <FloatButton badge={{ count: 5 }} />
          </FloatButton.Group>
          <FloatButton.Group
            shape="circle"
            style={{ position: "absolute", right: 24, bottom: 24 }}
          >
            <FloatButton
              badge={{ count: 12 }}
              icon={<Icon name="question-circle" size={18} />}
            />
            <FloatButton badge={{ count: 123, overflowCount: 999 }} />
            <FloatButton.BackTop visibilityHeight={0} />
          </FloatButton.Group>
        </View>
      );
    },
  },
  {
    id: "float-button-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 FloatButton 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of FloatButton by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { FloatButton, Icon, useToken, type FloatButtonProps } from "nui";

const { token } = useToken();

const classes: FloatButtonProps["classes"] = {
  root: "demo-float-button-root",
  content: "demo-float-button-content",
};

const stylesObject: FloatButtonProps["styles"] = {
  root: {
    borderWidth: 1,
    borderColor: token().colorBorder,
    boxShadow: "0 1px 2px 0 rgba(0,0,0,0.05)",
  },
};

const stylesFn: FloatButtonProps["styles"] = (info) => {
  if (info?.props?.type === "primary") {
    return {
      root: { backgroundColor: "#171717" },
      content: { color: "#fff" },
    };
  }
  return {};
};

<FloatButton.Group shape="circle">
  <FloatButton type="primary" tooltip="custom style class" classes={classes} styles={stylesFn} />
  <FloatButton type="default" classes={classes} styles={stylesObject} icon={<Icon name="question-circle" size={18} />} />
</FloatButton.Group>`,
    render: () => {
      const { token } = useToken();
      const classes: FloatButtonProps["classes"] = {
        root: "demo-float-button-root",
        content: "demo-float-button-content",
      };
      const stylesObject: FloatButtonProps["styles"] = {
        root: {
          borderWidth: 1,
          borderColor: token().colorBorder,
          boxShadow: "0 1px 2px 0 rgba(0,0,0,0.05)",
        },
        content: {
          color: token().colorText,
        },
      };
      const stylesFn: FloatButtonProps["styles"] = (info) => {
        if (info?.props?.type === "primary") {
          return {
            root: {
              backgroundColor: "#171717",
              borderWidth: 1,
              borderColor: "#171717",
            },
            content: {
              color: "#fff",
            },
          };
        }
        return {};
      };
      return (
        <View
          style={{
            position: "relative",
            width: "100%",
            height: 200,
            overflow: "hidden",
            borderRadius: token().borderRadiusLG,
            backgroundColor: token().colorFillQuaternary,
          }}
        >
          <FloatButton.Group
            shape="circle"
            style={{ position: "absolute", right: 24, bottom: 24 }}
          >
            <FloatButton
              type="primary"
              tooltip="custom style class"
              classes={classes}
              styles={stylesFn}
            />
            <FloatButton
              type="default"
              classes={classes}
              styles={stylesObject}
              icon={<Icon name="question-circle" size={18} />}
            />
          </FloatButton.Group>
        </View>
      );
    },
  },
];
