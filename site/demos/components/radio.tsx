import { signal, Text, View } from "nsh";
import {
  Button,
  Flex,
  Icon,
  Input,
  Radio,
  RadioButton,
  RadioGroup,
  Space,
  type RadioGroupProps,
  type RadioOptionType,
} from "nui";
import type { DemoItemSpec } from "../../types";

const DOT_CHART_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><circle cx="9" cy="14" r="1.5"/><circle cx="13" cy="9" r="1.5"/><circle cx="18" cy="12" r="1.5"/><circle cx="16" cy="16" r="1.2"/></svg>`;

export const RADIO_DEMOS: DemoItemSpec[] = [
  {
    id: "radio-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "最简单的用法。",
      en: "The simplest use.",
    },
    code: `import { signal } from "nsh";
import { Radio } from "nui";

const val = signal(false);

<Radio checked={val()} onChange={(e) => val.set(e.target.checked)}>
  Radio
</Radio>`,
    render: () => {
      const val = signal(false);
      return (
        <Radio checked={val()} onChange={(e) => val.set(e.target.checked)}>
          Radio
        </Radio>
      );
    },
  },
  {
    id: "radio-demo-disabled",
    title: {
      zh: "不可用",
      en: "disabled",
    },
    description: {
      zh: "Radio 不可用。",
      en: "Radio unavailable.",
    },
    code: `import { signal } from "nsh";
import { Button, Radio, Space } from "nui";

const disabled = signal(true);

<Space orientation="vertical">
  <Space>
    <Radio checked={false} disabled={disabled()}>Disabled</Radio>
    <Radio checked={true} disabled={disabled()}>Disabled</Radio>
  </Space>
  <Button type="primary" onClick={() => disabled.set(!disabled())}>
    Toggle disabled
  </Button>
</Space>`,
    render: () => {
      const disabled = signal(true);
      return (
        <Space orientation="vertical">
          <Space>
            <Radio checked={false} disabled={disabled()}>
              Disabled
            </Radio>
            <Radio checked={true} disabled={disabled()}>
              Disabled
            </Radio>
          </Space>
          <Button type="primary" onClick={() => disabled.set(!disabled())}>
            Toggle disabled
          </Button>
        </Space>
      );
    },
  },
  {
    id: "radio-demo-radiogroup",
    title: {
      zh: "单选组合",
      en: "Radio Group",
    },
    description: {
      zh: "一组互斥的 Radio 配合使用。",
      en: "A group of radio components.",
    },
    code: `import { signal, Text } from "nsh";
import { Flex, Icon, RadioGroup, type RadioOptionType } from "nui";

const options: RadioOptionType[] = [
  { value: 1, class: "option-1", label: "LineChat" },
  { value: 2, class: "option-2", label: "DotChart" },
  { value: 3, class: "option-3", label: "BarChart" },
  { value: 4, class: "option-4", label: "PieChart" },
];
const val = signal<unknown>(1);

<RadioGroup
  value={val()}
  options={options}
  onChange={(value) => val.set(value)}
  labelRender={({ item }) => (
    <Flex gap="small" justify="center" align="center" vertical>
      {item.value === 1 && <Icon name="line-chart" size={18} />}
      {item.value === 2 && <Icon svg={DOT_CHART_SVG} size={18} />}
      {item.value === 3 && <Icon name="bar-chart" size={18} />}
      {item.value === 4 && <Icon name="pie-chart" size={18} />}
      <Text>{String(item.label)}</Text>
    </Flex>
  )}
