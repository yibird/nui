import { Animated, cleanup, createAnimatedValue, signal, Text, View } from "nsh";
import type { JSX } from "nsh";
import {
  Avatar,
  Button,
  Col,
  DateRangePicker,
  Divider,
  Drawer,
  Flex,
  Form,
  FormItem,
  Icon,
  Input,
  Radio,
  RadioGroup,
  Row,
  Select,
  Space,
  SpaceAddon,
  SpaceCompact,
  TextArea,
  TypographyLink,
  useForm,
  useToken,
  type DrawerPlacement,
  type DrawerProps,
  type DrawerSizeType,
} from "nui";
import type { DemoItemSpec } from "../../types";

function DescriptionItem(props: { title: string; children?: JSX.Element }): JSX.Element {
  const { token } = useToken();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", marginBottom: 7, gap: 8 }}>
      <Text style={{ fontSize: 14, lineHeight: 22, color: token().colorText }}>
        {props.title}:
      </Text>
      {typeof props.children === "string" ? (
        <Text style={{ fontSize: 14, lineHeight: 22, color: token().colorTextSecondary, flexShrink: 1 }}>
          {props.children}
        </Text>
      ) : (
        props.children
      )}
    </View>
  );
}

const PROFILE_USERS = [
  { id: 1, name: "Lily", description: "Progresser XTech" },
  { id: 2, name: "Lily", description: "Progresser XTech" },
];

const OWNER_OPTIONS = [
  { label: "Xiaoxiao Fu", value: "xiao" },
  { label: "Maomao Zhou", value: "mao" },
];

const TYPE_OPTIONS = [
  { label: "private", value: "private" },
  { label: "public", value: "public" },
];

const APPROVER_OPTIONS = [
  { label: "Jack Ma", value: "jack" },
  { label: "Tom Liu", value: "tom" },
];

type MaskDemoType = "blur" | "dimmed" | "none";

const MASK_DRAWER_LIST: Array<{
  type: MaskDemoType;
  mask: boolean | { blur: boolean };
  title: string;
}> = [
  { type: "blur", mask: true, title: "Default blur" },
  { type: "dimmed", mask: { blur: false }, title: "Dimmed mask" },
  { type: "none", mask: false, title: "No mask" },
];

