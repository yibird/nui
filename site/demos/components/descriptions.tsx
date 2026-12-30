import { signal, Text, View } from "nsh";
import {
  Badge,
  Button,
  Descriptions,
  Flex,
  Radio,
  useToken,
  type DescriptionsItemType,
  type DescriptionsProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const CONFIG_INFO_LINES = [
  "Data disk type: MongoDB",
  "Database version: 3.4",
  "Package: dds.mongo.mid",
  "Storage space: 10 GB",
  "Replication factor: 3",
  "Region: East China 1",
];

const SHORT_CONFIG_LINES = [
  "Data disk type: MongoDB",
  "Database version: 3.4",
  "Package: dds.mongo.mid",
];

const HARDWARE_INFO_LINES = [
  "CPU: 6 Core 3.5 GHz",
  "Storage space: 10 GB",
  "Replication factor: 3",
  "Region: East China 1",
];

function MultilineText(props: { lines: string[] }) {
  const { token } = useToken();
  return (
    <View style={{ gap: 2 }}>
      {props.lines.map((line) => (
        <Text style={{ fontSize: token().fontSize, lineHeight: 22, color: token().colorText }}>
          {line}
        </Text>
      ))}
    </View>
  );
}

const BORDER_ITEMS: DescriptionsItemType[] = [
  { key: "1", label: "Product", content: "Cloud Database" },
  { key: "2", label: "Billing Mode", content: "Prepaid" },
  { key: "3", label: "Automatic Renewal", content: "YES" },
  { key: "4", label: "Order time", content: "2018-04-24 18:00:00" },
  { key: "5", label: "Usage Time", content: "2019-04-24 18:00:00", span: 2 },
  { key: "6", label: "Status", span: 3 },
  { key: "7", label: "Negotiated Amount", content: "$80.00" },
  { key: "8", label: "Discount", content: "$20.00" },
  { key: "9", label: "Official Receipts", content: "$60.00" },
  { key: "10", label: "Config Info" },
];

const renderBorderContent: DescriptionsProps["contentRender"] = ({ index, item, value }) => {
  if (index === 5) return <Badge status="processing" text="running" />;
  if (item.key === "10") return <MultilineText lines={CONFIG_INFO_LINES} />;
  return value;
};

export const DESCRIPTIONS_DEMOS: DemoItemSpec[] = [
  {
    id: "descriptions-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "简单的展示。",
      en: "Simplest Usage.",
    },
    span: 2,
    code: `import { Descriptions } from "nui";

const items = [
  { key: "1", label: "UserName", content: "Zhou Maomao" },
  { key: "2", label: "Telephone", content: "1810000000" },
  { key: "3", label: "Live", content: "Hangzhou, Zhejiang" },
  { key: "4", label: "Remark", content: "empty" },
  { key: "5", label: "Address", content: "No. 18, Wantang Road, Xihu District, Hangzhou, Zhejiang, China" },
];

<Descriptions title="User Info" items={items} />`,
    render: () => {
      const items: DescriptionsItemType[] = [
        { key: "1", label: "UserName", content: "Zhou Maomao" },
        { key: "2", label: "Telephone", content: "1810000000" },
        { key: "3", label: "Live", content: "Hangzhou, Zhejiang" },
        { key: "4", label: "Remark", content: "empty" },
        {
          key: "5",
          label: "Address",
          content: "No. 18, Wantang Road, Xihu District, Hangzhou, Zhejiang, China",
        },
      ];
      return <Descriptions title="User Info" items={items} />;
    },
  },
  {
    id: "descriptions-demo-border",
    title: {
      zh: "带边框的",
      en: "border",
    },
    description: {
      zh: "带边框和背景颜色列表。",
      en: "Descriptions with border and background color.",
    },
    span: 2,
    code: `import { Text, View } from "nsh";
import { Badge, Descriptions } from "nui";

<Descriptions
  title="User Info"
  items={items}
  bordered
  contentRender={({ index, item, value }) => {
    if (index === 5) return <Badge status="processing" text="running" />;
    if (item.key === "10") {
      return (
        <View style={{ gap: 2 }}>
          <Text>Data disk type: MongoDB</Text>
          <Text>Database version: 3.4</Text>
          <Text>Package: dds.mongo.mid</Text>
          <Text>Storage space: 10 GB</Text>
          <Text>Replication factor: 3</Text>
          <Text>Region: East China 1</Text>
        </View>
      );
    }
    return value;
  }}
/>`,
    render: () => (
      <Descriptions
        title="User Info"
        items={BORDER_ITEMS}
        bordered
        contentRender={renderBorderContent}
      />
    ),
  },
  {
    id: "descriptions-demo-size",
    title: {
      zh: "自定义尺寸",
      en: "Custom size",
    },
    description: {
      zh: "自定义尺寸，适应在各种容器中展示。",
      en: "Custom sizes to fit in a variety of containers.",
    },
    span: 2,
    code: `import { signal, View } from "nsh";
import { Badge, Button, Descriptions, Radio } from "nui";

const size = signal<"large" | "medium" | "small">("large");

<View style={{ gap: 20 }}>
  <Radio.Group value={size()} onChange={(value) => size.set(value as "large" | "medium" | "small")}>
    <Radio value="large">large</Radio>
    <Radio value="medium">medium</Radio>
    <Radio value="small">small</Radio>
  </Radio.Group>
  <Descriptions title="User Info" items={borderItems} bordered size={size()} contentRender={...} />
  <Descriptions title="Custom Size" items={items} size={size()} extra={<Button type="primary">Edit</Button>} />
</View>`,
    render: () => {
      const size = signal<"large" | "medium" | "small">("large");
      const items: DescriptionsItemType[] = [
        { key: "1", label: "Product", content: "Cloud Database" },
        { key: "2", label: "Billing", content: "Prepaid" },
        { key: "3", label: "Time", content: "18:00:00" },
        { key: "4", label: "Amount", content: "$80.00" },
        { key: "5", label: "Discount", content: "$20.00" },
        { key: "6", label: "Official", content: "$60.00" },
      ];
      return (
        <View style={{ gap: 20 }}>
          <Radio.Group
            value={size()}
            onChange={(value: unknown) => {
              if (value === "large" || value === "medium" || value === "small") {
                size.set(value);
              }
            }}
          >
            <Radio value="large">large</Radio>
            <Radio value="medium">medium</Radio>
            <Radio value="small">small</Radio>
          </Radio.Group>
          <Descriptions
            title="User Info"
            items={BORDER_ITEMS}
            bordered
            size={size()}
            contentRender={renderBorderContent}
          />
          <Descriptions
            title="Custom Size"
            items={items}
            size={size()}
            extra={<Button type="primary">Edit</Button>}
          />
        </View>
      );
    },
  },
  {
    id: "descriptions-demo-responsive",
    title: {
      zh: "响应式",
      en: "responsive",
    },
    description: {
      zh: "通过响应式的配置可以实现在小屏幕设备上的完美呈现。",
      en: "Responsive configuration enables perfect presentation on small screen devices.",
    },
    span: 2,
    code: `import { Descriptions } from "nui";

<Descriptions
  title="Responsive Descriptions"
  bordered
  column={{ xs: 1, sm: 2, md: 3, lg: 3, xl: 4, xxl: 4 }}
  items={items}
  contentRender={({ item, value }) => {
    if (item.label === "Config Info") return <MultilineText lines={shortConfigLines} />;
    if (item.label === "Hardware Info") return <MultilineText lines={hardwareLines} />;
    return value;
  }}
/>`,
    render: () => {
      const items: DescriptionsItemType[] = [
        { label: "Product", content: "Cloud Database" },
        { label: "Billing", content: "Prepaid" },
        { label: "Time", content: "18:00:00" },
        { label: "Amount", content: "$80.00" },
        { label: "Discount", span: { xl: 2, xxl: 2 }, content: "$20.00" },
        { label: "Official", span: { xl: 2, xxl: 2 }, content: "$60.00" },
        { label: "Config Info", span: { xs: 1, sm: 2, md: 3, lg: 3, xl: 2, xxl: 2 } },
        { label: "Hardware Info", span: { xs: 1, sm: 2, md: 3, lg: 3, xl: 2, xxl: 2 } },
      ];
      return (
        <Descriptions
          title="Responsive Descriptions"
          bordered
          column={{ xs: 1, sm: 2, md: 3, lg: 3, xl: 4, xxl: 4 }}
          items={items}
          contentRender={({ item, value }) => {
            if (item.label === "Config Info") return <MultilineText lines={SHORT_CONFIG_LINES} />;
            if (item.label === "Hardware Info") return <MultilineText lines={HARDWARE_INFO_LINES} />;
            return value;
          }}
        />
      );
    },
  },
  {
    id: "descriptions-demo-vertical",
    title: {
      zh: "垂直",
      en: "Vertical",
    },
    description: {
      zh: "垂直的列表。",
      en: "Simplest Usage.",
    },
    span: 2,
    code: `import { Descriptions } from "nui";

const items = [
  { key: "1", label: "UserName", content: "Zhou Maomao" },
  { key: "2", label: "Telephone", content: "1810000000" },
  { key: "3", label: "Live", content: "Hangzhou, Zhejiang" },
  {
    key: "4",
    label: "Address",
    span: 2,
    content: "No. 18, Wantang Road, Xihu District, Hangzhou, Zhejiang, China",
  },
  { key: "5", label: "Remark", content: "empty" },
];

<Descriptions title="User Info" items={items} layout="vertical" />`,
    render: () => {
      const items: DescriptionsItemType[] = [
        { key: "1", label: "UserName", content: "Zhou Maomao" },
        { key: "2", label: "Telephone", content: "1810000000" },
        { key: "3", label: "Live", content: "Hangzhou, Zhejiang" },
        {
          key: "4",
          label: "Address",
          span: 2,
          content: "No. 18, Wantang Road, Xihu District, Hangzhou, Zhejiang, China",
        },
        { key: "5", label: "Remark", content: "empty" },
      ];
      return <Descriptions title="User Info" items={items} layout="vertical" />;
    },
  },
  {
    id: "descriptions-demo-vertical-border",
    title: {
      zh: "垂直带边框的",
      en: "Vertical border",
    },
    description: {
      zh: "垂直带边框和背景颜色的列表。",
      en: "Descriptions with border and background color.",
    },
    span: 2,
    code: `import { Badge, Descriptions } from "nui";

<Descriptions
  title="User Info"
  items={items}
  bordered
  layout="vertical"
  contentRender={renderBorderContent}
/>`,
    render: () => (
      <Descriptions
        title="User Info"
        items={BORDER_ITEMS}
        bordered
        layout="vertical"
        contentRender={renderBorderContent}
      />
    ),
  },
  {
    id: "descriptions-demo-sfc",
    title: {
      zh: "SFC 模式",
      en: "SFC Mode",
    },
    description: {
      zh: "支持 SFC 模式，完整覆盖 items + contentRender 场景。",
      en: "Support SFC mode with full `items` + `contentRender` case.",
    },
    span: 2,
    code: `import { Badge, Descriptions } from "nui";

<Descriptions title="User Info" bordered>
  <Descriptions.Item label="Product">Cloud Database</Descriptions.Item>
  <Descriptions.Item label="Billing Mode">Prepaid</Descriptions.Item>
  <Descriptions.Item label="Automatic Renewal">YES</Descriptions.Item>
  <Descriptions.Item label="Order time">2018-04-24 18:00:00</Descriptions.Item>
  <Descriptions.Item label="Usage Time" span={2}>2019-04-24 18:00:00</Descriptions.Item>
  <Descriptions.Item label="Status" span={3}>
    <Badge status="processing" text="running" />
  </Descriptions.Item>
  <Descriptions.Item label="Negotiated Amount">$80.00</Descriptions.Item>
  <Descriptions.Item label="Discount">$20.00</Descriptions.Item>
  <Descriptions.Item label="Official Receipts">$60.00</Descriptions.Item>
  <Descriptions.Item label="Config Info">
    <MultilineText lines={configInfoLines} />
  </Descriptions.Item>
</Descriptions>`,
    render: () => (
      <Descriptions title="User Info" bordered>
        <Descriptions.Item label="Product">Cloud Database</Descriptions.Item>
        <Descriptions.Item label="Billing Mode">Prepaid</Descriptions.Item>
        <Descriptions.Item label="Automatic Renewal">YES</Descriptions.Item>
        <Descriptions.Item label="Order time">2018-04-24 18:00:00</Descriptions.Item>
        <Descriptions.Item label="Usage Time" span={2}>
          2019-04-24 18:00:00
        </Descriptions.Item>
        <Descriptions.Item label="Status" span={3}>
          <Badge status="processing" text="running" />
        </Descriptions.Item>
        <Descriptions.Item label="Negotiated Amount">$80.00</Descriptions.Item>
        <Descriptions.Item label="Discount">$20.00</Descriptions.Item>
        <Descriptions.Item label="Official Receipts">$60.00</Descriptions.Item>
        <Descriptions.Item label="Config Info">
          <MultilineText lines={CONFIG_INFO_LINES} />
        </Descriptions.Item>
      </Descriptions>
    ),
  },
  {
    id: "descriptions-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Descriptions 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Descriptions by passing objects/functions through `classes` and `styles`.",
    },
    span: 2,
    code: `import { Descriptions, Flex, type DescriptionsProps } from "nui";

const classes: DescriptionsProps["classes"] = {
  root: "custom-descriptions-root",
};

const styles: DescriptionsProps["styles"] = {
  root: { padding: 10 },
  label: { backgroundColor: "#f0f0f0" },
};

const stylesFn: DescriptionsProps["styles"] = (info) => {
  if (info.props.size === "large") {
    return {
      root: {
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#CDC1FF",
      },
      label: { backgroundColor: "#F5EFFF" },
    };
  }
  return {};
};

<Flex vertical gap="middle">
  <Descriptions title="User Info" items={items} bordered classes={classes} styles={styles} size="small" />
  <Descriptions title="User Info" items={items} bordered classes={classes} styles={stylesFn} size="large" />
</Flex>`,
    render: () => {
      const classes: DescriptionsProps["classes"] = {
        root: "custom-descriptions-root",
      };
      const items: DescriptionsItemType[] = [
        { key: "1", label: "Product", content: "Cloud Database" },
        { key: "2", label: "Billing Mode", content: "Prepaid" },
        { key: "3", label: "Automatic Renewal", content: "YES" },
      ];
      const styles: DescriptionsProps["styles"] = {
        root: { padding: 10 },
        label: { backgroundColor: "#f0f0f0" },
      };
      const stylesFn: DescriptionsProps["styles"] = (info) => {
        if (info.props.size === "large") {
          return {
            root: {
              padding: 10,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: "#CDC1FF",
            },
            label: { backgroundColor: "#F5EFFF" },
          };
        }
        return {};
      };
      return (
        <Flex vertical gap="middle">
          <Descriptions
            title="User Info"
            items={items}
            bordered
            classes={classes}
            styles={styles}
            size="small"
          />
          <Descriptions
            title="User Info"
            items={items}
            bordered
            classes={classes}
            styles={stylesFn}
            size="large"
          />
        </Flex>
      );
    },
  },
  {
    id: "descriptions-demo-block",
    title: {
      zh: "整行",
      en: "row",
    },
    description: {
      zh: "整行的展示。",
      en: "Display of the entire line.",
    },
    span: 2,
    code: `import { Descriptions, type DescriptionsItemType } from "nui";

const items: DescriptionsItemType[] = [
  { label: "UserName", content: "Zhou Maomao" },
  { label: "Live", span: "filled", content: "Hangzhou, Zhejiang" },
  { label: "Remark", span: "filled", content: "empty" },
  {
    label: "Address",
    span: 1,
    content: "No. 18, Wantang Road, Xihu District, Hangzhou, Zhejiang, China",
  },
];

<Descriptions title="User Info" items={items} bordered />`,
    render: () => {
      const items: DescriptionsItemType[] = [
        { label: "UserName", content: "Zhou Maomao" },
        { label: "Live", span: "filled", content: "Hangzhou, Zhejiang" },
        { label: "Remark", span: "filled", content: "empty" },
        {
          label: "Address",
          span: 1,
          content: "No. 18, Wantang Road, Xihu District, Hangzhou, Zhejiang, China",
        },
      ];
      return <Descriptions title="User Info" items={items} bordered />;
    },
  },
];
