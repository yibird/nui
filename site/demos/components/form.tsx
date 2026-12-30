import { computed, Scroll, signal, Text, View } from "nsh";
import {
  Alert,
  AutoComplete,
  Avatar,
  Button,
  Card,
  Cascader,
  Checkbox,
  CheckboxGroup,
  Col,
  DatePicker,
  DateRangePicker,
  Divider,
  Flex,
  Form,
  FormItem,
  formatDate,
  formatTime,
  Icon,
  Input,
  InputNumber,
  InputPassword,
  message,
  Modal,
  Radio,
  RadioButton,
  RadioGroup,
  Rate,
  Row,
  Select,
  Slider,
  Space,
  SpaceCompact,
  Switch,
  TextArea,
  TimePicker,
  Tooltip,
  TypographyLink,
  TypographyText,
  useForm,
  useToken,
  useWatch,
  type CascaderOption,
  type FieldData,
  type FormLayout,
  type FormProps,
  type Rule,
  type SizeType,
  type ValidateStatus,
  type VariantType,
} from "nui";
import type { DemoItemSpec } from "../../types";

// ─── Shared Helpers ──────────────────────────────────────────────────────────

function CodeBlock(props: { text: string }) {
  const { token } = useToken();
  return (
    <View
      style={{
        backgroundColor: token().colorFillAlter,
        borderRadius: token().borderRadius,
        padding: 12,
      }}
    >
      <Text
        style={{
          fontSize: 12,
          lineHeight: 18,
          color: token().colorText,
        }}
      >
        {props.text}
      </Text>
    </View>
  );
}

// Lightweight local schema validator matching the Zod API surface used by form-zod demo.
interface MiniIssue {
  message: string;
}
type MiniParseResult<T> =
  | { success: true; data: T }
  | { success: false; error: { issues: MiniIssue[] } };

interface MiniSchema<T> {
  safeParse: (value: unknown) => MiniParseResult<T>;
  parse: (value: unknown) => T;
}

function makeStringSchema(
  checks: Array<(val: string) => string | null> = [],
): MiniSchema<string> & {
  min: (n: number, msg: string) => ReturnType<typeof makeStringSchema>;
  regex: (re: RegExp, msg: string) => ReturnType<typeof makeStringSchema>;
} {
  const run = (value: unknown): MiniParseResult<string> => {
    if (typeof value !== "string") {
      return { success: false, error: { issues: [{ message: "Expected string" }] } };
    }
    for (const check of checks) {
      const err = check(value);
      if (err) return { success: false, error: { issues: [{ message: err }] } };
    }
    return { success: true, data: value };
  };
  return {
    safeParse: run,
    parse: (value: unknown) => {
      const res = run(value);
      if (!res.success) throw new Error(res.error.issues[0]?.message ?? "Invalid value");
      return res.data;
    },
    min: (n, msg) => makeStringSchema([...checks, (v) => (v.length < n ? msg : null)]),
    regex: (re, msg) => makeStringSchema([...checks, (v) => (!re.test(v) ? msg : null)]),
  };
}

