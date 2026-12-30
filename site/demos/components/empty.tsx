import { signal, Text, View } from "nsh";
import {
  Button,
  Cascader,
  ConfigProvider,
  Divider,
  Empty,
  encodeSvgUri,
  Icon,
  Select,
  Space,
  Switch,
  Table,
  Transfer,
  TreeSelect,
  Typography,
  useToken,
  type EmptyProps,
  type TransferItem,
} from "nui";
import type { DemoItemSpec } from "../../types";

const CUSTOM_EMPTY_IMAGE = encodeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 184 120" width="184" height="120">` +
    `<ellipse cx="92" cy="102" rx="64" ry="12" fill="#e6f4ff"/>` +
    `<rect x="52" y="20" width="80" height="72" rx="8" fill="#ffffff" stroke="#91caff" stroke-width="2"/>` +
    `<rect x="64" y="34" width="56" height="8" rx="4" fill="#bae0ff"/>` +
    `<rect x="64" y="50" width="42" height="6" rx="3" fill="#e6f4ff"/>` +
    `<rect x="64" y="62" width="52" height="6" rx="3" fill="#e6f4ff"/>` +
    `<circle cx="128" cy="76" r="18" fill="#1677ff" fill-opacity="0.12" stroke="#1677ff" stroke-width="3"/>` +
    `<line x1="141" y1="89" x2="152" y2="100" stroke="#1677ff" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M122 76h12M128 70v12" stroke="#1677ff" stroke-width="2.5" stroke-linecap="round"/>` +
    `</svg>`,
);

