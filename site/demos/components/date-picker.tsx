import { computed, signal, Text, View } from "nsh";
import type { ViewStyle } from "nsh";
import {
  Button,
  Calendar,
  ConfigProvider,
  DatePicker,
  DateRangePicker,
  Dropdown,
  enUS,
  Flex,
  formatDate,
  Icon,
  Popover,
  RadioButton,
  RadioGroup,
  Select,
  Slider,
  Space,
  Tag,
  TimePicker,
  TypographyTitle,
  useToken,
  type AntdPlacement,
  type DatePickerProps,
  type DateRangePickerProps,
  type DisabledTimeConfig,
  type Locale,
  type PickerMode,
  type SizeType,
} from "nui";
import type { DemoItemSpec } from "../../types";

function range(start: number, end: number): number[] {
  const result: number[] = [];
  for (let i = start; i < end; i += 1) {
    result.push(i);
  }
  return result;
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base.getTime());
  next.setDate(next.getDate() + days);
  return next;
}

function addMonths(base: Date, months: number): Date {
  const next = new Date(base.getTime());
  next.setMonth(next.getMonth() + months);
  return next;
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

function endOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
}

function toBuddhistString(d: Date, withTime = false): string {
  const beYear = d.getFullYear() + 543;
  const rest = formatDate(d, withTime ? "MM-DD HH:mm:ss" : "MM-DD");
  return `${beYear}-${rest}`;
}

