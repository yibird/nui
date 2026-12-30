import { signal, Text, View } from "nsh";
import {
  AutoComplete,
  Button,
  Card,
  Cascader,
  ColorPicker,
  DatePicker,
  DateRangePicker,
  Divider,
  Dropdown,
  Icon,
  Input,
  InputNumber,
  InputSearch,
  Popconfirm,
  Radio,
  RadioGroup,
  Select,
  Slider,
  Space,
  SpaceAddon,
  SpaceCompact,
  TimePicker,
  TimeRangePicker,
  Tooltip,
  TreeSelect,
  TypographyLink,
  Upload,
  useToken,
  type SizeType,
  type SpaceProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const zhejiangJiangsuOptions = [
  { label: "Zhejiang", value: "Zhejiang" },
  { label: "Jiangsu", value: "Jiangsu" },
];

const option12Options = [
  { label: "Option1", value: "Option1" },
  { label: "Option2", value: "Option2" },
];

const option11Options = [
  { label: "Option1-1", value: "Option1-1" },
  { label: "Option1-2", value: "Option1-2" },
];

const option22Options = [
  { label: "Option2-1", value: "Option2-1" },
  { label: "Option2-2", value: "Option2-2" },
];

const betweenExceptOptions = [
  { label: "Between", value: "1" },
  { label: "Except", value: "2" },
];

const signOptions = [
  { label: "Sign Up", value: "Sign Up" },
  { label: "Sign In", value: "Sign In" },
];

const emailOptions = [{ value: "text 1" }, { value: "text 2" }];

const addressOptions = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [{ value: "xihu", label: "West Lake" }],
      },
    ],
  },
  {
    value: "jiangsu",
    label: "Jiangsu",
    children: [
      {
        value: "nanjing",
        label: "Nanjing",
        children: [{ value: "zhonghuamen", label: "Zhong Hua Men" }],
      },
    ],
  },
];

const treeData = [
  {
    value: "parent 1",
    title: "parent 1",
    children: [
      {
        value: "parent 1-0",
        title: "parent 1-0",
        children: [
          { value: "leaf1", title: "leaf1" },
          { value: "leaf2", title: "leaf2" },
        ],
      },
      {
        value: "parent 1-1",
        title: "parent 1-1",
        children: [{ value: "leaf3", title: "leaf3" }],
      },
    ],
  },
];