export const DRAWER_DEMOS: DemoItemSpec[] = [
  {
    id: "drawer-demo-basic-right",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "基础抽屉，点击触发按钮抽屉从右滑出，点击遮罩区关闭。",
      en: "Basic drawer.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Drawer } from "nui";

const open = signal(false);

<View>
  <Button type="primary" onClick={() => open.set(true)}>
    Open
  </Button>
  <Drawer
    open={open()}
    title="Basic Drawer"
    closable={{ "aria-label": "Close Button" }}
    onClose={() => open.set(false)}
  >
    <View style={{ gap: 12 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Drawer>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      return (
        <View style={{ alignItems: "flex-start" }}>
          <Button type="primary" onClick={() => open.set(true)}>
            Open
          </Button>
          <Drawer
            open={open()}
            title="Basic Drawer"
            closable={{ "aria-label": "Close Button" }}
            onClose={() => open.set(false)}
          >
            <View style={{ gap: 12 }}>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
            </View>
          </Drawer>
        </View>
      );
    },
  },
  {
    id: "drawer-demo-placement",
    title: {
      zh: "自定义位置",
      en: "Custom Placement",
    },
    description: {
      zh: "自定义位置，点击触发按钮抽屉从相应的位置滑出，点击遮罩区关闭。",
      en: "The Drawer can appear from any edge of the screen.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Drawer, Radio, RadioGroup, Space, type DrawerPlacement } from "nui";

const open = signal(false);
const placement = signal<DrawerPlacement>("left");

<View>
  <Space wrap>
    <RadioGroup
      value={placement()}
      onChange={(value) => placement.set(value as DrawerPlacement)}
    >
      <Radio value="top">top</Radio>
      <Radio value="right">right</Radio>
      <Radio value="bottom">bottom</Radio>
      <Radio value="left">left</Radio>
    </RadioGroup>
    <Button type="primary" onClick={() => open.set(true)}>
      Open
    </Button>
  </Space>
  <Drawer
    open={open()}
    title="Basic Drawer"
    placement={placement()}
    closable={false}
    onClose={() => open.set(false)}
  >
    <View style={{ gap: 12 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Drawer>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      const placement = signal<DrawerPlacement>("left");
      return (
        <View style={{ alignItems: "flex-start" }}>
          <Space wrap>
            <RadioGroup
              value={placement()}
              onChange={(value) => placement.set(value as DrawerPlacement)}
            >
              <Radio value="top">top</Radio>
              <Radio value="right">right</Radio>
              <Radio value="bottom">bottom</Radio>
              <Radio value="left">left</Radio>
            </RadioGroup>
            <Button type="primary" onClick={() => open.set(true)}>
              Open
            </Button>
          </Space>
          <Drawer
            open={open()}
            title="Basic Drawer"
            placement={placement()}
            closable={false}
            onClose={() => open.set(false)}
          >
            <View style={{ gap: 12 }}>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
            </View>
          </Drawer>
        </View>
      );
    },
  },
  {
    id: "drawer-demo-resizable",
    title: {
      zh: "可调整大小",
      en: "Resizable",
    },
    description: {
      zh: "可调整大小的抽屉，允许通过拖拽边缘来调整抽屉的宽度或高度。",
      en: "Resizable drawer that allows users to adjust the drawer's width or height by dragging the edge.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Drawer, RadioGroup, Space, type DrawerPlacement } from "nui";

const open = signal(false);
const placement = signal<DrawerPlacement>("right");
const size = signal(256);

<View style={{ gap: 12 }}>
  <Space wrap>
    <RadioGroup
      value={placement()}
      options={["top", "right", "bottom", "left"].map((pos) => ({ label: pos, value: pos }))}
      onChange={(value) => {
        size.set(256);
        placement.set(value as DrawerPlacement);
      }}
    />
    <Button type="primary" onClick={() => open.set(true)}>
      Open Drawer
    </Button>
  </Space>
  <Text>Current size: {size()}px</Text>
  <Drawer
    open={open()}
    title="Resizable Drawer"
    placement={placement()}
    size={size()}
    resizable={{ onResize: (newSize) => size.set(newSize) }}
    onClose={() => open.set(false)}
  >
    <View style={{ gap: 12 }}>
      <Text>Drag the edge to resize the drawer</Text>
      <Text>Current size: {size()}px</Text>
    </View>
  </Drawer>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      const placement = signal<DrawerPlacement>("right");
      const size = signal(256);
      return (
        <View style={{ gap: 12, alignItems: "flex-start" }}>
          <Space wrap>
            <RadioGroup
              value={placement()}
              options={["top", "right", "bottom", "left"].map((pos) => ({ label: pos, value: pos }))}
              onChange={(value) => {
                size.set(256);
                placement.set(value as DrawerPlacement);
              }}
            />
            <Button type="primary" onClick={() => open.set(true)}>
              Open Drawer
            </Button>
          </Space>
          <Text style={{ color: token().colorText }}>Current size: {size()}px</Text>
          <Drawer
            open={open()}
            title="Resizable Drawer"
            placement={placement()}
            size={size()}
            resizable={{
              onResize: (newSize) => size.set(newSize),
            }}
            onClose={() => open.set(false)}
          >
            <View style={{ gap: 12 }}>
              <Text style={{ color: token().colorText }}>Drag the edge to resize the drawer</Text>
              <Text style={{ color: token().colorText }}>Current size: {size()}px</Text>
            </View>
          </Drawer>
        </View>
      );
    },
  },
  {
    id: "drawer-demo-loading",
    title: {
      zh: "加载中",
      en: "Loading",
    },
    description: {
      zh: "设置抽屉加载状态。",
      en: "Set the loading status of Drawer.",
    },
    code: `import { cleanup, signal, Text, View } from "nsh";
import { Button, Drawer } from "nui";

const open = signal(false);
const loading = signal(true);
let timer: ReturnType<typeof setTimeout> | null = null;
cleanup(() => {
  if (timer !== null) clearTimeout(timer);
});

const showLoading = () => {
  if (timer !== null) clearTimeout(timer);
  open.set(true);
  loading.set(true);
  timer = setTimeout(() => {
    timer = null;
    loading.set(false);
  }, 2000);
};

<View>
  <Button type="primary" onClick={showLoading}>Open Drawer</Button>
  <Drawer
    open={open()}
    closable
    destroyOnHidden
    placement="right"
    title={<Text>Loading Drawer</Text>}
    loading={loading()}
    onClose={() => open.set(false)}
  >
    <View style={{ gap: 12, alignItems: "flex-start" }}>
      <Button type="primary" onClick={showLoading}>Reload</Button>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Drawer>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      const loading = signal(true);
      let timer: ReturnType<typeof setTimeout> | null = null;
      cleanup(() => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
      });

      const showLoading = () => {
        if (timer !== null) clearTimeout(timer);
        open.set(true);
        loading.set(true);
        timer = setTimeout(() => {
          timer = null;
          loading.set(false);
        }, 2000);
      };

      return (
        <View style={{ alignItems: "flex-start" }}>
          <Button type="primary" onClick={showLoading}>
            Open Drawer
          </Button>
          <Drawer
            open={open()}
            closable
            destroyOnHidden
            placement="right"
            title={
              <Text style={{ color: token().colorTextHeading, fontSize: token().fontSizeLG, fontWeight: "600" }}>
                Loading Drawer
              </Text>
            }
            loading={loading()}
            onClose={() => open.set(false)}
          >
            <View style={{ gap: 12, alignItems: "flex-start" }}>
              <Button type="primary" style={{ marginBottom: 4 }} onClick={showLoading}>
                Reload
              </Button>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
            </View>
          </Drawer>
        </View>
      );
    },
  },
  {
    id: "drawer-demo-extra",
    title: {
      zh: "额外操作",
      en: "Extra Actions",
    },
    description: {
      zh: "在 Antdv Next 规范中，操作按钮建议放在抽屉的右上角，可以使用 `extra` 属性来实现。",
      en: "Extra actions should be placed at corner of drawer in Antdv Next, you can use `extra` prop for that.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Drawer, Radio, RadioGroup, Space, type DrawerPlacement } from "nui";

const open = signal(false);
const placement = signal<DrawerPlacement>("right");

<View>
  <Space wrap>
    <RadioGroup
      value={placement()}
      onChange={(value) => placement.set(value as DrawerPlacement)}
    >
      <Radio value="top">top</Radio>
      <Radio value="right">right</Radio>
      <Radio value="bottom">bottom</Radio>
      <Radio value="left">left</Radio>
    </RadioGroup>
    <Button type="primary" onClick={() => open.set(true)}>
      Open
    </Button>
  </Space>
  <Drawer
    open={open()}
    size={500}
    title="Drawer with extra actions"
    placement={placement()}
    extra={
      <Space>
        <Button onClick={() => open.set(false)}>Cancel</Button>
        <Button type="primary" onClick={() => open.set(false)}>OK</Button>
      </Space>
    }
    onClose={() => open.set(false)}
  >
    <View style={{ gap: 12 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Drawer>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      const placement = signal<DrawerPlacement>("right");
      const onClose = () => open.set(false);
      return (
        <View style={{ alignItems: "flex-start" }}>
          <Space wrap>
            <RadioGroup
              value={placement()}
              onChange={(value) => placement.set(value as DrawerPlacement)}
            >
              <Radio value="top">top</Radio>
              <Radio value="right">right</Radio>
              <Radio value="bottom">bottom</Radio>
              <Radio value="left">left</Radio>
            </RadioGroup>
            <Button type="primary" onClick={() => open.set(true)}>
              Open
            </Button>
          </Space>
          <Drawer
            open={open()}
            size={500}
            title="Drawer with extra actions"
            placement={placement()}
            extra={
              <Space>
                <Button onClick={onClose}>Cancel</Button>
                <Button type="primary" onClick={onClose}>
                  OK
                </Button>
              </Space>
            }
            onClose={onClose}
          >
            <View style={{ gap: 12 }}>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
            </View>
          </Drawer>
        </View>
      );
    },
  },
  {
    id: "drawer-demo-render-in-current",
    title: {
      zh: "渲染在当前容器",
      en: "Render in current dom",
    },
    description: {
      zh: "渲染在当前 dom 里。自定义容器，查看 `getContainer`。 > 注意：在 v5 中 `style` 与 `className` 迁移至 Drawer 面板上与 Modal 保持一致，原 `style` 与 `className` 替换为 `rootStyle` 与 `rootClass`。 > 当 `getContainer` 返回 DOM 节点时，需要手动设置 `rootStyle` 为 `{ position: 'absolute' }`。",
      en: "Render in current dom. custom container, check `getContainer`. > Note: `style` and `className` props are moved to Drawer panel in v5 which is aligned with Modal component. Original `style` and `className` props are replaced by `rootStyle` and `rootClass`. > When `getContainer` returns a DOM node, you need to manually set `rootStyle` to `{ position: 'absolute' }`.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Drawer, useToken } from "nui";

const { token } = useToken();
const open = signal(false);

<View
  style={{
    position: "relative",
    height: 200,
    padding: 48,
    overflow: "hidden",
    backgroundColor: token().colorFillAlter,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: token().colorBorderSecondary,
    borderRadius: token().borderRadiusLG,
  }}
>
  <Text>Render in this</Text>
  <View style={{ marginTop: 16, alignItems: "flex-start" }}>
    <Button type="primary" onClick={() => open.set(true)}>
      Open
    </Button>
  </View>
  {/* NSH adaptation: Drawer always portals via Overlay; use Drawer.PurePanel inside container */}
  <If when={open()}>
    <View
      onPress={() => open.set(false)}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: token().colorBgMask,
      }}
    />
    <View
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        right: 0,
        width: 240,
      }}
    >
      <Drawer.PurePanel
        title="Basic Drawer"
        closable={false}
        onClose={() => open.set(false)}
      >
        <Text>Some contents...</Text>
      </Drawer.PurePanel>
    </View>
  </If>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      const slide = createAnimatedValue(1);
      const maskOp = createAnimatedValue(0);

      const show = () => {
        open.set(true);
        if (token().motion === false) {
          slide.set(0);
          maskOp.set(1);
          return;
        }
        Animated.parallel([
          Animated.timing(slide, { toValue: 0, duration: 240 }),
          Animated.timing(maskOp, { toValue: 1, duration: 240 }),
        ]).start();
      };

      const hide = () => {
        if (token().motion === false) {
          slide.set(1);
          maskOp.set(0);
          open.set(false);
          return;
        }
        Animated.parallel([
          Animated.timing(slide, { toValue: 1, duration: 220 }),
          Animated.timing(maskOp, { toValue: 0, duration: 220 }),
        ]).start(({ finished }) => {
          if (finished) open.set(false);
        });
      };

      return (
        <View
          style={{
            position: "relative",
            height: 200,
            padding: 48,
            overflow: "hidden",
            backgroundColor: token().colorFillAlter,
            borderWidth: 1,
            borderStyle: "solid",
            borderColor: token().colorBorderSecondary,
            borderRadius: token().borderRadiusLG,
          }}
        >
          <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
            Render in this
          </Text>
          <View style={{ marginTop: 16, alignItems: "flex-start" }}>
            <Button type="primary" onClick={show}>
              Open
            </Button>
          </View>
          <If when={open()}>
            <View
              onPress={hide}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: token().colorBgMask,
                opacity: maskOp,
              }}
            />
            <View
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                right: 0,
                width: 240,
                maxWidth: "85%",
                boxShadow: token().boxShadowDrawerRight,
                transform: [
                  {
                    translateX: slide.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 260],
                    }),
                  },
                ],
              }}
            >
              <Drawer.PurePanel
                title="Basic Drawer"
                closable={false}
                onClose={hide}
              >
                <Text style={{ color: token().colorText }}>Some contents...</Text>
              </Drawer.PurePanel>
            </View>
          </If>
        </View>
      );
    },
  },
  {
    id: "drawer-demo-form-in-drawer",
    title: {
      zh: "抽屉内表单",
      en: "Submit form in drawer",
    },
    description: {
      zh: "在抽屉中使用表单。",
      en: "Use a form in Drawer with a submit button.",
    },
    code: `import { signal, View } from "nsh";
import {
  Button,
  Col,
  DateRangePicker,
  Drawer,
  Form,
  FormItem,
  Icon,
  Input,
  Row,
  Select,
  Space,
  SpaceAddon,
  SpaceCompact,
  TextArea,
  useForm,
} from "nui";

const open = signal(false);
const [form] = useForm();

<View>
  <Button type="primary" icon={<Icon name="plus" />} onClick={() => open.set(true)}>
    New account
  </Button>
  <Drawer
    open={open()}
    title="Create a new account"
    size={720}
    styles={{ body: { paddingBottom: 80 } }}
    extra={
      <Space>
        <Button onClick={() => open.set(false)}>Cancel</Button>
        <Button type="primary" onClick={() => open.set(false)}>Submit</Button>
      </Space>
    }
    onClose={() => open.set(false)}
  >
    <Form form={form} layout="vertical" requiredMark={false}>
      <Row gutter={16}>
        <Col span={12}>
          <FormItem name="name" label="Name" rules={[{ required: true, message: "Please enter user name" }]}>
            {(ctx) => (
              <Input
                value={(ctx.value as string) ?? ""}
                placeholder="Please enter user name"
                onChange={(e) => ctx.onChange(e.value)}
              />
            )}
          </FormItem>
        </Col>
        <Col span={12}>
          <FormItem name="url" label="Url" rules={[{ required: true, message: "Please enter url" }]}>
            {(ctx) => (
              <SpaceCompact block>
                <SpaceAddon>http://</SpaceAddon>
                <Input
                  value={(ctx.value as string) ?? ""}
                  placeholder="Please enter url"
                  style={{ flex: 1 }}
                  onChange={(e) => ctx.onChange(e.value)}
                />
                <SpaceAddon>.com</SpaceAddon>
              </SpaceCompact>
            )}
          </FormItem>
        </Col>
      </Row>
      {/* Owner, Type, Approver, DateTime, Description fields */}
    </Form>
  </Drawer>
</View>`,
    render: () => {
      const open = signal(false);
      const [form] = useForm<{
        name: string;
        url: string;
        owner?: string;
        type?: string;
        approver?: string;
        dateTime?: [Date, Date] | null;
        description: string;
      }>();

      return (
        <View style={{ alignItems: "flex-start" }}>
          <Button
            type="primary"
            icon={<Icon name="plus" size={14} />}
            onClick={() => open.set(true)}
          >
            New account
          </Button>
          <Drawer
            open={open()}
            title="Create a new account"
            size={720}
            styles={{ body: { paddingBottom: 80 } }}
            extra={
              <Space>
                <Button onClick={() => open.set(false)}>Cancel</Button>
                <Button type="primary" onClick={() => open.set(false)}>
                  Submit
                </Button>
              </Space>
            }
            onClose={() => open.set(false)}
          >
            <Form form={form} layout="vertical" requiredMark={false}>
              <Row gutter={16}>
                <Col span={12}>
                  <FormItem
                    name="name"
                    label="Name"
                    rules={[{ required: true, message: "Please enter user name" }]}
                  >
                    {(ctx) => (
                      <Input
                        value={(ctx.value as string) ?? ""}
                        placeholder="Please enter user name"
                        onChange={(e) => ctx.onChange(e.value)}
                        onBlur={ctx.onBlur}
                      />
                    )}
                  </FormItem>
                </Col>
                <Col span={12}>
                  <FormItem
                    name="url"
                    label="Url"
                    rules={[{ required: true, message: "Please enter url" }]}
                  >
                    {(ctx) => (
                      <SpaceCompact block>
                        <SpaceAddon>http://</SpaceAddon>
                        <Input
                          value={(ctx.value as string) ?? ""}
                          placeholder="Please enter url"
                          style={{ flex: 1 }}
                          onChange={(e) => ctx.onChange(e.value)}
                          onBlur={ctx.onBlur}
                        />
                        <SpaceAddon>.com</SpaceAddon>
                      </SpaceCompact>
                    )}
                  </FormItem>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <FormItem
                    name="owner"
                    label="Owner"
                    rules={[{ required: true, message: "Please select an owner" }]}
                  >
                    {(ctx) => (
                      <Select
                        value={ctx.value as string | undefined}
                        placeholder="Please select an owner"
                        options={OWNER_OPTIONS}
                        onChange={(v) => ctx.onChange(v)}
                        onBlur={ctx.onBlur}
                      />
                    )}
                  </FormItem>
                </Col>
                <Col span={12}>
                  <FormItem
                    name="type"
                    label="Type"
                    rules={[{ required: true, message: "Please choose the type" }]}
                  >
                    {(ctx) => (
                      <Select
                        value={ctx.value as string | undefined}
                        placeholder="Please choose the type"
                        options={TYPE_OPTIONS}
                        onChange={(v) => ctx.onChange(v)}
                        onBlur={ctx.onBlur}
                      />
                    )}
                  </FormItem>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <FormItem
                    name="approver"
                    label="Approver"
                    rules={[{ required: true, message: "Please choose the approver" }]}
                  >
                    {(ctx) => (
                      <Select
                        value={ctx.value as string | undefined}
                        placeholder="Please choose the approver"
                        options={APPROVER_OPTIONS}
                        onChange={(v) => ctx.onChange(v)}
                        onBlur={ctx.onBlur}
                      />
                    )}
                  </FormItem>
                </Col>
                <Col span={12}>
                  <FormItem
                    name="dateTime"
                    label="DateTime"
                    rules={[{ required: true, message: "Please choose the dateTime" }]}
                  >
                    {(ctx) => (
                      <DateRangePicker
                        value={ctx.value as [Date, Date] | null | undefined}
                        style={{ width: "100%" }}
                        onChange={(dates) => ctx.onChange(dates)}
                      />
                    )}
                  </FormItem>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={24}>
                  <FormItem
                    name="description"
                    label="Description"
                    rules={[{ required: true, message: "please enter url description" }]}
                  >
                    {(ctx) => (
                      <TextArea
                        value={(ctx.value as string) ?? ""}
                        rows={4}
                        placeholder="please enter url description"
                        onChange={(e) => ctx.onChange(e.value)}
                        onBlur={ctx.onBlur}
                      />
                    )}
                  </FormItem>
                </Col>
              </Row>
            </Form>
          </Drawer>
        </View>
      );
    },
  },
  {
    id: "drawer-demo-user-profile",
    title: {
      zh: "抽屉预览",
      en: "Preview drawer",
    },
    description: {
      zh: "需要快速预览对象概要时使用，点击遮罩区关闭。",
      en: "Use Drawer to quickly preview details of an object, such as those in a list.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Avatar, Button, Col, Divider, Drawer, Row, TypographyLink } from "nui";

const open = signal(false);

<View>
  {/* List of user profiles */}
  <Drawer open={open()} size={640} placement="right" closable={false} onClose={() => open.set(false)}>
    <Text>User Profile</Text>
    {/* Personal, Company, Contacts rows */}
  </Drawer>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      return (
        <View>
          <View
            style={{
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: token().colorBorderSecondary,
              borderRadius: 6,
            }}
          >
            <Each of={PROFILE_USERS} key={(item) => String(item.id)}>
              {(item, index) => (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingVertical: 12,
                    paddingHorizontal: 16,
                    borderTopWidth: index() > 0 ? 1 : 0,
                    borderTopColor: token().colorBorderSecondary,
                    borderStyle: "solid",
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <Avatar src="https://gw.alipayobjects.com/zos/rmsportal/BiazfanxmamNRoxxVxka.png" />
                    <View>
                      <TypographyLink href="https://ant.design/index-cn">
                        {item().name}
                      </TypographyLink>
                      <Text style={{ color: token().colorTextDescription, fontSize: 12 }}>
                        {item().description}
                      </Text>
                    </View>
                  </View>
                  <Button type="link" onClick={() => open.set(true)}>
                    View Profile
                  </Button>
                </View>
              )}
            </Each>
          </View>

          <Drawer
            open={open()}
            size={640}
            placement="right"
            closable={false}
            onClose={() => open.set(false)}
          >
            <View>
              <Text
                style={{
                  marginBottom: 24,
                  color: token().colorTextHeading,
                  fontSize: 16,
                  lineHeight: 24,
                  fontWeight: "600",
                }}
              >
                User Profile
              </Text>
              <Text
                style={{
                  marginBottom: 16,
                  color: token().colorTextHeading,
                  fontSize: 16,
                  lineHeight: 24,
                }}
              >
                Personal
              </Text>
              <Row>
                <Col span={12}>
                  <DescriptionItem title="Full Name">Lily</DescriptionItem>
                </Col>
                <Col span={12}>
                  <DescriptionItem title="Account">AntDesign@example.com</DescriptionItem>
                </Col>
              </Row>
              <Row>
                <Col span={12}>
                  <DescriptionItem title="City">HangZhou</DescriptionItem>
                </Col>
                <Col span={12}>
                  <DescriptionItem title="Country">China</DescriptionItem>
                </Col>
              </Row>
              <Row>
                <Col span={12}>
                  <DescriptionItem title="Birthday">February 2, 1900</DescriptionItem>
                </Col>
                <Col span={12}>
                  <DescriptionItem title="Website">-</DescriptionItem>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <DescriptionItem title="Message">
                    Make things as simple as possible but no simpler.
                  </DescriptionItem>
                </Col>
              </Row>

              <Divider />

              <Text
                style={{
                  marginBottom: 16,
                  color: token().colorTextHeading,
                  fontSize: 16,
                  lineHeight: 24,
                }}
              >
                Company
              </Text>
              <Row>
                <Col span={12}>
                  <DescriptionItem title="Position">Programmer</DescriptionItem>
                </Col>
                <Col span={12}>
                  <DescriptionItem title="Responsibilities">Coding</DescriptionItem>
                </Col>
              </Row>
              <Row>
                <Col span={12}>
                  <DescriptionItem title="Department">XTech</DescriptionItem>
                </Col>
                <Col span={12}>
                  <DescriptionItem title="Supervisor">
                    <TypographyLink href="https://ant.design">Lin</TypographyLink>
                  </DescriptionItem>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <DescriptionItem title="Skills">
                    C / C ++, data structures, software engineering, operating systems, computer networks,
                    databases, compiler theory, computer architecture, Microcomputer Principle and Interface
                    Technology, Computer English, Java, ASP, etc.
                  </DescriptionItem>
                </Col>
              </Row>

              <Divider />

              <Text
                style={{
                  marginBottom: 16,
                  color: token().colorTextHeading,
                  fontSize: 16,
                  lineHeight: 24,
                }}
              >
                Contacts
              </Text>
              <Row>
                <Col span={12}>
                  <DescriptionItem title="Email">AntDesign@example.com</DescriptionItem>
                </Col>
                <Col span={12}>
                  <DescriptionItem title="Phone Number">+86 181 0000 0000</DescriptionItem>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <DescriptionItem title="Github">
                    <TypographyLink href="http://github.com/ant-design/ant-design/" target="_blank">
                      github.com/ant-design/ant-design/
                    </TypographyLink>
                  </DescriptionItem>
                </Col>
              </Row>
            </View>
          </Drawer>
        </View>
      );
    },
  },
  {
    id: "drawer-demo-multi-level-drawer",
    title: {
      zh: "多层抽屉",
      en: "Multi-level drawer",
    },
    description: {
      zh: "在抽屉内打开新的抽屉，用以解决多分支任务的复杂状况。",
      en: "Open a new drawer on top of an existing drawer to handle multi branch tasks.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Drawer } from "nui";

const open = signal(false);
const childrenDrawer = signal(false);

<View>
  <Button type="primary" onClick={() => open.set(true)}>
    Open drawer
  </Button>
  <Drawer
    open={open()}
    title="Multi-level drawer"
    size={520}
    closable={false}
    onClose={() => open.set(false)}
  >
    <Button type="primary" onClick={() => childrenDrawer.set(true)}>
      Two-level drawer
    </Button>
    <Drawer
      open={childrenDrawer()}
      title="Two-level Drawer"
      size={320}
      closable={false}
      onClose={() => childrenDrawer.set(false)}
    >
      <Text>This is two-level drawer</Text>
    </Drawer>
  </Drawer>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      const childrenDrawer = signal(false);
      return (
        <View style={{ alignItems: "flex-start" }}>
          <Button type="primary" onClick={() => open.set(true)}>
            Open drawer
          </Button>
          <Drawer
            open={open()}
            title="Multi-level drawer"
            size={520}
            closable={false}
            onClose={() => open.set(false)}
          >
            <View style={{ alignItems: "flex-start" }}>
              <Button type="primary" onClick={() => childrenDrawer.set(true)}>
                Two-level drawer
              </Button>
              <Drawer
                open={childrenDrawer()}
                title="Two-level Drawer"
                size={320}
                closable={false}
                onClose={() => childrenDrawer.set(false)}
              >
                <Text style={{ color: token().colorText }}>This is two-level drawer</Text>
              </Drawer>
            </View>
          </Drawer>
        </View>
      );
    },
  },
  {
    id: "drawer-demo-size",
    title: {
      zh: "预设尺寸",
      en: "Preset size",
    },
    description: {
      zh: "抽屉的默认宽度为 `378px`，另外还提供一个大号抽屉 `736px`，可以用 `size` 属性来设置。",
      en: "The default width (or height) of Drawer is `378px`, and there is a preset large size `736px`.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Drawer, Space, type DrawerSizeType } from "nui";

const open = signal(false);
const size = signal<DrawerSizeType>("default");

<View>
  <Space wrap>
    <Button
      type="primary"
      onClick={() => {
        size.set("default");
        open.set(true);
      }}
    >
      Open Default Size (378px)
    </Button>
    <Button
      type="primary"
      onClick={() => {
        size.set("large");
        open.set(true);
      }}
    >
      Open Large Size (736px)
    </Button>
  </Space>
  <Drawer
    open={open()}
    title={\`\${size()} Drawer\`}
    placement="right"
    size={size()}
    extra={
      <Space>
        <Button onClick={() => open.set(false)}>Cancel</Button>
        <Button type="primary" onClick={() => open.set(false)}>OK</Button>
      </Space>
    }
    onClose={() => open.set(false)}
  >
    <View style={{ gap: 12 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Drawer>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      const size = signal<DrawerSizeType>("default");
      const onClose = () => open.set(false);
      return (
        <View style={{ alignItems: "flex-start" }}>
          <Space wrap>
            <Button
              type="primary"
              onClick={() => {
                size.set("default");
                open.set(true);
              }}
            >
              Open Default Size (378px)
            </Button>
            <Button
              type="primary"
              onClick={() => {
                size.set("large");
                open.set(true);
              }}
            >
              Open Large Size (736px)
            </Button>
          </Space>
          <Drawer
            open={open()}
            title={`${size()} Drawer`}
            placement="right"
            size={size()}
            extra={
              <Space>
                <Button onClick={onClose}>Cancel</Button>
                <Button type="primary" onClick={onClose}>
                  OK
                </Button>
              </Space>
            }
            onClose={onClose}
          >
            <View style={{ gap: 12 }}>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
            </View>
          </Drawer>
        </View>
      );
    },
  },
  {
    id: "drawer-demo-mask",
    title: {
      zh: "遮罩",
      en: "mask",
    },
    description: {
      zh: "遮罩效果，默认 `blur`。",
      en: "mask effect, default `blur`.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Drawer, Space } from "nui";

const open = signal<false | "blur" | "dimmed" | "none">(false);

<Space wrap>
  <Button onClick={() => open.set("blur")}>Default blur</Button>
  <Button onClick={() => open.set("dimmed")}>Dimmed mask</Button>
  <Button onClick={() => open.set("none")}>No mask</Button>
  <Drawer open={open() === "blur"} title="Drawer blur" placement="right" mask={true} onClose={() => open.set(false)}>
    <View style={{ gap: 12 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Drawer>
  <Drawer open={open() === "dimmed"} title="Drawer blur" placement="right" mask={{ blur: false }} onClose={() => open.set(false)}>
    <View style={{ gap: 12 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Drawer>
  <Drawer open={open() === "none"} title="Drawer blur" placement="right" mask={false} onClose={() => open.set(false)}>
    <View style={{ gap: 12 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Drawer>
</Space>`,
    render: () => {
      const { token } = useToken();
      const open = signal<false | MaskDemoType>(false);
      const onClose = () => open.set(false);
      return (
        <Space wrap>
          <Each of={MASK_DRAWER_LIST} key={(item) => item.type}>
            {(item) => (
              <View>
                <Button onClick={() => open.set(item().type)}>
                  {item().title}
                </Button>
                <Drawer
                  open={open() === item().type}
                  title="Drawer blur"
                  placement="right"
                  mask={item().mask}
                  onClose={onClose}
                >
                  <View style={{ gap: 12 }}>
                    <Text style={{ color: token().colorText }}>Some contents...</Text>
                    <Text style={{ color: token().colorText }}>Some contents...</Text>
                    <Text style={{ color: token().colorText }}>Some contents...</Text>
                  </View>
                </Drawer>
              </View>
            )}
          </Each>
        </Space>
      );
    },
  },
  {
    id: "drawer-demo-closable-placement",
    title: {
      zh: "关闭按钮位置",
      en: "Closable placement",
    },
    description: {
      zh: "自定义抽屉的关闭按钮位置，放到右侧，默认为左侧。",
      en: "Drawer with closable placement, customize the close placement to the `end`, defaults to `start`.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Drawer } from "nui";

const open = signal(false);

<View>
  <Button type="primary" onClick={() => open.set(true)}>
    Open
  </Button>
  <Drawer
    open={open()}
    title="Drawer Closable Placement"
    closable={{ placement: "end" }}
    onClose={() => open.set(false)}
  >
    <View style={{ gap: 12 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Take a look at the top-right corner...</Text>
    </View>
  </Drawer>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      return (
        <View style={{ alignItems: "flex-start" }}>
          <Button type="primary" onClick={() => open.set(true)}>
            Open
          </Button>
          <Drawer
            open={open()}
            title="Drawer Closable Placement"
            closable={{ placement: "end" }}
            onClose={() => open.set(false)}
          >
            <View style={{ gap: 12 }}>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>
                Take a look at the top-right corner...
              </Text>
            </View>
          </Drawer>
        </View>
      );
    },
  },
  {
    id: "drawer-demo-style-class",
    title: {
      zh: "自定义语义结构样式",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象或者函数可以自定义 Drawer 组件的 [语义化结构](#semantic-dom) 样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Drawer by passing objects or functions through `classes` and `styles`.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Drawer, Flex, useToken, type DrawerProps } from "nui";

const { token } = useToken();
const open = signal(false);
const openFn = signal(false);

const classes: DrawerProps["classes"] = {
  header: "demo-drawer-header",
  body: "demo-drawer-body",
};

const stylesObject: DrawerProps["styles"] = {
  header: { borderBottomWidth: 1, borderStyle: "dashed", borderColor: token().colorBorder },
  body: { backgroundColor: "#f5f5f5", borderTopWidth: 1, borderStyle: "dashed", borderColor: token().colorBorder },
  footer: { backgroundColor: "#fafafa" },
};

const stylesFn: DrawerProps["styles"] = (info) => {
  if (info?.props?.placement === "right") {
    return {
      header: { borderBottomWidth: 1, borderStyle: "dashed", borderColor: token().colorBorder },
      mask: { backgroundColor: "rgba(0, 0, 0, 0.2)" },
      wrapper: { boxShadow: "0 8px 24px rgba(0, 0, 0, 0.15)" },
    };
  }
  return {};
};

<Flex gap="medium">
  <Button onClick={() => open.set(true)}>Object Style</Button>
  <Button type="primary" onClick={() => openFn.set(true)}>Function Style</Button>
  <Drawer open={open()} title="Custom Style Drawer" classes={classes} styles={stylesObject} onClose={() => open.set(false)}>
    <View style={{ gap: 12 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Drawer>
  <Drawer open={openFn()} title="Custom Function Drawer" classes={classes} styles={stylesFn} onClose={() => openFn.set(false)}>
    <View style={{ gap: 12 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Drawer>
</Flex>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      const openFn = signal(false);

      const classes: DrawerProps["classes"] = {
        header: "demo-drawer-header",
        body: "demo-drawer-body",
      };

      const stylesObject: DrawerProps["styles"] = {
        header: {
          borderBottomWidth: 1,
          borderStyle: "dashed",
          borderColor: token().colorBorder,
        },
        body: {
          backgroundColor: "#f5f5f5",
          borderTopWidth: 1,
          borderStyle: "dashed",
          borderColor: token().colorBorder,
        },
        footer: {
          backgroundColor: "#fafafa",
        },
      };

      const stylesFn: DrawerProps["styles"] = (info) => {
        if (info?.props?.placement === "right") {
          return {
            header: {
              borderBottomWidth: 1,
              borderStyle: "dashed",
              borderColor: token().colorBorder,
            },
            body: {
              borderTopWidth: 1,
              borderStyle: "dashed",
              borderColor: token().colorBorder,
            },
            mask: {
              backgroundColor: "rgba(0, 0, 0, 0.2)",
            },
            wrapper: {
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.15)",
            },
          };
        }
        return {};
      };

      return (
        <Flex gap="medium" wrap>
          <Button onClick={() => open.set(true)}>Object Style</Button>
          <Button type="primary" onClick={() => openFn.set(true)}>
            Function Style
          </Button>
          <Drawer
            open={open()}
            title="Custom Style Drawer"
            classes={classes}
            styles={stylesObject}
            onClose={() => open.set(false)}
          >
            <View style={{ gap: 12 }}>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
            </View>
          </Drawer>
          <Drawer
            open={openFn()}
            title="Custom Function Drawer"
            classes={classes}
            styles={stylesFn}
            onClose={() => openFn.set(false)}
          >
            <View style={{ gap: 12 }}>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
            </View>
          </Drawer>
        </Flex>
      );
    },
  },
];
