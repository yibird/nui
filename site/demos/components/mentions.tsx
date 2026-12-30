import {
  Avatar,
  Button,
  Divider,
  encodeSvgUri,
  Flex,
  Form,
  FormItem,
  Icon,
  Mentions,
  Space,
  useForm,
  useToken,
  type MentionsOptionProps,
  type MentionsProps,
  type RuleObject,
} from "nui";
import { cleanup, signal, Text, View, type ViewStyle } from "nsh";
import type { DemoItemSpec } from "../../types";

const CLOSE_SQUARE_FILLED_SVG = `<svg viewBox="64 64 896 896" width="1em" height="1em" fill="currentColor"><path d="M880 112H144c-17.7 0-32 14.3-32 32v736c0 17.7 14.3 32 32 32h736c17.7 0 32-14.3 32-32V144c0-17.7-14.3-32-32-32zM676.1 651.8a8 8 0 01-6.5 12.7H611c-4.7 0-9.2-2.1-12.3-5.7L512 553.6l-86.8 105.2a16 16 0 01-12.3 5.7h-58.5c-6.8 0-10.5-7.9-6.5-12.7L467.8 512 347.9 372.2a8 8 0 016.5-12.7h58.5c4.7 0 9.2 2.1 12.3 5.7L512 470.4l86.8-105.2a16 16 0 0112.3-5.7h58.5c6.8 0 10.5 7.9 6.5 12.7L556.2 512l119.9 139.8z"/></svg>`;

const BASE_OPTIONS: MentionsOptionProps[] = [
  { value: "afc163", label: "afc163" },
  { value: "zombieJ", label: "zombieJ" },
  { value: "yesmeck", label: "yesmeck" },
];

const READONLY_OPTIONS: MentionsOptionProps[] = ["afc163", "zombiej", "yesmeck"].map((value) => ({
  value,
  key: value,
  label: value,
}));

const STYLE_CLASS_OPTIONS: MentionsOptionProps[] = [
  { value: "afc163", label: "afc163" },
  { value: "zombieJ", label: "zombieJ" },
  { value: "meet-student", label: "meet-student" },
  { value: "thinkasany", label: "thinkasany" },
];

const makeAvatarUri = (bg: string, hair: string) =>
  encodeSvgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">` +
      `<rect width="64" height="64" rx="32" fill="${bg}"/>` +
      `<circle cx="32" cy="26" r="12" fill="#ffe4cc"/>` +
      `<path d="M20 26c0-8 5-13 12-13s12 5 12 13c-3-4-7-6-12-6s-9 2-12 6z" fill="${hair}"/>` +
      `<circle cx="28" cy="27" r="1.6" fill="#262626"/>` +
      `<circle cx="36" cy="27" r="1.6" fill="#262626"/>` +
      `<path d="M28 32c2.2 2 5.8 2 8 0" fill="none" stroke="#8c5a3c" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M14 58c2-11 9-16 18-16s16 5 18 16" fill="#ffffff" fill-opacity="0.88"/>` +
      `</svg>`,
  );

interface MockUser {
  login: string;
  avatar: string;
}

const MOCK_ASYNC_USERS: MockUser[] = [
  { login: "afc163", avatar: makeAvatarUri("#e6f4ff", "#1677ff") },
  { login: "zombieJ", avatar: makeAvatarUri("#f9f0ff", "#722ed1") },
  { login: "yesmeck", avatar: makeAvatarUri("#f6ffed", "#389e0d") },
  { login: "ant-design", avatar: makeAvatarUri("#e6fffb", "#08979c") },
  { login: "chenshuai2144", avatar: makeAvatarUri("#fff7e6", "#d46b08") },
  { login: "meet-student", avatar: makeAvatarUri("#fff0f6", "#c41d7f") },
  { login: "thinkasany", avatar: makeAvatarUri("#f0f5ff", "#2f54eb") },
  { login: "li-jia-nan", avatar: makeAvatarUri("#fcffe6", "#7cb305") },
];