const MINI_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MINI_URL_RE = /^https?:\/\/([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/i;

const zMini = {
  string: () => makeStringSchema(),
  email: (msg: string) => makeStringSchema([(v) => (!MINI_EMAIL_RE.test(v) ? msg : null)]),
  url: (msg: string) => makeStringSchema([(v) => (!MINI_URL_RE.test(v) ? msg : null)]),
  literal: (lit: string): MiniSchema<string> => {
    const safeParse = (value: unknown): MiniParseResult<string> =>
      value === lit
        ? { success: true, data: lit }
        : { success: false, error: { issues: [{ message: `Expected ${lit}` }] } };
    return {
      safeParse,
      parse: (value) => {
        const res = safeParse(value);
        if (!res.success) throw new Error(res.error.issues[0]?.message ?? "Invalid value");
        return res.data;
      },
    };
  },
  union: <T,>(schemas: Array<MiniSchema<T>>): MiniSchema<T> => {
    const safeParse = (value: unknown): MiniParseResult<T> => {
      let lastIssue: MiniIssue = { message: "Invalid input" };
      for (const s of schemas) {
        const res = s.safeParse(value);
        if (res.success) return res;
        if (res.error.issues[0]) lastIssue = res.error.issues[0];
      }
      return { success: false, error: { issues: [lastIssue] } };
    };
    return {
      safeParse,
      parse: (value) => {
        const res = safeParse(value);
        if (!res.success) throw new Error(res.error.issues[0]?.message ?? "Invalid input");
        return res.data;
      },
    };
  },
  object: <S extends Record<string, MiniSchema<unknown>>>(shape: S) => {
    const safeParse = (value: unknown): MiniParseResult<Record<string, unknown>> => {
      const obj = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
      const out: Record<string, unknown> = {};
      for (const [k, field] of Object.entries(shape)) {
        const res = field.safeParse(obj[k]);
        if (!res.success) return { success: false, error: res.error };
        out[k] = res.data;
      }
      return { success: true, data: out };
    };
    return {
      shape,
      safeParse,
      parse: (value: unknown) => {
        const res = safeParse(value);
        if (!res.success) throw new Error(res.error.issues[0]?.message ?? "Invalid object");
        return res.data;
      },
    };
  },
};

// ─── Demo Definitions (41/41) ────────────────────────────────────────────────

export const FORM_DEMOS: DemoItemSpec[] = [
  // 1. basic
  {
    id: "form-demo-basic",
    title: {
      zh: "基础用法",
      en: "Basic Usage",
    },
    description: {
      zh: "基础表单用法。",
      en: "Basic form usage.",
    },
    code: `import { Button, Checkbox, Form, FormItem, Input, InputPassword } from "nui";

<Form
  initialValues={{ username: "", password: "", remember: true }}
  labelCol={{ span: 8 }}
  wrapperCol={{ span: 16 }}
  style={{ maxWidth: 600 }}
  onFinish={(values) => console.log("Success:", values)}
  onFinishFailed={(errorInfo) => console.log("Failed:", errorInfo)}
>
  <FormItem name="username" label="Username" rules={[{ required: true, message: "Please input your username!" }]}>
    <Input />
  </FormItem>
  <FormItem name="password" label="Password" rules={[{ required: true, message: "Please input your password!" }]}>
    <InputPassword />
  </FormItem>
  <FormItem name="remember" wrapperCol={{ span: 16, offset: 8 }}>
    <Checkbox>Remember me!</Checkbox>
  </FormItem>
  <FormItem wrapperCol={{ span: 16, offset: 8 }}>
    <Button type="primary" htmlType="submit">Submit</Button>
  </FormItem>
</Form>`,
    render: () => (
      <Form
        initialValues={{ username: "", password: "", remember: true }}
        labelCol={{ span: 8 }}
        wrapperCol={{ span: 16 }}
        style={{ maxWidth: 600 }}
        onFinish={(values) => console.log("Success:", values)}
        onFinishFailed={(errorInfo) => console.log("Failed:", errorInfo)}
      >
        <FormItem
          name="username"
          label="Username"
          rules={[{ required: true, message: "Please input your username!" }]}
        >
          <Input />
        </FormItem>
        <FormItem
          name="password"
          label="Password"
          rules={[{ required: true, message: "Please input your password!" }]}
        >
          <InputPassword />
        </FormItem>
        <FormItem name="remember" wrapperCol={{ span: 16, offset: 8 }}>
          <Checkbox>Remember me!</Checkbox>
        </FormItem>
        <FormItem wrapperCol={{ span: 16, offset: 8 }}>
          <Button type="primary" htmlType="submit">
            Submit
          </Button>
        </FormItem>
      </Form>
    ),
  },

  // 2. control-hooks
  {
    id: "form-demo-control-hooks",
    title: {
      zh: "表单方法",
      en: "Form methods",
    },
    description: {
      zh: "通过表单实例方法与数据域交互。",
      en: "Interact with form fields through form instance methods.",
    },
    code: `import { Button, Form, FormItem, Input, Select, Space, useForm, useWatch } from "nui";

const [form] = useForm();
const gender = useWatch("gender", form);

const genderOptions = [
  { label: "male", value: "male" },
  { label: "female", value: "female" },
  { label: "other", value: "other" },
];

const handleGenderChange = (value: unknown) => {
  switch (value) {
    case "male": form.setFieldValue("note", "Hi, man!"); break;
    case "female": form.setFieldValue("note", "Hi, lady!"); break;
    case "other": form.setFieldValue("note", "Hi there!"); break;
  }
};

<Form form={form} name="control-hooks" labelCol={{ span: 8 }} wrapperCol={{ span: 16 }} style={{ maxWidth: 600 }}>
  <FormItem name="note" label="Note" rules={[{ required: true }]}>
    <Input />
  </FormItem>
  <FormItem name="gender" label="Gender" rules={[{ required: true }]}>
    <Select allowClear placeholder="Select a option and change input text above" options={genderOptions} onChange={handleGenderChange} />
  </FormItem>
  <If when={gender() === "other"}>
    <FormItem name="customizeGender" label="Customize Gender" rules={[{ required: true }]}>
      <Input />
    </FormItem>
  </If>
  <FormItem wrapperCol={{ span: 16, offset: 8 }}>
    <Space>
      <Button type="primary" htmlType="submit">Submit</Button>
      <Button htmlType="button" onPress={() => form.resetFields()}>Reset</Button>
      <Button type="link" htmlType="button" onPress={() => form.setFieldsValue({ note: "Hello world!", gender: "male" })}>Fill form</Button>
    </Space>
  </FormItem>
</Form>`,
    render: () => {
      const [form] = useForm();
      const gender = useWatch("gender", form);
      const genderOptions = [
        { label: "male", value: "male" },
        { label: "female", value: "female" },
        { label: "other", value: "other" },
      ];
      const handleGenderChange = (value: unknown) => {
        switch (value) {
          case "male":
            form.setFieldValue("note", "Hi, man!");
            break;
          case "female":
            form.setFieldValue("note", "Hi, lady!");
            break;
          case "other":
            form.setFieldValue("note", "Hi there!");
            break;
          default:
            break;
        }
      };
      return (
        <Form
          form={form}
          name="control-hooks"
          initialValues={{ note: "", gender: undefined, customizeGender: "" }}
          labelCol={{ span: 8 }}
          wrapperCol={{ span: 16 }}
          style={{ maxWidth: 600 }}
          onFinish={(values) => console.log(values)}
        >
          <FormItem name="note" label="Note" rules={[{ required: true }]}>
            <Input />
          </FormItem>
          <FormItem name="gender" label="Gender" rules={[{ required: true }]}>
            <Select
              allowClear
              placeholder="Select a option and change input text above"
              options={genderOptions}
              onChange={handleGenderChange}
            />
          </FormItem>
          <If when={gender() === "other"}>
            <FormItem name="customizeGender" label="Customize Gender" rules={[{ required: true }]}>
              <Input />
            </FormItem>
          </If>
          <FormItem wrapperCol={{ span: 16, offset: 8 }}>
            <Space>
              <Button type="primary" htmlType="submit">
                Submit
              </Button>
              <Button htmlType="button" onPress={() => form.resetFields()}>
                Reset
              </Button>
              <Button
                type="link"
                htmlType="button"
                onPress={() => form.setFieldsValue({ note: "Hello world!", gender: "male" })}
              >
                Fill form
              </Button>
            </Space>
          </FormItem>
        </Form>
      );
    },
  },

  // 3. use-form
  {
    id: "form-demo-use-form",
    title: {
      zh: "useForm 实例",
      en: "useForm instance",
    },
    description: {
      zh: "使用 `Form.useForm()` 创建表单实例，在组件挂载前即可拿到表单方法。单个表单时无需手动绑定，`useForm()` 会自动连接到后代 `Form`。 > ⚠️ 不要解构 `useForm()` 的返回值（如 `const { validateFields } = useForm()`）。返回值是惰性代理，每次访问才从真实实例上取方法；解构会在 `Form` 挂载前就快照方法、捕获到空操作，从而丢失与实例的连接。请始终保留整个引用，通过 `form.xxx()` 调用。",
      en: "Create a form instance with `Form.useForm()`. The instance is available before the `Form` mounts. With a single form you don't need to bind it manually—`useForm()` auto connects to the descendant `Form`. > ⚠️ Do NOT destructure the value returned by `useForm()` (e.g. `const { validateFields } = useForm()`). It is a lazy proxy that resolves methods off the real instance on each access; destructuring snapshots a method before the `Form` mounts, capturing a no-op and losing the connection to the instance. Always keep the whole reference and call `form.xxx()`.",
    },
    code: `import { Button, Form, FormItem, Input, Select, Space, useForm } from "nui";

const [form] = useForm();
const genderOptions = [
  { label: "male", value: "male" },
  { label: "female", value: "female" },
  { label: "other", value: "other" },
];

const handleValidate = async () => {
  try {
    const values = await form.validateFields();
    console.log("Valid:", values);
  } catch (err) {
    console.log("Validate failed:", err);
  }
};

<Form form={form} name="use-form" labelCol={{ span: 8 }} wrapperCol={{ span: 16 }} style={{ maxWidth: 600 }}>
  <FormItem name="note" label="Note" rules={[{ required: true }]}>
    <Input />
  </FormItem>
  <FormItem name="gender" label="Gender" rules={[{ required: true }]}>
    <Select allowClear placeholder="Select a option" options={genderOptions} />
  </FormItem>
  <FormItem wrapperCol={{ span: 16, offset: 8 }}>
    <Space>
      <Button type="primary" htmlType="submit">Submit</Button>
      <Button htmlType="button" onPress={handleValidate}>Validate</Button>
      <Button htmlType="button" onPress={() => form.resetFields()}>Reset</Button>
      <Button type="link" htmlType="button" onPress={() => form.setFieldsValue({ note: "Hello world!", gender: "male" })}>Fill form</Button>
    </Space>
  </FormItem>
</Form>`,
    render: () => {
      const [form] = useForm();
      const genderOptions = [
        { label: "male", value: "male" },
        { label: "female", value: "female" },
        { label: "other", value: "other" },
      ];
      const handleValidate = async () => {
        try {
          const values = await form.validateFields();
          console.log("Valid:", values);
          message.success("Valid!");
        } catch (err) {
          console.log("Validate failed:", err);
          message.error("Validate failed");
        }
      };
      return (
        <Form
          form={form}
          name="use-form"
          initialValues={{ note: "", gender: undefined }}
          labelCol={{ span: 8 }}
          wrapperCol={{ span: 16 }}
          style={{ maxWidth: 600 }}
          onFinish={(values) => console.log("Finish:", values)}
        >
          <FormItem name="note" label="Note" rules={[{ required: true }]}>
            <Input />
          </FormItem>
          <FormItem name="gender" label="Gender" rules={[{ required: true }]}>
            <Select allowClear placeholder="Select a option" options={genderOptions} />
          </FormItem>
          <FormItem wrapperCol={{ span: 16, offset: 8 }}>
            <Space wrap>
              <Button type="primary" htmlType="submit">
                Submit
              </Button>
              <Button htmlType="button" onPress={() => void handleValidate()}>
                Validate
              </Button>
              <Button htmlType="button" onPress={() => form.resetFields()}>
                Reset
              </Button>
              <Button
                type="link"
                htmlType="button"
                onPress={() => form.setFieldsValue({ note: "Hello world!", gender: "male" })}
              >
                Fill form
              </Button>
            </Space>
          </FormItem>
        </Form>
      );
    },
  },

  // 4. use-form-name
  {
    id: "form-demo-use-form-name",
    title: {
      zh: "按 name 连接表单",
      en: "Connect form by name",
    },
    description: {
      zh: "当存在多个表单时，给 `useForm` 传入与 `Form` 的 `name` 相同的名称即可按名称连接，无需模板 ref。这样可以在一个组件里同时操作多个表单。",
      en: "With multiple forms, pass the same `name` to `useForm` as the `Form`'s `name` to connect by name—no template ref needed. This lets you control several forms from one component.",
    },
    code: `import { Button, Card, Form, FormItem, Input, InputPassword, Space, useForm } from "nui";

const [loginForm] = useForm();
const [profileForm] = useForm();

const syncNickname = async () => {
  try {
    const values = await loginForm.validateFields();
    profileForm.setFieldsValue({ nickname: String(values.username ?? "") });
  } catch (err) {
    console.log("Validate failed:", err);
  }
};

<Space orientation="vertical" size="large" style={{ width: "100%", maxWidth: 520 }}>
  <Card title="Login" size="small">
    <Form form={loginForm} name="login" labelCol={{ span: 6 }} wrapperCol={{ span: 18 }}>
      <FormItem name="username" label="Username" rules={[{ required: true }]}>
        <Input />
      </FormItem>
      <FormItem name="password" label="Password">
        <InputPassword />
      </FormItem>
    </Form>
  </Card>
  <Card title="Profile" size="small">
    <Form form={profileForm} name="profile" labelCol={{ span: 6 }} wrapperCol={{ span: 18 }}>
      <FormItem name="nickname" label="Nickname">
        <Input />
      </FormItem>
      <FormItem name="bio" label="Bio">
        <Input />
      </FormItem>
    </Form>
  </Card>
  <Space>
    <Button type="primary" onPress={syncNickname}>Sync username → nickname</Button>
    <Button onPress={() => { loginForm.resetFields(); profileForm.resetFields(); }}>Reset all</Button>
  </Space>
</Space>`,
    render: () => {
      const [loginForm] = useForm();
      const [profileForm] = useForm();

      const syncNickname = async () => {
        try {
          const values = await loginForm.validateFields();
          profileForm.setFieldsValue({ nickname: String(values.username ?? "") });
        } catch (err) {
          console.log("Validate failed:", err);
        }
      };

      const resetAll = () => {
        loginForm.resetFields();
        profileForm.resetFields();
      };

      return (
        <Space orientation="vertical" size="large" style={{ width: "100%", maxWidth: 520 }}>
          <Card title="Login" size="small">
            <Form
              form={loginForm}
              name="login"
              initialValues={{ username: "", password: "" }}
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
            >
              <FormItem name="username" label="Username" rules={[{ required: true }]}>
                <Input />
              </FormItem>
              <FormItem name="password" label="Password">
                <InputPassword />
              </FormItem>
            </Form>
          </Card>

          <Card title="Profile" size="small">
            <Form
              form={profileForm}
              name="profile"
              initialValues={{ nickname: "", bio: "" }}
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
            >
              <FormItem name="nickname" label="Nickname">
                <Input />
              </FormItem>
              <FormItem name="bio" label="Bio">
                <Input />
              </FormItem>
            </Form>
          </Card>

          <Space>
            <Button type="primary" onPress={() => void syncNickname()}>
              Sync username → nickname
            </Button>
            <Button onPress={resetAll}>Reset all</Button>
          </Space>
        </Space>
      );
    },
  },

  // 5. use-form-ref
  {
    id: "form-demo-use-form-ref",
    title: {
      zh: "ref 绑定表单",
      en: "Bind form via ref",
    },
    description: {
      zh: "通过模板 ref 显式绑定 `useForm` 实例（`<a-form :ref=\"form\">`）。显式绑定优先级最高，适合在弹窗等延迟渲染的场景中提前持有表单实例，并在外部触发 `submit`。",
      en: "Bind the `useForm` instance explicitly via a template ref (`<a-form :ref=\"form\">`). Explicit binding has the highest priority and is handy when the form is rendered lazily (e.g. inside a modal) and you need to trigger `submit` from outside.",
    },
    code: `import { signal } from "nsh";
import { Button, Form, FormItem, Input, Modal, Radio, RadioGroup, Space, TextArea, useForm } from "nui";

const [form] = useForm();
const open = signal(false);
const formValues = signal<Record<string, unknown> | undefined>(undefined);

const showModal = () => {
  form.resetFields();
  form.setFieldsValue({ title: "", description: "", modifier: "public" });
  open.set(true);
};

<Space orientation="vertical" style={{ width: "100%" }}>
  <Button type="primary" onPress={showModal}>New Collection</Button>
  <Modal
    open={open()}
    title="Create a new collection"
    okText="Create"
    cancelText="Cancel"
    destroyOnHidden
    onCancel={() => open.set(false)}
    onOk={() => form.submit()}
  >
    <Form
      form={form}
      layout="vertical"
      name="use_form_ref"
      initialValues={{ title: "", description: "", modifier: "public" }}
      onFinish={(values) => {
        formValues.set(values);
        open.set(false);
      }}
    >
      <FormItem name="title" label="Title" rules={[{ required: true, message: "Please input the title of collection!" }]}>
        <Input />
      </FormItem>
      <FormItem name="description" label="Description">
        <TextArea />
      </FormItem>
      <FormItem name="modifier">
        <RadioGroup>
          <Radio value="public">Public</Radio>
          <Radio value="private">Private</Radio>
        </RadioGroup>
      </FormItem>
    </Form>
  </Modal>
</Space>`,
    render: () => {
      interface Values {
        title?: string;
        description?: string;
        modifier?: string;
      }
      const [form] = useForm<Values>();
      const open = signal(false);
      const formValues = signal<Values | undefined>(undefined);

      const showModal = () => {
        form.resetFields();
        form.setFieldsValue({ title: "", description: "", modifier: "public" });
        open.set(true);
      };

      const handleCreate = (values: Values) => {
        console.log("Received values of form: ", values);
        formValues.set(values);
        open.set(false);
      };

      return (
        <View>
          <Space orientation="vertical" style={{ width: "100%" }}>
            <Button type="primary" onPress={showModal}>
              New Collection
            </Button>
            <If when={formValues() !== undefined}>
              <CodeBlock text={JSON.stringify(formValues(), null, 2)} />
            </If>
          </Space>

          <Modal
            open={open()}
            title="Create a new collection"
            okText="Create"
            cancelText="Cancel"
            destroyOnHidden
            onCancel={() => {
              open.set(false);
              form.resetFields();
            }}
            onOk={() => form.submit()}
          >
            <Form
              form={form}
              layout="vertical"
              name="use_form_ref"
              initialValues={{ title: "", description: "", modifier: "public" }}
              onFinish={handleCreate}
            >
              <FormItem
                name="title"
                label="Title"
                rules={[{ required: true, message: "Please input the title of collection!" }]}
              >
                <Input />
              </FormItem>
              <FormItem name="description" label="Description">
                <TextArea />
              </FormItem>
              <FormItem name="modifier">
                <RadioGroup>
                  <Radio value="public">Public</Radio>
                  <Radio value="private">Private</Radio>
                </RadioGroup>
              </FormItem>
            </Form>
          </Modal>
        </View>
      );
    },
  },

  // 6. layout
  {
    id: "form-demo-layout",
    title: {
      zh: "表单布局",
      en: "Form Layout",
    },
    description: {
      zh: "通过切换布局展示表单的三种排列方式。 `horizontal` 布局默认会在视口宽度不超过 `575px` 时将标签和控件上下排列，以适应窄屏。可通过 `labelCol` 和 `wrapperCol` 的 `xs` 配置自定义窄屏下的列宽。",
      en: "Switch between horizontal, vertical, and inline layouts. By default, the `horizontal` layout stacks labels above controls when the viewport width is `575px` or less to accommodate narrow screens. Use the `xs` settings in `labelCol` and `wrapperCol` to customize column widths on narrow screens.",
    },
    code: `import { signal } from "nsh";
import { Button, Form, FormItem, Input, RadioButton, RadioGroup, type FormLayout } from "nui";

const layout = signal<FormLayout>("horizontal");

<Form
  layout={layout()}
  initialValues={{ layout: "horizontal", fieldA: "", fieldB: "" }}
  style={{ maxWidth: layout() === "inline" ? undefined : 600 }}
>
  <FormItem label="Form Layout" name="layout">
    <RadioGroup onChange={(val) => layout.set(val as FormLayout)}>
      <RadioButton value="horizontal">Horizontal</RadioButton>
      <RadioButton value="vertical">Vertical</RadioButton>
      <RadioButton value="inline">Inline</RadioButton>
    </RadioGroup>
  </FormItem>
  <FormItem label="Field A" name="fieldA">
    <Input placeholder="input placeholder" />
  </FormItem>
  <FormItem label="Field B" name="fieldB">
    <Input placeholder="input placeholder" />
  </FormItem>
  <FormItem>
    <Button type="primary">Submit</Button>
  </FormItem>
</Form>`,
    render: () => {
      const layout = signal<FormLayout>("horizontal");
      return (
        <Form
          layout={layout()}
          initialValues={{ layout: "horizontal", fieldA: "", fieldB: "" }}
          style={{ maxWidth: layout() === "inline" ? undefined : 600 }}
        >
          <FormItem label="Form Layout" name="layout">
            <RadioGroup onChange={(val) => layout.set(val as FormLayout)}>
              <RadioButton value="horizontal">Horizontal</RadioButton>
              <RadioButton value="vertical">Vertical</RadioButton>
              <RadioButton value="inline">Inline</RadioButton>
            </RadioGroup>
          </FormItem>
          <FormItem label="Field A" name="fieldA">
            <Input placeholder="input placeholder" />
          </FormItem>
          <FormItem label="Field B" name="fieldB">
            <Input placeholder="input placeholder" />
          </FormItem>
          <FormItem>
            <Button type="primary">Submit</Button>
          </FormItem>
        </Form>
      );
    },
  },

  // 7. layout-multiple
  {
    id: "form-demo-layout-multiple",
    title: {
      zh: "混合布局",
      en: "Form mix layout",
    },
    description: {
      zh: "混合使用水平与垂直布局。",
      en: "Mix horizontal and vertical layouts in one page.",
    },
    code: `import { View } from "nsh";
import { Divider, Form, FormItem, Input } from "nui";

<View>
  <Form name="layout-multiple-horizontal" layout="horizontal">
    <FormItem label="horizontal" name="horizontal" rules={[{ required: true }]} labelCol={{ span: 4 }} wrapperCol={{ span: 20 }}>
      <Input />
    </FormItem>
    <FormItem layout="vertical" label="vertical" name="vertical" rules={[{ required: true }]}>
      <Input />
    </FormItem>
    <FormItem layout="vertical" label="vertical2" name="vertical2" rules={[{ required: true }]}>
      <Input />
    </FormItem>
  </Form>
  <Divider />
  <Form name="layout-multiple-vertical" layout="vertical">
    <FormItem label="vertical" name="vertical" rules={[{ required: true }]}>
      <Input />
    </FormItem>
    <FormItem label="vertical2" name="vertical2" rules={[{ required: true }]}>
      <Input />
    </FormItem>
    <FormItem layout="horizontal" label="horizontal" name="horizontal" rules={[{ required: true }]} labelCol={{ span: 4 }} wrapperCol={{ span: 20 }}>
      <Input />
    </FormItem>
  </Form>
</View>`,
    render: () => (
      <View>
        <Form
          name="layout-multiple-horizontal"
          layout="horizontal"
          initialValues={{ horizontal: "", vertical: "", vertical2: "" }}
        >
          <FormItem
            label="horizontal"
            name="horizontal"
            rules={[{ required: true }]}
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 20 }}
          >
            <Input />
          </FormItem>
          <FormItem layout="vertical" label="vertical" name="vertical" rules={[{ required: true }]}>
            <Input />
          </FormItem>
          <FormItem layout="vertical" label="vertical2" name="vertical2" rules={[{ required: true }]}>
            <Input />
          </FormItem>
        </Form>

        <Divider />

        <Form
          name="layout-multiple-vertical"
          layout="vertical"
          initialValues={{ horizontal: "", vertical: "", vertical2: "" }}
        >
          <FormItem label="vertical" name="vertical" rules={[{ required: true }]}>
            <Input />
          </FormItem>
          <FormItem label="vertical2" name="vertical2" rules={[{ required: true }]}>
            <Input />
          </FormItem>
          <FormItem
            layout="horizontal"
            label="horizontal"
            name="horizontal"
            rules={[{ required: true }]}
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 20 }}
          >
            <Input />
          </FormItem>
        </Form>
      </View>
    ),
  },

  // 8. disabled
  {
    id: "form-demo-disabled",
    title: {
      zh: "禁用表单",
      en: "Form disabled",
    },
    description: {
      zh: "表单整体禁用。",
      en: "Disable all controls in a form.",
    },
    code: `import { signal } from "nsh";
import { Button, Checkbox, Form, FormItem, Input, Radio, RadioGroup, Select, Space, Switch } from "nui";

const componentDisabled = signal(true);

<Space orientation="vertical" size="medium" style={{ width: "100%" }}>
  <Checkbox checked={componentDisabled()} onChange={(e) => componentDisabled.set(e.target.checked)}>
    Form disabled
  </Checkbox>
  <Form
    layout="horizontal"
    labelCol={{ span: 4 }}
    wrapperCol={{ span: 14 }}
    disabled={componentDisabled()}
    initialValues={{ checkbox: true, radio: "apple", input: "", select: undefined, switch: false }}
    style={{ maxWidth: 600 }}
  >
    <FormItem label="Checkbox" name="checkbox"><Checkbox>Checkbox</Checkbox></FormItem>
    <FormItem label="Radio" name="radio">
      <RadioGroup>
        <Radio value="apple">Apple</Radio>
        <Radio value="pear">Pear</Radio>
      </RadioGroup>
    </FormItem>
    <FormItem label="Input" name="input"><Input /></FormItem>
    <FormItem label="Select" name="select"><Select options={[{ label: "Demo", value: "demo" }]} /></FormItem>
    <FormItem label="Switch" name="switch"><Switch /></FormItem>
    <FormItem label="Button"><Button>Button</Button></FormItem>
  </Form>
</Space>`,
    render: () => {
      const componentDisabled = signal(true);
      const selectOptions = [{ label: "Demo", value: "demo" }];
      return (
        <Space orientation="vertical" size="medium" style={{ width: "100%" }}>
          <Checkbox
            checked={componentDisabled()}
            onChange={(e) => componentDisabled.set(e.target.checked)}
          >
            Form disabled
          </Checkbox>
          <Form
            layout="horizontal"
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 14 }}
            disabled={componentDisabled()}
            initialValues={{
              checkbox: true,
              radio: "apple",
              input: "",
              select: undefined,
              switch: false,
            }}
            style={{ maxWidth: 600 }}
          >
            <FormItem label="Checkbox" name="checkbox">
              <Checkbox>Checkbox</Checkbox>
            </FormItem>
            <FormItem label="Radio" name="radio">
              <RadioGroup>
                <Radio value="apple">Apple</Radio>
                <Radio value="pear">Pear</Radio>
              </RadioGroup>
            </FormItem>
            <FormItem label="Input" name="input">
              <Input />
            </FormItem>
            <FormItem label="Select" name="select">
              <Select options={selectOptions} />
            </FormItem>
            <FormItem label="Switch" name="switch">
              <Switch />
            </FormItem>
            <FormItem label="Button">
              <Button>Button</Button>
            </FormItem>
          </Form>
        </Space>
      );
    },
  },

  // 9. variant
  {
    id: "form-demo-variant",
    title: {
      zh: "表单变体",
      en: "Form variants",
    },
    description: {
      zh: "表单控件变体切换。",
      en: "Switch variants for inputs inside form.",
    },
    code: `import { signal } from "nsh";
import { Form, FormItem, Input, InputPassword, RadioButton, RadioGroup, type VariantType } from "nui";

const variant = signal<VariantType>("outlined");

<Form layout="vertical" variant={variant()} initialValues={{ variant: "outlined", username: "", password: "" }} style={{ maxWidth: 600 }}>
  <FormItem label="Variant" name="variant">
    <RadioGroup onChange={(val) => variant.set(val as VariantType)}>
      <RadioButton value="outlined">outlined</RadioButton>
      <RadioButton value="filled">filled</RadioButton>
      <RadioButton value="borderless">borderless</RadioButton>
      <RadioButton value="underlined">underlined</RadioButton>
    </RadioGroup>
  </FormItem>
  <FormItem label="Username" name="username" rules={[{ required: true }]}>
    <Input placeholder="username" />
  </FormItem>
  <FormItem label="Password" name="password" rules={[{ required: true }]}>
    <InputPassword placeholder="password" />
  </FormItem>
</Form>`,
    render: () => {
      const variant = signal<VariantType>("outlined");
      const variantOptions: Array<{ label: string; value: VariantType }> = [
        { label: "outlined", value: "outlined" },
        { label: "filled", value: "filled" },
        { label: "borderless", value: "borderless" },
        { label: "underlined", value: "underlined" },
      ];
      return (
        <Form
          layout="vertical"
          variant={variant()}
          initialValues={{ variant: "outlined", username: "", password: "" }}
          style={{ maxWidth: 600 }}
        >
          <FormItem label="Variant" name="variant">
            <RadioGroup onChange={(val) => variant.set(val as VariantType)}>
              <Each of={variantOptions} key={(item) => item.value}>
                {(item) => <RadioButton value={item().value}>{item().label}</RadioButton>}
              </Each>
            </RadioGroup>
          </FormItem>
          <FormItem label="Username" name="username" rules={[{ required: true }]}>
            <Input placeholder="username" />
          </FormItem>
          <FormItem label="Password" name="password" rules={[{ required: true }]}>
            <InputPassword placeholder="password" />
          </FormItem>
        </Form>
      );
    },
  },

  // 10. required-mark
  {
    id: "form-demo-required-mark",
    title: {
      zh: "必选样式",
      en: "Required style",
    },
    description: {
      zh: "必选样式展示。",
      en: "Display required mark styles.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Form, FormItem, Icon, Input, RadioButton, RadioGroup, type FormProps } from "nui";

type RequiredMarkValue = boolean | "optional" | "customize";
const requiredMarkValue = signal<RequiredMarkValue>("optional");

const customizeRequiredMark: NonNullable<FormProps["requiredMark"]> = (labelNode, { required }) => (
  <View style={{ flexDirection: "row", alignItems: "center" }}>
    <View style={{ marginRight: 8, paddingHorizontal: 6, borderRadius: 4, borderWidth: 1, borderColor: required ? "#cf1322" : "#faad14" }}>
      <Text style={{ fontSize: 12, color: required ? "#cf1322" : "#faad14" }}>{required ? "Required" : "Optional"}</Text>
    </View>
    <Text>{labelNode}</Text>
  </View>
);

<Form
  layout="vertical"
  initialValues={{ requiredMarkValue: "optional", fieldA: "", fieldB: "" }}
  requiredMark={requiredMarkValue() === "customize" ? customizeRequiredMark : requiredMarkValue()}
  style={{ maxWidth: 600 }}
>
  <FormItem label="Required Mark" name="requiredMarkValue">
    <RadioGroup onChange={(val) => requiredMarkValue.set(val as RequiredMarkValue)}>
      <RadioButton value={true}>Default</RadioButton>
      <RadioButton value="optional">Optional</RadioButton>
      <RadioButton value={false}>Hidden</RadioButton>
      <RadioButton value="customize">Customize</RadioButton>
    </RadioGroup>
  </FormItem>
  <FormItem label="Field A" name="fieldA" required tooltip="This is a required field">
    <Input placeholder="input placeholder" />
  </FormItem>
  <FormItem label="Field B" name="fieldB" tooltip={{ title: "Tooltip with customize icon", icon: <Icon name="info-circle" size={14} /> }}>
    <Input placeholder="input placeholder" />
  </FormItem>
  <FormItem>
    <Button type="primary">Submit</Button>
  </FormItem>
</Form>`,
    render: () => {
      type RequiredMarkValue = boolean | "optional" | "customize";
      const requiredMarkValue = signal<RequiredMarkValue>("optional");

      const requiredMarkOptions: Array<{ label: string; value: RequiredMarkValue }> = [
        { label: "Default", value: true },
        { label: "Optional", value: "optional" },
        { label: "Hidden", value: false },
        { label: "Customize", value: "customize" },
      ];

      const customizeRequiredMark: NonNullable<FormProps["requiredMark"]> = (
        labelNode,
        { required },
      ) => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View
            style={{
              marginRight: 8,
              paddingHorizontal: 6,
              paddingVertical: 1,
              borderRadius: 4,
              borderWidth: 1,
              borderColor: required ? "#cf1322" : "#faad14",
            }}
          >
            <Text style={{ fontSize: 12, color: required ? "#cf1322" : "#faad14" }}>
              {required ? "Required" : "Optional"}
            </Text>
          </View>
          <Text style={{ fontSize: 14 }}>{labelNode}</Text>
        </View>
      );

      const resolvedRequiredMark = () => {
        const v = requiredMarkValue();
        return v === "customize" ? customizeRequiredMark : v;
      };

      return (
        <Form
          layout="vertical"
          initialValues={{ requiredMarkValue: "optional", fieldA: "", fieldB: "" }}
          requiredMark={resolvedRequiredMark()}
          style={{ maxWidth: 600 }}
        >
          <FormItem label="Required Mark" name="requiredMarkValue">
            <RadioGroup onChange={(val) => requiredMarkValue.set(val as RequiredMarkValue)}>
              <Each of={requiredMarkOptions} key={(item) => String(item.value)}>
                {(item) => <RadioButton value={item().value}>{item().label}</RadioButton>}
              </Each>
            </RadioGroup>
          </FormItem>
          <FormItem label="Field A" name="fieldA" required tooltip="This is a required field">
            <Input placeholder="input placeholder" />
          </FormItem>
          <FormItem
            label="Field B"
            name="fieldB"
            tooltip={{
              title: "Tooltip with customize icon",
              icon: <Icon name="info-circle" size={14} />,
            }}
          >
            <Input placeholder="input placeholder" />
          </FormItem>
          <FormItem>
            <Button type="primary">Submit</Button>
          </FormItem>
        </Form>
      );
    },
  },

  // 11. size
  {
    id: "form-demo-size",
    title: {
      zh: "表单尺寸",
      en: "Form size",
    },
    description: {
      zh: "表单尺寸联动展示。",
      en: "Change form size for built-in controls.",
    },
    code: `import { signal } from "nsh";
import { Button, Form, FormItem, Input, InputNumber, RadioButton, RadioGroup, Select, Switch, type SizeType } from "nui";

const size = signal<SizeType>("medium");

<Form
  layout="horizontal"
  labelCol={{ span: 4 }}
  wrapperCol={{ span: 14 }}
  size={size()}
  initialValues={{ size: "medium", input: "", select: undefined, switch: true }}
  style={{ maxWidth: 600 }}
>
  <FormItem label="Form Size" name="size">
    <RadioGroup onChange={(val) => size.set(val as SizeType)}>
      <RadioButton value="small">Small</RadioButton>
      <RadioButton value="medium">Medium</RadioButton>
      <RadioButton value="large">Large</RadioButton>
    </RadioGroup>
  </FormItem>
  <FormItem label="Input" name="input"><Input /></FormItem>
  <FormItem label="Select" name="select"><Select options={[{ label: "Demo", value: "demo" }]} /></FormItem>
  <FormItem label="InputNumber" name="number"><InputNumber style={{ width: "100%" }} /></FormItem>
  <FormItem label="Switch" name="switch"><Switch /></FormItem>
  <FormItem label="Button"><Button>Button</Button></FormItem>
</Form>`,
    render: () => {
      const size = signal<SizeType>("medium");
      const selectOptions = [{ label: "Demo", value: "demo" }];
      return (
        <Form
          layout="horizontal"
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 14 }}
          size={size()}
          initialValues={{ size: "medium", input: "", select: undefined, switch: true }}
          style={{ maxWidth: 600 }}
        >
          <FormItem label="Form Size" name="size">
            <RadioGroup onChange={(val) => size.set(val as SizeType)}>
              <RadioButton value="small">Small</RadioButton>
              <RadioButton value="medium">Medium</RadioButton>
              <RadioButton value="large">Large</RadioButton>
            </RadioGroup>
          </FormItem>
          <FormItem label="Input" name="input">
            <Input />
          </FormItem>
          <FormItem label="Select" name="select">
            <Select options={selectOptions} />
          </FormItem>
          <FormItem label="InputNumber" name="number">
            <InputNumber style={{ width: "100%" }} />
          </FormItem>
          <FormItem label="Switch" name="switch">
            <Switch />
          </FormItem>
          <FormItem label="Button">
            <Button>Button</Button>
          </FormItem>
        </Form>
      );
    },
  },

  // 12. layout-can-wrap
  {
    id: "form-demo-layout-can-wrap",
    title: {
      zh: "label 换行",
      en: "label can wrap",
    },
    description: {
      zh: "label 可换行展示。",
      en: "Allow label text to wrap.",
    },
    code: `import { Button, Form, FormItem, Input } from "nui";

<Form
  name="wrap"
  labelCol={{ flex: "110px" }}
  labelAlign="start"
  labelWrap
  wrapperCol={{ flex: 1 }}
  colon={false}
  style={{ maxWidth: 600 }}
>
  <FormItem label="Normal label" name="username" rules={[{ required: true }]}>
    <Input />
  </FormItem>
  <FormItem label="A super long label text" name="password" rules={[{ required: true }]}>
    <Input />
  </FormItem>
  <FormItem label="A super long label text" name="password1">
    <Input />
  </FormItem>
  <FormItem label=" ">
    <Button type="primary" htmlType="submit">Submit</Button>
  </FormItem>
</Form>`,
    render: () => (
      <Form
        name="wrap"
        initialValues={{ username: "", password: "", password1: "" }}
        labelCol={{ flex: "110px" }}
        labelAlign="start"
        labelWrap
        wrapperCol={{ flex: 1 }}
        colon={false}
        style={{ maxWidth: 600 }}
      >
        <FormItem label="Normal label" name="username" rules={[{ required: true }]}>
          <Input />
        </FormItem>
        <FormItem label="A super long label text" name="password" rules={[{ required: true }]}>
          <Input />
        </FormItem>
        <FormItem label="A super long label text" name="password1">
          <Input />
        </FormItem>
        <FormItem label=" ">
          <Button type="primary" htmlType="submit">
            Submit
          </Button>
        </FormItem>
      </Form>
    ),
  },

  // 13. warning-only
  {
    id: "form-demo-warning-only",
    title: {
      zh: "非阻塞规则",
      en: "No block rule",
    },
    description: {
      zh: "使用 warningOnly 规则展示非阻塞提示。",
      en: "Use warningOnly rules without blocking submit.",
    },
    code: `import { Button, Form, FormItem, Input, message, Space, useForm, type Rule } from "nui";

const [form] = useForm();
const rules: Rule[] = [
  { required: true },
  { type: "url", warningOnly: true },
  { type: "string", min: 6 },
];

<Form
  form={form}
  layout="vertical"
  onFinish={() => message.success("Submit success!")}
  onFinishFailed={() => message.error("Submit failed!")}
>
  <FormItem name="url" label="URL" rules={rules}>
    <Input placeholder="input placeholder" />
  </FormItem>
  <FormItem>
    <Space>
      <Button type="primary" htmlType="submit">Submit</Button>
      <Button htmlType="button" onPress={() => form.setFieldsValue({ url: "https://taobao.com/" })}>Fill</Button>
    </Space>
  </FormItem>
</Form>`,
    render: () => {
      const [form] = useForm();
      const rules: Rule[] = [
        { required: true },
        { type: "url", warningOnly: true },
        { type: "string", min: 6 },
      ];
      return (
        <Form
          form={form}
          layout="vertical"
          initialValues={{ url: "" }}
          onFinish={() => message.success("Submit success!")}
          onFinishFailed={() => message.error("Submit failed!")}
        >
          <FormItem name="url" label="URL" rules={rules}>
            <Input placeholder="input placeholder" />
          </FormItem>
          <FormItem>
            <Space>
              <Button type="primary" htmlType="submit">
                Submit
              </Button>
              <Button
                htmlType="button"
                onPress={() => form.setFieldsValue({ url: "https://taobao.com/" })}
              >
                Fill
              </Button>
            </Space>
          </FormItem>
        </Form>
      );
    },
  },

  // 14. useWatch
  {
    id: "form-demo-useWatch",
    title: {
      zh: "监听字段",
      en: "Watch Hooks",
    },
    description: {
      zh: "使用响应式监听表单字段。",
      en: "Watch form values with Vue reactivity.",
    },
    code: `import { computed } from "nsh";
import { Form, FormItem, Input, InputNumber, useForm, useWatch } from "nui";

const [form] = useForm();
const username = useWatch("username", form);
const age = useWatch("age", form);
const watched = computed(() => ({ username: username(), age: age() }));

<Form form={form} layout="vertical" initialValues={{ username: "Antdv Next", age: 18 }} style={{ maxWidth: 600 }}>
  <FormItem name="username" label="Username"><Input /></FormItem>
  <FormItem name="age" label="Age"><InputNumber style={{ width: "100%" }} /></FormItem>
  <FormItem label="Watched Values">
    <Text>{JSON.stringify(watched(), null, 2)}</Text>
  </FormItem>
</Form>`,
    render: () => {
      const [form] = useForm();
      const username = useWatch("username", form);
      const age = useWatch("age", form);
      const watched = computed(() => ({
        username: username(),
        age: age(),
      }));
      return (
        <Form
          form={form}
          layout="vertical"
          initialValues={{ username: "Antdv Next", age: 18 }}
          style={{ maxWidth: 600 }}
        >
          <FormItem name="username" label="Username">
            <Input />
          </FormItem>
          <FormItem name="age" label="Age">
            <InputNumber style={{ width: "100%" }} />
          </FormItem>
          <FormItem label="Watched Values">
            <CodeBlock text={JSON.stringify(watched(), null, 2)} />
          </FormItem>
        </Form>
      );
    },
  },

  // 15. validate-trigger
  {
    id: "form-demo-validate-trigger",
    title: {
      zh: "校验触发时机",
      en: "Validate Trigger",
    },
    description: {
      zh: "配置字段触发校验的时机。",
      en: "Configure validate trigger timing for fields.",
    },
    code: `import { Form, FormItem, Input } from "nui";

<Form layout="vertical" style={{ maxWidth: 600 }}>
  <FormItem
    name="blurInput"
    label="Validate on Blur"
    validateTrigger="blur"
    rules={[{ required: true, message: "Please input on blur." }]}
  >
    <Input placeholder="blur to validate" />
  </FormItem>
  <FormItem
    name="changeInput"
    label="Validate on Change"
    validateTrigger="change"
    rules={[{ required: true, message: "Please input on change." }]}
  >
    <Input placeholder="change to validate" />
  </FormItem>
</Form>`,
    render: () => (
      <Form layout="vertical" initialValues={{ blurInput: "", changeInput: "" }} style={{ maxWidth: 600 }}>
        <FormItem
          name="blurInput"
          label="Validate on Blur"
          validateTrigger="blur"
          rules={[{ required: true, message: "Please input on blur." }]}
        >
          <Input placeholder="blur to validate" />
        </FormItem>
        <FormItem
          name="changeInput"
          label="Validate on Change"
          validateTrigger="change"
          rules={[{ required: true, message: "Please input on change." }]}
        >
          <Input placeholder="change to validate" />
        </FormItem>
      </Form>
    ),
  },

  // 16. validate-only
  {
    id: "form-demo-validate-only",
    title: {
      zh: "仅校验",
      en: "Validate Only",
    },
    description: {
      zh: "仅校验，不更新校验状态。",
      en: "Validate only without triggering UI status updates.",
    },
    code: `import { Button, Form, FormItem, Input, InputPassword, message, Space, useForm } from "nui";

const [form] = useForm();
const handleValidateOnly = async () => {
  try {
    await form.validateFields(["username", "password"], { validateOnly: true });
    message.success("Validate only success");
  } catch {
    message.error("Validate only failed");
  }
};

<Form form={form} layout="vertical" style={{ maxWidth: 600 }}>
  <FormItem name="username" label="Username" rules={[{ required: true }]}>
    <Input placeholder="username" />
  </FormItem>
  <FormItem name="password" label="Password" rules={[{ required: true }]}>
    <InputPassword placeholder="password" />
  </FormItem>
  <FormItem>
    <Space>
      <Button type="primary" htmlType="submit">Submit</Button>
      <Button htmlType="button" onPress={handleValidateOnly}>Validate Only</Button>
    </Space>
  </FormItem>
</Form>`,
    render: () => {
      const [form] = useForm();
      const handleValidateOnly = async () => {
        try {
          await form.validateFields(["username", "password"], { validateOnly: true });
          message.success("Validate only success");
        } catch {
          message.error("Validate only failed");
        }
      };
      return (
        <Form
          form={form}
          layout="vertical"
          initialValues={{ username: "", password: "" }}
          style={{ maxWidth: 600 }}
        >
          <FormItem name="username" label="Username" rules={[{ required: true }]}>
            <Input placeholder="username" />
          </FormItem>
          <FormItem name="password" label="Password" rules={[{ required: true }]}>
            <InputPassword placeholder="password" />
          </FormItem>
          <FormItem>
            <Space>
              <Button type="primary" htmlType="submit">
                Submit
              </Button>
              <Button htmlType="button" onPress={() => void handleValidateOnly()}>
                Validate Only
              </Button>
            </Space>
          </FormItem>
        </Form>
      );
    },
  },

  // 17. message-render
  {
    id: "form-demo-message-render",
    title: {
      zh: "响应式校验信息",
      en: "Reactive Message",
    },
    description: {
      zh: "`message` 传入渲染函数时，错误提示在渲染时才求值。切换语言后，已经显示的校验信息会自动更新，且不会重新触发校验。",
      en: "When `message` is a render function, the error text is evaluated at render time. Switching the locale updates messages that are already displayed, without re-running validation.",
    },
    code: `import { signal } from "nsh";
import { Button, Form, FormItem, Input, Radio, RadioGroup, Space, useForm, type Rule } from "nui";

const locale = signal<"en" | "zh">("en");
const [form] = useForm();
const messages = {
  username: { en: "Please input your username", zh: "请输入用户名" },
  email: { en: "Please input a valid email", zh: "请输入合法的邮箱" },
} as const;

const usernameRules: Rule[] = [{ required: true, message: () => messages.username[locale()] }];
const emailRules: Rule[] = [{ required: true, type: "email", message: () => messages.email[locale()] }];

<Space orientation="vertical" style={{ width: "100%" }}>
  <RadioGroup value={locale()} onChange={(val) => {
    locale.set(val as "en" | "zh");
    const errored = form.getFieldsError().filter((f) => f.errors.length > 0).map((f) => f.name);
    if (errored.length > 0) void form.validateFields(errored).catch(() => {});
  }}>
    <Radio value="en">English</Radio>
    <Radio value="zh">中文</Radio>
  </RadioGroup>
  <Form form={form} layout="vertical" style={{ maxWidth: 600 }}>
    <FormItem name="username" label="Username" rules={usernameRules}><Input placeholder="username" /></FormItem>
    <FormItem name="email" label="Email" rules={emailRules}><Input placeholder="email" /></FormItem>
    <FormItem><Button type="primary" htmlType="submit">Submit</Button></FormItem>
  </Form>
</Space>`,
    render: () => {
      const locale = signal<"en" | "zh">("en");
      const [form] = useForm();
      const messages = {
        username: { en: "Please input your username", zh: "请输入用户名" },
        email: { en: "Please input a valid email", zh: "请输入合法的邮箱" },
      } as const;

      const usernameRules: Rule[] = [
        { required: true, message: () => messages.username[locale()] },
      ];
      const emailRules: Rule[] = [
        { required: true, type: "email", message: () => messages.email[locale()] },
      ];

      const handleLocaleChange = (val: unknown) => {
        locale.set(val as "en" | "zh");
        const errored = form
          .getFieldsError()
          .filter((f) => f.errors.length > 0)
          .map((f) => f.name);
        if (errored.length > 0) {
          void form.validateFields(errored).catch(() => {});
        }
      };

      return (
        <Space orientation="vertical" style={{ width: "100%" }}>
          <RadioGroup value={locale()} onChange={handleLocaleChange}>
            <Radio value="en">English</Radio>
            <Radio value="zh">中文</Radio>
          </RadioGroup>
          <Form
            form={form}
            layout="vertical"
            initialValues={{ username: "", email: "" }}
            style={{ maxWidth: 600 }}
          >
            <FormItem name="username" label="Username" rules={usernameRules}>
              <Input placeholder="username" />
            </FormItem>
            <FormItem name="email" label="Email" rules={emailRules}>
              <Input placeholder="email" />
            </FormItem>
            <FormItem>
              <Button type="primary" htmlType="submit">
                Submit
              </Button>
            </FormItem>
          </Form>
        </Space>
      );
    },
  },

  // 18. form-zod
  {
    id: "form-demo-form-zod",
    title: {
      zh: "接入 zod 校验",
      en: "Validate with zod",
    },
    description: {
      zh: "表单本身没有内置 [zod](https://zod.dev) 校验，但可以通过 `Form.Item` 的自定义 `validator` 规则桥接：在 `validator` 里用 zod 的 `safeParse` 校验，失败时 `throw` 出错误信息即可。 下面用一个 `zodValidator` 小工具把 zod 字段 schema 转成一条校验规则复用。校验失败时务必 **抛出错误**（或返回 reject 的 Promise），而不是返回 `false`，错误信息才能正确展示。",
      en: "Form has no built-in [zod](https://zod.dev) validation, but you can bridge it through a custom `validator` rule on `Form.Item`: validate with zod's `safeParse` inside `validator` and `throw` the message on failure. The `zodValidator` helper below turns a zod field schema into a reusable rule. On failure you must **throw an error** (or return a rejected Promise) instead of returning `false`, otherwise the message won't show.",
    },
    code: `import { Button, Form, FormItem, Input, InputPassword, type Rule } from "nui";

function zodValidator(field: { safeParse: (v: unknown) => { success: boolean; error?: { issues: Array<{ message: string }> } } }): Rule {
  return {
    async validator(_rule, value) {
      const result = field.safeParse(value);
      if (!result.success) throw new Error(result.error?.issues[0]?.message);
    },
  };
}

// In NSH docs site, a minimal local schema helper mirrors zod's safeParse/parse API.
<Form name="form-zod" labelCol={{ span: 6 }} wrapperCol={{ span: 18 }} style={{ maxWidth: 600 }}>
  <FormItem label="Username" name="username" rules={[zodValidator(schema.shape.username)]}><Input /></FormItem>
  <FormItem label="Email" name="email" rules={[zodValidator(schema.shape.email)]}><Input /></FormItem>
  <FormItem label="Password" name="password" rules={[zodValidator(schema.shape.password)]}><InputPassword /></FormItem>
  <FormItem label="Website" name="website" rules={[zodValidator(schema.shape.website)]}><Input placeholder="https://" /></FormItem>
  <FormItem wrapperCol={{ span: 18, offset: 6 }}>
    <Button type="primary" htmlType="submit">Submit</Button>
  </FormItem>
</Form>`,
    render: () => {
      const schema = zMini.object({
        username: zMini.string().min(3, "Username must be at least 3 characters"),
        email: zMini.email("Please enter a valid email"),
        password: zMini
          .string()
          .min(8, "Password must be at least 8 characters")
          .regex(/[A-Z]/, "Must contain an uppercase letter")
          .regex(/\d/, "Must contain a number"),
        website: zMini.union([zMini.literal(""), zMini.url("Please enter a valid URL")]),
      });

      function zodValidator(field: MiniSchema<unknown>): Rule {
        return {
          async validator(_rule, value) {
            const result = field.safeParse(value);
            if (!result.success) {
              throw new Error(result.error.issues[0]?.message);
            }
          },
        };
      }

      const handleFinish = (values: Record<string, unknown>) => {
        console.log("Parsed values:", schema.parse(values));
        message.success("Schema validation passed!");
      };

      return (
        <Form
          name="form-zod"
          initialValues={{ username: "", email: "", password: "", website: "" }}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          style={{ maxWidth: 600 }}
          onFinish={handleFinish}
        >
          <FormItem
            label="Username"
            name="username"
            rules={[zodValidator(schema.shape.username)]}
          >
            <Input />
          </FormItem>
          <FormItem label="Email" name="email" rules={[zodValidator(schema.shape.email)]}>
            <Input />
          </FormItem>
          <FormItem
            label="Password"
            name="password"
            rules={[zodValidator(schema.shape.password)]}
          >
            <InputPassword />
          </FormItem>
          <FormItem
            label="Website"
            name="website"
            rules={[zodValidator(schema.shape.website)]}
          >
            <Input placeholder="https://" />
          </FormItem>
          <FormItem wrapperCol={{ span: 18, offset: 6 }}>
            <Button type="primary" htmlType="submit">
              Submit
            </Button>
          </FormItem>
        </Form>
      );
    },
  },

  // 19. form-item-path
  {
    id: "form-demo-form-item-path",
    title: {
      zh: "路径前缀",
      en: "Path Prefix",
    },
    description: {
      zh: "使用嵌套路径为字段命名。",
      en: "Use nested paths for field names.",
    },
    code: `import { Form, FormItem, Input, Space } from "nui";

<Form layout="vertical" style={{ maxWidth: 600 }}>
  <FormItem name={["user", "name"]} label="User Name" rules={[{ required: true }]}>
    <Input />
  </FormItem>
  <FormItem name={["user", "contact", "email"]} label="Email" rules={[{ type: "email" }]}>
    <Input />
  </FormItem>
  <FormItem label="Address">
    <Space orientation="vertical" style={{ width: "100%" }}>
      <FormItem name={["addresses", 0, "city"]} label="City" rules={[{ required: true }]}>
        <Input />
      </FormItem>
      <FormItem name={["addresses", 0, "street"]} label="Street">
        <Input />
      </FormItem>
    </Space>
  </FormItem>
</Form>`,
    render: () => (
      <Form
        layout="vertical"
        initialValues={{
          user: { name: "", contact: { email: "" } },
          addresses: [{ city: "", street: "" }],
        }}
        style={{ maxWidth: 600 }}
      >
        <FormItem name={["user", "name"]} label="User Name" rules={[{ required: true }]}>
          <Input />
        </FormItem>
        <FormItem name={["user", "contact", "email"]} label="Email" rules={[{ type: "email" }]}>
          <Input />
        </FormItem>
        <FormItem label="Address">
          <Space orientation="vertical" style={{ width: "100%" }}>
            <FormItem name={["addresses", 0, "city"]} label="City" rules={[{ required: true }]}>
              <Input />
            </FormItem>
            <FormItem name={["addresses", 0, "street"]} label="Street">
              <Input />
            </FormItem>
          </Space>
        </FormItem>
      </Form>
    ),
  },

  // 20. dynamic-form-item
  {
    id: "form-demo-dynamic-form-item",
    title: {
      zh: "动态表单项",
      en: "Dynamic Form Item",
    },
    description: {
      zh: "动态增减表单项。",
      en: "Add and remove form items dynamically.",
    },
    code: `import { signal, View } from "nsh";
import { Button, Form, FormItem, Icon, Input, Space, useForm } from "nui";

const [form] = useForm();
let nextId = 1;
const rows = signal([{ id: 0 }]);

const addField = () => {
  const cur = (form.getFieldValue("names") as string[] | undefined) ?? [""];
  form.setFieldValue("names", [...cur, ""]);
  rows.set([...rows(), { id: nextId++ }]);
};

const addFieldAtHead = () => {
  const cur = (form.getFieldValue("names") as string[] | undefined) ?? [""];
  form.setFieldValue("names", ["The head item", ...cur]);
  rows.set([{ id: nextId++ }, ...rows()]);
};

const removeField = (index: number) => {
  const cur = (form.getFieldValue("names") as string[] | undefined) ?? [];
  form.setFieldValue("names", cur.filter((_, i) => i !== index));
  rows.set(rows().filter((_, i) => i !== index));
};`,
    render: () => {
      const [form] = useForm();
      let nextId = 1;
      const rows = signal<Array<{ id: number }>>([{ id: 0 }]);

      const getNames = (): string[] => {
        const v = form.getFieldValue("names");
        return Array.isArray(v) ? (v as string[]) : rows().map(() => "");
      };

      const addField = (value = "") => {
        form.setFieldValue("names", [...getNames(), value]);
        rows.set([...rows(), { id: nextId++ }]);
      };

      const addFieldAtHead = () => {
        form.setFieldValue("names", ["The head item", ...getNames()]);
        rows.set([{ id: nextId++ }, ...rows()]);
      };

      const removeField = (index: number) => {
        form.setFieldValue(
          "names",
          getNames().filter((_, i) => i !== index),
        );
        rows.set(rows().filter((_, i) => i !== index));
      };

      return (
        <Form
          form={form}
          name="dynamic_form_item"
          initialValues={{ names: [""] }}
          style={{ maxWidth: 600 }}
          onFinish={(values) => console.log("Received values of form:", values)}
        >
          <Each of={rows()} key={(row) => row.id}>
            {(_row, idx) => (
              <FormItem
                label={idx() === 0 ? "Passengers" : undefined}
                labelCol={idx() === 0 ? { span: 4 } : undefined}
                wrapperCol={idx() === 0 ? { span: 20 } : { span: 20, offset: 4 }}
              >
                <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                  <View style={{ width: "60%" }}>
                    <FormItem
                      name={["names", idx()]}
                      noStyle
                      rules={[
                        {
                          required: true,
                          message: "Please input passenger's name or delete this field.",
                        },
                      ]}
                    >
                      <Input placeholder="passenger name" />
                    </FormItem>
                  </View>
                  <If when={rows().length > 1}>
                    <View style={{ marginLeft: 8, marginTop: 8 }}>
                      <Icon
                        name="minus-circle"
                        size={16}
                        onPress={() => removeField(idx())}
                      />
                    </View>
                  </If>
                </View>
              </FormItem>
            )}
          </Each>

          <FormItem wrapperCol={{ span: 20, offset: 4 }}>
            <Space orientation="vertical" style={{ width: "60%" }}>
              <Button
                type="dashed"
                block
                icon={<Icon name="plus" size={14} />}
                onPress={() => addField()}
              >
                Add field
              </Button>
              <Button
                type="dashed"
                block
                icon={<Icon name="plus" size={14} />}
                onPress={addFieldAtHead}
              >
                Add field at head
              </Button>
            </Space>
          </FormItem>

          <FormItem wrapperCol={{ span: 20, offset: 4 }}>
            <Button type="primary" htmlType="submit">
              Submit
            </Button>
          </FormItem>
        </Form>
      );
    },
  },

  // 21. dynamic-form-items
  {
    id: "form-demo-dynamic-form-items",
    title: {
      zh: "动态嵌套表单项",
      en: "Dynamic Form nest Items",
    },
    description: {
      zh: "动态嵌套表单项。",
      en: "Dynamic nested form items.",
    },
    code: `import { signal } from "nsh";
import { Button, Form, FormItem, Icon, Input, Space, useForm } from "nui";

const [form] = useForm();
let nextId = 1;
const rows = signal([{ id: 0 }]);

<Form form={form} name="dynamic_form_nest_item" style={{ maxWidth: 600 }}>
  <Each of={rows()} key={(row) => row.id}>
    {(_row, idx) => (
      <Space align="start" style={{ marginBottom: 8 }}>
        <FormItem name={["users", idx(), "first"]} rules={[{ required: true, message: "Missing first name" }]}>
          <Input placeholder="First Name" />
        </FormItem>
        <FormItem name={["users", idx(), "last"]} rules={[{ required: true, message: "Missing last name" }]}>
          <Input placeholder="Last Name" />
        </FormItem>
        <Icon name="minus-circle" size={16} onPress={() => removeUser(idx())} />
      </Space>
    )}
  </Each>
  <FormItem>
    <Button type="dashed" block icon={<Icon name="plus" size={14} />} onPress={addUser}>Add field</Button>
  </FormItem>
  <FormItem>
    <Button type="primary" htmlType="submit">Submit</Button>
  </FormItem>
</Form>`,
    render: () => {
      const [form] = useForm();
      let nextId = 1;
      const rows = signal<Array<{ id: number }>>([{ id: 0 }]);

      const getUsers = (): Array<{ first: string; last: string }> => {
        const v = form.getFieldValue("users");
        return Array.isArray(v)
          ? (v as Array<{ first: string; last: string }>)
          : rows().map(() => ({ first: "", last: "" }));
      };

      const addUser = () => {
        form.setFieldValue("users", [...getUsers(), { first: "", last: "" }]);
        rows.set([...rows(), { id: nextId++ }]);
      };

      const removeUser = (index: number) => {
        form.setFieldValue(
          "users",
          getUsers().filter((_, i) => i !== index),
        );
        rows.set(rows().filter((_, i) => i !== index));
      };

      return (
        <Form
          form={form}
          name="dynamic_form_nest_item"
          initialValues={{ users: [{ first: "", last: "" }] }}
          style={{ maxWidth: 600 }}
          onFinish={(values) => console.log("Received values of form:", values)}
        >
          <Each of={rows()} key={(row) => row.id}>
            {(_row, idx) => (
              <Space align="start" style={{ marginBottom: 8 }}>
                <FormItem
                  name={["users", idx(), "first"]}
                  rules={[{ required: true, message: "Missing first name" }]}
                >
                  <Input placeholder="First Name" />
                </FormItem>
                <FormItem
                  name={["users", idx(), "last"]}
                  rules={[{ required: true, message: "Missing last name" }]}
                >
                  <Input placeholder="Last Name" />
                </FormItem>
                <View style={{ marginTop: 8 }}>
                  <Icon name="minus-circle" size={16} onPress={() => removeUser(idx())} />
                </View>
              </Space>
            )}
          </Each>

          <FormItem>
            <Button
              type="dashed"
              block
              icon={<Icon name="plus" size={14} />}
              onPress={addUser}
            >
              Add field
            </Button>
          </FormItem>

          <FormItem>
            <Button type="primary" htmlType="submit">
              Submit
            </Button>
          </FormItem>
        </Form>
      );
    },
  },

  // 22. dynamic-form-items-complex
  {
    id: "form-demo-dynamic-form-items-complex",
    title: {
      zh: "复杂动态表单项",
      en: "Complex Dynamic Form Item",
    },
    description: {
      zh: "复杂动态嵌套表单项。",
      en: "Complex nested dynamic form items.",
    },
    code: `import { signal, View } from "nsh";
import { Button, Card, Form, FormItem, Icon, Input, Space, useForm } from "nui";

// Nested dynamic cards with sub-item lists and live JSON preview.`,
    render: () => {
      interface SubItemRow {
        id: number;
      }
      interface ItemRow {
        id: number;
        list: SubItemRow[];
      }
      interface ItemValue {
        name: string;
        list: Array<{ first: string; second: string }>;
      }

      const [form] = useForm();
      let nextId = 0;
      const createSubRow = (): SubItemRow => ({ id: nextId++ });
      const createItemRow = (): ItemRow => ({ id: nextId++, list: [createSubRow()] });

      const rows = signal<ItemRow[]>([createItemRow()]);
      const snapshot = signal<Record<string, unknown>>({
        items: [{ name: "", list: [{ first: "", second: "" }] }],
      });

      const getItems = (): ItemValue[] => {
        const v = form.getFieldValue("items");
        return Array.isArray(v) ? (v as ItemValue[]) : [{ name: "", list: [{ first: "", second: "" }] }];
      };

      const syncItems = (nextVals: ItemValue[], nextRows: ItemRow[]) => {
        form.setFieldValue("items", nextVals);
        rows.set(nextRows);
        snapshot.set({ items: nextVals });
      };

      const addItem = () => {
        syncItems(
          [...getItems(), { name: "", list: [{ first: "", second: "" }] }],
          [...rows(), createItemRow()],
        );
      };

      const removeItem = (index: number) => {
        syncItems(
          getItems().filter((_, i) => i !== index),
          rows().filter((_, i) => i !== index),
        );
      };

      const addSubItem = (itemIndex: number) => {
        const nextVals = getItems().map((item, i) =>
          i === itemIndex
            ? { ...item, list: [...(item.list ?? []), { first: "", second: "" }] }
            : item,
        );
        const nextRows = rows().map((row, i) =>
          i === itemIndex ? { ...row, list: [...row.list, createSubRow()] } : row,
        );
        syncItems(nextVals, nextRows);
      };

      const removeSubItem = (itemIndex: number, subIndex: number) => {
        const nextVals = getItems().map((item, i) =>
          i === itemIndex
            ? { ...item, list: (item.list ?? []).filter((_, j) => j !== subIndex) }
            : item,
        );
        const nextRows = rows().map((row, i) =>
          i === itemIndex ? { ...row, list: row.list.filter((_, j) => j !== subIndex) } : row,
        );
        syncItems(nextVals, nextRows);
      };

      return (
        <Form
          form={form}
          name="dynamic_form_complex"
          initialValues={{ items: [{ name: "", list: [{ first: "", second: "" }] }] }}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          style={{ maxWidth: 600 }}
          onValuesChange={(_changed, allValues) => snapshot.set(allValues)}
        >
          <View style={{ flexDirection: "column", rowGap: 16 }}>
            <Each of={rows()} key={(item) => item.id}>
              {(item, index) => (
                <Card
                  size="small"
                  title={`Item ${index() + 1}`}
                  extra={<Icon name="close" size={14} onPress={() => removeItem(index())} />}
                >
                  <FormItem name={["items", index(), "name"]} label="Name">
                    <Input />
                  </FormItem>

                  <FormItem label="List">
                    <View style={{ flexDirection: "column", rowGap: 16 }}>
                      <Each of={item().list} key={(sub) => sub.id}>
                        {(_sub, subIndex) => (
                          <Space align="center">
                            <FormItem
                              noStyle
                              name={["items", index(), "list", subIndex(), "first"]}
                            >
                              <Input placeholder="first" />
                            </FormItem>
                            <FormItem
                              noStyle
                              name={["items", index(), "list", subIndex(), "second"]}
                            >
                              <Input placeholder="second" />
                            </FormItem>
                            <Icon
                              name="close"
                              size={14}
                              onPress={() => removeSubItem(index(), subIndex())}
                            />
                          </Space>
                        )}
                      </Each>
                      <Button type="dashed" block onPress={() => addSubItem(index())}>
                        + Add Sub Item
                      </Button>
                    </View>
                  </FormItem>
                </Card>
              )}
            </Each>

            <Button type="dashed" block onPress={addItem}>
              + Add Item
            </Button>

            <CodeBlock text={JSON.stringify(snapshot(), null, 2)} />
          </View>
        </Form>
      );
    },
  },

  // 23. nest-messages
  {
    id: "form-demo-nest-messages",
    title: {
      zh: "嵌套字段",
      en: "Nest",
    },
    description: {
      zh: "嵌套字段与自定义校验提示。",
      en: "Nested fields with custom validation messages.",
    },
    code: `import { Button, Form, FormItem, Input, InputNumber, TextArea } from "nui";

const validateMessages = {
  required: "\${label} is required!",
  types: {
    email: "\${label} is not a valid email!",
    number: "\${label} is not a valid number!",
  },
  number: {
    range: "\${label} must be between \${min} and \${max}",
    min: "\${label} must be between \${min} and \${max}",
    max: "\${label} must be between \${min} and \${max}",
  },
};

<Form name="nest-messages" labelCol={{ span: 8 }} wrapperCol={{ span: 16 }} style={{ maxWidth: 600 }} validateMessages={validateMessages}>
  <FormItem name={["user", "name"]} label="Name" rules={[{ required: true }]}><Input /></FormItem>
  <FormItem name={["user", "email"]} label="Email" rules={[{ type: "email" }]}><Input /></FormItem>
  <FormItem name={["user", "age"]} label="Age" rules={[{ type: "number", min: 0, max: 99 }]}><InputNumber style={{ width: "100%" }} /></FormItem>
  <FormItem name={["user", "website"]} label="Website"><Input /></FormItem>
  <FormItem name={["user", "introduction"]} label="Introduction"><TextArea /></FormItem>
  <FormItem wrapperCol={{ span: 16, offset: 8 }}><Button type="primary" htmlType="submit">Submit</Button></FormItem>
</Form>`,
    render: () => {
      const validateMessages = {
        required: "${label} is required!",
        types: {
          email: "${label} is not a valid email!",
          number: "${label} is not a valid number!",
        },
        number: {
          range: "${label} must be between ${min} and ${max}",
          min: "${label} must be between ${min} and ${max}",
          max: "${label} must be between ${min} and ${max}",
        },
      };
      return (
        <Form
          name="nest-messages"
          initialValues={{
            user: { name: "", email: "", age: undefined, website: "", introduction: "" },
          }}
          labelCol={{ span: 8 }}
          wrapperCol={{ span: 16 }}
          style={{ maxWidth: 600 }}
          validateMessages={validateMessages}
          onFinish={(values) => console.log(values)}
        >
          <FormItem name={["user", "name"]} label="Name" rules={[{ required: true }]}>
            <Input />
          </FormItem>
          <FormItem name={["user", "email"]} label="Email" rules={[{ type: "email" }]}>
            <Input />
          </FormItem>
          <FormItem
            name={["user", "age"]}
            label="Age"
            rules={[{ type: "number", min: 0, max: 99 }]}
          >
            <InputNumber style={{ width: "100%" }} />
          </FormItem>
          <FormItem name={["user", "website"]} label="Website">
            <Input />
          </FormItem>
          <FormItem name={["user", "introduction"]} label="Introduction">
            <TextArea />
          </FormItem>
          <FormItem wrapperCol={{ span: 16, offset: 8 }}>
            <Button type="primary" htmlType="submit">
              Submit
            </Button>
          </FormItem>
        </Form>
      );
    },
  },

  // 24. complex-form-control
  {
    id: "form-demo-complex-form-control",
    title: {
      zh: "复杂表单控件",
      en: "complex form control",
    },
    description: {
      zh: "在同一行组合多个控件。 当带有 `label` 的外层 `a-form-item` 没有 `name` 时，它无法自动推断内层控件的 ID。如果该标签对应一个控件，请为外层设置 `html-for`，并为内层控件设置相同的 `id`，以保留点击标签聚焦和屏幕阅读器关联。",
      en: "Combine multiple controls in one line. When the outer labeled `a-form-item` has no `name`, it cannot infer the nested control's ID. If the label describes a single control, set `html-for` on the outer item and the same `id` on the nested control to preserve label-click focus and screen reader association.",
    },
    code: `import { View } from "nsh";
import { Button, Form, FormItem, Input, Select, Space, SpaceCompact, Tooltip, TypographyLink } from "nui";

<Form name="complex-form" labelCol={{ span: 8 }} wrapperCol={{ span: 16 }} style={{ maxWidth: 600 }}>
  <FormItem label="Username">
    <Space>
      <FormItem name="username" noStyle rules={[{ required: true, message: "Username is required" }]}>
        <Input style={{ width: 160 }} placeholder="Please input" />
      </FormItem>
      <Tooltip title="Useful information">
        <TypographyLink>Need Help?</TypographyLink>
      </Tooltip>
    </Space>
  </FormItem>
  <FormItem label="Address">
    <SpaceCompact block>
      <FormItem name={["address", "province"]} noStyle rules={[{ required: true, message: "Province is required" }]}>
        <Select placeholder="Select province" options={[{ label: "Zhejiang", value: "Zhejiang" }, { label: "Jiangsu", value: "Jiangsu" }]} />
      </FormItem>
      <FormItem name={["address", "street"]} noStyle rules={[{ required: true, message: "Street is required" }]}>
        <Input style={{ width: "50%" }} placeholder="Input street" />
      </FormItem>
    </SpaceCompact>
  </FormItem>
  <FormItem label="BirthDate" style={{ marginBottom: 0 }}>
    <View style={{ flexDirection: "row", gap: 8 }}>
      <FormItem name="year" rules={[{ required: true }]} style={{ flex: 1 }}>
        <Input placeholder="Input birth year" />
      </FormItem>
      <FormItem name="month" rules={[{ required: true }]} style={{ flex: 1 }}>
        <Input placeholder="Input birth month" />
      </FormItem>
    </View>
  </FormItem>
  <FormItem wrapperCol={{ span: 16, offset: 8 }}>
    <Button type="primary" htmlType="submit">Submit</Button>
  </FormItem>
</Form>`,
    render: () => {
      const provinceOptions = [
        { label: "Zhejiang", value: "Zhejiang" },
        { label: "Jiangsu", value: "Jiangsu" },
      ];
      return (
        <Form
          name="complex-form"
          initialValues={{
            username: "",
            address: { province: undefined, street: "" },
            year: "",
            month: "",
          }}
          labelCol={{ span: 8 }}
          wrapperCol={{ span: 16 }}
          style={{ maxWidth: 600 }}
          onFinish={(values) => console.log("Received values of form: ", values)}
        >
          <FormItem label="Username">
            <Space>
              <FormItem
                name="username"
                noStyle
                rules={[{ required: true, message: "Username is required" }]}
              >
                <Input style={{ width: 160 }} placeholder="Please input" />
              </FormItem>
              <Tooltip title="Useful information">
                <TypographyLink>Need Help?</TypographyLink>
              </Tooltip>
            </Space>
          </FormItem>

          <FormItem label="Address">
            <SpaceCompact block>
              <FormItem
                name={["address", "province"]}
                noStyle
                rules={[{ required: true, message: "Province is required" }]}
              >
                <Select
                  placeholder="Select province"
                  options={provinceOptions}
                />
              </FormItem>
              <FormItem
                name={["address", "street"]}
                noStyle
                rules={[{ required: true, message: "Street is required" }]}
              >
                <Input style={{ width: "50%" }} placeholder="Input street" />
              </FormItem>
            </SpaceCompact>
          </FormItem>

          <FormItem label="BirthDate" style={{ marginBottom: 0 }}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <FormItem name="year" rules={[{ required: true }]} style={{ flex: 1 }}>
                <Input placeholder="Input birth year" />
              </FormItem>
              <FormItem name="month" rules={[{ required: true }]} style={{ flex: 1 }}>
                <Input placeholder="Input birth month" />
              </FormItem>
            </View>
          </FormItem>

          <FormItem wrapperCol={{ span: 16, offset: 8 }}>
            <Button type="primary" htmlType="submit">
              Submit
            </Button>
          </FormItem>
        </Form>
      );
    },
  },

  // 25. customized-form-controls
  {
    id: "form-demo-customized-form-controls",
    title: {
      zh: "自定义表单控件",
      en: "Customized Form Controls",
    },
    description: {
      zh: "自定义表单控件。",
      en: "Customized form controls.",
    },
    code: `import { View } from "nsh";
import { Button, Form, FormItem, InputNumber, Select } from "nui";

type Currency = "rmb" | "dollar";
interface PriceValue { number?: number; currency?: Currency }

function PriceInput(props: { value?: PriceValue; onChange?: (val: PriceValue) => void }) {
  const val = () => props.value ?? { number: 0, currency: "rmb" as Currency };
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <InputNumber
        value={val().number ?? 0}
        onChange={(v) => props.onChange?.({ ...val(), number: Number(v ?? 0) })}
        style={{ width: 100 }}
      />
      <Select
        value={val().currency ?? "rmb"}
        onChange={(c) => props.onChange?.({ ...val(), currency: c as Currency })}
        style={{ width: 88, marginLeft: 8 }}
        options={[{ label: "RMB", value: "rmb" }, { label: "Dollar", value: "dollar" }]}
      />
    </View>
  );
}

<Form name="customized_form_controls" layout="inline" initialValues={{ price: { number: 0, currency: "rmb" } }}>
  <FormItem name="price" label="Price" rules={[{ validator: (_r, v: unknown) => ((v as PriceValue)?.number ?? 0) > 0 ? Promise.resolve() : Promise.reject(new Error("Price must be greater than zero!")) }]}>
    {(ctx) => <PriceInput value={ctx.value as PriceValue} onChange={(v) => ctx.onChange(v)} />}
  </FormItem>
  <FormItem><Button type="primary" htmlType="submit">Submit</Button></FormItem>
</Form>`,
    render: () => {
      type Currency = "rmb" | "dollar";
      interface PriceValue {
        number?: number;
        currency?: Currency;
      }

      const PriceInput = (props: {
        value?: PriceValue;
        onChange?: (val: PriceValue) => void;
      }) => {
        const cur = () => props.value ?? { number: 0, currency: "rmb" as Currency };
        return (
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <InputNumber
              value={cur().number ?? 0}
              onChange={(v) => props.onChange?.({ ...cur(), number: Number(v ?? 0) })}
              style={{ width: 100 }}
            />
            <Select
              value={cur().currency ?? "rmb"}
              onChange={(c) => props.onChange?.({ ...cur(), currency: c as Currency })}
              style={{ width: 88, marginLeft: 8 }}
              options={[
                { label: "RMB", value: "rmb" },
                { label: "Dollar", value: "dollar" },
              ]}
            />
          </View>
        );
      };

      const checkPrice = (_rule: unknown, value: unknown) => {
        const pv = value as PriceValue | undefined;
        if ((pv?.number ?? 0) > 0) {
          return Promise.resolve();
        }
        return Promise.reject(new Error("Price must be greater than zero!"));
      };

      return (
        <Form
          name="customized_form_controls"
          layout="inline"
          initialValues={{ price: { number: 0, currency: "rmb" as Currency } }}
          onFinish={(values) => console.log("Received values from form: ", values)}
        >
          <FormItem name="price" label="Price" rules={[{ validator: checkPrice }]}>
            {(ctx) => (
              <PriceInput
                value={ctx.value as PriceValue}
                onChange={(v) => ctx.onChange(v)}
              />
            )}
          </FormItem>
          <FormItem>
            <Button type="primary" htmlType="submit">
              Submit
            </Button>
          </FormItem>
        </Form>
      );
    },
  },

  // 26. global-state
  {
    id: "form-demo-global-state",
    title: {
      zh: "外层状态联动",
      en: "Store Form Data into Upper Component",
    },
    description: {
      zh: "将表单数据同步到外层状态。 `fieldsChange` 事件返回扁平的 `FieldData[]`。当字段名为数组路径时（如 `['profile', 'email']`），`FieldData.name` 会保留该路径，而不是转换为嵌套对象，便于在外部状态中逐项处理字段。",
      en: "Store form data in outer reactive state. The `fieldsChange` event returns a flat `FieldData[]`. When a field uses an array name path (e.g. `['profile', 'email']`), `FieldData.name` keeps that path instead of converting it into a nested object, making it easier to process each field entry in the external state.",
    },
    code: `import { signal, View } from "nsh";
import { Form, FormItem, Input, useForm, type FieldData } from "nui";

const [form] = useForm();
const fields = signal<FieldData[]>([]);
const syncFields = () => {
  fields.set([
    { name: ["username"], value: form.getFieldValue("username"), touched: form.isFieldTouched("username"), errors: form.getFieldError("username") },
    { name: ["profile", "email"], value: form.getFieldValue(["profile", "email"]), touched: form.isFieldTouched(["profile", "email"]), errors: form.getFieldError(["profile", "email"]) },
  ]);
};

<View>
  <Form form={form} name="global_state" layout="inline" onValuesChange={syncFields} onValidate={syncFields}>
    <FormItem name="username" label="Username" rules={[{ required: true, message: "Username is required!" }]}><Input /></FormItem>
    <FormItem name={["profile", "email"]} label="Email"><Input /></FormItem>
  </Form>
</View>`,
    render: () => {
      const [form] = useForm();
      const initial = {
        username: "Antdv Next",
        profile: { email: "antdv@example.com" },
      };
      const fields = signal<FieldData[]>([]);
      const syncFields = () => {
        fields.set([
          {
            name: ["username"],
            value: form.getFieldValue("username"),
            touched: form.isFieldTouched("username"),
            validating: form.isFieldValidating("username"),
            errors: form.getFieldError("username"),
          },
          {
            name: ["profile", "email"],
            value: form.getFieldValue(["profile", "email"]),
            touched: form.isFieldTouched(["profile", "email"]),
            validating: form.isFieldValidating(["profile", "email"]),
            errors: form.getFieldError(["profile", "email"]),
          },
        ]);
      };

      return (
        <View>
          <Form
            form={form}
            name="global_state"
            layout="inline"
            initialValues={initial}
            onValuesChange={syncFields}
            onValidate={syncFields}
          >
            <FormItem
              name="username"
              label="Username"
              rules={[{ required: true, message: "Username is required!" }]}
            >
              <Input />
            </FormItem>
            <FormItem name={["profile", "email"]} label="Email">
              <Input />
            </FormItem>
          </Form>
          <View style={{ maxWidth: 440, marginTop: 24 }}>
            <CodeBlock
              text={JSON.stringify(fields().length ? fields() : initial, null, 2)}
            />
          </View>
        </View>
      );
    },
  },

  // 27. form-context
  {
    id: "form-demo-form-context",
    title: {
      zh: "多表单协作",
      en: "Control between forms",
    },
    description: {
      zh: "多表单协作示例。",
      en: "Coordinate data between multiple forms.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Avatar, Button, Flex, Form, FormItem, Icon, Input, InputNumber, Modal, Space, TypographyText, useForm } from "nui";

// Coordinates a main group form and an Add User modal form via separate useForm() instances.`,
    render: () => {
      interface UserType {
        name: string;
        age: number;
      }
      const open = signal(false);
      const users = signal<UserType[]>([]);
      const [mainForm] = useForm();
      const [userForm] = useForm<UserType>();

      const showUserModal = () => open.set(true);
      const hideUserModal = () => {
        open.set(false);
        userForm.resetFields();
      };
      const handleUserFinish = (values: UserType) => {
        users.set([...users(), values]);
        hideUserModal();
      };

      return (
        <View>
          <Form
            form={mainForm}
            name="basicForm"
            initialValues={{ group: "" }}
            labelCol={{ span: 8 }}
            wrapperCol={{ span: 16 }}
            style={{ maxWidth: 600 }}
            onFinish={(values) => console.log("Finish:", values)}
          >
            <FormItem name="group" label="Group Name" rules={[{ required: true }]}>
              <Input />
            </FormItem>

            <FormItem label="User List">
              <If
                when={users().length > 0}
                else={
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <TypographyText type="secondary">(</TypographyText>
                    <Icon name="smile" size={14} />
                    <TypographyText type="secondary">No user yet.)</TypographyText>
                  </View>
                }
              >
                <Flex vertical gap={8}>
                  <Each of={users()} key={(u, idx) => `${u.name}-${u.age}-${idx}`}>
                    {(user) => (
                      <Space>
                        <Avatar icon={<Icon name="user" size={14} />} />
                        <Text>{`${user().name} - ${user().age}`}</Text>
                      </Space>
                    )}
                  </Each>
                </Flex>
              </If>
            </FormItem>

            <FormItem wrapperCol={{ offset: 8, span: 16 }}>
              <Space>
                <Button htmlType="submit" type="primary">
                  Submit
                </Button>
                <Button htmlType="button" onPress={showUserModal}>
                  Add User
                </Button>
              </Space>
            </FormItem>
          </Form>

          <Modal
            open={open()}
            title="Add User"
            okText="Create"
            cancelText="Cancel"
            onCancel={hideUserModal}
            onOk={() => userForm.submit()}
          >
            <Form
              form={userForm}
              layout="vertical"
              name="userForm"
              initialValues={{ name: "", age: undefined }}
              onFinish={handleUserFinish}
            >
              <FormItem name="name" label="User Name" rules={[{ required: true }]}>
                <Input />
              </FormItem>
              <FormItem name="age" label="User Age" rules={[{ required: true }]}>
                <InputNumber style={{ width: "100%" }} />
              </FormItem>
            </Form>
          </Modal>
        </View>
      );
    },
  },

  // 28. inline-login
  {
    id: "form-demo-inline-login",
    title: {
      zh: "内联登录",
      en: "Inline Login Form",
    },
    description: {
      zh: "内联登录表单。",
      en: "Inline login form.",
    },
    code: `import { Button, Form, FormItem, Icon, Input } from "nui";

<Form name="horizontal_login" layout="inline" onFinish={(values) => console.log("Finish:", values)}>
  <FormItem name="username" rules={[{ required: true, message: "Please input your username!" }]}>
    <Input prefix={<Icon name="user" size={14} />} placeholder="Username" />
  </FormItem>
  <FormItem name="password" rules={[{ required: true, message: "Please input your password!" }]}>
    <Input prefix={<Icon name="lock" size={14} />} type="password" placeholder="Password" />
  </FormItem>
  <FormItem>
    <Button type="primary" htmlType="submit">Log in</Button>
  </FormItem>
</Form>`,
    render: () => (
      <Form
        name="horizontal_login"
        layout="inline"
        initialValues={{ username: "", password: "" }}
        onFinish={(values) => console.log("Finish:", values)}
      >
        <FormItem
          name="username"
          rules={[{ required: true, message: "Please input your username!" }]}
        >
          <Input prefix={<Icon name="user" size={14} />} placeholder="Username" />
        </FormItem>
        <FormItem
          name="password"
          rules={[{ required: true, message: "Please input your password!" }]}
        >
          <Input
            prefix={<Icon name="lock" size={14} />}
            type="password"
            placeholder="Password"
          />
        </FormItem>
        <FormItem>
          <Button type="primary" htmlType="submit">
            Log in
          </Button>
        </FormItem>
      </Form>
    ),
  },

  // 29. login
  {
    id: "form-demo-login",
    title: {
      zh: "登录表单",
      en: "Login Form",
    },
    description: {
      zh: "登录表单示例。",
      en: "Login form example.",
    },
    code: `import { Text, View } from "nsh";
import { Button, Checkbox, Flex, Form, FormItem, Icon, Input, TypographyLink } from "nui";

<Form name="login" initialValues={{ username: "", password: "", remember: true }} style={{ maxWidth: 360 }}>
  <FormItem name="username" rules={[{ required: true, message: "Please input your Username!" }]}>
    <Input prefix={<Icon name="user" size={14} />} placeholder="Username" />
  </FormItem>
  <FormItem name="password" rules={[{ required: true, message: "Please input your Password!" }]}>
    <Input prefix={<Icon name="lock" size={14} />} type="password" placeholder="Password" />
  </FormItem>
  <FormItem>
    <Flex justify="space-between" align="center">
      <FormItem name="remember" noStyle><Checkbox>Remember me</Checkbox></FormItem>
      <TypographyLink>Forgot password</TypographyLink>
    </Flex>
  </FormItem>
  <FormItem>
    <Button block type="primary" htmlType="submit">Log in</Button>
    <View style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}>
      <Text>or </Text>
      <TypographyLink>Register now!</TypographyLink>
    </View>
  </FormItem>
</Form>`,
    render: () => (
      <Form
        name="login"
        initialValues={{ username: "", password: "", remember: true }}
        style={{ maxWidth: 360 }}
        onFinish={(values) => console.log("Received values of form: ", values)}
      >
        <FormItem
          name="username"
          rules={[{ required: true, message: "Please input your Username!" }]}
        >
          <Input prefix={<Icon name="user" size={14} />} placeholder="Username" />
        </FormItem>
        <FormItem
          name="password"
          rules={[{ required: true, message: "Please input your Password!" }]}
        >
          <Input
            prefix={<Icon name="lock" size={14} />}
            type="password"
            placeholder="Password"
          />
        </FormItem>
        <FormItem>
          <Flex justify="space-between" align="center">
            <FormItem name="remember" noStyle>
              <Checkbox>Remember me</Checkbox>
            </FormItem>
            <TypographyLink>Forgot password</TypographyLink>
          </Flex>
        </FormItem>
        <FormItem>
          <Button block type="primary" htmlType="submit">
            Log in
          </Button>
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}>
            <Text>or </Text>
            <TypographyLink>Register now!</TypographyLink>
          </View>
        </FormItem>
      </Form>
    ),
  },

  // 30. register
  {
    id: "form-demo-register",
    title: {
      zh: "注册表单",
      en: "Registration",
    },
    description: {
      zh: "注册表单示例。",
      en: "Registration form example.",
    },
    code: `import { computed, signal } from "nsh";
import { AutoComplete, Button, Cascader, Checkbox, Col, Form, FormItem, Input, InputNumber, InputPassword, Row, Select, SpaceCompact, TextArea, useForm } from "nui";

// Full registration form with email, password confirmation dependency, cascader, prefix phone, donation, website autocomplete, intro, gender, captcha, and agreement.`,
    render: () => {
      const [form] = useForm();
      const autoCompleteResult = signal<string[]>([]);

      const residences: CascaderOption[] = [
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

      const prefixOptions = [
        { label: "+86", value: "86" },
        { label: "+87", value: "87" },
      ];

      const donationOptions = [
        { label: "$", value: "USD" },
        { label: "¥", value: "CNY" },
      ];

      const genderOptions = [
        { label: "Male", value: "male" },
        { label: "Female", value: "female" },
        { label: "Other", value: "other" },
      ];

      const onWebsiteChange = (value: string) => {
        autoCompleteResult.set(
          value ? [".com", ".org", ".net"].map((domain) => `${value}${domain}`) : [],
        );
      };

      const websiteOptions = computed(() =>
        autoCompleteResult().map((website) => ({ value: website })),
      );

      const confirmRules: Rule[] = [
        { required: true, message: "Please confirm your password!" },
        ({ getFieldValue }) => ({
          validator(_rule, value) {
            if (!value || getFieldValue("password") === value) {
              return Promise.resolve();
            }
            return Promise.reject(
              new Error("The new password that you entered do not match!"),
            );
          },
        }),
      ];

      return (
        <Form
          form={form}
          name="register"
          initialValues={{
            email: "",
            password: "",
            confirm: "",
            nickname: "",
            residence: ["zhejiang", "hangzhou", "xihu"],
            phone: "",
            prefix: "86",
            donation: undefined,
            currency: "USD",
            website: "",
            intro: "",
            gender: "male",
            captcha: "",
            agreement: false,
          }}
          labelCol={{ span: 8 }}
          wrapperCol={{ span: 16 }}
          style={{ maxWidth: 600 }}
          scrollToFirstError
          onFinish={(values) => console.log("Received values of form: ", values)}
        >
          <FormItem
            name="email"
            label="E-mail"
            rules={[
              { type: "email", message: "The input is not valid E-mail!" },
              { required: true, message: "Please input your E-mail!" },
            ]}
          >
            <Input />
          </FormItem>

          <FormItem
            name="password"
            label="Password"
            rules={[{ required: true, message: "Please input your password!" }]}
            hasFeedback
          >
            <InputPassword />
          </FormItem>

          <FormItem
            name="confirm"
            label="Confirm Password"
            dependencies={["password"]}
            rules={confirmRules}
            hasFeedback
          >
            <InputPassword />
          </FormItem>

          <FormItem
            name="nickname"
            label="Nickname"
            tooltip="What do you want others to call you?"
            rules={[{ required: true, message: "Please input your nickname!" }]}
          >
            <Input />
          </FormItem>

          <FormItem
            name="residence"
            label="Habitual Residence"
            rules={[{ required: true, message: "Please select your habitual residence!" }]}
          >
            <Cascader options={residences} />
          </FormItem>

          <FormItem
            name="phone"
            label="Phone Number"
            rules={[{ required: true, message: "Please input your phone number!" }]}
          >
            <SpaceCompact block>
              <FormItem name="prefix" noStyle>
                <Select style={{ width: 70 }} options={prefixOptions} />
              </FormItem>
              <FormItem name="phone" noStyle>
                <Input style={{ width: "100%" }} />
              </FormItem>
            </SpaceCompact>
          </FormItem>

          <FormItem
            name="donation"
            label="Donation"
            rules={[{ required: true, message: "Please input donation amount!" }]}
          >
            <SpaceCompact block>
              <FormItem name="donation" noStyle>
                <InputNumber style={{ width: "100%" }} />
              </FormItem>
              <FormItem name="currency" noStyle>
                <Select style={{ width: 70 }} options={donationOptions} />
              </FormItem>
            </SpaceCompact>
          </FormItem>

          <FormItem
            name="website"
            label="Website"
            rules={[{ required: true, message: "Please input website!" }]}
          >
            <AutoComplete
              placeholder="website"
              options={websiteOptions()}
              onChange={onWebsiteChange}
            />
          </FormItem>

          <FormItem
            name="intro"
            label="Intro"
            rules={[{ required: true, message: "Please input Intro" }]}
          >
            <TextArea showCount maxLength={100} />
          </FormItem>

          <FormItem
            name="gender"
            required
            label="Gender"
            rules={[{ required: true, message: "Please select your gender" }]}
          >
            <Select placeholder="Please select gender!" options={genderOptions} />
          </FormItem>

          <FormItem
            label="Captcha"
            extra="We must make sure that your are a human."
          >
            <Row gutter={8}>
              <Col span={12}>
                <FormItem
                  name="captcha"
                  noStyle
                  rules={[{ required: true, message: "Please input the captcha you got!" }]}
                >
                  <Input />
                </FormItem>
              </Col>
              <Col span={12}>
                <Button>Get captcha</Button>
              </Col>
            </Row>
          </FormItem>

          <FormItem
            name="agreement"
            wrapperCol={{ span: 16, offset: 8 }}
          >
            <Checkbox>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text>I have read the </Text>
                <TypographyLink>agreement</TypographyLink>
              </View>
            </Checkbox>
          </FormItem>

          <FormItem wrapperCol={{ span: 16, offset: 8 }}>
            <Button type="primary" htmlType="submit">
              Register
            </Button>
          </FormItem>
        </Form>
      );
    },
  },

  // 31. advanced-search
  {
    id: "form-demo-advanced-search",
    title: {
      zh: "高级搜索",
      en: "Advanced search",
    },
    description: {
      zh: "可展开的高级搜索表单。",
      en: "Advanced search form with expand/collapse.",
    },
    code: `import { computed, signal, Text, View } from "nsh";
import { Button, Col, Form, FormItem, Icon, Input, Row, Select, Space, useForm, useToken } from "nui";

const [form] = useForm();
const expand = signal(false);
const indices = computed(() => Array.from({ length: expand() ? 10 : 6 }, (_, i) => i + 1));`,
    render: () => {
      const { token } = useToken();
      const [form] = useForm();
      const expand = signal(false);
      const indices = computed(() => Array.from({ length: expand() ? 10 : 6 }, (_, i) => i + 1));

      const selectOptions = [
        {
          value: "1",
          label: "longlonglonglonglonglonglonglonglonglonglonglonglonglonglonglong",
        },
        { value: "2", label: "222" },
      ];

      return (
        <View>
          <Form
            form={form}
            name="advanced_search"
            style={{
              backgroundColor: token().colorFillAlter,
              borderRadius: 8,
              padding: 24,
            }}
            onFinish={(values) => console.log("Received values of form:", values)}
          >
            <Row gutter={24}>
              <Each of={indices()} key={(i) => i}>
                {(i) => (
                  <Col span={8}>
                    <If
                      when={i() % 3 !== 1}
                      else={
                        <FormItem
                          name={`field-${i() - 1}`}
                          label={`Field ${i() - 1}`}
                          rules={[{ required: true, message: "Select something!" }]}
                        >
                          <Select options={selectOptions} placeholder="Select" />
                        </FormItem>
                      }
                    >
                      <FormItem
                        name={`field-${i() - 1}`}
                        label={`Field ${i() - 1}`}
                        rules={[{ required: true, message: "Input something!" }]}
                      >
                        <Input placeholder="placeholder" />
                      </FormItem>
                    </If>
                  </Col>
                )}
              </Each>
            </Row>

            <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
              <Space size="small">
                <Button type="primary" htmlType="submit">
                  Search
                </Button>
                <Button htmlType="button" onPress={() => form.resetFields()}>
                  Clear
                </Button>
                <Button
                  type="link"
                  size="small"
                  icon={<Icon name="down" size={12} rotate={expand() ? 180 : 0} />}
                  onPress={() => expand.set(!expand())}
                >
                  {expand() ? "Collapse" : "Expand"}
                </Button>
              </Space>
            </View>
          </Form>

          <View
            style={{
              height: 200,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: token().colorFillAlter,
              borderRadius: 8,
              marginTop: 16,
            }}
          >
            <Text style={{ color: token().colorTextSecondary }}>Search Result List</Text>
          </View>
        </View>
      );
    },
  },

  // 32. form-in-modal
  {
    id: "form-demo-form-in-modal",
    title: {
      zh: "弹窗表单",
      en: "Form in Modal to Create",
    },
    description: {
      zh: "在弹窗中使用表单。",
      en: "Use form inside modal.",
    },
    code: `import { signal, View } from "nsh";
import { Button, Form, FormItem, Input, Modal, Radio, RadioGroup, Space, TextArea, useForm } from "nui";

const [form] = useForm();
const open = signal(false);
const formValues = signal<Record<string, unknown> | undefined>(undefined);

<View>
  <Space orientation="vertical" style={{ width: "100%" }}>
    <Button type="primary" onPress={() => { form.resetFields(); open.set(true); }}>New Collection</Button>
  </Space>
  <Modal open={open()} title="Create a new collection" okText="Create" cancelText="Cancel" destroyOnHidden onCancel={() => open.set(false)} onOk={() => form.submit()}>
    <Form form={form} layout="vertical" name="form_in_modal" initialValues={{ title: "", description: "", modifier: "public" }} onFinish={(values) => { formValues.set(values); open.set(false); }}>
      <FormItem name="title" label="Title" rules={[{ required: true, message: "Please input the title of collection!" }]}>
        <Input />
      </FormItem>
      <FormItem name="description" label="Description"><TextArea /></FormItem>
      <FormItem name="modifier">
        <RadioGroup>
          <Radio value="public">Public</Radio>
          <Radio value="private">Private</Radio>
        </RadioGroup>
      </FormItem>
    </Form>
  </Modal>
</View>`,
    render: () => {
      interface Values {
        title?: string;
        description?: string;
        modifier?: string;
      }
      const [form] = useForm<Values>();
      const open = signal(false);
      const formValues = signal<Values | undefined>(undefined);

      const showModal = () => {
        form.resetFields();
        form.setFieldsValue({ title: "", description: "", modifier: "public" });
        open.set(true);
      };

      const handleCreate = (values: Values) => {
        console.log("Received values of form: ", values);
        formValues.set(values);
        open.set(false);
      };

      return (
        <View>
          <Space orientation="vertical" style={{ width: "100%" }}>
            <Button type="primary" onPress={showModal}>
              New Collection
            </Button>
            <If when={formValues() !== undefined}>
              <CodeBlock text={JSON.stringify(formValues(), null, 2)} />
            </If>
          </Space>

          <Modal
            open={open()}
            title="Create a new collection"
            okText="Create"
            cancelText="Cancel"
            destroyOnHidden
            onCancel={() => {
              open.set(false);
              form.resetFields();
            }}
            onOk={() => form.submit()}
          >
            <Form
              form={form}
              layout="vertical"
              name="form_in_modal"
              initialValues={{ title: "", description: "", modifier: "public" }}
              onFinish={handleCreate}
            >
              <FormItem
                name="title"
                label="Title"
                rules={[{ required: true, message: "Please input the title of collection!" }]}
              >
                <Input />
              </FormItem>
              <FormItem name="description" label="Description">
                <TextArea />
              </FormItem>
              <FormItem name="modifier">
                <RadioGroup>
                  <Radio value="public">Public</Radio>
                  <Radio value="private">Private</Radio>
                </RadioGroup>
              </FormItem>
            </Form>
          </Modal>
        </View>
      );
    },
  },

  // 33. time-related-controls
  {
    id: "form-demo-time-related-controls",
    title: {
      zh: "时间相关控件",
      en: "Time-related Controls",
    },
    description: {
      zh: "时间相关控件校验与提交。",
      en: "Time-related controls with validation and submit.",
    },
    code: `import { Button, DatePicker, DateRangePicker, Form, FormItem, formatDate, formatTime, TimePicker, type Rule } from "nui";

const itemRules: Rule[] = [{ type: "object", required: true, message: "Please select time!" }];
const rangeRules: Rule[] = [{ type: "array", required: true, message: "Please select time!" }];

<Form name="time_related_controls" labelCol={{ span: 8 }} wrapperCol={{ span: 16 }} style={{ maxWidth: 600 }} onFinish={(values) => {
  const rv = (values.rangePicker as Date[] | undefined) ?? [];
  const rtv = (values.rangeTimePicker as Date[] | undefined) ?? [];
  console.log({
    datePicker: values.datePicker ? formatDate(values.datePicker as Date, "YYYY-MM-DD") : undefined,
    dateTimePicker: values.dateTimePicker ? formatDate(values.dateTimePicker as Date, "YYYY-MM-DD HH:mm:ss") : undefined,
    monthPicker: values.monthPicker ? formatDate(values.monthPicker as Date, "YYYY-MM") : undefined,
    rangePicker: rv.map((v) => formatDate(v, "YYYY-MM-DD")),
    rangeTimePicker: rtv.map((v) => formatDate(v, "YYYY-MM-DD HH:mm:ss")),
    timePicker: values.timePicker ? formatTime(values.timePicker as Date, "HH:mm:ss") : undefined,
  });
}}>
  <FormItem name="datePicker" label="DatePicker" rules={itemRules}><DatePicker style={{ width: "100%" }} /></FormItem>
  <FormItem name="dateTimePicker" label="DatePicker[showTime]" rules={itemRules}><DatePicker showTime format="YYYY-MM-DD HH:mm:ss" style={{ width: "100%" }} /></FormItem>
  <FormItem name="monthPicker" label="MonthPicker" rules={itemRules}><DatePicker picker="month" style={{ width: "100%" }} /></FormItem>
  <FormItem name="rangePicker" label="RangePicker" rules={rangeRules}><DateRangePicker style={{ width: "100%" }} /></FormItem>
  <FormItem name="rangeTimePicker" label="RangePicker[showTime]" rules={rangeRules}><DateRangePicker showTime format="YYYY-MM-DD HH:mm:ss" style={{ width: "100%" }} /></FormItem>
  <FormItem name="timePicker" label="TimePicker" rules={itemRules}><TimePicker style={{ width: "100%" }} /></FormItem>
  <FormItem wrapperCol={{ span: 16, offset: 8 }}><Button type="primary" htmlType="submit">Submit</Button></FormItem>
</Form>`,
    render: () => {
      const itemRules: Rule[] = [
        { type: "object", required: true, message: "Please select time!" },
      ];
      const rangeRules: Rule[] = [
        { type: "array", required: true, message: "Please select time!" },
      ];
      const handleFinish = (values: Record<string, unknown>) => {
        const rangeValue = (values.rangePicker as Date[] | undefined) ?? [];
        const rangeTimeValue = (values.rangeTimePicker as Date[] | undefined) ?? [];
        const result = {
          datePicker: values.datePicker
            ? formatDate(values.datePicker as Date, "YYYY-MM-DD")
            : undefined,
          dateTimePicker: values.dateTimePicker
            ? formatDate(values.dateTimePicker as Date, "YYYY-MM-DD HH:mm:ss")
            : undefined,
          monthPicker: values.monthPicker
            ? formatDate(values.monthPicker as Date, "YYYY-MM")
            : undefined,
          rangePicker: rangeValue.map((v) => formatDate(v, "YYYY-MM-DD")),
          rangeTimePicker: rangeTimeValue.map((v) => formatDate(v, "YYYY-MM-DD HH:mm:ss")),
          timePicker: values.timePicker
            ? formatTime(values.timePicker as Date, "HH:mm:ss")
            : undefined,
        };
        console.log("Received values of form: ", result);
        message.success("Submitted time values!");
      };
      return (
        <Form
          name="time_related_controls"
          labelCol={{ span: 8 }}
          wrapperCol={{ span: 16 }}
          style={{ maxWidth: 600 }}
          onFinish={handleFinish}
        >
          <FormItem name="datePicker" label="DatePicker" rules={itemRules}>
            <DatePicker style={{ width: "100%" }} />
          </FormItem>
          <FormItem
            name="dateTimePicker"
            label="DatePicker[showTime]"
            rules={itemRules}
          >
            <DatePicker
              showTime
              format="YYYY-MM-DD HH:mm:ss"
              style={{ width: "100%" }}
            />
          </FormItem>
          <FormItem name="monthPicker" label="MonthPicker" rules={itemRules}>
            <DatePicker picker="month" style={{ width: "100%" }} />
          </FormItem>
          <FormItem name="rangePicker" label="RangePicker" rules={rangeRules}>
            <DateRangePicker style={{ width: "100%" }} />
          </FormItem>
          <FormItem
            name="rangeTimePicker"
            label="RangePicker[showTime]"
            rules={rangeRules}
          >
            <DateRangePicker
              showTime
              format="YYYY-MM-DD HH:mm:ss"
              style={{ width: "100%" }}
            />
          </FormItem>
          <FormItem name="timePicker" label="TimePicker" rules={itemRules}>
            <TimePicker style={{ width: "100%" }} />
          </FormItem>
          <FormItem wrapperCol={{ span: 16, offset: 8 }}>
            <Button type="primary" htmlType="submit">
              Submit
            </Button>
          </FormItem>
        </Form>
      );
    },
  },

  // 34. without-form-create
  {
    id: "form-demo-without-form-create",
    title: {
      zh: "手动处理表单数据",
      en: "Handle Form Data Manually",
    },
    description: {
      zh: "手动控制校验状态。",
      en: "Handle validation manually without form binding.",
    },
    code: `import { signal } from "nsh";
import { Form, FormItem, InputNumber, type ValidateStatus } from "nui";

const tips = "A prime is a natural number greater than 1 that has no positive divisors other than 1 and itself.";
const value = signal(11);
const validateStatus = signal<ValidateStatus>("success");
const errorMsg = signal<string | null>(null);

const handleChange = (v: number | string | null) => {
  const num = Number(v ?? 0);
  value.set(num);
  if (num === 11) {
    validateStatus.set("success");
    errorMsg.set(null);
  } else {
    validateStatus.set("error");
    errorMsg.set("The prime between 8 and 12 is 11!");
  }
};

<Form style={{ maxWidth: 600 }}>
  <FormItem labelCol={{ span: 7 }} wrapperCol={{ span: 12 }} label="Prime between 8 & 12" validateStatus={validateStatus()} help={errorMsg() || tips}>
    <InputNumber min={8} max={12} value={value()} onChange={handleChange} />
  </FormItem>
</Form>`,
    render: () => {
      const tips =
        "A prime is a natural number greater than 1 that has no positive divisors other than 1 and itself.";
      const value = signal(11);
      const validateStatus = signal<ValidateStatus>("success");
      const errorMsg = signal<string | null>(null);

      const handleChange = (v: number | string | null) => {
        const num = Number(v ?? 0);
        value.set(num);
        if (num === 11) {
          validateStatus.set("success");
          errorMsg.set(null);
        } else {
          validateStatus.set("error");
          errorMsg.set("The prime between 8 and 12 is 11!");
        }
      };

      return (
        <Form style={{ maxWidth: 600 }}>
          <FormItem
            labelCol={{ span: 7 }}
            wrapperCol={{ span: 12 }}
            label="Prime between 8 & 12"
            validateStatus={validateStatus()}
            help={errorMsg() || tips}
          >
            <InputNumber min={8} max={12} value={value()} onChange={handleChange} />
          </FormItem>
        </Form>
      );
    },
  },

  // 35. validate-static
  {
    id: "form-demo-validate-static",
    title: {
      zh: "自定义校验展示",
      en: "Customized Validation",
    },
    description: {
      zh: "自定义校验状态展示。",
      en: "Custom validation status display.",
    },
    code: `import { DatePicker, Form, FormItem, Icon, Input, InputNumber, Select, TextArea } from "nui";

<Form labelCol={{ span: 6 }} wrapperCol={{ span: 14 }} style={{ maxWidth: 600 }}>
  <FormItem label="Fail" validateStatus="error" help="Should be combination of numbers & alphabets">
    <Input placeholder="unavailable choice" />
  </FormItem>
  <FormItem label="Warning" validateStatus="warning">
    <Input prefix={<Icon name="smile" size={14} />} placeholder="Warning" />
  </FormItem>
  <FormItem label="Validating" hasFeedback validateStatus="validating" help="The information is being validated...">
    <Input placeholder="I'm the content is being validated" />
  </FormItem>
  <FormItem label="Success" hasFeedback validateStatus="success">
    <Input placeholder="I'm the content" />
  </FormItem>
  <FormItem label="Error" hasFeedback validateStatus="error">
    <DatePicker style={{ width: "100%" }} />
  </FormItem>
  <FormItem label="Warning" hasFeedback validateStatus="warning">
    <Select placeholder="I'm Select" options={[{ label: "Option 1", value: "1" }, { label: "Option 2", value: "2" }]} />
  </FormItem>
  <FormItem label="Success" hasFeedback validateStatus="success">
    <InputNumber style={{ width: "100%" }} />
  </FormItem>
  <FormItem label="Fail" validateStatus="error" hasFeedback>
    <TextArea allowClear showCount />
  </FormItem>
</Form>`,
    render: () => (
      <Form labelCol={{ span: 6 }} wrapperCol={{ span: 14 }} style={{ maxWidth: 600 }}>
        <FormItem
          label="Fail"
          validateStatus="error"
          help="Should be combination of numbers & alphabets"
        >
          <Input placeholder="unavailable choice" />
        </FormItem>

        <FormItem label="Warning" validateStatus="warning">
          <Input prefix={<Icon name="smile" size={14} />} placeholder="Warning" />
        </FormItem>

        <FormItem
          label="Validating"
          hasFeedback
          validateStatus="validating"
          help="The information is being validated..."
        >
          <Input placeholder="I'm the content is being validated" />
        </FormItem>

        <FormItem label="Success" hasFeedback validateStatus="success">
          <Input placeholder="I'm the content" />
        </FormItem>

        <FormItem label="Error" hasFeedback validateStatus="error">
          <DatePicker style={{ width: "100%" }} />
        </FormItem>

        <FormItem label="Warning" hasFeedback validateStatus="warning">
          <Select
            placeholder="I'm Select"
            options={[
              { label: "Option 1", value: "1" },
              { label: "Option 2", value: "2" },
            ]}
          />
        </FormItem>

        <FormItem label="Success" hasFeedback validateStatus="success">
          <InputNumber style={{ width: "100%" }} />
        </FormItem>

        <FormItem label="Fail" validateStatus="error" hasFeedback>
          <TextArea allowClear showCount />
        </FormItem>
      </Form>
    ),
  },

  // 36. dynamic-rule
  {
    id: "form-demo-dynamic-rule",
    title: {
      zh: "动态规则",
      en: "Dynamic Rules",
    },
    description: {
      zh: "根据状态动态切换校验规则。",
      en: "Toggle validation rules dynamically.",
    },
    code: `import { signal } from "nsh";
import { Button, Checkbox, Form, FormItem, Input, useForm } from "nui";

const [form] = useForm();
const checkNick = signal(false);

<Form form={form} name="dynamic_rule" style={{ maxWidth: 600 }}>
  <FormItem labelCol={{ span: 4 }} wrapperCol={{ span: 8 }} name="username" label="Name" rules={[{ required: true, message: "Please input your name" }]}>
    <Input placeholder="Please input your name" />
  </FormItem>
  <FormItem labelCol={{ span: 4 }} wrapperCol={{ span: 8 }} name="nickname" label="Nickname" rules={[{ required: checkNick(), message: "Please input your nickname" }]}>
    <Input placeholder="Please input your nickname" />
  </FormItem>
  <FormItem wrapperCol={{ span: 8, offset: 4 }}>
    <Checkbox checked={checkNick()} onChange={(e) => { checkNick.set(e.target.checked); queueMicrotask(() => void form.validateFields(["nickname"]).catch(() => {})); }}>
      Nickname is required
    </Checkbox>
  </FormItem>
  <FormItem wrapperCol={{ span: 8, offset: 4 }}>
    <Button type="primary" onPress={() => void form.validateFields().catch(() => {})}>Check</Button>
  </FormItem>
</Form>`,
    render: () => {
      const [form] = useForm();
      const checkNick = signal(false);

      const handleCheck = async () => {
        try {
          const values = await form.validateFields();
          console.log("Success:", values);
          message.success("All checks passed!");
        } catch (errorInfo) {
          console.log("Failed:", errorInfo);
        }
      };

      return (
        <Form
          form={form}
          name="dynamic_rule"
          initialValues={{ username: "", nickname: "" }}
          style={{ maxWidth: 600 }}
        >
          <FormItem
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 8 }}
            name="username"
            label="Name"
            rules={[{ required: true, message: "Please input your name" }]}
          >
            <Input placeholder="Please input your name" />
          </FormItem>
          <FormItem
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 8 }}
            name="nickname"
            label="Nickname"
            rules={[{ required: checkNick(), message: "Please input your nickname" }]}
          >
            <Input placeholder="Please input your nickname" />
          </FormItem>
          <FormItem wrapperCol={{ span: 8, offset: 4 }}>
            <Checkbox
              checked={checkNick()}
              onChange={(e) => {
                checkNick.set(e.target.checked);
                queueMicrotask(() => {
                  void form.validateFields(["nickname"]).catch(() => {});
                });
              }}
            >
              Nickname is required
            </Checkbox>
          </FormItem>
          <FormItem wrapperCol={{ span: 8, offset: 4 }}>
            <Button type="primary" onPress={() => void handleCheck()}>
              Check
            </Button>
          </FormItem>
        </Form>
      );
    },
  },

  // 37. form-dependencies
  {
    id: "form-demo-form-dependencies",
    title: {
      zh: "字段依赖",
      en: "Dependencies",
    },
    description: {
      zh: "字段之间的依赖校验。",
      en: "Validate fields based on other field values.",
    },
    code: `import { computed, Text, View } from "nsh";
import { Alert, Form, FormItem, Input, useForm, useWatch, type Rule } from "nui";

const [form] = useForm();
const password = useWatch("password", form);
const password2 = useWatch("password2", form);
const confirmRules: Rule[] = [
  { required: true },
  ({ getFieldValue }) => ({
    validator(_rule, value) {
      if (!value || getFieldValue("password") === value) return Promise.resolve();
      return Promise.reject(new Error("The new password that you entered do not match!"));
    },
  }),
];

<Form form={form} name="dependencies" layout="vertical" style={{ maxWidth: 600 }}>
  <Alert title="Try modify \`Password2\` and then modify \`Password\`" type="info" showIcon />
  <FormItem label="Password" name="password" rules={[{ required: true }]}><Input /></FormItem>
  <FormItem label="Confirm Password" name="password2" dependencies={["password"]} rules={confirmRules}><Input /></FormItem>
</Form>`,
    render: () => {
      const [form] = useForm();
      const password = useWatch("password", form);
      const password2 = useWatch("password2", form);
      const modelView = computed(() => ({
        password: password() ?? "",
        password2: password2() ?? "",
      }));

      const confirmRules: Rule[] = [
        { required: true },
        ({ getFieldValue }) => ({
          validator(_rule, value) {
            if (!value || getFieldValue("password") === value) {
              return Promise.resolve();
            }
            return Promise.reject(
              new Error("The new password that you entered do not match!"),
            );
          },
        }),
      ];

      return (
        <Form
          form={form}
          name="dependencies"
          initialValues={{ password: "", password2: "" }}
          style={{ maxWidth: 600 }}
          layout="vertical"
        >
          <View style={{ marginBottom: 16 }}>
            <Alert
              title="Try modify `Password2` and then modify `Password`"
              type="info"
              showIcon
            />
          </View>

          <FormItem label="Password" name="password" rules={[{ required: true }]}>
            <Input />
          </FormItem>

          <FormItem
            label="Confirm Password"
            name="password2"
            dependencies={["password"]}
            rules={confirmRules}
          >
            <Input />
          </FormItem>

          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 13 }}>Only update when password2 changed:</Text>
            <CodeBlock text={JSON.stringify(modelView(), null, 2)} />
          </View>
        </Form>
      );
    },
  },

  // 38. getValueProps-normalize
  {
    id: "form-demo-getValueProps-normalize",
    title: {
      zh: "值转换",
      en: "getValueProps + normalize",
    },
    description: {
      zh: "使用计算属性进行值转换。",
      en: "Transform values with computed getters/setters.",
    },
    code: `import { Button, DatePicker, Form, FormItem } from "nui";

const dateTimestamp = new Date(2024, 0, 1).getTime();

<Form
  name="getValueProps"
  initialValues={{ date: String(dateTimestamp) }}
  labelCol={{ span: 8 }}
  wrapperCol={{ span: 16 }}
  style={{ maxWidth: 600 }}
  onFinish={(values) => console.log("Success:", values)}
>
  <FormItem label="Date" name="date" rules={[{ required: true }]}>
    {(ctx) => (
      <DatePicker
        value={ctx.value ? new Date(Number(ctx.value)) : null}
        onChange={(d) => ctx.onChange(d ? String(d.getTime()) : "")}
        style={{ width: "100%" }}
      />
    )}
  </FormItem>
  <FormItem wrapperCol={{ span: 16, offset: 8 }}>
    <Button type="primary" htmlType="submit">Submit</Button>
  </FormItem>
</Form>`,
    render: () => {
      const dateTimestamp = new Date(2024, 0, 1).getTime();
      const submitted = signal<string>("");
      return (
        <View style={{ gap: 12 }}>
          <Form
            name="getValueProps"
            initialValues={{ date: String(dateTimestamp) }}
            labelCol={{ span: 8 }}
            wrapperCol={{ span: 16 }}
            style={{ maxWidth: 600 }}
            onFinish={(values) => {
              console.log("Success:", values);
              submitted.set(JSON.stringify(values, null, 2));
            }}
          >
            <FormItem label="Date" name="date" rules={[{ required: true }]}>
              {(ctx) => (
                <DatePicker
                  value={ctx.value ? new Date(Number(ctx.value)) : null}
                  onChange={(d) => ctx.onChange(d ? String(d.getTime()) : "")}
                  style={{ width: "100%" }}
                />
              )}
            </FormItem>

            <FormItem wrapperCol={{ span: 16, offset: 8 }}>
              <Button type="primary" htmlType="submit">
                Submit
              </Button>
            </FormItem>
          </Form>
          <If when={Boolean(submitted())}>
            <CodeBlock text={submitted()} />
          </If>
        </View>
      );
    },
  },

  // 39. validate-scroll-to-field
  {
    id: "form-demo-validate-scroll-to-field",
    title: {
      zh: "滑动到错误字段",
      en: "Slide to error field",
    },
    description: {
      zh: "校验失败时/手动滚动到错误字段。",
      en: "When validation fails or manually scroll to the error field.",
    },
    code: `import { Scroll } from "nsh";
import { Button, Flex, Form, FormItem, Input, Select, TextArea, useForm } from "nui";

const [form] = useForm();

<Scroll style={{ maxHeight: 320 }}>
  <Form form={form} scrollToFirstError={{ block: "end" }} style={{ paddingVertical: 16 }} labelCol={{ span: 6 }} wrapperCol={{ span: 14 }}>
    <FormItem wrapperCol={{ span: 14, offset: 6 }}>
      <Button onPress={() => form.scrollToField("bio")}>Scroll to Bio</Button>
    </FormItem>
    <FormItem name="username" label="Username" rules={[{ required: true }]}><Input /></FormItem>
    <FormItem label="Occupation" name="occupation">
      <Select options={[{ label: "Designer", value: "designer" }, { label: "Developer", value: "developer" }, { label: "Product Manager", value: "product-manager" }]} />
    </FormItem>
    <FormItem label="Motto" name="motto"><TextArea rows={4} /></FormItem>
    <FormItem label="Bio" name="bio" rules={[{ required: true }]}><TextArea rows={6} /></FormItem>
    <FormItem wrapperCol={{ span: 14, offset: 6 }}>
      <Flex gap="small">
        <Button type="primary" htmlType="submit">Submit</Button>
        <Button danger onPress={() => form.resetFields()}>Reset</Button>
      </Flex>
    </FormItem>
  </Form>
</Scroll>`,
    render: () => {
      const [form] = useForm();
      return (
        <Scroll style={{ maxHeight: 320 }}>
          <Form
            form={form}
            initialValues={{ username: "", occupation: undefined, motto: "", bio: "" }}
            scrollToFirstError={{ block: "end" }}
            style={{ paddingVertical: 16 }}
            labelCol={{ span: 6 }}
            wrapperCol={{ span: 14 }}
          >
            <FormItem wrapperCol={{ span: 14, offset: 6 }}>
              <Button onPress={() => form.scrollToField("bio")}>Scroll to Bio</Button>
            </FormItem>
            <FormItem name="username" label="Username" rules={[{ required: true }]}>
              <Input />
            </FormItem>
            <FormItem label="Occupation" name="occupation">
              <Select
                options={[
                  { label: "Designer", value: "designer" },
                  { label: "Developer", value: "developer" },
                  { label: "Product Manager", value: "product-manager" },
                ]}
              />
            </FormItem>
            <FormItem label="Motto" name="motto">
              <TextArea rows={4} />
            </FormItem>
            <FormItem label="Bio" name="bio" rules={[{ required: true }]}>
              <TextArea rows={6} />
            </FormItem>
            <FormItem wrapperCol={{ span: 14, offset: 6 }}>
              <Flex gap="small">
                <Button type="primary" htmlType="submit">
                  Submit
                </Button>
                <Button danger onPress={() => form.resetFields()}>
                  Reset
                </Button>
              </Flex>
            </FormItem>
          </Form>
        </Scroll>
      );
    },
  },

  // 40. validate-other
  {
    id: "form-demo-validate-other",
    title: {
      zh: "其他表单控件",
      en: "Other Form Controls",
    },
    description: {
      zh: "其他类型控件的校验示例。",
      en: "Validation with other form controls.",
    },
    code: `import { Text, View } from "nsh";
import { Button, CheckboxGroup, Form, FormItem, InputNumber, Radio, RadioButton, RadioGroup, Rate, Select, Slider, Switch } from "nui";

<Form
  name="validate_other"
  labelCol={{ span: 6 }}
  wrapperCol={{ span: 14 }}
  initialValues={{ inputNumber: 3, switch: false, slider: 30, radioGroup: "a", radioButton: "a", checkboxGroup: ["A", "B"], rate: 3.5 }}
  style={{ maxWidth: 600 }}
>
  <FormItem label="Plain Text"><Text>China</Text></FormItem>
  <FormItem name="select" label="Select" hasFeedback rules={[{ required: true, message: "Please select your country!" }]}>
    <Select placeholder="Please select a country" options={[{ label: "China", value: "china" }, { label: "U.S.A", value: "usa" }]} />
  </FormItem>
  <FormItem name="selectMultiple" label="Select[multiple]" rules={[{ required: true, message: "Please select your favourite colors!", type: "array" }]}>
    <Select mode="multiple" placeholder="Please select favourite colors" options={[{ label: "Red", value: "red" }, { label: "Green", value: "green" }, { label: "Blue", value: "blue" }]} />
  </FormItem>
  <FormItem label="InputNumber">
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <FormItem name="inputNumber" noStyle><InputNumber min={1} max={10} /></FormItem>
      <Text>machines</Text>
    </View>
  </FormItem>
  <FormItem name="switch" label="Switch"><Switch /></FormItem>
  <FormItem name="slider" label="Slider"><Slider marks={{ 0: "A", 20: "B", 40: "C", 60: "D", 80: "E", 100: "F" }} /></FormItem>
  <FormItem name="radioGroup" label="Radio.Group">
    <RadioGroup><Radio value="a">item 1</Radio><Radio value="b">item 2</Radio><Radio value="c">item 3</Radio></RadioGroup>
  </FormItem>
  <FormItem name="radioButton" label="Radio.Button" rules={[{ required: true, message: "Please pick an item!" }]}>
    <RadioGroup><RadioButton value="a">item 1</RadioButton><RadioButton value="b">item 2</RadioButton><RadioButton value="c">item 3</RadioButton></RadioGroup>
  </FormItem>
  <FormItem name="checkboxGroup" label="Checkbox.Group">
    <CheckboxGroup options={[{ label: "A", value: "A" }, { label: "B", value: "B", disabled: true }, { label: "C", value: "C" }, { label: "D", value: "D" }, { label: "E", value: "E" }, { label: "F", value: "F" }]} />
  </FormItem>
  <FormItem name="rate" label="Rate"><Rate allowHalf /></FormItem>
  <FormItem wrapperCol={{ span: 14, offset: 6 }}><Button type="primary" htmlType="submit">Submit</Button></FormItem>
</Form>`,
    render: () => {
      const selectOptions = [
        { label: "China", value: "china" },
        { label: "U.S.A", value: "usa" },
      ];
      const colorOptions = [
        { label: "Red", value: "red" },
        { label: "Green", value: "green" },
        { label: "Blue", value: "blue" },
      ];
      const checkboxOptions = [
        { label: "A", value: "A" },
        { label: "B", value: "B", disabled: true },
        { label: "C", value: "C" },
        { label: "D", value: "D" },
        { label: "E", value: "E" },
        { label: "F", value: "F" },
      ];
      return (
        <Form
          name="validate_other"
          initialValues={{
            select: undefined,
            selectMultiple: [],
            inputNumber: 3,
            switch: false,
            slider: 30,
            radioGroup: "a",
            radioButton: "a",
            checkboxGroup: ["A", "B"],
            rate: 3.5,
          }}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 14 }}
          style={{ maxWidth: 600 }}
          onFinish={(values) => console.log("Received values of form: ", values)}
        >
          <FormItem label="Plain Text">
            <Text>China</Text>
          </FormItem>

          <FormItem
            name="select"
            label="Select"
            hasFeedback
            rules={[{ required: true, message: "Please select your country!" }]}
          >
            <Select placeholder="Please select a country" options={selectOptions} />
          </FormItem>

          <FormItem
            name="selectMultiple"
            label="Select[multiple]"
            rules={[
              {
                required: true,
                message: "Please select your favourite colors!",
                type: "array",
              },
            ]}
          >
            <Select
              mode="multiple"
              placeholder="Please select favourite colors"
              options={colorOptions}
            />
          </FormItem>

          <FormItem label="InputNumber">
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <FormItem name="inputNumber" noStyle>
                <InputNumber min={1} max={10} />
              </FormItem>
              <Text>machines</Text>
            </View>
          </FormItem>

          <FormItem name="switch" label="Switch">
            <Switch />
          </FormItem>

          <FormItem name="slider" label="Slider">
            <Slider
              marks={{ 0: "A", 20: "B", 40: "C", 60: "D", 80: "E", 100: "F" }}
            />
          </FormItem>

          <FormItem name="radioGroup" label="Radio.Group">
            <RadioGroup>
              <Radio value="a">item 1</Radio>
              <Radio value="b">item 2</Radio>
              <Radio value="c">item 3</Radio>
            </RadioGroup>
          </FormItem>

          <FormItem
            name="radioButton"
            label="Radio.Button"
            rules={[{ required: true, message: "Please pick an item!" }]}
          >
            <RadioGroup>
              <RadioButton value="a">item 1</RadioButton>
              <RadioButton value="b">item 2</RadioButton>
              <RadioButton value="c">item 3</RadioButton>
            </RadioGroup>
          </FormItem>

          <FormItem name="checkboxGroup" label="Checkbox.Group">
            <CheckboxGroup options={checkboxOptions} />
          </FormItem>

          <FormItem name="rate" label="Rate">
            <Rate allowHalf />
          </FormItem>

          <FormItem wrapperCol={{ span: 14, offset: 6 }}>
            <Button type="primary" htmlType="submit">
              Submit
            </Button>
          </FormItem>
        </Form>
      );
    },
  },

  // 41. style-class
  {
    id: "form-demo-style-class",
    title: {
      zh: "自定义语义结构样式",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Form 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Form by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { View } from "nsh";
import { Button, Form, FormItem, Input, Space, useToken, type FormProps } from "nui";

const { token } = useToken();
const rootCardStyle = {
  padding: token().padding,
  maxWidth: 800,
  backgroundColor: token().colorBgContainer,
  borderRadius: token().borderRadius,
  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
};

const stylesObject: FormProps["styles"] = {
  root: rootCardStyle,
  label: { color: "#333", fontWeight: 500 },
  content: { paddingLeft: 12 },
};

const stylesFunction: FormProps["styles"] = (info) => {
  if (info.props.variant === "filled") {
    return {
      root: { ...rootCardStyle, borderWidth: 1, borderColor: "#1677FF" },
      label: { color: "#1677FF" },
      content: { paddingLeft: 12 },
    };
  }
  return { root: rootCardStyle };
};

<View style={{ gap: 24 }}>
  <Form labelCol={{ span: 4 }} wrapperCol={{ span: 20 }} styles={stylesObject}>
    <FormItem label="UserName" name="username" rules={[{ required: true, message: "Please enter username!" }]}>
      <Input placeholder="Please enter username" />
    </FormItem>
    <FormItem label="Email" name="email" rules={[{ required: true, message: "Please enter email!" }]}>
      <Input placeholder="Please enter email" />
    </FormItem>
    <FormItem wrapperCol={{ span: 20, offset: 4 }}>
      <Space>
        <Button type="primary" htmlType="submit">Submit</Button>
        <Button htmlType="reset">Reset</Button>
      </Space>
    </FormItem>
  </Form>
  <Form labelCol={{ span: 4 }} wrapperCol={{ span: 20 }} styles={stylesFunction} variant="filled">
    <FormItem label="UserName" name="username" rules={[{ required: true, message: "Please enter username!" }]}>
      <Input placeholder="Please enter username" />
    </FormItem>
    <FormItem label="Email" name="email" rules={[{ required: true, message: "Please enter email!" }]}>
      <Input placeholder="Please enter email" />
    </FormItem>
    <FormItem wrapperCol={{ span: 20, offset: 4 }}>
      <Space>
        <Button type="primary" htmlType="submit">Submit</Button>
        <Button htmlType="reset">Reset</Button>
      </Space>
    </FormItem>
  </Form>
</View>`,
    render: () => {
      const { token } = useToken();
      const rootCardStyle = () => ({
        padding: token().padding,
        maxWidth: 800,
        backgroundColor: token().colorBgContainer,
        borderRadius: token().borderRadius,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
      });

      const stylesObject: FormProps["styles"] = {
        root: rootCardStyle(),
        label: {
          fontWeight: "500",
        },
        content: {
          paddingLeft: 12,
        },
      };

      const stylesFunction: FormProps["styles"] = (info) => {
        if (info.props.variant === "filled") {
          return {
            root: {
              ...rootCardStyle(),
              borderWidth: 1,
              borderColor: "#1677FF",
            },
            label: {
              paddingRight: 4,
            },
            content: {
              paddingLeft: 12,
            },
          };
        }
        return { root: rootCardStyle() };
      };

      return (
        <View style={{ gap: 24 }}>
          <Form
            initialValues={{ username: "", email: "" }}
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 20 }}
            styles={stylesObject}
          >
            <FormItem
              label="UserName"
              name="username"
              rules={[{ required: true, message: "Please enter username!" }]}
            >
              <Input placeholder="Please enter username" />
            </FormItem>
            <FormItem
              label="Email"
              name="email"
              rules={[{ required: true, message: "Please enter email!" }]}
            >
              <Input placeholder="Please enter email" />
            </FormItem>
            <FormItem wrapperCol={{ span: 20, offset: 4 }}>
              <Space>
                <Button type="primary" htmlType="submit">
                  Submit
                </Button>
                <Button htmlType="reset">Reset</Button>
              </Space>
            </FormItem>
          </Form>

          <Form
            initialValues={{ username: "", email: "" }}
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 20 }}
            styles={stylesFunction}
            variant="filled"
          >
            <FormItem
              label="UserName"
              name="username"
              rules={[{ required: true, message: "Please enter username!" }]}
            >
              <Input placeholder="Please enter username" />
            </FormItem>
            <FormItem
              label="Email"
              name="email"
              rules={[{ required: true, message: "Please enter email!" }]}
            >
              <Input placeholder="Please enter email" />
            </FormItem>
            <FormItem wrapperCol={{ span: 20, offset: 4 }}>
              <Space>
                <Button type="primary" htmlType="submit">
                  Submit
                </Button>
                <Button htmlType="reset">Reset</Button>
              </Space>
            </FormItem>
          </Form>
        </View>
      );
    },
  },
];
