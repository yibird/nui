import { cleanup, computed, Scroll, signal, Text, View } from "nsh";
import type { JSX } from "nsh";
import {
  Button,
  Checkbox,
  Divider,
  Flex,
  Input,
  InputNumber,
  Segmented,
  Select,
  Space,
  Tooltip,
  UniqueProvider,
  useToken,
  type TooltipPlacement,
  type TooltipProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const BUTTON_WIDTH = 80;
const PRESET_COLORS = [
  "pink",
  "red",
  "yellow",
  "orange",
  "cyan",
  "green",
  "blue",
  "purple",
  "geekblue",
  "magenta",
  "volcano",
  "gold",
  "lime",
];
const CUSTOM_COLORS = ["#f50", "#2db7f5", "#87d068", "#108ee9"];

function SharedButton(props: { placement?: TooltipPlacement }): JSX.Element {
  return (
    <Tooltip title="Hello, Antdv Next!" placement={props.placement ?? "top"}>
      <Button type="primary">Button</Button>
    </Tooltip>
  );
}

function ComponentWithEvents(): JSX.Element {
  return <Text>This text is inside a component with the necessary events exposed.</Text>;
}

function PlacementGrid(props: { arrow?: () => TooltipProps["arrow"] }): JSX.Element {
  const arrow = () => props.arrow?.();
  const btnStyle = { width: BUTTON_WIDTH, margin: 4 };
  return (
    <Flex vertical justify="center" align="center">
      <Flex justify="center" align="center">
        <Tooltip placement="topLeft" title="prompt text" arrow={arrow()}>
          <Button style={btnStyle}>TL</Button>
        </Tooltip>
        <Tooltip placement="top" title="prompt text" arrow={arrow()}>
          <Button style={btnStyle}>Top</Button>
        </Tooltip>
        <Tooltip placement="topRight" title="prompt text" arrow={arrow()}>
          <Button style={btnStyle}>TR</Button>
        </Tooltip>
      </Flex>
      <Flex style={{ width: BUTTON_WIDTH * 5 + 32, maxWidth: "100%" }} justify="space-between" align="center">
        <Flex vertical align="center">
          <Tooltip placement="leftTop" title="prompt text" arrow={arrow()}>
            <Button style={btnStyle}>LT</Button>
          </Tooltip>
          <Tooltip placement="left" title="prompt text" arrow={arrow()}>
            <Button style={btnStyle}>Left</Button>
          </Tooltip>
          <Tooltip placement="leftBottom" title="prompt text" arrow={arrow()}>
            <Button style={btnStyle}>LB</Button>
          </Tooltip>
        </Flex>
        <Flex vertical align="center">
          <Tooltip placement="rightTop" title="prompt text" arrow={arrow()}>
            <Button style={btnStyle}>RT</Button>
          </Tooltip>
          <Tooltip placement="right" title="prompt text" arrow={arrow()}>
            <Button style={btnStyle}>Right</Button>
          </Tooltip>
          <Tooltip placement="rightBottom" title="prompt text" arrow={arrow()}>
            <Button style={btnStyle}>RB</Button>
          </Tooltip>
        </Flex>
      </Flex>
      <Flex justify="center" align="center">
        <Tooltip placement="bottomLeft" title="prompt text" arrow={arrow()}>
          <Button style={btnStyle}>BL</Button>
        </Tooltip>
        <Tooltip placement="bottom" title="prompt text" arrow={arrow()}>
          <Button style={btnStyle}>Bottom</Button>
        </Tooltip>
        <Tooltip placement="bottomRight" title="prompt text" arrow={arrow()}>
          <Button style={btnStyle}>BR</Button>
        </Tooltip>
      </Flex>
    </Flex>
  );
}

export const TOOLTIP_DEMOS: DemoItemSpec[] = [
  {
    id: "tooltip-demo-basic",
    title: { zh: "基本", en: "Basic" },
    description: { zh: "最简单的用法。", en: "The simplest usage." },
    code: `import { Text } from "nsh";
import { Tooltip } from "nui";

<Tooltip title="prompt text">
  <Text>Tooltip will show on mouse enter.</Text>
</Tooltip>`,
    render: () => (
      <Tooltip title="prompt text">
        <Text>Tooltip will show on mouse enter.</Text>
      </Tooltip>
    ),
  },
  {
    id: "tooltip-demo-smooth-transition",
    title: { zh: "平滑过渡", en: "Smooth Transition" },
    description: {
      zh: "通过 [ConfigProvider 全局配置](#config-provider-tooltip-unique) 实现同一时间只显示一个 Tooltip 的平滑过渡效果。",
      en: "Configure Tooltip unique display through [ConfigProvider global configuration](#config-provider-tooltip-unique) to achieve smooth transition effects with only one Tooltip displayed at a time.",
    },
    code: `import { Button, Flex, Tooltip, UniqueProvider } from "nui";

<UniqueProvider>
  <Flex vertical gap={8}>
    <Flex gap={8} justify="center">
      <Tooltip title="Hello, Antdv Next!" placement="top"><Button type="primary">Button</Button></Tooltip>
      <Tooltip title="Hello, Antdv Next!" placement="top"><Button type="primary">Button</Button></Tooltip>
    </Flex>
    <Flex gap={8} justify="center">
      <Tooltip title="Hello, Antdv Next!" placement="bottom"><Button type="primary">Button</Button></Tooltip>
      <Tooltip title="Hello, Antdv Next!" placement="bottom"><Button type="primary">Button</Button></Tooltip>
    </Flex>
  </Flex>
</UniqueProvider>`,
    render: () => (
      <UniqueProvider>
        <Flex vertical gap={8}>
          <Flex gap={8} justify="center">
            <SharedButton />
            <SharedButton />
          </Flex>
          <Flex gap={8} justify="center">
            <SharedButton placement="bottom" />
            <SharedButton placement="bottom" />
          </Flex>
        </Flex>
      </UniqueProvider>
    ),
  },
  {
    id: "tooltip-demo-placement",
    title: { zh: "位置", en: "Placement" },
    description: {
      zh: "位置有 12 个方向。",
      en: "There are 12 placement options available.",
    },
    span: 2,
    code: `import { Button, Flex, Tooltip } from "nui";

// 12 placements: topLeft/top/topRight, leftTop/left/leftBottom,
// rightTop/right/rightBottom, bottomLeft/bottom/bottomRight
<PlacementGrid />`,
    render: () => <PlacementGrid />,
  },
  {
    id: "tooltip-demo-arrow",
    title: { zh: "箭头展示", en: "Arrow" },
    description: {
      zh: "支持显示、隐藏以及将箭头保持居中定位。",
      en: "Support show, hide or keep arrow in the center.",
    },
    span: 2,
    code: `import { computed, signal } from "nsh";
import { Segmented, type TooltipProps } from "nui";

const arrow = signal<"Show" | "Hide" | "Center">("Show");
const mergedArrow = computed<TooltipProps["arrow"]>(() => {
  if (arrow() === "Show") return true;
  if (arrow() === "Hide") return false;
  return { pointAtCenter: true };
});

<Segmented
  value={arrow()}
  options={["Show", "Hide", "Center"]}
  onChange={(val) => arrow.set(val as "Show" | "Hide" | "Center")}
/>`,
    render: () => {
      const arrow = signal<"Show" | "Hide" | "Center">("Show");
      const mergedArrow = computed<TooltipProps["arrow"]>(() => {
        if (arrow() === "Show") return true;
        if (arrow() === "Hide") return false;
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
    id: "tooltip-demo-shift",
    title: { zh: "贴边偏移", en: "Auto Shift" },
    description: {
      zh: "当 Tooltip 贴边时，自动偏移并且调整箭头位置。当超出过多时，则一同滚出屏幕。",
      en: "Auto adjust Popup and arrow position when Tooltip is close to the edge of the screen. Will be out of screen when exceed limitation.",
    },
    code: `import { Scroll, signal, Text, View } from "nsh";
import { Button, Tooltip, useToken } from "nui";

const { token } = useToken();
const open = signal(false);

<Scroll style={{ height: 220, borderWidth: 1, borderColor: token().colorBorderSecondary, borderRadius: 8 }}>
  <View style={{ height: 520, alignItems: "center", justifyContent: "center", gap: 8 }}>
    <Tooltip
      title="Thanks for using antd. Have a nice day !"
      open={open()}
      onOpenChange={(next) => open.set(next)}
      trigger="click"
    >
      <Button type="primary" onClick={() => open.set(!open())}>
        Scroll The Window
      </Button>
    </Tooltip>
    <Text style={{ fontSize: 12, color: token().colorTextTertiary }}>
      Click to toggle tooltip, then scroll container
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
            <Tooltip
              title="Thanks for using antd. Have a nice day !"
              open={open()}
              onOpenChange={(next) => open.set(next)}
              trigger="click"
            >
              <Button type="primary" onClick={() => open.set(!open())}>
                Scroll The Window
              </Button>
            </Tooltip>
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextTertiary }}>
              Click to toggle tooltip, then scroll container
            </Text>
          </View>
        </Scroll>
      );
    },
  },
  {
    id: "tooltip-demo-force-align",
    title: { zh: "布局变化后重新对齐", en: "Realign after layout changes" },
    description: {
      zh: "布局变化后，通过 `ref` 调用 `forceAlign` 手动重新对齐。",
      en: "Call `forceAlign` through `ref` to realign after the layout changes.",
    },
    code: `import { cleanup, signal, Text, View } from "nsh";
import { Button, Space, Tooltip } from "nui";

const loaded = signal(false);
const open = signal(false);

const timer = setTimeout(() => loaded.set(true), 2000);
cleanup(() => clearTimeout(timer));

<View style={{ minHeight: 160, paddingTop: 16, gap: 12 }}>
  <If when={loaded()}>
    <View style={{ height: 80, justifyContent: "center" }}>
      <Text>Async content loaded.</Text>
    </View>
  </If>
  <Space>
    <Tooltip title="Tooltip stays aligned" open={open()} onOpenChange={(next) => open.set(next)} placement="top">
      <Button onClick={() => open.set(!open())}>Trigger</Button>
    </Tooltip>
    <Button size="small" onClick={() => loaded.set(!loaded())}>Toggle layout</Button>
  </Space>
</View>`,
    render: () => {
      const { token } = useToken();
      const loaded = signal(false);
      const open = signal(false);
      const timer = setTimeout(() => {
        loaded.set(true);
      }, 2000);
      cleanup(() => clearTimeout(timer));
      return (
        <View style={{ minHeight: 160, paddingTop: 16, gap: 12 }}>
          <If when={loaded()}>
            <View
              style={{
                height: 80,
                paddingHorizontal: 12,
                justifyContent: "center",
                borderRadius: token().borderRadius,
                backgroundColor: token().colorFillQuaternary,
              }}
            >
              <Text>Async content loaded.</Text>
            </View>
          </If>
          <Space wrap>
            <Tooltip
              title="Tooltip stays aligned"
              open={open()}
              onOpenChange={(next) => open.set(next)}
              trigger="click"
              placement="top"
            >
              <Button onClick={() => open.set(!open())}>Trigger</Button>
            </Tooltip>
            <Button size="small" onClick={() => loaded.set(!loaded())}>
              Toggle layout
            </Button>
          </Space>
        </View>
      );
    },
  },
  {
    id: "tooltip-demo-colorful",
    title: { zh: "多彩文字提示", en: "Colorful Tooltip" },
    description: {
      zh: "我们添加了多种预设色彩的文字提示样式，用作不同场景使用。",
      en: "We preset a series of colorful Tooltip styles for use in different situations.",
    },
    code: `import { Button, Divider, Space, Tooltip } from "nui";

const colors = ["pink", "red", "yellow", "orange", "cyan", "green", "blue", "purple", "geekblue", "magenta", "volcano", "gold", "lime"];
const customColors = ["#f50", "#2db7f5", "#87d068", "#108ee9"];

<>
  <Divider titlePlacement="start">Presets</Divider>
  <Space wrap>
    <Each of={colors} key={(c) => c}>
      {(c) => <Tooltip color={c()} title="prompt text"><Button>{c()}</Button></Tooltip>}
    </Each>
  </Space>
  <Divider titlePlacement="start">Custom</Divider>
  <Space wrap>
    <Each of={customColors} key={(c) => c}>
      {(c) => <Tooltip color={c()} title="prompt text"><Button>{c()}</Button></Tooltip>}
    </Each>
  </Space>
</>`,
    render: () => (
      <View>
        <Divider titlePlacement="start">Presets</Divider>
        <Space wrap>
          <Each of={PRESET_COLORS} key={(c) => c}>
            {(color) => (
              <Tooltip color={color()} title="prompt text">
                <Button>{color()}</Button>
              </Tooltip>
            )}
          </Each>
        </Space>
        <Divider titlePlacement="start">Custom</Divider>
        <Space wrap>
          <Each of={CUSTOM_COLORS} key={(c) => c}>
            {(color) => (
              <Tooltip color={color()} title="prompt text">
                <Button>{color()}</Button>
              </Tooltip>
            )}
          </Each>
        </Space>
      </View>
    ),
  },
  {
    id: "tooltip-demo-disabled",
    title: { zh: "禁用", en: "Disabled" },
    description: {
      zh: "通过设置 `:title=\"null\"` 或者 `title=\"\"` 可以禁用 Tooltip。",
      en: "The Tooltip can be disabled by setting `:title=\"null\"` or `title=\"\"`.",
    },
    code: `import { signal } from "nsh";
import { Button, Tooltip } from "nui";

const disabled = signal(true);

<Tooltip title={disabled() ? null : "prompt text"}>
  <Button onClick={() => disabled.set(!disabled())}>
    {disabled() ? "Enable" : "Disable"}
  </Button>
</Tooltip>`,
    render: () => {
      const disabled = signal(true);
      return (
        <Tooltip title={disabled() ? null : "prompt text"}>
          <Button onClick={() => disabled.set(!disabled())}>
            {() => (disabled() ? "Enable" : "Disable")}
          </Button>
        </Tooltip>
      );
    },
  },
  {
    id: "tooltip-demo-disabled-children",
    title: { zh: "禁用子组件", en: "Disabled children" },
    description: { zh: "Disabled 子元素。", en: "Disabled wrapper." },
    code: `import { Button, Checkbox, Input, InputNumber, Select, Space, Tooltip } from "nui";

const selectOptions = [{ value: "option", label: "Option" }];

<Space wrap>
  <Tooltip title="Thanks for using antd. Have a nice day !"><Button disabled>Disabled</Button></Tooltip>
  <Tooltip title="Thanks for using antd. Have a nice day !"><Input disabled placeholder="disabled" /></Tooltip>
  <Tooltip title="Thanks for using antd. Have a nice day !"><InputNumber disabled value={1} /></Tooltip>
  <Tooltip title="Thanks for using antd. Have a nice day !"><Checkbox disabled /></Tooltip>
  <Tooltip title="Thanks for using antd. Have a nice day !"><Select disabled options={selectOptions} value="option" /></Tooltip>
</Space>`,
    render: () => {
      const selectOptions = [{ value: "option", label: "Option" }];
      return (
        <Space wrap align="center">
          <Tooltip title="Thanks for using antd. Have a nice day !">
            <Button disabled>Disabled</Button>
          </Tooltip>
          <Tooltip title="Thanks for using antd. Have a nice day !">
            <Input disabled placeholder="disabled" style={{ width: 140 }} />
          </Tooltip>
          <Tooltip title="Thanks for using antd. Have a nice day !">
            <InputNumber disabled value={1} />
          </Tooltip>
          <Tooltip title="Thanks for using antd. Have a nice day !">
            <Checkbox disabled />
          </Tooltip>
          <Tooltip title="Thanks for using antd. Have a nice day !">
            <Select disabled options={selectOptions} value="option" style={{ width: 110 }} />
          </Tooltip>
        </Space>
      );
    },
  },
  {
    id: "tooltip-demo-wrap-custom-component",
    title: { zh: "自定义子组件", en: "Wrap custom component" },
    description: {
      zh: "与自定义组件一起使用.",
      en: "Use with a custom component.",
    },
    code: `import { Text } from "nsh";
import { Tooltip } from "nui";

function ComponentWithEvents() {
  return <Text>This text is inside a component with the necessary events exposed.</Text>;
}

<Tooltip title="prompt text">
  <ComponentWithEvents />
</Tooltip>`,
    render: () => (
      <Tooltip title="prompt text">
        <ComponentWithEvents />
      </Tooltip>
    ),
  },
  {
    id: "tooltip-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Tooltip 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Tooltip by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Text } from "nsh";
import { Button, Flex, Tooltip, useToken, type TooltipProps } from "nui";

const { token } = useToken();
const classes: TooltipProps["classes"] = { container: "demo-tooltip-container" };

const stylesObject: TooltipProps["styles"] = {
  container: {
    borderRadius: 12,
    padding: token().paddingXS,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: token().colorBorder,
  },
};

const stylesFn: TooltipProps["styles"] = (info) =>
  info.props.arrow === false
    ? {
        container: {
          backgroundColor: "rgba(53, 71, 125, 0.8)",
          padding: 12,
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: token().colorBorder,
        },
      }
    : {};

<Flex gap={16}>
  <Tooltip title="Object text" classes={classes} styles={stylesObject} arrow={false}>
    <Button>Object Style</Button>
  </Tooltip>
  <Tooltip title={<Text style={{ color: "#fff" }}>Function text</Text>} classes={classes} styles={stylesFn} arrow={false}>
    <Button type="primary">Function Style</Button>
  </Tooltip>
</Flex>`,
    render: () => {
      const { token } = useToken();
      const classes: TooltipProps["classes"] = {
        container: "demo-tooltip-container",
      };
      const stylesObject: TooltipProps["styles"] = {
        container: {
          borderRadius: 12,
          padding: token().paddingXS,
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: token().colorBorder,
        },
      };
      const stylesFn: TooltipProps["styles"] = (info) => {
        if (info?.props?.arrow === false) {
          return {
            container: {
              backgroundColor: "rgba(53, 71, 125, 0.8)",
              padding: 12,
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
          <Tooltip title="Object text" classes={classes} styles={stylesObject} arrow={false}>
            <Button>Object Style</Button>
          </Tooltip>
          <Tooltip
            title={<Text style={{ color: "#fff" }}>Function text</Text>}
            classes={classes}
            styles={stylesFn}
            arrow={false}
          >
            <Button type="primary">Function Style</Button>
          </Tooltip>
        </Flex>
      );
    },
  },
];
