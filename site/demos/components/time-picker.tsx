import { signal, Text } from "nsh";
import {
  Button,
  Flex,
  formatTime,
  Icon,
  Space,
  TimePicker,
  TimeRangePicker,
  useToken,
  type TimePickerProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

export const TIME_PICKER_DEMOS: DemoItemSpec[] = [
  {
    id: "time-picker-demo-basic",
    title: { zh: "基本", en: "Basic" },
    description: {
      zh: "点击 TimePicker，然后可以在浮层中选择或者输入某一时间。",
      en: "Click `TimePicker`, and then we could select or input a time in panel.",
    },
    code: `import { signal } from "nsh";
import { TimePicker } from "nui";

const value = signal<Date | null>(null);

<TimePicker
  value={value()}
  onChange={(time, timeString) => {
    value.set(time);
    console.log(time, timeString);
  }}
/>`,
    render: () => {
      const value = signal<Date | null>(null);
      return (
        <TimePicker
          value={value()}
          onChange={(time, timeString) => {
            value.set(time);
            console.log(time, timeString);
          }}
        />
      );
    },
  },
  {
    id: "time-picker-demo-value",
    title: { zh: "受控组件", en: "Under Control" },
    description: {
      zh: "value 和 onChange 需要配合使用。",
      en: "`value` and `onChange` should be used together,",
    },
    code: `import { signal } from "nsh";
import { TimePicker } from "nui";

const value = signal<Date | null>(null);

<TimePicker value={value()} onChange={(time) => value.set(time)} />`,
    render: () => {
      const value = signal<Date | null>(null);
      return <TimePicker value={value()} onChange={(time) => value.set(time)} />;
    },
  },
  {
    id: "time-picker-demo-value-format",
    title: { zh: "值格式化", en: "Value Format" },
    description: {
      zh: "通过 `valueFormat` 指定时间值的格式。设置后，`v-model:value` 可以直接使用字符串值。",
      en: "Use `valueFormat` to define the time value format. With it, `v-model:value` can directly use string values.",
    },
    code: `import { signal, Text } from "nsh";
import { formatTime, Space, TimePicker, TimeRangePicker } from "nui";

const singleValue = signal<string | null>("12:08:23");
const rangeValue = signal<[string, string] | null>(["09:30:00", "18:00:00"]);

<Space vertical size={12}>
  <Space>
    <TimePicker
      value={singleValue()}
      format="HH:mm:ss"
      allowClear
      onChange={(t) => singleValue.set(t ? formatTime(t, "HH:mm:ss") : null)}
    />
    <Text>{\`value: \${singleValue() ?? "null"}\`}</Text>
  </Space>

  <Space>
    <TimeRangePicker
      value={rangeValue()}
      format="HH:mm:ss"
      allowClear
      onChange={(ts) =>
        rangeValue.set(ts ? [formatTime(ts[0], "HH:mm:ss"), formatTime(ts[1], "HH:mm:ss")] : null)
      }
    />
    <Text>{\`value: \${rangeValue() ? \`\${rangeValue()![0]} ~ \${rangeValue()![1]}\` : "null"}\`}</Text>
  </Space>
</Space>`,
    render: () => {
      const { token } = useToken();
      const singleValue = signal<string | null>("12:08:23");
      const rangeValue = signal<[string, string] | null>(["09:30:00", "18:00:00"]);
      return (
        <Space vertical size={12}>
          <Space>
            <TimePicker
              value={singleValue()}
              format="HH:mm:ss"
              allowClear
              onChange={(t) => singleValue.set(t ? formatTime(t, "HH:mm:ss") : null)}
            />
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
              {() => `value: ${singleValue() ?? "null"}`}
            </Text>
          </Space>
          <Space>
            <TimeRangePicker
              value={rangeValue()}
              format="HH:mm:ss"
              allowClear
              onChange={(ts) =>
                rangeValue.set(
                  ts ? [formatTime(ts[0], "HH:mm:ss"), formatTime(ts[1], "HH:mm:ss")] : null,
                )
              }
            />
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
              {() => `value: ${rangeValue() ? `${rangeValue()![0]} ~ ${rangeValue()![1]}` : "null"}`}
            </Text>
          </Space>
        </Space>
      );
    },
  },
  {
    id: "time-picker-demo-size",
    title: { zh: "三种大小", en: "Three Sizes" },
    description: {
      zh: "三种大小的输入框，大的用在表单中，中的为默认。",
      en: "The input box comes in three sizes: large, medium and small. Large is used in the form, while the medium size is the default.",
    },
    code: `import { Space, TimePicker } from "nui";

<Space wrap>
  <TimePicker defaultValue="12:08:23" size="large" />
  <TimePicker defaultValue="12:08:23" />
  <TimePicker defaultValue="12:08:23" size="small" />
</Space>`,
    render: () => (
      <Space wrap>
        <TimePicker defaultValue="12:08:23" size="large" />
        <TimePicker defaultValue="12:08:23" />
        <TimePicker defaultValue="12:08:23" size="small" />
      </Space>
    ),
  },
  {
    id: "time-picker-demo-need-confirm",
    title: { zh: "选择确认", en: "Need Confirm" },
    description: {
      zh: "TimePicker 默认会根据 `picker` 的交互行为，自动选择是否需要确认按钮。你也可以通过 `needConfirm` 属性来手动设置是否需要确认按钮。当有 `needConfirm` 时，用户始终需要点击确认按钮才能完成选择。反之，则会在选择或者失去焦点时提交。",
      en: "TimePicker will automatically determine whether to show a confirm button according to the `picker` property. You can also set the `needConfirm` property to determine whether to show a confirm button. When `needConfirm` is set, the user must click the confirm button to complete the selection. Otherwise, the selection will be submitted when the picker loses focus or select a time.",
    },
    code: `import { TimePicker } from "nui";

<TimePicker
  needConfirm
  onChange={(time, timeString) => console.log(time, timeString)}
/>`,
    render: () => (
      <TimePicker
        needConfirm
        onChange={(time, timeString) => console.log(time, timeString)}
      />
    ),
  },
  {
    id: "time-picker-demo-disabled",
    title: { zh: "禁用", en: "disabled" },
    description: {
      zh: "禁用时间选择。",
      en: "A disabled state of the `TimePicker`.",
    },
    code: `import { TimePicker } from "nui";

<TimePicker defaultValue="12:08:23" disabled />`,
    render: () => <TimePicker defaultValue="12:08:23" disabled />,
  },
  {
    id: "time-picker-demo-hide-column",
    title: { zh: "选择时分", en: "Hour and minute" },
    description: {
      zh: "TimePicker 浮层中的列会随着 `format` 变化，当略去 `format` 中的某部分时，浮层中对应的列也会消失。",
      en: "While part of `format` is omitted, the corresponding column in panel will disappear, too.",
    },
    code: `import { TimePicker } from "nui";

<TimePicker defaultValue="12:08" format="HH:mm" />`,
    render: () => <TimePicker defaultValue="12:08" format="HH:mm" />,
  },
  {
    id: "time-picker-demo-interval-options",
    title: { zh: "步长选项", en: "interval option" },
    description: {
      zh: "可以使用 `hourStep` `minuteStep` `secondStep` 按步长展示可选的时分秒。",
      en: "Show stepped options by `hourStep` `minuteStep` `secondStep`.",
    },
    code: `import { TimePicker } from "nui";

<TimePicker minuteStep={15} secondStep={10} hourStep={1} />`,
    render: () => <TimePicker minuteStep={15} secondStep={10} hourStep={1} />,
  },
  {
    id: "time-picker-demo-addon",
    title: { zh: "附加内容", en: "Addon" },
    description: {
      zh: "在 TimePicker 选择框底部显示自定义的内容。",
      en: "Render addon contents to time picker panel's bottom.",
    },
    code: `import { signal } from "nsh";
import { Button, TimePicker } from "nui";

const open = signal(false);

<TimePicker
  open={open()}
  onOpenChange={(val) => open.set(val)}
  renderExtraFooter={() => (
    <Button size="small" type="primary" onPress={() => open.set(false)}>
      OK
    </Button>
  )}
/>`,
    render: () => {
      const open = signal(false);
      return (
        <TimePicker
          open={open()}
          onOpenChange={(val) => open.set(val)}
          renderExtraFooter={() => (
            <Button size="small" type="primary" onPress={() => open.set(false)}>
              OK
            </Button>
          )}
        />
      );
    },
  },
  {
    id: "time-picker-demo-12hours",
    title: { zh: "12 小时制", en: "12 hours" },
    description: {
      zh: "12 小时制的时间选择器，默认的 format 为 `h:mm:ss a`。",
      en: "TimePicker of 12 hours format, with default format `h:mm:ss a`.",
    },
    code: `import { Space, TimePicker } from "nui";

const onChange = (time: Date | null, timeString: string) => console.log(time, timeString);

<Space wrap>
  <TimePicker use12Hours onChange={onChange} />
  <TimePicker use12Hours format="h:mm:ss A" onChange={onChange} />
  <TimePicker use12Hours format="h:mm a" onChange={onChange} />
</Space>`,
    render: () => {
      const onChange = (time: Date | null, timeString: string) => console.log(time, timeString);
      return (
        <Space wrap>
          <TimePicker use12Hours onChange={onChange} />
          <TimePicker use12Hours format="h:mm:ss A" onChange={onChange} />
          <TimePicker use12Hours format="h:mm a" onChange={onChange} />
        </Space>
      );
    },
  },
  {
    id: "time-picker-demo-change-on-scroll",
    title: { zh: "滚动即改变", en: "Change on scroll" },
    description: {
      zh: "通过 `changeOnScroll` 与 `needConfirm` 使其滚动时改变数值。",
      en: "Use `changeOnScroll` and `needConfirm` to change the value when scrolling.",
    },
    code: `import { TimePicker } from "nui";

<TimePicker
  needConfirm={false}
  onChange={(time, timeString) => console.log(time, timeString)}
/>`,
    render: () => (
      <TimePicker
        needConfirm={false}
        onChange={(time, timeString) => console.log(time, timeString)}
      />
    ),
  },
  {
    id: "time-picker-demo-range-picker",
    title: { zh: "范围选择器", en: "Time Range Picker" },
    description: {
      zh: "通过 `TimePicker.RangePicker` 使用时间范围选择器。",
      en: "Use time range picker with `TimePicker.RangePicker`.",
    },
    code: `import { TimeRangePicker } from "nui";

<TimeRangePicker defaultValue={["12:08:23", "12:08:23"]} format="HH:mm:ss" />`,
    render: () => <TimeRangePicker defaultValue={["12:08:23", "12:08:23"]} format="HH:mm:ss" />,
  },
  {
    id: "time-picker-demo-variant",
    title: { zh: "形态变体", en: "Variants" },
    description: {
      zh: "TimePicker 形态变体，可选 `outlined` `filled` `borderless` `underlined` 四种形态。",
      en: "Variants of TimePicker, there are four variants: `outlined` `filled` `borderless` and `underlined`.",
    },
    code: `import { Flex, TimePicker, TimeRangePicker } from "nui";

<Flex vertical gap={12}>
  <Flex gap={8} wrap>
    <TimePicker placeholder="Outlined" />
    <TimeRangePicker placeholder={["Outlined Start", "Outlined End"]} />
  </Flex>
  <Flex gap={8} wrap>
    <TimePicker variant="filled" placeholder="Filled" />
    <TimeRangePicker variant="filled" placeholder={["Filled Start", "Filled End"]} />
  </Flex>
  <Flex gap={8} wrap>
    <TimePicker variant="borderless" placeholder="Borderless" />
    <TimeRangePicker variant="borderless" placeholder={["Borderless Start", "Borderless End"]} />
  </Flex>
  <Flex gap={8} wrap>
    <TimePicker variant="underlined" placeholder="Underlined" />
    <TimeRangePicker variant="underlined" placeholder={["Underlined Start", "Underlined End"]} />
  </Flex>
</Flex>`,
    render: () => (
      <Flex vertical gap={12}>
        <Flex gap={8} wrap>
          <TimePicker placeholder="Outlined" />
          <TimeRangePicker placeholder={["Outlined Start", "Outlined End"]} />
        </Flex>
        <Flex gap={8} wrap>
          <TimePicker variant="filled" placeholder="Filled" />
          <TimeRangePicker variant="filled" placeholder={["Filled Start", "Filled End"]} />
        </Flex>
        <Flex gap={8} wrap>
          <TimePicker variant="borderless" placeholder="Borderless" />
          <TimeRangePicker variant="borderless" placeholder={["Borderless Start", "Borderless End"]} />
        </Flex>
        <Flex gap={8} wrap>
          <TimePicker variant="underlined" placeholder="Underlined" />
          <TimeRangePicker variant="underlined" placeholder={["Underlined Start", "Underlined End"]} />
        </Flex>
      </Flex>
    ),
  },
  {
    id: "time-picker-demo-status",
    title: { zh: "自定义状态", en: "Status" },
    description: {
      zh: "使用 `status` 为 TimePicker 添加状态，可选 `error` 或者 `warning`。",
      en: "Add status to TimePicker with `status`, which could be `error` or `warning`.",
    },
    code: `import { Space, TimePicker, TimeRangePicker } from "nui";

<Space vertical>
  <TimePicker status="error" />
  <TimePicker status="warning" />
  <TimeRangePicker status="error" />
  <TimeRangePicker status="warning" />
</Space>`,
    render: () => (
      <Space vertical>
        <TimePicker status="error" />
        <TimePicker status="warning" />
        <TimeRangePicker status="error" />
        <TimeRangePicker status="warning" />
      </Space>
    ),
  },
  {
    id: "time-picker-demo-suffix",
    title: { zh: "前后缀", en: "Prefix and Suffix" },
    description: {
      zh: "自定义前缀 `prefix` 和后缀 `suffix`。",
      en: "Custom `prefix` and `suffix`.",
    },
    code: `import { Icon, Space, TimePicker, TimeRangePicker } from "nui";

<Space vertical size={12}>
  <TimePicker suffix={<Icon name="smile" size={14} />} />
  <TimePicker prefix={<Icon name="smile" size={14} />} />
  <TimeRangePicker prefix={<Icon name="smile" size={14} />} />
</Space>`,
    render: () => {
      const smileIcon = <Icon name="smile" size={14} />;
      return (
        <Space vertical size={12}>
          <TimePicker
            suffix={smileIcon}
            onChange={(time, timeString) => console.log(time, timeString)}
          />
          <TimePicker prefix={smileIcon} />
          <TimeRangePicker prefix={smileIcon} />
        </Space>
      );
    },
  },
  {
    id: "time-picker-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 TimePicker 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of TimePicker by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Flex, TimePicker, useToken, type TimePickerProps } from "nui";

const { token } = useToken();

const customClasses: TimePickerProps["classes"] = {
  root: "custom-timepicker-root",
};

const stylesObject: TimePickerProps["styles"] = {
  root: { borderColor: token().colorPrimary, width: 150 },
};

const stylesFn: TimePickerProps["styles"] = (info) => {
  if (info.props.size === "large") {
    return {
      root: { borderColor: "#722ed1", width: 180 },
      suffix: { opacity: 0.85 },
    };
  }
  return {};
};

<Flex vertical gap="medium">
  <TimePicker classes={customClasses} styles={stylesObject} placeholder="Object" />
  <TimePicker classes={customClasses} styles={stylesFn} placeholder="Function" size="large" />
</Flex>`,
    render: () => {
      const { token } = useToken();
      const customClasses: TimePickerProps["classes"] = {
        root: "custom-timepicker-root",
      };
      const stylesObject: TimePickerProps["styles"] = {
        root: { borderColor: token().colorPrimary, width: 150 },
      };
      const stylesFn: TimePickerProps["styles"] = (info) => {
        if (info.props.size === "large") {
          return {
            root: { borderColor: "#722ed1", width: 180 },
            suffix: { opacity: 0.85 },
          };
        }
        return {};
      };
      return (
        <Flex vertical gap="medium">
          <TimePicker classes={customClasses} styles={stylesObject} placeholder="Object" />
          <TimePicker
            classes={customClasses}
            styles={stylesFn}
            placeholder="Function"
            size="large"
          />
        </Flex>
      );
    },
  },
];