export const SPACE_DEMOS: DemoItemSpec[] = [
  {
    id: "space-demo-basic",
    title: { zh: "基本用法", en: "Basic Usage" },
    description: {
      zh: "相邻组件水平间距。",
      en: "Horizontal spacing between adjacent components.",
    },
    code: `import { Text } from "nsh";
import { Button, Icon, Popconfirm, Space, Upload } from "nui";

<Space>
  <Text>Space</Text>
  <Button type="primary">Button</Button>
  <Upload>
    <Button icon={<Icon name="upload" size={14} />}>Click to Upload</Button>
  </Upload>
  <Popconfirm title="Are you sure delete this task?" okText="Yes" cancelText="No">
    <Button>Confirm</Button>
  </Popconfirm>
</Space>`,
    render: () => {
      const { token } = useToken();
      return (
        <Space wrap>
          <Text style={{ color: token().colorText, fontSize: token().fontSize }}>Space</Text>
          <Button type="primary">Button</Button>
          <Upload>
            <Button icon={<Icon name="upload" size={14} />}>Click to Upload</Button>
          </Upload>
          <Popconfirm title="Are you sure delete this task?" okText="Yes" cancelText="No">
            <Button>Confirm</Button>
          </Popconfirm>
        </Space>
      );
    },
  },
  {
    id: "space-demo-vertical",
    title: { zh: "垂直间距", en: "Vertical Space" },
    description: {
      zh: "相邻组件垂直间距。",
      en: "Vertical spacing between adjacent components.",
    },
    code: `import { Text } from "nsh";
import { Card, Space } from "nui";

<Space orientation="vertical" size="medium" style={{ display: "flex" }}>
  <Card title="Card" size="small">
    <Text>Card content</Text>
    <Text>Card content</Text>
  </Card>
  <Card title="Card" size="small">
    <Text>Card content</Text>
    <Text>Card content</Text>
  </Card>
  <Card title="Card" size="small">
    <Text>Card content</Text>
    <Text>Card content</Text>
  </Card>
</Space>`,
    render: () => {
      const { token } = useToken();
      const pStyle = () => ({ color: token().colorText, fontSize: token().fontSize, lineHeight: 22 });
      return (
        <Space orientation="vertical" size="medium" style={{ display: "flex" }}>
          <Card title="Card" size="small">
            <Text style={pStyle()}>Card content</Text>
            <Text style={pStyle()}>Card content</Text>
          </Card>
          <Card title="Card" size="small">
            <Text style={pStyle()}>Card content</Text>
            <Text style={pStyle()}>Card content</Text>
          </Card>
          <Card title="Card" size="small">
            <Text style={pStyle()}>Card content</Text>
            <Text style={pStyle()}>Card content</Text>
          </Card>
        </Space>
      );
    },
  },
  {
    id: "space-demo-size",
    title: { zh: "间距大小", en: "Space Size" },
    description: { zh: "自定义间距大小。", en: "Customize space size." },
    code: `import { signal, View } from "nsh";
import { Button, Radio, RadioGroup, Slider, Space, type SizeType } from "nui";

const size = signal<SizeType | "customize">("small");
const customizeSize = signal(0);

<View style={{ gap: 16 }}>
  <RadioGroup value={size()} onChange={(v) => size.set(String(v) as SizeType | "customize")}>
    <Radio value="small">Small</Radio>
    <Radio value="medium">Medium</Radio>
    <Radio value="large">Large</Radio>
    <Radio value="customize">Customize</Radio>
  </RadioGroup>
  <If when={size() === "customize"}>
    <Slider value={customizeSize()} onChange={(v) => customizeSize.set(Number(v))} />
  </If>
  <Space size={size() === "customize" ? customizeSize() : size()}>
    <Button type="primary">Primary</Button>
    <Button>Default</Button>
    <Button type="dashed">Dashed</Button>
    <Button type="link">Link</Button>
  </Space>
</View>`,
    render: () => {
      const size = signal<SizeType | "customize">("small");
      const customizeSize = signal(0);
      const resolvedSize = (): SizeType | number => {
        const s = size();
        return s === "customize" ? customizeSize() : s;
      };
      return (
        <View style={{ gap: 16 }}>
          <RadioGroup
            value={size()}
            onChange={(v) => size.set(String(v) as SizeType | "customize")}
          >
            <Radio value="small">Small</Radio>
            <Radio value="medium">Medium</Radio>
            <Radio value="large">Large</Radio>
            <Radio value="customize">Customize</Radio>
          </RadioGroup>
          <If when={size() === "customize"}>
            <Slider
              value={customizeSize()}
              onChange={(v) => customizeSize.set(Number(v))}
            />
          </If>
          <Space size={resolvedSize()}>
            <Button type="primary">Primary</Button>
            <Button>Default</Button>
            <Button type="dashed">Dashed</Button>
            <Button type="link">Link</Button>
          </Space>
        </View>
      );
    },
  },
  {
    id: "space-demo-align",
    title: { zh: "对齐方式", en: "Align" },
    description: { zh: "设置对齐模式。", en: "Set alignment." },
    span: 2,
    code: `import { Text, View } from "nsh";
import { Button, Space } from "nui";

<View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start" }}>
  {(["center", "start", "end", "baseline", "stretch"] as const).map((align) => (
    <View style={{ marginVertical: 8, marginHorizontal: 4, padding: 4, borderWidth: 1, borderColor: "#40a9ff" }}>
      <Space align={align}>
        <Text>{align}</Text>
        <Button type="primary">Primary</Button>
        <View style={{ paddingTop: 32, paddingHorizontal: 8, paddingBottom: 16, backgroundColor: "rgba(150,150,150,0.2)" }}>
          <Text>Block</Text>
        </View>
      </Space>
    </View>
  ))}
</View>`,
    render: () => {
      const { token } = useToken();
      const aligns = ["center", "start", "end", "baseline", "stretch"] as const;
      return (
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start" }}>
          {aligns.map((align) => (
            <View
              style={{
                flexShrink: 0,
                marginVertical: 8,
                marginHorizontal: 4,
                padding: 4,
                borderWidth: 1,
                borderColor: "#40a9ff",
              }}
            >
              <Space align={align}>
                <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
                  {align}
                </Text>
                <Button type="primary">Primary</Button>
                <View
                  style={{
                    paddingTop: 32,
                    paddingHorizontal: 8,
                    paddingBottom: 16,
                    backgroundColor: "rgba(150, 150, 150, 0.2)",
                  }}
                >
                  <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
                    Block
                  </Text>
                </View>
              </Space>
            </View>
          ))}
        </View>
      );
    },
  },
  {
    id: "space-demo-wrap",
    title: { zh: "自动换行", en: "Wrap" },
    description: { zh: "自动换行。", en: "Auto wrap." },
    code: `import { Button, Space } from "nui";

<Space size={[8, 16]} wrap>
  {Array.from({ length: 20 }).map(() => (
    <Button>Button</Button>
  ))}
</Space>`,
    render: () => (
      <Space size={[8, 16]} wrap>
        {Array.from({ length: 20 }).map(() => (
          <Button>Button</Button>
        ))}
      </Space>
    ),
  },
  {
    id: "space-demo-separator",
    title: { zh: "分隔符", en: "Separator" },
    description: {
      zh: "相邻组件分隔符。",
      en: "Separator between adjacent components.",
    },
    code: `import { Divider, Space, TypographyLink } from "nui";

<Space separator={<Divider orientation="vertical" />}>
  <TypographyLink>Link</TypographyLink>
  <TypographyLink>Link</TypographyLink>
  <TypographyLink>Link</TypographyLink>
</Space>`,
    render: () => (
      <Space separator={<Divider orientation="vertical" />}>
        <TypographyLink>Link</TypographyLink>
        <TypographyLink>Link</TypographyLink>
        <TypographyLink>Link</TypographyLink>
      </Space>
    ),
  },
  {
    id: "space-demo-compact",
    title: { zh: "紧凑布局组合", en: "Compact Mode for form component" },
    description: {
      zh: "紧凑布局组件，适合用于输入框、选择器等组件的组合。",
      en: "Compact layout component, suitable for combining input boxes, selectors and other components.",
    },
    span: 2,
    code: `import { signal, Text } from "nsh";
import {
  AutoComplete, Button, Cascader, ColorPicker, DatePicker, DateRangePicker,
  Icon, Input, InputNumber, InputSearch, Select, Space, SpaceAddon, SpaceCompact,
  TimePicker, TimeRangePicker, Tooltip, TreeSelect,
} from "nui";

const value = signal("leaf1");

<Space orientation="vertical">
  <SpaceCompact block>
    <Input style={{ width: "20%" }} defaultValue="0571" />
    <Input style={{ width: "30%" }} defaultValue="26888888" />
  </SpaceCompact>
  <SpaceCompact block size="small">
    <Input style={{ flex: 1 }} defaultValue="https://ant.design" />
    <Button type="primary">Submit</Button>
  </SpaceCompact>
  <SpaceCompact block>
    <Input style={{ flex: 1 }} defaultValue="git@github.com:ant-design/ant-design.git" />
    <Tooltip title="copy git url">
      <Button icon={<Icon name="copy" size={14} />} />
    </Tooltip>
  </SpaceCompact>
  <SpaceCompact>
    <Input placeholder="input here" />
    <SpaceAddon><Text>$</Text></SpaceAddon>
    <InputNumber placeholder="another input" style={{ flex: 1 }} />
    <SpaceAddon><Text>$</Text></SpaceAddon>
  </SpaceCompact>
  <SpaceCompact>
    <Input placeholder="input here" />
    <ColorPicker />
  </SpaceCompact>
</Space>`,
    render: () => {
      const value = signal("leaf1");
      return (
        <Space orientation="vertical" style={{ width: "100%" }}>
          <SpaceCompact block>
            <Input style={{ width: "20%" }} defaultValue="0571" />
            <Input style={{ width: "30%" }} defaultValue="26888888" />
          </SpaceCompact>
          <SpaceCompact block size="small">
            <Input style={{ flex: 1 }} defaultValue="https://ant.design" />
            <Button type="primary">Submit</Button>
          </SpaceCompact>
          <SpaceCompact block>
            <Input style={{ flex: 1 }} defaultValue="https://ant.design" />
            <Button type="primary">Submit</Button>
          </SpaceCompact>
          <SpaceCompact block>
            <Input
              style={{ flex: 1 }}
              defaultValue="git@github.com:ant-design/ant-design.git"
            />
            <Tooltip title="copy git url">
              <Button icon={<Icon name="copy" size={14} />} />
            </Tooltip>
          </SpaceCompact>
          <SpaceCompact block>
            <Select allowClear defaultValue="Zhejiang" options={zhejiangJiangsuOptions} />
            <Input style={{ flex: 1 }} defaultValue="Xihu District, Hangzhou" />
          </SpaceCompact>
          <SpaceCompact block>
            <Select
              allowClear
              mode="multiple"
              defaultValue={["Zhejiang"]}
              style={{ width: "50%" }}
              options={zhejiangJiangsuOptions}
            />
            <Input style={{ width: "50%" }} defaultValue="Xihu District, Hangzhou" />
          </SpaceCompact>
          <SpaceCompact block>
            <InputSearch style={{ width: "30%" }} defaultValue="0571" />
            <InputSearch allowClear style={{ width: "50%" }} defaultValue="26888888" />
            <InputSearch style={{ width: "20%" }} defaultValue="+1" />
          </SpaceCompact>
          <SpaceCompact block>
            <Select defaultValue="Option1" options={option12Options} />
            <Input style={{ flex: 1 }} defaultValue="input content" />
            <InputNumber defaultValue={12} />
          </SpaceCompact>
          <SpaceCompact block>
            <Input style={{ width: "50%" }} defaultValue="input content" />
            <DatePicker style={{ width: "50%" }} />
          </SpaceCompact>
          <SpaceCompact block>
            <DateRangePicker style={{ flex: 1 }} />
            <Input style={{ width: "30%" }} defaultValue="input content" />
            <Button type="primary">Search</Button>
          </SpaceCompact>
          <SpaceCompact block>
            <Input style={{ width: "30%" }} defaultValue="input content" />
            <DateRangePicker style={{ width: "70%" }} />
          </SpaceCompact>
          <SpaceCompact block>
            <Select defaultValue="Option1-1" options={option11Options} />
            <Select defaultValue="Option2-2" options={option22Options} />
          </SpaceCompact>
          <SpaceCompact block>
            <Select defaultValue="1" options={betweenExceptOptions} />
            <Input style={{ width: 100 }} placeholder="Minimum" />
            <Input
              style={{ width: 32, borderLeftWidth: 0, borderRightWidth: 0, pointerEvents: "none" }}
              placeholder="~"
              disabled
            />
            <Input style={{ width: 100 }} placeholder="Maximum" />
          </SpaceCompact>
          <SpaceCompact block>
            <Select defaultValue="Sign Up" style={{ width: "30%" }} options={signOptions} />
            <AutoComplete style={{ width: "70%" }} placeholder="Email" options={emailOptions} />
          </SpaceCompact>
          <SpaceCompact block>
            <TimePicker style={{ width: "50%" }} />
            <Cascader
              style={{ width: "50%" }}
              options={addressOptions}
              placeholder="Select Address"
            />
          </SpaceCompact>
          <SpaceCompact block>
            <TimeRangePicker />
            <TreeSelect
              value={value()}
              onChange={(val) => value.set(String(val ?? ""))}
              showSearch
              style={{ flex: 1 }}
              popupStyle={{ maxHeight: 400 }}
              placeholder="Please select"
              allowClear
              treeDefaultExpandAll
              treeData={treeData}
              treeTitleRender={(node) =>
                node.value === "leaf3" ? (
                  <Text style={{ color: "#08c", fontWeight: 700 }}>{node.title}</Text>
                ) : (
                  <Text>{node.title}</Text>
                )
              }
            />
            <Button type="primary">Submit</Button>
          </SpaceCompact>
          <SpaceCompact block>
            <Input placeholder="input here" style={{ flex: 1 }} />
            <SpaceAddon>
              <Text>$</Text>
            </SpaceAddon>
            <InputNumber placeholder="another input" style={{ flex: 1 }} />
            <InputNumber placeholder="another input" style={{ flex: 1 }} />
            <SpaceAddon>
              <Text>$</Text>
            </SpaceAddon>
          </SpaceCompact>
          <SpaceCompact>
            <Input placeholder="input here" />
            <ColorPicker />
          </SpaceCompact>
          <SpaceCompact>
            <Button type="primary">Button</Button>
            <Input placeholder="input here" />
            <SpaceAddon>
              <Text>$</Text>
            </SpaceAddon>
          </SpaceCompact>
        </Space>
      );
    },
  },
  {
    id: "space-demo-compact-buttons",
    title: { zh: "Button 紧凑布局", en: "Button Compact Mode" },
    description: { zh: "紧凑按钮组。", en: "Compact button group." },
    span: 2,
    code: `import { View } from "nsh";
import { Button, Dropdown, Icon, SpaceCompact, Tooltip } from "nui";

<View style={{ gap: 16 }}>
  <SpaceCompact block>
    <Tooltip title="Link"><Button icon={<Icon name="link" size={14} />} /></Tooltip>
    <Tooltip title="Comment"><Button icon={<Icon name="comment" size={14} />} /></Tooltip>
    <Tooltip title="Star"><Button icon={<Icon name="star" size={14} />} /></Tooltip>
    <Tooltip title="Heart"><Button icon={<Icon name="heart" size={14} />} /></Tooltip>
    <Tooltip title="Share"><Button icon={<Icon name="share-alt" size={14} />} /></Tooltip>
    <Tooltip title="Download"><Button icon={<Icon name="download" size={14} />} /></Tooltip>
    <Dropdown
      placement="bottomRight"
      trigger={["click"]}
      menu={{
        items: [
          { key: "1", label: "Report", icon: <Icon name="warning" size={14} /> },
          { key: "2", label: "Mail", icon: <Icon name="mail" size={14} /> },
          { key: "3", label: "Mobile", icon: <Icon name="mobile" size={14} /> },
        ],
        onClick: () => console.log("click dropdown"),
      }}
    >
      <Button icon={<Icon name="ellipsis" size={14} />} />
    </Dropdown>
  </SpaceCompact>
</View>`,
    render: () => (
      <View style={{ gap: 16 }}>
        <SpaceCompact block>
          <Tooltip title="Link">
            <Button icon={<Icon name="link" size={14} />} />
          </Tooltip>
          <Tooltip title="Comment">
            <Button icon={<Icon name="comment" size={14} />} />
          </Tooltip>
          <Tooltip title="Star">
            <Button icon={<Icon name="star" size={14} />} />
          </Tooltip>
          <Tooltip title="Heart">
            <Button icon={<Icon name="heart" size={14} />} />
          </Tooltip>
          <Tooltip title="Share">
            <Button icon={<Icon name="share-alt" size={14} />} />
          </Tooltip>
          <Tooltip title="Download">
            <Button icon={<Icon name="download" size={14} />} />
          </Tooltip>
          <Dropdown
            placement="bottomRight"
            trigger={["click"]}
            menu={{
              items: [
                { key: "1", label: "Report", icon: <Icon name="warning" size={14} /> },
                { key: "2", label: "Mail", icon: <Icon name="mail" size={14} /> },
                { key: "3", label: "Mobile", icon: <Icon name="mobile" size={14} /> },
              ],
              onClick: () => console.log("click dropdown"),
            }}
          >
            <Button icon={<Icon name="ellipsis" size={14} />} />
          </Dropdown>
        </SpaceCompact>

        <SpaceCompact block>
          <Button type="primary">Button 1</Button>
          <Button type="primary">Button 2</Button>
          <Button type="primary">Button 3</Button>
          <Button type="primary">Button 4</Button>
          <Tooltip title="Tooltip">
            <Button type="primary" disabled icon={<Icon name="download" size={14} />} />
          </Tooltip>
          <Tooltip title="Tooltip">
            <Button icon={<Icon name="download" size={14} />} />
          </Tooltip>
        </SpaceCompact>

        <SpaceCompact block>
          <Button type="primary">Button 1</Button>
          <Button type="primary">Button 2</Button>
          <Button type="primary">Button 3</Button>
          <Tooltip title="Tooltip">
            <Button type="primary" disabled icon={<Icon name="download" size={14} />} />
          </Tooltip>
          <Tooltip title="Tooltip">
            <Button icon={<Icon name="download" size={14} />} />
          </Tooltip>
          <Button type="primary">Button 4</Button>
          <Dropdown
            placement="bottomRight"
            trigger={["click"]}
            menu={{
              items: [
                { key: "1", label: "1st item" },
                { key: "2", label: "2nd item" },
                { key: "3", label: "3rd item" },
              ],
              onClick: () => console.log("click dropdown"),
            }}
          >
            <Button type="primary" icon={<Icon name="ellipsis" size={14} />} />
          </Dropdown>
        </SpaceCompact>
      </View>
    ),
  },
  {
    id: "space-demo-compact-button-vertical",
    title: { zh: "垂直方向紧凑布局", en: "Vertical Compact Mode" },
    description: { zh: "垂直紧凑按钮组。", en: "Vertical compact button group." },
    code: `import { Button, Space, SpaceCompact } from "nui";

<Space>
  <SpaceCompact orientation="vertical">
    <Button>Button 1</Button>
    <Button>Button 2</Button>
    <Button>Button 3</Button>
  </SpaceCompact>
  <SpaceCompact orientation="vertical">
    <Button type="dashed">Button 1</Button>
    <Button type="dashed">Button 2</Button>
    <Button type="dashed">Button 3</Button>
  </SpaceCompact>
  <SpaceCompact orientation="vertical">
    <Button type="primary">Button 1</Button>
    <Button type="primary">Button 2</Button>
    <Button type="primary">Button 3</Button>
  </SpaceCompact>
</Space>`,
    render: () => (
      <Space>
        <SpaceCompact orientation="vertical">
          <Button>Button 1</Button>
          <Button>Button 2</Button>
          <Button>Button 3</Button>
        </SpaceCompact>
        <SpaceCompact orientation="vertical">
          <Button type="dashed">Button 1</Button>
          <Button type="dashed">Button 2</Button>
          <Button type="dashed">Button 3</Button>
        </SpaceCompact>
        <SpaceCompact orientation="vertical">
          <Button type="primary">Button 1</Button>
          <Button type="primary">Button 2</Button>
          <Button type="primary">Button 3</Button>
        </SpaceCompact>
      </Space>
    ),
  },
  {
    id: "space-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "自定义语义化结构的样式和类名。支持对象和函数两种形式。",
      en: "Customize semantic structure styles and class names. Supports both object and function forms.",
    },
    code: `import { View } from "nsh";
import { Button, Space, type SpaceProps } from "nui";

const classesObject: SpaceProps["classes"] = {
  root: "demo-space-root",
  item: "demo-space-item",
  separator: "demo-space-separator",
};
const stylesObject: SpaceProps["styles"] = {
  root: { borderWidth: 2, borderStyle: "dashed", padding: 8, marginBottom: 10 },
  item: { backgroundColor: "#f0f0f0", padding: 4 },
  separator: { paddingHorizontal: 4 },
};
const stylesFn: SpaceProps["styles"] = (info) =>
  info.props.size === "large"
    ? { root: { backgroundColor: "#e6f7ff", borderColor: "#1890ff", padding: 8 } }
    : { root: { backgroundColor: "#fff7e6", borderColor: "#fa8c16" } };

<View>
  <Space styles={stylesObject} classes={classesObject} separator="•">
    <Button>Styled Button 1</Button>
    <Button>Styled Button 2</Button>
    <Button>Styled Button 3</Button>
  </Space>
  <Space size="large" styles={stylesFn}>
    <Button>Large Space Button 1</Button>
    <Button>Large Space Button 2</Button>
    <Button>Large Space Button 3</Button>
  </Space>
</View>`,
    render: () => {
      const classesObject: SpaceProps["classes"] = {
        root: "demo-space-root",
        item: "demo-space-item",
        separator: "demo-space-separator",
      };
      const classesFn: SpaceProps["classes"] = (info) =>
        info.props.orientation === "vertical"
          ? { root: "demo-space-root--vertical" }
          : { root: "demo-space-root--horizontal" };
      const stylesObject: SpaceProps["styles"] = {
        root: {
          borderWidth: 2,
          borderStyle: "dashed",
          borderColor: "#d9d9d9",
          padding: 8,
          marginBottom: 10,
        },
        item: { backgroundColor: "#f0f0f0", padding: 4 },
        separator: { paddingHorizontal: 4 },
      };
      const stylesFn: SpaceProps["styles"] = (info) =>
        info.props.size === "large"
          ? {
              root: {
                backgroundColor: "#e6f7ff",
                borderWidth: 1,
                borderColor: "#1890ff",
                padding: 8,
              },
            }
          : {
              root: {
                backgroundColor: "#fff7e6",
                borderWidth: 1,
                borderColor: "#fa8c16",
              },
            };

      return (
        <View>
          <Space styles={stylesObject} classes={classesObject} separator="•">
            <Button>Styled Button 1</Button>
            <Button>Styled Button 2</Button>
            <Button>Styled Button 3</Button>
          </Space>
          <Space size="large" styles={stylesFn} classes={classesFn}>
            <Button>Large Space Button 1</Button>
            <Button>Large Space Button 2</Button>
            <Button>Large Space Button 3</Button>
          </Space>
        </View>
      );
    },
  },
];
