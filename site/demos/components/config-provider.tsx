import { Animated, computed, createAnimatedValue, signal, Text, View } from "nsh";
import type { ViewRef } from "nsh";
import {
  App,
  Badge,
  Button,
  Calendar,
  Card,
  Cascader,
  Checkbox,
  Col,
  ColorPicker,
  ConfigProvider,
  DatePicker,
  DateRangePicker,
  Divider,
  enUS,
  Flex,
  Form,
  FormItem,
  Icon,
  Image,
  Input,
  InputNumber,
  InputSearch,
  Modal,
  Pagination,
  Popconfirm,
  QRCode,
  RadioButton,
  RadioGroup,
  Rate,
  Row,
  Select,
  Space,
  SpaceCompact,
  Splitter,
  SplitterPanel,
  Steps,
  Switch,
  Table,
  Tabs,
  TextArea,
  TimePicker,
  Tour,
  Transfer,
  Tree,
  TreeSelect,
  TypographyLink,
  TypographyParagraph,
  TypographyText,
  Upload,
  useApp,
  useToken,
  zhCN,
  type CascaderOption,
  type DirectionType,
  type Locale,
  type SizeType,
  type TableColumnsType,
  type TourStepItem,
  type TreeDataNode,
  type TreeSelectDataNode,
  type UploadFile,
} from "nui";
import { t } from "../../state";
import type { DemoItemSpec } from "../../types";

function makeSvgUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const SAMPLE_LOCALE_IMAGE = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">` +
    `<defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="#1677ff"/><stop offset="100%" stop-color="#36cfc9"/>` +
    `</linearGradient></defs>` +
    `<rect width="320" height="200" fill="url(#cg)"/>` +
    `<circle cx="250" cy="60" r="28" fill="rgba(255,255,255,0.32)"/>` +
    `<path d="M0 155 Q90 105 180 140 T320 120 L320 200 L0 200 Z" fill="rgba(0,58,140,0.45)"/>` +
    `<text x="20" y="38" fill="#ffffff" font-family="sans-serif" font-size="18" font-weight="600">NUI Locale</text>` +
    `</svg>`,
);

const CASCADER_OPTIONS: CascaderOption[] = [
  {
    value: "tehran",
    label: "تهران",
    children: [
      {
        value: "tehran-c",
        label: "تهران",
        children: [{ value: "saadat-abad", label: "سعادت آباد" }],
      },
    ],
  },
  {
    value: "ardabil",
    label: "اردبیل",
    children: [
      {
        value: "ardabil-c",
        label: "اردبیل",
        children: [{ value: "pirmadar", label: "پیرمادر" }],
      },
    ],
  },
  {
    value: "gilan",
    label: "گیلان",
    children: [
      {
        value: "rasht",
        label: "رشت",
        children: [{ value: "district-3", label: "منطقه ۳" }],
      },
    ],
  },
];

const RTL_TREE_DATA: TreeDataNode[] = [
  {
    title: "parent 1",
    key: "0-0",
    children: [
      {
        title: "parent 1-0",
        key: "0-0-0",
        disabled: true,
        children: [
          { title: "leaf", key: "0-0-0-0", disableCheckbox: true },
          { title: "leaf", key: "0-0-0-1" },
        ],
      },
      {
        title: "parent 1-1",
        key: "0-0-1",
        children: [{ title: "sss", key: "0-0-1-0" }],
      },
    ],
  },
];

const RTL_TREE_SELECT_DATA: TreeSelectDataNode[] = [
  {
    value: "parent 1",
    title: "parent 1",
    children: [
      {
        value: "parent 1-0",
        title: "parent 1-0",
        children: [
          { value: "my leaf", title: "my leaf" },
          { value: "your leaf", title: "your leaf" },
        ],
      },
      {
        value: "parent 1-1",
        title: "parent 1-1",
        children: [{ value: "random3", title: "random3" }],
      },
    ],
  },
];

function ConfigDisplay() {
  const { componentSize, componentDisabled } = ConfigProvider.useConfig();

  return (
    <View style={{ gap: 12 }}>
      <FormItem label="componentSize value">
        <Input value={String(componentSize() ?? "")} />
      </FormItem>
      <FormItem label="componentDisabled value">
        <Input value={String(componentDisabled())} disabled={componentDisabled()} />
      </FormItem>
    </View>
  );
}

function HolderRenderButtons() {
  const { message, notification, modal } = useApp();
  const { token } = useToken();

  return (
    <Space wrap>
      <Button type="primary" onPress={() => message.info("This is a normal message")}>
        message
      </Button>
      <Button
        type="primary"
        onPress={() =>
          notification.open({
            title: "Notification Title",
            description:
              "This is the content of the notification. This is the content of the notification. This is the content of the notification.",
          })
        }
      >
        notification
      </Button>
      <Button
        type="primary"
        onPress={() =>
          modal.confirm({
            title: "Do you want to delete these items?",
            icon: <Icon name="exclamation-circle-filled" size={20} color={token().colorWarning} />,
            content: "Some descriptions",
          })
        }
      >
        Modal
      </Button>
    </Space>
  );
}

function AnimatedWaveButton(props: { label: string; kind: "inset" | "shake" }) {
  const scale = createAnimatedValue(1);
  const rotateDeg = createAnimatedValue(0);

  const runEffect = () => {
    if (props.kind === "inset") {
      scale.set(0.92);
      Animated.spring(scale, { toValue: 1, stiffness: 260, damping: 16 }).start();
    } else {
      Animated.sequence([
        Animated.timing(rotateDeg, { toValue: -12, duration: 60 }),
        Animated.timing(rotateDeg, { toValue: 12, duration: 80 }),
        Animated.timing(rotateDeg, { toValue: -6, duration: 70 }),
        Animated.timing(rotateDeg, { toValue: 6, duration: 70 }),
        Animated.timing(rotateDeg, { toValue: 0, duration: 60 }),
      ]).start();
    }
  };

  return (
    <View
      style={{
        transform: props.kind === "inset" ? [{ scale }] : [{ rotate: rotateDeg }],
      }}
    >
      <ConfigProvider wave={{ disabled: true }}>
        <Button type="primary" onPress={runEffect}>
          {props.label}
        </Button>
      </ConfigProvider>
    </View>
  );
}