export const DATE_PICKER_DEMOS: DemoItemSpec[] = [
  {
    id: "date-picker-demo-basic",
    title: { zh: "基本", en: "Basic" },
    description: {
      zh: "最简单的用法，在浮层中可以选择或者输入日期。",
      en: "Basic use case. Users can select or input a date in a panel.",
    },
    code: `import { signal } from "nsh";
import { DatePicker, Flex } from "nui";

const date = signal<Date | null>(null);
const week = signal<Date | null>(null);
const month = signal<Date | null>(null);
const quarter = signal<Date | null>(null);
const year = signal<Date | null>(null);

<Flex gap="small" justify="flex-start" align="flex-start" vertical>
  <DatePicker value={date()} onChange={(d) => date.set(d)} />
  <DatePicker value={week()} picker="week" onChange={(d) => week.set(d)} />
  <DatePicker value={month()} picker="month" onChange={(d) => month.set(d)} />
  <DatePicker value={quarter()} picker="quarter" onChange={(d) => quarter.set(d)} />
  <DatePicker value={year()} picker="year" onChange={(d) => year.set(d)} />
</Flex>`,
    render: () => {
      const date = signal<Date | null>(null);
      const week = signal<Date | null>(null);
      const month = signal<Date | null>(null);
      const quarter = signal<Date | null>(null);
      const year = signal<Date | null>(null);
      return (
        <Flex gap="small" justify="flex-start" align="flex-start" vertical>
          <DatePicker value={date()} onChange={(d) => date.set(d)} />
          <DatePicker value={week()} picker="week" onChange={(d) => week.set(d)} />
          <DatePicker value={month()} picker="month" onChange={(d) => month.set(d)} />
          <DatePicker value={quarter()} picker="quarter" onChange={(d) => quarter.set(d)} />
          <DatePicker value={year()} picker="year" onChange={(d) => year.set(d)} />
        </Flex>
      );
    },
  },
  {
    id: "date-picker-demo-range-picker",
    title: { zh: "范围选择器", en: "Range Picker" },
    description: {
      zh: "通过设置 `picker` 属性，指定范围选择器类型。",
      en: "Set range picker type by `picker` prop.",
    },
    code: `import { signal } from "nsh";
import { DateRangePicker, Space } from "nui";

const date = signal<[Date, Date] | null>(null);
const week = signal<[Date, Date] | null>(null);
const month = signal<[Date, Date] | null>(null);
const quarter = signal<[Date, Date] | null>(null);
const year = signal<[Date, Date] | null>(null);

<Space vertical size={12}>
  <DateRangePicker value={date()} onChange={(d) => date.set(d)} />
  <DateRangePicker value={date()} showTime onChange={(d) => date.set(d)} />
  <DateRangePicker value={week()} picker="week" onChange={(d) => week.set(d)} />
  <DateRangePicker value={month()} picker="month" onChange={(d) => month.set(d)} />
  <DateRangePicker value={quarter()} picker="quarter" onChange={(d) => quarter.set(d)} />
  <DateRangePicker value={year()} picker="year" onChange={(d) => year.set(d)} />
</Space>`,
    render: () => {
      const date = signal<[Date, Date] | null>(null);
      const week = signal<[Date, Date] | null>(null);
      const month = signal<[Date, Date] | null>(null);
      const quarter = signal<[Date, Date] | null>(null);
      const year = signal<[Date, Date] | null>(null);
      return (
        <Space vertical size={12}>
          <DateRangePicker value={date()} onChange={(d) => date.set(d)} />
          <DateRangePicker value={date()} showTime onChange={(d) => date.set(d)} />
          <DateRangePicker value={week()} picker="week" onChange={(d) => week.set(d)} />
          <DateRangePicker value={month()} picker="month" onChange={(d) => month.set(d)} />
          <DateRangePicker value={quarter()} picker="quarter" onChange={(d) => quarter.set(d)} />
          <DateRangePicker value={year()} picker="year" onChange={(d) => year.set(d)} />
        </Space>
      );
    },
  },
  {
    id: "date-picker-demo-multiple",
    title: { zh: "多选", en: "Multiple" },
    description: {
      zh: "多选，不支持 `showTime` 以及 `picker=\"time\"`。",
      en: "Multiple selections. Does not support `showTime` and `picker=\"time\"`.",
    },
    code: `import { signal, Text, View } from "nsh";
import { DatePicker, Flex, formatDate, Tag } from "nui";

// NSH DatePicker currently selects one date at a time; maintain an array of Tags to manage multi-selection.
const createMultiPicker = (size?: "small" | "large") => {
  const dates = signal<string[]>(["2000-01-01", "2000-01-03", "2000-01-05"]);
  const toggleDate = (_d: Date | null, str: string) => {
    if (!str) return;
    const cur = dates();
    dates.set(cur.includes(str) ? cur.filter((x) => x !== str) : [...cur, str].sort());
  };
  return (
    <View style={{ gap: 6 }}>
      <DatePicker size={size} onChange={toggleDate} placeholder="Pick dates to add/toggle" />
      <Flex gap={6} wrap>
        <Each of={dates()} key={(s) => s}>
          {(s) => (
            <Tag closable onClose={() => dates.set(dates().filter((x) => x !== s()))}>
              {s()}
            </Tag>
          )}
        </Each>
      </Flex>
    </View>
  );
};`,
    render: () => {
      const { token } = useToken();
      const renderRow = (label: string, size?: "small" | "large") => {
        const dates = signal<string[]>(["2000-01-01", "2000-01-03", "2000-01-05"]);
        const toggleDate = (_d: Date | null, str: string) => {
          if (!str) return;
          const cur = dates();
          const next = cur.includes(str) ? cur.filter((x) => x !== str) : [...cur, str].sort();
          dates.set(next);
          console.log(label, next);
        };
        return (
          <View style={{ gap: 6 }}>
            <DatePicker
              size={size}
              placeholder={`Add date (${label})`}
              onChange={toggleDate}
            />
            <Flex gap={4} wrap>
              <Each of={dates()} key={(s) => s}>
                {(s) => (
                  <Tag
                    closable
                    onClose={() => dates.set(dates().filter((x) => x !== s()))}
                  >
                    {s()}
                  </Tag>
                )}
              </Each>
              <If when={dates().length === 0}>
                <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextDescription }}>
                  No dates selected
                </Text>
              </If>
            </Flex>
          </View>
        );
      };
      return (
        <Flex vertical gap="small">
          {renderRow("small", "small")}
          {renderRow("medium")}
          {renderRow("large", "large")}
        </Flex>
      );
    },
  },
  {
    id: "date-picker-demo-needConfirm",
    title: { zh: "选择确认", en: "Need Confirm" },
    description: {
      zh: "DatePicker 默认会根据 `picker` 的交互行为，自动选择是否需要确认按钮。你也可以通过 `needConfirm` 属性来手动设置是否需要确认按钮。当有 `needConfirm` 时，用户始终需要点击确认按钮才能完成选择。反之，则会在选择或者失去焦点时提交。",
      en: "DatePicker will automatically determine whether to show a confirm button according to the `picker` property. You can also set the `needConfirm` property to determine whether to show a confirm button. When `needConfirm` is set, the user must click the confirm button to complete the selection. Otherwise, the selection will be submitted when the picker loses focus or selects a date.",
    },
    code: `import { DatePicker } from "nui";

<DatePicker
  needConfirm
  onChange={(date, dateString) => {
    console.log(date, dateString);
  }}
/>`,
    render: () => (
      <DatePicker
        needConfirm
        onChange={(date, dateString) => {
          console.log(date, dateString);
        }}
      />
    ),
  },
  {
    id: "date-picker-demo-switchable",
    title: { zh: "切换不同的选择器", en: "Switchable picker" },
    description: {
      zh: "提供选择器，自由切换不同类型的日期选择器，常用于日期筛选场合。",
      en: "Switch in different types of pickers by Select.",
    },
    code: `import { signal } from "nsh";
import { DatePicker, Select, Space, TimePicker, type PickerMode } from "nui";

type SwitchType = "time" | PickerMode;
const type = signal<SwitchType>("time");

const options = [
  { label: "Time", value: "time" },
  { label: "Date", value: "date" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
  { label: "Quarter", value: "quarter" },
  { label: "Year", value: "year" },
];

<Space>
  <Select
    value={type()}
    options={options}
    style={{ width: 110 }}
    onChange={(val) => type.set(val as SwitchType)}
  />
  <If when={type() === "time"}>
    <TimePicker onChange={(t, str) => console.log(t, str)} />
  </If>
  <If when={type() !== "time"}>
    <DatePicker picker={type() as PickerMode} onChange={(d, str) => console.log(d, str)} />
  </If>
</Space>`,
    render: () => {
      type SwitchType = "time" | PickerMode;
      const type = signal<SwitchType>("time");
      const options = [
        { label: "Time", value: "time" },
        { label: "Date", value: "date" },
        { label: "Week", value: "week" },
        { label: "Month", value: "month" },
        { label: "Quarter", value: "quarter" },
        { label: "Year", value: "year" },
      ];
      return (
        <Space>
          <Select
            value={type()}
            options={options}
            style={{ width: 110 }}
            onChange={(val) => type.set(val as SwitchType)}
          />
          <If when={type() === "time"}>
            <TimePicker onChange={(t, str) => console.log(t, str)} />
          </If>
          <If when={type() !== "time"}>
            <DatePicker
              picker={type() as PickerMode}
              onChange={(d, str) => console.log(d, str)}
            />
          </If>
        </Space>
      );
    },
  },
  {
    id: "date-picker-demo-format",
    title: { zh: "日期格式", en: "Date Format" },
    description: {
      zh: "使用 `format` 属性，可以自定义日期显示格式。当 `format` 为数组时，选择器输入框可以输入数组中任意一个有效格式。",
      en: "We can set the date format by `format`. When `format` is an array, the input box can be entered in any of the valid formats of the array.",
    },
    code: `import { signal, Text } from "nsh";
import { DatePicker, DateRangePicker, formatDate, Space } from "nui";

const dateFormat = "YYYY/MM/DD";
const monthFormat = "YYYY/MM";
const basicValue = signal<Date | null>(new Date(2015, 0, 1));
const monthValue = signal<Date | null>(new Date(2015, 0, 1));
const weekValue = signal<Date | null>(new Date());
const rangeValue = signal<[Date, Date] | null>([new Date(2015, 0, 1), new Date(2015, 0, 1)]);
const customValue = signal<Date | null>(new Date(2015, 0, 1));

<Space vertical size={12}>
  <DatePicker value={basicValue()} format={dateFormat} onChange={(d) => basicValue.set(d)} />
  <DatePicker value={basicValue()} format="DD/MM/YYYY" onChange={(d) => basicValue.set(d)} />
  <DatePicker value={monthValue()} picker="month" format={monthFormat} onChange={(d) => monthValue.set(d)} />
  <DatePicker value={weekValue()} picker="week" format="YYYY-ww" onChange={(d) => weekValue.set(d)} />
  <DateRangePicker value={rangeValue()} format={dateFormat} onChange={(d) => rangeValue.set(d)} />
  <Space>
    <DatePicker value={customValue()} format={dateFormat} onChange={(d) => customValue.set(d)} />
    <Text>{\`custom format: \${customValue() ? formatDate(customValue()!, dateFormat) : "null"}\`}</Text>
  </Space>
</Space>`,
    render: () => {
      const { token } = useToken();
      const dateFormat = "YYYY/MM/DD";
      const monthFormat = "YYYY/MM";
      const basicValue = signal<Date | null>(new Date(2015, 0, 1));
      const altValue = signal<Date | null>(new Date(2015, 0, 1));
      const monthValue = signal<Date | null>(new Date(2015, 0, 1));
      const weekValue = signal<Date | null>(new Date());
      const rangeValue = signal<[Date, Date] | null>([
        new Date(2015, 0, 1),
        new Date(2015, 0, 1),
      ]);
      const customValue = signal<Date | null>(new Date(2015, 0, 1));
      return (
        <Space vertical size={12}>
          <DatePicker value={basicValue()} format={dateFormat} onChange={(d) => basicValue.set(d)} />
          <DatePicker value={altValue()} format="DD/MM/YYYY" onChange={(d) => altValue.set(d)} />
          <DatePicker
            value={monthValue()}
            picker="month"
            format={monthFormat}
            onChange={(d) => monthValue.set(d)}
          />
          <DatePicker
            value={weekValue()}
            picker="week"
            format="YYYY-ww"
            onChange={(d) => weekValue.set(d)}
          />
          <DateRangePicker
            value={rangeValue()}
            format={dateFormat}
            onChange={(d) => rangeValue.set(d)}
          />
          <Space>
            <DatePicker
              value={customValue()}
              format={dateFormat}
              onChange={(d) => customValue.set(d)}
            />
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
              {() => `custom format: ${customValue() ? formatDate(customValue()!, dateFormat) : "null"}`}
            </Text>
          </Space>
        </Space>
      );
    },
  },
  {
    id: "date-picker-demo-value-format",
    title: { zh: "值格式化", en: "Value Format" },
    description: {
      zh: "通过 `valueFormat` 指定日期值的格式。设置后，`v-model:value` 可以直接使用字符串值。",
      en: "Use `valueFormat` to define the date value format. With it, `v-model:value` can directly use string values.",
    },
    code: `import { signal, Text } from "nsh";
import { DatePicker, DateRangePicker, formatDate, Space } from "nui";

const singleValue = signal<string | null>("2026-02-12");
const rangeValue = signal<[string, string] | null>(["2026-02-01", "2026-02-12"]);

<Space vertical size={12}>
  <Space>
    <DatePicker
      value={singleValue()}
      format="YYYY-MM-DD"
      allowClear
      onChange={(d) => singleValue.set(d ? formatDate(d, "YYYY-MM-DD") : null)}
    />
    <Text>{\`value: \${singleValue() ?? "null"}\`}</Text>
  </Space>

  <Space>
    <DateRangePicker
      value={rangeValue()}
      format="YYYY-MM-DD"
      allowClear
      onChange={(dates) =>
        rangeValue.set(dates ? [formatDate(dates[0], "YYYY-MM-DD"), formatDate(dates[1], "YYYY-MM-DD")] : null)
      }
    />
    <Text>{\`value: \${rangeValue() ? \`\${rangeValue()![0]} ~ \${rangeValue()![1]}\` : "null"}\`}</Text>
  </Space>
</Space>`,
    render: () => {
      const { token } = useToken();
      const singleValue = signal<string | null>("2026-02-12");
      const rangeValue = signal<[string, string] | null>(["2026-02-01", "2026-02-12"]);
      return (
        <Space vertical size={12}>
          <Space>
            <DatePicker
              value={singleValue()}
              format="YYYY-MM-DD"
              allowClear
              onChange={(d) => singleValue.set(d ? formatDate(d, "YYYY-MM-DD") : null)}
            />
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
              {() => `value: ${singleValue() ?? "null"}`}
            </Text>
          </Space>
          <Space>
            <DateRangePicker
              value={rangeValue()}
              format="YYYY-MM-DD"
              allowClear
              onChange={(dates) =>
                rangeValue.set(
                  dates
                    ? [formatDate(dates[0], "YYYY-MM-DD"), formatDate(dates[1], "YYYY-MM-DD")]
                    : null,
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
    id: "date-picker-demo-time",
    title: { zh: "日期时间选择", en: "Choose Time" },
    description: {
      zh: "增加选择时间功能，当 `showTime` 为一个对象时，其属性会传递给内建的 `TimePicker`。",
      en: "This property provides an additional time selection. When `showTime` is an Object, its properties will be passed on to the built-in `TimePicker`.",
    },
    code: `import { DatePicker, DateRangePicker, Space } from "nui";

<Space vertical size={12}>
  <DatePicker
    showTime
    onChange={(value, dateString) => console.log("Selected Time:", value, dateString)}
    onOk={(value) => console.log("onOk:", value)}
  />
  <DateRangePicker
    showTime={{ format: "HH:mm" }}
    format="YYYY-MM-DD HH:mm"
    onChange={(value, dateString) => console.log("Selected Time:", value, dateString)}
    onOk={(value) => console.log("onOk:", value)}
  />
</Space>`,
    render: () => (
      <Space vertical size={12}>
        <DatePicker
          showTime
          onChange={(value, dateString) => console.log("Selected Time:", value, dateString)}
          onOk={(value) => console.log("onOk:", value)}
        />
        <DateRangePicker
          showTime={{ format: "HH:mm" }}
          format="YYYY-MM-DD HH:mm"
          onChange={(value, dateString) => console.log("Selected Time:", value, dateString)}
          onOk={(value) => console.log("onOk:", value)}
        />
      </Space>
    ),
  },
  {
    id: "date-picker-demo-mask",
    title: { zh: "格式对齐", en: "Mask Format" },
    description: {
      zh: "输入格式对齐，通过键盘左右切换焦点。失去焦点时会尝试对齐到最后合法的日期。",
      en: "Align the date format. Switch the selection by arrow keys. Will try to align the date to the last valid date when blur.",
    },
    code: `import { DatePicker, Space } from "nui";

<Space vertical size={12}>
  <DatePicker
    format="YYYY-MM-DD"
    placeholder="YYYY-MM-DD"
    onChange={(date, dateString) => console.log(date, dateString)}
  />
  <DatePicker
    showTime
    format="YYYY-MM-DD HH:mm:ss"
    placeholder="YYYY-MM-DD HH:mm:ss"
    onChange={(date, dateString) => console.log(date, dateString)}
  />
</Space>`,
    render: () => (
      <Space vertical size={12}>
        <DatePicker
          format="YYYY-MM-DD"
          placeholder="YYYY-MM-DD"
          onChange={(date, dateString) => console.log(date, dateString)}
        />
        <DatePicker
          showTime
          format="YYYY-MM-DD HH:mm:ss"
          placeholder="YYYY-MM-DD HH:mm:ss"
          onChange={(date, dateString) => console.log(date, dateString)}
        />
      </Space>
    ),
  },
  {
    id: "date-picker-demo-date-range",
    title: { zh: "日期限定范围", en: "Limit Date Range" },
    description: {
      zh: "通过 `minDate` 和 `maxDate` 限定日期范围。",
      en: "Limit the range of available dates by using `minDate` and `maxDate`.",
    },
    code: `import { signal } from "nsh";
import { DatePicker } from "nui";

const minDate = new Date(2019, 7, 1);
const maxDate = new Date(2020, 9, 31, 23, 59, 59);
const value = signal<Date | null>(new Date(2019, 8, 3));

<DatePicker
  value={value()}
  disabledDate={(current) => current < minDate || current > maxDate}
  onChange={(d) => value.set(d)}
/>`,
    render: () => {
      const minDate = new Date(2019, 7, 1);
      const maxDate = new Date(2020, 9, 31, 23, 59, 59);
      const value = signal<Date | null>(new Date(2019, 8, 3));
      return (
        <DatePicker
          value={value()}
          disabledDate={(current) => current < minDate || current > maxDate}
          onChange={(d) => value.set(d)}
        />
      );
    },
  },
  {
    id: "date-picker-demo-disabled",
    title: { zh: "禁用", en: "Disabled" },
    description: {
      zh: "选择框的不可用状态。你也可以通过数组单独禁用 RangePicker 的其中一项。",
      en: "A disabled state of the `DatePicker`. You can also set as array to disable one of input.",
    },
    code: `import { DatePicker, DateRangePicker, Space } from "nui";

const minDate = new Date(2019, 5, 1);
const maxDate = new Date(2020, 5, 30, 23, 59, 59);

<Space vertical size={12}>
  <DatePicker defaultValue="2015-06-06" disabled />
  <DatePicker defaultValue="2015-06" picker="month" disabled />
  <DateRangePicker defaultValue={["2015-06-06", "2015-06-06"]} disabled />
  <DateRangePicker defaultValue={["2019-09-03", "2019-11-22"]} disabled={[false, true]} />
  <DatePicker
    defaultValue="2019-09-03"
    disabledDate={(d) => d < minDate || d > maxDate}
  />
</Space>`,
    render: () => {
      const minDate = new Date(2019, 5, 1);
      const maxDate = new Date(2020, 5, 30, 23, 59, 59);
      return (
        <Space vertical size={12}>
          <DatePicker defaultValue="2015-06-06" disabled />
          <DatePicker defaultValue="2015-06" picker="month" disabled />
          <DateRangePicker defaultValue={["2015-06-06", "2015-06-06"]} disabled />
          <DateRangePicker defaultValue={["2019-09-03", "2019-11-22"]} disabled={[false, true]} />
          <DatePicker
            defaultValue="2019-09-03"
            disabledDate={(d) => d < minDate || d > maxDate}
          />
        </Space>
      );
    },
  },
  {
    id: "date-picker-demo-disabled-date",
    title: { zh: "不可选择日期和时间", en: "Disabled Date &amp; Time" },
    description: {
      zh: "可用 `disabledDate` 和 `disabledTime` 分别禁止选择部分日期和时间，其中 `disabledTime` 需要和 `showTime` 一起使用。",
      en: "Disable specific dates and times by using `disabledDate` and `disabledTime` respectively, and `disabledTime` only works with `showTime`.",
    },
    code: `import { DatePicker, DateRangePicker, Space } from "nui";

const disabledDate = (current: Date) => current > new Date(new Date().setHours(23, 59, 59, 999)) ? false : current < new Date(new Date().setHours(23, 59, 59, 999));
const disabledDateTime = () => ({
  disabledHours: () => range(4, 24),
  disabledMinutes: () => range(30, 60),
  disabledSeconds: () => [55, 56],
});
const disabledRangeTime = (_date: Date | null, type: "start" | "end") =>
  type === "start"
    ? { disabledHours: () => range(4, 24), disabledMinutes: () => range(30, 60), disabledSeconds: () => [55, 56] }
    : { disabledHours: () => range(20, 24), disabledMinutes: () => range(0, 31), disabledSeconds: () => [55, 56] };

<Space vertical size={12}>
  <DatePicker format="YYYY-MM-DD HH:mm:ss" disabledDate={disabledDate} disabledTime={disabledDateTime} showTime />
  <DatePicker picker="month" disabledDate={disabledDateForMonth} />
  <DateRangePicker disabledDate={disabledDate} />
  <DateRangePicker disabledDate={disabledDate} disabledTime={disabledRangeTime} showTime format="YYYY-MM-DD HH:mm:ss" />
</Space>`,
    render: () => {
      const disabledDate = (current: Date) => current < endOfDay(new Date());
      const disabledDateForMonth = (current: Date) => current < startOfMonth(new Date());
      const disabledDateTime = (): DisabledTimeConfig => ({
        disabledHours: () => range(4, 24),
        disabledMinutes: () => range(30, 60),
        disabledSeconds: () => [55, 56],
      });
      const disabledRangeTime = (_: Date | null, type: "start" | "end"): DisabledTimeConfig => {
        if (type === "start") {
          return {
            disabledHours: () => range(4, 24),
            disabledMinutes: () => range(30, 60),
            disabledSeconds: () => [55, 56],
          };
        }
        return {
          disabledHours: () => range(20, 24),
          disabledMinutes: () => range(0, 31),
          disabledSeconds: () => [55, 56],
        };
      };
      return (
        <Space vertical size={12}>
          <DatePicker
            format="YYYY-MM-DD HH:mm:ss"
            disabledDate={disabledDate}
            disabledTime={disabledDateTime}
            showTime
          />
          <DatePicker picker="month" disabledDate={disabledDateForMonth} />
          <DateRangePicker disabledDate={disabledDate} />
          <DateRangePicker
            disabledDate={disabledDate}
            disabledTime={disabledRangeTime}
            showTime
            format="YYYY-MM-DD HH:mm:ss"
          />
        </Space>
      );
    },
  },
  {
    id: "date-picker-demo-allow-empty",
    title: { zh: "允许留空", en: "Allow Empty" },
    description: {
      zh: "在范围选择时，可以允许留空。这对于需要保留“至今”日期项颇为有用。",
      en: "Allow empty for the RangePicker. It's useful when you need to keep the \"to date\".",
    },
    code: `import { signal, Text } from "nsh";
import { DateRangePicker, Space } from "nui";

const partial = signal<string>("—");

<Space vertical size={8}>
  <DateRangePicker
    placeholder={["Start Date", "Till Now"]}
    onCalendarChange={(_dates, dateStrings) => {
      partial.set(\`\${dateStrings[0] || "—"} ~ \${dateStrings[1] || "Till Now"}\`);
    }}
    onChange={(dates, dateStrings) => {
      console.log(dates, dateStrings);
      partial.set(dates ? \`\${dateStrings[0]} ~ \${dateStrings[1]}\` : "—");
    }}
  />
  <Text>{\`Range: \${partial()}\`}</Text>
</Space>`,
    render: () => {
      const { token } = useToken();
      const partial = signal<string>("—");
      return (
        <Space vertical size={8}>
          <DateRangePicker
            placeholder={["Start Date", "Till Now"]}
            onCalendarChange={(_dates, dateStrings) => {
              partial.set(`${dateStrings[0] || "—"} ~ ${dateStrings[1] || "Till Now"}`);
            }}
            onChange={(dates, dateStrings) => {
              console.log(dates, dateStrings);
              partial.set(dates ? `${dateStrings[0]} ~ ${dateStrings[1]}` : "—");
            }}
          />
          <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
            {() => `Range: ${partial()}`}
          </Text>
        </Space>
      );
    },
  },
  {
    id: "date-picker-demo-select-in-range",
    title: { zh: "选择不超过一定的范围", en: "Select range dates" },
    description: {
      zh: "使用 `disabledDate` 的 `info.from` 来限制动态的日期区间选择。",
      en: "Using `info.from` of `disabledDate` to limit the dynamic date range selection.",
    },
    code: `import { signal } from "nsh";
import { DateRangePicker, Space, TypographyTitle } from "nui";

const start7 = signal<Date | null>(null);
const start6m = signal<Date | null>(null);

const disabled7DaysDate = (current: Date) => {
  const from = start7();
  if (!from) return false;
  const diffDays = Math.abs((current.getTime() - from.getTime()) / 86400000);
  return diffDays >= 7;
};

const getYearMonth = (d: Date) => d.getFullYear() * 12 + d.getMonth();
const disabled6MonthsDate = (current: Date) => {
  const from = start6m();
  if (!from) return false;
  return Math.abs(getYearMonth(current) - getYearMonth(from)) >= 6;
};

<Space vertical>
  <TypographyTitle level={5}>7 days range</TypographyTitle>
  <DateRangePicker
    disabledDate={disabled7DaysDate}
    onCalendarChange={(dates) => start7.set(dates[0] && !dates[1] ? dates[0] : null)}
    onOpenChange={(open) => { if (!open) start7.set(null); }}
  />
  <TypographyTitle level={5}>6 months range</TypographyTitle>
  <DateRangePicker
    picker="month"
    disabledDate={disabled6MonthsDate}
    onCalendarChange={(dates) => start6m.set(dates[0] && !dates[1] ? dates[0] : null)}
    onOpenChange={(open) => { if (!open) start6m.set(null); }}
  />
</Space>`,
    render: () => {
      const start7 = signal<Date | null>(null);
      const start6m = signal<Date | null>(null);
      const getYearMonth = (d: Date) => d.getFullYear() * 12 + d.getMonth();
      const disabled7DaysDate = (current: Date) => {
        const from = start7();
        if (!from) return false;
        const diffDays = Math.abs((startOfDay(current).getTime() - startOfDay(from).getTime()) / 86400000);
        return diffDays >= 7;
      };
      const disabled6MonthsDate = (current: Date) => {
        const from = start6m();
        if (!from) return false;
        return Math.abs(getYearMonth(current) - getYearMonth(from)) >= 6;
      };
      return (
        <Space vertical size={8}>
          <TypographyTitle level={5}>7 days range</TypographyTitle>
          <DateRangePicker
            disabledDate={disabled7DaysDate}
            onCalendarChange={(dates) => start7.set(dates[0] && !dates[1] ? dates[0] : null)}
            onOpenChange={(open) => {
              if (!open) start7.set(null);
            }}
          />
          <TypographyTitle level={5}>6 months range</TypographyTitle>
          <DateRangePicker
            picker="month"
            disabledDate={disabled6MonthsDate}
            onCalendarChange={(dates) => start6m.set(dates[0] && !dates[1] ? dates[0] : null)}
            onOpenChange={(open) => {
              if (!open) start6m.set(null);
            }}
          />
        </Space>
      );
    },
  },
  {
    id: "date-picker-demo-preset-ranges",
    title: { zh: "预设范围", en: "Preset Ranges" },
    description: {
      zh: "可以预设常用的日期范围以提高用户体验。preset value 支持回调函数返回值方式。",
      en: "We can set preset ranges to RangePicker to improve user experience. Preset value supports callback function.",
    },
    code: `import { DatePicker, DateRangePicker, Space, type DateRangePickerProps } from "nui";

const now = new Date();
const rangePresets: DateRangePickerProps["presets"] = [
  { label: "Last 7 Days", value: [addDays(now, -7), now] },
  { label: "Last 14 Days", value: [addDays(now, -14), now] },
  { label: "Last 30 Days", value: [addDays(now, -30), now] },
  { label: "Last 90 Days", value: [addDays(now, -90), now] },
];

<Space vertical size={12}>
  <DatePicker
    presets={[
      { label: "Yesterday", value: addDays(now, -1) },
      { label: "Last Week", value: addDays(now, -7) },
      { label: "Last Month", value: addMonths(now, -1) },
    ]}
    onChange={(date) => console.log(date ? \`Date: \${date}\` : "Clear")}
  />
  <DateRangePicker presets={rangePresets} onChange={(dates, strs) => console.log(dates, strs)} />
  <DateRangePicker
    presets={[
      { label: "Now ~ EOD", value: () => [new Date(), endOfDay(new Date())] },
      ...rangePresets,
    ]}
    showTime
    format="YYYY/MM/DD HH:mm:ss"
    onChange={(dates, strs) => console.log(dates, strs)}
  />
</Space>`,
    render: () => {
      const now = new Date();
      const rangePresets: NonNullable<DateRangePickerProps["presets"]> = [
        { label: "Last 7 Days", value: [addDays(now, -7), now] },
        { label: "Last 14 Days", value: [addDays(now, -14), now] },
        { label: "Last 30 Days", value: [addDays(now, -30), now] },
        { label: "Last 90 Days", value: [addDays(now, -90), now] },
      ];
      return (
        <Space vertical size={12}>
          <DatePicker
            presets={[
              { label: "Yesterday", value: addDays(now, -1) },
              { label: "Last Week", value: addDays(now, -7) },
              { label: "Last Month", value: addMonths(now, -1) },
            ]}
            onChange={(date) => console.log(date ? `Date: ${date}` : "Clear")}
          />
          <DateRangePicker
            presets={rangePresets}
            onChange={(dates, strs) => console.log(dates, strs)}
          />
          <DateRangePicker
            presets={[
              {
                label: <Text>Now ~ EOD</Text>,
                value: () => [new Date(), endOfDay(new Date())],
              },
              ...rangePresets,
            ]}
            showTime
            format="YYYY/MM/DD HH:mm:ss"
            onChange={(dates, strs) => console.log(dates, strs)}
          />
        </Space>
      );
    },
  },
  {
    id: "date-picker-demo-extra-footer",
    title: { zh: "额外的页脚", en: "Extra Footer" },
    description: {
      zh: "在浮层中加入额外的页脚，以满足某些定制信息的需求。",
      en: "Render extra footer in panel for customized requirements.",
    },
    code: `import { DatePicker, DateRangePicker, Space } from "nui";

<Space vertical size={12}>
  <DatePicker renderExtraFooter={() => "extra footer"} />
  <DatePicker showTime renderExtraFooter={() => "extra footer"} />
  <DateRangePicker renderExtraFooter={() => "extra footer"} />
  <DateRangePicker showTime renderExtraFooter={() => "extra footer"} />
  <DatePicker picker="month" renderExtraFooter={() => "extra footer"} />
</Space>`,
    render: () => (
      <Space vertical size={12}>
        <DatePicker renderExtraFooter={() => <Text>extra footer</Text>} />
        <DatePicker showTime renderExtraFooter={() => <Text>extra footer</Text>} />
        <DateRangePicker renderExtraFooter={() => <Text>extra footer</Text>} />
        <DateRangePicker showTime renderExtraFooter={() => <Text>extra footer</Text>} />
        <DatePicker picker="month" renderExtraFooter={() => <Text>extra footer</Text>} />
      </Space>
    ),
  },
  {
    id: "date-picker-demo-size",
    title: { zh: "三种大小", en: "Three Sizes" },
    description: {
      zh: "三种大小的输入框，若不设置，则为 `medium`。",
      en: "The input box comes in three sizes: small, medium and large. The `medium` size will be used if `size` is omitted.",
    },
    code: `import { signal } from "nsh";
import { DatePicker, DateRangePicker, RadioButton, RadioGroup, Space, type SizeType } from "nui";

const size = signal<SizeType>("medium");

<Space vertical size={12}>
  <RadioGroup value={size()} onChange={(val) => size.set(val as SizeType)}>
    <RadioButton value="large">Large</RadioButton>
    <RadioButton value="medium">medium</RadioButton>
    <RadioButton value="small">Small</RadioButton>
  </RadioGroup>
  <DatePicker size={size()} />
  <DatePicker size={size()} picker="month" />
  <DateRangePicker size={size()} />
  <DatePicker size={size()} picker="week" />
</Space>`,
    render: () => {
      const size = signal<SizeType>("medium");
      return (
        <Space vertical size={12}>
          <RadioGroup value={size()} onChange={(val) => size.set(val as SizeType)}>
            <RadioButton value="large">Large</RadioButton>
            <RadioButton value="medium">medium</RadioButton>
            <RadioButton value="small">Small</RadioButton>
          </RadioGroup>
          <DatePicker size={size()} />
          <DatePicker size={size()} picker="month" />
          <DateRangePicker size={size()} />
          <DatePicker size={size()} picker="week" />
        </Space>
      );
    },
  },
  {
    id: "date-picker-demo-cell-render",
    title: { zh: "定制单元格", en: "Customized Cell Rendering" },
    description: {
      zh: "使用 `cellRender` 插槽可以自定义单元格的内容和样式。",
      en: "We can customize the rendering of the cells in the calendar by providing a `cellRender` slot to `DatePicker`.",
    },
    code: `import { Text, View } from "nsh";
import { Calendar, DatePicker, DateRangePicker, Space, useToken } from "nui";

const { token } = useToken();

<Space vertical size={12}>
  <DatePicker />
  <DateRangePicker />
  <View style={{ width: 300, borderWidth: 1, borderColor: token().colorBorder, borderRadius: 8, overflow: "hidden" }}>
    <Calendar
      fullscreen={false}
      fullCellRender={(date, info) => {
        if (info.type !== "date") return info.originNode;
        const isFirst = date.getDate() === 1;
        return (
          <View
            style={{
              width: 24,
              height: 24,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 12,
              borderWidth: isFirst ? 1 : 0,
              borderColor: token().colorPrimary,
            }}
          >
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorText }}>
              {String(date.getDate())}
            </Text>
          </View>
        );
      }}
    />
  </View>
</Space>`,
    render: () => {
      const { token } = useToken();
      return (
        <Space vertical size={12}>
          <DatePicker />
          <DateRangePicker />
          <View
            style={{
              width: 300,
              maxWidth: "100%",
              borderWidth: 1,
              borderColor: token().colorBorder,
              borderRadius: 8,
              overflow: "hidden",
            }}
          >
            <Calendar
              fullscreen={false}
              fullCellRender={(date, info) => {
                if (info.type !== "date") return info.originNode;
                const isFirst = date.getDate() === 1;
                return (
                  <View
                    style={{
                      width: 24,
                      height: 24,
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 12,
                      borderWidth: isFirst ? 1 : 0,
                      borderColor: token().colorPrimary,
                    }}
                  >
                    <Text style={{ fontSize: token().fontSizeSM, color: token().colorText }}>
                      {String(date.getDate())}
                    </Text>
                  </View>
                );
              }}
            />
          </View>
        </Space>
      );
    },
  },
  {
    id: "date-picker-demo-components",
    title: { zh: "定制面板", en: "Customize Panel" },
    description: {
      zh: "通过 `components` 替换对应面板。",
      en: "Replace panel with `components`.",
    },
    code: `import { computed, signal, Text } from "nsh";
import { Button, DatePicker, Flex, formatDate, Popover, Slider, TypographyTitle } from "nui";

const startDate = new Date(new Date().getFullYear(), 0, 1);
const daysInYear = 364;
const sliderDay = signal(0);
const selected = signal<Date | null>(startDate);
const open = signal(false);
const previewDate = computed(() => addDays(startDate, sliderDay()));

<Popover
  trigger="click"
  open={open()}
  onOpenChange={(v) => open.set(v)}
  content={
    <Flex vertical gap="small" style={{ width: 260, padding: 8 }}>
      <TypographyTitle level={4}>The BEST Picker Panel</TypographyTitle>
      <Text>{formatDate(previewDate(), "YYYY-MM-DD")}</Text>
      <Slider min={0} max={daysInYear} value={sliderDay()} onChange={(v) => sliderDay.set(Number(v))} />
      <Button type="primary" onPress={() => { selected.set(previewDate()); open.set(false); }}>
        That's It!
      </Button>
    </Flex>
  }
>
  <DatePicker value={selected()} open={false} placeholder="Click to open custom panel" />
</Popover>`,
    render: () => {
      const { token } = useToken();
      const startDate = new Date(new Date().getFullYear(), 0, 1);
      const endDate = new Date(new Date().getFullYear() + 1, 0, 0);
      const dateCount = Math.round((endDate.getTime() - startDate.getTime()) / 86400000);
      const sliderDay = signal(0);
      const selected = signal<Date | null>(null);
      const open = signal(false);
      const previewDate = computed(() => addDays(startDate, sliderDay()));
      return (
        <Popover
          trigger="click"
          open={open()}
          onOpenChange={(v) => open.set(v)}
          content={
            <Flex vertical gap="small" style={{ width: 260, padding: 8 }}>
              <TypographyTitle level={4}>The BEST Picker Panel</TypographyTitle>
              <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
                {() => formatDate(previewDate(), "YYYY-MM-DD")}
              </Text>
              <Slider
                min={0}
                max={dateCount}
                value={sliderDay()}
                onChange={(v) => sliderDay.set(Array.isArray(v) ? v[0] : v)}
                tooltip={{
                  formatter: (nextValue) =>
                    formatDate(addDays(startDate, nextValue ?? 0), "YYYY-MM-DD"),
                }}
              />
              <Button
                type="primary"
                onPress={() => {
                  const chosen = previewDate();
                  selected.set(chosen);
                  console.log(chosen, formatDate(chosen, "YYYY-MM-DD"));
                  open.set(false);
                }}
              >
                That's It!
              </Button>
            </Flex>
          }
        >
          <DatePicker
            value={selected()}
            open={false}
            placeholder="Select date via custom panel"
            onChange={(d) => selected.set(d)}
          />
        </Popover>
      );
    },
  },
  {
    id: "date-picker-demo-external-panel",
    title: { zh: "外部使用面板", en: "External use panel" },
    description: {
      zh: "自定义菜单，外置选择面板。",
      en: "Custom menu, external selection panel.",
    },
    code: `import { signal, Text, View } from "nsh";
import { DatePicker, DateRangePicker, Dropdown, formatDate, Icon, Space } from "nui";

const dateDropdownOpen = signal(false);
const datePanelOpen = signal(false);
const dateValue = signal<Date | null>(new Date());
const rangeDropdownOpen = signal(false);
const rangePanelOpen = signal(false);
const rangeValue = signal<[Date, Date] | null>([new Date(), addDays(new Date(), 1)]);

// Dropdown triggers quick presets or opens an external DatePicker / DateRangePicker`,
    render: () => {
      const { token } = useToken();
      const dateDropdownOpen = signal(false);
      const datePanelOpen = signal(false);
      const dateValue = signal<Date | null>(new Date());

      const rangeDropdownOpen = signal(false);
      const rangePanelOpen = signal(false);
      const rangeValue = signal<[Date, Date] | null>([new Date(), addDays(new Date(), 1)]);

      return (
        <Flex gap={64} wrap>
          <View style={{ gap: 12 }}>
            <Text style={{ fontSize: token().fontSize, color: token().colorText }}>DatePicker</Text>
            <Dropdown
              arrow
              open={dateDropdownOpen()}
              trigger={["click"]}
              onOpenChange={(next) => {
                dateDropdownOpen.set(next);
              }}
              menu={{
                items: [
                  {
                    key: "today",
                    label: "Today",
                    onClick: () => {
                      dateValue.set(new Date());
                      dateDropdownOpen.set(false);
                    },
                  },
                  {
                    key: "tomorrow",
                    label: "Tomorrow",
                    onClick: () => {
                      dateValue.set(addDays(new Date(), 1));
                      dateDropdownOpen.set(false);
                    },
                  },
                  {
                    key: "custom",
                    label: "Customize",
                    onClick: () => {
                      dateDropdownOpen.set(false);
                      datePanelOpen.set(true);
                    },
                  },
                ],
              }}
            >
              <View style={{ cursor: "pointer" }}>
                <Space size={6}>
                  <Text style={{ color: token().colorPrimary }}>
                    {() => (dateValue() ? formatDate(dateValue()!, "YYYY-MM-DD") : "Select date")}
                  </Text>
                  <Icon name="down" size={12} color={token().colorPrimary} />
                </Space>
              </View>
            </Dropdown>
            <If when={datePanelOpen()}>
              <DatePicker
                open={datePanelOpen()}
                value={dateValue()}
                onOpenChange={(v) => datePanelOpen.set(v)}
                onChange={(d) => {
                  dateValue.set(d);
                  datePanelOpen.set(false);
                }}
              />
            </If>
          </View>

          <View style={{ gap: 12 }}>
            <Text style={{ fontSize: token().fontSize, color: token().colorText }}>RangePicker</Text>
            <Dropdown
              arrow
              open={rangeDropdownOpen()}
              trigger={["click"]}
              onOpenChange={(next) => {
                rangeDropdownOpen.set(next);
              }}
              menu={{
                items: [
                  {
                    key: "7",
                    label: "7 days",
                    onClick: () => {
                      rangeValue.set([new Date(), addDays(new Date(), 7)]);
                      rangeDropdownOpen.set(false);
                    },
                  },
                  {
                    key: "30",
                    label: "30 days",
                    onClick: () => {
                      rangeValue.set([new Date(), addDays(new Date(), 30)]);
                      rangeDropdownOpen.set(false);
                    },
                  },
                  {
                    key: "custom",
                    label: "Customize",
                    onClick: () => {
                      rangeDropdownOpen.set(false);
                      rangePanelOpen.set(true);
                    },
                  },
                ],
              }}
            >
              <View style={{ cursor: "pointer" }}>
                <Space size={6}>
                  <Text style={{ color: token().colorPrimary }}>
                    {() =>
                      rangeValue()
                        ? `${formatDate(rangeValue()![0], "YYYY-MM-DD")} ~ ${formatDate(rangeValue()![1], "YYYY-MM-DD")}`
                        : "Select range"
                    }
                  </Text>
                  <Icon name="down" size={12} color={token().colorPrimary} />
                </Space>
              </View>
            </Dropdown>
            <If when={rangePanelOpen()}>
              <DateRangePicker
                open={rangePanelOpen()}
                value={rangeValue()}
                onOpenChange={(v) => rangePanelOpen.set(v)}
                onChange={(ranges) => {
                  rangeValue.set(ranges);
                  rangePanelOpen.set(false);
                }}
              />
            </If>
          </View>
        </Flex>
      );
    },
  },
  {
    id: "date-picker-demo-buddhist-era",
    title: { zh: "佛历格式", en: "Buddhist Era" },
    description: {
      zh: "通过 `locale` 配置支持特殊的年历格式。",
      en: "Use `locale` to support special calendar format.",
    },
    code: `import { signal, Text } from "nsh";
import { ConfigProvider, DatePicker, enUS, Space, TypographyTitle } from "nui";

const defaultValue = new Date(2024, 0, 1);
const dateValue = signal<Date | null>(defaultValue);
const dateTimeValue = signal<Date | null>(defaultValue);
const providerDateValue = signal<Date | null>(defaultValue);
const providerDateTimeValue = signal<Date | null>(defaultValue);

// Buddhist Era year = Gregorian year + 543 (e.g. 2024 -> 2567)
const buddhistLocale = {
  ...enUS,
  DatePicker: { ...enUS.DatePicker, yearFormat: "BBBB" },
};

<Space vertical size={12}>
  <TypographyTitle level={4}>By locale format</TypographyTitle>
  <DatePicker value={dateValue()} format="YYYY-MM-DD" onChange={(d) => dateValue.set(d)} />
  <Text>{\`BE: \${dateValue() ? toBuddhistString(dateValue()!) : "null"}\`}</Text>
  <ConfigProvider locale={buddhistLocale}>
    <Space vertical size={12}>
      <DatePicker value={providerDateValue()} onChange={(d) => providerDateValue.set(d)} />
      <DatePicker value={providerDateTimeValue()} showTime onChange={(d) => providerDateTimeValue.set(d)} />
    </Space>
  </ConfigProvider>
</Space>`,
    render: () => {
      const { token } = useToken();
      const globalBuddhistLocale: Locale = {
        ...enUS,
        DatePicker: {
          ...enUS.DatePicker,
          yearFormat: "BE",
        },
      };
      const defaultValue = new Date(2024, 0, 1);
      const localeDateValue = signal<Date | null>(defaultValue);
      const localeDateTimeValue = signal<Date | null>(defaultValue);
      const providerDateValue = signal<Date | null>(defaultValue);
      const providerDateTimeValue = signal<Date | null>(defaultValue);
      return (
        <Space vertical size={12}>
          <TypographyTitle level={4}>By locale format</TypographyTitle>
          <Space>
            <DatePicker
              value={localeDateValue()}
              onChange={(d, str) => {
                localeDateValue.set(d);
                console.log("onChange:", str);
              }}
            />
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
              {() => (localeDateValue() ? `BE: ${toBuddhistString(localeDateValue()!)}` : "null")}
            </Text>
          </Space>
          <Space>
            <DatePicker
              value={localeDateTimeValue()}
              showTime
              onChange={(d, str) => {
                localeDateTimeValue.set(d);
                console.log("onChange:", str);
              }}
            />
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
              {() =>
                localeDateTimeValue()
                  ? `BE: ${toBuddhistString(localeDateTimeValue()!, true)}`
                  : "null"
              }
            </Text>
          </Space>
          <TypographyTitle level={4}>By ConfigProvider</TypographyTitle>
          <ConfigProvider locale={globalBuddhistLocale}>
            <Space vertical size={12}>
              <Space>
                <DatePicker
                  value={providerDateValue()}
                  onChange={(d, str) => {
                    providerDateValue.set(d);
                    console.log("onChange:", str);
                  }}
                />
                <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
                  {() =>
                    providerDateValue() ? `BE: ${toBuddhistString(providerDateValue()!)}` : "null"
                  }
                </Text>
              </Space>
              <Space>
                <DatePicker
                  value={providerDateTimeValue()}
                  showTime
                  onChange={(d, str) => {
                    providerDateTimeValue.set(d);
                    console.log("onChange:", str);
                  }}
                />
                <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
                  {() =>
                    providerDateTimeValue()
                      ? `BE: ${toBuddhistString(providerDateTimeValue()!, true)}`
                      : "null"
                  }
                </Text>
              </Space>
            </Space>
          </ConfigProvider>
        </Space>
      );
    },
  },
  {
    id: "date-picker-demo-status",
    title: { zh: "自定义状态", en: "Status" },
    description: {
      zh: "使用 `status` 为 DatePicker 添加状态，可选 `error` 或者 `warning`。",
      en: "Add status to DatePicker with `status`, which could be `error` or `warning`.",
    },
    code: `import { DatePicker, DateRangePicker, Space } from "nui";

<Space vertical style={{ width: "100%" }}>
  <DatePicker status="error" style={{ width: "100%" }} />
  <DatePicker status="warning" style={{ width: "100%" }} />
  <DateRangePicker status="error" style={{ width: "100%" }} />
  <DateRangePicker status="warning" style={{ width: "100%" }} />
</Space>`,
    render: () => (
      <Space vertical style={{ width: "100%" }}>
        <DatePicker status="error" style={{ width: "100%" }} />
        <DatePicker status="warning" style={{ width: "100%" }} />
        <DateRangePicker status="error" style={{ width: "100%" }} />
        <DateRangePicker status="warning" style={{ width: "100%" }} />
      </Space>
    ),
  },
  {
    id: "date-picker-demo-variant",
    title: { zh: "形态变体", en: "Variants" },
    description: {
      zh: "DatePicker 形态变体，可选 `outlined` `filled` `borderless` `underlined` 四种形态。",
      en: "Variants of DatePicker, there are four variants: `outlined` `filled` `borderless` and `underlined`.",
    },
    code: `import { DatePicker, DateRangePicker, Flex } from "nui";

<Flex vertical gap={12}>
  <Flex gap={8} wrap>
    <DatePicker placeholder="Outlined" />
    <DateRangePicker placeholder={["Outlined Start", "Outlined End"]} />
  </Flex>
  <Flex gap={8} wrap>
    <DatePicker placeholder="Filled" variant="filled" />
    <DateRangePicker placeholder={["Filled Start", "Filled End"]} variant="filled" />
  </Flex>
  <Flex gap={8} wrap>
    <DatePicker placeholder="Borderless" variant="borderless" />
    <DateRangePicker placeholder={["Borderless Start", "Borderless End"]} variant="borderless" />
  </Flex>
  <Flex gap={8} wrap>
    <DatePicker placeholder="Underlined" variant="underlined" />
    <DateRangePicker placeholder={["Underlined Start", "Underlined End"]} variant="underlined" />
  </Flex>
</Flex>`,
    render: () => (
      <Flex vertical gap={12}>
        <Flex gap={8} wrap>
          <DatePicker placeholder="Outlined" />
          <DateRangePicker placeholder={["Outlined Start", "Outlined End"]} />
        </Flex>
        <Flex gap={8} wrap>
          <DatePicker placeholder="Filled" variant="filled" />
          <DateRangePicker placeholder={["Filled Start", "Filled End"]} variant="filled" />
        </Flex>
        <Flex gap={8} wrap>
          <DatePicker placeholder="Borderless" variant="borderless" />
          <DateRangePicker placeholder={["Borderless Start", "Borderless End"]} variant="borderless" />
        </Flex>
        <Flex gap={8} wrap>
          <DatePicker placeholder="Underlined" variant="underlined" />
          <DateRangePicker placeholder={["Underlined Start", "Underlined End"]} variant="underlined" />
        </Flex>
      </Flex>
    ),
  },
  {
    id: "date-picker-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 DatePicker 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of DatePicker by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { DatePicker, Flex, useToken, type DatePickerProps } from "nui";

const { token } = useToken();

const customClasses: DatePickerProps["classes"] = {
  root: "custom-datepicker-root",
};

const stylesObject: DatePickerProps["styles"] = {
  root: { borderColor: token().colorPrimary, width: 200 },
  suffix: { opacity: 0.85 },
};

const stylesFn: DatePickerProps["styles"] = (info) => {
  if (info.props.size === "large") {
    return {
      root: { borderColor: "#722ed1", width: 220 },
      popup: { borderWidth: 1, borderColor: "#722ed1", borderRadius: 8 },
    };
  }
  return {};
};

<Flex vertical gap="medium">
  <DatePicker classes={customClasses} styles={stylesObject} placeholder="Object" />
  <DatePicker classes={customClasses} styles={stylesFn} placeholder="Function" size="large" />
</Flex>`,
    render: () => {
      const { token } = useToken();
      const customClasses: DatePickerProps["classes"] = {
        root: "custom-datepicker-root",
      };
      const stylesObject: DatePickerProps["styles"] = {
        root: {
          borderWidth: 1,
          borderColor: token().colorPrimary,
          width: 200,
        },
        suffix: { opacity: 0.85 },
      };
      const stylesFn: DatePickerProps["styles"] = (info) => {
        if (info.props.size === "large") {
          return {
            root: { borderColor: "#722ed1", width: 220 } as ViewStyle,
            popup: { borderWidth: 1, borderColor: "#722ed1", borderRadius: 8 } as ViewStyle,
          };
        }
        return {};
      };
      return (
        <Flex vertical gap="medium">
          <DatePicker classes={customClasses} styles={stylesObject} placeholder="Object" />
          <DatePicker
            classes={customClasses}
            styles={stylesFn}
            placeholder="Function"
            size="large"
          />
        </Flex>
      );
    },
  },
  {
    id: "date-picker-demo-placement",
    title: { zh: "弹出位置", en: "Placement" },
    description: {
      zh: "可以通过 `placement` 手动指定弹出的位置。",
      en: "You can manually specify the position of the popup via `placement`.",
    },
    code: `import { signal } from "nsh";
import { DatePicker, DateRangePicker, RadioButton, RadioGroup, Space, type AntdPlacement } from "nui";

const placement = signal<AntdPlacement>("topLeft");

<Space vertical size={12}>
  <RadioGroup value={placement()} onChange={(val) => placement.set(val as AntdPlacement)}>
    <RadioButton value="topLeft">topLeft</RadioButton>
    <RadioButton value="topRight">topRight</RadioButton>
    <RadioButton value="bottomLeft">bottomLeft</RadioButton>
    <RadioButton value="bottomRight">bottomRight</RadioButton>
  </RadioGroup>
  <DatePicker placement={placement()} />
  <DateRangePicker placement={placement()} />
</Space>`,
    render: () => {
      const placement = signal<AntdPlacement>("topLeft");
      return (
        <Space vertical size={12}>
          <RadioGroup value={placement()} onChange={(val) => placement.set(val as AntdPlacement)}>
            <RadioButton value="topLeft">topLeft</RadioButton>
            <RadioButton value="topRight">topRight</RadioButton>
            <RadioButton value="bottomLeft">bottomLeft</RadioButton>
            <RadioButton value="bottomRight">bottomRight</RadioButton>
          </RadioGroup>
          <DatePicker placement={placement()} />
          <DateRangePicker placement={placement()} />
        </Space>
      );
    },
  },
  {
    id: "date-picker-demo-suffix",
    title: { zh: "前后缀", en: "Prefix and Suffix" },
    description: {
      zh: "自定义前缀 `prefix` 和后缀 `suffix`。",
      en: "Custom `prefix` and `suffix`.",
    },
    code: `import { DatePicker, DateRangePicker, Icon, Space } from "nui";

const smileIcon = <Icon name="smile" size={14} />;

<Space vertical size={12}>
  <DatePicker suffix={smileIcon} />
  <DatePicker suffix={smileIcon} picker="month" />
  <DateRangePicker suffix={smileIcon} />
  <DatePicker suffix={smileIcon} picker="week" />
  <DatePicker suffix="ab" />
  <DatePicker suffix="ab" picker="month" />
  <DateRangePicker suffix="ab" />
  <DatePicker suffix="ab" picker="week" />
  <DatePicker prefix={smileIcon} picker="week" />
  <DatePicker prefix="Event Period" picker="week" />
  <DateRangePicker prefix={smileIcon} picker="week" />
  <DateRangePicker prefix="Event Period" picker="week" />
</Space>`,
    render: () => {
      const smileIcon = <Icon name="smile" size={14} />;
      const handleChange = (date: Date | [Date, Date] | null, dateString: string | [string, string]) => {
        console.log(date, dateString);
      };
      return (
        <Space vertical size={12}>
          <DatePicker suffix={smileIcon} onChange={handleChange} />
          <DatePicker suffix={smileIcon} picker="month" onChange={handleChange} />
          <DateRangePicker suffix={smileIcon} onChange={handleChange} />
          <DatePicker suffix={smileIcon} picker="week" onChange={handleChange} />
          <DatePicker suffix={<Text>ab</Text>} onChange={handleChange} />
          <DatePicker suffix={<Text>ab</Text>} picker="month" onChange={handleChange} />
          <DateRangePicker suffix={<Text>ab</Text>} onChange={handleChange} />
          <DatePicker suffix={<Text>ab</Text>} picker="week" onChange={handleChange} />
          <DatePicker prefix={smileIcon} picker="week" onChange={handleChange} />
          <DatePicker prefix={<Text>Event Period</Text>} picker="week" onChange={handleChange} />
          <DateRangePicker prefix={smileIcon} picker="week" onChange={handleChange} />
          <DateRangePicker prefix={<Text>Event Period</Text>} picker="week" onChange={handleChange} />
        </Space>
      );
    },
  },
];
