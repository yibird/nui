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
                <InputNumber mode="spinner" defaultValue={5} min={0} max={20} disabled={disabled()} style={{ width: 140 }} />
                <InputNumber allowClear defaultValue={8} disabled={disabled()} style={{ width: 110 }} />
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
      { name: "mode", description: { zh: "展示形态（右置步进或左右拨轮）", en: "Display mode: right handlers or spinner" }, type: "'input' | 'spinner'", defaultValue: "'input'" },
      { name: "controls", description: { zh: "是否显示增减按钮或自定义图标", en: "Show step handlers or custom icons" }, type: "boolean | { upIcon?, downIcon? }", defaultValue: "true" },
      { name: "allowClear", description: { zh: "支持清除", en: "Show clear button" }, type: "boolean | { clearIcon? }", defaultValue: "false" },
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
      { name: "controlOutline", description: { zh: "聚焦外发光颜色", en: "Focus ring color" }, type: "string", defaultValue: "rgba(5,145,255,0.1)" },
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
        title: { zh: "基本", en: "Basic" },
        description: {
          zh: "最简单的用法。",
          en: "The most basic usage.",
        },
        code: `const enabled = signal(true);

<Space align="center">
  <Switch checked={enabled()} onChange={(v) => enabled.set(Boolean(v))} />
</Space>`,
        render: () => {
          const { token } = useToken();
          const enabled = signal(true);
          return (
            <Flex gap={12} align="center" wrap="wrap">
              <Switch
                checked={enabled()}
                onChange={(v) => enabled.set(Boolean(v))}
              />
              <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                {enabled() ? t("已开启", "ON") : t("已关闭", "OFF")}
              </Text>
            </Flex>
          );
        },
      },
      {
        id: "switch-disabled",
        title: { zh: "不可用", en: "Disabled" },
        description: {
          zh: "Switch 失效状态。",
          en: "Disabled state of Switch.",
        },
        code: `const disabled = signal(true);

<Space vertical>
  <Switch disabled={disabled()} defaultChecked />
  <Button type="primary" onPress={() => disabled.set(!disabled())}>
    Toggle disabled
  </Button>
</Space>`,
        render: () => {
          const disabled = signal(true);
          return (
            <View style={{ gap: 12, alignItems: "flex-start" }}>
              <Switch disabled={disabled()} defaultChecked />
              <Button type="primary" onPress={() => disabled.set(!disabled())}>
                {t("切换禁用状态", "Toggle disabled")}
              </Button>
            </View>
          );
        },
      },
      {
        id: "switch-text-icon",
        title: { zh: "文字和图标", en: "Text & icon" },
        description: {
          zh: "带有文字和图标。",
          en: "With text and icon.",
        },
        code: `<Space vertical>
  <Switch checkedChildren="开启" unCheckedChildren="关闭" defaultChecked />
  <Switch checkedChildren="1" unCheckedChildren="0" />
  <Switch
    checkedChildren={<Icon name="check" size={12} />}
    unCheckedChildren={<Icon name="close" size={12} />}
    defaultChecked
  />
</Space>`,
        render: () => (
          <View style={{ gap: 10, alignItems: "flex-start" }}>
            <Switch checkedChildren={t("开启", "ON")} unCheckedChildren={t("关闭", "OFF")} defaultChecked />
            <Switch checkedChildren="1" unCheckedChildren="0" />
            <Switch
              checkedChildren={<Icon name="check" size={12} />}
              unCheckedChildren={<Icon name="close" size={12} />}
              defaultChecked
            />
          </View>
        ),
      },
      {
        id: "switch-size",
        title: { zh: "两种大小", en: "Two sizes" },
        description: {
          zh: 'size="small" 表示小号开关。',
          en: 'size="small" represents a small sized switch.',
        },
        code: `<Space vertical>
  <Switch defaultChecked />
  <Switch size="small" defaultChecked />
</Space>`,
        render: () => (
          <View style={{ gap: 10, alignItems: "flex-start" }}>
            <Switch defaultChecked />
            <Switch size="small" defaultChecked />
          </View>
        ),
      },
      {
        id: "switch-loading",
        title: { zh: "加载中", en: "Loading" },
        description: {
          zh: "标识开关操作仍在执行中，并演示异步切换与自定义值。",
          en: "Mark a pending state of switch, plus async toggle and custom checked values.",
        },
        code: `<Space vertical>
  <Switch loading defaultChecked />
  <Switch size="small" loading />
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
            <View style={{ gap: 12, alignItems: "flex-start" }}>
              <Switch loading defaultChecked />
              <Switch size="small" loading />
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
      {
        id: "switch-semantic",
        title: { zh: "自定义语义化结构的样式", en: "Custom semantic styles" },
        description: {
          zh: "通过 styles 传入对象或函数自定义轨道、内容与指示器的样式。",
          en: "Customize root, content, and indicator styles via object or function styles.",
        },
        code: `<Space align="center">
  <Switch
    defaultChecked
    checkedChildren="ON"
    unCheckedChildren="OFF"
    styles={{
      root: { backgroundColor: "#52c41a" },
      indicator: { backgroundColor: "#ffffff" },
    }}
  />
</Space>`,
        render: () => {
          const active = signal(true);
          return (
            <Flex gap={16} align="center" wrap="wrap">
              <Switch
                checked={active()}
                onChange={(v) => active.set(Boolean(v))}
                checkedChildren={t("开", "ON")}
                unCheckedChildren={t("关", "OFF")}
                styles={{
                  root: { backgroundColor: active() ? "#52c41a" : "#8c8c8c" },
                  indicator: { backgroundColor: "#ffffff" },
                }}
              />
              <Switch
                defaultChecked
                styles={{
                  root: { backgroundColor: "#722ed1" },
                  indicator: { backgroundColor: "#f9f0ff" },
                }}
              />
            </Flex>
          );
        },
      },
    ],
    api: [
      { name: "autoFocus", description: { zh: "组件自动获取焦点", en: "Whether get focus when component mounted" }, type: "boolean", defaultValue: "false" },
      { name: "checked", description: { zh: "指定当前是否选中", en: "Determine whether the Switch is checked" }, type: "boolean | string | number" },
      { name: "defaultChecked", description: { zh: "初始是否选中", en: "Initial checked state" }, type: "boolean | string | number", defaultValue: "false" },
      { name: "checkedChildren", description: { zh: "选中时的内容", en: "Content when checked" }, type: "JSX.Element" },
      { name: "unCheckedChildren", description: { zh: "非选中时的内容", en: "Content when unchecked" }, type: "JSX.Element" },
      { name: "checkedValue", description: { zh: "选中时的自定义值", en: "Custom value when checked" }, type: "boolean | string | number", defaultValue: "true" },
      { name: "unCheckedValue", description: { zh: "未选中时的自定义值", en: "Custom value when unchecked" }, type: "boolean | string | number", defaultValue: "false" },
      { name: "disabled", description: { zh: "是否禁用", en: "Disable switch" }, type: "boolean", defaultValue: "false" },
      { name: "loading", description: { zh: "加载中的开关", en: "Loading state of switch" }, type: "boolean", defaultValue: "false" },
      { name: "size", description: { zh: "开关大小", en: "Size of the Switch" }, type: '"default" | "small"', defaultValue: '"default"' },
      { name: "classes", description: { zh: "自定义内部语义结构的类名", en: "Semantic DOM class names" }, type: "Record<'root' | 'content' | 'indicator', string>" },
      { name: "styles", description: { zh: "自定义内部语义结构的样式", en: "Semantic DOM styles" }, type: "Record<'root' | 'content' | 'indicator', ViewStyle>" },
      { name: "onChange", description: { zh: "变化时回调函数", en: "Callback when state changes" }, type: "(checked: SwitchCheckedValueType) => void" },
      { name: "onClick", description: { zh: "点击时回调函数", en: "Callback when clicked" }, type: "(checked: SwitchCheckedValueType) => void" },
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
        title: { zh: "基本", en: "Basic" },
        description: {
          zh: "基本滑动条。当 range 为 true 时，渲染为双滑块。当 disabled 为 true 时，滑块处于不可用状态。",
          en: "Basic slider. Use range for dual handles and disabled to lock interaction.",
        },
        code: `const disabled = signal(false);

<View style={{ gap: 14, width: "100%" }}>
  <Slider defaultValue={30} disabled={disabled()} />
  <Slider range defaultValue={[20, 50]} disabled={disabled()} />
  <Flex gap={8} align="center">
    <Text>Disabled:</Text>
    <Switch size="small" checked={disabled()} onChange={(v) => disabled.set(Boolean(v))} />
  </Flex>
</View>`,
        render: () => {
          const { token } = useToken();
          const disabled = signal(false);
          return (
            <View style={{ gap: 16, width: "100%", paddingTop: 16 }}>
              <Slider defaultValue={30} disabled={disabled()} />
              <Slider range defaultValue={[20, 50]} disabled={disabled()} />
              <Flex gap={8} align="center">
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>Disabled:</Text>
                <Switch size="small" checked={disabled()} onChange={(v) => disabled.set(Boolean(v))} />
              </Flex>
            </View>
          );
        },
      },
      {
        id: "slider-input-number",
        title: { zh: "带输入框的滑块", en: "Slider with InputNumber" },
        description: {
          zh: "和 InputNumber 组件保持同步，支持整数与小数步长。",
          en: "Synchronize Slider with InputNumber for integer and decimal stepping.",
        },
        code: `const intVal = signal(1);
const decVal = signal(0.5);

<View style={{ gap: 12, width: "100%" }}>
  <Flex gap={16} align="center">
    <View style={{ flex: 1 }}>
      <Slider min={1} max={20} value={intVal()} onChange={(v) => typeof v === "number" && intVal.set(v)} />
    </View>
    <InputNumber min={1} max={20} value={intVal()} style={{ width: 80 }} onChange={(v) => intVal.set(Number(v ?? 1))} />
  </Flex>
  <Flex gap={16} align="center">
    <View style={{ flex: 1 }}>
      <Slider min={0} max={1} step={0.01} value={decVal()} onChange={(v) => typeof v === "number" && decVal.set(v)} />
    </View>
    <InputNumber min={0} max={1} step={0.01} value={decVal()} style={{ width: 80 }} onChange={(v) => decVal.set(Number(v ?? 0))} />
  </Flex>
</View>`,
        render: () => {
          const intVal = signal(1);
          const decVal = signal(0.5);
          return (
            <View style={{ gap: 14, width: "100%" }}>
              <Flex gap={16} align="center">
                <View style={{ flex: 1 }}>
                  <Slider min={1} max={20} value={intVal()} onChange={(v: SliderValue) => typeof v === "number" && intVal.set(v)} />
                </View>
                <InputNumber min={1} max={20} value={intVal()} style={{ width: 80 }} onChange={(v) => intVal.set(Number(v ?? 1))} />
              </Flex>
              <Flex gap={16} align="center">
                <View style={{ flex: 1 }}>
                  <Slider min={0} max={1} step={0.01} value={decVal()} onChange={(v: SliderValue) => typeof v === "number" && decVal.set(v)} />
                </View>
                <InputNumber min={0} max={1} step={0.01} value={decVal()} style={{ width: 80 }} onChange={(v) => decVal.set(Number(v ?? 0))} />
              </Flex>
            </View>
          );
        },
      },
      {
        id: "slider-icon",
        title: { zh: "带 icon 的滑块", en: "Icon Slider" },
        description: {
          zh: "滑块左右可以设置图标来表达业务含义，并根据当前值相对中点高亮对应图标。",
          en: "Flank the slider with min/max icons highlighted relative to the midpoint.",
        },
        code: `const val = signal(10);
const mid = 10;

<Flex gap={12} align="center" style={{ width: "100%" }}>
  <Icon name="dislike" size={18} color={val() < mid ? token().colorPrimary : token().colorTextQuaternary} />
  <View style={{ flex: 1 }}>
    <Slider min={0} max={20} value={val()} onChange={(v) => typeof v === "number" && val.set(v)} />
  </View>
  <Icon name="like" size={18} color={val() >= mid ? token().colorPrimary : token().colorTextQuaternary} />
</Flex>`,
        render: () => {
          const { token } = useToken();
          const val = signal(10);
          const mid = 10;
          return (
            <Flex gap={12} align="center" style={{ width: "100%" }}>
              <Icon name="dislike" size={18} color={val() < mid ? token().colorPrimary : token().colorTextQuaternary} />
              <View style={{ flex: 1 }}>
                <Slider min={0} max={20} value={val()} onChange={(v) => typeof v === "number" && val.set(v)} />
              </View>
              <Icon name="like" size={18} color={val() >= mid ? token().colorPrimary : token().colorTextQuaternary} />
            </Flex>
          );
        },
      },
      {
        id: "slider-tip-formatter",
        title: { zh: "自定义提示", en: "Customize tooltip" },
        description: {
          zh: "使用 tooltip.formatter 可以格式化 Tooltip 的内容，设置 formatter: null 则隐藏 Tooltip。",
          en: "Format tooltip contents with tooltip.formatter, or pass null to hide tooltips completely.",
        },
        code: `<View style={{ gap: 16, width: "100%" }}>
  <Slider defaultValue={30} tooltip={{ formatter: (v) => (v ?? 0) + "%" }} />
  <Slider defaultValue={50} tooltip={{ formatter: null }} />
</View>`,
        render: () => (
          <View style={{ gap: 18, width: "100%", paddingTop: 12 }}>
            <Slider defaultValue={30} tooltip={{ formatter: (v) => `${v ?? 0}%` }} />
            <Slider defaultValue={50} tooltip={{ formatter: null }} />
          </View>
        ),
      },
      {
        id: "slider-event",
        title: { zh: "事件", en: "Event" },
        description: {
          zh: "当 Slider 的值发生改变时触发 onChange；在释放鼠标或键盘按键完成修改时触发 onChangeComplete。",
          en: "onChange fires continuously while moving; onChangeComplete fires on release or key confirmation.",
        },
        code: `<Slider
  defaultValue={30}
  onChange={(v) => lastChange.set(String(v))}
  onChangeComplete={(v) => lastComplete.set(String(v))}
/>
<Slider
  range
  step={10}
  defaultValue={[20, 50]}
  onChange={(v) => lastChange.set(JSON.stringify(v))}
  onChangeComplete={(v) => lastComplete.set(JSON.stringify(v))}
/>`,
        render: () => {
          const { token } = useToken();
          const lastChange = signal("30");
          const lastComplete = signal("-");
          return (
            <View style={{ gap: 14, width: "100%" }}>
              <Slider
                defaultValue={30}
                onChange={(v) => lastChange.set(String(v))}
                onChangeComplete={(v) => lastComplete.set(String(v))}
              />
              <Slider
                range
                step={10}
                defaultValue={[20, 50]}
                onChange={(v) => lastChange.set(JSON.stringify(v))}
                onChangeComplete={(v) => lastComplete.set(JSON.stringify(v))}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`onChange: ${lastChange()} | onChangeComplete: ${lastComplete()}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "slider-mark",
        title: { zh: "带标签的滑块", en: "Graduated slider" },
        description: {
          zh: "使用 marks 标注分段式滑块；included=false 表示离散值关系；step=null 时只能选择 marks 所在位置。",
          en: "Graduated marks with included=true, included=false, marks + step, and step=null.",
        },
        span: 2,
        code: `const marks: SliderMarks = {
  0: "0°C",
  26: "26°C",
  37: "37°C",
  100: { label: <Text style={{ color: "#ff4d4f", fontWeight: "600" }}>100°C</Text> },
};

<Slider marks={marks} defaultValue={37} />
<Slider range marks={marks} defaultValue={[26, 37]} />
<Slider marks={marks} included={false} defaultValue={37} />
<Slider marks={marks} step={10} defaultValue={37} />
<Slider marks={marks} step={null} defaultValue={37} />`,
        render: () => {
          const { token } = useToken();
          const makeMarks = (): SliderMarks => ({
            0: "0°C",
            26: "26°C",
            37: "37°C",
            100: {
              label: <Text style={{ fontSize: 13, lineHeight: 18, fontWeight: "600", color: token().colorError }}>100°C</Text>,
            },
          });
          const row = (lbl: string, node: unknown) => (
            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>{lbl}</Text>
              {node as any}
            </View>
          );
          return (
            <View style={{ gap: 18, width: "100%", paddingHorizontal: 14 }}>
              {row("included = true", <Slider marks={makeMarks()} defaultValue={37} />)}
              {row("range + marks", <Slider range marks={makeMarks()} defaultValue={[26, 37]} />)}
              {row("included = false", <Slider marks={makeMarks()} included={false} defaultValue={37} />)}
              {row("marks & step = 10", <Slider marks={makeMarks()} step={10} defaultValue={37} />)}
              {row("step = null", <Slider marks={makeMarks()} step={null} defaultValue={37} />)}
            </View>
          );
        },
      },
      {
        id: "slider-vertical",
        title: { zh: "垂直", en: "Vertical" },
        description: {
          zh: "垂直方向的 Slider，支持单滑块、双滑块与刻度标记，并预留充足间距防止 Tooltip 互相遮挡。",
          en: "Vertical single, range, and graduated Slider examples spaced cleanly for right-placed tooltips.",
        },
        code: `<Flex gap={88} style={{ height: 220, paddingHorizontal: 24 }}>
  <Slider vertical defaultValue={30} style={{ height: 200 }} />
  <Slider vertical range step={10} defaultValue={[20, 50]} style={{ height: 200 }} />
  <Slider vertical range marks={marks} defaultValue={[26, 37]} style={{ height: 200 }} />
</Flex>`,
        render: () => {
          const { token } = useToken();
          const marks: SliderMarks = {
            0: "0°C",
            26: "26°C",
            37: "37°C",
            100: {
              label: <Text style={{ fontSize: 12, lineHeight: 18, fontWeight: "600", color: token().colorError }}>100°C</Text>,
            },
          };
          return (
            <Flex gap={88} align="center" style={{ height: 224, paddingHorizontal: 24 }}>
              <Slider vertical defaultValue={30} style={{ height: 200 }} />
              <Slider vertical range step={10} defaultValue={[20, 50]} style={{ height: 200 }} />
              <Slider vertical range marks={marks} defaultValue={[26, 37]} style={{ height: 200 }} />
            </Flex>
          );
        },
      },
      {
        id: "slider-show-tooltip",
        title: { zh: "控制 ToolTip 的显示", en: "Tooltip always visible" },
        description: {
          zh: "当 tooltip.open 为 true 时，将始终显示 ToolTip；反之则始终不显示，即使在拖动及移入时也是如此。",
          en: "Force tooltip visibility on or off with tooltip.open.",
        },
        code: `<Slider defaultValue={30} tooltip={{ open: true }} />`,
        render: () => (
          <View style={{ width: "100%", paddingTop: 34, paddingBottom: 6 }}>
            <Slider defaultValue={30} tooltip={{ open: true }} />
          </View>
        ),
      },
      {
        id: "slider-reverse",
        title: { zh: "反向", en: "Reverse" },
        description: {
          zh: "设置 reverse 可以将滑动条置反，进度轨道与键盘左右方向自动镜像。",
          en: "Toggle reverse to flip track direction and horizontal keyboard arrow semantics.",
        },
        code: `const reversed = signal(true);

<View style={{ gap: 14, width: "100%" }}>
  <Slider defaultValue={30} reverse={reversed()} />
  <Slider range defaultValue={[20, 50]} reverse={reversed()} />
  <Flex gap={8} align="center">
    <Text>Reversed:</Text>
    <Switch size="small" checked={reversed()} onChange={(v) => reversed.set(Boolean(v))} />
  </Flex>
</View>`,
        render: () => {
          const { token } = useToken();
          const reversed = signal(true);
          return (
            <View style={{ gap: 14, width: "100%" }}>
              <Slider defaultValue={30} reverse={reversed()} />
              <Slider range defaultValue={[20, 50]} reverse={reversed()} />
              <Flex gap={8} align="center">
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>Reversed:</Text>
                <Switch size="small" checked={reversed()} onChange={(v) => reversed.set(Boolean(v))} />
              </Flex>
            </View>
          );
        },
      },
      {
        id: "slider-draggable-track",
        title: { zh: "范围可拖拽", en: "Draggable track" },
        description: {
          zh: "设置 range={{ draggableTrack: true }} 可直接拖拽选中的区间轨道，保持跨度同步平移。",
          en: "Drag the highlighted track segment to shift both range handles while keeping the span constant.",
        },
        code: `<Slider range={{ draggableTrack: true }} defaultValue={[20, 50]} />`,
        render: () => {
          const { token } = useToken();
          const rangeVal = signal<number[]>([20, 50]);
          return (
            <View style={{ gap: 10, width: "100%" }}>
              <Slider
                range={{ draggableTrack: true }}
                value={rangeVal()}
                onChange={(v) => Array.isArray(v) && rangeVal.set(v)}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("当前区间", "Range")}: [${rangeVal()[0]}, ${rangeVal()[1]}]`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "slider-multiple",
        title: { zh: "多点组合", en: "Multiple handles" },
        description: {
          zh: "支持传入包含三个及以上数值的数组，渲染多个可独立拖拽并支持交叉排序的手柄。",
          en: "Pass an array of three or more numbers to render multiple draggable handles.",
        },
        code: `const multi = signal<number[]>([0, 25, 70]);

<Slider range value={multi()} onChange={(v) => Array.isArray(v) && multi.set(v)} />`,
        render: () => {
          const { token } = useToken();
          const multi = signal<number[]>([0, 25, 70]);
          return (
            <View style={{ gap: 10, width: "100%" }}>
              <Slider
                range
                value={multi()}
                onChange={(v) => Array.isArray(v) && multi.set(v)}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("当前节点", "Values")}: [${multi().join(", ")}]`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "slider-editable",
        title: { zh: "动态增减节点", en: "Editable handles" },
        description: {
          zh: "配置 range={{ editable: true, minCount: 1, maxCount: 5 }}：点击空白轨道新增节点，将节点纵向拖出轨道或聚焦按 Delete/Backspace 删除。",
          en: "Click rail to add handles (up to maxCount); drag perpendicular >48px or press Delete/Backspace to remove (down to minCount).",
        },
        code: `const nodes = signal<number[]>([20, 60]);

<Slider
  range={{ editable: true, minCount: 1, maxCount: 5 }}
  value={nodes()}
  onChange={(v) => Array.isArray(v) && nodes.set(v)}
/>`,
        render: () => {
          const { token } = useToken();
          const nodes = signal<number[]>([20, 60]);
          return (
            <View style={{ gap: 10, width: "100%" }}>
              <Slider
                range={{ editable: true, minCount: 1, maxCount: 5 }}
                value={nodes()}
                onChange={(v) => Array.isArray(v) && nodes.set(v)}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("节点数", "Handles")} (${nodes().length}/5): [${nodes().join(", ")}]`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "slider-disabled-item",
        title: { zh: "单独禁用滑块", en: "Individually disabled handles" },
        description: {
          zh: "向 disabled 传入布尔数组，可针对多滑块中的特定手柄单独禁用。",
          en: "Pass a boolean array to disabled to lock individual handles independently.",
        },
        code: `<Slider range defaultValue={[20, 50, 80]} disabled={[false, true, false]} />`,
        render: () => (
          <View style={{ width: "100%" }}>
            <Slider range defaultValue={[20, 50, 80]} disabled={[false, true, false]} />
          </View>
        ),
      },
      {
        id: "slider-style-class",
        title: { zh: "自定义语义结构的样式和类", en: "Semantic classes & styles" },
        description: {
          zh: "通过 styles / classes 自定义 root、rail、tracks、track、handle 等语义部位样式。",
          en: "Customize root, rail, tracks, track, and handle parts via classes and styles.",
        },
        code: `<Slider
  range
  defaultValue={[20, 65]}
  styles={{
    rail: { backgroundColor: "rgba(114,46,209,0.14)" },
    track: { backgroundColor: "#722ed1" },
    handle: { borderColor: "#722ed1" },
  }}
/>`,
        render: () => (
          <View style={{ width: "100%" }}>
            <Slider
              range
              defaultValue={[20, 65]}
              styles={{
                rail: { backgroundColor: "rgba(114,46,209,0.14)" },
                track: { backgroundColor: "#722ed1" },
                handle: { borderColor: "#722ed1" },
              }}
            />
          </View>
        ),
      },
    ],
    api: [
      { name: "classes", description: { zh: "用于自定义 Slider 内部各语义化结构类名", en: "Semantic class names" }, type: "Record<SliderSemanticName, string> | ((info) => ...)", defaultValue: "-" },
      { name: "defaultValue", description: { zh: "设置初始取值", en: "Default initial value" }, type: "number | number[]", defaultValue: "0 | [0, 0]" },
      { name: "disabled", description: { zh: "禁用状态，传入布尔数组可单独禁用某些手柄", en: "Disable slider or specific handles" }, type: "boolean | boolean[]", defaultValue: "false" },
      { name: "dots", description: { zh: "是否只能拖拽到刻度上（渲染刻度点）", en: "Whether thumb renders/snaps to step dots" }, type: "boolean", defaultValue: "false" },
      { name: "included", description: { zh: "marks 不为空对象时有效，值为 true 时表示值为包含关系", en: "Show continuous highlighted track" }, type: "boolean", defaultValue: "true" },
      { name: "keyboard", description: { zh: "支持使用键盘操作（方向键、Home/End、PageUp/Down）", en: "Enable keyboard navigation" }, type: "boolean", defaultValue: "true" },
      { name: "marks", description: { zh: "刻度标记，key 类型为 number 且在 [min, max] 范围内", en: "Tick marks dictionary" }, type: "Record<number, JSX.Element | SliderMarkObj>", defaultValue: "{}" },
      { name: "max", description: { zh: "最大值", en: "Maximum value" }, type: "number", defaultValue: "100" },
      { name: "min", description: { zh: "最小值", en: "Minimum value" }, type: "number", defaultValue: "0" },
      { name: "orientation", description: { zh: "滑动方向（优先级高于 vertical）", en: "Slider orientation (overrides vertical)" }, type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'" },
      { name: "range", description: { zh: "双/多滑块模式，或传入 { draggableTrack, editable, minCount, maxCount }", en: "Range mode boolean or RangeConfig object" }, type: "boolean | SliderRangeConfig", defaultValue: "false" },
      { name: "reverse", description: { zh: "反向坐标轴", en: "Reverse coordinate axis" }, type: "boolean", defaultValue: "false" },
      { name: "startPoint", description: { zh: "单滑块高亮轨道的起始值", en: "Track start point for single slider" }, type: "number", defaultValue: "-" },
      { name: "step", description: { zh: "步长，取值必须大于 0 并且可被 (max - min) 整除；null 表示仅停靠在 marks", en: "Step increment; null snaps to marks only" }, type: "number | null", defaultValue: "1" },
      { name: "styles", description: { zh: "用于自定义 Slider 内部各语义化结构样式", en: "Semantic inline styles" }, type: "Record<SliderSemanticName, StyleProp<ViewStyle>> | ((info) => ...)", defaultValue: "-" },
      { name: "tooltip", description: { zh: "Tooltip 配置项（open / formatter / placement / autoAdjustOverflow / getPopupContainer）", en: "Tooltip configuration object" }, type: "SliderTooltipProps", defaultValue: "-" },
      { name: "value", description: { zh: "设置当前取值（受控）", en: "Controlled current value" }, type: "number | number[]", defaultValue: "-" },
      { name: "vertical", description: { zh: "垂直方向（建议使用 orientation='vertical'）", en: "Vertical orientation" }, type: "boolean", defaultValue: "false" },
    ],
    events: [
      { name: "onChange", description: { zh: "当 Slider 的值发生改变时，会触发此事件", en: "Fired when value changes" }, type: "(value: number | number[]) => void" },
      { name: "onChangeComplete", description: { zh: "在释放鼠标或键盘按键完成修改时触发", en: "Fired when drag or keyboard update completes" }, type: "(value: number | number[]) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "rail", description: { zh: "底层轨道", en: "Background rail" } },
      { name: "tracks", description: { zh: "高亮轨道集合", en: "Active tracks wrapper" } },
      { name: "track", description: { zh: "高亮选中段", en: "Active range track" } },
      { name: "handle", description: { zh: "拖拽滑块手柄", en: "Draggable thumb handle" } },
    ],
    tokens: [
      { name: "controlSize", description: { zh: "滑动条控制尺寸", en: "Slider control size" }, type: "number", defaultValue: "10" },
      { name: "dotActiveBorderColor", description: { zh: "刻度点激活边框色", en: "Active dot border color" }, type: "string", defaultValue: "#91caff" },
      { name: "dotBorderColor", description: { zh: "刻度点默认边框色", en: "Default dot border color" }, type: "string", defaultValue: "#f0f0f0" },
      { name: "dotSize", description: { zh: "刻度点尺寸", en: "Dot diameter" }, type: "number", defaultValue: "8" },
      { name: "handleActiveColor", description: { zh: "滑块激活边框色", en: "Active handle border color" }, type: "string", defaultValue: "#1677ff" },
      { name: "handleActiveOutlineColor", description: { zh: "滑块激活外圈光晕色", en: "Active handle focus ring color" }, type: "string", defaultValue: "rgba(22, 119, 255, 0.2)" },
      { name: "handleColor", description: { zh: "滑块默认边框色", en: "Default handle border color" }, type: "string", defaultValue: "#91caff" },
      { name: "handleColorDisabled", description: { zh: "滑块禁用边框色", en: "Disabled handle border color" }, type: "string", defaultValue: "#bfbfbf" },
      { name: "handleLineWidth", description: { zh: "滑块默认边框宽度", en: "Default handle border width" }, type: "number", defaultValue: "2" },
      { name: "handleLineWidthHover", description: { zh: "滑块悬停/激活边框宽度", en: "Hovered/active handle border width" }, type: "number", defaultValue: "2.5" },
      { name: "handleSize", description: { zh: "滑块默认直径", en: "Default handle diameter" }, type: "number", defaultValue: "10" },
      { name: "handleSizeHover", description: { zh: "滑块悬停/激活直径", en: "Hovered/active handle diameter" }, type: "number", defaultValue: "12" },
      { name: "railBg", description: { zh: "轨道底色", en: "Rail background color" }, type: "string", defaultValue: "rgba(0, 0, 0, 0.04)" },
      { name: "railHoverBg", description: { zh: "轨道悬停底色", en: "Hovered rail background color" }, type: "string", defaultValue: "rgba(0, 0, 0, 0.06)" },
      { name: "railSize", description: { zh: "轨道粗细", en: "Rail thickness" }, type: "number", defaultValue: "4" },
      { name: "trackBg", description: { zh: "高亮轨道底色", en: "Active track background" }, type: "string", defaultValue: "#91caff" },
      { name: "trackBgDisabled", description: { zh: "禁用轨道底色", en: "Disabled track background" }, type: "string", defaultValue: "rgba(0, 0, 0, 0.04)" },
      { name: "trackHoverBg", description: { zh: "高亮轨道悬停底色", en: "Hovered active track background" }, type: "string", defaultValue: "#69b1ff" },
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
    badge: "Single, multiple, tags, search & responsive",
    description: {
      zh: "下拉选择器，弹出一个下拉菜单给用户选择操作，支持搜索、多选、标签、自动分词、响应式折叠、maxCount 与自定义渲染。",
      en: "A dropdown menu for displaying choices with search, multiple/tags modes, token separators, responsive tag collapse, maxCount, and custom rendering.",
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
        title: { zh: "基本与可搜索", en: "Basic & Searchable" },
        description: {
          zh: "展开可搜索 Select 时后缀图标切换为放大镜，无匹配项展示 Empty 精简空状态；悬停或聚焦时显现清除按钮。",
          en: "Suffix swaps to a search icon while open, empty search renders the simple Empty state, and clear shows on hover/focus.",
        },
        code: `const role = signal<SelectValue>("dev");

<Select
  value={role()}
  showSearch
  allowClear
  placeholder="Select a role"
  style={{ width: 240 }}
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
        id: "select-size",
        title: { zh: "三种大小", en: "Sizes" },
        description: {
          zh: "高度与标签严格对标 antdv-next：large（40px/标签 32px）、default（32px/标签 24px）、small（24px/标签 16px）。",
          en: "Exact antdv-next dimensions: large (40px/32px tag), middle (32px/24px tag), and small (24px/16px tag).",
        },
        code: `const sz = signal<"small" | "middle" | "large">("middle");

<Radio.Group optionType="button" value={sz()} options={["large", "middle", "small"]} onChange={...} />
<Select size={sz()} defaultValue="a10" options={opts} />
<Select size={sz()} mode="multiple" defaultValue={["a10", "c12"]} options={opts} />`,
        render: () => {
          const sz = signal<"small" | "middle" | "large">("middle");
          const opts = ["a10", "b11", "c12", "d13"].map((v) => ({ value: v, label: v }));
          return (
            <View style={{ gap: 10, width: "100%" }}>
              <Radio.Group
                optionType="button"
                size="small"
                value={sz()}
                options={[
                  { label: "Large", value: "large" },
                  { label: "Default", value: "middle" },
                  { label: "Small", value: "small" },
                ]}
                onChange={(v) => sz.set(v as "small" | "middle" | "large")}
              />
              <Select size={sz()} defaultValue="a10" options={opts} style={{ width: 200 }} />
              <Select size={sz()} mode="multiple" defaultValue={["a10", "c12"]} options={opts} style={{ width: "100%" }} />
            </View>
          );
        },
      },
      {
        id: "select-multiple-tags",
        title: { zh: "多选、标签、自动分词与 maxCount", en: "Multiple, Tags, TokenSeparators & maxCount" },
        description: {
          zh: "mode=\"multiple\" 支持 maxCount={3} 计数并自动禁用其余选项；mode=\"tags\" 支持回车与逗号分词创建新标签。",
          en: "Multi-select with maxCount={3} suffix counter and tags mode with comma tokenization.",
        },
        code: `const skills = signal<SelectValue>(["ts", "nsh"]);
const tags = signal<SelectValue>(["stable"]);

<Space direction="vertical" style={{ width: "100%" }}>
  <Select mode="multiple" maxCount={3} value={skills()} options={...} onChange={(v) => skills.set(v)} />
  <Select mode="tags" tokenSeparators={[","]} value={tags()} options={...} onChange={(v) => tags.set(v)} />
</Space>`,
        render: () => {
          const skills = signal<SelectValue>(["ts", "nsh"]);
          const tags = signal<SelectValue>(["stable"]);
          return (
            <View style={{ gap: 12, width: "100%" }}>
              <Select
                mode="multiple"
                allowClear
                maxCount={3}
                value={skills()}
                placeholder={t("最多选择 3 项", "Pick up to 3 skills")}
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
                tokenSeparators={[","]}
                value={tags()}
                placeholder={t("输入并回车或用逗号分隔创建标签", "Type, enter, or comma to add tags")}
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
        id: "select-responsive",
        title: { zh: "响应式 maxTagCount", en: "Responsive maxTagCount" },
        description: {
          zh: "设置 maxTagCount=\"responsive\" 根据容器可用宽度自动将多余标签折叠为 + N ...。",
          en: "Collapse overflowing tags into + N ... dynamically based on container width.",
        },
        code: `<Select
  mode="multiple"
  maxTagCount="responsive"
  value={vals()}
  options={opts}
  style={{ width: "100%" }}
/>`,
        render: () => {
          const vals = signal<SelectValue>(["a10", "b11", "c12", "d13", "e14"]);
          const opts = ["a10", "b11", "c12", "d13", "e14", "f15"].map((v) => ({
            value: v,
            label: `Item ${v}`,
          }));
          return (
            <Select
              mode="multiple"
              allowClear
              maxTagCount="responsive"
              value={vals()}
              options={opts}
              style={{ width: "100%" }}
              onChange={(v) => vals.set(v)}
            />
          );
        },
      },
      {
        id: "select-groups-custom",
        title: { zh: "分组、自定义渲染与扩展菜单", en: "Groups, optionRender & popupRender" },
        description: {
          zh: "支持嵌套分组、optionRender 状态点、popupRender 扩展底部操作。",
          en: "Grouped options, custom optionRender rows, and extended popup footer via popupRender.",
        },
        code: `<Select
  defaultValue="prod"
  options={[{ label: "Core", options: [{ value: "dev", label: "Dev" }, { value: "prod", label: "Prod" }] }]}
  optionRender={({ option }) => ...}
  popupRender={(menu) => <View>{menu}<Divider /><Button size="small" block>Add env</Button></View>}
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
              popupRender={(menu) => (
                <View>
                  {menu}
                  <Divider style={{ marginVertical: 4 }} />
                  <View style={{ padding: 4 }}>
                    <Button size="small" type="text" block onClick={() => message.info(t("新增环境", "Add environment"))}>
                      {t("+ 新建环境", "+ Add environment")}
                    </Button>
                  </View>
                </View>
              )}
              onChange={(v) => env.set(v)}
            />
          );
        },
      },
      {
        id: "select-variants",
        title: { zh: "形态变体、前后缀与状态", en: "Variants, Prefix & Status" },
        description: {
          zh: "展示 outlined/filled/underlined/borderless 形态，filled 下多选标签自带白底描边。",
          en: "Compare outlined, filled, underlined, and borderless variants; filled tags render crisp white chips.",
        },
        code: `<Space wrap>
  <Select variant="filled" mode="multiple" defaultValue={["a"]} options={...} />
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
              <Select variant="filled" mode="multiple" defaultValue={["a"]} options={opts} style={{ width: 170 }} />
              <Select variant="underlined" defaultValue="a" options={opts} style={{ width: 130 }} />
              <Select variant="borderless" defaultValue="a" options={opts} style={{ width: 130 }} />
              <Select status="error" loading prefix={<Icon name="user" size={13} />} defaultValue="a" options={opts} style={{ width: 150 }} />
            </Flex>
          );
        },
      },
    ],
    api: [
      { name: "value", description: { zh: "当前选中的条目", en: "Current selected option(s)" }, type: "RawValue | RawValue[] | LabeledValue | LabeledValue[]" },
      { name: "options", description: { zh: "数据化配置选项内容", en: "Options configuration array" }, type: "SelectOptionItem[]" },
      { name: "mode", description: { zh: "设置 Select 的模式", en: "Selection mode" }, type: '"multiple" | "tags"' },
      { name: "showSearch", description: { zh: "是否可搜索（支持对象配置）", en: "Enable search (boolean or config object)" }, type: "boolean | SelectSearchConfig", defaultValue: "false" },
      { name: "optionFilterProp", description: { zh: "搜索过滤属性（支持多字段数组）", en: "Property name(s) used when filtering" }, type: "string | string[]" },
      { name: "filterSort", description: { zh: "搜索结果排序函数", en: "Comparator to sort filtered options" }, type: "(a, b, info) => number" },
      { name: "tokenSeparators", description: { zh: "多选/标签模式自动分词分隔符", en: "Separators for automatic tokenization" }, type: "string[]" },
      { name: "maxCount", description: { zh: "最大可选数量（自动展示计数并禁用剩余项）", en: "Max selectable items with counter" }, type: "number" },
      { name: "allowClear", description: { zh: "悬停或聚焦时显示清除按钮", en: "Show clear button on hover/focus" }, type: "boolean | { clearIcon?: JSX.Element }", defaultValue: "false" },
      { name: "maxTagCount", description: { zh: "最多显示多少个 tag（支持 responsive）", en: "Max tag count (or 'responsive')" }, type: 'number | "responsive"' },
      { name: "tagRender / labelRender", description: { zh: "自定义多选标签 / 单选展示文案", en: "Custom tag or selected label renderer" }, type: "function" },
      { name: "variant", description: { zh: "形态变体", en: "Variant style" }, type: '"outlined" | "filled" | "borderless" | "underlined"', defaultValue: '"outlined"' },
      { name: "loading", description: { zh: "加载中状态", en: "Indicate loading state" }, type: "boolean", defaultValue: "false" },
      { name: "optionRender", description: { zh: "自定义下拉选项渲染", en: "Custom dropdown option renderer" }, type: "({ option, index }) => JSX.Element" },
      { name: "popupRender", description: { zh: "自定义下拉菜单容器", en: "Extend popup menu element" }, type: "(menu: JSX.Element) => JSX.Element" },
      { name: "onChange", description: { zh: "选中 option 或输入变化时调用", en: "Callback when selection changes" }, type: "(value, option?) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "prefix", description: { zh: "前缀区域", en: "Prefix slot" } },
      { name: "content", description: { zh: "已选内容区域", en: "Selected content container" } },
      { name: "input", description: { zh: "搜索输入控件", en: "Search input node" } },
      { name: "placeholder", description: { zh: "占位文案", en: "Placeholder element" } },
      { name: "item", description: { zh: "多选标签项", en: "Multi-select tag item" } },
      { name: "itemRemove", description: { zh: "标签关闭按钮", en: "Tag remove icon" } },
      { name: "suffix", description: { zh: "后缀箭头容器", en: "Suffix arrow slot" } },
      { name: "clear", description: { zh: "清除按钮", en: "Clear icon button" } },
    ],
    tokens: [
      { name: "controlHeight", description: { zh: "默认高度（sm=24, mid=32, lg=40）", en: "Default height" }, type: "number", defaultValue: "32" },
      { name: "controlItemBgActive", description: { zh: "选中选项背景", en: "Selected option background" }, type: "string", defaultValue: "#e6f4ff" },
      { name: "controlItemBgActiveHover", description: { zh: "选中选项悬停背景", en: "Selected option hover background" }, type: "string", defaultValue: "#bae0ff" },
      { name: "borderRadius", description: { zh: "容器圆角", en: "Trigger border radius" }, type: "number", defaultValue: "6" },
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
      { name: "controlOutline", description: { zh: "聚焦外发光颜色", en: "Focus ring color" }, type: "string", defaultValue: "rgba(5,145,255,0.1)" },
    ],
  },
];