export const CONFIG_PROVIDER_DEMOS: DemoItemSpec[] = [
  {
    id: "config-provider-demo-locale",
    span: 2,
    title: { zh: "国际化", en: "Locale" },
    description: {
      zh: "此处列出 Antdv Next 中需要国际化支持的组件，你可以在演示里切换语言。",
      en: "Components which need localization support are listed here, you can toggle the language in the demo.",
    },
    code: `import { computed, signal, View } from "nsh";
import {
  Button, Calendar, ConfigProvider, DatePicker, DateRangePicker, Divider,
  enUS, Form, FormItem, Icon, Image, Input, InputNumber, Modal, Pagination,
  Popconfirm, QRCode, RadioButton, RadioGroup, Select, Space, Table,
  TimePicker, Tour, Transfer, Upload, zhCN,
} from "nui";

const localeName = signal<"en-US" | "zh-CN">("en-US");
const locale = computed(() => (localeName() === "zh-CN" ? zhCN : enUS));

<View>
  <RadioGroup value={localeName()} optionType="button" onChange={(v) => localeName.set(v as any)}>
    <RadioButton value="en-US">English</RadioButton>
    <RadioButton value="zh-CN">中文</RadioButton>
  </RadioGroup>
  <ConfigProvider locale={locale()}>
    <Space vertical size={[0, 16]} style={{ width: "100%", paddingTop: 16 }}>
      <Pagination defaultCurrent={1} total={50} showSizeChanger />
      <Space wrap>
        <Select showSearch style={{ width: 200 }} options={[{ label: "jack", value: "jack" }, { label: "lucy", value: "lucy" }]} />
        <DatePicker />
        <TimePicker />
        <DateRangePicker />
      </Space>
      <Transfer dataSource={[]} showSearch targetKeys={[]} />
      <Calendar fullscreen={false} />
      <Table dataSource={[]} columns={columns} />
      <QRCode value="https://ant.design/" status="expired" />
      <Tour open={tourOpen()} steps={steps} onClose={() => tourOpen.set(false)} />
    </Space>
  </ConfigProvider>
</View>`,
    render: () => {
      const { token } = useToken();
      const localeName = signal<"en-US" | "zh-CN">("en-US");
      const locale = computed<Locale>(() => (localeName() === "zh-CN" ? zhCN : enUS));
      const open = signal(false);
      const tourOpen = signal(false);
      let tourRef1: ViewRef | null = null;
      let tourRef2: ViewRef | null = null;
      let tourRef3: ViewRef | null = null;

      const fileList = signal<UploadFile[]>([
        {
          uid: "-1",
          name: "image.png",
          status: "done",
          url: SAMPLE_LOCALE_IMAGE,
        },
        {
          uid: "-2",
          percent: 50,
          name: "image.png",
          status: "uploading",
          url: SAMPLE_LOCALE_IMAGE,
        },
        {
          uid: "-3",
          name: "image.png",
          status: "error",
        },
      ]);

      const columns: TableColumnsType = [
        {
          title: "Name",
          dataIndex: "name",
          filters: [{ text: "filter1", value: "filter1" }],
        },
        {
          title: "Age",
          dataIndex: "age",
        },
      ];

      const steps: TourStepItem[] = [
        {
          title: "Upload File",
          description: "Put your files here.",
          target: () => tourRef1,
        },
        {
          title: "Save",
          description: "Save your changes.",
          target: () => tourRef2,
        },
        {
          title: "Other Actions",
          description: "Click to see other actions.",
          target: () => tourRef3,
        },
      ];

      const selectOptions = [
        { label: "jack", value: "jack" },
        { label: "lucy", value: "lucy" },
      ];

      return (
        <View>
          <Flex align="center" gap="medium" wrap style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 14, color: token().colorText }}>
              Change locale of components:
            </Text>
            <RadioGroup
              value={localeName()}
              optionType="button"
              onChange={(v) => localeName.set(v as "en-US" | "zh-CN")}
            >
              <RadioButton value="en-US">English</RadioButton>
              <RadioButton value="zh-CN">中文</RadioButton>
            </RadioGroup>
          </Flex>
          <ConfigProvider locale={locale()}>
            <Space
              vertical
              size={[0, 16]}
              style={{
                width: "100%",
                paddingTop: 16,
                borderTopWidth: 1,
                borderTopColor: token().colorBorder,
              }}
            >
              <Pagination defaultCurrent={1} total={50} showSizeChanger />
              <Space wrap>
                <Select showSearch style={{ width: 200 }} options={selectOptions} />
                <DatePicker />
                <TimePicker />
                <DateRangePicker />
              </Space>
              <Space wrap>
                <Button type="primary" onPress={() => open.set(true)}>
                  Show Modal
                </Button>
                <Button
                  onPress={() =>
                    Modal.info({
                      title: "some info",
                      content: "some info",
                    })
                  }
                >
                  Show info
                </Button>
                <Button
                  onPress={() =>
                    Modal.confirm({
                      title: "some info",
                      content: "some info",
                    })
                  }
                >
                  Show confirm
                </Button>
                <Popconfirm title="Question?">
                  <TypographyLink>Click to confirm</TypographyLink>
                </Popconfirm>
              </Space>
              <Transfer dataSource={[]} showSearch targetKeys={[]} />
              <View
                style={{
                  width: 320,
                  borderWidth: 1,
                  borderColor: token().colorBorder,
                  borderRadius: 8,
                  overflow: "hidden",
                }}
              >
                <Calendar fullscreen={false} />
              </View>
              <Form
                initialValues={{ username: "", age: 100 }}
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 16 }}
              >
                <FormItem label="Username" name="username" rules={[{ required: true }]}>
                  <Input style={{ width: 200 }} />
                </FormItem>
                <FormItem
                  label="Age"
                  name="age"
                  rules={[{ type: "number", min: 0, max: 99 }]}
                >
                  <InputNumber style={{ width: 200 }} />
                </FormItem>
                <FormItem wrapperCol={{ offset: 6, span: 16 }}>
                  <Button type="primary" htmlType="submit">
                    Submit
                  </Button>
                </FormItem>
              </Form>
              <Table dataSource={[]} columns={columns} />
              <Modal
                open={open()}
                title="Locale Modal"
                onOk={() => open.set(false)}
                onCancel={() => open.set(false)}
              >
                <TypographyParagraph>Locale Modal</TypographyParagraph>
              </Modal>
              <Space wrap size={40}>
                <QRCode
                  value="https://ant.design/"
                  status="expired"
                  onRefresh={() => console.log("refresh")}
                />
                <Image width={160} height={100} src={SAMPLE_LOCALE_IMAGE} alt="Locale sample" />
              </Space>
              <Upload
                fileList={fileList()}
                listType="picture-card"
                onChange={(info) => fileList.set(info.fileList)}
              >
                <View style={{ paddingVertical: 8 }}>
                  <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>Upload</Text>
                </View>
              </Upload>
              <Divider titlePlacement="start">Tour</Divider>
              <Button type="primary" onPress={() => tourOpen.set(true)}>
                Begin Tour
              </Button>
              <Space>
                <View ref={(el) => { tourRef1 = el; }}>
                  <Button>Upload</Button>
                </View>
                <View ref={(el) => { tourRef2 = el; }}>
                  <Button type="primary">Save</Button>
                </View>
                <View ref={(el) => { tourRef3 = el; }}>
                  <Button icon={<Icon name="ellipsis" size={16} />} />
                </View>
              </Space>
              <Tour
                open={tourOpen()}
                steps={steps}
                onClose={() => tourOpen.set(false)}
                onFinish={() => tourOpen.set(false)}
              />
            </Space>
          </ConfigProvider>
        </View>
      );
    },
  },
  {
    id: "config-provider-demo-direction",
    span: 2,
    title: { zh: "方向", en: "Direction" },
    description: {
      zh: "这里列出了支持 `rtl` 方向的组件，您可以在演示中切换方向。",
      en: "Components which support rtl direction are listed here, you can toggle the direction in the demo.",
    },
    code: `import { computed, signal, View } from "nsh";
import { ConfigProvider, RadioButton, RadioGroup, Row, Col, Switch, Steps, Rate, Badge, Pagination, ... } from "nui";

const direction = signal<"ltr" | "rtl">("ltr");
const placement = computed(() => (direction() === "rtl" ? "bottomRight" : "bottomLeft"));

<View>
  <RadioGroup value={direction()} optionType="button" onChange={(v) => direction.set(v as any)}>
    <RadioButton value="ltr">LTR</RadioButton>
    <RadioButton value="rtl">RTL</RadioButton>
  </RadioGroup>
  <ConfigProvider direction={direction()}>
    {/* Cascader, Switch, RadioGroup, Button, Tree, SpaceCompact, Select, TreeSelect, Modal, Steps, Rate, Badge, Pagination, Row/Col */}
  </ConfigProvider>
</View>`,
    render: () => {
      const { token } = useToken();
      const direction = signal<DirectionType>("ltr");
      const placement = computed(() => (direction() === "rtl" ? "bottomRight" : "bottomLeft"));
      const currentStep = signal(0);
      const rateValue = signal(2.5);
      const modalOpen = signal(false);
      const badgeCount = signal(5);
      const showBadge = signal(true);
      const treeSelectValue = signal<string | undefined>(undefined);

      const gridBoxStyle = (shade: string) => ({
        padding: 10,
        backgroundColor: shade,
        borderRadius: 4,
      });

      return (
        <View>
          <Flex align="center" gap="medium" wrap style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 14, color: token().colorText }}>
              Change direction of components:
            </Text>
            <RadioGroup
              value={direction()}
              optionType="button"
              onChange={(v) => direction.set(v as DirectionType)}
            >
              <RadioButton value="ltr">LTR</RadioButton>
              <RadioButton value="rtl">RTL</RadioButton>
            </RadioGroup>
          </Flex>
          <ConfigProvider direction={direction()}>
            <View style={{ gap: 16 }}>
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Divider titlePlacement="start">Cascader example</Divider>
                  <Flex align="center" gap="medium" wrap>
                    <Cascader
                      options={CASCADER_OPTIONS}
                      placeholder="یک مورد انتخاب کنید"
                      placement={placement()}
                      suffix={<Icon name="search" size={14} />}
                      onChange={(val) => console.log(val)}
                    />
                    <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                      With search:
                    </Text>
                    <Cascader
                      options={CASCADER_OPTIONS}
                      placeholder="Select an item"
                      placement={placement()}
                      showSearch={{
                        filter: (input, path) =>
                          path.some((o) =>
                            String(o.label ?? "")
                              .toLowerCase()
                              .includes(input.toLowerCase()),
                          ),
                      }}
                      suffix={<Icon name="smile" size={14} />}
                      onChange={(val) => console.log(val)}
                    />
                  </Flex>
                </Col>
              </Row>

              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Divider titlePlacement="start">Switch example</Divider>
                  <Space>
                    <Switch defaultChecked />
                    <Switch defaultChecked loading />
                    <Switch loading size="small" />
                  </Space>
                </Col>
                <Col span={12}>
                  <Divider titlePlacement="start">Radio Group example</Divider>
                  <RadioGroup defaultValue="c" optionType="button" buttonStyle="solid">
                    <RadioButton value="a">تهران</RadioButton>
                    <RadioButton value="b" disabled>
                      اصفهان
                    </RadioButton>
                    <RadioButton value="c">فارس</RadioButton>
                    <RadioButton value="d">خوزستان</RadioButton>
                  </RadioGroup>
                </Col>
              </Row>

              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Divider titlePlacement="start">Button example</Divider>
                  <Flex vertical gap="small">
                    <Space wrap>
                      <Button type="primary" icon={<Icon name="download" size={14} />} />
                      <Button
                        type="primary"
                        shape="circle"
                        icon={<Icon name="download" size={14} />}
                      />
                      <Button
                        type="primary"
                        shape="round"
                        icon={<Icon name="download" size={14} />}
                      />
                      <Button
                        type="primary"
                        shape="round"
                        icon={<Icon name="download" size={14} />}
                      >
                        Download
                      </Button>
                      <Button type="primary" icon={<Icon name="download" size={14} />}>
                        Download
                      </Button>
                    </Space>
                    <Space wrap>
                      <SpaceCompact>
                        <Button type="primary" icon={<Icon name="left" size={14} />}>
                          Backward
                        </Button>
                        <Button
                          type="primary"
                          iconPlacement="end"
                          icon={<Icon name="right" size={14} />}
                        >
                          Forward
                        </Button>
                      </SpaceCompact>
                      <Button type="primary" loading>
                        Loading
                      </Button>
                      <Button type="primary" size="small" loading>
                        Loading
                      </Button>
                    </Space>
                  </Flex>
                </Col>
                <Col span={12}>
                  <Divider titlePlacement="start">Tree example</Divider>
                  <Tree
                    showLine
                    checkable
                    defaultExpandedKeys={["0-0-0", "0-0-1"]}
                    defaultSelectedKeys={["0-0-0", "0-0-1"]}
                    defaultCheckedKeys={["0-0-0", "0-0-1"]}
                    treeData={RTL_TREE_DATA}
                    titleRender={(node) =>
                      node.key === "0-0-1-0" ? (
                        <Text style={{ color: "#1677ff" }}>{String(node.title)}</Text>
                      ) : (
                        <Text>{String(node.title)}</Text>
                      )
                    }
                  />
                </Col>
              </Row>

              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Divider titlePlacement="start">Input (Space.Compact) example</Divider>
                  <Flex vertical gap="small">
                    <SpaceCompact size="large">
                      <Input style={{ width: 120 }} defaultValue="0571" />
                      <Input style={{ width: 200 }} defaultValue="26888888" />
                    </SpaceCompact>
                    <SpaceCompact>
                      <Input style={{ width: 100 }} defaultValue="0571" />
                      <Input style={{ width: 180 }} defaultValue="26888888" />
                    </SpaceCompact>
                    <SpaceCompact>
                      <Select
                        defaultValue="Option1"
                        style={{ width: 110 }}
                        options={[
                          { label: "Option1", value: "Option1" },
                          { label: "Option2", value: "Option2" },
                        ]}
                      />
                      <Input style={{ width: 180 }} defaultValue="input content" />
                      <InputNumber />
                    </SpaceCompact>
                    <InputSearch placeholder="input search text" enterButton="Search" size="large" />
                    <SpaceCompact>
                      <Select
                        defaultValue="Http://"
                        style={{ width: 96 }}
                        options={[
                          { label: "Http://", value: "Http://" },
                          { label: "Https://", value: "Https://" },
                        ]}
                      />
                      <Input style={{ width: 140 }} defaultValue="mysite" />
                      <Select
                        defaultValue=".com"
                        style={{ width: 84 }}
                        options={[
                          { label: ".com", value: ".com" },
                          { label: ".jp", value: ".jp" },
                          { label: ".cn", value: ".cn" },
                          { label: ".org", value: ".org" },
                        ]}
                      />
                    </SpaceCompact>
                  </Flex>
                </Col>
              </Row>

              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Divider titlePlacement="start">Select example</Divider>
                  <Space wrap>
                    <Select
                      mode="multiple"
                      defaultValue={["مورچه"]}
                      style={{ width: 140 }}
                      options={[
                        { label: "jack", value: "jack" },
                        { label: "مورچه", value: "مورچه" },
                        { label: "disabled", value: "disabled", disabled: true },
                        { label: "yiminghe", value: "Yiminghe" },
                      ]}
                    />
                    <Select
                      disabled
                      defaultValue="مورچه"
                      style={{ width: 120 }}
                      options={[{ label: "مورچه", value: "مورچه" }]}
                    />
                    <Select
                      loading
                      defaultValue="مورچه"
                      style={{ width: 120 }}
                      options={[{ label: "مورچه", value: "مورچه" }]}
                    />
                    <Select
                      showSearch
                      style={{ width: 200 }}
                      placeholder="Select a person"
                      options={[
                        { label: "jack", value: "jack" },
                        { label: "سعید", value: "سعید" },
                        { label: "Tom", value: "tom" },
                      ]}
                    />
                  </Space>
                </Col>
                <Col span={12}>
                  <Divider titlePlacement="start">TreeSelect example</Divider>
                  <TreeSelect
                    value={treeSelectValue()}
                    onChange={(v) => treeSelectValue.set(v as string | undefined)}
                    showSearch
                    style={{ width: "100%" }}
                    treeData={RTL_TREE_SELECT_DATA}
                    placeholder="Please select"
                    allowClear
                    treeDefaultExpandAll
                    treeTitleRender={(item) =>
                      item.value === "random3" ? (
                        <Text style={{ color: "#08c", fontWeight: "700" }}>sss</Text>
                      ) : (
                        <Text>{String(item.title)}</Text>
                      )
                    }
                  />
                </Col>
              </Row>

              <Row>
                <Col span={24}>
                  <Divider titlePlacement="start">Modal example</Divider>
                  <Button type="primary" onPress={() => modalOpen.set(true)}>
                    Open Modal
                  </Button>
                  <Modal
                    open={modalOpen()}
                    title="پنچره ساده"
                    onOk={() => modalOpen.set(false)}
                    onCancel={() => modalOpen.set(false)}
                  >
                    <View style={{ gap: 8 }}>
                      <TypographyParagraph>نگاشته‌های خود را اینجا قراردهید</TypographyParagraph>
                      <TypographyParagraph>نگاشته‌های خود را اینجا قراردهید</TypographyParagraph>
                      <TypographyParagraph>نگاشته‌های خود را اینجا قراردهید</TypographyParagraph>
                    </View>
                  </Modal>
                </Col>
              </Row>

              <Row>
                <Col span={24}>
                  <Divider titlePlacement="start">Steps example</Divider>
                  <Flex vertical gap="medium">
                    <Steps
                      type="dot"
                      current={currentStep()}
                      items={[
                        { title: "Finished", content: "This is a description." },
                        { title: "In Progress", content: "This is a description." },
                        { title: "Waiting", content: "This is a description." },
                      ]}
                    />
                    <Steps
                      current={currentStep()}
                      items={[
                        { title: "Step 1", content: "This is a description." },
                        { title: "Step 2", content: "This is a description." },
                        { title: "Step 3", content: "This is a description." },
                      ]}
                      onChange={(next) => currentStep.set(next)}
                    />
                  </Flex>
                </Col>
              </Row>

              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Divider titlePlacement="start">Rate example</Divider>
                  <Flex vertical gap="small">
                    <Rate value={rateValue()} allowHalf onChange={(v) => rateValue.set(v)} />
                    <TypographyText type="secondary" style={{ fontSize: 12 }}>
                      * Note: Half star behavior follows NSH directional layout.
                    </TypographyText>
                  </Flex>
                </Col>
                <Col span={12}>
                  <Divider titlePlacement="start">Badge example</Divider>
                  <Flex vertical gap="small">
                    <Space size="large">
                      <Badge count={badgeCount()}>
                        <View
                          style={{
                            width: 42,
                            height: 42,
                            borderRadius: 4,
                            backgroundColor: token().colorFillSecondary,
                          }}
                        />
                      </Badge>
                      <SpaceCompact>
                        <Button
                          icon={<Icon name="minus" size={14} />}
                          onPress={() => badgeCount.update((c) => Math.max(c - 1, 0))}
                        />
                        <Button
                          icon={<Icon name="plus" size={14} />}
                          onPress={() => badgeCount.update((c) => c + 1)}
                        />
                      </SpaceCompact>
                    </Space>
                    <Space size="large">
                      <Badge dot={showBadge()}>
                        <View
                          style={{
                            width: 42,
                            height: 42,
                            borderRadius: 4,
                            backgroundColor: token().colorFillSecondary,
                          }}
                        />
                      </Badge>
                      <Switch checked={showBadge()} onChange={(v) => showBadge.set(Boolean(v))} />
                    </Space>
                  </Flex>
                </Col>
              </Row>

              <Row>
                <Col span={24}>
                  <Divider titlePlacement="start">Pagination example</Divider>
                  <Pagination defaultCurrent={3} total={500} showSizeChanger />
                </Col>
              </Row>

              <Row>
                <Col span={24}>
                  <Divider titlePlacement="start">Grid System example</Divider>
                  <Flex vertical gap="small">
                    <TypographyText type="secondary" style={{ fontSize: 12 }}>
                      * Note: Every calculation in RTL grid system is from right side (offset,
                      push, etc.)
                    </TypographyText>
                    <Row gutter={[4, 4]}>
                      <Col span={8}>
                        <View style={gridBoxStyle(token().colorPrimaryBg)}>
                          <Text style={{ fontSize: 12, color: token().colorText }}>col-8</Text>
                        </View>
                      </Col>
                      <Col span={8} offset={8}>
                        <View style={gridBoxStyle(token().colorPrimaryBgHover)}>
                          <Text style={{ fontSize: 12, color: token().colorText }}>col-8</Text>
                        </View>
                      </Col>
                    </Row>
                    <Row gutter={[4, 4]}>
                      <Col span={6} offset={6}>
                        <View style={gridBoxStyle(token().colorPrimaryBg)}>
                          <Text style={{ fontSize: 12, color: token().colorText }}>
                            col-6 col-offset-6
                          </Text>
                        </View>
                      </Col>
                      <Col span={6} offset={6}>
                        <View style={gridBoxStyle(token().colorPrimaryBgHover)}>
                          <Text style={{ fontSize: 12, color: token().colorText }}>
                            col-6 col-offset-6
                          </Text>
                        </View>
                      </Col>
                    </Row>
                    <Row gutter={[4, 4]}>
                      <Col span={12} offset={6}>
                        <View style={gridBoxStyle(token().colorPrimaryBg)}>
                          <Text style={{ fontSize: 12, color: token().colorText }}>
                            col-12 col-offset-6
                          </Text>
                        </View>
                      </Col>
                    </Row>
                    <Row gutter={[4, 4]}>
                      <Col span={18} push={6}>
                        <View style={gridBoxStyle(token().colorPrimaryBg)}>
                          <Text style={{ fontSize: 12, color: token().colorText }}>
                            col-18 col-push-6
                          </Text>
                        </View>
                      </Col>
                      <Col span={6} pull={18}>
                        <View style={gridBoxStyle(token().colorPrimaryBgHover)}>
                          <Text style={{ fontSize: 12, color: token().colorText }}>
                            col-6 col-pull-18
                          </Text>
                        </View>
                      </Col>
                    </Row>
                  </Flex>
                </Col>
              </Row>
            </View>
          </ConfigProvider>
        </View>
      );
    },
  },
  {
    id: "config-provider-demo-size",
    span: 2,
    title: { zh: "组件尺寸", en: "Component size" },
    description: { zh: "修改默认组件尺寸。", en: "Config component default size." },
    code: `import { signal, View } from "nsh";
import {
  Button, Card, ConfigProvider, DatePicker, DateRangePicker, Divider,
  Input, InputSearch, RadioButton, RadioGroup, Select, Space, Table, Tabs, TextArea,
} from "nui";

const componentSize = signal<"small" | "medium" | "large">("small");

<View>
  <RadioGroup value={componentSize()} optionType="button" onChange={(v) => componentSize.set(v as any)}>
    <RadioButton value="small">Small</RadioButton>
    <RadioButton value="medium">Medium</RadioButton>
    <RadioButton value="large">Large</RadioButton>
  </RadioGroup>
  <Divider />
  <ConfigProvider componentSize={componentSize()}>
    <Space vertical size={[0, 16]} style={{ width: "100%" }}>
      <Input />
      <Tabs defaultActiveKey="1" items={tabItems} />
      <InputSearch allowClear />
      <TextArea allowClear />
      <Select defaultValue="demo" options={[{ value: "demo", label: "demo" }]} />
      <DatePicker />
      <DateRangePicker />
      <Button>Button</Button>
      <Card title="Card">
        <Table columns={columns} dataSource={dataSource} />
      </Card>
    </Space>
  </ConfigProvider>
</View>`,
    render: () => {
      const componentSize = signal<SizeType>("small");

      const columns: TableColumnsType = [
        { title: "Name", dataIndex: "name" },
        { title: "Age", dataIndex: "age" },
      ];

      const dataSource = [
        { key: "1", name: "John Brown", age: 32 },
        { key: "2", name: "Jim Green", age: 42 },
        { key: "3", name: "Joe Black", age: 32 },
      ];

      const tabItems = [
        { label: "Tab 1", key: "1", children: "Content of Tab Pane 1" },
        { label: "Tab 2", key: "2", children: "Content of Tab Pane 2" },
        { label: "Tab 3", key: "3", children: "Content of Tab Pane 3" },
      ];

      return (
        <View>
          <RadioGroup
            value={componentSize()}
            optionType="button"
            onChange={(v) => componentSize.set(v as SizeType)}
          >
            <RadioButton value="small">Small</RadioButton>
            <RadioButton value="medium">Medium</RadioButton>
            <RadioButton value="large">Large</RadioButton>
          </RadioGroup>
          <Divider />
          <ConfigProvider componentSize={componentSize()}>
            <Space vertical size={[0, 16]} style={{ width: "100%" }}>
              <Input />
              <Tabs defaultActiveKey="1" items={tabItems} />
              <InputSearch allowClear />
              <TextArea allowClear />
              <Select defaultValue="demo" options={[{ value: "demo", label: "demo" }]} />
              <DatePicker />
              <DateRangePicker />
              <Button>Button</Button>
              <Card title="Card">
                <Table columns={columns} dataSource={dataSource} />
              </Card>
            </Space>
          </ConfigProvider>
        </View>
      );
    },
  },
  {
    id: "config-provider-demo-theme",
    title: { zh: "主题", en: "Theme" },
    description: { zh: "通过 `theme` 修改主题。", en: "Modify theme by `theme` prop." },
    code: `import { computed, signal, View } from "nsh";
import { Button, ColorPicker, ConfigProvider, Divider, Form, FormItem, Input, InputNumber, Space, Switch } from "nui";

const colorPrimary = signal("#1677ff");
const borderRadius = signal(6);
const buttonColorPrimary = signal("#00B96B");
const buttonAlgorithm = signal(false);

const themeConfig = computed(() => ({
  token: {
    colorPrimary: colorPrimary(),
    borderRadius: borderRadius(),
  },
  components: {
    Button: {
      colorPrimary: buttonColorPrimary(),
      algorithm: buttonAlgorithm(),
    },
  },
}));

<View>
  <ConfigProvider theme={themeConfig()}>
    <Space>
      <Input />
      <Button type="primary">Button</Button>
    </Space>
  </ConfigProvider>
  <Divider />
  <Form labelCol={{ span: 6 }} wrapperCol={{ span: 18 }}>
    <FormItem label="Primary Color">
      <ColorPicker value={colorPrimary()} onChangeComplete={(c) => colorPrimary.set(c.toHexString())} />
    </FormItem>
    <FormItem label="Border Radius">
      <InputNumber value={borderRadius()} onChange={(v) => typeof v === "number" && borderRadius.set(v)} />
    </FormItem>
    <FormItem label="Button">
      <FormItem label="algorithm" labelCol={{ span: 8 }}>
        <Switch checked={buttonAlgorithm()} onChange={(v) => buttonAlgorithm.set(Boolean(v))} />
      </FormItem>
      <FormItem label="Primary Color" labelCol={{ span: 8 }}>
        <ColorPicker value={buttonColorPrimary()} onChangeComplete={(c) => buttonColorPrimary.set(c.toHexString())} />
      </FormItem>
    </FormItem>
    <FormItem wrapperCol={{ offset: 6, span: 18 }}>
      <Button type="primary">Submit</Button>
    </FormItem>
  </Form>
</View>`,
    render: () => {
      const colorPrimary = signal("#1677ff");
      const borderRadius = signal(6);
      const buttonColorPrimary = signal("#00B96B");
      const buttonAlgorithm = signal(false);

      const themeConfig = computed(() => ({
        token: {
          colorPrimary: colorPrimary(),
          borderRadius: borderRadius(),
        },
        components: {
          Button: {
            colorPrimary: buttonColorPrimary(),
            algorithm: buttonAlgorithm(),
          },
        },
      }));

      return (
        <View>
          <ConfigProvider theme={themeConfig()}>
            <Space>
              <Input />
              <Button type="primary">Button</Button>
            </Space>
          </ConfigProvider>
          <Divider />
          <Form labelCol={{ span: 7 }} wrapperCol={{ span: 17 }}>
            <FormItem label="Primary Color">
              <ColorPicker
                value={colorPrimary()}
                onChangeComplete={(color) => colorPrimary.set(color.toHexString())}
              />
            </FormItem>
            <FormItem label="Border Radius">
              <InputNumber
                value={borderRadius()}
                onChange={(val) => {
                  const n = Number(val);
                  if (Number.isFinite(n)) borderRadius.set(n);
                }}
              />
            </FormItem>
            <FormItem label="Button">
              <View style={{ gap: 8 }}>
                <FormItem label="algorithm" labelCol={{ span: 9 }}>
                  <Switch
                    checked={buttonAlgorithm()}
                    onChange={(v) => buttonAlgorithm.set(Boolean(v))}
                  />
                </FormItem>
                <FormItem label="Primary Color" labelCol={{ span: 9 }}>
                  <ColorPicker
                    value={buttonColorPrimary()}
                    onChangeComplete={(color) => buttonColorPrimary.set(color.toHexString())}
                  />
                </FormItem>
              </View>
            </FormItem>
            <FormItem wrapperCol={{ offset: 7, span: 17 }}>
              <Button type="primary">Submit</Button>
            </FormItem>
          </Form>
        </View>
      );
    },
  },
  {
    id: "config-provider-demo-wave",
    title: { zh: "自定义波纹", en: "Custom Wave" },
    description: {
      zh: "波纹效果带来了灵动性，可以通过 `component` 判断来自哪个组件。你也可以使用 [`@antdv-next/happy-work-theme`](https://github.com/antdv-next/happy-work-theme) 提供的 HappyProvider 实现动态波纹效果。",
      en: "Wave effect brings dynamic. Use `component` to determine which component use it. You can also use HappyProvider from [`@antdv-next/happy-work-theme`](https://github.com/antdv-next/happy-work-theme) to implement dynamic wave effect.",
    },
    code: `import { Animated, createAnimatedValue, View } from "nsh";
import { Button, ConfigProvider, Flex } from "nui";

// NSH supports ConfigProvider wave={{ disabled }} natively.
// Custom Inset / Shake effects use NSH Animated instead of DOM showEffect.
<Flex gap="large" wrap>
  <ConfigProvider wave={{ disabled: true }}>
    <Button type="primary">Disabled</Button>
  </ConfigProvider>
  <ConfigProvider wave={{}}>
    <Button type="primary">Default</Button>
  </ConfigProvider>
  <AnimatedWaveButton label="Inset" kind="inset" />
  <AnimatedWaveButton label="Shake" kind="shake" />
</Flex>`,
    render: () => {
      const { token } = useToken();

      return (
        <Flex vertical gap="small">
          <Flex gap="large" wrap>
            <ConfigProvider wave={{ disabled: true }}>
              <Button type="primary">Disabled</Button>
            </ConfigProvider>
            <ConfigProvider wave={{}}>
              <Button type="primary">Default</Button>
            </ConfigProvider>
            <AnimatedWaveButton label="Inset" kind="inset" />
            <AnimatedWaveButton label="Shake" kind="shake" />
          </Flex>
          <Text style={{ fontSize: 12, color: token().colorTextTertiary }}>
            {t(
              "提示：NSH 原生支持 wave.disabled；Inset 与 Shake 交互动效通过 NSH Animated 实现。",
              "Note: NSH supports wave.disabled natively; Inset & Shake effects use NSH Animated.",
            )}
          </Text>
        </Flex>
      );
    },
  },
  {
    id: "config-provider-demo-holder-render",
    title: { zh: "静态方法", en: "Static function" },
    description: {
      zh: "使用 `holderRender` 给 `message` 、`modal` 、`notification` 静态方法设置 `Provider`",
      en: "Use `holderRender` to set the `Provider` for the static methods `message`,`modal`,`notification`.",
    },
    code: `import { App, Button, ConfigProvider, Icon, Space, useApp, useToken } from "nui";

function HolderRenderButtons() {
  const { message, notification, modal } = useApp();
  const { token } = useToken();

  return (
    <Space wrap>
      <Button type="primary" onPress={() => message.info("This is a normal message")}>
        message
      </Button>
      <Button
        type="primary"
        onPress={() =>
          notification.open({
            title: "Notification Title",
            description:
              "This is the content of the notification. This is the content of the notification. This is the content of the notification.",
          })
        }
      >
        notification
      </Button>
      <Button
        type="primary"
        onPress={() =>
          modal.confirm({
            title: "Do you want to delete these items?",
            icon: <Icon name="exclamation-circle-filled" size={20} color={token().colorWarning} />,
            content: "Some descriptions",
          })
        }
      >
        Modal
      </Button>
    </Space>
  );
}

// NSH equivalent of holderRender: wrap with ConfigProvider + App and call useApp().
<ConfigProvider componentSize="small">
  <App style={{ flex: 0 }} message={{ maxCount: 1 }} notification={{ maxCount: 1 }}>
    <HolderRenderButtons />
  </App>
</ConfigProvider>`,
    render: () => {
      const { token } = useToken();

      return (
        <Flex vertical gap="small">
          <ConfigProvider componentSize="small">
            <App style={{ flex: 0 }} message={{ maxCount: 1 }} notification={{ maxCount: 1 }}>
              <HolderRenderButtons />
            </App>
          </ConfigProvider>
          <Text style={{ fontSize: 12, color: token().colorTextTertiary }}>
            {t(
              "提示：NSH 中通过 <ConfigProvider> + <App> + useApp() 实现与 holderRender 等价的上下文隔离配置。",
              "Note: On NSH, wrap with <ConfigProvider> + <App> and call useApp() as the holderRender equivalent.",
            )}
          </Text>
        </Flex>
      );
    },
  },
  {
    id: "config-provider-demo-use-config",
    title: { zh: "获取配置", en: "useConfig" },
    description: {
      zh: "获取父级 `Provider` 的值。如 `DisabledContextProvider`、`SizeContextProvider`。",
      en: "Get the value of the parent `Provider`. Such as `DisabledContextProvider`, `SizeContextProvider`.",
    },
    code: `import { signal, View } from "nsh";
import { Checkbox, ConfigProvider, Divider, Form, FormItem, Input, RadioButton, RadioGroup, Space } from "nui";

function ConfigDisplay() {
  const { componentSize, componentDisabled } = ConfigProvider.useConfig();
  return (
    <View style={{ gap: 12 }}>
      <FormItem label="componentSize value">
        <Input value={String(componentSize() ?? "")} />
      </FormItem>
      <FormItem label="componentDisabled value">
        <Input value={String(componentDisabled())} disabled={componentDisabled()} />
      </FormItem>
    </View>
  );
}

const componentSize = signal<"small" | "medium" | "large">("small");
const disabled = signal(true);

<View>
  <Space wrap>
    <RadioGroup value={componentSize()} optionType="button" onChange={(v) => componentSize.set(v as any)}>
      <RadioButton value="small">Small</RadioButton>
      <RadioButton value="medium">Medium</RadioButton>
      <RadioButton value="large">Large</RadioButton>
    </RadioGroup>
    <Checkbox checked={disabled()} onChange={(e) => disabled.set(e.target.checked)}>
      Form disabled
    </Checkbox>
  </Space>
  <Divider />
  <ConfigProvider componentSize={componentSize()}>
    <Form disabled={disabled()}>
      <ConfigDisplay />
    </Form>
  </ConfigProvider>
</View>`,
    render: () => {
      const componentSize = signal<SizeType>("small");
      const disabled = signal(true);

      return (
        <View>
          <Space wrap>
            <RadioGroup
              value={componentSize()}
              optionType="button"
              onChange={(v) => componentSize.set(v as SizeType)}
            >
              <RadioButton value="small">Small</RadioButton>
              <RadioButton value="medium">Medium</RadioButton>
              <RadioButton value="large">Large</RadioButton>
            </RadioGroup>
            <Checkbox checked={disabled()} onChange={(e) => disabled.set(e.target.checked)}>
              Form disabled
            </Checkbox>
          </Space>
          <Divider />
          <ConfigProvider componentSize={componentSize()}>
            <Form disabled={disabled()}>
              <ConfigDisplay />
            </Form>
          </ConfigProvider>
        </View>
      );
    },
  },
  {
    id: "config-provider-demo-focus-outline",
    title: { zh: "聚焦描边", en: "Focus outline" },
    description: {
      zh: "通过 `theme.token.focusOutline` 全局关闭组件聚焦时的可见描边。用 Tab 键在下面的控件间移动即可对比效果。",
      en: "Turn off the visible focus outline of all components globally with `theme.token.focusOutline`. Move across the controls below with the Tab key to compare.",
    },
    code: `import { computed, signal, Text } from "nsh";
import { Button, ConfigProvider, Input, Rate, Select, Space, Splitter, SplitterPanel, Steps, Switch } from "nui";

const focusOutline = signal(true);
const current = signal(0);
const themeConfig = computed(() => ({
  token: { focusOutline: focusOutline() },
}));

<Space vertical style={{ width: "100%" }}>
  <Space>
    <Text>focusOutline</Text>
    <Switch checked={focusOutline()} onChange={(v) => focusOutline.set(Boolean(v))} />
  </Space>
  <ConfigProvider theme={themeConfig()}>
    <Space vertical style={{ width: "100%" }}>
      <Input placeholder="Outlined" style={{ maxWidth: 240 }} />
      <Input variant="borderless" placeholder="Borderless" style={{ maxWidth: 240 }} />
      <Select options={options} variant="borderless" placeholder="Borderless select" style={{ width: 240 }} />
      <Rate defaultValue={3} />
      <Steps current={current()} items={[{ title: "First" }, { title: "Second" }, { title: "Third" }]} onChange={(v) => current.set(v)} />
      <Splitter style={{ height: 100 }}>
        <SplitterPanel collapsible><Text>First</Text></SplitterPanel>
        <SplitterPanel><Text>Second</Text></SplitterPanel>
      </Splitter>
      <Button>Button</Button>
    </Space>
  </ConfigProvider>
</Space>`,
    render: () => {
      const { token } = useToken();
      const focusOutline = signal(true);
      const current = signal(0);

      const themeConfig = computed(() => ({
        token: {
          focusOutline: focusOutline(),
        },
      }));

      const options = [
        { value: "apple", label: "Apple" },
        { value: "orange", label: "Orange" },
        { value: "banana", label: "Banana" },
      ];

      return (
        <Space vertical style={{ width: "100%" }}>
          <Space>
            <Text style={{ fontSize: 14, color: token().colorText }}>focusOutline</Text>
            <Switch checked={focusOutline()} onChange={(v) => focusOutline.set(Boolean(v))} />
          </Space>

          <ConfigProvider theme={themeConfig()}>
            <Space vertical style={{ width: "100%" }}>
              <Input placeholder="Outlined" style={{ maxWidth: 240 }} />
              <Input variant="borderless" placeholder="Borderless" style={{ maxWidth: 240 }} />
              <Select
                options={options}
                variant="borderless"
                placeholder="Borderless select"
                style={{ width: 240 }}
              />
              <Rate defaultValue={3} />
              <Steps
                current={current()}
                items={[{ title: "First" }, { title: "Second" }, { title: "Third" }]}
                onChange={(v) => current.set(v)}
              />
              <Splitter
                style={{
                  height: 100,
                  borderWidth: 1,
                  borderColor: token().colorBorder,
                  borderRadius: token().borderRadius,
                }}
              >
                <SplitterPanel collapsible>
                  <View style={{ padding: 12 }}>
                    <Text style={{ color: token().colorText }}>First</Text>
                  </View>
                </SplitterPanel>
                <SplitterPanel>
                  <View style={{ padding: 12 }}>
                    <Text style={{ color: token().colorText }}>Second</Text>
                  </View>
                </SplitterPanel>
              </Splitter>
              <Button>Button</Button>
            </Space>
          </ConfigProvider>
        </Space>
      );
    },
  },
];
