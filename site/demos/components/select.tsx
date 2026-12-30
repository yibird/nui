import { cleanup, computed, signal, Text, View } from "nsh";
import {
  Avatar,
  Button,
  debounce,
  Divider,
  encodeSvgUri,
  Flex,
  Icon,
  Input,
  RadioButton,
  RadioGroup,
  Select,
  Space,
  Spin,
  Tag,
  Tooltip,
  TypographyTitle,
  useToken,
  type AntdPlacement,
  type SelectLabeledValue,
  type SelectOptionItem,
  type SelectValue,
  type SizeType,
} from "nui";
import type { DemoItemSpec } from "../../types";

const MEH_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="8" y1="15" x2="16" y2="15"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`;

const ALPHA_NUM_OPTIONS: SelectOptionItem[] = Array.from({ length: 26 }, (_, i) => {
  const value = (i + 10).toString(36) + (i + 10);
  return { label: value, value };
});

const makeUserAvatarSvg = (bg: string, hair: string) =>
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

const MOCK_USERS = [
  { label: "Alice Chen", value: "u1", avatar: makeUserAvatarSvg("#e6f4ff", "#2f54eb") },
  { label: "Bob Smith", value: "u2", avatar: makeUserAvatarSvg("#fff0f6", "#c41d7f") },
  { label: "Charlie Wang", value: "u3", avatar: makeUserAvatarSvg("#f6ffed", "#237804") },
  { label: "Diana Lee", value: "u4", avatar: makeUserAvatarSvg("#fff7e6", "#d46b08") },
  { label: "Evan Brooks", value: "u5", avatar: makeUserAvatarSvg("#f9f0ff", "#531dab") },
  { label: "Fiona Zhang", value: "u6", avatar: makeUserAvatarSvg("#e6fffb", "#08979c") },
  { label: "George Miller", value: "u7", avatar: makeUserAvatarSvg("#fcffe6", "#7cb305") },
  { label: "Hannah Kim", value: "u8", avatar: makeUserAvatarSvg("#fff1f0", "#cf1322") },
];

const MOCK_SUGGEST_POOL = [
  "antd",
  "ant design",
  "antdv-next",
  "nui select",
  "nsh runtime",
  "typescript",
  "virtual list",
  "search box",
  "autocomplete",
  "react hooks",
  "design token",
  "responsive tag",
];

let cachedBigDataOptions: SelectOptionItem[] | null = null;
function getBigDataOptions(): SelectOptionItem[] {
  if (!cachedBigDataOptions) {
    const out: SelectOptionItem[] = [];
    for (let i = 0; i < 100000; i += 1) {
      const value = `${i.toString(36)}${i}`;
      out.push({
        label: value,
        value,
        disabled: i === 10,
      });
    }
    cachedBigDataOptions = out;
  }
  return cachedBigDataOptions;
}

export const SELECT_DEMOS: DemoItemSpec[] = [
  {
    id: "select-demo-basic",
    title: {
      zh: "基本使用",
      en: "Basic Usage",
    },
    description: {
      zh: "基本使用。",
      en: "Basic Usage.",
    },
    code: `import { signal, Text } from "nsh";
import { Select, Space } from "nui";

const options = [
  { value: "jack", label: "Jack" },
  { value: "lucy", label: "Lucy" },
  { value: "Yiminghe", label: "yiminghe" },
  { value: "disabled", label: "Disabled", disabled: true },
];
const value1 = signal<string>("lucy");
const value2 = signal<string>("lucy");

<Space wrap align="center">
  <Text>{value1()}</Text>
  <Select
    value={value1()}
    style={{ width: 120 }}
    options={options}
    onChange={(v) => { if (typeof v === "string") value1.set(v); }}
  />
  <Select
    value={value2()}
    style={{ width: 120 }}
    disabled
    options={[{ value: "lucy", label: "lucy" }]}
  />
</Space>`,
    render: () => {
      const options: SelectOptionItem[] = [
        { value: "jack", label: "Jack" },
        { value: "lucy", label: "Lucy" },
        { value: "Yiminghe", label: "yiminghe" },
        { value: "disabled", label: "Disabled", disabled: true },
      ];
      const value1 = signal<string>("lucy");
      const value2 = signal<string>("lucy");
      return (
        <Space wrap align="center">
          <Text>{value1()}</Text>
          <Select
            value={value1()}
            style={{ width: 120 }}
            options={options}
            onChange={(v) => {
              if (typeof v === "string") value1.set(v);
            }}
          />
          <Select
            value={value2()}
            style={{ width: 120 }}
            disabled
            options={[{ value: "lucy", label: "lucy" }]}
          />
        </Space>
      );
    },
  },
  {
    id: "select-demo-search",
    title: {
      zh: "带搜索框",
      en: "Select with search field",
    },
    description: {
      zh: "展开后可搜索选项。",
      en: "Search the options while expanded.",
    },
    code: `import { signal } from "nsh";
import { Select } from "nui";

const value = signal<string | undefined>(undefined);
const options = [
  { value: "jack", label: "Jack" },
  { value: "lucy", label: "Lucy" },
  { value: "tom", label: "Tom" },
];

