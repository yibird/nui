import { signal, Text, View } from "nsh";
import {
  Collapse,
  Divider,
  Flex,
  Icon,
  Select,
  Space,
  Tag,
  useToken,
  type CollapseItemType,
  type CollapseProps,
  type ExpandIconPlacement,
} from "nui";
import type { DemoItemSpec } from "../../types";

const DOG_TEXT =
  "A dog is a type of domesticated animal. Known for its loyalty and faithfulness, it can be found as a welcome guest in many households across the world.";

const CARET_RIGHT_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M8 5l10 7-10 7V5z"/></svg>`;

const THIRD_PARTY_CHART_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 14l4-4 3 3 5-6"/></svg>`;

function makeBasicItems(): CollapseItemType[] {
  return [
    { key: "1", label: "This is panel header 1", content: <Text>{DOG_TEXT}</Text> },
    { key: "2", label: "This is panel header 2", content: <Text>{DOG_TEXT}</Text> },
    { key: "3", label: "This is panel header 3", content: <Text>{DOG_TEXT}</Text> },
  ];
}

export const COLLAPSE_DEMOS: DemoItemSpec[] = [
  {
    id: "collapse-demo-basic",
    title: {
      zh: "折叠面板",
      en: "Collapse",
    },
    description: {
      zh: "可以同时展开多个面板，这个例子默认展开了第一个。",
      en: "By default, any number of panels can be expanded at a time. The first panel is expanded in this example.",
    },
    code: `import { Text } from "nsh";
import { Collapse } from "nui";

const text = "A dog is a type of domesticated animal. Known for its loyalty and faithfulness, it can be found as a welcome guest in many households across the world.";

const items = [
  { key: "1", label: "This is panel header 1", content: <Text>{text}</Text> },
  { key: "2", label: "This is panel header 2", content: <Text>{text}</Text> },
  { key: "3", label: "This is panel header 3", content: <Text>{text}</Text> },
];

<Collapse items={items} defaultActiveKey={["1"]} onChange={(key) => console.log(key)} />`,
    render: () => (
      <Collapse
        items={makeBasicItems()}
        defaultActiveKey={["1"]}
        onChange={(key) => console.log(key)}
      />
    ),
  },
  {
    id: "collapse-demo-size",
    title: {
      zh: "面板尺寸",
      en: "Size",
    },
    description: {
      zh: "折叠面板有大、中、小三种尺寸。 通过设置 `size` 为 `large` `small` 分别把折叠面板设为大、小尺寸。若不设置 `size`，则尺寸默认为中。",
      en: "Antdv Next supports a default collapse size as well as a large and small size. If a large or small collapse is desired, set the `size` property to either `large` or `small` respectively. Omit the `size` property for a collapse with the default size.",
    },
    code: `import { Text, View } from "nsh";
import { Collapse, Divider } from "nui";

const text = "A dog is a type of domesticated animal...";

<View>
  <Divider titlePlacement="start">Default Size</Divider>
  <Collapse items={[{ key: "1", label: "This is default size panel header", content: <Text>{text}</Text> }]} />
  <Divider titlePlacement="start">Small Size</Divider>
  <Collapse size="small" items={[{ key: "1", label: "This is small size panel header", content: <Text>{text}</Text> }]} />
  <Divider titlePlacement="start">Large Size</Divider>
  <Collapse size="large" items={[{ key: "1", label: "This is large size panel header", content: <Text>{text}</Text> }]} />
</View>`,
    render: () => (
      <View>
        <Divider titlePlacement="start">Default Size</Divider>
        <Collapse
          items={[
            {
              key: "1",
              label: "This is default size panel header",
              content: <Text>{DOG_TEXT}</Text>,
            },
          ]}
        />
        <Divider titlePlacement="start">Small Size</Divider>
        <Collapse
          size="small"
          items={[
            {
              key: "1",
              label: "This is small size panel header",
              content: <Text>{DOG_TEXT}</Text>,
            },
          ]}
        />
        <Divider titlePlacement="start">Large Size</Divider>
        <Collapse
          size="large"
          items={[
            {
              key: "1",
              label: "This is large size panel header",
              content: <Text>{DOG_TEXT}</Text>,
            },
          ]}
        />
      </View>
    ),
  },
  {
    id: "collapse-demo-accordion",
    title: {
      zh: "手风琴",
      en: "Accordion",
    },
    description: {
      zh: "手风琴模式，始终只有一个面板处在激活状态。",
      en: "In accordion mode, only one panel can be expanded at a time.",
    },
    code: `import { Text } from "nsh";
import { Collapse } from "nui";

const items = [
  { key: "1", label: "This is panel header 1", content: <Text>{text}</Text> },
  { key: "2", label: "This is panel header 2", content: <Text>{text}</Text> },
  { key: "3", label: "This is panel header 3", content: <Text>{text}</Text> },
];

<Collapse accordion items={items} />`,
    render: () => <Collapse accordion items={makeBasicItems()} />,
  },
  {
    id: "collapse-demo-mix",
    title: {
      zh: "面板嵌套",
      en: "Nested panel",
    },
    description: {
      zh: "嵌套折叠面板。",
      en: "`Collapse` is nested inside the `Collapse`.",
    },
    code: `import { Text } from "nsh";
import { Collapse } from "nui";

const itemsNest = [
  { key: "1", label: "This is panel nest panel", content: <Text>{text}</Text> },
];

const items = [
  {
    key: "1",
    label: "This is panel header 1",
    content: <Collapse defaultActiveKey={["1"]} items={itemsNest} />,
  },
  { key: "2", label: "This is panel header 2", content: <Text>{text}</Text> },
  { key: "3", label: "This is panel header 3", content: <Text>{text}</Text> },
];

<Collapse items={items} onChange={(key) => console.log(key)} />`,
    render: () => {
      const itemsNest: CollapseItemType[] = [
        { key: "1", label: "This is panel nest panel", content: <Text>{DOG_TEXT}</Text> },
      ];
      const items: CollapseItemType[] = [
        {
          key: "1",
          label: "This is panel header 1",
          content: <Collapse defaultActiveKey={["1"]} items={itemsNest} />,
        },
        { key: "2", label: "This is panel header 2", content: <Text>{DOG_TEXT}</Text> },
        { key: "3", label: "This is panel header 3", content: <Text>{DOG_TEXT}</Text> },
      ];
      return <Collapse items={items} onChange={(key) => console.log(key)} />;
    },
  },
  {
    id: "collapse-demo-borderless",
    title: {
      zh: "简洁风格",
      en: "Borderless",
    },
    description: {
      zh: "一套没有边框的简洁样式。",
      en: "A borderless style of Collapse.",
    },
    code: `import { Text } from "nsh";
import { Collapse } from "nui";

const items = [
  { key: "1", label: "This is panel header 1", content: <Text style={{ paddingLeft: 24 }}>{text}</Text> },
  { key: "2", label: "This is panel header 2", content: <Text style={{ paddingLeft: 24 }}>{text}</Text> },
  { key: "3", label: "This is panel header 3", content: <Text style={{ paddingLeft: 24 }}>{text}</Text> },
];

<Collapse items={items} bordered={false} defaultActiveKey={["1"]} />`,
    render: () => {
      const items: CollapseItemType[] = [
        {
          key: "1",
          label: "This is panel header 1",
          content: <Text style={{ paddingLeft: 24 }}>{DOG_TEXT}</Text>,
        },
        {
          key: "2",
          label: "This is panel header 2",
          content: <Text style={{ paddingLeft: 24 }}>{DOG_TEXT}</Text>,
        },
        {
          key: "3",
          label: "This is panel header 3",
          content: <Text style={{ paddingLeft: 24 }}>{DOG_TEXT}</Text>,
        },
      ];
      return <Collapse items={items} bordered={false} defaultActiveKey={["1"]} />;
    },
  },
  {
    id: "collapse-demo-custom",
    title: {
      zh: "自定义面板",
      en: "Custom Panel",
    },
    description: {
      zh: "自定义各个面板的背景色、圆角、边距和图标。",
      en: "Customize the background, border, margin styles and icon for each panel.",
    },
    code: `import { Text } from "nsh";
import { Collapse, Icon, useToken, type CollapseProps } from "nui";

const { token } = useToken();
const panelStyle = () => ({
  marginBottom: 24,
  backgroundColor: token().colorFillAlter,
  borderRadius: token().borderRadiusLG,
  borderWidth: 0,
});

const expandIcon: CollapseProps["expandIcon"] = (panelProps) => (
  <Icon svg={CARET_RIGHT_SVG} size={12} rotate={panelProps.isActive ? 90 : 0} />
);

<Collapse
  items={items}
  bordered={false}
  defaultActiveKey={["1"]}
  expandIcon={expandIcon}
  style={{ backgroundColor: token().colorBgContainer }}
/>`,
    render: () => {
      const { token } = useToken();
      const panelStyle = () => ({
        marginBottom: 24,
        backgroundColor: token().colorFillAlter,
        borderRadius: token().borderRadiusLG,
        borderWidth: 0,
      });
      const items = () => [
        { key: "1", label: "This is panel header 1", content: <Text>{DOG_TEXT}</Text>, style: panelStyle() },
        { key: "2", label: "This is panel header 2", content: <Text>{DOG_TEXT}</Text>, style: panelStyle() },
        { key: "3", label: "This is panel header 3", content: <Text>{DOG_TEXT}</Text>, style: panelStyle() },
      ];
      const expandIcon: CollapseProps["expandIcon"] = (panelProps) => (
        <Icon
          svg={CARET_RIGHT_SVG}
          size={12}
          color={token().colorTextSecondary}
          rotate={panelProps.isActive ? 90 : 0}
        />
      );
      return (
        <Collapse
          items={items()}
          bordered={false}
          defaultActiveKey={["1"]}
          expandIcon={expandIcon}
          style={{ backgroundColor: token().colorBgContainer }}
        />
      );
    },
  },
  {
    id: "collapse-demo-icon",
    title: {
      zh: "面板图标",
      en: "Panel Icon",
    },
    description: {
      zh: "面板标题可以带图标，这里用 `labelRender` 插槽渲染。第三方图标库渲染出的是裸 `<svg>`， 同样与标题文字垂直居中对齐。",
      en: "The panel header can carry an icon, rendered here through the `labelRender` slot. Icons from third-party libraries render as a bare `<svg>` and stay vertically centred with the title text just the same.",
    },
    code: `import { Text, View } from "nsh";
import { Collapse, Icon } from "nui";

const items = [
  { key: "1", label: "Panel with an Ant Design icon", content: <Text>{text}</Text> },
  { key: "2", label: "Panel with a third-party icon", content: <Text>{text}</Text> },
];

<Collapse
  items={items}
  defaultActiveKey={["1"]}
  labelRender={({ item }) => (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      {item.key === "1" ? <Icon name="smile" size={14} /> : <Icon svg={CHART_SVG} size={14} />}
      <Text>{item.label}</Text>
    </View>
  )}
/>`,
    render: () => {
      const { token } = useToken();
      const items: CollapseItemType[] = [
        { key: "1", label: "Panel with an Ant Design icon", content: <Text>{DOG_TEXT}</Text> },
        { key: "2", label: "Panel with a third-party icon", content: <Text>{DOG_TEXT}</Text> },
      ];
      return (
        <Collapse
          items={items}
          defaultActiveKey={["1"]}
          labelRender={({ item }) => (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              {item.key === "1" ? (
                <Icon name="smile" size={14} color={token().colorTextHeading} />
              ) : (
                <Icon svg={THIRD_PARTY_CHART_SVG} size={14} color={token().colorTextHeading} />
              )}
              <Text style={{ fontSize: token().fontSize, color: token().colorTextHeading }}>
                {String(item.label ?? "")}
              </Text>
            </View>
          )}
        />
      );
    },
  },
  {
    id: "collapse-demo-sfc",
    title: {
      zh: "标签模式",
      en: "SFC Mode",
    },
    description: {
      zh: "支持使用 `a-collapse-panel` 标签编写 SFC 模式。",
      en: "Support SFC mode with `a-collapse-panel`.",
    },
    code: `import { signal, Text } from "nsh";
import { Collapse, Tag } from "nui";

const activeKeys = signal<string[]>(["1"]);

<Collapse activeKey={activeKeys()} onChange={activeKeys.set}>
  <Collapse.Panel panelKey="1" header="This is panel header 1">
    <Text>A dog is a type of domesticated animal. Known for its loyalty and faithfulness.</Text>
  </Collapse.Panel>
  <Collapse.Panel
    panelKey="2"
    header={<Text>This is panel header 2</Text>}
    extra={<Tag color="blue">Extra</Tag>}
  >
    <Text>It can be found as a welcome guest in many households across the world.</Text>
  </Collapse.Panel>
</Collapse>`,
    render: () => {
      const activeKeys = signal<string[]>(["1"]);
      return (
        <Collapse activeKey={activeKeys()} onChange={activeKeys.set}>
          <Collapse.Panel panelKey="1" header="This is panel header 1">
            <Text>A dog is a type of domesticated animal. Known for its loyalty and faithfulness.</Text>
          </Collapse.Panel>
          <Collapse.Panel
            panelKey="2"
            header="This is panel header 2"
            extra={<Tag color="blue">Extra</Tag>}
          >
            <Text>It can be found as a welcome guest in many households across the world.</Text>
          </Collapse.Panel>
        </Collapse>
      );
    },
  },
  {
    id: "collapse-demo-noarrow",
    title: {
      zh: "隐藏箭头",
      en: "No arrow",
    },
    description: {
      zh: "你可以通过 `showArrow=false` 隐藏折叠面板的箭头图标。",
      en: "You can hide the arrow icon by passing `showArrow=false` to the panel.",
    },
    code: `import { Text } from "nsh";
import { Collapse } from "nui";

const items = [
  { key: "1", label: "This is panel header with arrow icon", content: <Text>{text}</Text> },
  {
    key: "2",
    label: "This is panel header with no arrow icon",
    content: <Text>{text}</Text>,
    showArrow: false,
  },
];

<Collapse items={items} defaultActiveKey={["1"]} onChange={(key) => console.log(key)} />`,
    render: () => {
      const items: CollapseItemType[] = [
        {
          key: "1",
          label: "This is panel header with arrow icon",
          content: <Text>{DOG_TEXT}</Text>,
        },
        {
          key: "2",
          label: "This is panel header with no arrow icon",
          content: <Text>{DOG_TEXT}</Text>,
          showArrow: false,
        },
      ];
      return (
        <Collapse items={items} defaultActiveKey={["1"]} onChange={(key) => console.log(key)} />
      );
    },
  },
  {
    id: "collapse-demo-extra",
    title: {
      zh: "额外节点",
      en: "Extra node",
    },
    description: {
      zh: "自定义渲染每个面板右上角的内容。",
      en: "Render extra element in the top-right corner of each panel.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Collapse, Icon, Select, type ExpandIconPlacement } from "nui";

const expandIconPlacement = signal<ExpandIconPlacement>("start");
const placementOptions = [
  { label: "start", value: "start" },
  { label: "end", value: "end" },
];
const genExtra = () => <Icon name="setting" size={14} onClick={() => console.log("settings")} />;

<View style={{ gap: 16 }}>
  <Collapse
    items={[
      { key: "1", label: "This is panel header 1", content: <Text>{text}</Text>, extra: genExtra() },
      { key: "2", label: "This is panel header 2", content: <Text>{text}</Text>, extra: genExtra() },
      { key: "3", label: "This is panel header 3", content: <Text>{text}</Text>, extra: genExtra() },
    ]}
    defaultActiveKey={["1"]}
    expandIconPlacement={expandIconPlacement()}
  />
  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
    <Text>Expand Icon Placement:</Text>
    <Select
      value={expandIconPlacement()}
      options={placementOptions}
      onChange={(val) => expandIconPlacement.set((val as ExpandIconPlacement) ?? "start")}
    />
  </View>
</View>`,
    render: () => {
      const { token } = useToken();
      const expandIconPlacement = signal<ExpandIconPlacement>("start");
      const placementOptions = [
        { label: "start", value: "start" },
        { label: "end", value: "end" },
      ];
      const genExtra = () => (
        <Icon
          name="setting"
          size={14}
          color={token().colorTextSecondary}
          onClick={() => console.log("extra setting clicked")}
        />
      );
      const items: CollapseItemType[] = [
        { key: "1", label: "This is panel header 1", content: <Text>{DOG_TEXT}</Text>, extra: genExtra() },
        { key: "2", label: "This is panel header 2", content: <Text>{DOG_TEXT}</Text>, extra: genExtra() },
        { key: "3", label: "This is panel header 3", content: <Text>{DOG_TEXT}</Text>, extra: genExtra() },
      ];
      return (
        <View style={{ gap: 16 }}>
          <Collapse
            items={items}
            defaultActiveKey={["1"]}
            expandIconPlacement={expandIconPlacement()}
            onChange={(key) => console.log(key)}
          />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
              Expand Icon Placement:
            </Text>
            <Select
              value={expandIconPlacement()}
              options={placementOptions}
              style={{ width: 120 }}
              onChange={(val) => {
                if (val === "start" || val === "end") expandIconPlacement.set(val);
              }}
            />
          </View>
        </View>
      );
    },
  },
  {
    id: "collapse-demo-ghost",
    title: {
      zh: "幽灵折叠面板",
      en: "Ghost Collapse",
    },
    description: {
      zh: "将折叠面板的背景变成透明。",
      en: "Making collapse's background transparent.",
    },
    code: `import { Text } from "nsh";
import { Collapse } from "nui";

<Collapse items={items} ghost defaultActiveKey={["1"]} />`,
    render: () => <Collapse items={makeBasicItems()} ghost defaultActiveKey={["1"]} />,
  },
  {
    id: "collapse-demo-collapsible",
    title: {
      zh: "可折叠触发区域",
      en: "Collapsible",
    },
    description: {
      zh: "通过 `collapsible` 属性，可以设置面板的可折叠触发区域。",
      en: "Specify the trigger area of collapsible by `collapsible`.",
    },
    code: `import { Text } from "nsh";
import { Collapse, Space } from "nui";

<Space vertical size="large" style={{ width: "100%" }}>
  <Collapse
    collapsible="header"
    defaultActiveKey={["1"]}
    items={[{ key: "1", label: "This panel can be collapsed by clicking text or icon", content: <Text>{text}</Text> }]}
  />
  <Collapse
    collapsible="icon"
    defaultActiveKey={["1"]}
    items={[{ key: "1", label: "This panel can only be collapsed by clicking icon", content: <Text>{text}</Text> }]}
  />
  <Collapse
    collapsible="disabled"
    items={[{ key: "1", label: "This panel can't be collapsed", content: <Text>{text}</Text> }]}
  />
</Space>`,
    render: () => (
      <Space vertical size="large" style={{ width: "100%" }}>
        <Collapse
          collapsible="header"
          defaultActiveKey={["1"]}
          items={[
            {
              key: "1",
              label: "This panel can be collapsed by clicking text or icon",
              content: <Text>{DOG_TEXT}</Text>,
            },
          ]}
        />
        <Collapse
          collapsible="icon"
          defaultActiveKey={["1"]}
          items={[
            {
              key: "1",
              label: "This panel can only be collapsed by clicking icon",
              content: <Text>{DOG_TEXT}</Text>,
            },
          ]}
        />
        <Collapse
          collapsible="disabled"
          items={[
            {
              key: "1",
              label: "This panel can't be collapsed",
              content: <Text>{DOG_TEXT}</Text>,
            },
          ]}
        />
      </Space>
    ),
  },
  {
    id: "collapse-demo-style-class",
    title: {
      zh: "自定义语义结构样式",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Collapse 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Collapse by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Text } from "nsh";
import { Collapse, Flex, type CollapseProps } from "nui";

const classes: CollapseProps["classes"] = {
  root: "demo-collapse-root",
};

const stylesObject: CollapseProps["styles"] = {
  root: {
    backgroundColor: "#fafafa",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
  },
  header: {
    backgroundColor: "#f0f0f0",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
};

const stylesFn: CollapseProps["styles"] = (info) => {
  if (info?.props?.size === "large") {
    return {
      root: {
        backgroundColor: "#ffffff",
        borderWidth: 1,
        borderColor: "#696FC7",
        borderRadius: 8,
      },
      header: {
        backgroundColor: "#F5EFFF",
        paddingVertical: 12,
        paddingHorizontal: 16,
      },
    };
  }
  return {};
};

<Flex vertical gap="middle">
  <Collapse items={items} classes={classes} styles={stylesObject} defaultActiveKey={["1"]} />
  <Collapse items={items} classes={classes} styles={stylesFn} size="large" defaultActiveKey={["2"]} />
</Flex>`,
    render: () => {
      const classes: CollapseProps["classes"] = {
        root: "demo-collapse-root",
      };
      const stylesObject: CollapseProps["styles"] = {
        root: {
          backgroundColor: "#fafafa",
          borderWidth: 1,
          borderColor: "#e0e0e0",
          borderRadius: 8,
        },
        header: {
          backgroundColor: "#f0f0f0",
          paddingVertical: 12,
          paddingHorizontal: 16,
        },
      };
      const stylesFn: CollapseProps["styles"] = (info) => {
        if (info?.props?.size === "large") {
          return {
            root: {
              backgroundColor: "#ffffff",
              borderWidth: 1,
              borderColor: "#696FC7",
              borderRadius: 8,
            },
            header: {
              backgroundColor: "#F5EFFF",
              paddingVertical: 12,
              paddingHorizontal: 16,
            },
          };
        }
        return {};
      };
      return (
        <Flex vertical gap="middle">
          <Collapse
            items={makeBasicItems()}
            classes={classes}
            styles={stylesObject}
            defaultActiveKey={["1"]}
          />
          <Collapse
            items={makeBasicItems()}
            classes={classes}
            styles={stylesFn}
            size="large"
            defaultActiveKey={["2"]}
          />
        </Flex>
      );
    },
  },
];
