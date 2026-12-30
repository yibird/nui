import { computed, Scroll, signal, Text, View } from "nsh";
import type { JSX } from "nsh";
import {
  Button,
  Flex,
  Popover,
  Segmented,
  Space,
  TypographyLink,
  useToken,
  type PopoverProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const BUTTON_WIDTH = 80;

function PopoverContent(): JSX.Element {
  return (
    <View style={{ gap: 2 }}>
      <Text>Content</Text>
      <Text>Content</Text>
    </View>
  );
}

function PlacementGrid(props: { arrow?: () => PopoverProps["arrow"] }): JSX.Element {
  const arrow = () => props.arrow?.();
  const btnStyle = { width: BUTTON_WIDTH, margin: 4 };
  return (
    <Flex vertical justify="center" align="center">
      <Flex justify="center" align="center">
        <Popover placement="topLeft" title="Title" content={<PopoverContent />} arrow={arrow()}>
          <Button style={btnStyle}>TL</Button>
        </Popover>
        <Popover placement="top" title="Title" content={<PopoverContent />} arrow={arrow()}>
          <Button style={btnStyle}>Top</Button>
        </Popover>
        <Popover placement="topRight" title="Title" content={<PopoverContent />} arrow={arrow()}>
          <Button style={btnStyle}>TR</Button>
        </Popover>
      </Flex>
      <Flex style={{ width: BUTTON_WIDTH * 5 + 32, maxWidth: "100%" }} justify="space-between" align="center">
        <Flex vertical align="center">
          <Popover placement="leftTop" title="Title" content={<PopoverContent />} arrow={arrow()}>
            <Button style={btnStyle}>LT</Button>
          </Popover>
          <Popover placement="left" title="Title" content={<PopoverContent />} arrow={arrow()}>
            <Button style={btnStyle}>Left</Button>
          </Popover>
          <Popover placement="leftBottom" title="Title" content={<PopoverContent />} arrow={arrow()}>
            <Button style={btnStyle}>LB</Button>
          </Popover>
        </Flex>
        <Flex vertical align="center">
          <Popover placement="rightTop" title="Title" content={<PopoverContent />} arrow={arrow()}>
            <Button style={btnStyle}>RT</Button>
          </Popover>
          <Popover placement="right" title="Title" content={<PopoverContent />} arrow={arrow()}>
            <Button style={btnStyle}>Right</Button>
          </Popover>
          <Popover placement="rightBottom" title="Title" content={<PopoverContent />} arrow={arrow()}>
            <Button style={btnStyle}>RB</Button>
          </Popover>
        </Flex>
      </Flex>
      <Flex justify="center" align="center">
        <Popover placement="bottomLeft" title="Title" content={<PopoverContent />} arrow={arrow()}>
          <Button style={btnStyle}>BL</Button>
        </Popover>
        <Popover placement="bottom" title="Title" content={<PopoverContent />} arrow={arrow()}>
          <Button style={btnStyle}>Bottom</Button>
        </Popover>
        <Popover placement="bottomRight" title="Title" content={<PopoverContent />} arrow={arrow()}>
          <Button style={btnStyle}>BR</Button>
        </Popover>
      </Flex>
    </Flex>
  );
}

export const POPOVER_DEMOS: DemoItemSpec[] = [
  {
    id: "popover-demo-basic",
    title: { zh: "基本", en: "Basic" },
    description: {
      zh: "最简单的用法，浮层的大小由内容区域决定。",
      en: "The most basic example. The size of the floating layer depends on the contents region.",
    },
    code: `import { Text, View } from "nsh";
import { Button, Popover } from "nui";

const content = (
  <View style={{ gap: 2 }}>
    <Text>Content</Text>
    <Text>Content</Text>
  </View>
);

<Popover title="Title" content={content}>
  <Button type="primary">Hover me</Button>
</Popover>`,
    render: () => (
      <Popover title="Title" content={<PopoverContent />}>
        <Button type="primary">Hover me</Button>
      </Popover>
    ),
  },
  {
    id: "popover-demo-trigger-type",
    title: { zh: "三种触发方式", en: "Three ways to trigger" },
    description: {
      zh: "鼠标移入、聚集、点击。",
      en: "Mouse to click, focus and move in.",
    },
    code: `import { Button, Popover, Space } from "nui";

<Space wrap>
  <Popover title="Title" trigger="hover" content={content}>
    <Button>Hover me</Button>
  </Popover>
  <Popover title="Title" trigger="focus" content={content}>
    <Button>Focus me</Button>
  </Popover>
  <Popover title="Title" trigger="click" content={content}>
    <Button>Click me</Button>
  </Popover>
</Space>`,
    render: () => (
      <Space wrap>
        <Popover title="Title" trigger="hover" content={<PopoverContent />}>
          <Button>Hover me</Button>
        </Popover>
        <Popover title="Title" trigger="focus" content={<PopoverContent />}>
          <Button>Focus me</Button>
        </Popover>
        <Popover title="Title" trigger="click" content={<PopoverContent />}>
          <Button>Click me</Button>
        </Popover>
      </Space>
    ),
  },
  {
    id: "popover-demo-placement",
    title: { zh: "位置", en: "Placement" },
    description: {
      zh: "位置有十二个方向。",
      en: "There are 12 `placement` options available.",
    },
    span: 2,
    code: `import { Button, Flex, Popover } from "nui";

// 12 placements: topLeft/top/topRight, leftTop/left/leftBottom,
// rightTop/right/rightBottom, bottomLeft/bottom/bottomRight
<Flex vertical align="center">
  <Flex justify="center">
    <Popover placement="topLeft" title="Title" content={content}><Button style={{ width: 80, margin: 4 }}>TL</Button></Popover>
    <Popover placement="top" title="Title" content={content}><Button style={{ width: 80, margin: 4 }}>Top</Button></Popover>
    <Popover placement="topRight" title="Title" content={content}><Button style={{ width: 80, margin: 4 }}>TR</Button></Popover>
  </Flex>
  {/* ... left / right / bottom rows ... */}
</Flex>`,
    render: () => <PlacementGrid />,
  },
  {
    id: "popover-demo-arrow",
    title: { zh: "箭头展示", en: "Arrow" },
    description: {
      zh: "通过 `arrow` 属性隐藏箭头。",
      en: "Hide arrow by `arrow`.",
    },
    span: 2,
    code: `import { computed, signal } from "nsh";
import { Segmented, type PopoverProps } from "nui";

const arrow = signal<"Show" | "Hide" | "Center">("Show");
const mergedArrow = computed<PopoverProps["arrow"]>(() => {
  if (arrow() === "Hide") return false;
  if (arrow() === "Show") return true;
  return { pointAtCenter: true };
});

<Segmented
  value={arrow()}
  options={["Show", "Hide", "Center"]}
  onChange={(val) => arrow.set(val as "Show" | "Hide" | "Center")}
/>`,
    render: () => {
      const arrow = signal<"Show" | "Hide" | "Center">("Show");
      const mergedArrow = computed<PopoverProps["arrow"]>(() => {
        if (arrow() === "Hide") return false;
        if (arrow() === "Show") return true;
        return { pointAtCenter: true };
      });
      return (
        <View style={{ gap: 24 }}>
          <Segmented
            value={arrow()}
            options={["Show", "Hide", "Center"]}
            onChange={(val) => arrow.set(val as "Show" | "Hide" | "Center")}
          />
          <PlacementGrid arrow={mergedArrow} />
        </View>
      );
    },
  },
  {
    id: "popover-demo-shift",
    title: { zh: "贴边偏移", en: "Auto Shift" },
    description: {
      zh: "当 Popover 贴边时，自动偏移并且调整箭头位置。当超出过多时，则一同滚出屏幕。",
      en: "Auto adjust Popup and arrow position when Popover is close to the edge of the screen. Will be out of screen when exceed limitation.",
    },
    code: `import { Scroll, signal, Text, View } from "nsh";
import { Button, Popover, useToken } from "nui";

const { token } = useToken();
const open = signal(false);

<Scroll style={{ height: 220, borderWidth: 1, borderColor: token().colorBorderSecondary, borderRadius: 8 }}>
  <View style={{ height: 520, alignItems: "center", justifyContent: "center", gap: 8 }}>
    <Popover
      content="Thanks for using antd. Have a nice day !"
      open={open()}
      onOpenChange={(next) => open.set(next)}
      trigger="click"
    >
      <Button type="primary" onClick={() => open.set(!open())}>
        Scroll The Window
      </Button>
    </Popover>
    <Text style={{ fontSize: 12, color: token().colorTextTertiary }}>
      Click to toggle popover, then scroll container
    </Text>
  </View>
</Scroll>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      return (
        <Scroll
          style={{
            height: 220,
            borderWidth: 1,
            borderColor: token().colorBorderSecondary,
            borderRadius: token().borderRadiusLG,
            backgroundColor: token().colorBgLayout,
          }}
        >
          <View style={{ height: 520, alignItems: "center", justifyContent: "center", gap: 8 }}>
            <Popover
              content="Thanks for using antd. Have a nice day !"
              open={open()}
              onOpenChange={(next) => open.set(next)}
              trigger="click"
            >
              <Button type="primary" onClick={() => open.set(!open())}>
                Scroll The Window
              </Button>
            </Popover>
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextTertiary }}>
              Click to toggle popover, then scroll container
            </Text>
          </View>
        </Scroll>
      );
    },
  },
  {
    id: "popover-demo-control",
    title: { zh: "从浮层内关闭", en: "Controlling the close of the dialog" },
    description: {
      zh: "使用 `open` 属性控制浮层显示。",
      en: "Use `open` prop to control the display of the card.",
    },
    code: `import { signal } from "nsh";
import { Button, Popover, TypographyLink } from "nui";

const open = signal(false);
const hide = () => open.set(false);

<Popover
  open={open()}
  onOpenChange={(next) => open.set(next)}
  title="Title"
  trigger="click"
  content={<TypographyLink onClick={hide}>Close</TypographyLink>}
>
  <Button type="primary">Click me</Button>
</Popover>`,
    render: () => {
      const open = signal(false);
      const hide = () => open.set(false);
      return (
        <Popover
          open={open()}
          onOpenChange={(next) => open.set(next)}
          title="Title"
          trigger="click"
          content={<TypographyLink onClick={hide}>Close</TypographyLink>}
        >
          <Button type="primary">Click me</Button>
        </Popover>
      );
    },
  },
  {
    id: "popover-demo-hover-with-click",
    title: { zh: "悬停点击弹出窗口", en: "Hover with click popover" },
    description: {
      zh: "以下示例显示如何创建可悬停和单击的弹出窗口。",
      en: "The following example shows how to create a popover which can be hovered and clicked.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Popover, TypographyLink } from "nui";

const clicked = signal(false);
const hovered = signal(false);

const hide = () => {
  clicked.set(false);
  hovered.set(false);
};

<Popover
  title="Hover title"
  trigger="hover"
  open={hovered()}
  onOpenChange={(val) => {
    hovered.set(val);
    if (val) clicked.set(false);
  }}
  content={<Text>This is hover content.</Text>}
>
  <Popover
    title="Click title"
    trigger="click"
    open={clicked()}
    onOpenChange={(val) => {
      clicked.set(val);
      if (val) hovered.set(false);
    }}
    content={
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Text>This is click content.</Text>
        <TypographyLink onClick={hide}>Close</TypographyLink>
      </View>
    }
  >
    <Button>Hover and click</Button>
  </Popover>
</Popover>`,
    render: () => {
      const clicked = signal(false);
      const hovered = signal(false);
      const hide = () => {
        clicked.set(false);
        hovered.set(false);
      };
      return (
        <Popover
          title="Hover title"
          trigger="hover"
          open={hovered()}
          style={{ maxWidth: 500 }}
          onOpenChange={(val) => {
            hovered.set(val);
            if (val) clicked.set(false);
          }}
          content={<Text>This is hover content.</Text>}
        >
          <Popover
            title="Click title"
            trigger="click"
            open={clicked()}
            onOpenChange={(val) => {
              clicked.set(val);
              if (val) hovered.set(false);
            }}
            content={
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text>This is click content.</Text>
                <TypographyLink onClick={hide}>Close</TypographyLink>
              </View>
            }
          >
            <Button>Hover and click</Button>
          </Popover>
        </Popover>
      );
    },
  },
  {
    id: "popover-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Popover 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Popover by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Text } from "nsh";
import { Button, Flex, Popover, useToken, type PopoverProps } from "nui";

const { token } = useToken();
const classes: PopoverProps["classes"] = { container: "demo-popover-container" };

const stylesObject: PopoverProps["styles"] = {
  container: {
    backgroundColor: "#eee",
    padding: token().paddingXS,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: token().colorBorder,
  },
};

const stylesFn: PopoverProps["styles"] = (info) =>
  info.props.arrow === false
    ? {
        container: {
          backgroundColor: "rgba(53, 71, 125, 0.8)",
          padding: 12,
          borderRadius: 4,
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: token().colorBorder,
        },
      }
    : {};

<Flex gap={16}>
  <Popover content={<Text style={{ color: "#262626" }}>Object text</Text>} classes={classes} styles={stylesObject} arrow={false}>
    <Button>Object Style</Button>
  </Popover>
  <Popover content={<Text style={{ color: "#fff" }}>Function text</Text>} classes={classes} styles={stylesFn} arrow={false}>
    <Button type="primary">Function Style</Button>
  </Popover>
</Flex>`,
    render: () => {
      const { token } = useToken();
      const classes: PopoverProps["classes"] = {
        container: "demo-popover-container",
      };
      const stylesObject: PopoverProps["styles"] = {
        container: {
          backgroundColor: "#eee",
          padding: token().paddingXS,
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: token().colorBorder,
        },
      };
      const stylesFn: PopoverProps["styles"] = (info) => {
        if (info?.props?.arrow === false) {
          return {
            container: {
              backgroundColor: "rgba(53, 71, 125, 0.8)",
              padding: 12,
              borderRadius: 4,
              borderWidth: 1,
              borderStyle: "dashed",
              borderColor: token().colorBorder,
            },
          };
        }
        return {};
      };
      return (
        <Flex gap={16}>
          <Popover
            content={<Text style={{ color: "#262626" }}>Object text</Text>}
            classes={classes}
            styles={stylesObject}
            arrow={false}
          >
            <Button>Object Style</Button>
          </Popover>
          <Popover
            content={<Text style={{ color: "#fff" }}>Function text</Text>}
            classes={classes}
            styles={stylesFn}
            arrow={false}
          >
            <Button type="primary">Function Style</Button>
          </Popover>
        </Flex>
      );
    },
  },
];
