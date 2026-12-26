import { signal, Text, View } from "nsh";
import {
  AutoComplete,
  Button,
  Checkbox,
  Divider,
  Flex,
  Icon,
  Input,
  InputNumber,
  message,
  Radio,
  Rate,
  Select,
  Slider,
  Space,
  Switch,
  Tag,
  useToken,
  type CheckboxChangeEvent,
  type InputNumberValueType,
  type SelectOptionItem,
  type SelectValue,
  type SliderMarks,
  type SliderValue,
} from "nui";
import { t } from "../state";
import type { ComponentDocSpec } from "../types";

export const DATA_ENTRY_A_DOCS: ComponentDocSpec[] = [
  // =========================================================================
  // 1. Input
  // =========================================================================
  {
    name: "input",
    title: "Input",
    subtitle: "输入框",
    category: "data-entry",
    badge: "Text, Password, Search, TextArea & OTP",
    description: {
      zh: "通过鼠标或键盘输入内容，是最基础的表单域的包装。",
      en: "A basic widget for getting the user input is a text field. Keyboard and mouse can be used for providing or changing data.",
    },
    whenToUse: {
      zh: [
        "需要用户输入表单域内容时。",
        "提供组合型输入框，带搜索的输入框，还可以进行大小选择。",
      ],
      en: [
        "A user input in a form field is needed.",
        "A search input is required.",
      ],
    },
    demos: [
      {
        id: "input-basic",
        title: { zh: "基本使用与前缀/后缀", en: "Basic usage & prefix/suffix" },
        description: {
          zh: "基础文本输入、一键清除以及带前缀/后缀图标和前后置标签的组合用法。",
          en: "Basic text input with clear icon, prefix/suffix icons, and addons.",
        },
        code: `const value = signal("");
const site = signal("nui.dev");

<Space direction="vertical" size="middle" style={{ width: "100%" }}>
  <Input
    value={value()}
    allowClear
    placeholder="Username"
    prefix={<Icon name="user" size={14} />}
    onChange={(e) => value.set(e.value)}
  />
  <Input
    value={site()}
    addonBefore="https://"
    addonAfter=".com"
    onChange={(e) => site.set(e.value)}
  />
  <Text>Value: {value() || "-"}</Text>
</Space>`,
        render: () => {
          const { token } = useToken();
          const username = signal("");
          const domain = signal("antdv-next");
          return (
            <View style={{ gap: 12, width: "100%" }}>
              <Input
                value={username()}
                allowClear
                placeholder={t("请输入用户名", "Enter username")}
                prefix={<Icon name="user" size={14} color={token().colorTextDescription} />}
                suffix={<Icon name="info-circle" size={14} color={token().colorTextDescription} />}
                onChange={(e) => username.set(e.value)}
              />
              <Input
                value={domain()}
                addonBefore="https://"
                addonAfter=".com"
                onChange={(e) => domain.set(e.value)}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("当前输入", "Current")}: ${username() || "-"}  |  URL: https://${domain() || "..."}.com`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "input-variants-sizes",
        title: { zh: "形态、尺寸与校验状态", en: "Variants, sizes & status" },
        description: {
          zh: "支持 outlined、filled、borderless、underlined 四种形态，三种尺寸以及 warning/error 状态。",
          en: "Supports outlined, filled, borderless, and underlined variants, three sizes, and validation statuses.",
        },
        code: `<Space direction="vertical" size="small" style={{ width: "100%" }}>
  <Input variant="outlined" placeholder="Outlined" />
  <Input variant="filled" placeholder="Filled" />
  <Input variant="underlined" placeholder="Underlined" />
  <Input variant="borderless" placeholder="Borderless" />
  <Input status="warning" placeholder="Warning status" />
  <Input status="error" placeholder="Error status" />
</Space>`,
        render: () => {
          const size = signal<"small" | "middle" | "large">("middle");
          return (
            <View style={{ gap: 10, width: "100%" }}>
              <Radio.Group
                optionType="button"
                size="small"
                value={size()}
                options={[
                  { label: "Small", value: "small" },
                  { label: "Middle", value: "middle" },
                  { label: "Large", value: "large" },
                ]}
                onChange={(v) => size.set(v as "small" | "middle" | "large")}
              />
              <Input size={size()} variant="outlined" placeholder="Outlined" />
              <Input size={size()} variant="filled" placeholder="Filled" />
              <Input size={size()} variant="underlined" placeholder="Underlined" />
              <Input size={size()} variant="borderless" placeholder="Borderless" />
              <Flex gap={8}>
                <View style={{ flex: 1 }}>
                  <Input size={size()} status="warning" placeholder={t("警告状态", "Warning")} />
                </View>
                <View style={{ flex: 1 }}>
                  <Input size={size()} status="error" placeholder={t("错误状态", "Error")} />
                </View>
              </Flex>
            </View>
          );
        },
      },
      {
        id: "input-password-search",
        title: { zh: "密码框与搜索框", en: "Password & Search" },
        description: {
          zh: "使用 Input.Password 切换密码可见性，使用 Input.Search 触发搜索并显示加载态。",
          en: "Toggle password visibility with Input.Password and run searches with Input.Search.",
        },
        code: `const pwd = signal("");
const loading = signal(false);

<Space direction="vertical" size="middle" style={{ width: "100%" }}>
  <Input.Password value={pwd()} placeholder="Password" onChange={(e) => pwd.set(e.value)} />
  <Input.Search
    placeholder="Search components"
    enterButton="Search"
    loading={loading()}
    allowClear
    onSearch={(val) => message.info("Search: " + val)}
  />
</Space>`,
        render: () => {
          const { token } = useToken();
          const pwd = signal("");
          const loading = signal(false);
          const lastQuery = signal("");
          const handleSearch = (val: string) => {
            lastQuery.set(val);
            loading.set(true);
            setTimeout(() => {
              loading.set(false);
              message.info(`${t("搜索关键词", "Searched")}: ${val || t("(空)", "(empty)")}`);
            }, 600);
          };
          return (
            <View style={{ gap: 12, width: "100%" }}>
              <Input.Password
                value={pwd()}
                placeholder={t("请输入密码", "Enter password")}
                prefix={<Icon name="lock" size={14} color={token().colorTextDescription} />}
                onChange={(e) => pwd.set(e.value)}
              />
              <Input.Search
                placeholder={t("搜索组件名称...", "Search components...")}
                enterButton={t("搜索", "Search")}
                loading={loading()}
                allowClear
                onSearch={handleSearch}
              />
              <If when={lastQuery().length > 0}>
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {`${t("上次搜索", "Last query")}: ${lastQuery()}`}
                </Text>
              </If>
            </View>
          );
        },
      },
      {
        id: "input-textarea-otp",
        title: { zh: "文本域与 OTP 验证码", en: "TextArea & OTP" },
        description: {
          zh: "Input.TextArea 支持自适应高度和字数统计，Input.OTP 用于输入一次性验证码。",
          en: "Input.TextArea supports autoSize and character count; Input.OTP handles verification codes.",
        },
        code: `const bio = signal("");
const otp = signal("123");

<Space direction="vertical" size="middle" style={{ width: "100%" }}>
  <Input.TextArea
    value={bio()}
    showCount
    maxLength={100}
    autoSize={{ minRows: 2, maxRows: 4 }}
    placeholder="Tell us about yourself"
    onChange={(e) => bio.set(e.value)}
  />
  <Input.OTP length={6} value={otp()} onChange={(v) => otp.set(v)} />
</Space>`,
        render: () => {
          const { token } = useToken();
          const bio = signal("");
          const otp = signal("246");
          return (
            <View style={{ gap: 14, width: "100%" }}>
              <Input.TextArea
                value={bio()}
                showCount
                allowClear
                maxLength={100}
                autoSize={{ minRows: 2, maxRows: 4 }}
                placeholder={t("输入多行描述...", "Write a short description...")}
                onChange={(e) => bio.set(e.value)}
              />
              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {`${t("验证码", "OTP Code")}: ${otp() || "-"}`}
                </Text>
                <Input.OTP
                  length={6}
                  value={otp()}
                  separator={(i) => (i === 2 ? <Text style={{ color: token().colorTextDescription }}>-</Text> : <View />)}
                  onChange={(v) => otp.set(v)}
                />
              </View>
            </View>
          );
        },
      },
    ],
    api: [
      {
        name: "value",
        description: { zh: "输入框内容", en: "The input content value" },
        type: "string | number",
      },
      {
        name: "defaultValue",
        description: { zh: "输入框默认内容", en: "The initial input content" },
        type: "string | number",
      },
      {
        name: "size",
        description: { zh: "控件大小", en: "The size of the input box" },
        type: '"large" | "middle" | "small"',
        defaultValue: '"middle"',
      },
      {
        name: "variant",
        description: { zh: "形态变体", en: "Variants of Input" },
        type: '"outlined" | "filled" | "borderless" | "underlined"',
        defaultValue: '"outlined"',
      },
      {
        name: "status",
        description: { zh: "设置校验状态", en: "Set validation status" },
        type: '"" | "warning" | "error"',
      },
      {
        name: "allowClear",
        description: { zh: "可以点击清除图标删除内容", en: "If allow to remove input content with clear icon" },
        type: "boolean | { clearIcon?: JSX.Element }",
        defaultValue: "false",
      },
      {
        name: "prefix / suffix",
        description: { zh: "带有前缀或后缀图标的输入框", en: "Prefix or suffix icon node" },
        type: "JSX.Element",
      },
      {
        name: "showCount",
        description: { zh: "是否展示字数", en: "Whether show text count" },
        type: "boolean | ((info) => JSX.Element)",
        defaultValue: "false",
      },
      {
        name: "onChange",
        description: { zh: "输入框内容变化时的回调", en: "Callback when user input changes" },
        type: "(e: { value: string; target: { value: string } }) => void",
      },
    ],
    semantic: [
      { name: "root", description: { zh: "输入框根容器元素", en: "Root wrapper element" } },
      { name: "prefix", description: { zh: "前缀图标容器", en: "Prefix container" } },
      { name: "suffix", description: { zh: "后缀图标容器", en: "Suffix container" } },
      { name: "clear", description: { zh: "清除按钮容器", en: "Clear button element" } },
      { name: "input", description: { zh: "原生输入文本节点", en: "Underlying text input" } },
      { name: "count", description: { zh: "字数统计元素", en: "Character count indicator" } },
    ],
    tokens: [
      { name: "controlHeight", description: { zh: "默认输入框高度", en: "Default input height" }, type: "number", defaultValue: "32" },
      { name: "colorBgContainer", description: { zh: "输入框背景色", en: "Input container background" }, type: "string", defaultValue: "#ffffff" },
      { name: "colorBorder", description: { zh: "默认边框色", en: "Default border color" }, type: "string", defaultValue: "#d9d9d9" },
      { name: "colorPrimary", description: { zh: "聚焦态主色边框", en: "Focus ring primary color" }, type: "string", defaultValue: "#1677ff" },
      { name: "borderRadius", description: { zh: "输入框圆角", en: "Border radius" }, type: "number", defaultValue: "6" },
    ],
  },

  // =========================================================================
  // 2. InputNumber
  // =========================================================================
  {
    name: "input-number",
    title: "InputNumber",
    subtitle: "数字输入框",
    category: "data-entry",
    badge: "Min/max, step, precision & formatter",
    description: {
      zh: "通过鼠标或键盘，输入范围内的数值。",
      en: "Enter a number within certain range with the mouse or keyboard.",
    },
    whenToUse: {
      zh: ["当需要获取标准数值时。"],
      en: ["When a numeric value needs to be provided."],
    },
    demos: [
      {
        id: "input-number-basic",
        title: { zh: "基本使用", en: "Basic usage" },
        description: {
          zh: "指定最小值、最大值与步长，通过加减按钮或键盘调整数值。",
          en: "Numeric input with min, max, and step controls.",
        },
        code: `const count = signal<InputNumberValueType | null>(3);

<Space align="center">
  <InputNumber min={0} max={100} value={count()} onChange={(v) => count.set(v)} />
  <Button onPress={() => count.set(10)}>Set 10</Button>
</Space>`,
        render: () => {
          const { token } = useToken();
          const count = signal<InputNumberValueType | null>(3);
          return (
            <View style={{ gap: 10 }}>
              <Flex gap={8} align="center" wrap="wrap">
                <InputNumber
                  min={0}
                  max={100}
                  value={count()}
                  onChange={(v) => count.set(v)}
                />
                <Button size="small" onPress={() => count.set(10)}>
                  {t("设为 10", "Set 10")}
                </Button>
                <Button size="small" onPress={() => count.set(null)}>
                  {t("清空", "Clear")}
                </Button>
              </Flex>
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("当前数值", "Value")}: ${count() ?? "-"}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "input-number-format",
        title: { zh: "格式化与小数精度", en: "Formatter & precision" },
        description: {
          zh: "通过 formatter 和 parser 展示货币符号与千分位，使用 precision 控制小数位。",
          en: "Format currency values with formatter/parser and control decimals with precision.",
        },
        code: `const amount = signal<InputNumberValueType | null>(1280.5);

<InputNumber
  value={amount()}
  precision={2}
  step={0.5}
  formatter={(v) => "$ " + String(v ?? "").replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",")}
  parser={(v) => String(v ?? "").replace(/\\$\\s?|(,*)/g, "")}
  style={{ width: 180 }}
  onChange={(v) => amount.set(v)}
/>`,
        render: () => {
          const amount = signal<InputNumberValueType | null>(1280.5);
          const rate = signal<InputNumberValueType | null>(42.5);
          return (
            <Flex gap={12} wrap="wrap" align="center">
              <InputNumber
                value={amount()}
                precision={2}
                step={0.5}
                formatter={(v) => `$ ${String(v ?? "").replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`}
                parser={(v) => String(v ?? "").replace(/\$\s?|(,*)/g, "")}
                style={{ width: 180 }}
                onChange={(v) => amount.set(v)}
              />
              <InputNumber
                value={rate()}
                min={0}
                max={100}
                step={0.5}
                suffix="%"
                style={{ width: 120 }}
                onChange={(v) => rate.set(v)}
              />
            </Flex>
          );
        },
      },
      {
        id: "input-number-states",
        title: { zh: "尺寸、形态与禁用", en: "Sizes, variants & disabled" },
        description: {
          zh: "切换禁用状态，对比不同尺寸与校验状态的样式表现。",
          en: "Toggle disabled state and compare sizes, variants, and error status.",
        },
        code: `const disabled = signal(false);

<Space direction="vertical">
  <Switch checked={disabled()} onChange={(v) => disabled.set(Boolean(v))} />
  <Space>
    <InputNumber size="small" defaultValue={1} disabled={disabled()} />
    <InputNumber size="middle" defaultValue={2} variant="filled" disabled={disabled()} />
    <InputNumber size="large" defaultValue={3} status="error" disabled={disabled()} />
  </Space>
</Space>`,
        render: () => {
          const { token } = useToken();
          const disabled = signal(false);
          return (
            <View style={{ gap: 12 }}>
              <Flex gap={8} align="center">
                <Switch checked={disabled()} onChange={(v) => disabled.set(Boolean(v))} />
                <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                  {t("禁用输入框", "Disabled")}
                </Text>
              </Flex>
              <Flex gap={8} wrap="wrap" align="center">
                <InputNumber size="small" defaultValue={1} disabled={disabled()} style={{ width: 92 }} />
                <InputNumber size="middle" defaultValue={2} variant="filled" disabled={disabled()} style={{ width: 100 }} />
                <InputNumber size="large" defaultValue={3} status="error" disabled={disabled()} style={{ width: 108 }} />
              </Flex>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "value", description: { zh: "当前值", en: "Current value" }, type: "number | string | null" },
      { name: "defaultValue", description: { zh: "初始值", en: "Initial value" }, type: "number | string | null" },
      { name: "min", description: { zh: "最小值", en: "The min value" }, type: "number | string" },
      { name: "max", description: { zh: "最大值", en: "The max value" }, type: "number | string" },
      { name: "step", description: { zh: "每次改变步数", en: "Step increment" }, type: "number | string", defaultValue: "1" },
      { name: "precision", description: { zh: "数值精度", en: "Decimal precision" }, type: "number" },
      { name: "formatter", description: { zh: "指定输入框展示值的格式", en: "Format display value" }, type: "(value, info) => string" },
      { name: "parser", description: { zh: "从 formatter 里转换回数字", en: "Parse back from display value" }, type: "(displayValue) => number | string" },
      { name: "onChange", description: { zh: "变化回调", en: "Callback when value changes" }, type: "(value: number | string | null) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "prefix", description: { zh: "前缀区域", en: "Prefix slot" } },
      { name: "suffix", description: { zh: "后缀区域", en: "Suffix slot" } },
      { name: "input", description: { zh: "数字输入控件", en: "Numeric input element" } },
      { name: "actions", description: { zh: "增减按钮组容器", en: "Step buttons container" } },
      { name: "action", description: { zh: "单个增减按钮", en: "Individual step button" } },
    ],
    tokens: [
      { name: "controlHeight", description: { zh: "默认高度", en: "Default height" }, type: "number", defaultValue: "32" },
      { name: "colorBorder", description: { zh: "边框色", en: "Border color" }, type: "string", defaultValue: "#d9d9d9" },
      { name: "colorBgContainer", description: { zh: "容器背景色", en: "Background color" }, type: "string", defaultValue: "#ffffff" },
      { name: "borderRadius", description: { zh: "圆角大小", en: "Border radius" }, type: "number", defaultValue: "6" },
    ],
  },

  // =========================================================================
  // 3. Checkbox
  // =========================================================================
  {
    name: "checkbox",
    title: "Checkbox",
    subtitle: "多选框",
    category: "data-entry",
    badge: "Single, indeterminate & Checkbox.Group",
    description: {
      zh: "在一组可选项中进行多项选择时使用。",
      en: "Collect user's choices from multiple options.",
    },
    whenToUse: {
      zh: [
        "在一组可选项中进行多项选择时。",
        "单独使用可以表示两种状态之间的切换。",
      ],
      en: [
        "Used for selecting multiple values from several options.",
        "If you use only one checkbox, it is the same as using Switch to toggle between two states.",
      ],
    },
    demos: [
      {
        id: "checkbox-basic",
        title: { zh: "基本用法", en: "Basic usage" },
        description: {
          zh: "最简单的多选框用法，以及禁用态切换。",
          en: "Basic checkbox toggle with disabled state preview.",
        },
        code: `const checked = signal(true);
const disabled = signal(false);

<Space>
  <Checkbox checked={checked()} disabled={disabled()} onChange={(e) => checked.set(e.checked)}>
    Remember me
  </Checkbox>
  <Button size="small" onPress={() => disabled.set(!disabled())}>Toggle Disabled</Button>
</Space>`,
        render: () => {
          const { token } = useToken();
          const checked = signal(true);
          const disabled = signal(false);
          return (
            <View style={{ gap: 10 }}>
              <Flex gap={14} align="center" wrap="wrap">
                <Checkbox
                  checked={checked()}
                  disabled={disabled()}
                  onChange={(e: CheckboxChangeEvent) => checked.set(e.checked)}
                >
                  {t("记住登录状态", "Remember me")}
                </Checkbox>
                <Checkbox checked={false} disabled>
                  {t("禁用未选", "Disabled")}
                </Checkbox>
                <Button size="small" onPress={() => disabled.set(!disabled())}>
                  {disabled() ? t("启用", "Enable") : t("禁用", "Disable")}
                </Button>
              </Flex>
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("当前状态", "Checked")}: ${checked() ? "true" : "false"}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "checkbox-check-all",
        title: { zh: "全选与半选状态", en: "Check all & indeterminate" },
        description: {
          zh: "在实现全选效果时，可以使用 indeterminate 属性展示部分选中的视觉状态。",
          en: "Use the indeterminate prop to indicate partial selection in a Checkbox.Group.",
        },
        code: `const plainOptions = ["Apple", "Pear", "Orange"];
const checkedList = signal<unknown[]>(["Apple"]);
const checkAll = () => checkedList().length === plainOptions.length;
const indeterminate = () => checkedList().length > 0 && checkedList().length < plainOptions.length;

<Space direction="vertical">
  <Checkbox indeterminate={indeterminate()} checked={checkAll()} onChange={onCheckAll}>
    Check all
  </Checkbox>
  <Divider style={{ marginVertical: 4 }} />
  <Checkbox.Group options={plainOptions} value={checkedList()} onChange={(v) => checkedList.set(v)} />
</Space>`,
        render: () => {
          const plainOptions = [
            { label: t("苹果", "Apple"), value: "Apple" },
            { label: t("雪梨", "Pear"), value: "Pear" },
            { label: t("甜橙", "Orange"), value: "Orange" },
          ];
          const checkedList = signal<unknown[]>(["Apple"]);
          const checkAll = () => checkedList().length === plainOptions.length;
          const indeterminate = () =>
            checkedList().length > 0 && checkedList().length < plainOptions.length;
          return (
            <View style={{ gap: 10, width: "100%" }}>
              <Checkbox
                indeterminate={indeterminate()}
                checked={checkAll()}
                onChange={(e) =>
                  checkedList.set(e.checked ? plainOptions.map((o) => o.value) : [])
                }
              >
                {t("全选", "Check all")}
              </Checkbox>
              <Divider style={{ marginVertical: 2 }} />
              <Checkbox.Group
                options={plainOptions}
                value={checkedList()}
                onChange={(v) => checkedList.set(v)}
              />
            </View>
          );
        },
      },
      {
        id: "checkbox-custom-values",
        title: { zh: "自定义选中值", en: "Custom checked values" },
        description: {
          zh: "通过 checkedValue 与 unCheckedValue 将布尔状态映射为业务枚举值。",
          en: "Map checked and unchecked states to domain values via checkedValue/unCheckedValue.",
        },
        code: `const status = signal<string>("yes");

<Checkbox
  checked={status()}
  checkedValue="yes"
  unCheckedValue="no"
  onChange={(e) => status.set(e.checked ? "yes" : "no")}
>
  Subscribe newsletter
</Checkbox>`,
        render: () => {
          const { token } = useToken();
          const status = signal<string>("yes");
          const tags = signal<unknown[]>(["React", "NSH"]);
          return (
            <View style={{ gap: 12 }}>
              <Flex gap={10} align="center">
                <Checkbox
                  checked={status()}
                  checkedValue="yes"
                  unCheckedValue="no"
                  onChange={(e) => status.set(e.checked ? "yes" : "no")}
                >
                  {t("订阅更新通知", "Subscribe newsletter")}
                </Checkbox>
                <Tag color={status() === "yes" ? "green" : "default"}>{status()}</Tag>
              </Flex>
              <View style={{ gap: 6 }}>
                <Checkbox.Group
                  options={["React", "Vue", "NSH", "Rust"]}
                  value={tags()}
                  onChange={(v) => tags.set(v)}
                />
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {`${t("已选", "Selected")}: ${tags().join(", ") || "-"}`}
                </Text>
              </View>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "checked", description: { zh: "指定当前是否选中", en: "Specifies whether checked" }, type: "boolean | string | number", defaultValue: "false" },
      { name: "defaultChecked", description: { zh: "初始是否选中", en: "Initial checked state" }, type: "boolean | string | number", defaultValue: "false" },
      { name: "indeterminate", description: { zh: "设置 indeterminate 半选样式", en: "Indeterminate checked visual state" }, type: "boolean", defaultValue: "false" },
      { name: "disabled", description: { zh: "失效状态", en: "Disable checkbox" }, type: "boolean", defaultValue: "false" },
      { name: "checkedValue", description: { zh: "选中时的自定义值", en: "Custom value when checked" }, type: "boolean | string | number", defaultValue: "true" },
      { name: "unCheckedValue", description: { zh: "未选中时的自定义值", en: "Custom value when unchecked" }, type: "boolean | string | number", defaultValue: "false" },
      { name: "options", description: { zh: "Group 指定可选项", en: "Options list for Checkbox.Group" }, type: "Array<CheckboxOptionType | string | number>" },
      { name: "onChange", description: { zh: "变化时的回调函数", en: "Callback when state changes" }, type: "(e: CheckboxChangeEvent) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根元素", en: "Root wrapper" } },
      { name: "icon", description: { zh: "复选框图标盒", en: "Checkbox box indicator" } },
      { name: "label", description: { zh: "文本标签容器", en: "Label container" } },
    ],
    tokens: [
      { name: "controlInteractiveSize", description: { zh: "复选框尺寸", en: "Checkbox box size" }, type: "number", defaultValue: "16" },
      { name: "colorPrimary", description: { zh: "选中态主色", en: "Checked fill color" }, type: "string", defaultValue: "#1677ff" },
      { name: "borderRadiusSM", description: { zh: "复选框圆角", en: "Box border radius" }, type: "number", defaultValue: "4" },
    ],
  },

  // =========================================================================
  // 4. Radio
  // =========================================================================
  {
    name: "radio",
    title: "Radio",
    subtitle: "单选框",
    category: "data-entry",
    badge: "Radio.Group & button style",
    description: {
      zh: "用于在多个备选项中选中单个状态。",
      en: "Used to select a single state from multiple options.",
    },
    whenToUse: {
      zh: [
        "用于在多个备选项中选中单个状态。",
        "和 Select 的区别是，Radio 所有选项默认可见，方便用户在比较中选择。",
      ],
      en: [
        "Used to select a single state from multiple options.",
        "All options are visible by default for easy comparison.",
      ],
    },
    demos: [
      {
        id: "radio-basic",
        title: { zh: "基本单选组", en: "Basic Radio.Group" },
        description: {
          zh: "最简单的单选组合用法，实时显示当前选中值。",
          en: "Mutually exclusive radio options showing the active value.",
        },
        code: `const val = signal<unknown>("a");

<Radio.Group value={val()} onChange={(v) => val.set(v)}>
  <Radio value="a">Option A</Radio>
  <Radio value="b">Option B</Radio>
  <Radio value="c">Option C</Radio>
  <Radio value="d" disabled>Disabled</Radio>
</Radio.Group>`,
        render: () => {
          const { token } = useToken();
          const val = signal<unknown>("a");
          return (
            <View style={{ gap: 10 }}>
              <Radio.Group value={val()} onChange={(v) => val.set(v)}>
                <Radio value="a">{t("选项 A", "Option A")}</Radio>
                <Radio value="b">{t("选项 B", "Option B")}</Radio>
                <Radio value="c">{t("选项 C", "Option C")}</Radio>
                <Radio value="d" disabled>{t("禁用", "Disabled")}</Radio>
              </Radio.Group>
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("已选值", "Selected")}: ${String(val())}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "radio-button-style",
        title: { zh: "按钮样式与填底", en: "Button style & solid" },
        description: {
          zh: "通过 optionType=\"button\" 呈现按钮单选组，并支持 outline 和 solid 两种风格。",
          en: "Render segmented radio buttons with outline or solid styles and size options.",
        },
        code: `const city = signal<unknown>("hangzhou");

<Space direction="vertical">
  <Radio.Group optionType="button" value={city()} onChange={(v) => city.set(v)}>
    <Radio.Button value="hangzhou">Hangzhou</Radio.Button>
    <Radio.Button value="shanghai">Shanghai</Radio.Button>
    <Radio.Button value="beijing">Beijing</Radio.Button>
  </Radio.Group>
  <Radio.Group
    optionType="button"
    buttonStyle="solid"
    size="small"
    value={city()}
    onChange={(v) => city.set(v)}
    options={["hangzhou", "shanghai", "beijing"]}
  />
</Space>`,
        render: () => {
          const city = signal<unknown>("hangzhou");
          return (
            <View style={{ gap: 12 }}>
              <Radio.Group optionType="button" value={city()} onChange={(v) => city.set(v)}>
                <Radio.Button value="hangzhou">{t("杭州", "Hangzhou")}</Radio.Button>
                <Radio.Button value="shanghai">{t("上海", "Shanghai")}</Radio.Button>
                <Radio.Button value="beijing">{t("北京", "Beijing")}</Radio.Button>
                <Radio.Button value="shenzhen" disabled>{t("深圳", "Shenzhen")}</Radio.Button>
              </Radio.Group>
              <Radio.Group
                optionType="button"
                buttonStyle="solid"
                size="small"
                value={city()}
                onChange={(v) => city.set(v)}
                options={[
                  { label: t("杭州", "Hangzhou"), value: "hangzhou" },
                  { label: t("上海", "Shanghai"), value: "shanghai" },
                  { label: t("北京", "Beijing"), value: "beijing" },
                ]}
              />
            </View>
          );
        },
      },
      {
        id: "radio-vertical-block",
        title: { zh: "垂直与通栏布局", en: "Vertical & block layout" },
        description: {
          zh: "设置 vertical 垂直排列单选项，设置 block 让按钮单选组撑满父容器。",
          en: "Stack radios vertically or stretch button radios to full width with block.",
        },
        code: `const plan = signal<unknown>("pro");

<Space direction="vertical" style={{ width: "100%" }}>
  <Radio.Group vertical value={plan()} onChange={(v) => plan.set(v)}>
    <Radio value="free">Free</Radio>
    <Radio value="pro">Pro</Radio>
    <Radio value="enterprise">Enterprise</Radio>
  </Radio.Group>
  <Radio.Group block optionType="button" buttonStyle="solid" value={plan()} options={["free", "pro", "enterprise"]} onChange={(v) => plan.set(v)} />
</Space>`,
        render: () => {
          const plan = signal<unknown>("pro");
          return (
            <View style={{ gap: 14, width: "100%" }}>
              <Radio.Group vertical value={plan()} onChange={(v) => plan.set(v)}>
                <Radio value="free">{t("免费版 - 个人项目", "Free — Personal")}</Radio>
                <Radio value="pro">{t("专业版 - 成长团队", "Pro — Growing teams")}</Radio>
                <Radio value="enterprise">{t("企业版 - 定制支持", "Enterprise — Custom")}</Radio>
              </Radio.Group>
              <Radio.Group
                block
                optionType="button"
                buttonStyle="solid"
                value={plan()}
                onChange={(v) => plan.set(v)}
                options={[
                  { label: "Free", value: "free" },
                  { label: "Pro", value: "pro" },
                  { label: "Enterprise", value: "enterprise" },
                ]}
              />
            </View>
          );
        },
      },
    ],
    api: [
      { name: "value", description: { zh: "当前选中的值", en: "Currently selected value" }, type: "unknown" },
      { name: "defaultValue", description: { zh: "默认选中的值", en: "Default selected value" }, type: "unknown" },
      { name: "options", description: { zh: "以配置形式设置子元素", en: "Configure options as an array" }, type: "Array<RadioOptionType | string | number>" },
      { name: "optionType", description: { zh: "用于设置 Radio options 类型", en: "Option visual type" }, type: '"default" | "button"', defaultValue: '"default"' },
      { name: "buttonStyle", description: { zh: "RadioButton 风格样式", en: "Style type of radio button" }, type: '"outline" | "solid"', defaultValue: '"outline"' },
      { name: "vertical", description: { zh: "垂直排列", en: "Arrange radios vertically" }, type: "boolean", defaultValue: "false" },
      { name: "block", description: { zh: "宽度撑满父容器", en: "Fit parent container width" }, type: "boolean", defaultValue: "false" },
      { name: "onChange", description: { zh: "选项变化时的回调", en: "Callback when selection changes" }, type: "(value: unknown) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根元素", en: "Root wrapper" } },
      { name: "icon", description: { zh: "圆点指示器", en: "Radio circle indicator" } },
      { name: "label", description: { zh: "标签文本", en: "Label content" } },
    ],
    tokens: [
      { name: "controlInteractiveSize", description: { zh: "单选圆圈直径", en: "Radio circle size" }, type: "number", defaultValue: "16" },
      { name: "colorPrimary", description: { zh: "选中主色", en: "Checked color" }, type: "string", defaultValue: "#1677ff" },
      { name: "controlHeight", description: { zh: "按钮单选高度", en: "Button radio height" }, type: "number", defaultValue: "32" },
    ],
  },

  // =========================================================================
  // 5. Switch
  // =========================================================================
  {
    name: "switch",
    title: "Switch",
    subtitle: "开关",
    category: "data-entry",
    badge: "Toggle with text, icons & loading",
    description: {
      zh: "需要表示开关状态/两种状态之间的切换时使用。",
      en: "Switching selector representing two mutually exclusive states.",
    },
    whenToUse: {
      zh: [
        "需要表示开关状态/两种状态之间的切换时。",
        "和 Checkbox 的区别是，切换 Switch 会直接触发状态改变，而 Checkbox 一般用于状态标记。",
      ],
      en: [
        "If you need to represent the switching between two states or on-off state.",
        "Switch triggers a state change directly when toggled.",
      ],
    },
    demos: [
      {
        id: "switch-basic",
        title: { zh: "基本与禁用", en: "Basic & disabled" },
        description: {
          zh: "最简单的开关切换与禁用状态控制。",
          en: "Simple animated toggle switch with a disabled control.",
        },
        code: `const enabled = signal(true);
const disabled = signal(false);

<Space align="center">
  <Switch checked={enabled()} disabled={disabled()} onChange={(v) => enabled.set(Boolean(v))} />
  <Button size="small" onPress={() => disabled.set(!disabled())}>Toggle Disabled</Button>
</Space>`,
        render: () => {
          const { token } = useToken();
          const enabled = signal(true);
          const disabled = signal(false);
          return (
            <Flex gap={12} align="center" wrap="wrap">
              <Switch
                checked={enabled()}
                disabled={disabled()}
                onChange={(v) => enabled.set(Boolean(v))}
              />
              <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                {enabled() ? t("已开启", "ON") : t("已关闭", "OFF")}
              </Text>
              <Button size="small" onPress={() => disabled.set(!disabled())}>
                {disabled() ? t("解除禁用", "Enable") : t("禁用开关", "Disable")}
              </Button>
            </Flex>
          );
        },
      },
      {
        id: "switch-text-icon",
        title: { zh: "文字、图标与小尺寸", en: "Text, icons & small size" },
        description: {
          zh: "带有文字或图标说明的开关，并对比默认与小尺寸。",
          en: "Display inner labels or icons and compare default and small sizes.",
        },
        code: `<Space align="center">
  <Switch checkedChildren="ON" unCheckedChildren="OFF" defaultChecked />
  <Switch
    checkedChildren={<Icon name="check" size={11} color="#fff" />}
    unCheckedChildren={<Icon name="close" size={11} color="#fff" />}
    defaultChecked
  />
  <Switch size="small" defaultChecked />
</Space>`,
        render: () => (
          <Flex gap={14} align="center" wrap="wrap">
            <Switch checkedChildren={t("开", "ON")} unCheckedChildren={t("关", "OFF")} defaultChecked />
            <Switch
              checkedChildren={<Icon name="check" size={11} color="#ffffff" />}
              unCheckedChildren={<Icon name="close" size={11} color="#ffffff" />}
              defaultChecked
            />
            <Switch size="small" defaultChecked />
            <Switch size="small" />
          </Flex>
        ),
      },
      {
        id: "switch-loading-values",
        title: { zh: "加载中与自定义值", en: "Loading & custom values" },
        description: {
          zh: "点击后模拟异步加载状态，或使用 checkedValue/unCheckedValue 绑定字符串枚举。",
          en: "Simulate async loading during switch transition and bind custom checked values.",
        },
        code: `const loading = signal(false);
const mode = signal<string>("auto");

<Space align="center">
  <Switch loading={loading()} checked={mode() === "auto"} onChange={...} />
  <Switch checked={mode()} checkedValue="auto" unCheckedValue="manual" onChange={(v) => mode.set(String(v))} />
</Space>`,
        render: () => {
          const { token } = useToken();
          const loading = signal(false);
          const asyncOn = signal(true);
          const mode = signal<string>("auto");
          const handleAsync = (next: unknown) => {
            loading.set(true);
            setTimeout(() => {
              asyncOn.set(Boolean(next));
              loading.set(false);
            }, 600);
          };
          return (
            <View style={{ gap: 12 }}>
              <Flex gap={10} align="center">
                <Switch loading={loading()} checked={asyncOn()} onChange={handleAsync} />
                <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                  {loading() ? t("同步中...", "Updating...") : t("异步切换", "Async toggle")}
                </Text>
              </Flex>
              <Flex gap={10} align="center">
                <Switch
                  checked={mode()}
                  checkedValue="auto"
                  unCheckedValue="manual"
                  onChange={(v) => mode.set(String(v))}
                />
                <Tag color={mode() === "auto" ? "blue" : "default"}>{mode()}</Tag>
              </Flex>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "checked", description: { zh: "指定当前是否选中", en: "Determine whether the Switch is checked" }, type: "boolean | string | number" },
      { name: "defaultChecked", description: { zh: "初始是否选中", en: "Initial checked state" }, type: "boolean | string | number", defaultValue: "false" },
      { name: "checkedChildren", description: { zh: "选中时的内容", en: "Content when checked" }, type: "JSX.Element" },
      { name: "unCheckedChildren", description: { zh: "非选中时的内容", en: "Content when unchecked" }, type: "JSX.Element" },
      { name: "checkedValue", description: { zh: "选中时的自定义值", en: "Custom value when checked" }, type: "boolean | string | number", defaultValue: "true" },
      { name: "unCheckedValue", description: { zh: "未选中时的自定义值", en: "Custom value when unchecked" }, type: "boolean | string | number", defaultValue: "false" },
      { name: "loading", description: { zh: "加载中的开关", en: "Loading state of switch" }, type: "boolean", defaultValue: "false" },
      { name: "size", description: { zh: "开关大小", en: "Size of the Switch" }, type: '"default" | "small"', defaultValue: '"default"' },
      { name: "onChange", description: { zh: "变化时回调函数", en: "Callback when state changes" }, type: "(checked: SwitchCheckedValueType) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "开关轨道根元素", en: "Root track container" } },
      { name: "content", description: { zh: "内部文字或图标区域", en: "Inner label/icon content" } },
      { name: "indicator", description: { zh: "滑动圆形指示器", en: "Sliding thumb indicator" } },
    ],
    tokens: [
      { name: "colorPrimary", description: { zh: "开启状态轨道色", en: "Checked track background" }, type: "string", defaultValue: "#1677ff" },
      { name: "colorTextQuaternary", description: { zh: "关闭状态轨道色", en: "Unchecked track background" }, type: "string", defaultValue: "rgba(0,0,0,0.25)" },
      { name: "colorWhite", description: { zh: "滑块颜色", en: "Thumb handle color" }, type: "string", defaultValue: "#ffffff" },
    ],
  },

  // =========================================================================
  // 6. Rate
  // =========================================================================
  {
    name: "rate",
    title: "Rate",
    subtitle: "评分",
    category: "data-entry",
    badge: "Half-star, tooltips & custom chars",
    description: {
      zh: "评分组件，用于对事物进行快速的评级操作。",
      en: "Rate component for quick evaluation and rating.",
    },
    whenToUse: {
      zh: [
        "对评价进行展示。",
        "对事物进行快速的评级操作。",
      ],
      en: [
        "Show evaluation.",
        "Perform a quick rating operation on something.",
      ],
    },
    demos: [
      {
        id: "rate-basic",
        title: { zh: "半星与提示文案", en: "Half star & tooltips" },
        description: {
          zh: "支持选择半星并展示对应的评价文案提示。",
          en: "Enable half-star ratings with descriptive hover tooltips.",
        },
        code: `const desc = ["Terrible", "Bad", "Normal", "Good", "Wonderful"];
const value = signal(3.5);

<Space align="center">
  <Rate allowHalf tooltips={desc} value={value()} onChange={(v) => value.set(v)} />
  <Text>{value()} stars</Text>
</Space>`,
        render: () => {
          const { token } = useToken();
          const desc = [
            t("很差", "Terrible"),
            t("较差", "Bad"),
            t("一般", "Normal"),
            t("满意", "Good"),
            t("非常满意", "Wonderful"),
          ];
          const value = signal(3.5);
          return (
            <Flex gap={12} align="center" wrap="wrap">
              <Rate allowHalf tooltips={desc} value={value()} onChange={(v) => value.set(v)} />
              <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                {`${value()} ${t("星", "stars")}`}
              </Text>
            </Flex>
          );
        },
      },
      {
        id: "rate-custom-char",
        title: { zh: "自定义字符", en: "Custom character" },
        description: {
          zh: "将星星替换为心形图标或自定义字母。",
          en: "Replace default stars with icons or custom text characters.",
        },
        code: `<Space direction="vertical">
  <Rate
    defaultValue={3}
    character={({ index, value }) => (
      <Icon name="heart-filled" size={20} color={index < value ? "#eb2f96" : token().colorFill} />
    )}
  />
  <Rate defaultValue={4} character="A" allowHalf />
</Space>`,
        render: () => {
          const { token } = useToken();
          return (
            <View style={{ gap: 10 }}>
              <Rate
                defaultValue={3}
                character={({ index, value }) => (
                  <Icon name="heart-filled" size={20} color={index < value ? "#eb2f96" : token().colorFill} />
                )}
              />
              <Rate defaultValue={4} character="A" allowHalf />
            </View>
          );
        },
      },
      {
        id: "rate-count-disabled",
        title: { zh: "数量、禁止清除与只读", en: "Count, no clear & disabled" },
        description: {
          zh: "自定义评分总数、关闭再次点击清零，或以只读模式展示。",
          en: "Customize star count, disable clear-on-reclick, or render as read-only.",
        },
        code: `<Space direction="vertical">
  <Rate count={8} allowClear={false} defaultValue={5} />
  <Rate disabled defaultValue={4} />
</Space>`,
        render: () => {
          const { token } = useToken();
          const score = signal(6);
          return (
            <View style={{ gap: 10 }}>
              <Flex gap={10} align="center" wrap="wrap">
                <Rate count={8} allowClear={false} value={score()} onChange={(v) => score.set(v)} />
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {`${score()} / 8`}
                </Text>
              </Flex>
              <Rate disabled defaultValue={4} />
            </View>
          );
        },
      },
    ],
    api: [
      { name: "value", description: { zh: "当前数，受控值", en: "Current value (controlled)" }, type: "number" },
      { name: "defaultValue", description: { zh: "默认值", en: "Default value" }, type: "number", defaultValue: "0" },
      { name: "count", description: { zh: "star 总数", en: "Total number of stars" }, type: "number", defaultValue: "5" },
      { name: "allowHalf", description: { zh: "是否允许半选", en: "Whether to allow semi selection" }, type: "boolean", defaultValue: "false" },
      { name: "allowClear", description: { zh: "是否允许再次点击后清除", en: "Allow clearing by clicking again" }, type: "boolean", defaultValue: "true" },
      { name: "character", description: { zh: "自定义字符", en: "Custom character renderer" }, type: "JSX.Element | ((info) => JSX.Element)" },
      { name: "tooltips", description: { zh: "自定义每项的提示信息", en: "Tooltip text for each star" }, type: "Array<string | { title?: string }>" },
      { name: "onChange", description: { zh: "选择时的回调", en: "Callback when selecting value" }, type: "(value: number) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "评分根容器（支持 class / rootClass / style）", en: "Root rating wrapper (class / rootClass / style)" } },
    ],
    tokens: [
      { name: "yellow6", description: { zh: "激活态星标颜色", en: "Active star color" }, type: "string", defaultValue: "#fadb14" },
      { name: "colorFill", description: { zh: "未激活态星标颜色", en: "Inactive star color" }, type: "string", defaultValue: "rgba(0,0,0,0.15)" },
    ],
  },

  // =========================================================================
  // 7. Slider
  // =========================================================================
  {
    name: "slider",
    title: "Slider",
    subtitle: "滑动输入条",
    category: "data-entry",
    badge: "Single, range, marks & vertical",
    description: {
      zh: "滑动型输入器，展示当前值和可选范围。",
      en: "A Slider component for displaying current value and intervals in range.",
    },
    whenToUse: {
      zh: ["当用户需要在数值区间/自定义区间内进行选择时，可为连续或离散值。"],
      en: ["To input a value in a range, either continuous or discrete."],
    },
    demos: [
      {
        id: "slider-basic",
        title: { zh: "联动数字输入框", en: "With InputNumber" },
        description: {
          zh: "与 InputNumber 双向同步数值，并支持一键禁用。",
          en: "Keep Slider and InputNumber synchronized with a disabled switch.",
        },
        code: `const val = signal(35);
const disabled = signal(false);

<Flex gap={16} align="center">
  <Slider value={val()} disabled={disabled()} style={{ flex: 1 }} onChange={(v) => val.set(Number(v))} />
  <InputNumber min={0} max={100} value={val()} disabled={disabled()} style={{ width: 80 }} onChange={(v) => val.set(Number(v ?? 0))} />
</Flex>`,
        render: () => {
          const { token } = useToken();
          const val = signal(35);
          const disabled = signal(false);
          return (
            <View style={{ gap: 12, width: "100%" }}>
              <Flex gap={16} align="center">
                <View style={{ flex: 1 }}>
                  <Slider
                    min={0}
                    max={100}
                    value={val()}
                    disabled={disabled()}
                    onChange={(v: SliderValue) => {
                      if (typeof v === "number") val.set(v);
                    }}
                  />
                </View>
                <InputNumber
                  min={0}
                  max={100}
                  value={val()}
                  disabled={disabled()}
                  style={{ width: 80 }}
                  onChange={(v) => val.set(Number(v ?? 0))}
                />
              </Flex>
              <Flex gap={8} align="center">
                <Switch size="small" checked={disabled()} onChange={(v) => disabled.set(Boolean(v))} />
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {t("禁用", "Disabled")}
                </Text>
              </Flex>
            </View>
          );
        },
      },
      {
        id: "slider-range-marks",
        title: { zh: "双滑块与刻度标记", en: "Range slider & marks" },
        description: {
          zh: "使用 range 开启双滑块区间选择，通过 marks 标注关键刻度。",
          en: "Dual-handle range selection with custom temperature marks.",
        },
        code: `const range = signal<number[]>([26, 65]);
const marks: SliderMarks = { 0: "0°C", 26: "26°C", 37: "37°C", 100: "100°C" };

<Slider range marks={marks} value={range()} onChange={(v) => Array.isArray(v) && range.set(v)} />`,
        render: () => {
          const { token } = useToken();
          const range = signal<number[]>([26, 65]);
          const marks: SliderMarks = {
            0: "0°C",
            26: "26°C",
            37: "37°C",
            100: {
              style: {},
              label: <Text style={{ fontSize: 12, fontWeight: "600", color: token().colorError }}>100°C</Text>,
            },
          };
          return (
            <View style={{ gap: 14, width: "100%", paddingBottom: 16 }}>
              <Slider
                range
                marks={marks}
                value={range()}
                onChange={(v) => {
                  if (Array.isArray(v)) range.set(v);
                }}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("当前区间", "Range")}: ${range()[0]}°C — ${range()[1]}°C`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "slider-tooltip-vertical",
        title: { zh: "自定义提示与垂直方向", en: "Tooltip formatter & vertical" },
        description: {
          zh: "自定义 Tooltip 格式化文本、离散刻度点以及垂直滑动条。",
          en: "Custom tooltip formatting, stepped dots, and vertical orientation.",
        },
        code: `<Space size={24} align="center">
  <Slider
    defaultValue={40}
    step={20}
    dots
    tooltip={{ formatter: (v) => (v ?? 0) + "%" }}
    style={{ width: 220 }}
  />
  <Slider vertical defaultValue={60} style={{ height: 140 }} />
</Space>`,
        render: () => {
          const vol = signal(60);
          return (
            <Flex gap={32} align="center" wrap="wrap">
              <View style={{ width: 220, gap: 10 }}>
                <Slider
                  defaultValue={40}
                  step={20}
                  dots
                  tooltip={{ formatter: (v) => `${v ?? 0}%` }}
                />
                <Slider defaultValue={30} reverse />
              </View>
              <Flex gap={18} align="center">
                <Slider vertical value={vol()} style={{ height: 140 }} onChange={(v) => typeof v === "number" && vol.set(v)} />
                <Slider vertical range defaultValue={[20, 75]} style={{ height: 140 }} />
              </Flex>
            </Flex>
          );
        },
      },
    ],
    api: [
      { name: "value", description: { zh: "当前值或区间值", en: "Value or range tuple" }, type: "number | number[]" },
      { name: "defaultValue", description: { zh: "默认初始值", en: "Default initial value" }, type: "number | number[]", defaultValue: "0" },
      { name: "min / max", description: { zh: "最小值与最大值", en: "Min and max values" }, type: "number", defaultValue: "0 / 100" },
      { name: "step", description: { zh: "步长，null 表示仅停靠在 marks", en: "Step size; null snaps to marks only" }, type: "number | null", defaultValue: "1" },
      { name: "range", description: { zh: "双滑块模式", en: "Dual thumb range mode" }, type: "boolean", defaultValue: "false" },
      { name: "vertical", description: { zh: "垂直方向", en: "Vertical orientation" }, type: "boolean", defaultValue: "false" },
      { name: "marks", description: { zh: "刻度标记", en: "Tick marks dictionary" }, type: "Record<number, JSX.Element | SliderMarkObj>" },
      { name: "tooltip", description: { zh: "Tooltip 配置项", en: "Tooltip configuration" }, type: "{ open?: boolean; formatter?: (v) => JSX.Element | null }" },
      { name: "onChange", description: { zh: "数值改变时回调", en: "Callback when value changes" }, type: "(value: number | number[]) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "rail", description: { zh: "底层轨道", en: "Background rail" } },
      { name: "tracks", description: { zh: "高亮轨道集合", en: "Active tracks wrapper" } },
      { name: "track", description: { zh: "高亮选中段", en: "Active range track" } },
      { name: "handle", description: { zh: "拖拽滑块手柄", en: "Draggable thumb handle" } },
    ],
    tokens: [
      { name: "colorPrimary", description: { zh: "轨道与滑块高亮色", en: "Active track & handle border" }, type: "string", defaultValue: "#1677ff" },
      { name: "colorFillTertiary", description: { zh: "轨道底色", en: "Rail background" }, type: "string", defaultValue: "rgba(0,0,0,0.04)" },
    ],
  },

  // =========================================================================
  // 8. Select
  // =========================================================================
  {
    name: "select",
    title: "Select",
    subtitle: "选择器",
    category: "data-entry",
    badge: "Single, multiple, tags & search",
    description: {
      zh: "下拉选择器，弹出一个下拉菜单给用户选择操作，用于代替原生的选择器。",
      en: "A dropdown menu for displaying choices — an elegant alternative to the native select element.",
    },
    whenToUse: {
      zh: [
        "弹出一个下拉菜单给用户选择操作。",
        "当选项少于 5 项时，建议直接将选项平铺，使用 Radio 是更好的选择。",
      ],
      en: [
        "When there are more than 5 options to choose from.",
        "When search, grouping, or multi-select tagging is needed.",
      ],
    },
    demos: [
      {
        id: "select-basic",
        title: { zh: "基本与可搜索", en: "Basic & searchable" },
        description: {
          zh: "基础单选以及开启 showSearch、allowClear 的筛选选择器。",
          en: "Single selection with search filtering and clear button.",
        },
        code: `const role = signal<SelectValue>("dev");

<Select
  value={role()}
  showSearch
  allowClear
  placeholder="Select a role"
  style={{ width: 220 }}
  options={[
    { value: "dev", label: "Developer" },
    { value: "design", label: "Designer" },
    { value: "pm", label: "Product Manager" },
    { value: "qa", label: "QA", disabled: true },
  ]}
  onChange={(v) => role.set(v)}
/>`,
        render: () => {
          const { token } = useToken();
          const role = signal<SelectValue>("dev");
          const options: SelectOptionItem[] = [
            { value: "dev", label: t("研发工程师", "Developer") },
            { value: "design", label: t("设计师", "Designer") },
            { value: "pm", label: t("产品经理", "Product Manager") },
            { value: "qa", label: t("测试 (禁用)", "QA (Disabled)"), disabled: true },
          ];
          return (
            <View style={{ gap: 10 }}>
              <Select
                value={role()}
                showSearch
                allowClear
                placeholder={t("请选择角色", "Select a role")}
                style={{ width: 240 }}
                options={options}
                onChange={(v) => role.set(v)}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("选中值", "Selected")}: ${String(role() ?? "-")}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "select-multiple-tags",
        title: { zh: "多选与标签模式", en: "Multiple & tags mode" },
        description: {
          zh: "mode=\"multiple\" 限制最多展示 2 个标签，mode=\"tags\" 支持输入创建新标签。",
          en: "Multi-select with maxTagCount and free-form tags mode.",
        },
        code: `const skills = signal<SelectValue>(["ts", "nsh"]);
const tags = signal<SelectValue>(["v1.0"]);

<Space direction="vertical" style={{ width: "100%" }}>
  <Select mode="multiple" maxTagCount={2} value={skills()} options={...} onChange={(v) => skills.set(v)} />
  <Select mode="tags" value={tags()} options={...} onChange={(v) => tags.set(v)} />
</Space>`,
        render: () => {
          const skills = signal<SelectValue>(["ts", "nsh"]);
          const tags = signal<SelectValue>(["stable"]);
          return (
            <View style={{ gap: 12, width: "100%" }}>
              <Select
                mode="multiple"
                allowClear
                maxTagCount={2}
                value={skills()}
                placeholder={t("选择技能", "Select skills")}
                style={{ width: "100%" }}
                options={[
                  { value: "ts", label: "TypeScript" },
                  { value: "nsh", label: "NSH" },
                  { value: "rust", label: "Rust" },
                  { value: "css", label: "Design Tokens" },
                ]}
                onChange={(v) => skills.set(v)}
              />
              <Select
                mode="tags"
                allowClear
                value={tags()}
                placeholder={t("输入并回车创建标签", "Type to add tags")}
                style={{ width: "100%" }}
                options={[
                  { value: "stable", label: "stable" },
                  { value: "beta", label: "beta" },
                  { value: "ui", label: "ui" },
                ]}
                onChange={(v) => tags.set(v)}
              />
            </View>
          );
        },
      },
      {
        id: "select-groups-custom",
        title: { zh: "分组与自定义渲染", en: "Grouped options & optionRender" },
        description: {
          zh: "使用 options 嵌套或 Select.OptGroup 分组，配合 optionRender 渲染色点状态。",
          en: "Group options and customize menu row content via optionRender.",
        },
        code: `<Select
  defaultValue="online"
  style={{ width: 220 }}
  options={[
    { label: "Status", options: [{ value: "online", label: "Online" }, { value: "busy", label: "Busy" }] },
  ]}
  optionRender={({ option }) => <Space><Badge status="success" /><Text>{option.label}</Text></Space>}
/>`,
        render: () => {
          const env = signal<SelectValue>("prod");
          const colorMap: Record<string, string> = {
            dev: "#1677ff",
            staging: "#faad14",
            prod: "#52c41a",
            eu: "#722ed1",
          };
          return (
            <Select
              value={env()}
              style={{ width: 240 }}
              options={[
                {
                  label: t("核心环境", "Core"),
                  options: [
                    { value: "dev", label: t("开发环境", "Development") },
                    { value: "staging", label: t("预发布环境", "Staging") },
                    { value: "prod", label: t("生产环境", "Production") },
                  ],
                },
                {
                  label: t("区域节点", "Region"),
                  options: [{ value: "eu", label: t("欧洲节点", "EU West") }],
                },
              ]}
              optionRender={({ option }) => (
                <Flex gap={8} align="center">
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: colorMap[String(option.value)] ?? "#1677ff",
                    }}
                  />
                  <Text style={{ fontSize: 13 }}>{String(option.label ?? option.value)}</Text>
                </Flex>
              )}
              onChange={(v) => env.set(v)}
            />
          );
        },
      },
      {
        id: "select-variants",
        title: { zh: "形态变体与状态", en: "Variants & status" },
        description: {
          zh: "展示 filled、underlined、borderless 形态以及 loading/error 状态。",
          en: "Compare filled, underlined, borderless variants with loading and error states.",
        },
        code: `<Space wrap>
  <Select variant="filled" defaultValue="a" options={...} />
  <Select variant="underlined" defaultValue="a" options={...} />
  <Select variant="borderless" defaultValue="a" options={...} />
  <Select status="error" loading defaultValue="a" options={...} />
</Space>`,
        render: () => {
          const opts = [
            { value: "a", label: t("选项一", "Alpha") },
            { value: "b", label: t("选项二", "Beta") },
          ];
          return (
            <Flex gap={10} wrap="wrap">
              <Select variant="filled" defaultValue="a" options={opts} style={{ width: 130 }} />
              <Select variant="underlined" defaultValue="a" options={opts} style={{ width: 130 }} />
              <Select variant="borderless" defaultValue="a" options={opts} style={{ width: 130 }} />
              <Select status="error" loading defaultValue="a" options={opts} style={{ width: 130 }} />
            </Flex>
          );
        },
      },
    ],
    api: [
      { name: "value", description: { zh: "当前选中的条目", en: "Current selected option(s)" }, type: "RawValue | RawValue[] | LabeledValue | LabeledValue[]" },
      { name: "options", description: { zh: "数据化配置选项内容", en: "Options configuration array" }, type: "SelectOptionItem[]" },
      { name: "mode", description: { zh: "设置 Select 的模式", en: "Selection mode" }, type: '"multiple" | "tags"' },
      { name: "showSearch", description: { zh: "是否可搜索", en: "Whether select is searchable" }, type: "boolean", defaultValue: "false" },
      { name: "allowClear", description: { zh: "支持清除", en: "Show clear button" }, type: "boolean | { clearIcon?: JSX.Element }", defaultValue: "false" },
      { name: "maxTagCount", description: { zh: "最多显示多少个 tag", en: "Max tag count to show" }, type: 'number | "responsive"' },
      { name: "variant", description: { zh: "形态变体", en: "Variant style" }, type: '"outlined" | "filled" | "borderless" | "underlined"', defaultValue: '"outlined"' },
      { name: "loading", description: { zh: "加载中状态", en: "Indicate loading state" }, type: "boolean", defaultValue: "false" },
      { name: "optionRender", description: { zh: "自定义下拉选项渲染", en: "Custom dropdown option renderer" }, type: "({ option, index }) => JSX.Element" },
      { name: "onChange", description: { zh: "选中 option 或输入变化时调用", en: "Callback when selection changes" }, type: "(value, option?) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "content", description: { zh: "已选内容区域", en: "Selected content container" } },
      { name: "input", description: { zh: "搜索输入控件", en: "Search input node" } },
      { name: "placeholder", description: { zh: "占位文案", en: "Placeholder element" } },
      { name: "item", description: { zh: "多选标签项", en: "Multi-select tag item" } },
      { name: "itemRemove", description: { zh: "标签关闭按钮", en: "Tag remove icon" } },
      { name: "suffix", description: { zh: "后缀箭头容器", en: "Suffix arrow slot" } },
      { name: "clear", description: { zh: "清除按钮", en: "Clear icon button" } },
    ],
    tokens: [
      { name: "controlHeight", description: { zh: "默认高度", en: "Default height" }, type: "number", defaultValue: "32" },
      { name: "colorPrimaryBg", description: { zh: "高亮选项背景", en: "Active option background" }, type: "string", defaultValue: "#e6f4ff" },
      { name: "borderRadius", description: { zh: "容器与弹层圆角", en: "Border radius" }, type: "number", defaultValue: "6" },
    ],
  },

  // =========================================================================
  // 9. AutoComplete
  // =========================================================================
  {
    name: "auto-complete",
    title: "AutoComplete",
    subtitle: "自动完成",
    category: "data-entry",
    badge: "Dynamic suggestions & backfill",
    description: {
      zh: "输入框自动完成功能，输入时提供候选建议列表。",
      en: "Autocomplete function of input field with dynamic suggestion list.",
    },
    whenToUse: {
      zh: [
        "需要一个输入框而不是选择器。",
        "需要输入建议/辅助提示。",
      ],
      en: [
        "When you need an input box instead of a selector.",
        "When you need input suggestions or helper completion.",
      ],
    },
    demos: [
      {
        id: "auto-complete-basic",
        title: { zh: "邮箱后缀补全", en: "Email domain suggestions" },
        description: {
          zh: "根据用户输入动态生成邮箱域名补全项。",
          en: "Generate email domain candidates dynamically as the user types.",
        },
        code: `const email = signal("");
const options = () => {
  const v = email();
  if (!v || v.includes("@")) return [];
  return ["gmail.com", "163.com", "qq.com"].map((d) => ({ value: v + "@" + d }));
};

<AutoComplete
  value={email()}
  options={options()}
  placeholder="Enter email"
  allowClear
  onChange={(v) => email.set(v)}
/>`,
        render: () => {
          const { token } = useToken();
          const email = signal("");
          const options = () => {
            const v = email().trim();
            if (!v || v.includes("@")) return [];
            return ["gmail.com", "163.com", "qq.com", "outlook.com"].map((d) => ({
              value: `${v}@${d}`,
              label: `${v}@${d}`,
            }));
          };
          return (
            <View style={{ gap: 8, width: "100%" }}>
              <AutoComplete
                value={email()}
                options={options()}
                placeholder={t("输入用户名自动补全邮箱", "Type username for email suggestions")}
                allowClear
                style={{ width: 280 }}
                onChange={(v) => email.set(v)}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("当前值", "Value")}: ${email() || "-"}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "auto-complete-filter",
        title: { zh: "筛选与键盘回填", en: "Filter & backfill" },
        description: {
          zh: "内置不区分大小写匹配，开启 backfill 后可通过方向键预览候选项。",
          en: "Case-insensitive option filtering with keyboard backfill preview.",
        },
        code: `const val = signal("");
const picked = signal("");

<AutoComplete
  value={val()}
  backfill
  allowClear
  options={["Burns Bay Road", "Downing Street", "Wall Street", "Nanjing Road"]}
  placeholder="Try typing 'street'"
  onChange={(v) => val.set(v)}
  onSelect={(v) => picked.set(v)}
/>`,
        render: () => {
          const { token } = useToken();
          const val = signal("");
          const picked = signal("");
          const streets = [
            "Burns Bay Road",
            "Downing Street",
            "Wall Street",
            "Nanjing Road",
            "Zhongshan Avenue",
          ];
          return (
            <View style={{ gap: 8 }}>
              <AutoComplete
                value={val()}
                backfill
                allowClear
                options={streets}
                placeholder={t("输入 street 或 road 试试", "Try typing 'street' or 'road'")}
                style={{ width: 280 }}
                onChange={(v) => val.set(v)}
                onSelect={(v) => picked.set(v)}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("已选择", "Picked")}: ${picked() || "-"}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "auto-complete-variants",
        title: { zh: "形态与无结果提示", en: "Variants & notFoundContent" },
        description: {
          zh: "展示 filled 形态、warning 校验态以及自定义空结果提示。",
          en: "Filled variant, warning status, and custom empty result feedback.",
        },
        code: `<Space wrap>
  <AutoComplete variant="filled" options={["React", "Vue", "NSH"]} placeholder="Filled" />
  <AutoComplete status="warning" options={["alpha", "beta"]} notFoundContent="No match" placeholder="Warning" />
</Space>`,
        render: () => {
          const { token } = useToken();
          return (
            <Flex gap={10} wrap="wrap">
              <AutoComplete
                variant="filled"
                options={["React", "Vue", "NSH", "Solid"]}
                placeholder={t("填充样式", "Filled")}
                style={{ width: 180 }}
              />
              <AutoComplete
                status="warning"
                options={["alpha", "beta", "canary"]}
                notFoundContent={
                  <Text style={{ fontSize: 12, color: token().colorTextDescription }}>
                    {t("无匹配项", "No match")}
                  </Text>
                }
                placeholder={t("警告状态", "Warning")}
                style={{ width: 180 }}
              />
            </Flex>
          );
        },
      },
    ],
    api: [
      { name: "value", description: { zh: "当前输入值", en: "Current input value" }, type: "string" },
      { name: "options", description: { zh: "候选列表数据", en: "Candidate options array" }, type: "Array<AutoCompleteOptionItem | string>" },
      { name: "filterOption", description: { zh: "自定义筛选逻辑", en: "Filter function or toggle" }, type: "boolean | ((input, option) => boolean)", defaultValue: "true" },
      { name: "backfill", description: { zh: "使用键盘选择选项时回填到输入框", en: "Backfill selected item on keyboard nav" }, type: "boolean", defaultValue: "false" },
      { name: "allowClear", description: { zh: "支持清除", en: "Show clear button" }, type: "boolean | { clearIcon?: JSX.Element }", defaultValue: "false" },
      { name: "notFoundContent", description: { zh: "下拉列表为空时显示的内容", en: "Content when no match" }, type: "JSX.Element" },
      { name: "onChange", description: { zh: "值变化回调", en: "Callback when value changes" }, type: "(value: string) => void" },
      { name: "onSelect", description: { zh: "被选中时调用", en: "Callback when option selected" }, type: "(value: string, option) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "input", description: { zh: "文本输入框", en: "Input control" } },
      { name: "placeholder", description: { zh: "占位符", en: "Placeholder text" } },
      { name: "clear", description: { zh: "清除按钮", en: "Clear button" } },
    ],
    tokens: [
      { name: "controlHeight", description: { zh: "输入框高度", en: "Control height" }, type: "number", defaultValue: "32" },
      { name: "colorBorder", description: { zh: "边框色", en: "Border color" }, type: "string", defaultValue: "#d9d9d9" },
      { name: "borderRadius", description: { zh: "圆角大小", en: "Border radius" }, type: "number", defaultValue: "6" },
    ],
  },
];
