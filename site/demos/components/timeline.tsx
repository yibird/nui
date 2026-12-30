import { signal, Text, View } from "nsh";
import {
  Button,
  ConfigProvider,
  Divider,
  Flex,
  Icon,
  Radio,
  RadioGroup,
  Timeline,
  TimelineItem,
  TypographyTitle,
  useToken,
  type TimelineItemType,
  type TimelineMode,
  type TimelineProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

export const TIMELINE_DEMOS: DemoItemSpec[] = [
  {
    id: "timeline-demo-basic",
    title: {
      zh: "基本用法",
      en: "Basic",
    },
    description: {
      zh: "基本的时间轴。",
      en: "Basic timeline.",
    },
    code: `import { Timeline } from "nui";

const items = [
  { content: "Create a services site 2015-09-01" },
  { content: "Solve initial network problems 2015-09-01" },
  { content: "Technical testing 2015-09-01" },
  { content: "Network problems being solved 2015-09-01" },
];

<Timeline items={items} />`,
    render: () => {
      const items: TimelineItemType[] = [
        { content: "Create a services site 2015-09-01" },
        { content: "Solve initial network problems 2015-09-01" },
        { content: "Technical testing 2015-09-01" },
        { content: "Network problems being solved 2015-09-01" },
      ];
      return <Timeline items={items} />;
    },
  },
  {
    id: "timeline-demo-variant",
    title: {
      zh: "变体样式",
      en: "Variant",
    },
    description: {
      zh: "通过 `variant` 设置时间轴的样式。",
      en: "Use the `variant` to set the style of the timeline.",
    },
    code: `import { Timeline } from "nui";

const items = [
  { content: "Create a services site 2015-09-01" },
  { content: "Solve initial network problems 2015-09-01" },
  { content: "Technical testing 2015-09-01" },
  { content: "Network problems being solved 2015-09-01" },
];

<Timeline variant="filled" items={items} />`,
    render: () => {
      const items: TimelineItemType[] = [
        { content: "Create a services site 2015-09-01" },
        { content: "Solve initial network problems 2015-09-01" },
        { content: "Technical testing 2015-09-01" },
        { content: "Network problems being solved 2015-09-01" },
      ];
      return <Timeline variant="filled" items={items} />;
    },
  },
  {
    id: "timeline-demo-filled-icon",
    title: {
      zh: "填充样式下的自定义图标",
      en: "Custom icons in the filled variant",
    },
    description: {
      zh: "填充样式下，自定义图标保持可见，并与 `dotBg` 组件 Token 配合使用。",
      en: "Custom icons stay visible with the filled variant, also together with the `dotBg` component token.",
    },
    code: `import { ConfigProvider, Flex, Icon, Timeline, type TimelineItemType } from "nui";

const iconItems: TimelineItemType[] = [
  { color: "blue", icon: <Icon name="clock-circle" size={14} />, content: "Blue clock" },
  { color: "red", icon: <Icon name="clock-circle" size={14} />, content: "Red clock" },
  { loading: true, content: "Loading" },
];

const theme = { components: { Timeline: { dotBg: "yellow" } } };

<Flex wrap gap="large">
  <Timeline variant="filled" items={[{ content: "Filled" }, ...iconItems]} />
  <ConfigProvider theme={theme}>
    <Timeline variant="filled" items={[{ content: "Filled with dotBg" }, ...iconItems]} />
    <Timeline variant="outlined" items={[{ content: "Outlined with dotBg" }, ...iconItems]} />
  </ConfigProvider>
</Flex>`,
    render: () => {
      const iconItems: TimelineItemType[] = [
        { color: "blue", icon: <Icon name="clock-circle" size={14} />, content: "Blue clock" },
        { color: "red", icon: <Icon name="clock-circle" size={14} />, content: "Red clock" },
        { loading: true, content: "Loading" },
      ];
      const theme = { components: { Timeline: { dotBg: "yellow" } } };

      return (
        <Flex wrap gap="large">
          <Timeline variant="filled" items={[{ content: "Filled" }, ...iconItems]} />
          <ConfigProvider theme={theme}>
            <Timeline variant="filled" items={[{ content: "Filled with dotBg" }, ...iconItems]} />
            <Timeline
              variant="outlined"
              items={[{ content: "Outlined with dotBg" }, ...iconItems]}
            />
          </ConfigProvider>
        </Flex>
      );
    },
  },
  {
    id: "timeline-demo-pending",
    title: {
      zh: "等待及排序",
      en: "Pending",
    },
    description: {
      zh: "节点支持 `loading` 属性表示加载，`reverse` 属性用于控制节点排序。",
      en: "Node supports `loading` to indicate loading, and `reverse` property to control the order of nodes.",
    },
    code: `import { signal } from "nsh";
import { Button, Flex, Timeline } from "nui";

const reverse = signal(false);
const items = [
  { content: "Create a services site 2015-09-01" },
  { content: "Solve initial network problems 2015-09-01" },
  { content: "Technical testing 2015-09-01" },
  { loading: true, content: "Recording..." },
];

<Flex vertical gap="medium" align="flex-start">
  <Timeline reverse={reverse()} items={items} />
  <Button type="primary" onPress={() => reverse.update((v) => !v)}>
    Toggle Reverse
  </Button>
</Flex>`,
    render: () => {
      const reverse = signal(false);
      const items: TimelineItemType[] = [
        { content: "Create a services site 2015-09-01" },
        { content: "Solve initial network problems 2015-09-01" },
        { content: "Technical testing 2015-09-01" },
        { loading: true, content: "Recording..." },
      ];

      return (
        <Flex vertical gap="medium" align="flex-start">
          <Timeline reverse={reverse()} items={items} />
          <Button type="primary" onPress={() => reverse.update((v) => !v)}>
            Toggle Reverse
          </Button>
        </Flex>
      );
    },
  },
  {
    id: "timeline-demo-alternate",
    title: {
      zh: "交替展现",
      en: "Alternate",
    },
    description: {
      zh: "内容在时间轴两侧轮流出现。",
      en: "Alternate timeline.",
    },
    code: `import { Icon, Timeline } from "nui";

<Timeline
  mode="alternate"
  items={[
    { content: "Create a services site 2015-09-01" },
    { content: "Solve initial network problems 2015-09-01", color: "green" },
    { icon: <Icon name="clock-circle" size={16} />, content: "Sed ut perspiciatis..." },
    { color: "red", content: "Network problems being solved 2015-09-01" },
    { content: "Create a services site 2015-09-01" },
    { icon: <Icon name="clock-circle" size={16} />, content: "Technical testing 2015-09-01" },
  ]}
/>`,
    render: () => {
      const items: TimelineItemType[] = [
        { content: "Create a services site 2015-09-01" },
        { content: "Solve initial network problems 2015-09-01", color: "green" },
        {
          icon: <Icon name="clock-circle" size={16} />,
          content:
            "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
        },
        { color: "red", content: "Network problems being solved 2015-09-01" },
        { content: "Create a services site 2015-09-01" },
        {
          icon: <Icon name="clock-circle" size={16} />,
          content: "Technical testing 2015-09-01",
        },
      ];
      return <Timeline mode="alternate" items={items} />;
    },
  },
  {
    id: "timeline-demo-horizontal",
    title: {
      zh: "水平布局",
      en: "Horizontal",
    },
    description: {
      zh: "水平方向的时间线。",
      en: "Horizontal layout.",
    },
    span: 2,
    code: `import { Divider, Flex, Timeline } from "nui";

const items = [
  { content: "Init" },
  { content: "Start" },
  { content: "Pending" },
  { content: "Complete" },
];

<Flex vertical>
  <Timeline mode="start" orientation="horizontal" items={items} />
  <Divider />
  <Timeline mode="right" orientation="horizontal" items={items} />
  <Divider />
  <Timeline mode="alternate" orientation="horizontal" items={items} />
</Flex>`,
    render: () => {
      const items: TimelineItemType[] = [
        { content: "Init" },
        { content: "Start" },
        { content: "Pending" },
        { content: "Complete" },
      ];
      return (
        <Flex vertical>
          <Timeline mode="start" orientation="horizontal" items={items} />
          <Divider />
          <Timeline mode="right" orientation="horizontal" items={items} />
          <Divider />
          <Timeline mode="alternate" orientation="horizontal" items={items} />
        </Flex>
      );
    },
  },
  {
    id: "timeline-demo-custom",
    title: {
      zh: "自定义时间轴点",
      en: "Custom",
    },
    description: {
      zh: "可以设置为图标或其他自定义元素。",
      en: "Set a node as an icon or other custom element.",
    },
    code: `import { Icon, Timeline, useToken } from "nui";

const { token } = useToken();
<Timeline
  items={[
    { content: "Create a services site 2015-09-01" },
    { content: "Solve initial network problems 2015-09-01" },
    {
      icon: <Icon name="clock-circle" size={20} color={token().colorError} style={{ backgroundColor: token().colorBgContainer }} />,
      color: "red",
      content: "Technical testing 2015-09-01",
    },
    { content: "Network problems being solved 2015-09-01" },
  ]}
/>`,
    render: () => {
      const { token } = useToken();
      const items: TimelineItemType[] = [
        { content: "Create a services site 2015-09-01" },
        { content: "Solve initial network problems 2015-09-01" },
        {
          icon: (
            <Icon
              name="clock-circle"
              size={20}
              color={token().colorError}
              style={{ backgroundColor: token().colorBgContainer }}
            />
          ),
          color: "red",
          content: "Technical testing 2015-09-01",
        },
        { content: "Network problems being solved 2015-09-01" },
      ];
      return <Timeline items={items} />;
    },
  },
  {
    id: "timeline-demo-dot-render",
    title: {
      zh: "自定义渲染函数",
      en: "Dot render",
    },
    description: {
      zh: "通过 `dotRender` 插槽（或同名函数 prop）按 item 统一自定义时间轴点；插槽未渲染内容时，回退到 item 自身的 `icon` 或默认圆点。`labelRender` / `contentRender` 用法相同。",
      en: "Customize timeline dots per item with the `dotRender` slot (or the prop of the same name). When the slot renders nothing for an item, it falls back to the item `icon` or the default dot. `labelRender` / `contentRender` work the same way.",
    },
    code: `import { View } from "nsh";
import { Icon, Timeline, useToken } from "nui";

const items = [
  { content: "Create a services site 2015-09-01", state: "done" },
  { content: "Solve initial network problems 2015-09-01", state: "done" },
  { content: "Technical testing 2015-09-01", color: "red", state: "failed" },
  { content: "Network problems being solved 2015-09-01" },
];

<Timeline
  items={items}
  dotRender={({ item, index }) => {
    const state = items[index]?.state;
    if (state === "done") return <Icon name="check-circle" size={16} color={token().colorPrimary} />;
    if (state === "failed") return <Icon name="close-circle" size={16} color={token().colorError} />;
    return <View style={{ width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: token().colorPrimary, backgroundColor: token().colorBgContainer }} />;
  }}
/>`,
    render: () => {
      const { token } = useToken();
      const items: Array<TimelineItemType & { state?: "done" | "failed" }> = [
        { content: "Create a services site 2015-09-01", state: "done" },
        { content: "Solve initial network problems 2015-09-01", state: "done" },
        { content: "Technical testing 2015-09-01", color: "red", state: "failed" },
        { content: "Network problems being solved 2015-09-01" },
      ];
      return (
        <Timeline
          items={items}
          dotRender={({ index }) => {
            const state = items[index]?.state;
            if (state === "done") {
              return (
                <Icon
                  name="check-circle"
                  size={16}
                  color={token().colorPrimary}
                  style={{ backgroundColor: token().colorBgContainer }}
                />
              );
            }
            if (state === "failed") {
              return (
                <Icon
                  name="close-circle"
                  size={16}
                  color={token().colorError}
                  style={{ backgroundColor: token().colorBgContainer }}
                />
              );
            }
            return (
              <View
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  borderWidth: 2,
                  borderColor: token().colorPrimary,
                  backgroundColor: token().colorBgContainer,
                }}
              />
            );
          }}
        />
      );
    },
  },
  {
    id: "timeline-demo-sfc",
    title: {
      zh: "SFC 模式",
      en: "SFC Mode",
    },
    description: {
      zh: "支持sfc的模式",
      en: "support sfc mode",
    },
    code: `import { Text } from "nsh";
import { Icon, Timeline, TimelineItem, useToken } from "nui";

const { token } = useToken();
<Timeline>
  <TimelineItem>测试</TimelineItem>
  <TimelineItem color="red" icon={<Icon name="clock-circle" size={14} color={token().colorError} />}>
    <Text style={{ color: token().colorPrimary }}>测试</Text>
  </TimelineItem>
</Timeline>`,
    render: () => {
      const { token } = useToken();
      return (
        <Timeline>
          <TimelineItem>测试</TimelineItem>
          <TimelineItem
            color="red"
            icon={<Icon name="clock-circle" size={14} color={token().colorError} />}
          >
            <Text style={{ color: token().colorPrimary }}>测试</Text>
          </TimelineItem>
        </Timeline>
      );
    },
  },
  {
    id: "timeline-demo-end",
    title: {
      zh: "另一侧时间轴点",
      en: "Right Alternate",
    },
    description: {
      zh: "时间轴点可以在另一侧。",
      en: "End alternate timeline.",
    },
    code: `import { Icon, Timeline } from "nui";

<Timeline
  mode="right"
  items={[
    { content: "Create a services site 2015-09-01" },
    { content: "Solve initial network problems 2015-09-01" },
    { icon: <Icon name="clock-circle" size={14} />, color: "red", content: "Technical testing 2015-09-01" },
    { content: "Network problems being solved 2015-09-01" },
  ]}
/>`,
    render: () => {
      const items: TimelineItemType[] = [
        { content: "Create a services site 2015-09-01" },
        { content: "Solve initial network problems 2015-09-01" },
        {
          icon: <Icon name="clock-circle" size={14} />,
          color: "red",
          content: "Technical testing 2015-09-01",
        },
        { content: "Network problems being solved 2015-09-01" },
      ];
      return <Timeline mode="right" items={items} />;
    },
  },
  {
    id: "timeline-demo-title",
    title: {
      zh: "标题",
      en: "Label",
    },
    description: {
      zh: "使用 `title` 标签单独展示时间。",
      en: "Use `title` show time alone.",
    },
    code: `import { signal, View } from "nsh";
import { Radio, RadioGroup, Timeline, type TimelineMode } from "nui";

const mode = signal<TimelineMode>("start");
const items = [
  { title: "2015-09-01", content: "Create a services" },
  { title: "2015-09-01 09:12:11", content: "Solve initial network problems" },
  { content: "Technical testing" },
  { title: "2015-09-01 09:12:11", content: "Network problems being solved" },
];

<View>
  <RadioGroup value={mode()} onChange={(v) => mode.set(v as TimelineMode)} style={{ marginBottom: 20 }}>
    <Radio value="start">Start</Radio>
    <Radio value="end">End</Radio>
    <Radio value="alternate">Alternate</Radio>
  </RadioGroup>
  <Timeline mode={mode()} items={items} />
</View>`,
    render: () => {
      const mode = signal<TimelineMode>("start");
      const items: TimelineItemType[] = [
        { title: "2015-09-01", content: "Create a services" },
        { title: "2015-09-01 09:12:11", content: "Solve initial network problems" },
        { content: "Technical testing" },
        { title: "2015-09-01 09:12:11", content: "Network problems being solved" },
      ];

      return (
        <View>
          <RadioGroup
            value={mode()}
            onChange={(v) => mode.set(v as TimelineMode)}
            style={{ marginBottom: 20 }}
          >
            <Radio value="start">Start</Radio>
            <Radio value="end">End</Radio>
            <Radio value="alternate">Alternate</Radio>
          </RadioGroup>
          <Timeline mode={mode()} items={items} />
        </View>
      );
    },
  },
  {
    id: "timeline-demo-title-span",
    title: {
      zh: "标题占比",
      en: "Title Offset",
    },
    description: {
      zh: "使用 `titleSpan` 设置标题占比空间。",
      en: "Use `titleSpan` to set the title span space.",
    },
    code: `import { Flex, Timeline, TypographyTitle } from "nui";

const items = [
  { title: "05:10", content: "Create a services" },
  { title: "09:03", content: "Solve initial network problems" },
  { content: "Technical testing" },
  { title: "11:28", content: "Network problems being solved" },
];

<Flex vertical gap="medium">
  <TypographyTitle level={5} style={{ margin: 0 }}>titleSpan = 100px</TypographyTitle>
  <Timeline items={items} titleSpan="100px" />
  <TypographyTitle level={5} style={{ margin: 0 }}>titleSpan = 25%</TypographyTitle>
  <Timeline items={items} titleSpan="25%" />
  <TypographyTitle level={5} style={{ margin: 0 }}>titleSpan = 18, mode = end</TypographyTitle>
  <Timeline items={items} titleSpan={18} mode="end" />
</Flex>`,
    render: () => {
      const items: TimelineItemType[] = [
        { title: "05:10", content: "Create a services" },
        { title: "09:03", content: "Solve initial network problems" },
        { content: "Technical testing" },
        { title: "11:28", content: "Network problems being solved" },
      ];
      return (
        <Flex vertical gap="medium">
          <TypographyTitle level={5} style={{ margin: 0 }}>
            titleSpan = 100px
          </TypographyTitle>
          <Timeline items={items} titleSpan="100px" />
          <TypographyTitle level={5} style={{ margin: 0 }}>
            titleSpan = 25%
          </TypographyTitle>
          <Timeline items={items} titleSpan="25%" />
          <TypographyTitle level={5} style={{ margin: 0 }}>
            titleSpan = 18, mode = end
          </TypographyTitle>
          <Timeline items={items} titleSpan={18} mode="end" />
        </Flex>
      );
    },
  },
  {
    id: "timeline-demo-style-class",
    title: {
      zh: "自定义语义化自定义",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Timeline 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Timeline by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Flex, Timeline, type TimelineProps } from "nui";

const classes = { root: "custom-timeline-root" };
const styles: TimelineProps["styles"] = { itemIcon: { borderColor: "#1890ff" } };
const stylesFn: TimelineProps["styles"] = (info) =>
  info.props.orientation === "vertical"
    ? { root: { paddingVertical: 10, paddingHorizontal: 6, borderWidth: 1, borderColor: "#A294F9", borderRadius: 4 } }
    : {};`,
    render: () => {
      const classes = { root: "custom-timeline-root" };
      const styles: TimelineProps["styles"] = {
        root: { padding: 8, borderRadius: 4 },
        itemIcon: { borderColor: "#1890ff" },
      };
      const stylesFn: TimelineProps["styles"] = (info) => {
        if (info.props.orientation === "vertical") {
          return {
            root: {
              paddingVertical: 10,
              paddingHorizontal: 6,
              borderWidth: 1,
              borderColor: "#A294F9",
              borderRadius: 4,
            },
            itemIcon: { borderColor: "#A294F9" },
          };
        }
        return {};
      };
      const items: TimelineItemType[] = [
        { title: "2015-09-01", content: "Create a services site" },
        { title: "2015-09-01 09:12:11", content: "Solve initial network problems" },
        { content: "Technical testing" },
      ];
      return (
        <Flex vertical gap="medium">
          <Timeline items={items} orientation="horizontal" styles={styles} classes={classes} />
          <Timeline items={items} orientation="vertical" styles={stylesFn} classes={classes} />
        </Flex>
      );
    },
  },
  {
    id: "timeline-demo-semantic",
    title: {
      zh: "语义化结构",
      en: "Semantic Sample",
    },
    description: {
      zh: "通过语义化结构，可以实现更丰富的定制样式。",
      en: "Achieve richer custom styles by using semantic structure.",
    },
    code: `import { Timeline, type TimelineItemType } from "nui";

const items: TimelineItemType[] = [
  { content: "Create a services site 2015-09-01" },
  {
    content: "Solve initial network problems 2015-09-01",
    styles: { item: { height: 100 }, itemRail: { borderStyle: "dashed" } },
  },
  {
    content: "...for a long time...",
    styles: {
      item: { height: 100 },
      itemRail: { borderStyle: "dashed" },
      itemContent: { opacity: 0.45 },
    },
  },
  { content: "Technical testing 2015-09-01" },
  { content: "Network problems being solved 2015-09-01" },
];

<Timeline items={items} />`,
    render: () => {
      const items: TimelineItemType[] = [
        { content: "Create a services site 2015-09-01" },
        {
          content: "Solve initial network problems 2015-09-01",
          styles: {
            item: { height: 100 },
            itemRail: { borderStyle: "dashed" },
          },
        },
        {
          content: "...for a long time...",
          styles: {
            item: { height: 100 },
            itemRail: { borderStyle: "dashed" },
            itemContent: { opacity: 0.45 },
          },
        },
        { content: "Technical testing 2015-09-01" },
        { content: "Network problems being solved 2015-09-01" },
      ];
      return <Timeline items={items} />;
    },
  },
];