export const EMPTY_DEMOS: DemoItemSpec[] = [
  {
    id: "empty-demo-basic",
    title: {
      zh: "基础用法",
      en: "Basic",
    },
    description: {
      zh: "基础空状态。",
      en: "Basic empty state.",
    },
    code: `import { Empty } from "nui";

<Empty />`,
    render: () => <Empty />,
  },
  {
    id: "empty-demo-simple",
    title: {
      zh: "选择图片",
      en: "Choose image",
    },
    description: {
      zh: "选择内置图片。",
      en: "Choose built-in image.",
    },
    code: `import { Empty } from "nui";

<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />`,
    render: () => <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />,
  },
  {
    id: "empty-demo-customize",
    title: {
      zh: "自定义",
      en: "Customize",
    },
    description: {
      zh: "自定义描述与操作区域。",
      en: "Customize description and extra content.",
    },
    code: `import { Button, Empty, Typography } from "nui";

<Empty
  image={CUSTOM_EMPTY_IMAGE}
  styles={{ image: { height: 60 } }}
  description={
    <Typography.Text>
      Customize <Typography.Link href="#API">Description</Typography.Link>
    </Typography.Text>
  }
>
  <Button type="primary">Create Now</Button>
</Empty>`,
    render: () => (
      <Empty
        image={CUSTOM_EMPTY_IMAGE}
        styles={{ image: { height: 60 } }}
        imageStyle={{ height: 60 }}
        description={
          <Typography.Text>
            Customize <Typography.Link href="#API">Description</Typography.Link>
          </Typography.Text>
        }
      >
        <Button type="primary">Create Now</Button>
      </Empty>
    ),
  },
  {
    id: "empty-demo-config-provider",
    title: {
      zh: "ConfigProvider",
      en: "ConfigProvider",
    },
    description: {
      zh: "通过 ConfigProvider 统一设置空状态。",
      en: "Use ConfigProvider to customize empty content.",
    },
    span: 2,
    code: `import { signal, Text, View } from "nsh";
import { Cascader, ConfigProvider, Divider, Icon, Select, Space, Switch, Table, Transfer, TreeSelect } from "nui";

const customize = signal(true);
const renderEmpty = () => (
  <View style={{ alignItems: "center", gap: 6, paddingVertical: 12 }}>
    <Icon name="smile" size={20} />
    <Text>Data Not Found</Text>
  </View>
);

<View>
  <Switch
    checked={customize()}
    onChange={(checked) => customize.set(Boolean(checked))}
    checkedChildren="customize"
    unCheckedChildren="default"
  />
  <Divider />
  <ConfigProvider renderEmpty={customize() ? renderEmpty : undefined}>
    <Space vertical style={{ width: "100%" }}>
      <Text>Select</Text>
      <Select style={{ width: 200 }} />
      <Text>TreeSelect</Text>
      <TreeSelect style={{ width: 200 }} treeData={[]} />
      <Text>Cascader</Text>
      <Cascader style={{ width: 200 }} options={[]} showSearch />
      <Text>Transfer</Text>
      <Transfer dataSource={[] as TransferItem[]} targetKeys={[]} render={(item) => item.title ?? ""} />
      <Text>Table</Text>
      <Table columns={columns} dataSource={[]} />
    </Space>
  </ConfigProvider>
</View>`,
    render: () => {
      const { token } = useToken();
      const customize = signal(true);
      const controlStyle = { width: 200 };
      const labelStyle = () => ({
        fontSize: token().fontSize,
        fontWeight: "600" as const,
        color: token().colorTextHeading,
      });

      const renderEmpty = () => (
        <View style={{ alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 16 }}>
          <Icon name="smile" size={20} color={token().colorTextDescription} />
          <Text style={{ fontSize: token().fontSize, color: token().colorTextDescription }}>
            Data Not Found
          </Text>
        </View>
      );

      const columns = [
        { title: "Name", dataIndex: "name", key: "name" },
        { title: "Age", dataIndex: "age", key: "age" },
      ];

      return (
        <View>
          <Switch
            checked={customize()}
            onChange={(checked) => customize.set(Boolean(checked))}
            checkedChildren="customize"
            unCheckedChildren="default"
          />
          <Divider />
          <ConfigProvider renderEmpty={customize() ? renderEmpty : undefined}>
            <Space vertical size="middle" style={{ width: "100%" }}>
              <View style={{ gap: 6 }}>
                <Text style={labelStyle()}>Select</Text>
                <Select style={controlStyle} />
              </View>
              <View style={{ gap: 6 }}>
                <Text style={labelStyle()}>TreeSelect</Text>
                <TreeSelect style={controlStyle} treeData={[]} />
              </View>
              <View style={{ gap: 6 }}>
                <Text style={labelStyle()}>Cascader</Text>
                <Cascader style={controlStyle} options={[]} showSearch />
              </View>
              <View style={{ gap: 6 }}>
                <Text style={labelStyle()}>Transfer</Text>
                <Transfer
                  dataSource={[] as TransferItem[]}
                  targetKeys={[]}
                  render={(item) => item.title ?? ""}
                />
              </View>
              <View style={{ gap: 6, width: "100%" }}>
                <Text style={labelStyle()}>Table</Text>
                <Table columns={columns} dataSource={[]} />
              </View>
            </Space>
          </ConfigProvider>
        </View>
      );
    },
  },
  {
    id: "empty-demo-style-class",
    title: {
      zh: "自定义语义化结构样式",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "自定义语义化结构的样式和类。",
      en: "Custom semantic dom styling.",
    },
    code: `import { Button, Empty, type EmptyProps } from "nui";

const classes: EmptyProps["classes"] = {
  root: "empty-demo-root",
  image: "empty-demo-image",
  description: "empty-demo-description",
  footer: "empty-demo-footer",
};

const styles: EmptyProps["styles"] = {
  root: {
    padding: 24,
    backgroundColor: "#fafafa",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#d9d9d9",
    borderRadius: 8,
  },
  image: { height: 60 },
};

<Empty description="No Data" classes={classes} styles={styles}>
  <Button type="primary" style={{ borderRadius: 999 }}>
    Create
  </Button>
</Empty>`,
    render: () => {
      const classes: EmptyProps["classes"] = {
        root: "empty-demo-root",
        image: "empty-demo-image",
        description: "empty-demo-description",
        footer: "empty-demo-footer",
      };
      const styles: EmptyProps["styles"] = {
        root: {
          padding: 24,
          backgroundColor: "#fafafa",
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: "#d9d9d9",
          borderRadius: 8,
        },
        image: { height: 60 },
      };
      return (
        <Empty description="No Data" classes={classes} styles={styles}>
          <Button type="primary" style={{ borderRadius: 999 }}>
            Create
          </Button>
        </Empty>
      );
    },
  },
  {
    id: "empty-demo-description",
    title: {
      zh: "无描述",
      en: "No description",
    },
    description: {
      zh: "隐藏默认描述。",
      en: "Hide default description.",
    },
    code: `import { Empty } from "nui";

<Empty description={false} />`,
    render: () => <Empty description={false} />,
  },
];
