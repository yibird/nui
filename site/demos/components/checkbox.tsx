import { computed, signal, View } from "nsh";
import {
  Button,
  Checkbox,
  CheckboxGroup,
  Col,
  Divider,
  Flex,
  Row,
  Space,
  useToken,
  type CheckboxOptionType,
  type CheckboxProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

export const CHECKBOX_DEMOS: DemoItemSpec[] = [
  {
    id: "checkbox-demo-basic",
    title: {
      zh: "基本用法",
      en: "Basic",
    },
    description: {
      zh: "简单的 checkbox。",
      en: "Basic usage of checkbox.",
    },
    code: `import { signal } from "nsh";
import { Checkbox } from "nui";

const checked = signal(false);

<Checkbox
  checked={checked()}
  onChange={(e) => checked.set(e.target.checked)}
>
  Checkbox
</Checkbox>`,
    render: () => {
      const checked = signal(false);
      return (
        <Checkbox
          checked={checked()}
          onChange={(e) => checked.set(e.target.checked)}
        >
          Checkbox
        </Checkbox>
      );
    },
  },
  {
    id: "checkbox-demo-disabled",
    title: {
      zh: "失效",
      en: "Disabled",
    },
    description: {
      zh: "checkbox 不可用。",
      en: "Disabled checkbox.",
    },
    code: `import { Flex, Checkbox } from "nui";

<Flex vertical gap={8}>
  <Checkbox checked={false} disabled />
  <Checkbox checked={false} disabled indeterminate />
  <Checkbox checked={true} disabled />
</Flex>`,
    render: () => (
      <Flex vertical gap={8}>
        <Checkbox checked={false} disabled />
        <Checkbox checked={false} disabled indeterminate />
        <Checkbox checked={true} disabled />
      </Flex>
    ),
  },
  {
    id: "checkbox-demo-controller",
    title: {
      zh: "受控的 Checkbox",
      en: "Controlled Checkbox",
    },
    description: {
      zh: "联动 checkbox。",
      en: "Communicated with other components.",
    },
    code: `import { computed, signal, View } from "nsh";
import { Button, Checkbox, Space } from "nui";

const checked = signal(true);
const disabled = signal(false);
const label = computed(
  () => \`\${checked() ? "Checked" : "Unchecked"}-\${disabled() ? "Disabled" : "Enabled"}\`,
);

<View style={{ gap: 20 }}>
  <Checkbox
    checked={checked()}
    disabled={disabled()}
    onChange={(e) => {
      console.log("checked = ", e.target.checked);
      checked.set(e.target.checked);
    }}
  >
    {() => label()}
  </Checkbox>
  <Space size={10}>
    <Button type="primary" size="small" onClick={() => checked.set(!checked())}>
      {() => (!checked() ? "Check" : "Uncheck")}
    </Button>
    <Button type="primary" size="small" onClick={() => disabled.set(!disabled())}>
      {() => (!disabled() ? "Disable" : "Enable")}
    </Button>
  </Space>
</View>`,
    render: () => {
      const checked = signal(true);
      const disabled = signal(false);
      const label = computed(
        () => `${checked() ? "Checked" : "Unchecked"}-${disabled() ? "Disabled" : "Enabled"}`,
      );
      return (
        <View style={{ gap: 20 }}>
          <Checkbox
            checked={checked()}
            disabled={disabled()}
            onChange={(e) => {
              console.log("checked = ", e.target.checked);
              checked.set(e.target.checked);
            }}
          >
            {() => label()}
          </Checkbox>
          <Space size={10}>
            <Button type="primary" size="small" onClick={() => checked.set(!checked())}>
              {() => (!checked() ? "Check" : "Uncheck")}
            </Button>
            <Button type="primary" size="small" onClick={() => disabled.set(!disabled())}>
              {() => (!disabled() ? "Disable" : "Enable")}
            </Button>
          </Space>
        </View>
      );
    },
  },
  {
    id: "checkbox-demo-group",
    title: {
      zh: "Checkbox 组",
      en: "Checkbox Group",
    },
    description: {
      zh: "方便的从数组生成 Checkbox 组。",
      en: "Generate a group of checkboxes from an array.",
    },
    code: `import { CheckboxGroup, Flex, type CheckboxOptionType } from "nui";

const plainOptions = ["Apple", "Pear", "Orange"];
const options: CheckboxOptionType[] = [
  { label: "Apple", value: "Apple", class: "label-1" },
  { label: "Pear", value: "Pear", class: "label-2" },
  { label: "Orange", value: "Orange", class: "label-3" },
];
const optionsWithDisabled: CheckboxOptionType[] = [
  { label: "Apple", value: "Apple", class: "label-1" },
  { label: "Pear", value: "Pear", class: "label-2" },
  { label: "Orange", value: "Orange", class: "label-3", disabled: false },
];
const onChange = (checkedValues: unknown[]) => console.log("checked = ", checkedValues);

<Flex vertical gap={16}>
  <CheckboxGroup options={plainOptions} defaultValue={["Apple"]} onChange={onChange} />
  <CheckboxGroup options={options} defaultValue={["Pear"]} onChange={onChange} />
  <CheckboxGroup disabled options={optionsWithDisabled} defaultValue={["Apple"]} onChange={onChange} />
</Flex>`,
    render: () => {
      const plainOptions = ["Apple", "Pear", "Orange"];
      const options: CheckboxOptionType[] = [
        { label: "Apple", value: "Apple", class: "label-1" },
        { label: "Pear", value: "Pear", class: "label-2" },
        { label: "Orange", value: "Orange", class: "label-3" },
      ];
      const optionsWithDisabled: CheckboxOptionType[] = [
        { label: "Apple", value: "Apple", class: "label-1" },
        { label: "Pear", value: "Pear", class: "label-2" },
        { label: "Orange", value: "Orange", class: "label-3", disabled: false },
      ];
      const onChange = (checkedValues: unknown[]) => {
        console.log("checked = ", checkedValues);
      };
      return (
        <Flex vertical gap={16}>
          <CheckboxGroup options={plainOptions} defaultValue={["Apple"]} onChange={onChange} />
          <CheckboxGroup options={options} defaultValue={["Pear"]} onChange={onChange} />
          <CheckboxGroup
            disabled
            options={optionsWithDisabled}
            defaultValue={["Apple"]}
            onChange={onChange}
          />
        </Flex>
      );
    },
  },
  {
    id: "checkbox-demo-check-all",
    title: {
      zh: "全选",
      en: "Check all",
    },
    description: {
      zh: "在实现全选效果时，你可能会用到 `indeterminate` 属性。",
      en: "The `indeterminate` property can help you to achieve a 'check all' effect.",
    },
    code: `import { computed, signal, View } from "nsh";
import { Checkbox, CheckboxGroup, Divider } from "nui";

const plainOptions = ["Apple", "Pear", "Orange"];
const checkedList = signal<string[]>(["Apple", "Orange"]);
const checkAll = computed(() => plainOptions.length === checkedList().length);
const indeterminate = computed(
  () => checkedList().length > 0 && checkedList().length < plainOptions.length,
);

<View>
  <Checkbox
    indeterminate={indeterminate()}
    checked={checkAll()}
    onChange={(e) => checkedList.set(e.target.checked ? [...plainOptions] : [])}
  >
    Check all
  </Checkbox>
  <Divider />
  <CheckboxGroup
    options={plainOptions}
    value={checkedList()}
    onChange={(list) => checkedList.set(list as string[])}
  />
</View>`,
    render: () => {
      const plainOptions = ["Apple", "Pear", "Orange"];
      const checkedList = signal<string[]>(["Apple", "Orange"]);
      const checkAll = computed(() => plainOptions.length === checkedList().length);
      const indeterminate = computed(
        () => checkedList().length > 0 && checkedList().length < plainOptions.length,
      );
      return (
        <View>
          <Checkbox
            indeterminate={indeterminate()}
            checked={checkAll()}
            onChange={(e) => checkedList.set(e.target.checked ? [...plainOptions] : [])}
          >
            Check all
          </Checkbox>
          <Divider />
          <CheckboxGroup
            options={plainOptions}
            value={checkedList()}
            onChange={(list) => checkedList.set(list as string[])}
          />
        </View>
      );
    },
  },
  {
    id: "checkbox-demo-layout",
    title: {
      zh: "布局",
      en: "Use with Grid",
    },
    description: {
      zh: "CheckboxGroup 内嵌 Checkbox 并与 Grid 组件一起使用，可以实现灵活的布局。",
      en: "We can use Checkbox and Grid in CheckboxGroup, to implement complex layout.",
    },
    code: `import { signal } from "nsh";
import { Checkbox, CheckboxGroup, Col, Row } from "nui";

const value = signal<unknown[]>([]);

<CheckboxGroup
  value={value()}
  style={{ width: "100%" }}
  onChange={(checkedValues) => {
    value.set(checkedValues);
    console.log("checked = ", checkedValues);
  }}
>
  <Row style={{ width: "100%" }}>
    <Col span={8}><Checkbox value="A">A</Checkbox></Col>
    <Col span={8}><Checkbox value="B">B</Checkbox></Col>
    <Col span={8}><Checkbox value="C">C</Checkbox></Col>
    <Col span={8}><Checkbox value="D">D</Checkbox></Col>
    <Col span={8}><Checkbox value="E">E</Checkbox></Col>
  </Row>
</CheckboxGroup>`,
    render: () => {
      const value = signal<unknown[]>([]);
      return (
        <CheckboxGroup
          value={value()}
          style={{ width: "100%" }}
          onChange={(checkedValues) => {
            value.set(checkedValues);
            console.log("checked = ", checkedValues);
          }}
        >
          <Row style={{ width: "100%" }}>
            <Col span={8}>
              <Checkbox value="A">A</Checkbox>
            </Col>
            <Col span={8}>
              <Checkbox value="B">B</Checkbox>
            </Col>
            <Col span={8}>
              <Checkbox value="C">C</Checkbox>
            </Col>
            <Col span={8}>
              <Checkbox value="D">D</Checkbox>
            </Col>
            <Col span={8}>
              <Checkbox value="E">E</Checkbox>
            </Col>
          </Row>
        </CheckboxGroup>
      );
    },
  },
  {
    id: "checkbox-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Checkbox 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Checkbox by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { signal } from "nsh";
import { Checkbox, Flex, useToken, type CheckboxProps } from "nui";

const checked = signal(true);
const { token } = useToken();

const stylesObject: CheckboxProps["styles"] = {
  icon: { borderRadius: 6 },
  label: { color: "blue" },
};

const stylesFn: CheckboxProps["styles"] = (info) => {
  const t = token();
  const isChecked = Boolean(info.props.checked);
  return {
    root: {
      borderRadius: t.borderRadius,
      backgroundColor: t.colorBgContainer,
    },
    icon: isChecked
      ? { backgroundColor: t.colorWarning, borderColor: t.colorWarning }
      : { borderColor: t.colorWarning },
    label: {
      color: isChecked ? t.colorWarning : t.colorTextDisabled,
      fontWeight: "bold",
    },
  };
};

<Flex vertical gap="medium">
  <Checkbox styles={stylesObject}>Object styles</Checkbox>
  <Checkbox
    checked={checked()}
    styles={stylesFn}
    onChange={(e) => checked.set(e.target.checked)}
  >
    Function classes
  </Checkbox>
</Flex>`,
    render: () => {
      const checked = signal(true);
      const { token } = useToken();
      const stylesObject: CheckboxProps["styles"] = {
        icon: { borderRadius: 6 },
        label: { color: "blue" },
      };
      const stylesFn: CheckboxProps["styles"] = (info) => {
        const t = token();
        const isChecked = Boolean(info.props.checked);
        return {
          root: {
            borderRadius: t.borderRadius,
            backgroundColor: t.colorBgContainer,
          },
          icon: isChecked
            ? { backgroundColor: t.colorWarning, borderColor: t.colorWarning }
            : { borderColor: t.colorWarning },
          label: {
            color: isChecked ? t.colorWarning : t.colorTextDisabled,
            fontWeight: "bold",
          },
        };
      };
      return (
        <Flex vertical gap="medium">
          <Checkbox styles={stylesObject}>Object styles</Checkbox>
          <Checkbox
            checked={checked()}
            styles={stylesFn}
            onChange={(e) => checked.set(e.target.checked)}
          >
            Function classes
          </Checkbox>
        </Flex>
      );
    },
  },
];