export const MENTIONS_DEMOS: DemoItemSpec[] = [
  {
    id: "mentions-demo-basic",
    title: {
      zh: "基本使用",
      en: "Basic",
    },
    description: {
      zh: "基本使用。",
      en: "Basic usage.",
    },
    code: `import { signal } from "nsh";
import { Mentions } from "nui";

const value = signal("@afc163");

<Mentions
  value={value()}
  style={{ width: "100%" }}
  options={[
    { value: "afc163", label: "afc163" },
    { value: "zombieJ", label: "zombieJ" },
    { value: "yesmeck", label: "yesmeck" },
  ]}
  onChange={(val) => {
    value.set(val);
    console.log("Change:", val);
  }}
  onSelect={(option) => console.log("select", option)}
/>`,
    render: () => {
      const value = signal("@afc163");
      return (
        <Mentions
          value={value()}
          style={{ width: "100%" }}
          options={BASE_OPTIONS}
          onChange={(val) => {
            value.set(val);
            console.log("Change:", val);
          }}
          onSelect={(option) => console.log("select", option)}
        />
      );
    },
  },
  {
    id: "mentions-demo-size",
    title: {
      zh: "尺寸",
      en: "Size",
    },
    description: {
      zh: "通过 `size` 属性配置大小。",
      en: "Configure size via `size` property.",
    },
    code: `import { Flex, Mentions } from "nui";

<Flex vertical gap="middle" style={{ width: "100%" }}>
  <Mentions size="large" placeholder="large size" />
  <Mentions placeholder="default size" />
  <Mentions size="small" placeholder="small size" />
</Flex>`,
    render: () => (
      <Flex vertical gap="middle" style={{ width: "100%" }}>
        <Mentions size="large" placeholder="large size" />
        <Mentions placeholder="default size" />
        <Mentions size="small" placeholder="small size" />
      </Flex>
    ),
  },
  {
    id: "mentions-demo-variant",
    title: {
      zh: "形态变体",
      en: "Variants",
    },
    description: {
      zh: "Mentions 形态变体，可选 `outlined` `filled` `borderless` `underlined` 四种形态。",
      en: "Variants of Mentions, there are four variants: `outlined` `filled` `borderless` and `underlined`.",
    },
    code: `import { Flex, Mentions } from "nui";

<Flex vertical gap="middle" style={{ width: "100%" }}>
  <Mentions placeholder="Outlined" />
  <Mentions placeholder="Filled" variant="filled" />
  <Mentions placeholder="Borderless" variant="borderless" />
  <Mentions placeholder="Underlined" variant="underlined" />
</Flex>`,
    render: () => (
      <Flex vertical gap="middle" style={{ width: "100%" }}>
        <Mentions placeholder="Outlined" />
        <Mentions placeholder="Filled" variant="filled" />
        <Mentions placeholder="Borderless" variant="borderless" />
        <Mentions placeholder="Underlined" variant="underlined" />
      </Flex>
    ),
  },
  {
    id: "mentions-demo-async",
    title: {
      zh: "异步加载",
      en: "Asynchronous loading",
    },
    description: {
      zh: "匹配内容列表为异步返回时。",
      en: "async.",
    },
    code: `import { cleanup, signal, Text, View } from "nsh";
import { Avatar, Mentions, type MentionsOptionProps } from "nui";

const loading = signal(false);
const users = signal<MockUser[]>([]);
let fetchId = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
cleanup(() => { if (timer) clearTimeout(timer); });

const handleSearch = (search: string) => {
  if (timer) clearTimeout(timer);
  if (!search) {
    loading.set(false);
    users.set([]);
    return;
  }
  fetchId += 1;
  const currentId = fetchId;
  loading.set(true);
  users.set([]);
  timer = setTimeout(() => {
    if (currentId !== fetchId) return;
    const q = search.toLowerCase();
    users.set(MOCK_USERS.filter((u) => u.login.toLowerCase().includes(q)).slice(0, 10));
    loading.set(false);
  }, 500);
};

<Mentions
  style={{ width: "100%" }}
  loading={loading()}
  filterOption={false}
  placeholder="Type @ followed by a username"
  options={users().map((u) => ({ key: u.login, value: u.login, label: u.avatar }))}
  onSearch={handleSearch}
  labelRender={({ option }) => (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Avatar size={20} src={String(option.label ?? "")} />
      <Text>{option.value}</Text>
    </View>
  )}
/>`,
    render: () => {
      const { token } = useToken();
      const loading = signal(false);
      const users = signal<MockUser[]>([]);
      let fetchId = 0;
      let timer: ReturnType<typeof setTimeout> | undefined;
      cleanup(() => {
        if (timer) clearTimeout(timer);
      });

      const handleSearch = (search: string) => {
        if (timer) clearTimeout(timer);
        if (!search) {
          loading.set(false);
          users.set([]);
          return;
        }
        fetchId += 1;
        const currentId = fetchId;
        loading.set(true);
        users.set([]);
        timer = setTimeout(() => {
          if (currentId !== fetchId) return;
          const q = search.toLowerCase();
          users.set(
            MOCK_ASYNC_USERS.filter((u) => u.login.toLowerCase().includes(q)).slice(0, 10),
          );
          loading.set(false);
        }, 500);
      };

      const options = (): MentionsOptionProps[] =>
        users().map(({ login, avatar }) => ({
          key: login,
          value: login,
          label: avatar,
        }));

      return (
        <Mentions
          style={{ width: "100%" }}
          loading={loading()}
          filterOption={false}
          placeholder="Type @ followed by a username (e.g. @a)"
          options={options()}
          onSearch={handleSearch}
          labelRender={({ option }) => (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Avatar size={20} src={String(option.label ?? "")} />
              <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                {option.value}
              </Text>
            </View>
          )}
        />
      );
    },
  },
  {
    id: "mentions-demo-form",
    title: {
      zh: "配合 Form 使用",
      en: "With Form",
    },
    description: {
      zh: "受控模式，例如配合 Form 使用。",
      en: "Controlled mode, for example, to work with `Form`.",
    },
    code: `import { Button, Form, FormItem, Mentions, Space, useForm, type RuleObject } from "nui";

const [form] = useForm<{ coders: string; bio: string }>();

const checkMention = async (_rule: RuleObject, value: unknown) => {
  const mentions = Mentions.getMentions(String(value ?? ""));
  if (mentions.length < 2) {
    throw new Error("More than one must be selected!");
  }
};

<Form
  form={form}
  labelCol={{ span: 6 }}
  wrapperCol={{ span: 16 }}
  onFinish={(values) => console.log("Submit:", values)}
  onFinishFailed={(errorInfo) => console.log("Error:", errorInfo)}
>
  <FormItem name="coders" label="Top coders" rules={[{ validator: checkMention }]}>
    <Mentions rows={1} options={options} />
  </FormItem>
  <FormItem name="bio" label="Bio" rules={[{ required: true, message: "Please enter your bio!" }]}>
    <Mentions rows={3} placeholder="You can use @ to ref user here" options={options} />
  </FormItem>
  <FormItem wrapperCol={{ offset: 6, span: 16 }}>
    <Space wrap>
      <Button type="primary" htmlType="submit" onPress={() => form.submit()}>Submit</Button>
      <Button htmlType="button" onPress={() => form.resetFields()}>Reset</Button>
    </Space>
  </FormItem>
</Form>`,
    render: () => {
      const [form] = useForm<{ coders: string; bio: string }>();

      const checkMention = async (_rule: RuleObject, value: unknown) => {
        const mentions = Mentions.getMentions(String(value ?? ""));
        if (mentions.length < 2) {
          throw new Error("More than one must be selected!");
        }
      };

      return (
        <Form
          form={form}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 16 }}
          style={{ width: "100%" }}
          onFinish={(values) => console.log("Submit:", values)}
          onFinishFailed={(errorInfo) => console.log("Error:", errorInfo)}
        >
          <FormItem name="coders" label="Top coders" rules={[{ validator: checkMention }]}>
            <Mentions rows={1} options={BASE_OPTIONS} />
          </FormItem>
          <FormItem
            name="bio"
            label="Bio"
            rules={[{ required: true, message: "Please enter your bio!" }]}
          >
            <Mentions
              rows={3}
              placeholder="You can use @ to ref user here"
              options={BASE_OPTIONS}
            />
          </FormItem>
          <FormItem wrapperCol={{ offset: 6, span: 16 }}>
            <Space wrap>
              <Button type="primary" htmlType="submit" onPress={() => form.submit()}>
                Submit
              </Button>
              <Button htmlType="button" onPress={() => form.resetFields()}>
                Reset
              </Button>
            </Space>
          </FormItem>
        </Form>
      );
    },
  },
  {
    id: "mentions-demo-prefix",
    title: {
      zh: "自定义触发字符",
      en: "Customize Trigger Token",
    },
    description: {
      zh: "通过 `prefix` 属性自定义触发字符。默认为 `@`, 可以定义为数组。",
      en: "Customize Trigger Token by `prefix` props. Default to `@`, `Array<string>` also supported.",
    },
    code: `import { signal } from "nsh";
import { Mentions } from "nui";

const MOCK_DATA = {
  "@": ["afc163", "zombiej", "yesmeck"],
  "#": ["1.0", "2.0", "3.0"],
};

const prefix = signal<keyof typeof MOCK_DATA>("@");

<Mentions
  style={{ width: "100%" }}
  placeholder="input @ to mention people, # to mention tag"
  prefix={["@", "#"]}
  options={(MOCK_DATA[prefix()] ?? []).map((value) => ({ key: value, value, label: value }))}
  onSearch={(_text, newPrefix) => {
    prefix.set((newPrefix === "#" ? "#" : "@"));
  }}
/>`,
    render: () => {
      const mockData = {
        "@": ["afc163", "zombiej", "yesmeck"],
        "#": ["1.0", "2.0", "3.0"],
      };
      const prefix = signal<keyof typeof mockData>("@");
      const options = (): MentionsOptionProps[] =>
        mockData[prefix()].map((value) => ({
          key: value,
          value,
          label: value,
        }));
      return (
        <Mentions
          style={{ width: "100%" }}
          placeholder="input @ to mention people, # to mention tag"
          prefix={["@", "#"]}
          options={options()}
          onSearch={(_text, newPrefix) => {
            prefix.set(newPrefix === "#" ? "#" : "@");
          }}
        />
      );
    },
  },
  {
    id: "mentions-demo-readonly",
    title: {
      zh: "无效或只读",
      en: "disabled or readOnly",
    },
    description: {
      zh: "通过 `disabled` 属性设置是否生效。通过 `readOnly` 属性设置是否只读。",
      en: "Configure `disabled` and `readOnly`.",
    },
    code: `import { Flex, Mentions } from "nui";

<Flex vertical gap="middle" style={{ width: "100%" }}>
  <Mentions style={{ width: "100%" }} placeholder="this is disabled Mentions" disabled options={options} />
  <Mentions style={{ width: "100%" }} placeholder="this is readOnly Mentions" readOnly options={options} />
</Flex>`,
    render: () => (
      <Flex vertical gap="middle" style={{ width: "100%" }}>
        <Mentions
          style={{ width: "100%" }}
          placeholder="this is disabled Mentions"
          disabled
          options={READONLY_OPTIONS}
        />
        <Mentions
          style={{ width: "100%" }}
          placeholder="this is readOnly Mentions"
          readOnly
          options={READONLY_OPTIONS}
        />
      </Flex>
    ),
  },
  {
    id: "mentions-demo-placement",
    title: {
      zh: "向上展开",
      en: "Placement",
    },
    description: {
      zh: "向上展开建议。",
      en: "Change the suggestions placement.",
    },
    code: `import { Mentions } from "nui";

<Mentions style={{ width: "100%" }} placement="top" options={options} />`,
    render: () => <Mentions style={{ width: "100%" }} placement="top" options={BASE_OPTIONS} />,
  },
  {
    id: "mentions-demo-popup-render",
    title: {
      zh: "自定义弹出层",
      en: "Customize Popup",
    },
    description: {
      zh: "使用 `popupRender` 对下拉菜单进行自定义渲染。",
      en: "Customize the dropdown menu rendering via `popupRender`.",
    },
    code: `import { Text, View } from "nsh";
import { Divider, Mentions, useToken } from "nui";

const { token } = useToken();

<Mentions
  style={{ width: "100%" }}
  options={options}
  popupRender={(menu) => (
    <View
      style={{
        backgroundColor: token().colorBgElevated,
        borderRadius: token().borderRadiusLG,
        boxShadow: token().boxShadowSecondary,
        overflow: "hidden",
      }}
    >
      <Text
        style={{
          paddingVertical: token().paddingXS,
          paddingHorizontal: token().paddingSM,
          fontWeight: "600",
          fontSize: token().fontSize,
          color: token().colorTextDescription,
        }}
      >
        Custom Header
      </Text>
      <Divider style={{ marginVertical: token().marginXXS }} />
      {menu}
    </View>
  )}
/>`,
    render: () => {
      const { token } = useToken();
      return (
        <Mentions
          style={{ width: "100%" }}
          options={BASE_OPTIONS}
          popupRender={(menu) => (
            <View
              style={{
                backgroundColor: token().colorBgElevated,
                borderRadius: token().borderRadiusLG,
                boxShadow: token().boxShadowSecondary,
                overflow: "hidden",
              }}
            >
              <Text
                style={{
                  paddingVertical: token().paddingXS,
                  paddingHorizontal: token().paddingSM,
                  fontWeight: "600",
                  fontSize: token().fontSize,
                  color: token().colorTextDescription,
                }}
              >
                Custom Header
              </Text>
              <Divider style={{ marginVertical: token().marginXXS }} />
              {menu}
            </View>
          )}
        />
      );
    },
  },
  {
    id: "mentions-demo-allow-clear",
    title: {
      zh: "带移除图标",
      en: "With clear icon",
    },
    description: {
      zh: "自定义清除按钮。 清除按钮的 `tabIndex` 为 `-1` 时，不参与 Tab 键导航。",
      en: "Customize clear button. A clear button with `tabIndex: -1` is excluded from Tab navigation.",
    },
    code: `import { signal } from "nsh";
import { Flex, Icon, Mentions } from "nui";

const value = signal("hello world");

<Flex vertical gap="middle" style={{ width: "100%" }}>
  <Mentions value={value()} onChange={(v) => value.set(v)} allowClear />
  <Mentions value={value()} onChange={(v) => value.set(v)} allowClear={{ clearIcon: <Icon svg={CLOSE_SQUARE_FILLED_SVG} size={12} /> }} />
  <Mentions value={value()} onChange={(v) => value.set(v)} allowClear rows={3} />
  <Mentions value={value()} onChange={(v) => value.set(v)} allowClear />
</Flex>`,
    render: () => {
      const value = signal("hello world");
      const customAllowClear = {
        clearIcon: <Icon svg={CLOSE_SQUARE_FILLED_SVG} size={12} />,
      };
      return (
        <Flex vertical gap="middle" style={{ width: "100%" }}>
          <Mentions value={value()} onChange={(v) => value.set(v)} allowClear />
          <Mentions
            value={value()}
            onChange={(v) => value.set(v)}
            allowClear={customAllowClear}
          />
          <Mentions value={value()} onChange={(v) => value.set(v)} allowClear rows={3} />
          <Mentions value={value()} onChange={(v) => value.set(v)} allowClear />
        </Flex>
      );
    },
  },
  {
    id: "mentions-demo-auto-size",
    title: {
      zh: "自动大小",
      en: "autoSize",
    },
    description: {
      zh: '设置 `:rows="1"` 时仍可输入多行文本。要让输入框随内容增高，可设置 `autoSize`。试着输入五行文本，本例中的输入框会增高到四行，之后可在框内滚动。',
      en: 'Even with `:rows="1"`, you can enter multiple lines of text. Use `autoSize` to let the input grow with its content. Try entering five lines in this example. The input grows to four rows, then scrolls.',
    },
    code: `import { Mentions } from "nui";

<Mentions autoSize={{ minRows: 1, maxRows: 4 }} style={{ width: "100%" }} options={options} />`,
    render: () => (
      <Mentions
        autoSize={{ minRows: 1, maxRows: 4 }}
        style={{ width: "100%" }}
        options={BASE_OPTIONS}
      />
    ),
  },
  {
    id: "mentions-demo-status",
    title: {
      zh: "自定义状态",
      en: "Status",
    },
    description: {
      zh: "使用 `status` 为 Mentions 添加状态。可选 `error` 或者 `warning`。",
      en: "Add status to Mentions with `status`, which could be `error` or `warning`.",
    },
    code: `import { Flex, Mentions } from "nui";

<Flex vertical gap="middle" style={{ width: "100%" }}>
  <Mentions
    defaultValue="@afc163"
    status="error"
    options={options}
    onChange={(value) => console.log("Change:", value)}
    onSelect={(option) => console.log("select", option)}
  />
  <Mentions
    defaultValue="@afc163"
    status="warning"
    options={options}
    onChange={(value) => console.log("Change:", value)}
    onSelect={(option) => console.log("select", option)}
  />
</Flex>`,
    render: () => (
      <Flex vertical gap="middle" style={{ width: "100%" }}>
        <Mentions
          defaultValue="@afc163"
          status="error"
          options={BASE_OPTIONS}
          onChange={(value) => console.log("Change:", value)}
          onSelect={(option) => console.log("select", option)}
        />
        <Mentions
          defaultValue="@afc163"
          status="warning"
          options={BASE_OPTIONS}
          onChange={(value) => console.log("Change:", value)}
          onSelect={(option) => console.log("select", option)}
        />
      </Flex>
    ),
  },
  {
    id: "mentions-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Mentions 的[语义化结构](#semantic-dom)样式，例如设置文本框可缩放。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Mentions by passing objects/functions through `classes` and `styles`. For example, set the textarea to be resizable.",
    },
    code: `import { Flex, Mentions, type MentionsProps } from "nui";

const classes: MentionsProps["classes"] = {
  root: "mentions-demo-root",
};

const stylesObject: MentionsProps["styles"] = {
  root: {
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#1677ff",
    borderRadius: 8,
    width: 300,
  },
  textarea: { fontSize: 14, fontWeight: "200" },
};

const stylesFn: MentionsProps["styles"] = ({ props }) => {
  if (props.variant === "filled") {
    return {
      root: { borderWidth: 1, borderStyle: "solid", borderColor: "#722ed1", borderRadius: 8, width: 300 },
      popup: { borderWidth: 1, borderStyle: "solid", borderColor: "#722ed1" },
    };
  }
  return {};
};

<Flex vertical gap="middle" align="flex-start">
  <Mentions options={options} classes={classes} styles={stylesObject} placeholder="Object" rows={2} />
  <Mentions options={options} classes={classes} styles={stylesFn} variant="filled" placeholder="Function" />
</Flex>`,
    render: () => {
      const classes: MentionsProps["classes"] = {
        root: "mentions-demo-root",
      };
      const stylesObject: MentionsProps["styles"] = {
        root: {
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: "#1677ff",
          borderRadius: 8,
          width: 300,
        },
        textarea: {
          fontSize: 14,
          fontWeight: "200",
        } as unknown as ViewStyle,
      };
      const stylesFn: MentionsProps["styles"] = ({ props }) => {
        if (props.variant === "filled") {
          return {
            root: {
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: "#722ed1",
              borderRadius: 8,
              width: 300,
            },
            popup: {
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: "#722ed1",
            },
          };
        }
        return {};
      };
      return (
        <Flex vertical gap="middle" align="flex-start">
          <Mentions
            options={STYLE_CLASS_OPTIONS}
            classes={classes}
            styles={stylesObject}
            placeholder="Object"
            rows={2}
          />
          <Mentions
            options={STYLE_CLASS_OPTIONS}
            classes={classes}
            styles={stylesFn}
            variant="filled"
            placeholder="Function"
          />
        </Flex>
      );
    },
  },
];