<Select
  value={value()}
  showSearch
  optionFilterProp="label"
  placeholder="Select a person"
  style={{ width: 200 }}
  options={options}
  onChange={(v) => {
    value.set(typeof v === "string" ? v : undefined);
    console.log(\`selected \${String(v)}\`);
  }}
  onSearch={(q) => console.log("search:", q)}
/>`,
    render: () => {
      const value = signal<string | undefined>(undefined);
      const options: SelectOptionItem[] = [
        { value: "jack", label: "Jack" },
        { value: "lucy", label: "Lucy" },
        { value: "tom", label: "Tom" },
      ];
      return (
        <Select
          value={value()}
          showSearch
          optionFilterProp="label"
          placeholder="Select a person"
          style={{ width: 200 }}
          options={options}
          onChange={(v) => {
            value.set(typeof v === "string" ? v : undefined);
            console.log(`selected ${String(v)}`);
          }}
          onSearch={(q) => console.log("search:", q)}
        />
      );
    },
  },
  {
    id: "select-demo-multiple-fields-search",
    title: {
      zh: "多字段搜索",
      en: "Multiple fields search",
    },
    description: {
      zh: "多字段搜索，使用 `optionFilterProp` 传入数组对多个字段进行匹配。",
      en: "Multiple fields search with `optionFilterProp` as array.",
    },
    code: `import { Select } from "nui";

const options = [
  { value: "a11", label: "a11", otherField: "c11" },
  { value: "b22", label: "b22", otherField: "b11" },
  { value: "c33", label: "c33", otherField: "b33" },
  { value: "d44", label: "d44", otherField: "d44" },
];

<Select
  placeholder="Select an option"
  showSearch
  optionFilterProp={["label", "otherField"]}
  style={{ width: 200 }}
  options={options}
/>`,
    render: () => {
      const options: SelectOptionItem[] = [
        { value: "a11", label: "a11", otherField: "c11" },
        { value: "b22", label: "b22", otherField: "b11" },
        { value: "c33", label: "c33", otherField: "b33" },
        { value: "d44", label: "d44", otherField: "d44" },
      ];
      return (
        <Select
          placeholder="Select an option"
          showSearch
          optionFilterProp={["label", "otherField"]}
          style={{ width: 200 }}
          options={options}
        />
      );
    },
  },
  {
    id: "select-demo-search-filter-option",
    title: {
      zh: "自定义搜索",
      en: "Custom Search",
    },
    description: {
      zh: "使用 `filterOption` 自定义搜索。",
      en: "Customize search using `filterOption`.",
    },
    code: `import { signal } from "nsh";
import { Select, type SelectOptionItem } from "nui";

const value = signal<string | undefined>(undefined);
const options = [
  { value: "1", label: "Jack" },
  { value: "2", label: "Lucy" },
  { value: "3", label: "Tom" },
];

const filterOption = (input: string, option: SelectOptionItem) =>
  String(option.label ?? "").toLowerCase().includes(input.toLowerCase());

<Select
  value={value()}
  showSearch
  filterOption={filterOption}
  placeholder="Select a person"
  style={{ width: 200 }}
  options={options}
  onChange={(v) => value.set(typeof v === "string" ? v : undefined)}
/>`,
    render: () => {
      const value = signal<string | undefined>(undefined);
      const options: SelectOptionItem[] = [
        { value: "1", label: "Jack" },
        { value: "2", label: "Lucy" },
        { value: "3", label: "Tom" },
      ];
      const filterOption = (input: string, option: SelectOptionItem) =>
        String(option.label ?? "").toLowerCase().includes(input.toLowerCase());
      return (
        <Select
          value={value()}
          showSearch
          filterOption={filterOption}
          placeholder="Select a person"
          style={{ width: 200 }}
          options={options}
          onChange={(v) => value.set(typeof v === "string" ? v : undefined)}
        />
      );
    },
  },
  {
    id: "select-demo-multiple",
    title: {
      zh: "多选",
      en: "Multiple selection",
    },
    description: {
      zh: "多选，从已有条目中选择。",
      en: "Multiple selection, selecting from existing items.",
    },
    code: `import { signal } from "nsh";
import { Select, Space } from "nui";

const options = Array.from({ length: 26 }, (_, i) => {
  const value = (i + 10).toString(36) + (i + 10);
  return { label: value, value };
});
const value1 = signal<string[]>(["a10", "c12"]);
const value2 = signal<string[]>(["a10", "c12"]);

<Space style={{ width: "100%" }} vertical>
  <Select
    value={value1()}
    mode="multiple"
    allowClear
    style={{ width: "100%" }}
    placeholder="Please select"
    options={options}
    onChange={(v) => {
      if (Array.isArray(v)) value1.set(v as string[]);
      console.log(\`selected \${String(v)}\`);
    }}
  />
  <Select
    value={value2()}
    mode="multiple"
    disabled
    style={{ width: "100%" }}
    placeholder="Please select"
    options={options}
  />
</Space>`,
    render: () => {
      const value1 = signal<string[]>(["a10", "c12"]);
      const value2 = signal<string[]>(["a10", "c12"]);
      return (
        <Space style={{ width: "100%" }} vertical>
          <Select
            value={value1()}
            mode="multiple"
            allowClear
            style={{ width: "100%" }}
            placeholder="Please select"
            options={ALPHA_NUM_OPTIONS}
            onChange={(v) => {
              if (Array.isArray(v)) value1.set(v as string[]);
              console.log(`selected ${String(v)}`);
            }}
          />
          <Select
            value={value2()}
            mode="multiple"
            disabled
            style={{ width: "100%" }}
            placeholder="Please select"
            options={ALPHA_NUM_OPTIONS}
          />
        </Space>
      );
    },
  },
  {
    id: "select-demo-size",
    title: {
      zh: "三种大小",
      en: "Sizes",
    },
    description: {
      zh: "三种大小的选择框，当 size 分别为 `large` 和 `small` 时，输入框高度为 `40px` 和 `24px` ，默认高度为 `32px`。",
      en: "The height of the input field for the select defaults to 32px. If size is set to large, the height will be 40px, and if set to small, 24px.",
    },
    code: `import { signal } from "nsh";
import { RadioButton, RadioGroup, Select, Space, type SizeType } from "nui";

const size = signal<SizeType>("medium");
const value1 = signal<string>("a10");
const value2 = signal<string[]>(["a10", "c12"]);
const value3 = signal<string[]>(["a10", "c12"]);

<Space vertical style={{ width: "100%" }}>
  <RadioGroup value={size()} onChange={(v) => size.set(v as SizeType)}>
    <RadioButton value="large">Large</RadioButton>
    <RadioButton value="medium">Default</RadioButton>
    <RadioButton value="small">Small</RadioButton>
  </RadioGroup>
  <Select
    value={value1()}
    size={size()}
    style={{ width: 200 }}
    options={ALPHA_NUM_OPTIONS}
    onChange={(v) => { if (typeof v === "string") value1.set(v); }}
  />
  <Select
    value={value2()}
    mode="multiple"
    size={size()}
    placeholder="Please select"
    style={{ width: "100%" }}
    options={ALPHA_NUM_OPTIONS}
    onChange={(v) => { if (Array.isArray(v)) value2.set(v as string[]); }}
  />
  <Select
    value={value3()}
    mode="tags"
    size={size()}
    placeholder="Please select"
    style={{ width: "100%" }}
    options={ALPHA_NUM_OPTIONS}
    onChange={(v) => { if (Array.isArray(v)) value3.set(v as string[]); }}
  />
</Space>`,
    render: () => {
      const size = signal<SizeType>("medium");
      const value1 = signal<string>("a10");
      const value2 = signal<string[]>(["a10", "c12"]);
      const value3 = signal<string[]>(["a10", "c12"]);
      return (
        <Space vertical style={{ width: "100%" }}>
          <RadioGroup value={size()} onChange={(v) => size.set(v as SizeType)}>
            <RadioButton value="large">Large</RadioButton>
            <RadioButton value="medium">Default</RadioButton>
            <RadioButton value="small">Small</RadioButton>
          </RadioGroup>
          <Select
            value={value1()}
            size={size()}
            style={{ width: 200 }}
            options={ALPHA_NUM_OPTIONS}
            onChange={(v) => {
              if (typeof v === "string") value1.set(v);
              console.log(`Selected: ${String(v)}`);
            }}
          />
          <Select
            value={value2()}
            mode="multiple"
            size={size()}
            placeholder="Please select"
            style={{ width: "100%" }}
            options={ALPHA_NUM_OPTIONS}
            onChange={(v) => {
              if (Array.isArray(v)) value2.set(v as string[]);
              console.log(`Selected: ${String(v)}`);
            }}
          />
          <Select
            value={value3()}
            mode="tags"
            size={size()}
            placeholder="Please select"
            style={{ width: "100%" }}
            options={ALPHA_NUM_OPTIONS}
            onChange={(v) => {
              if (Array.isArray(v)) value3.set(v as string[]);
              console.log(`Selected: ${String(v)}`);
            }}
          />
        </Space>
      );
    },
  },
  {
    id: "select-demo-option-render",
    title: {
      zh: "自定义下拉选项",
      en: "Custom dropdown options",
    },
    description: {
      zh: "使用 `optionRender` 自定义渲染下拉选项。",
      en: "Use `optionRender` to customize the rendering dropdown options.",
    },
    code: `import { signal, Text } from "nsh";
import { Select, Space } from "nui";

const value = signal<string[]>(["china"]);
const options = [
  { label: "China", value: "china", emoji: "🇨🇳", desc: "China (中国)" },
  { label: "USA", value: "usa", emoji: "🇺🇸", desc: "USA (美国)" },
  { label: "Japan", value: "japan", emoji: "🇯🇵", desc: "Japan (日本)" },
  { label: "Korea", value: "korea", emoji: "🇰🇷", desc: "Korea (韩国)" },
];

<Select
  value={value()}
  mode="multiple"
  style={{ width: "100%" }}
  placeholder="select one country"
  options={options}
  onChange={(v) => {
    if (Array.isArray(v)) value.set(v as string[]);
    console.log(\`selected \${String(v)}\`);
  }}
  optionRender={({ option }) => (
    <Space align="center">
      <Text accessibilityLabel={String(option.label ?? "")}>{String(option.emoji ?? "")}</Text>
      <Text>{String(option.desc ?? "")}</Text>
    </Space>
  )}
/>`,
    render: () => {
      const value = signal<string[]>(["china"]);
      const options: SelectOptionItem[] = [
        { label: "China", value: "china", emoji: "🇨🇳", desc: "China (中国)" },
        { label: "USA", value: "usa", emoji: "🇺🇸", desc: "USA (美国)" },
        { label: "Japan", value: "japan", emoji: "🇯🇵", desc: "Japan (日本)" },
        { label: "Korea", value: "korea", emoji: "🇰🇷", desc: "Korea (韩国)" },
      ];
      return (
        <Select
          value={value()}
          mode="multiple"
          style={{ width: "100%" }}
          placeholder="select one country"
          options={options}
          onChange={(v) => {
            if (Array.isArray(v)) value.set(v as string[]);
            console.log(`selected ${String(v)}`);
          }}
          optionRender={({ option }) => (
            <Space align="center">
              <Text accessibilityLabel={String(option.label ?? "")}>
                {String(option.emoji ?? "")}
              </Text>
              <Text>{String(option.desc ?? "")}</Text>
            </Space>
          )}
        />
      );
    },
  },
  {
    id: "select-demo-search-sorts",
    title: {
      zh: "带排序的搜索",
      en: "Search with sort",
    },
    description: {
      zh: "搜索并对选项进行排序。",
      en: "Search the options with sorting.",
    },
    code: `import { signal } from "nsh";
import { Select, type SelectOptionItem } from "nui";

const value = signal<string | undefined>(undefined);
const options = [
  { value: "1", label: "Not Identified" },
  { value: "2", label: "Closed" },
  { value: "3", label: "Communicated" },
  { value: "4", label: "Identified" },
  { value: "5", label: "Resolved" },
  { value: "6", label: "Cancelled" },
];

const filterSort = (optionA: SelectOptionItem, optionB: SelectOptionItem) =>
  String(optionA.label ?? "").toLowerCase().localeCompare(String(optionB.label ?? "").toLowerCase());

<Select
  value={value()}
  showSearch
  optionFilterProp="label"
  filterSort={filterSort}
  style={{ width: 200 }}
  placeholder="Search to Select"
  options={options}
  onChange={(v) => value.set(typeof v === "string" ? v : undefined)}
/>`,
    render: () => {
      const value = signal<string | undefined>(undefined);
      const options: SelectOptionItem[] = [
        { value: "1", label: "Not Identified" },
        { value: "2", label: "Closed" },
        { value: "3", label: "Communicated" },
        { value: "4", label: "Identified" },
        { value: "5", label: "Resolved" },
        { value: "6", label: "Cancelled" },
      ];
      const filterSort = (optionA: SelectOptionItem, optionB: SelectOptionItem) =>
        String(optionA.label ?? "")
          .toLowerCase()
          .localeCompare(String(optionB.label ?? "").toLowerCase());
      return (
        <Select
          value={value()}
          showSearch
          optionFilterProp="label"
          filterSort={filterSort}
          style={{ width: 200 }}
          placeholder="Search to Select"
          options={options}
          onChange={(v) => value.set(typeof v === "string" ? v : undefined)}
        />
      );
    },
  },
  {
    id: "select-demo-tags",
    title: {
      zh: "标签",
      en: "Tags",
    },
    description: {
      zh: "用户可以从列表中选择标签或者输入自定义标签。",
      en: "Allow user to select tags from list or input custom tag.",
    },
    code: `import { signal } from "nsh";
import { Select } from "nui";

const value = signal<string[]>([]);

<Select
  value={value()}
  mode="tags"
  style={{ width: "100%" }}
  placeholder="Tags Mode"
  options={ALPHA_NUM_OPTIONS}
  onChange={(v) => {
    if (Array.isArray(v)) value.set(v as string[]);
    console.log(\`selected \${String(v)}\`);
  }}
/>`,
    render: () => {
      const value = signal<string[]>([]);
      return (
        <Select
          value={value()}
          mode="tags"
          style={{ width: "100%" }}
          placeholder="Tags Mode"
          options={ALPHA_NUM_OPTIONS}
          onChange={(v) => {
            if (Array.isArray(v)) value.set(v as string[]);
            console.log(`selected ${String(v)}`);
          }}
        />
      );
    },
  },
  {
    id: "select-demo-optgroup",
    title: {
      zh: "分组",
      en: "Option Group",
    },
    description: {
      zh: "用 `OptGroup` 进行选项分组。",
      en: "Using `OptGroup` to group the options.",
    },
    code: `import { signal } from "nsh";
import { Select } from "nui";

const value = signal<string>("Lucy");
const options = [
  {
    label: "manager",
    title: "manager",
    options: [
      { label: "Jack", value: "Jack" },
      { label: "Lucy", value: "Lucy" },
    ],
  },
  {
    label: "engineer",
    title: "engineer",
    options: [
      { label: "Chloe", value: "Chloe" },
      { label: "Lucas", value: "Lucas" },
    ],
  },
];

<Select
  value={value()}
  style={{ width: 200 }}
  options={options}
  onChange={(v) => {
    if (typeof v === "string") value.set(v);
    console.log(\`selected \${String(v)}\`);
  }}
/>`,
    render: () => {
      const value = signal<string>("Lucy");
      const options: SelectOptionItem[] = [
        {
          label: "manager",
          title: "manager",
          options: [
            { label: "Jack", value: "Jack" },
            { label: "Lucy", value: "Lucy" },
          ],
        },
        {
          label: "engineer",
          title: "engineer",
          options: [
            { label: "Chloe", value: "Chloe" },
            { label: "Lucas", value: "Lucas" },
          ],
        },
      ];
      return (
        <Select
          value={value()}
          style={{ width: 200 }}
          options={options}
          onChange={(v) => {
            if (typeof v === "string") value.set(v);
            console.log(`selected ${String(v)}`);
          }}
        />
      );
    },
  },
  {
    id: "select-demo-coordinate",
    title: {
      zh: "联动",
      en: "Coordinate",
    },
    description: {
      zh: "省市联动是典型的例子，展示了如何协调选择。推荐使用 [Cascader](/components/cascader) 组件。",
      en: "Coordinating the selection of provinces and cities is a common use case and demonstrates how selection can be coordinated. [Cascader](/components/cascader) component is strongly recommended in this case.",
    },
    code: `import { computed, signal } from "nsh";
import { Select, Space } from "nui";

const cityData: Record<string, string[]> = {
  Zhejiang: ["Hangzhou", "Ningbo", "Wenzhou"],
  Jiangsu: ["Nanjing", "Suzhou", "Zhenjiang"],
};
const provinceData = ["Zhejiang", "Jiangsu"];
const province = signal(provinceData[0]!);
const secondCity = signal(cityData[provinceData[0]!]![0]!);
const cities = computed(() => cityData[province()] ?? []);

<Space wrap>
  <Select
    value={province()}
    style={{ width: 120 }}
    options={provinceData.map((p) => ({ label: p, value: p }))}
    onChange={(v) => {
      if (typeof v === "string") {
        province.set(v);
        secondCity.set(cityData[v]?.[0] ?? "");
      }
    }}
  />
  <Select
    value={secondCity()}
    style={{ width: 120 }}
    options={cities().map((c) => ({ label: c, value: c }))}
    onChange={(v) => { if (typeof v === "string") secondCity.set(v); }}
  />
</Space>`,
    render: () => {
      const cityData: Record<string, string[]> = {
        Zhejiang: ["Hangzhou", "Ningbo", "Wenzhou"],
        Jiangsu: ["Nanjing", "Suzhou", "Zhenjiang"],
      };
      const provinceData = ["Zhejiang", "Jiangsu"];
      const province = signal(provinceData[0]!);
      const secondCity = signal(cityData[provinceData[0]!]![0]!);
      const cities = computed(() => cityData[province()] ?? []);
      return (
        <Space wrap>
          <Select
            value={province()}
            style={{ width: 120 }}
            options={provinceData.map((p) => ({ label: p, value: p }))}
            onChange={(v) => {
              if (typeof v === "string") {
                province.set(v);
                secondCity.set(cityData[v]?.[0] ?? "");
              }
            }}
          />
          <Select
            value={secondCity()}
            style={{ width: 120 }}
            options={cities().map((c) => ({ label: c, value: c }))}
            onChange={(v) => {
              if (typeof v === "string") secondCity.set(v);
            }}
          />
        </Space>
      );
    },
  },
  {
    id: "select-demo-search-box",
    title: {
      zh: "搜索框",
      en: "Search Box",
    },
    description: {
      zh: "搜索和远程数据结合。",
      en: "Search with remote data.",
    },
    code: `import { cleanup, signal } from "nsh";
import { Select, type SelectOptionItem } from "nui";

const data = signal<SelectOptionItem[]>([]);
const value = signal<string | undefined>(undefined);
let timeout: ReturnType<typeof setTimeout> | null = null;
let currentValue = "";

cleanup(() => {
  if (timeout) clearTimeout(timeout);
});

const handleSearch = (val: string) => {
  if (timeout) {
    clearTimeout(timeout);
    timeout = null;
  }
  currentValue = val;
  if (!val) {
    data.set([]);
    return;
  }
  timeout = setTimeout(() => {
    if (currentValue !== val) return;
    const q = val.toLowerCase();
    const matched = MOCK_SUGGEST_POOL.filter((item) => item.toLowerCase().includes(q));
    const list = matched.length > 0 ? matched : [val, \`\${val} guide\`, \`\${val} demo\`];
    data.set(list.map((item) => ({ value: item, label: item })));
  }, 300);
};

<Select
  value={value()}
  showSearch
  filterOption={false}
  placeholder="input search text"
  style={{ width: 200 }}
  defaultActiveFirstOption={false}
  suffix={null}
  notFoundContent={null}
  options={data()}
  onSearch={handleSearch}
  onChange={(v) => value.set(typeof v === "string" ? v : undefined)}
/>`,
    render: () => {
      const data = signal<SelectOptionItem[]>([]);
      const value = signal<string | undefined>(undefined);
      let timeout: ReturnType<typeof setTimeout> | null = null;
      let currentValue = "";
      cleanup(() => {
        if (timeout) clearTimeout(timeout);
      });
      const handleSearch = (val: string) => {
        if (timeout) {
          clearTimeout(timeout);
          timeout = null;
        }
        currentValue = val;
        if (!val) {
          data.set([]);
          return;
        }
        timeout = setTimeout(() => {
          if (currentValue !== val) return;
          const q = val.toLowerCase();
          const matched = MOCK_SUGGEST_POOL.filter((item) =>
            item.toLowerCase().includes(q),
          );
          const list = matched.length > 0 ? matched : [val, `${val} guide`, `${val} demo`];
          data.set(list.map((item) => ({ value: item, label: item })));
        }, 300);
      };
      return (
        <Select
          value={value()}
          showSearch
          filterOption={false}
          placeholder="input search text"
          style={{ width: 200 }}
          defaultActiveFirstOption={false}
          suffix={null}
          notFoundContent={null}
          options={data()}
          onSearch={handleSearch}
          onChange={(v) => value.set(typeof v === "string" ? v : undefined)}
        />
      );
    },
  },
  {
    id: "select-demo-label-in-value",
    title: {
      zh: "获得选项的文本",
      en: "Get value of selected item",
    },
    description: {
      zh: "默认情况下 `onChange` 回调只能获取到 value，如需获取选中项的 label，可使用 `labelInValue` 属性。 选中项的 label 会被包装到 value 中传递给 `onChange` 回调。",
      en: "As a default behavior, the `onChange` callback can only get the `value` of the selected item. The `labelInValue` prop can be used to get the `label` property of the selected item. The `label` of the selected item will be packed as an object for passing to the `onChange` callback.",
    },
    code: `import { signal } from "nsh";
import { Select, type SelectLabeledValue } from "nui";

const value = signal<SelectLabeledValue>({ value: "lucy", label: "Lucy (101)" });
const options = [
  { value: "jack", label: "Jack (100)" },
  { value: "lucy", label: "Lucy (101)" },
];

<Select
  value={value()}
  labelInValue
  style={{ width: 120 }}
  options={options}
  onChange={(val) => {
    if (val && typeof val === "object" && !Array.isArray(val)) {
      value.set(val);
    }
    console.log(val);
  }}
/>`,
    render: () => {
      const value = signal<SelectLabeledValue>({ value: "lucy", label: "Lucy (101)" });
      const options: SelectOptionItem[] = [
        { value: "jack", label: "Jack (100)" },
        { value: "lucy", label: "Lucy (101)" },
      ];
      return (
        <Select
          value={value()}
          labelInValue
          style={{ width: 120 }}
          options={options}
          onChange={(val) => {
            if (val && typeof val === "object" && !Array.isArray(val)) {
              value.set(val);
            }
            console.log(val);
          }}
        />
      );
    },
  },
  {
    id: "select-demo-automatic-tokenization",
    title: {
      zh: "自动分词",
      en: "Automatic tokenization",
    },
    description: {
      zh: "尝试复制 `Lucy,Jack` 并粘贴到输入框中。仅在 tags 和 multiple 模式下可用。",
      en: "Try to copy `Lucy,Jack` and paste to the input. Only available in tags and multiple mode.",
    },
    code: `import { signal } from "nsh";
import { Select } from "nui";

const value = signal<string[]>([]);

<Select
  value={value()}
  mode="tags"
  style={{ width: "100%" }}
  tokenSeparators={[","]}
  options={ALPHA_NUM_OPTIONS}
  onChange={(v) => {
    if (Array.isArray(v)) value.set(v as string[]);
    console.log(\`selected \${String(v)}\`);
  }}
/>`,
    render: () => {
      const value = signal<string[]>([]);
      return (
        <Select
          value={value()}
          mode="tags"
          style={{ width: "100%" }}
          tokenSeparators={[","]}
          options={ALPHA_NUM_OPTIONS}
          onChange={(v) => {
            if (Array.isArray(v)) value.set(v as string[]);
            console.log(`selected ${String(v)}`);
          }}
        />
      );
    },
  },
  {
    id: "select-demo-search-users",
    title: {
      zh: "搜索用户",
      en: "Search and Select Users",
    },
    description: {
      zh: "一个带有远程搜索、防抖、请求顺序控制和加载状态的多选示例。",
      en: "A complete multiple select sample with remote search, debounce fetch, ajax callback order flow, and loading state.",
    },
    code: `import { cleanup, signal, Text, View } from "nsh";
import { Avatar, debounce, Select, Spin, type SelectLabeledValue, type SelectOptionItem } from "nui";

const value = signal<SelectLabeledValue[]>([]);
const options = signal<SelectOptionItem[]>([]);
const fetching = signal(false);
let fetchId = 0;
let timer: ReturnType<typeof setTimeout> | null = null;

cleanup(() => {
  if (timer) clearTimeout(timer);
});

const fetchUsers = debounce((query: string) => {
  fetchId += 1;
  const currentFetchId = fetchId;
  options.set([]);
  fetching.set(true);
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    if (currentFetchId !== fetchId) return;
    const q = query.trim().toLowerCase();
    const matched = MOCK_USERS.filter((u) => !q || u.label.toLowerCase().includes(q));
    options.set(matched);
    fetching.set(false);
  }, 300);
}, 300);

<Select
  value={value()}
  mode="multiple"
  labelInValue
  showSearch
  filterOption={false}
  placeholder="Select users"
  style={{ width: "100%" }}
  options={options()}
  onSearch={fetchUsers}
  onChange={(v) => { if (Array.isArray(v)) value.set(v as SelectLabeledValue[]); }}
  notFoundContent={
    <If when={fetching()} else={<Text>No results found</Text>}>
      <Spin size="small" />
    </If>
  }
  optionRender={({ option }) => (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Avatar src={String(option.avatar ?? "")} size="small" />
      <Text>{String(option.label ?? "")}</Text>
    </View>
  )}
/>`,
    render: () => {
      const value = signal<SelectLabeledValue[]>([]);
      const options = signal<SelectOptionItem[]>([]);
      const fetching = signal(false);
      let fetchId = 0;
      let timer: ReturnType<typeof setTimeout> | null = null;
      cleanup(() => {
        if (timer) clearTimeout(timer);
      });
      const debounceFetcher = debounce((val: string) => {
        fetchId += 1;
        const currentFetchId = fetchId;
        options.set([]);
        fetching.set(true);
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          if (currentFetchId !== fetchId) return;
          const q = val.trim().toLowerCase();
          const matched = MOCK_USERS.filter(
            (u) => !q || u.label.toLowerCase().includes(q),
          );
          options.set(matched);
          fetching.set(false);
        }, 300);
      }, 300);
      return (
        <Select
          value={value()}
          mode="multiple"
          labelInValue
          showSearch
          filterOption={false}
          placeholder="Select users"
          style={{ width: "100%" }}
          options={options()}
          onSearch={debounceFetcher}
          onChange={(v) => {
            if (Array.isArray(v)) value.set(v as SelectLabeledValue[]);
          }}
          notFoundContent={
            <If when={fetching()} else={<Text>No results found</Text>}>
              <Spin size="small" />
            </If>
          }
          optionRender={({ option }) => (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <If when={Boolean(option.avatar)}>
                <Avatar src={String(option.avatar)} size="small" />
              </If>
              <Text>{String(option.label ?? "")}</Text>
            </View>
          )}
        />
      );
    },
  },
  {
    id: "select-demo-suffix",
    title: {
      zh: "前后缀",
      en: "Prefix and Suffix",
    },
    description: {
      zh: "自定义前缀 `prefix` 和后缀 `suffix`。",
      en: "Custom `prefix` and `suffix`.",
    },
    code: `import { signal } from "nsh";
import { Icon, Select, Space } from "nui";

const options = [
  { value: "jack", label: "Jack" },
  { value: "lucy", label: "Lucy" },
  { value: "Yiminghe", label: "yiminghe" },
  { value: "disabled", label: "Disabled", disabled: true },
];

<Space vertical style={{ width: "100%" }}>
  <Space wrap>
    <Select prefix="User" placeholder="Select User" style={{ width: 200 }} options={options} allowClear showSearch />
    <Select placeholder="Select" style={{ width: 120 }} options={options} suffix={<Icon name="smile" size={14} />} />
    <Select placeholder="Select" style={{ width: 120 }} disabled options={[{ value: "lucy", label: "Lucy" }]} suffix={<Icon svg={MEH_SVG} size={14} />} />
  </Space>
  <Space wrap>
    <Select prefix="User" placeholder="Select" mode="multiple" style={{ width: 200 }} options={options} />
    <Select placeholder="Select" mode="multiple" style={{ width: 120 }} options={options} suffix={<Icon name="smile" size={14} />} />
    <Select placeholder="Select" mode="multiple" style={{ width: 120 }} disabled options={[{ value: "lucy", label: "Lucy" }]} suffix={<Icon svg={MEH_SVG} size={14} />} />
  </Space>
</Space>`,
    render: () => {
      const { token } = useToken();
      const options: SelectOptionItem[] = [
        { value: "jack", label: "Jack" },
        { value: "lucy", label: "Lucy" },
        { value: "Yiminghe", label: "yiminghe" },
        { value: "disabled", label: "Disabled", disabled: true },
      ];
      const value1 = signal<SelectValue>("lucy");
      const value2 = signal<SelectValue>("lucy");
      const value3 = signal<SelectValue>("lucy");
      const value4 = signal<SelectValue>(["lucy"]);
      const value5 = signal<SelectValue>(["lucy"]);
      const value6 = signal<SelectValue>(["lucy"]);
      const handleChange = (val: SelectValue) => {
        console.log(`selected ${String(val)}`);
      };
      return (
        <Space vertical style={{ width: "100%" }}>
          <Space wrap>
            <Select
              value={value1()}
              prefix="User"
              placeholder="Select User"
              style={{ width: 200 }}
              options={options}
              allowClear
              showSearch
              onChange={(v) => {
                value1.set(v);
                handleChange(v);
              }}
            />
            <Select
              value={value2()}
              placeholder="Select"
              style={{ width: 120 }}
              options={options}
              suffix={<Icon name="smile" size={14} color={token().colorTextQuaternary} />}
              onChange={(v) => {
                value2.set(v);
                handleChange(v);
              }}
            />
            <Select
              value={value3()}
              placeholder="Select"
              style={{ width: 120 }}
              disabled
              options={[{ value: "lucy", label: "Lucy" }]}
              suffix={<Icon svg={MEH_SVG} size={14} color={token().colorTextDisabled} />}
            />
          </Space>
          <Space wrap>
            <Select
              value={value4()}
              prefix="User"
              placeholder="Select"
              mode="multiple"
              style={{ width: 200 }}
              options={options}
              onChange={(v) => {
                value4.set(v);
                handleChange(v);
              }}
            />
            <Select
              value={value5()}
              placeholder="Select"
              mode="multiple"
              style={{ width: 120 }}
              options={options}
              suffix={<Icon name="smile" size={14} color={token().colorTextQuaternary} />}
              onChange={(v) => {
                value5.set(v);
                handleChange(v);
              }}
            />
            <Select
              value={value6()}
              placeholder="Select"
              mode="multiple"
              style={{ width: 120 }}
              disabled
              options={[{ value: "lucy", label: "Lucy" }]}
              suffix={<Icon svg={MEH_SVG} size={14} color={token().colorTextDisabled} />}
            />
          </Space>
        </Space>
      );
    },
  },
  {
    id: "select-demo-custom-dropdown-menu",
    title: {
      zh: "扩展菜单",
      en: "Custom dropdown",
    },
    description: {
      zh: "使用 `popupRender` 对下拉菜单进行自由扩展。如果需要点击自定义内容后关闭下拉菜单，需要控制 `open` 属性。",
      en: "Customize the dropdown menu via `popupRender`. If you want to close the dropdown after clicking the custom content, you need to control `open` prop.",
    },
    code: `import { signal, View } from "nsh";
import { Button, Divider, Icon, Input, Select, Space } from "nui";

let index = 0;
const items = signal(["jack", "lucy"]);
const name = signal("");

const addItem = () => {
  items.update((prev) => [...prev, name() || \`New item \${index++}\`]);
  name.set("");
};

<Select
  style={{ width: 300 }}
  placeholder="custom dropdown render"
  options={items().map((item) => ({ label: item, value: item }))}
  popupRender={(menu) => (
    <View>
      {menu}
      <Divider style={{ marginVertical: 8 }} />
      <Space style={{ paddingHorizontal: 8, paddingBottom: 4 }}>
        <Input
          value={name()}
          placeholder="Please enter item"
          onChange={(e) => name.set(e.value)}
        />
        <Button type="text" icon={<Icon name="plus" size={14} />} onClick={addItem}>
          Add item
        </Button>
      </Space>
    </View>
  )}
/>`,
    render: () => {
      let index = 0;
      const items = signal<string[]>(["jack", "lucy"]);
      const name = signal("");
      const addItem = () => {
        items.update((prev) => [...prev, name() || `New item ${index++}`]);
        name.set("");
      };
      return (
        <Select
          style={{ width: 300 }}
          placeholder="custom dropdown render"
          options={items().map((item) => ({ label: item, value: item }))}
          popupRender={(menu) => (
            <View>
              {menu}
              <Divider style={{ marginVertical: 8 }} />
              <Space style={{ paddingHorizontal: 8, paddingBottom: 8 }} align="center">
                <Input
                  value={name()}
                  placeholder="Please enter item"
                  style={{ width: 168 }}
                  onChange={(e) => name.set(e.value)}
                />
                <Button type="text" icon={<Icon name="plus" size={14} />} onClick={addItem}>
                  Add item
                </Button>
              </Space>
            </View>
          )}
        />
      );
    },
  },
  {
    id: "select-demo-hide-selected",
    title: {
      zh: "隐藏已选择选项",
      en: "Hide Already Selected",
    },
    description: {
      zh: "隐藏下拉列表中已选择的选项。",
      en: "Hide already selected options in the dropdown.",
    },
    code: `import { computed, signal } from "nsh";
import { Select } from "nui";

const OPTIONS = ["Apples", "Nails", "Bananas", "Helicopters"];
const selectedItems = signal<string[]>([]);
const filteredOptions = computed(() =>
  OPTIONS.filter((o) => !selectedItems().includes(o)).map((item) => ({
    value: item,
    label: item,
  })),
);

<Select
  value={selectedItems()}
  mode="multiple"
  placeholder="Inserted are removed"
  style={{ width: "100%" }}
  options={filteredOptions()}
  onChange={(v) => { if (Array.isArray(v)) selectedItems.set(v as string[]); }}
/>`,
    render: () => {
      const OPTIONS = ["Apples", "Nails", "Bananas", "Helicopters"];
      const selectedItems = signal<string[]>([]);
      const filteredOptions = computed<SelectOptionItem[]>(() =>
        OPTIONS.filter((o) => !selectedItems().includes(o)).map((item) => ({
          value: item,
          label: item,
        })),
      );
      return (
        <Select
          value={selectedItems()}
          mode="multiple"
          placeholder="Inserted are removed"
          style={{ width: "100%" }}
          options={filteredOptions()}
          onChange={(v) => {
            if (Array.isArray(v)) selectedItems.set(v as string[]);
          }}
        />
      );
    },
  },
  {
    id: "select-demo-variant",
    title: {
      zh: "形态变体",
      en: "Variants",
    },
    description: {
      zh: "Select 的多种形态，有四种变体：`outlined` `filled` `borderless` 和 `underlined`。",
      en: "Variants of Select, there are four variants: `outlined` `filled` `borderless` and `underlined`.",
    },
    code: `import { signal } from "nsh";
import { Flex, Select } from "nui";

const options = [
  { value: "jack", label: "Jack" },
  { value: "lucy", label: "Lucy" },
  { value: "Yiminghe", label: "yiminghe" },
];

<Flex gap={12} vertical>
  <Flex gap={8}>
    <Select placeholder="Outlined" style={{ flex: 1 }} options={options} />
    <Select defaultValue={["lucy"]} mode="multiple" placeholder="Outlined" style={{ flex: 1 }} options={options} />
  </Flex>
  <Flex gap={8}>
    <Select placeholder="Filled" variant="filled" style={{ flex: 1 }} options={options} />
    <Select defaultValue={["lucy"]} mode="multiple" placeholder="Filled" variant="filled" style={{ flex: 1 }} options={options} />
  </Flex>
  <Flex gap={8}>
    <Select placeholder="Borderless" variant="borderless" style={{ flex: 1 }} options={options} />
    <Select defaultValue={["lucy"]} mode="multiple" placeholder="Borderless" variant="borderless" style={{ flex: 1 }} options={options} />
  </Flex>
  <Flex gap={8}>
    <Select placeholder="Underlined" variant="underlined" style={{ flex: 1 }} options={options} />
    <Select defaultValue={["lucy"]} mode="multiple" placeholder="Underlined" variant="underlined" style={{ flex: 1 }} options={options} />
  </Flex>
</Flex>`,
    render: () => {
      const options: SelectOptionItem[] = [
        { value: "jack", label: "Jack" },
        { value: "lucy", label: "Lucy" },
        { value: "Yiminghe", label: "yiminghe" },
      ];
      const value1 = signal<SelectValue>(undefined);
      const value2 = signal<SelectValue>(["lucy"]);
      const value3 = signal<SelectValue>(undefined);
      const value4 = signal<SelectValue>(["lucy"]);
      const value5 = signal<SelectValue>(undefined);
      const value6 = signal<SelectValue>(["lucy"]);
      const value7 = signal<SelectValue>(undefined);
      const value8 = signal<SelectValue>(["lucy"]);
      return (
        <Flex gap={12} vertical>
          <Flex gap={8}>
            <Select
              value={value1()}
              placeholder="Outlined"
              style={{ flex: 1 }}
              options={options}
              onChange={(v) => value1.set(v)}
            />
            <Select
              value={value2()}
              mode="multiple"
              placeholder="Outlined"
              style={{ flex: 1 }}
              options={options}
              onChange={(v) => value2.set(v)}
            />
          </Flex>
          <Flex gap={8}>
            <Select
              value={value3()}
              placeholder="Filled"
              variant="filled"
              style={{ flex: 1 }}
              options={options}
              onChange={(v) => value3.set(v)}
            />
            <Select
              value={value4()}
              mode="multiple"
              placeholder="Filled"
              variant="filled"
              style={{ flex: 1 }}
              options={options}
              onChange={(v) => value4.set(v)}
            />
          </Flex>
          <Flex gap={8}>
            <Select
              value={value5()}
              placeholder="Borderless"
              variant="borderless"
              style={{ flex: 1 }}
              options={options}
              onChange={(v) => value5.set(v)}
            />
            <Select
              value={value6()}
              mode="multiple"
              placeholder="Borderless"
              variant="borderless"
              style={{ flex: 1 }}
              options={options}
              onChange={(v) => value6.set(v)}
            />
          </Flex>
          <Flex gap={8}>
            <Select
              value={value7()}
              placeholder="Underlined"
              variant="underlined"
              style={{ flex: 1 }}
              options={options}
              onChange={(v) => value7.set(v)}
            />
            <Select
              value={value8()}
              mode="multiple"
              placeholder="Underlined"
              variant="underlined"
              style={{ flex: 1 }}
              options={options}
              onChange={(v) => value8.set(v)}
            />
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "select-demo-custom-tag-render",
    title: {
      zh: "自定义选择标签",
      en: "Custom Tag Render",
    },
    description: {
      zh: "允许自定义标签的渲染。",
      en: "Allows for custom rendering of tags.",
    },
    code: `import { signal } from "nsh";
import { Select, Tag } from "nui";

const options = [
  { value: "gold" },
  { value: "lime" },
  { value: "green" },
  { value: "cyan" },
];
const value = signal<string[]>(["gold", "cyan"]);

<Select
  value={value()}
  mode="multiple"
  style={{ width: "100%" }}
  options={options}
  onChange={(v) => { if (Array.isArray(v)) value.set(v as string[]); }}
  tagRender={({ label, value: tagValue, closable, onClose }) => (
    <Tag color={String(tagValue)} closable={closable} style={{ marginRight: 4 }} onClose={onClose}>
      {label}
    </Tag>
  )}
/>`,
    render: () => {
      const options: SelectOptionItem[] = [
        { value: "gold", label: "gold" },
        { value: "lime", label: "lime" },
        { value: "green", label: "green" },
        { value: "cyan", label: "cyan" },
      ];
      const value = signal<string[]>(["gold", "cyan"]);
      return (
        <Select
          value={value()}
          mode="multiple"
          style={{ width: "100%" }}
          options={options}
          onChange={(v) => {
            if (Array.isArray(v)) value.set(v as string[]);
          }}
          tagRender={({ label, value: tagValue, closable, onClose }) => (
            <Tag
              color={String(tagValue)}
              closable={closable}
              style={{ marginRight: 4 }}
              onClose={(e) => {
                e.preventDefault();
                onClose();
              }}
            >
              {label}
            </Tag>
          )}
        />
      );
    },
  },
  {
    id: "select-demo-custom-label-render",
    title: {
      zh: "自定义选中 label",
      en: "Custom Selected Label Render",
    },
    description: {
      zh: "允许自定义当前选中标签的渲染，可用于值回填但相应选项缺失，不想直接渲染值的情况。",
      en: "Allows custom rendering of the currently selected label, which can be used for value backfill but the corresponding option is missing and does not want to directly render the value.",
    },
    code: `import { signal, Text } from "nsh";
import { Select } from "nui";

const options = [
  { label: "gold", value: "gold" },
  { label: "lime", value: "lime" },
  { label: "green", value: "green" },
  { label: "cyan", value: "cyan" },
];
const value = signal<string>("1");

<Select
  value={value()}
  style={{ width: "100%" }}
  options={options}
  onChange={(v) => { if (typeof v === "string") value.set(v); }}
  labelRender={({ label, value: val }) => {
    const matched = options.some((o) => o.value === val);
    return (
      <If when={matched && Boolean(label)} else={<Text>No option match</Text>}>
        <Text>{String(val)}</Text>
      </If>
    );
  }}
/>`,
    render: () => {
      const options: SelectOptionItem[] = [
        { label: "gold", value: "gold" },
        { label: "lime", value: "lime" },
        { label: "green", value: "green" },
        { label: "cyan", value: "cyan" },
      ];
      const value = signal<string>("1");
      return (
        <Select
          value={value()}
          style={{ width: "100%" }}
          options={options}
          onChange={(v) => {
            if (typeof v === "string") value.set(v);
          }}
          labelRender={({ label, value: val }) => {
            const matched = options.some((o) => o.value === val);
            return (
              <If when={matched && Boolean(label)} else={<Text>No option match</Text>}>
                <Text>{String(val)}</Text>
              </If>
            );
          }}
        />
      );
    },
  },
  {
    id: "select-demo-responsive",
    title: {
      zh: "响应式 maxTagCount",
      en: "Responsive maxTagCount",
    },
    description: {
      zh: "多选下自动收缩标签的响应式场景。不建议在大型表单场景下使用，因为响应式计算有性能消耗。",
      en: "Auto collapse to tag with responsive case. Not recommend use in large form case since responsive calculation has a perf cost.",
    },
    code: `import { signal, Text } from "nsh";
import { Select, Space, Tooltip } from "nui";

const options = Array.from({ length: 26 }, (_, i) => {
  const value = (i + 10).toString(36) + (i + 10);
  return { label: \`Long Label: \${value}\`, value };
});
const value = signal<string[]>(["a10", "c12", "h17", "j19", "k20"]);
const value1 = signal<string[]>(["a10", "c12", "h17", "j19"]);

<Space vertical style={{ width: "100%" }}>
  <Select
    value={value()}
    mode="multiple"
    style={{ width: "100%" }}
    options={options}
    placeholder="Select Item..."
    maxTagCount="responsive"
    onChange={(v) => { if (Array.isArray(v)) value.set(v as string[]); }}
  />
  <Select
    mode="multiple"
    style={{ width: "100%" }}
    disabled
    options={options}
    placeholder="Select Item..."
    maxTagCount="responsive"
  />
  <Select
    value={value1()}
    mode="multiple"
    style={{ width: "100%" }}
    options={options}
    placeholder="Select Item..."
    maxTagCount="responsive"
    onChange={(v) => { if (Array.isArray(v)) value1.set(v as string[]); }}
    maxTagPlaceholder={(omittedValues) => (
      <Tooltip title={omittedValues.map((v) => String(v.label)).join(", ")}>
        <Text>Hover Me</Text>
      </Tooltip>
    )}
  />
</Space>`,
    render: () => {
      const options: SelectOptionItem[] = Array.from({ length: 26 }, (_, i) => {
        const val = (i + 10).toString(36) + (i + 10);
        return { label: `Long Label: ${val}`, value: val };
      });
      const value = signal<string[]>(["a10", "c12", "h17", "j19", "k20"]);
      const value1 = signal<string[]>(["a10", "c12", "h17", "j19"]);
      return (
        <Space vertical style={{ width: "100%" }}>
          <Select
            value={value()}
            mode="multiple"
            style={{ width: "100%" }}
            options={options}
            placeholder="Select Item..."
            maxTagCount="responsive"
            onChange={(v) => {
              if (Array.isArray(v)) value.set(v as string[]);
            }}
          />
          <Select
            mode="multiple"
            style={{ width: "100%" }}
            disabled
            options={options}
            placeholder="Select Item..."
            maxTagCount="responsive"
          />
          <Select
            value={value1()}
            mode="multiple"
            style={{ width: "100%" }}
            options={options}
            placeholder="Select Item..."
            maxTagCount="responsive"
            onChange={(v) => {
              if (Array.isArray(v)) value1.set(v as string[]);
            }}
            maxTagPlaceholder={(omittedValues) => (
              <Tooltip title={omittedValues.map((v) => String(v.label)).join(", ")}>
                <Text>Hover Me</Text>
              </Tooltip>
            )}
          />
        </Space>
      );
    },
  },
  {
    id: "select-demo-big-data",
    title: {
      zh: "大数据",
      en: "Big Data",
    },
    description: {
      zh: 'Select 使用[虚拟滚动](https://github.com/react-component/virtual-list)以获得更好的性能，设置 `:virtual="false"` 可关闭。',
      en: 'Select use [virtual scroll](https://github.com/react-component/virtual-list) which get better performance, turn off it by setting `:virtual="false"`.',
    },
    code: `import { signal, View } from "nsh";
import { Select, TypographyTitle } from "nui";

const options = Array.from({ length: 100000 }, (_, i) => {
  const value = \`\${i.toString(36)}\${i}\`;
  return { label: value, value, disabled: i === 10 };
});
const value = signal<string[]>(["a10", "c12"]);

<View>
  <TypographyTitle level={4}>{options.length} Items</TypographyTitle>
  <Select
    value={value()}
    mode="multiple"
    virtual
    listHeight={256}
    listItemHeight={32}
    style={{ width: "100%" }}
    placeholder="Please select"
    options={options}
    onChange={(v) => { if (Array.isArray(v)) value.set(v as string[]); }}
  />
</View>`,
    render: () => {
      const options = getBigDataOptions();
      const value = signal<string[]>(["a10", "c12"]);
      return (
        <View>
          <TypographyTitle level={4}>{`${options.length} Items`}</TypographyTitle>
          <Select
            value={value()}
            mode="multiple"
            virtual
            listHeight={256}
            listItemHeight={32}
            style={{ width: "100%" }}
            placeholder="Please select"
            options={options}
            onChange={(v) => {
              if (Array.isArray(v)) value.set(v as string[]);
            }}
          />
        </View>
      );
    },
  },
  {
    id: "select-demo-status",
    title: {
      zh: "自定义状态",
      en: "Status",
    },
    description: {
      zh: "使用 `status` 为 Select 添加状态，可选 `error` 或 `warning`。",
      en: "Add status to Select with `status`, which could be `error` or `warning`.",
    },
    code: `import { Select, Space } from "nui";

<Space vertical style={{ width: "100%" }}>
  <Select status="error" style={{ width: "100%" }} />
  <Select status="warning" style={{ width: "100%" }} />
</Space>`,
    render: () => (
      <Space vertical style={{ width: "100%" }}>
        <Select status="error" style={{ width: "100%" }} />
        <Select status="warning" style={{ width: "100%" }} />
      </Space>
    ),
  },
  {
    id: "select-demo-placement",
    title: {
      zh: "弹出位置",
      en: "Placement",
    },
    description: {
      zh: "可以通过 `placement` 手动指定弹出的位置。",
      en: "You can manually specify the position of the popup via `placement`.",
    },
    code: `import { signal } from "nsh";
import { RadioButton, RadioGroup, Select, Space, type AntdPlacement } from "nui";

const placement = signal<AntdPlacement>("topLeft");
const value = signal<string>("HangZhou");
const options = [
  { value: "HangZhou", label: "HangZhou #310000" },
  { value: "NingBo", label: "NingBo #315000" },
  { value: "WenZhou", label: "WenZhou #325000" },
];

<Space vertical>
  <RadioGroup value={placement()} onChange={(v) => placement.set(v as AntdPlacement)}>
    <RadioButton value="topLeft">topLeft</RadioButton>
    <RadioButton value="topRight">topRight</RadioButton>
    <RadioButton value="bottomLeft">bottomLeft</RadioButton>
    <RadioButton value="bottomRight">bottomRight</RadioButton>
  </RadioGroup>
  <Select
    value={value()}
    style={{ width: 120 }}
    popupMatchSelectWidth={false}
    placement={placement()}
    options={options}
    onChange={(v) => { if (typeof v === "string") value.set(v); }}
  />
</Space>`,
    render: () => {
      const placement = signal<AntdPlacement>("topLeft");
      const value = signal<string>("HangZhou");
      const options: SelectOptionItem[] = [
        { value: "HangZhou", label: "HangZhou #310000" },
        { value: "NingBo", label: "NingBo #315000" },
        { value: "WenZhou", label: "WenZhou #325000" },
      ];
      return (
        <Space vertical>
          <RadioGroup
            value={placement()}
            onChange={(v) => placement.set(v as AntdPlacement)}
          >
            <RadioButton value="topLeft">topLeft</RadioButton>
            <RadioButton value="topRight">topRight</RadioButton>
            <RadioButton value="bottomLeft">bottomLeft</RadioButton>
            <RadioButton value="bottomRight">bottomRight</RadioButton>
          </RadioGroup>
          <Select
            value={value()}
            style={{ width: 120 }}
            popupMatchSelectWidth={false}
            placement={placement()}
            options={options}
            onChange={(v) => {
              if (typeof v === "string") value.set(v);
            }}
          />
        </Space>
      );
    },
  },
  {
    id: "select-demo-maxCount",
    title: {
      zh: "最大选中数量",
      en: "Max Count",
    },
    description: {
      zh: "可以通过 `maxCount` 属性控制可选择的最大项数。当达到限制时，选项将变为禁用状态。",
      en: "You can set the `maxCount` prop to control the max number of items can be selected. When the limit is exceeded, the options will become disabled.",
    },
    code: `import { signal } from "nsh";
import { Select } from "nui";

const MAX_COUNT = 3;
const value = signal<string[]>(["Ava Swift"]);
const options = [
  { value: "Ava Swift", label: "Ava Swift" },
  { value: "Cole Reed", label: "Cole Reed" },
  { value: "Mia Blake", label: "Mia Blake" },
  { value: "Jake Stone", label: "Jake Stone" },
  { value: "Lily Lane", label: "Lily Lane" },
  { value: "Ryan Chase", label: "Ryan Chase" },
  { value: "Zoe Fox", label: "Zoe Fox" },
  { value: "Alex Grey", label: "Alex Grey" },
  { value: "Elle Blair", label: "Elle Blair" },
];

<Select
  value={value()}
  mode="multiple"
  maxCount={MAX_COUNT}
  style={{ width: "100%" }}
  placeholder="Please select"
  options={options}
  onChange={(v) => { if (Array.isArray(v)) value.set(v as string[]); }}
/>`,
    render: () => {
      const MAX_COUNT = 3;
      const value = signal<string[]>(["Ava Swift"]);
      const options: SelectOptionItem[] = [
        { value: "Ava Swift", label: "Ava Swift" },
        { value: "Cole Reed", label: "Cole Reed" },
        { value: "Mia Blake", label: "Mia Blake" },
        { value: "Jake Stone", label: "Jake Stone" },
        { value: "Lily Lane", label: "Lily Lane" },
        { value: "Ryan Chase", label: "Ryan Chase" },
        { value: "Zoe Fox", label: "Zoe Fox" },
        { value: "Alex Grey", label: "Alex Grey" },
        { value: "Elle Blair", label: "Elle Blair" },
      ];
      return (
        <Select
          value={value()}
          mode="multiple"
          maxCount={MAX_COUNT}
          style={{ width: "100%" }}
          placeholder="Please select"
          options={options}
          onChange={(v) => {
            if (Array.isArray(v)) value.set(v as string[]);
          }}
        />
      );
    },
  },
  {
    id: "select-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "您可以通过 `classes` 和 `styles` 传入对象/函数来自定义 Select 的语义化 DOM 样式。",
      en: "You can customize the semantic dom style of Select by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Flex, Icon, Select } from "nui";

const options = [
  { value: "GuangZhou", label: "GuangZhou" },
  { value: "ShenZhen", label: "ShenZhen" },
];

<Flex vertical gap="medium">
  <Select
    options={options}
    style={{ width: 300 }}
    styles={{
      root: { borderRadius: 8 },
      prefix: { color: "#1890ff" },
      suffix: { color: "#1890ff" },
    }}
    prefix={<Icon svg={MEH_SVG} size={14} color="#1890ff" />}
    placeholder="Object"
  />
  <Select
    options={options}
    style={{ width: 300 }}
    styles={({ props }) =>
      props.variant === "filled"
        ? {
            root: { borderRadius: 8, borderWidth: 1, borderColor: "#722ed1" },
            prefix: { color: "#722ed1" },
            suffix: { color: "#722ed1" },
          }
        : {}
    }
    prefix={<Icon svg={MEH_SVG} size={14} color="#722ed1" />}
    placeholder="Function"
    variant="filled"
  />
</Flex>`,
    render: () => {
      const options: SelectOptionItem[] = [
        { value: "GuangZhou", label: "GuangZhou" },
        { value: "ShenZhen", label: "ShenZhen" },
      ];
      return (
        <Flex vertical gap="medium">
          <Select
            options={options}
            classes={{ root: "custom-select" }}
            style={{ width: 300 }}
            styles={{
              root: { borderRadius: 8 },
              prefix: { color: "#1890ff" },
              suffix: { color: "#1890ff" },
            }}
            prefix={<Icon svg={MEH_SVG} size={14} color="#1890ff" />}
            placeholder="Object"
          />
          <Select
            options={options}
            classes={{ root: "custom-select" }}
            style={{ width: 300 }}
            styles={({ props }) =>
              props.variant === "filled"
                ? {
                    root: {
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: "#722ed1",
                    },
                    prefix: { color: "#722ed1" },
                    suffix: { color: "#722ed1" },
                  }
                : {}
            }
            prefix={<Icon svg={MEH_SVG} size={14} color="#722ed1" />}
            placeholder="Function"
            variant="filled"
          />
        </Flex>
      );
    },
  },
];