/>`,
    render: () => {
      const options: RadioOptionType[] = [
        { value: 1, class: "option-1", label: "LineChat" },
        { value: 2, class: "option-2", label: "DotChart" },
        { value: 3, class: "option-3", label: "BarChart" },
        { value: 4, class: "option-4", label: "PieChart" },
      ];
      const val = signal<unknown>(1);
      const renderIcon = (v: unknown) => {
        if (v === 1) return <Icon name="line-chart" size={18} />;
        if (v === 2) return <Icon svg={DOT_CHART_SVG} size={18} />;
        if (v === 3) return <Icon name="bar-chart" size={18} />;
        return <Icon name="pie-chart" size={18} />;
      };
      return (
        <RadioGroup
          value={val()}
          options={options}
          onChange={(value) => val.set(value)}
          labelRender={({ item }) => (
            <Flex gap="small" justify="center" align="center" vertical>
              {renderIcon(item.value)}
              <Text>{String(item.label)}</Text>
            </Flex>
          )}
        />
      );
    },
  },
  {
    id: "radio-demo-radiogroup-more",
    title: {
      zh: "Radio.Group 垂直",
      en: "Vertical Radio.Group",
    },
    description: {
      zh: "垂直的 Radio.Group，配合更多输入框选项。",
      en: "Vertical Radio.Group, with more radios.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Flex, Input, Radio, RadioGroup, type RadioGroupProps } from "nui";

const val = signal<unknown>(1);
const buttonOptions: RadioGroupProps["options"] = [
  { label: "Apple", value: "Apple", class: "label-1" },
  { label: "Pear", value: "Pear", class: "label-2" },
  { label: "Orange", value: "Orange", title: "Orange", class: "label-3" },
];

<Flex align="flex-start" gap="large">
  <View style={{ flex: 1 }}>
    <RadioGroup value={val()} vertical onChange={(value) => val.set(value)}>
      <Radio value={1}>Option A</Radio>
      <Radio value={2}>Option B</Radio>
      <Radio value={3}>Option C</Radio>
      <Radio value={4}>
        <Flex align="center" gap={10}>
          <Text>More...</Text>
          <If when={val() === 4}>
            <Input style={{ width: 100 }} />
          </If>
        </Flex>
      </Radio>
    </RadioGroup>
  </View>
  <View style={{ flex: 1 }}>
    <RadioGroup options={buttonOptions} optionType="button" vertical />
  </View>
</Flex>`,
    render: () => {
      const val = signal<unknown>(1);
      const buttonOptions: RadioGroupProps["options"] = [
        { label: "Apple", value: "Apple", class: "label-1" },
        { label: "Pear", value: "Pear", class: "label-2" },
        { label: "Orange", value: "Orange", title: "Orange", class: "label-3" },
      ];
      return (
        <Flex align="flex-start" gap="large">
          <View style={{ flex: 1 }}>
            <RadioGroup value={val()} vertical onChange={(value) => val.set(value)}>
              <Radio value={1}>Option A</Radio>
              <Radio value={2}>Option B</Radio>
              <Radio value={3}>Option C</Radio>
              <Radio value={4}>
                <Flex align="center" gap={10}>
                  <Text>More...</Text>
                  <If when={val() === 4}>
                    <Input style={{ width: 100 }} />
                  </If>
                </Flex>
              </Radio>
            </RadioGroup>
          </View>
          <View style={{ flex: 1 }}>
            <RadioGroup options={buttonOptions} optionType="button" vertical />
          </View>
        </Flex>
      );
    },
  },
  {
    id: "radio-demo-radiogroup-block",
    title: {
      zh: "Block 单选组合",
      en: "Block Radio.Group",
    },
    description: {
      zh: "`block` 属性将使 Radio.Group 撑满父容器。",
      en: "The `block` property will make a Radio.Group fit to its parent width.",
    },
    code: `import { signal } from "nsh";
import { Flex, RadioGroup, type RadioOptionType } from "nui";

const options: RadioOptionType[] = [
  { label: "Apple", value: "Apple" },
  { label: "Pear", value: "Pear" },
  { label: "Orange", value: "Orange" },
];
const value = signal<unknown>("Apple");

<Flex vertical gap="medium">
  <RadioGroup value={value()} block options={options} onChange={(v) => value.set(v)} />
  <RadioGroup
    value={value()}
    block
    options={options}
    optionType="button"
    buttonStyle="solid"
    onChange={(v) => value.set(v)}
  />
  <RadioGroup
    value={value()}
    block
    options={options}
    optionType="button"
    onChange={(v) => value.set(v)}
  />
</Flex>`,
    render: () => {
      const options: RadioOptionType[] = [
        { label: "Apple", value: "Apple" },
        { label: "Pear", value: "Pear" },
        { label: "Orange", value: "Orange" },
      ];
      const value = signal<unknown>("Apple");
      return (
        <Flex vertical gap="medium">
          <RadioGroup value={value()} block options={options} onChange={(v) => value.set(v)} />
          <RadioGroup
            value={value()}
            block
            options={options}
            optionType="button"
            buttonStyle="solid"
            onChange={(v) => value.set(v)}
          />
          <RadioGroup
            value={value()}
            block
            options={options}
            optionType="button"
            onChange={(v) => value.set(v)}
          />
        </Flex>
      );
    },
  },
  {
    id: "radio-demo-radiogroup-options",
    title: {
      zh: "Radio.Group 组合 - 配置方式",
      en: "Radio.Group group - optional",
    },
    description: {
      zh: "通过配置 `options` 参数来渲染单选框。也可通过 `optionType` 参数来设置 Radio 类型。",
      en: "Render radios by configuring `options`. Radio type can also be set through the `optionType` parameter.",
    },
    code: `import { signal } from "nsh";
import { Flex, RadioGroup, type RadioOptionType } from "nui";

const plainOptions = ["Apple", "Pear", "Orange"];
const options: RadioOptionType[] = [
  { label: "Apple", value: "Apple" },
  { label: "Pear", value: "Pear" },
  { label: "Orange", value: "Orange", title: "Orange" },
];
const optionsWithDisabled: RadioOptionType[] = [
  { label: "Apple", value: "Apple" },
  { label: "Pear", value: "Pear" },
  { label: "Orange", value: "Orange", disabled: true },
];
const value1 = signal<unknown>("Apple");
const value2 = signal<unknown>("Apple");
const value3 = signal<unknown>("Apple");
const value4 = signal<unknown>("Apple");

<Flex vertical gap="medium">
  <RadioGroup value={value1()} options={plainOptions} onChange={(v) => value1.set(v)} />
  <RadioGroup value={value2()} options={optionsWithDisabled} onChange={(v) => value2.set(v)} />
  <RadioGroup value={value3()} options={options} optionType="button" onChange={(v) => value3.set(v)} />
  <RadioGroup
    value={value4()}
    options={optionsWithDisabled}
    optionType="button"
    buttonStyle="solid"
    onChange={(v) => value4.set(v)}
  />
</Flex>`,
    render: () => {
      const plainOptions = ["Apple", "Pear", "Orange"];
      const options: RadioOptionType[] = [
        { label: "Apple", value: "Apple" },
        { label: "Pear", value: "Pear" },
        { label: "Orange", value: "Orange", title: "Orange" },
      ];
      const optionsWithDisabled: RadioOptionType[] = [
        { label: "Apple", value: "Apple" },
        { label: "Pear", value: "Pear" },
        { label: "Orange", value: "Orange", disabled: true },
      ];
      const value1 = signal<unknown>("Apple");
      const value2 = signal<unknown>("Apple");
      const value3 = signal<unknown>("Apple");
      const value4 = signal<unknown>("Apple");
      return (
        <Flex vertical gap="medium">
          <RadioGroup value={value1()} options={plainOptions} onChange={(v) => value1.set(v)} />
          <RadioGroup
            value={value2()}
            options={optionsWithDisabled}
            onChange={(v) => value2.set(v)}
          />
          <RadioGroup
            value={value3()}
            options={options}
            optionType="button"
            onChange={(v) => value3.set(v)}
          />
          <RadioGroup
            value={value4()}
            options={optionsWithDisabled}
            optionType="button"
            buttonStyle="solid"
            onChange={(v) => value4.set(v)}
          />
        </Flex>
      );
    },
  },
  {
    id: "radio-demo-radiobutton",
    title: {
      zh: "按钮样式",
      en: "radio style",
    },
    description: {
      zh: "按钮样式的单选组合。",
      en: "The combination of radio button style.",
    },
    code: `import { signal } from "nsh";
import { Flex, RadioButton, RadioGroup } from "nui";

const value = signal<unknown>("a");

<Flex vertical gap="medium">
  <RadioGroup value={value()} onChange={(v) => value.set(v)}>
    <RadioButton value="a">Hangzhou</RadioButton>
    <RadioButton value="b">Shanghai</RadioButton>
    <RadioButton value="c">Beijing</RadioButton>
    <RadioButton value="d">Chengdu</RadioButton>
  </RadioGroup>
  <RadioGroup value={value()} onChange={(v) => value.set(v)}>
    <RadioButton value="a">Hangzhou</RadioButton>
    <RadioButton value="b" disabled>Shanghai</RadioButton>
    <RadioButton value="c">Beijing</RadioButton>
    <RadioButton value="d">Chengdu</RadioButton>
  </RadioGroup>
  <RadioGroup value={value()} disabled onChange={(v) => value.set(v)}>
    <RadioButton value="a">Hangzhou</RadioButton>
    <RadioButton value="b">Shanghai</RadioButton>
    <RadioButton value="c">Beijing</RadioButton>
    <RadioButton value="d">Chengdu</RadioButton>
  </RadioGroup>
</Flex>`,
    render: () => {
      const value = signal<unknown>("a");
      return (
        <Flex vertical gap="medium">
          <RadioGroup value={value()} onChange={(v) => value.set(v)}>
            <RadioButton value="a">Hangzhou</RadioButton>
            <RadioButton value="b">Shanghai</RadioButton>
            <RadioButton value="c">Beijing</RadioButton>
            <RadioButton value="d">Chengdu</RadioButton>
          </RadioGroup>
          <RadioGroup value={value()} onChange={(v) => value.set(v)}>
            <RadioButton value="a">Hangzhou</RadioButton>
            <RadioButton value="b" disabled>
              Shanghai
            </RadioButton>
            <RadioButton value="c">Beijing</RadioButton>
            <RadioButton value="d">Chengdu</RadioButton>
          </RadioGroup>
          <RadioGroup value={value()} disabled onChange={(v) => value.set(v)}>
            <RadioButton value="a">Hangzhou</RadioButton>
            <RadioButton value="b">Shanghai</RadioButton>
            <RadioButton value="c">Beijing</RadioButton>
            <RadioButton value="d">Chengdu</RadioButton>
          </RadioGroup>
        </Flex>
      );
    },
  },
  {
    id: "radio-demo-radiogroup-with-name",
    title: {
      zh: "单选组合 - 配合 name 使用",
      en: "Radio.Group with name",
    },
    description: {
      zh: "可以为 Radio.Group 配置 `name` 参数，为组合内的 input 元素赋予相同的 `name` 属性，使浏览器把 Radio.Group 下的 Radio 真正看作是一组（例如可以通过方向键始终**在同一组内**更改选项）。",
      en: 'Passing the `name` property to all `input[type="radio"]` that are in the same Radio.Group. It is usually used to let the browser see your Radio.Group as a real "group" and keep the default behavior. For example, using left/right keyboard arrow to change your selection that in the same Radio.Group.',
    },
    code: `import { signal } from "nsh";
import { RadioGroup, type RadioOptionType } from "nui";

const options: RadioOptionType[] = [
  { label: "A", value: 1 },
  { label: "B", value: 2 },
  { label: "C", value: 3 },
  { label: "D", value: 4 },
];
const val = signal<unknown>(1);

<RadioGroup
  value={val()}
  name="radiogroup"
  options={options}
  onChange={(v) => val.set(v)}
/>`,
    render: () => {
      const options: RadioOptionType[] = [
        { label: "A", value: 1 },
        { label: "B", value: 2 },
        { label: "C", value: 3 },
        { label: "D", value: 4 },
      ];
      const val = signal<unknown>(1);
      return (
        <RadioGroup
          value={val()}
          name="radiogroup"
          options={options}
          onChange={(v) => val.set(v)}
        />
      );
    },
  },
  {
    id: "radio-demo-size",
    title: {
      zh: "大小",
      en: "Size",
    },
    description: {
      zh: "大中小三种组合，可以和表单输入框进行对应配合。",
      en: "There are three sizes available: large, medium, and small. It can coordinate with input box.",
    },
    code: `import { signal } from "nsh";
import { Flex, RadioButton, RadioGroup } from "nui";

const value = signal<unknown>("a");

<Flex vertical gap="medium">
  <RadioGroup value={value()} size="small" onChange={(v) => value.set(v)}>
    <RadioButton value="a">Hangzhou</RadioButton>
    <RadioButton value="b">Shanghai</RadioButton>
    <RadioButton value="c">Beijing</RadioButton>
    <RadioButton value="d">Chengdu</RadioButton>
  </RadioGroup>
  <RadioGroup value={value()} onChange={(v) => value.set(v)}>
    <RadioButton value="a">Hangzhou</RadioButton>
    <RadioButton value="b">Shanghai</RadioButton>
    <RadioButton value="c">Beijing</RadioButton>
    <RadioButton value="d">Chengdu</RadioButton>
  </RadioGroup>
  <RadioGroup value={value()} size="large" disabled onChange={(v) => value.set(v)}>
    <RadioButton value="a">Hangzhou</RadioButton>
    <RadioButton value="b">Shanghai</RadioButton>
    <RadioButton value="c">Beijing</RadioButton>
    <RadioButton value="d">Chengdu</RadioButton>
  </RadioGroup>
</Flex>`,
    render: () => {
      const value = signal<unknown>("a");
      return (
        <Flex vertical gap="medium">
          <RadioGroup value={value()} size="small" onChange={(v) => value.set(v)}>
            <RadioButton value="a">Hangzhou</RadioButton>
            <RadioButton value="b">Shanghai</RadioButton>
            <RadioButton value="c">Beijing</RadioButton>
            <RadioButton value="d">Chengdu</RadioButton>
          </RadioGroup>
          <RadioGroup value={value()} onChange={(v) => value.set(v)}>
            <RadioButton value="a">Hangzhou</RadioButton>
            <RadioButton value="b">Shanghai</RadioButton>
            <RadioButton value="c">Beijing</RadioButton>
            <RadioButton value="d">Chengdu</RadioButton>
          </RadioGroup>
          <RadioGroup value={value()} size="large" disabled onChange={(v) => value.set(v)}>
            <RadioButton value="a">Hangzhou</RadioButton>
            <RadioButton value="b">Shanghai</RadioButton>
            <RadioButton value="c">Beijing</RadioButton>
            <RadioButton value="d">Chengdu</RadioButton>
          </RadioGroup>
        </Flex>
      );
    },
  },
  {
    id: "radio-demo-radiobutton-solid",
    title: {
      zh: "填底的按钮样式",
      en: "Solid radio button",
    },
    description: {
      zh: "实色填底的单选按钮样式。",
      en: "Solid radio button style.",
    },
    code: `import { signal } from "nsh";
import { Flex, RadioButton, RadioGroup } from "nui";

const value = signal<unknown>("a");

<Flex vertical gap="medium">
  <RadioGroup value={value()} buttonStyle="solid" onChange={(v) => value.set(v)}>
    <RadioButton value="a">Hangzhou</RadioButton>
    <RadioButton value="b">Shanghai</RadioButton>
    <RadioButton value="c">Beijing</RadioButton>
    <RadioButton value="d">Chengdu</RadioButton>
  </RadioGroup>
  <RadioGroup value={value()} buttonStyle="solid" onChange={(v) => value.set(v)}>
    <RadioButton value="a">Hangzhou</RadioButton>
    <RadioButton value="b" disabled>Shanghai</RadioButton>
    <RadioButton value="c">Beijing</RadioButton>
    <RadioButton value="d">Chengdu</RadioButton>
  </RadioGroup>
</Flex>`,
    render: () => {
      const value = signal<unknown>("a");
      return (
        <Flex vertical gap="medium">
          <RadioGroup value={value()} buttonStyle="solid" onChange={(v) => value.set(v)}>
            <RadioButton value="a">Hangzhou</RadioButton>
            <RadioButton value="b">Shanghai</RadioButton>
            <RadioButton value="c">Beijing</RadioButton>
            <RadioButton value="d">Chengdu</RadioButton>
          </RadioGroup>
          <RadioGroup value={value()} buttonStyle="solid" onChange={(v) => value.set(v)}>
            <RadioButton value="a">Hangzhou</RadioButton>
            <RadioButton value="b" disabled>
              Shanghai
            </RadioButton>
            <RadioButton value="c">Beijing</RadioButton>
            <RadioButton value="d">Chengdu</RadioButton>
          </RadioGroup>
        </Flex>
      );
    },
  },
];
