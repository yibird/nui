import { signal } from "nsh";
import {
  Button,
  Checkbox,
  Flex,
  Icon,
  InputNumber,
  Space,
  SpaceAddon,
  SpaceCompact,
  type InputNumberProps,
  type InputNumberValueType,
  type InputRef,
} from "nui";
import type { DemoItemSpec } from "../../types";

export const INPUT_NUMBER_DEMOS: DemoItemSpec[] = [
  {
    id: "input-number-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "数字输入框。",
      en: "Numeric-only input box.",
    },
    code: `import { signal } from "nsh";
import { InputNumber, type InputNumberValueType } from "nui";

const value = signal<InputNumberValueType | null>(3);

<InputNumber
  value={value()}
  min={1}
  max={10}
  onChange={(v) => value.set(v)}
/>`,
    render: () => {
      const value = signal<InputNumberValueType | null>(3);
      return (
        <InputNumber
          value={value()}
          min={1}
          max={10}
          onChange={(v) => value.set(v)}
        />
      );
    },
  },
  {
    id: "input-number-demo-size",
    title: {
      zh: "三种大小",
      en: "Sizes",
    },
    description: {
      zh: "三种大小的数字输入框，当 size 分别为 `large` 和 `small` 时，输入框高度为 `40px` 和 `24px` ，默认高度为 `32px`。",
      en: "There are three sizes available to a numeric input box. By default, the size is `32px`. The two additional sizes are `large` and `small` which means `40px` and `24px`, respectively.",
    },
    code: `import { signal } from "nsh";
import { InputNumber, Space, type InputNumberValueType } from "nui";

const onChange = (value: InputNumberValueType | null) => {
  console.log("changed", value);
};
const value1 = signal<InputNumberValueType | null>(3);
const value2 = signal<InputNumberValueType | null>(3);
const value3 = signal<InputNumberValueType | null>(3);

<Space wrap>
  <InputNumber
    value={value1()}
    size="large"
    min={1}
    max={100000}
    onChange={(v) => { value1.set(v); onChange(v); }}
  />
  <InputNumber
    value={value2()}
    min={1}
    max={100000}
    onChange={(v) => { value2.set(v); onChange(v); }}
  />
  <InputNumber
    value={value3()}
    size="small"
    min={1}
    max={100000}
    onChange={(v) => { value3.set(v); onChange(v); }}
  />
</Space>`,
    render: () => {
      const onChange = (value: InputNumberValueType | null) => {
        console.log("changed", value);
      };
      const value1 = signal<InputNumberValueType | null>(3);
      const value2 = signal<InputNumberValueType | null>(3);
      const value3 = signal<InputNumberValueType | null>(3);
      return (
        <Space wrap>
          <InputNumber
            value={value1()}
            size="large"
            min={1}
            max={100000}
            onChange={(v) => {
              value1.set(v);
              onChange(v);
            }}
          />
          <InputNumber
            value={value2()}
            min={1}
            max={100000}
            onChange={(v) => {
              value2.set(v);
              onChange(v);
            }}
          />
          <InputNumber
            value={value3()}
            size="small"
            min={1}
            max={100000}
            onChange={(v) => {
              value3.set(v);
              onChange(v);
            }}
          />
        </Space>
      );
    },
  },
  {
    id: "input-number-demo-disabled",
    title: {
      zh: "不可用",
      en: "Disabled",
    },
    description: {
      zh: "点击按钮切换可用状态。",
      en: "Click the button to toggle between available and disabled states.",
    },
    code: `import { signal } from "nsh";
import { Button, Flex, InputNumber, type InputNumberValueType } from "nui";

const disabled = signal(true);
const value = signal<InputNumberValueType | null>(3);

<Flex vertical gap={20} align="flex-start">
  <InputNumber
    value={value()}
    min={1}
    max={10}
    disabled={disabled()}
    onChange={(v) => value.set(v)}
  />
  <Button type="primary" onClick={() => disabled.set(!disabled())}>
    Toggle disabled
  </Button>
</Flex>`,
    render: () => {
      const disabled = signal(true);
      const value = signal<InputNumberValueType | null>(3);
      return (
        <Flex vertical gap={20} align="flex-start">
          <InputNumber
            value={value()}
            min={1}
            max={10}
            disabled={disabled()}
            onChange={(v) => value.set(v)}
          />
          <Button type="primary" onClick={() => disabled.set(!disabled())}>
            Toggle disabled
          </Button>
        </Flex>
      );
    },
  },
  {
    id: "input-number-demo-digit",
    title: {
      zh: "高精度小数",
      en: "High precision decimals",
    },
    description: {
      zh: "通过 `stringMode` 开启高精度小数支持，`onChange` 事件将返回 string 类型。对于旧版浏览器，你需要 BigInt polyfill。",
      en: "Use `stringMode` to support high precision decimals support. `onChange` will return string value instead. You need polyfill of BigInt if browser not support.",
    },
    code: `import { signal } from "nsh";
import { InputNumber, type InputNumberValueType } from "nui";

const value = signal<InputNumberValueType | null>("1");

<InputNumber
  value={value()}
  style={{ width: 200 }}
  min="0"
  max="10"
  step="0.00000000000001"
  stringMode
  onChange={(v) => {
    value.set(v);
    console.log("changed", v);
  }}
/>`,
    render: () => {
      const value = signal<InputNumberValueType | null>("1");
      return (
        <InputNumber
          value={value()}
          style={{ width: 200 }}
          min="0"
          max="10"
          step="0.00000000000001"
          stringMode
          onChange={(v) => {
            value.set(v);
            console.log("changed", v);
          }}
        />
      );
    },
  },
  {
    id: "input-number-demo-formatter",
    title: {
      zh: "格式化展示",
      en: "Formatter",
    },
    description: {
      zh: "通过 `formatter` 格式化数字，以展示具有具体含义的数据，往往需要配合 `parser` 一起使用。",
      en: "Display value within it's situation with `formatter`, and we usually use `parser` at the same time.",
    },
    code: `import { signal } from "nsh";
import { InputNumber, Space, type InputNumberProps, type InputNumberValueType } from "nui";

const formatter: InputNumberProps["formatter"] = (value) => {
  const [start, end] = \`\${value ?? ""}\`.split(".");
  const v = \`\${start ?? ""}\`.replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",");
  return \`$ \${end ? \`\${v}.\${end}\` : v}\`;
};

const parser: InputNumberProps["parser"] = (value) =>
  value?.replace(/\\$\\s?|(,*)/g, "") ?? "";

const percentFormatter: InputNumberProps["formatter"] = (value) => \`\${value ?? ""}%\`;
const percentParser: InputNumberProps["parser"] = (value) => value?.replace("%", "") ?? "";

const value1 = signal<InputNumberValueType | null>(1000);
const value2 = signal<InputNumberValueType | null>(100);

<Space>
  <InputNumber
    value={value1()}
    formatter={formatter}
    parser={parser}
    onChange={(v) => { value1.set(v); console.log("changed", v); }}
  />
  <InputNumber
    value={value2()}
    min={0}
    max={100}
    formatter={percentFormatter}
    parser={percentParser}
    onChange={(v) => { value2.set(v); console.log("changed", v); }}
  />
</Space>`,
    render: () => {
      const formatter: InputNumberProps["formatter"] = (value) => {
        const [start, end] = `${value ?? ""}`.split(".");
        const v = `${start ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        return `$ ${end ? `${v}.${end}` : v}`;
      };
      const parser: InputNumberProps["parser"] = (value) =>
        value?.replace(/\$\s?|(,*)/g, "") ?? "";
      const percentFormatter: InputNumberProps["formatter"] = (value) => `${value ?? ""}%`;
      const percentParser: InputNumberProps["parser"] = (value) =>
        value?.replace("%", "") ?? "";
      const value1 = signal<InputNumberValueType | null>(1000);
      const value2 = signal<InputNumberValueType | null>(100);
      return (
        <Space>
          <InputNumber
            value={value1()}
            formatter={formatter}
            parser={parser}
            onChange={(v) => {
              value1.set(v);
              console.log("changed", v);
            }}
          />
          <InputNumber
            value={value2()}
            min={0}
            max={100}
            formatter={percentFormatter}
            parser={percentParser}
            onChange={(v) => {
              value2.set(v);
              console.log("changed", v);
            }}
          />
        </Space>
      );
    },
  },
  {
    id: "input-number-demo-keyboard",
    title: {
      zh: "键盘行为",
      en: "Keyboard",
    },
    description: {
      zh: "使用 `keyboard` 属性可以控制键盘行为。",
      en: "Control keyboard behavior by `keyboard`.",
    },
    code: `import { signal } from "nsh";
import { Checkbox, InputNumber, Space, type InputNumberValueType } from "nui";

const keyboard = signal(true);
const value = signal<InputNumberValueType | null>(3);

<Space>
  <InputNumber
    value={value()}
    min={1}
    max={10}
    keyboard={keyboard()}
    onChange={(v) => value.set(v)}
  />
  <Checkbox
    checked={keyboard()}
    onChange={(e) => keyboard.set(e.target.checked)}
  >
    Toggle keyboard
  </Checkbox>
</Space>`,
    render: () => {
      const keyboard = signal(true);
      const value = signal<InputNumberValueType | null>(3);
      return (
        <Space>
          <InputNumber
            value={value()}
            min={1}
            max={10}
            keyboard={keyboard()}
            onChange={(v) => value.set(v)}
          />
          <Checkbox
            checked={keyboard()}
            onChange={(e) => keyboard.set(e.target.checked)}
          >
            Toggle keyboard
          </Checkbox>
        </Space>
      );
    },
  },
  {
    id: "input-number-demo-change-on-wheel",
    title: {
      zh: "鼠标滚轮",
      en: "Wheel",
    },
    description: {
      zh: "启用鼠标滚轮控制。",
      en: "Control with mouse wheel.",
    },
    code: `import { signal } from "nsh";
import { InputNumber, type InputNumberValueType } from "nui";

const value = signal<InputNumberValueType | null>(3);

<InputNumber
  value={value()}
  min={1}
  max={10}
  changeOnWheel
  onChange={(v) => {
    value.set(v);
    console.log("changed", v);
  }}
/>`,
    render: () => {
      const value = signal<InputNumberValueType | null>(3);
      return (
        <InputNumber
          value={value()}
          min={1}
          max={10}
          changeOnWheel
          onChange={(v) => {
            value.set(v);
            console.log("changed", v);
          }}
        />
      );
    },
  },
  {
    id: "input-number-demo-variant",
    title: {
      zh: "形态变体",
      en: "Variants",
    },
    description: {
      zh: "InputNumber 形态变体，可选 `outlined` `filled` `borderless` `underlined` 四种形态。",
      en: "Variants of InputNumber, there are four variants: `outlined` `filled` `borderless` and `underlined`.",
    },
    code: `import { Flex, InputNumber } from "nui";

<Flex vertical gap={12}>
  <InputNumber placeholder="Outlined" style={{ width: 200 }} />
  <InputNumber placeholder="Filled" variant="filled" style={{ width: 200 }} />
  <InputNumber placeholder="Borderless" variant="borderless" style={{ width: 200 }} />
  <InputNumber placeholder="Underlined" variant="underlined" style={{ width: 200 }} />
</Flex>`,
    render: () => (
      <Flex vertical gap={12}>
        <InputNumber placeholder="Outlined" style={{ width: 200 }} />
        <InputNumber placeholder="Filled" variant="filled" style={{ width: 200 }} />
        <InputNumber placeholder="Borderless" variant="borderless" style={{ width: 200 }} />
        <InputNumber placeholder="Underlined" variant="underlined" style={{ width: 200 }} />
      </Flex>
    ),
  },
  {
    id: "input-number-demo-spinner",
    title: {
      zh: "拨轮",
      en: "Spinner",
    },
    description: {
      zh: "数字拨轮。",
      en: "Digit spinner.",
    },
    code: `import { signal } from "nsh";
import { Flex, InputNumber, type InputNumberValueType } from "nui";

const value1 = signal<InputNumberValueType | null>(3);
const value2 = signal<InputNumberValueType | null>(3);

<Flex vertical gap="medium">
  <InputNumber
    value={value1()}
    mode="spinner"
    min={1}
    max={10}
    placeholder="Outlined"
    style={{ width: 150 }}
    onChange={(v) => { value1.set(v); console.log("changed", v); }}
  />
  <InputNumber
    value={value2()}
    mode="spinner"
    variant="filled"
    min={1}
    max={10}
    placeholder="Filled"
    style={{ width: 150 }}
    onChange={(v) => { value2.set(v); console.log("changed", v); }}
  />
</Flex>`,
    render: () => {
      const value1 = signal<InputNumberValueType | null>(3);
      const value2 = signal<InputNumberValueType | null>(3);
      return (
        <Flex vertical gap="medium">
          <InputNumber
            value={value1()}
            mode="spinner"
            min={1}
            max={10}
            placeholder="Outlined"
            style={{ width: 150 }}
            onChange={(v) => {
              value1.set(v);
              console.log("changed", v);
            }}
          />
          <InputNumber
            value={value2()}
            mode="spinner"
            variant="filled"
            min={1}
            max={10}
            placeholder="Filled"
            style={{ width: 150 }}
            onChange={(v) => {
              value2.set(v);
              console.log("changed", v);
            }}
          />
        </Flex>
      );
    },
  },
  {
    id: "input-number-demo-out-of-range",
    title: {
      zh: "超出边界",
      en: "Out of range",
    },
    description: {
      zh: "当通过受控将 `value` 超出边界时，提供警告样式。",
      en: "Show warning style when `value` is out of range by control.",
    },
    code: `import { signal } from "nsh";
import { Button, InputNumber, Space, type InputNumberValueType } from "nui";

const value = signal<InputNumberValueType | null>("99");

<Space>
  <InputNumber
    value={value()}
    min={1}
    max={10}
    onChange={(v) => value.set(v)}
  />
  <Button type="primary" onClick={() => value.set(99)}>
    Reset
  </Button>
</Space>`,
    render: () => {
      const value = signal<InputNumberValueType | null>("99");
      return (
        <Space>
          <InputNumber
            value={value()}
            min={1}
            max={10}
            onChange={(v) => value.set(v)}
          />
          <Button type="primary" onClick={() => value.set(99)}>
            Reset
          </Button>
        </Space>
      );
    },
  },
  {
    id: "input-number-demo-presuffix",
    title: {
      zh: "前缀/后缀",
      en: "Prefix / Suffix",
    },
    description: {
      zh: "在输入框上添加前缀或后缀图标。",
      en: "Add a prefix or suffix inside input.",
    },
    code: `import { Flex, Icon, InputNumber, SpaceAddon, SpaceCompact } from "nui";

<Flex vertical gap="medium">
  <InputNumber prefix="￥" style={{ width: "100%" }} />
  <SpaceCompact block>
    <SpaceAddon>
      <Icon name="user" size={14} />
    </SpaceAddon>
    <InputNumber prefix="￥" style={{ flex: 1 }} />
  </SpaceCompact>
  <InputNumber prefix="￥" disabled style={{ width: "100%" }} />
  <InputNumber suffix="RMB" style={{ width: "100%" }} />
</Flex>`,
    render: () => (
      <Flex vertical gap="medium">
        <InputNumber prefix="￥" style={{ width: "100%" }} />
        <SpaceCompact block>
          <SpaceAddon>
            <Icon name="user" size={14} />
          </SpaceAddon>
          <InputNumber prefix="￥" style={{ flex: 1 }} />
        </SpaceCompact>
        <InputNumber prefix="￥" disabled style={{ width: "100%" }} />
        <InputNumber suffix="RMB" style={{ width: "100%" }} />
      </Flex>
    ),
  },
  {
    id: "input-number-demo-allow-clear",
    title: {
      zh: "清除图标",
      en: "Allow clear",
    },
    description: {
      zh: "通过 `allowClear` 显示清除按钮，可配合 `clearIcon` 插槽自定义图标，清除时触发 `clear` 事件。",
      en: "Show a clear button with `allowClear`, customize the icon via the `clearIcon` slot, and listen to the `clear` event.",
    },
    code: `import { signal } from "nsh";
import { Flex, Icon, InputNumber, type InputNumberValueType } from "nui";

const value = signal<InputNumberValueType | null>(3);
const custom = signal<InputNumberValueType | null>(10);

<Flex vertical gap="middle">
  <InputNumber
    value={value()}
    allowClear
    style={{ width: "100%" }}
    onChange={(v) => value.set(v)}
    onClear={() => console.log("cleared")}
  />
  <InputNumber
    value={custom()}
    allowClear={{ clearIcon: <Icon name="close-circle-filled" size={12} /> }}
    suffix="RMB"
    style={{ width: "100%" }}
    onChange={(v) => custom.set(v)}
  />
</Flex>`,
    render: () => {
      const value = signal<InputNumberValueType | null>(3);
      const custom = signal<InputNumberValueType | null>(10);
      return (
        <Flex vertical gap="middle">
          <InputNumber
            value={value()}
            allowClear
            style={{ width: "100%" }}
            onChange={(v) => value.set(v)}
            onClear={() => console.log("cleared")}
          />
          <InputNumber
            value={custom()}
            allowClear={{ clearIcon: <Icon name="close-circle-filled" size={12} /> }}
            suffix="RMB"
            style={{ width: "100%" }}
            onChange={(v) => custom.set(v)}
          />
        </Flex>
      );
    },
  },
  {
    id: "input-number-demo-status",
    title: {
      zh: "自定义状态",
      en: "Status",
    },
    description: {
      zh: "使用 `status` 为 InputNumber 添加状态，可选 `error` 或者 `warning`。",
      en: "Add status to InputNumber with `status`, which could be `error` or `warning`.",
    },
    code: `import { Icon, InputNumber, Space } from "nui";

<Space orientation="vertical" style={{ width: "100%" }}>
  <InputNumber status="error" style={{ width: "100%" }} />
  <InputNumber status="warning" style={{ width: "100%" }} />
  <InputNumber status="error" style={{ width: "100%" }} prefix={<Icon name="clock-circle" size={14} />} />
  <InputNumber status="warning" style={{ width: "100%" }} prefix={<Icon name="clock-circle" size={14} />} />
</Space>`,
    render: () => (
      <Space orientation="vertical" style={{ width: "100%" }}>
        <InputNumber status="error" style={{ width: "100%" }} />
        <InputNumber status="warning" style={{ width: "100%" }} />
        <InputNumber
          status="error"
          style={{ width: "100%" }}
          prefix={<Icon name="clock-circle" size={14} />}
        />
        <InputNumber
          status="warning"
          style={{ width: "100%" }}
          prefix={<Icon name="clock-circle" size={14} />}
        />
      </Space>
    ),
  },
  {
    id: "input-number-demo-focus",
    title: {
      zh: "聚焦",
      en: "Focus",
    },
    description: {
      zh: "聚焦额外配置属性。",
      en: "Focus with additional option.",
    },
    code: `import { signal } from "nsh";
import { Button, InputNumber, Space, type InputNumberValueType, type InputRef } from "nui";

const value = signal<InputNumberValueType | null>(999);
let inputRef: InputRef | null = null;

// NSH adaptation: InputRef.focus() focuses the native input control
const handleFocus = () => {
  inputRef?.focus();
};

<Space orientation="vertical" style={{ width: "100%" }}>
  <Space wrap>
    <Button onClick={handleFocus}>Focus at first</Button>
    <Button onClick={handleFocus}>Focus at last</Button>
    <Button onClick={handleFocus}>Focus to select all</Button>
    <Button onClick={handleFocus}>Focus prevent scroll</Button>
  </Space>
  <InputNumber
    ref={(el) => { inputRef = el; }}
    value={value()}
    style={{ width: "100%" }}
    onChange={(v) => value.set(v)}
  />
</Space>`,
    render: () => {
      const value = signal<InputNumberValueType | null>(999);
      let inputRef: InputRef | null = null;
      const handleFocus = () => {
        inputRef?.focus();
      };
      return (
        <Space orientation="vertical" style={{ width: "100%" }}>
          <Space wrap>
            <Button onClick={handleFocus}>Focus at first</Button>
            <Button onClick={handleFocus}>Focus at last</Button>
            <Button onClick={handleFocus}>Focus to select all</Button>
            <Button onClick={handleFocus}>Focus prevent scroll</Button>
          </Space>
          <InputNumber
            ref={(el) => {
              inputRef = el;
            }}
            value={value()}
            style={{ width: "100%" }}
            onChange={(v) => value.set(v)}
          />
        </Space>
      );
    },
  },
  {
    id: "input-number-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 InputNumber 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of the InputNumber by passing objects/functions through",
    },
    code: `import { Flex, InputNumber, type InputNumberProps } from "nui";

const shardRoot = {
  borderWidth: 1,
  borderColor: "#1677ff",
  borderRadius: 8,
  width: 200,
};

const styleObject: InputNumberProps["styles"] = {
  root: shardRoot,
  input: { fontSize: 14 },
};

const styleFn: InputNumberProps["styles"] = ({ props }) =>
  props.size === "large"
    ? {
        root: {
          ...shardRoot,
          backgroundColor: "rgba(250, 250, 250, 0.5)",
          borderColor: "#722ed1",
        },
      }
    : { root: shardRoot };

<Flex vertical gap="medium">
  <InputNumber styles={styleObject} placeholder="Object" />
  <InputNumber styles={styleFn} placeholder="Function" size="large" />
</Flex>`,
    render: () => {
      const shardRoot = {
        borderWidth: 1,
        borderColor: "#1677ff",
        borderRadius: 8,
        width: 200,
      };
      const styleObject: InputNumberProps["styles"] = {
        root: shardRoot,
        input: { fontSize: 14 },
      };
      const styleFn: InputNumberProps["styles"] = ({ props }) =>
        props.size === "large"
          ? {
              root: {
                ...shardRoot,
                backgroundColor: "rgba(250, 250, 250, 0.5)",
                borderColor: "#722ed1",
              },
            }
          : { root: shardRoot };
      return (
        <Flex vertical gap="medium">
          <InputNumber styles={styleObject} placeholder="Object" />
          <InputNumber styles={styleFn} placeholder="Function" size="large" />
        </Flex>
      );
    },
  },
];
