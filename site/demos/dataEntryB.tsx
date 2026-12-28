import { signal, Text, View } from "nsh";
import {
  Button,
  Cascader,
  Checkbox,
  ColorPicker,
  DatePicker,
  Flex,
  Form,
  Icon,
  Input,
  Mentions,
  message,
  Radio,
  Segmented,
  Select,
  SHOW_PARENT,
  Switch,
  Tag,
  TimePicker,
  Transfer,
  TreeSelect,
  Upload,
  useForm,
  useToken,
  getMentions,
  type CascaderOption,
  type CascaderValue,
  type ColorFormatType,
  type DateRangeValue,
  type MentionsOptionProps,
  type PickerMode,
  type TransferItem,
  type TransferKey,
  type TreeSelectDataNode,
  type TreeSelectValue,
  type UploadFile,
  type UploadRequestOption,
} from "nui";
import { t } from "../state";
import type { ComponentDocSpec } from "../types";

const REGION_OPTIONS: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [
          { value: "xihu", label: "West Lake" },
          { value: "binjiang", label: "Binjiang" },
        ],
      },
      {
        value: "ningbo",
        label: "Ningbo",
        children: [{ value: "haishu", label: "Haishu" }],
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
        children: [{ value: "xuanwu", label: "Xuanwu Lake" }],
      },
      {
        value: "suzhou",
        label: "Suzhou",
        children: [{ value: "sip", label: "Industrial Park" }],
      },
    ],
  },
];

const ORG_TREE_DATA: TreeSelectDataNode[] = [
  {
    title: "Engineering",
    value: "eng",
    children: [
      {
        title: "Frontend",
        value: "fe",
        children: [
          { title: "Design System", value: "ds" },
          { title: "Web Platform", value: "web" },
        ],
      },
      {
        title: "Core Runtime",
        value: "core",
        children: [
          { title: "Renderer", value: "renderer" },
          { title: "Compiler", value: "compiler" },
        ],
      },
    ],
  },
  {
    title: "Product & Design",
    value: "pd",
    children: [
      { title: "UX Research", value: "ux" },
      { title: "Visual Design", value: "visual" },
    ],
  },
];

const TRANSFER_DATA: TransferItem[] = Array.from({ length: 12 }, (_, i) => ({
  key: String(i + 1),
  title: `Module ${i + 1}`,
  description: `Feature component #${i + 1}`,
  disabled: i === 2,
}));

export const DATA_ENTRY_B_DOCS: ComponentDocSpec[] = [
  // =========================================================================
  // 1. Cascader
  // =========================================================================
  {
    name: "cascader",
    title: "Cascader",
    subtitle: "级联选择",
    category: "data-entry",
    badge: "Hierarchy, search & Cascader.Panel",
    description: {
      zh: "级联选择框，从一组相关联的数据集合中进行逐级选择。",
      en: "Cascade selection box for hierarchical datasets such as regions or categories.",
    },
    whenToUse: {
      zh: [
        "需要从一组相关联的数据集合进行选择，例如省市区、公司层级、事物分类等。",
        "从一个较大的数据集合中进行选择时，用多级分类进行分隔，方便选择。",
      ],
      en: [
        "When you need to select from a set of associated data sets (provinces, org trees, categories).",
        "When organizing large datasets into drill-down levels improves discoverability.",
      ],
    },
    demos: [
      {
        id: "cascader-basic",
        title: { zh: "基本使用", en: "Basic usage" },
        description: {
          zh: "逐级点击选择省市区，并实时回显当前路径。",
          en: "Select a hierarchical region path and display the selected keys.",
        },
        code: `const path = signal<CascaderValue>([]);

<Cascader
  options={options}
  value={path()}
  allowClear
  placeholder="Select region"
  style={{ width: 260 }}
  onChange={(v) => path.set(v)}
/>`,
        render: () => {
          const { token } = useToken();
          const path = signal<CascaderValue>(["zhejiang", "hangzhou", "xihu"]);
          return (
            <View style={{ gap: 8 }}>
              <Cascader
                options={REGION_OPTIONS}
                value={path()}
                allowClear
                placeholder={t("请选择省市区", "Select region")}
                style={{ width: 260 }}
                onChange={(v) => path.set(v)}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("当前路径", "Path")}: ${path().length ? path().join(" / ") : "-"}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "cascader-search-display",
        title: { zh: "搜索、选择即改变与自定义展示", en: "Search, changeOnSelect & displayRender" },
        description: {
          zh: "开启 showSearch 快速过滤路径，changeOnSelect 允许选中任意中间层级。",
          en: "Filter nested paths with showSearch, pick intermediate nodes with changeOnSelect, and format labels.",
        },
        code: `<Cascader
  options={options}
  showSearch
  changeOnSelect
  displayRender={(labels) => labels[labels.length - 1] ?? ""}
  placeholder="Search city or district"
  style={{ width: 260 }}
/>`,
        render: () => {
          const picked = signal<CascaderValue>([]);
          return (
            <Flex gap={12} wrap="wrap" align="center">
              <Cascader
                options={REGION_OPTIONS}
                showSearch
                changeOnSelect
                allowClear
                value={picked()}
                displayRender={(labels) => (
                  <Text style={{ fontSize: 14 }}>
                    {labels.length > 0 ? labels.join(" > ") : ""}
                  </Text>
                )}
                placeholder={t("搜索或选择任意层级", "Search any level")}
                style={{ width: 260 }}
                onChange={(v) => picked.set(v)}
              />
            </Flex>
          );
        },
      },
      {
        id: "cascader-multiple-panel",
        title: { zh: "多选与内嵌面板", en: "Multiple & inline panel" },
        description: {
          zh: "支持多选模式，也可直接将 Cascader.Panel 嵌入页面中使用。",
          en: "Enable multiple selection or embed Cascader.Panel directly in the page.",
        },
        code: `const multi = signal<CascaderValue>([["zhejiang", "hangzhou", "xihu"]]);

<Space direction="vertical">
  <Cascader multiple maxTagCount={2} options={options} value={multi()} onChange={(v) => multi.set(v)} />
  <Cascader.Panel options={options} defaultValue={["jiangsu", "nanjing", "xuanwu"]} />
</Space>`,
        render: () => {
          const multi = signal<CascaderValue>([["zhejiang", "hangzhou", "xihu"]]);
          const panelVal = signal<CascaderValue>(["jiangsu", "nanjing", "xuanwu"]);
          return (
            <View style={{ gap: 14 }}>
              <Cascader
                multiple
                allowClear
                maxTagCount={2}
                options={REGION_OPTIONS}
                value={multi()}
                placeholder={t("多选地区", "Select multiple regions")}
                style={{ width: 320 }}
                onChange={(v) => multi.set(v)}
              />
              <Cascader.Panel
                options={REGION_OPTIONS}
                value={panelVal()}
                onChange={(v) => panelVal.set(v)}
              />
            </View>
          );
        },
      },
      {
        id: "cascader-variants-status",
        title: { zh: "尺寸、形态变体与状态", en: "Sizes, Variants & Status" },
        description: {
          zh: "对齐 antdv-next 尺寸（24 / 32 / 40px）、四种变体与 error/warning 状态。",
          en: "Exact 24/32/40px heights, four surface variants, and error/warning states.",
        },
        code: `<Cascader size="small" options={options} placeholder="Small" />
<Cascader variant="filled" options={options} placeholder="Filled" />
<Cascader variant="borderless" options={options} placeholder="Borderless" />
<Cascader variant="underlined" options={options} placeholder="Underlined" />
<Cascader status="error" options={options} placeholder="Error" />`,
        render: () => (
          <Flex gap={10} wrap="wrap" align="center">
            <Cascader size="small" options={REGION_OPTIONS} placeholder="Small (24px)" />
            <Cascader size="large" options={REGION_OPTIONS} placeholder="Large (40px)" />
            <Cascader variant="filled" options={REGION_OPTIONS} placeholder="Filled" />
            <Cascader variant="borderless" options={REGION_OPTIONS} placeholder="Borderless" />
            <Cascader variant="underlined" options={REGION_OPTIONS} placeholder="Underlined" />
            <Cascader status="error" options={REGION_OPTIONS} placeholder="Error" />
            <Cascader status="warning" options={REGION_OPTIONS} placeholder="Warning" />
          </Flex>
        ),
      },
    ],
    api: [
      { name: "options", description: { zh: "可选项数据源", en: "Data options for cascade" }, type: "CascaderOption[]" },
      { name: "value", description: { zh: "指定选中项", en: "Selected value path(s)" }, type: "CascaderValue" },
      { name: "multiple", description: { zh: "支持多选节点", en: "Enable multiple selection" }, type: "boolean", defaultValue: "false" },
      { name: "changeOnSelect", description: { zh: "点选每级菜单选项值都会发生变化", en: "Update value on every level click" }, type: "boolean", defaultValue: "false" },
      { name: "showSearch", description: { zh: "在选择框中显示搜索框", en: "Enable search filter" }, type: "boolean | CascaderSearchConfig", defaultValue: "false" },
      { name: "displayRender", description: { zh: "选择后展示的渲染函数", en: "Custom display renderer" }, type: "(labels, selectedOptions) => JSX.Element" },
      { name: "size", description: { zh: "控件尺寸", en: "Control size" }, type: "'small' | 'middle' | 'large'", defaultValue: "'middle'" },
      { name: "variant", description: { zh: "形态变体", en: "Surface variant" }, type: "'outlined' | 'filled' | 'borderless' | 'underlined'", defaultValue: "'outlined'" },
      { name: "status", description: { zh: "校验状态", en: "Validation status" }, type: "'error' | 'warning' | ''", defaultValue: "''" },
      { name: "allowClear", description: { zh: "是否支持清除", en: "Show clear button" }, type: "boolean | { clearIcon?: JSX.Element }", defaultValue: "true" },
      { name: "expandTrigger", description: { zh: "次级菜单展开方式", en: "Trigger to expand submenus" }, type: '"click" | "hover"', defaultValue: '"click"' },
      { name: "onChange", description: { zh: "选择完成后的回调", en: "Callback when selection changes" }, type: "(value, selectedOptions) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "content", description: { zh: "已选内容展示区", en: "Selected label area" } },
      { name: "input", description: { zh: "搜索输入控件", en: "Search input element" } },
      { name: "item", description: { zh: "多选标签项", en: "Multiple mode tag" } },
      { name: "suffix", description: { zh: "后缀箭头", en: "Suffix icon" } },
      { name: "clear", description: { zh: "清除按钮", en: "Clear button" } },
    ],
    tokens: [
      { name: "controlWidth / controlHeight", description: { zh: "触发框最小宽度与高度（184 / 32）", en: "Min width & height (184 / 32)" }, type: "number", defaultValue: "184 / 32" },
      { name: "controlItemWidth / dropdownHeight", description: { zh: "单列最小宽度与高度（111 / 180）", en: "Column min width & height (111 / 180)" }, type: "number", defaultValue: "111 / 180" },
      { name: "colorPrimaryBg", description: { zh: "选中项高亮背景", en: "Selected option background" }, type: "string", defaultValue: "#e6f4ff" },
      { name: "borderRadiusLG", description: { zh: "弹层圆角", en: "Menu border radius" }, type: "number", defaultValue: "8" },
    ],
  },

  // =========================================================================
  // 2. TreeSelect
  // =========================================================================
  {
    name: "tree-select",
    title: "TreeSelect",
    subtitle: "树选择",
    category: "data-entry",
    badge: "Searchable tree & checkable nodes",
    description: {
      zh: "树型选择控件，用于层级结构数据的单选或多选。",
      en: "Tree selection control for hierarchical single or multi-selection.",
    },
    whenToUse: {
      zh: ["类似 Select 的选择控件，可选择的数据结构是一个树形结构时，可以使用 TreeSelect。"],
      en: ["When data is structured as a tree and users pick one or more nodes inside a dropdown."],
    },
    demos: [
      {
        id: "tree-select-basic",
        title: { zh: "基本使用与搜索", en: "Basic usage & search" },
        description: {
          zh: "默认展开全部节点，支持关键字搜索与清除。",
          en: "Expand all nodes by default with search filtering and clear button.",
        },
        code: `const dept = signal<TreeSelectValue>("ds");

<TreeSelect
  value={dept()}
  treeData={treeData}
  treeDefaultExpandAll
  showSearch
  allowClear
  placeholder="Select team"
  style={{ width: 260 }}
  onChange={(v) => dept.set(v)}
/>`,
        render: () => {
          const { token } = useToken();
          const dept = signal<TreeSelectValue>("ds");
          return (
            <View style={{ gap: 8 }}>
              <TreeSelect
                value={dept()}
                treeData={ORG_TREE_DATA}
                treeDefaultExpandAll
                showSearch
                allowClear
                placeholder={t("请选择所属团队", "Select team")}
                style={{ width: 260 }}
                onChange={(v) => dept.set(v)}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("当前节点", "Selected")}: ${String(dept() ?? "-")}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "tree-select-checkable",
        title: { zh: "可勾选模式", en: "Checkable mode" },
        description: {
          zh: "使用 treeCheckable 开启复选框，并通过 showCheckedStrategy={SHOW_PARENT} 合并回显父节点。",
          en: "Enable checkboxes with treeCheckable and show parent labels with SHOW_PARENT.",
        },
        code: `const checked = signal<TreeSelectValue>(["ds", "web"]);

<TreeSelect
  value={checked()}
  treeData={treeData}
  treeCheckable
  treeDefaultExpandAll
  showCheckedStrategy={SHOW_PARENT}
  placeholder="Pick departments"
  style={{ width: 320 }}
  onChange={(v) => checked.set(v)}
/>`,
        render: () => {
          const { token } = useToken();
          const checked = signal<TreeSelectValue>(["ds", "web"]);
          return (
            <View style={{ gap: 8 }}>
              <TreeSelect
                value={checked()}
                treeData={ORG_TREE_DATA}
                treeCheckable
                allowClear
                treeDefaultExpandAll
                showCheckedStrategy={SHOW_PARENT}
                placeholder={t("勾选多个节点", "Check nodes")}
                style={{ width: 320 }}
                onChange={(v) => checked.set(v)}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("已选", "Checked")}: ${Array.isArray(checked()) ? (checked() as unknown[]).join(", ") : String(checked() ?? "-")}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "tree-select-multiple-line",
        title: { zh: "连接线与标签上限", en: "Tree line & maxTagCount" },
        description: {
          zh: "展示树形连接线并限制最多显示的标签数量。",
          en: "Show connecting tree lines and collapse extra tags with maxTagCount.",
        },
        code: `<TreeSelect
  multiple
  treeLine
  maxTagCount={2}
  treeDefaultExpandAll
  treeData={treeData}
  defaultValue={["ds", "renderer", "ux"]}
  style={{ width: 320 }}
/>`,
        render: () => (
          <TreeSelect
            multiple
            treeLine
            allowClear
            maxTagCount={2}
            treeDefaultExpandAll
            treeData={ORG_TREE_DATA}
            defaultValue={["ds", "renderer", "ux"]}
            placeholder={t("多选并展示连接线", "Multiple with tree lines")}
            style={{ width: 320 }}
          />
        ),
      },
    ],
    api: [
      { name: "treeData", description: { zh: "treeNodes 数据", en: "Data of the treeNodes" }, type: "TreeSelectDataNode[]" },
      { name: "value", description: { zh: "当前选中的值", en: "Current selected value(s)" }, type: "TreeSelectValue" },
      { name: "multiple", description: { zh: "支持多选", en: "Support multiple selection" }, type: "boolean", defaultValue: "false" },
      { name: "treeCheckable", description: { zh: "显示 Checkbox", en: "Whether to show checkbox on nodes" }, type: "boolean", defaultValue: "false" },
      { name: "showCheckedStrategy", description: { zh: "回填策略", en: "Return value strategy" }, type: '"SHOW_ALL" | "SHOW_PARENT" | "SHOW_CHILD"', defaultValue: '"SHOW_CHILD"' },
      { name: "showSearch", description: { zh: "是否支持搜索框", en: "Enable search input" }, type: "boolean", defaultValue: "false" },
      { name: "treeDefaultExpandAll", description: { zh: "默认展开所有树节点", en: "Expand all nodes by default" }, type: "boolean", defaultValue: "false" },
      { name: "treeLine", description: { zh: "是否展示线条样式", en: "Show connecting lines" }, type: "boolean | { showLeafIcon?: boolean }", defaultValue: "false" },
      { name: "size", description: { zh: "控件尺寸", en: "Control size" }, type: "'small' | 'middle' | 'large'", defaultValue: "'middle'" },
      { name: "variant", description: { zh: "形态变体", en: "Surface variant" }, type: "'outlined' | 'filled' | 'borderless' | 'underlined'", defaultValue: "'outlined'" },
      { name: "status", description: { zh: "校验状态", en: "Validation status" }, type: "'error' | 'warning' | ''", defaultValue: "''" },
      { name: "onChange", description: { zh: "选中树节点时调用", en: "Callback when value changes" }, type: "(value, labelList, extra?) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "content", description: { zh: "选中内容区", en: "Selected content area" } },
      { name: "input", description: { zh: "搜索输入控件", en: "Search input" } },
      { name: "item", description: { zh: "多选标签", en: "Selected tag item" } },
      { name: "suffix", description: { zh: "后缀箭头", en: "Suffix icon" } },
    ],
    tokens: [
      { name: "controlHeight", description: { zh: "选择框高度（24 / 32 / 40）", en: "Control height (24 / 32 / 40)" }, type: "number", defaultValue: "32" },
      { name: "titleHeight / switcherSize / indentSize", description: { zh: "树节点行高/展开器/缩进", en: "Tree row/switcher/indent size" }, type: "number", defaultValue: "24" },
      { name: "colorPrimaryBg", description: { zh: "选中节点背景色", en: "Selected node background" }, type: "string", defaultValue: "#e6f4ff" },
      { name: "borderRadiusLG", description: { zh: "弹层圆角", en: "Popup border radius" }, type: "number", defaultValue: "8" },
    ],
  },

  // =========================================================================
  // 3. DatePicker
  // =========================================================================
  {
    name: "date-picker",
    title: "DatePicker",
    subtitle: "日期选择框",
    category: "data-entry",
    badge: "Date, Range, Week/Month/Quarter/Year",
    description: {
      zh: "输入或选择日期的控件，支持单选、范围、时间及多种粒度面板。",
      en: "Control to pick a date, date-time, or date range with multiple granularity modes.",
    },
    whenToUse: {
      zh: ["当用户需要输入一个日期，可以点击标准输入框，弹出日期面板进行选择。"],
      en: ["When the user needs to pick a single date or a date range from a calendar popup."],
    },
    demos: [
      {
        id: "date-picker-basic",
        title: { zh: "基本与快捷预设", en: "Basic & presets" },
        description: {
          zh: "配置 presets 提供今天、上周、下月等快捷选项，并回显格式化字符串。",
          en: "Provide quick preset shortcuts and display the formatted date string.",
        },
        code: `const dateStr = signal("");

<DatePicker
  allowClear
  presets={[
    { label: "Today", value: () => new Date() },
    { label: "Next Week", value: () => new Date(Date.now() + 7 * 86400000) },
  ]}
  onChange={(_, str) => dateStr.set(str)}
/>`,
        render: () => {
          const { token } = useToken();
          const dateVal = signal<Date | null>(new Date());
          const dateStr = signal("");
          return (
            <View style={{ gap: 8 }}>
              <DatePicker
                value={dateVal()}
                allowClear
                placeholder={t("选择日期", "Select date")}
                presets={[
                  { label: t("今天", "Today"), value: () => new Date() },
                  { label: t("7 天后", "In 7 days"), value: () => new Date(Date.now() + 7 * 86400000) },
                  { label: t("30 天后", "In 30 days"), value: () => new Date(Date.now() + 30 * 86400000) },
                ]}
                onChange={(d, s) => {
                  dateVal.set(d);
                  dateStr.set(s);
                }}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("已选日期", "Date")}: ${dateStr() || (dateVal() ? dateVal()!.toISOString().slice(0, 10) : "-")}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "date-picker-range",
        title: { zh: "范围选择与日期时间", en: "RangePicker & showTime" },
        description: {
          zh: "使用 DatePicker.RangePicker 选择起止日期，开启 showTime 选择精确时间。",
          en: "Select a start/end range with RangePicker and enable time selection via showTime.",
        },
        code: `const range = signal<DateRangeValue>(null);

<Space direction="vertical">
  <DatePicker.RangePicker value={range()} onChange={(dates) => range.set(dates)} />
  <DatePicker showTime placeholder="Pick date & time" />
</Space>`,
        render: () => {
          const { token } = useToken();
          const range = signal<DateRangeValue>(null);
          const rangeText = signal("");
          return (
            <View style={{ gap: 12 }}>
              <DatePicker.RangePicker
                value={range()}
                allowClear
                placeholder={[t("开始日期", "Start date"), t("结束日期", "End date")]}
                onChange={(dates, strs) => {
                  range.set(dates);
                  rangeText.set(dates ? `${strs[0]} ~ ${strs[1]}` : "");
                }}
              />
              <Flex gap={12} align="center" wrap="wrap">
                <DatePicker
                  showTime
                  allowClear
                  placeholder={t("选择日期和时间", "Select date & time")}
                  style={{ width: 220 }}
                />
                <If when={rangeText().length > 0}>
                  <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                    {rangeText()}
                  </Text>
                </If>
              </Flex>
            </View>
          );
        },
      },
      {
        id: "date-picker-modes",
        title: { zh: "切换选择器粒度", en: "Picker modes" },
        description: {
          zh: "通过 picker 属性切换日、周、月、季度、年五种选择粒度。",
          en: "Switch dynamically between date, week, month, quarter, and year pickers.",
        },
        code: `const mode = signal<PickerMode>("month");

<Space direction="vertical">
  <Segmented value={mode()} options={["date", "week", "month", "quarter", "year"]} onChange={(v) => mode.set(v as PickerMode)} />
  <DatePicker picker={mode()} />
</Space>`,
        render: () => {
          const mode = signal<PickerMode>("month");
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                value={mode()}
                options={["date", "week", "month", "quarter", "year"]}
                onChange={(v) => mode.set(v as PickerMode)}
              />
              <DatePicker picker={mode()} allowClear style={{ width: 200 }} />
            </View>
          );
        },
      },
      {
        id: "date-picker-variants-sizes",
        title: { zh: "尺寸、形态变体与状态", en: "Sizes, Variants & Status" },
        description: {
          zh: "对齐 antdv-next 24/32/40px 高度、四种变体（含 focused 白底 filled）及 error/warning 状态。",
          en: "Exact 24/32/40px heights, four variants, and error/warning validation states.",
        },
        code: `<DatePicker size="small" />
<DatePicker variant="filled" />
<DatePicker variant="borderless" />
<DatePicker variant="underlined" />
<DatePicker status="error" />`,
        render: () => (
          <Flex gap={10} wrap="wrap" align="center">
            <DatePicker size="small" placeholder="Small" />
            <DatePicker size="large" placeholder="Large" />
            <DatePicker variant="filled" placeholder="Filled" />
            <DatePicker variant="borderless" placeholder="Borderless" />
            <DatePicker variant="underlined" placeholder="Underlined" />
            <DatePicker status="error" placeholder="Error" />
            <DatePicker status="warning" placeholder="Warning" />
          </Flex>
        ),
      },
    ],
    api: [
      { name: "picker", description: { zh: "设置选择器类型", en: "Picker granularity" }, type: '"date" | "week" | "month" | "quarter" | "year"', defaultValue: '"date"' },
      { name: "value", description: { zh: "当前日期", en: "Selected date" }, type: "Date | string | number | null" },
      { name: "format", description: { zh: "展示格式", en: "Display date format" }, type: "string", defaultValue: '"YYYY-MM-DD"' },
      { name: "showTime", description: { zh: "增加时间选择功能", en: "Enable time selection" }, type: "boolean | ShowTimeOptions", defaultValue: "false" },
      { name: "presets", description: { zh: "预设时间范围快捷选择", en: "Quick preset shortcuts" }, type: "DatePresetItem[]" },
      { name: "disabledDate", description: { zh: "不可选择的日期", en: "Disable specific dates" }, type: "(date: Date) => boolean" },
      { name: "size", description: { zh: "控件尺寸", en: "Control size" }, type: "'small' | 'middle' | 'large'", defaultValue: "'middle'" },
      { name: "variant", description: { zh: "形态变体", en: "Surface variant" }, type: "'outlined' | 'filled' | 'borderless' | 'underlined'", defaultValue: "'outlined'" },
      { name: "status", description: { zh: "校验状态", en: "Validation status" }, type: "'error' | 'warning' | ''", defaultValue: "''" },
      { name: "allowClear", description: { zh: "是否显示清除按钮", en: "Show clear button" }, type: "boolean | { clearIcon?: JSX.Element }", defaultValue: "true" },
      { name: "needConfirm", description: { zh: "是否需要点击确定按钮才触发改变", en: "Require OK button confirmation" }, type: "boolean" },
      { name: "onChange", description: { zh: "日期变化时的回调", en: "Callback when date changes" }, type: "(date: Date | null, dateString: string) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "prefix", description: { zh: "前缀图标", en: "Prefix slot" } },
      { name: "input", description: { zh: "日期文本展示区", en: "Input display text" } },
      { name: "suffix", description: { zh: "日历图标后缀", en: "Calendar suffix icon" } },
      { name: "popup", description: { zh: "弹出日历面板", en: "Calendar popup panel" } },
    ],
    tokens: [
      { name: "controlHeight", description: { zh: "输入框高度（24 / 32 / 40）", en: "Control heights (24 / 32 / 40)" }, type: "number", defaultValue: "32" },
      { name: "panelWidth / cellHeight", description: { zh: "日历面板宽度与行高（288 / 36）", en: "Calendar width & row height (288 / 36)" }, type: "number", defaultValue: "288 / 36" },
      { name: "colorPrimary", description: { zh: "选中日期高亮色", en: "Selected date color" }, type: "string", defaultValue: "#1677ff" },
      { name: "colorPrimaryBg", description: { zh: "区间日期填充色", en: "In-range highlight background" }, type: "string", defaultValue: "#e6f4ff" },
    ],
  },

  // =========================================================================
  // 4. TimePicker
  // =========================================================================
  {
    name: "time-picker",
    title: "TimePicker",
    subtitle: "时间选择框",
    category: "data-entry",
    badge: "12h/24h, steps & TimeRangePicker",
    description: {
      zh: "当用户需要输入一个时间，可以点击标准输入框，弹出时间面板进行选择。",
      en: "Select a single time or a time interval from a multi-column popup panel.",
    },
    whenToUse: {
      zh: ["需要精确选择时、分、秒或时间区间时使用。"],
      en: ["When users need to pick a time of day or a time range."],
    },
    demos: [
      {
        id: "time-picker-basic",
        title: { zh: "基本使用", en: "Basic usage" },
        description: {
          zh: "选择时分秒并实时展示格式化字符串。",
          en: "Pick hours, minutes, and seconds and echo the formatted string.",
        },
        code: `const timeStr = signal("");

<TimePicker
  allowClear
  placeholder="Select time"
  onChange={(_, str) => timeStr.set(str)}
/>`,
        render: () => {
          const { token } = useToken();
          const timeStr = signal("");
          return (
            <Flex gap={12} align="center" wrap="wrap">
              <TimePicker
                allowClear
                placeholder={t("选择时间", "Select time")}
                onChange={(_, s) => timeStr.set(s)}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("已选时间", "Time")}: ${timeStr() || "-"}`}
              </Text>
            </Flex>
          );
        },
      },
      {
        id: "time-picker-format-step",
        title: { zh: "步长与 12 小时制", en: "Steps & 12-hour clock" },
        description: {
          zh: "设置 minuteStep / secondStep 控制可选步长，使用 use12Hours 切换 AM/PM。",
          en: "Customize column increments and enable AM/PM with use12Hours.",
        },
        code: `<Space wrap>
  <TimePicker format="HH:mm" minuteStep={15} placeholder="15 min step" />
  <TimePicker use12Hours format="hh:mm:ss A" placeholder="12-hour" />
</Space>`,
        render: () => (
          <Flex gap={12} wrap="wrap">
            <TimePicker
              format="HH:mm"
              minuteStep={15}
              placeholder={t("15 分钟步长", "15 min step")}
              style={{ width: 150 }}
            />
            <TimePicker
              use12Hours
              format="hh:mm:ss A"
              placeholder={t("12 小时制", "12-hour format")}
              style={{ width: 170 }}
            />
          </Flex>
        ),
      },
      {
        id: "time-picker-range",
        title: { zh: "时间范围与禁用时段", en: "RangePicker & disabledTime" },
        description: {
          zh: "使用 TimePicker.RangePicker 选择时间段，通过 disabledTime 限制可选小时。",
          en: "Pick a time interval and block off early hours using disabledTime.",
        },
        code: `<Space direction="vertical">
  <TimePicker.RangePicker placeholder={["Start", "End"]} />
  <TimePicker disabledTime={() => ({ disabledHours: () => [0, 1, 2, 3, 4, 5, 6, 7] })} />
</Space>`,
        render: () => {
          const rangeText = signal("");
          const { token } = useToken();
          return (
            <View style={{ gap: 12 }}>
              <TimePicker.RangePicker
                allowClear
                placeholder={[t("开始时间", "Start time"), t("结束时间", "End time")]}
                onChange={(_, strs) => rangeText.set(strs[0] && strs[1] ? `${strs[0]} ~ ${strs[1]}` : "")}
              />
              <Flex gap={12} align="center" wrap="wrap">
                <TimePicker
                  placeholder={t("08:00 后可选", "After 08:00")}
                  disabledTime={() => ({ disabledHours: () => [0, 1, 2, 3, 4, 5, 6, 7] })}
                  style={{ width: 160 }}
                />
                <If when={rangeText().length > 0}>
                  <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                    {rangeText()}
                  </Text>
                </If>
              </Flex>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "value", description: { zh: "当前时间", en: "Current selected time" }, type: "Date | string | number | null" },
      { name: "format", description: { zh: "展示的时间格式", en: "Display time format" }, type: "string", defaultValue: '"HH:mm:ss"' },
      { name: "use12Hours", description: { zh: "使用 12 小时制", en: "Display as 12 hours format" }, type: "boolean", defaultValue: "false" },
      { name: "hourStep", description: { zh: "小时选项间隔", en: "Interval between hours" }, type: "number", defaultValue: "1" },
      { name: "minuteStep", description: { zh: "分钟选项间隔", en: "Interval between minutes" }, type: "number", defaultValue: "1" },
      { name: "secondStep", description: { zh: "秒选项间隔", en: "Interval between seconds" }, type: "number", defaultValue: "1" },
      { name: "disabledTime", description: { zh: "不可选择的时间", en: "Specifying disabled hours/minutes/seconds" }, type: "() => DisabledTimeConfig" },
      { name: "needConfirm", description: { zh: "是否需要点击确定按钮确认", en: "Require OK button confirmation" }, type: "boolean", defaultValue: "true" },
      { name: "size", description: { zh: "控件尺寸", en: "Control size" }, type: "'small' | 'middle' | 'large'", defaultValue: "'middle'" },
      { name: "variant", description: { zh: "形态变体", en: "Surface variant" }, type: "'outlined' | 'filled' | 'borderless' | 'underlined'", defaultValue: "'outlined'" },
      { name: "status", description: { zh: "校验状态", en: "Validation status" }, type: "'error' | 'warning' | ''", defaultValue: "''" },
      { name: "onChange", description: { zh: "时间发生变化的回调", en: "Callback when time changes" }, type: "(time: Date | null, timeString: string) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "prefix", description: { zh: "前缀区域", en: "Prefix slot" } },
      { name: "input", description: { zh: "时间文本区", en: "Time display value" } },
      { name: "suffix", description: { zh: "时钟图标后缀", en: "Clock suffix icon" } },
    ],
    tokens: [
      { name: "controlHeight", description: { zh: "输入框高度（24 / 32 / 40）", en: "Control height (24 / 32 / 40)" }, type: "number", defaultValue: "32" },
      { name: "timeColumnWidth / Height", description: { zh: "时间列宽度与高度（56 / 224）", en: "Time column width & height (56 / 224)" }, type: "number", defaultValue: "56 / 224" },
      { name: "colorPrimaryBg", description: { zh: "选中时间单元格背景", en: "Active time cell background" }, type: "string", defaultValue: "#e6f4ff" },
      { name: "borderRadiusLG", description: { zh: "弹层圆角", en: "Popup border radius" }, type: "number", defaultValue: "8" },
    ],
  },

  // =========================================================================
  // 5. ColorPicker
  // =========================================================================
  {
    name: "color-picker",
    title: "ColorPicker",
    subtitle: "颜色选择器",
    category: "data-entry",
    badge: "HEX/RGB/HSB, presets & gradient",
    description: {
      zh: "用于选择颜色的控件，支持透明度、预设色板和渐变色。",
      en: "Used for color selection with alpha channel, presets, and gradient support.",
    },
    whenToUse: {
      zh: ["当用户需要自定义主题色、图表色或样式颜色时使用。"],
      en: ["When users need to customize theme tokens, chart palettes, or element colors."],
    },
    demos: [
      {
        id: "color-picker-basic",
        title: { zh: "基本使用", en: "Basic usage" },
        description: {
          zh: "展示当前颜色文本，并实时应用到右侧预览徽标。",
          en: "Show selected color text and preview it live on an adjacent badge.",
        },
        code: `const color = signal("#1677ff");

<Space align="center">
  <ColorPicker value={color()} showText onChange={(_, css) => color.set(css)} />
  <View style={{ width: 64, height: 28, borderRadius: 6, backgroundColor: color() }} />
</Space>`,
        render: () => {
          const color = signal("#1677ff");
          return (
            <Flex gap={14} align="center" wrap="wrap">
              <ColorPicker
                value={color()}
                showText
                onChange={(_, css) => color.set(css)}
              />
              <View
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 6,
                  backgroundColor: color(),
                }}
              >
                <Text style={{ fontSize: 12, color: "#ffffff", fontWeight: "600" }}>
                  {color()}
                </Text>
              </View>
            </Flex>
          );
        },
      },
      {
        id: "color-picker-presets-format",
        title: { zh: "预设色板与格式切换", en: "Presets & format switching" },
        description: {
          zh: "传入 presets 分组推荐色，并在 hex、rgb、hsb 三种格式间切换。",
          en: "Provide grouped color presets and switch between hex, rgb, and hsb output.",
        },
        code: `const format = signal<ColorFormatType>("hex");

<Space direction="vertical">
  <Segmented value={format()} options={["hex", "rgb", "hsb"]} onChange={(v) => format.set(v as ColorFormatType)} />
  <ColorPicker format={format()} showText presets={[{ label: "Recommended", colors: ["#1677ff", "#52c41a", "#722ed1"] }]} />
</Space>`,
        render: () => {
          const format = signal<ColorFormatType>("hex");
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                value={format()}
                options={["hex", "rgb", "hsb"]}
                onChange={(v) => format.set(v as ColorFormatType)}
              />
              <ColorPicker
                defaultValue="#722ed1"
                format={format()}
                showText
                presets={[
                  {
                    label: t("推荐色", "Recommended"),
                    defaultOpen: true,
                    colors: ["#1677ff", "#00b96b", "#722ed1", "#fa541c", "#eb2f96", "#faad14"],
                  },
                ]}
                onFormatChange={(f) => format.set(f)}
              />
            </View>
          );
        },
      },
      {
        id: "color-picker-gradient-sizes",
        title: { zh: "渐变模式与尺寸", en: "Gradient mode & sizes" },
        description: {
          zh: "开启 mode={[\"single\", \"gradient\"]} 支持单色与渐变切换，支持清除和三种尺寸。",
          en: "Toggle between solid and gradient colors, clear selection, and compare sizes.",
        },
        code: `<Space align="center">
  <ColorPicker size="small" defaultValue="#1677ff" />
  <ColorPicker mode={["single", "gradient"]} allowClear showText />
  <ColorPicker size="large" disabled defaultValue="#52c41a" />
</Space>`,
        render: () => (
          <Flex gap={12} align="center" wrap="wrap">
            <ColorPicker size="small" defaultValue="#1677ff" />
            <ColorPicker mode={["single", "gradient"]} allowClear showText defaultValue="#00b96b" />
            <ColorPicker size="large" disabled defaultValue="#52c41a" />
          </Flex>
        ),
      },
    ],
    api: [
      { name: "value", description: { zh: "颜色的值", en: "Color value" }, type: "string | AggregationColor | GradientColorStop[] | null" },
      { name: "format", description: { zh: "颜色格式", en: "Color format" }, type: '"hex" | "rgb" | "hsb"', defaultValue: '"hex"' },
      { name: "mode", description: { zh: "单色或渐变模式", en: "Single or gradient mode" }, type: 'ColorModeType | ColorModeType[]', defaultValue: '"single"' },
      { name: "showText", description: { zh: "显示颜色文本", en: "Show color string next to swatch" }, type: "boolean | ((info) => JSX.Element)", defaultValue: "false" },
      { name: "presets", description: { zh: "预设的颜色", en: "Color preset groups" }, type: "ColorPresetItem[]" },
      { name: "allowClear", description: { zh: "允许清除选择的颜色", en: "Allow clearing color" }, type: "boolean", defaultValue: "false" },
      { name: "disabledAlpha", description: { zh: "禁用透明度调节", en: "Disable alpha slider" }, type: "boolean", defaultValue: "false" },
      { name: "size", description: { zh: "触发器尺寸", en: "Trigger size" }, type: '"small" | "middle" | "large"', defaultValue: '"middle"' },
      { name: "onChange", description: { zh: "颜色变化的回调", en: "Callback when color changes" }, type: "(value: AggregationColor, css: string) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "触发器根容器", en: "Root trigger container" } },
      { name: "body", description: { zh: "弹层面板主体", en: "Popup panel body" } },
      { name: "content", description: { zh: "色板与控制区", en: "Color canvas & sliders" } },
      { name: "description", description: { zh: "颜色文本说明", en: "Color text label" } },
    ],
    tokens: [
      { name: "controlHeight", description: { zh: "触发器高度", en: "Trigger height" }, type: "number", defaultValue: "32" },
      { name: "colorBorder", description: { zh: "触发器边框色", en: "Trigger border color" }, type: "string", defaultValue: "#d9d9d9" },
      { name: "borderRadius", description: { zh: "色块圆角", en: "Swatch border radius" }, type: "number", defaultValue: "6" },
    ],
  },

  // =========================================================================
  // 6. Mentions
  // =========================================================================
  {
    name: "mentions",
    title: "Mentions",
    subtitle: "提及",
    category: "data-entry",
    badge: "@ mention & custom prefixes",
    description: {
      zh: "用于在输入中提及某人或某事，常用于发布、聊天或评论功能。",
      en: "Mention component used in comments, posts, or chat inputs.",
    },
    whenToUse: {
      zh: ["用于在输入中提及某人或某事，常用于发布、聊天或评论功能。"],
      en: ["When tagging users or topics inline while composing text."],
    },
    demos: [
      {
        id: "mentions-basic",
        title: { zh: "基本使用", en: "Basic usage" },
        description: {
          zh: "输入 @ 触发候选列表，下方实时解析已提及的用户。",
          en: "Type @ to open suggestions; parsed mentions are extracted live with getMentions().",
        },
        code: `const text = signal("Hi @alice ");

<Mentions
  value={text()}
  placeholder="Type @ to mention someone"
  options={[
    { value: "alice", label: "Alice" },
    { value: "bob", label: "Bob" },
    { value: "carol", label: "Carol" },
  ]}
  onChange={(v) => text.set(v)}
/>`,
        render: () => {
          const { token } = useToken();
          const text = signal("Hi @alice ");
          const users: MentionsOptionProps[] = [
            { value: "alice", label: "Alice (Design)" },
            { value: "bob", label: "Bob (Frontend)" },
            { value: "carol", label: "Carol (Runtime)" },
            { value: "david", label: "David (QA)" },
          ];
          const found = () => getMentions(text());
          return (
            <View style={{ gap: 8, width: "100%" }}>
              <Mentions
                value={text()}
                rows={2}
                allowClear
                placeholder={t("输入 @ 提及成员", "Type @ to mention a teammate")}
                options={users}
                onChange={(v) => text.set(v)}
              />
              <Flex gap={6} align="center" wrap="wrap">
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {t("已提及", "Mentioned")}:
                </Text>
                <If
                  when={found().length > 0}
                  else={<Text style={{ fontSize: 12, color: token().colorTextQuaternary }}>-</Text>}
                >
                  <Each of={found()} key="index">
                    {(item) => <Tag color="blue">{`${item().prefix}${item().value}`}</Tag>}
                  </Each>
                </If>
              </Flex>
            </View>
          );
        },
      },
      {
        id: "mentions-prefix",
        title: { zh: "自定义触发前缀", en: "Custom prefixes" },
        description: {
          zh: "同时支持 @ 提及成员和 # 引用话题。",
          en: "Trigger different suggestion sets for @ users and # topics.",
        },
        code: `const prefix = signal("@");
const data: Record<string, MentionsOptionProps[]> = {
  "@": [{ value: "alice", label: "alice" }, { value: "bob", label: "bob" }],
  "#": [{ value: "release", label: "release" }, { value: "design", label: "design" }],
};

<Mentions prefix={["@", "#"]} options={data[prefix()]} onSearch={(_, p) => prefix.set(p)} />`,
        render: () => {
          const activePrefix = signal("@");
          const data: Record<string, MentionsOptionProps[]> = {
            "@": [
              { value: "alice", label: "alice" },
              { value: "bob", label: "bob" },
              { value: "carol", label: "carol" },
            ],
            "#": [
              { value: "release", label: "release" },
              { value: "design-token", label: "design-token" },
              { value: "nsh-0.9", label: "nsh-0.9" },
            ],
          };
          return (
            <Mentions
              prefix={["@", "#"]}
              rows={2}
              placeholder={t("输入 @ 提及人员，或 # 提及话题", "Use @ for people, # for tags")}
              options={data[activePrefix()] ?? []}
              onSearch={(_, p) => activePrefix.set(p)}
            />
          );
        },
      },
      {
        id: "mentions-variants",
        title: { zh: "自适应与校验态", en: "AutoSize & error status" },
        description: {
          zh: "配置 autoSize、向上弹出以及 error 校验状态。",
          en: "Auto-growing textarea, top popup placement, and error state.",
        },
        code: `<Mentions
  autoSize={{ minRows: 1, maxRows: 4 }}
  placement="top"
  status="error"
  placeholder="Opens upward"
  options={[{ value: "urgent", label: "urgent" }]}
/>`,
        render: () => (
          <Mentions
            autoSize={{ minRows: 1, maxRows: 4 }}
            placement="top"
            status="error"
            allowClear
            placeholder={t("向上弹出候选列表 (error)", "Opens upward (error)")}
            options={[
              { value: "urgent", label: "urgent" },
              { value: "review", label: "review" },
            ]}
          />
        ),
      },
    ],
    api: [
      { name: "value", description: { zh: "输入框内容", en: "Text value" }, type: "string" },
      { name: "options", description: { zh: "候选项配置", en: "Option items" }, type: "MentionsOptionProps[]" },
      { name: "prefix", description: { zh: "触发关键字", en: "Trigger prefix char(s)" }, type: "string | string[]", defaultValue: '"@"' },
      { name: "split", description: { zh: "选中项前后分隔符", en: "Delimiter after selection" }, type: "string", defaultValue: '" "' },
      { name: "autoSize", description: { zh: "自适应内容高度", en: "Auto adjust height" }, type: "boolean | { minRows?: number; maxRows?: number }" },
      { name: "placement", description: { zh: "弹出层展示位置", en: "Popup placement" }, type: '"top" | "bottom"', defaultValue: '"bottom"' },
      { name: "size", description: { zh: "控件尺寸", en: "Control size" }, type: "'small' | 'middle' | 'large'", defaultValue: "'middle'" },
      { name: "variant", description: { zh: "形态变体", en: "Surface variant" }, type: "'outlined' | 'filled' | 'borderless' | 'underlined'", defaultValue: "'outlined'" },
      { name: "status", description: { zh: "校验状态", en: "Validation status" }, type: "'error' | 'warning' | ''", defaultValue: "''" },
      { name: "loading", description: { zh: "异步加载态", en: "Async loading indicator" }, type: "boolean", defaultValue: "false" },
      { name: "allowClear", description: { zh: "支持清除", en: "Show clear button" }, type: "boolean | { clearIcon?: JSX.Element }", defaultValue: "false" },
      { name: "onSearch", description: { zh: "搜索时触发", en: "Triggered on trigger search" }, type: "(text: string, prefix: string) => void" },
      { name: "onSelect", description: { zh: "选择选项时触发", en: "Callback when item selected" }, type: "(option, prefix: string) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "textarea", description: { zh: "多行输入控件", en: "Textarea input" } },
      { name: "popup", description: { zh: "候选列表弹层", en: "Suggestion popup" } },
      { name: "suffix", description: { zh: "清除按钮区域", en: "Clear suffix area" } },
    ],
    tokens: [
      { name: "dropdownHeight", description: { zh: "候选项列表最大高度", en: "Dropdown max height" }, type: "number", defaultValue: "250" },
      { name: "controlItemWidth", description: { zh: "候选项最小宽度", en: "Menu item min width" }, type: "number", defaultValue: "100" },
      { name: "colorBgContainer", description: { zh: "输入框背景色", en: "Input background" }, type: "string", defaultValue: "#ffffff" },
      { name: "colorBorder", description: { zh: "边框色", en: "Border color" }, type: "string", defaultValue: "#d9d9d9" },
      { name: "borderRadiusLG", description: { zh: "弹层圆角", en: "Popup border radius" }, type: "number", defaultValue: "8" },
    ],
  },

  // =========================================================================
  // 7. Transfer
  // =========================================================================
  {
    name: "transfer",
    title: "Transfer",
    subtitle: "穿梭框",
    category: "data-entry",
    badge: "Dual list, search, pagination & oneWay",
    description: {
      zh: "双栏穿梭选择框，直观地在两个集合之间移动元素。",
      en: "Double column transfer choice box for moving items between two lists.",
    },
    whenToUse: {
      zh: [
        "需要在多个可选项中进行多选时。",
        "比起 Select 和 TreeSelect，穿梭框占据更大的空间，可以展示可选项的更多信息。",
      ],
      en: [
        "When moving multiple items between source and target sets with full item visibility.",
      ],
    },
    demos: [
      {
        id: "transfer-basic",
        title: { zh: "基本穿梭框", en: "Basic Transfer" },
        description: {
          zh: "勾选条目后点击中间箭头按钮在左右两栏之间穿梭，第三项为禁用态。",
          en: "Select items and move them between source and target columns.",
        },
        code: `const targetKeys = signal<TransferKey[]>(["1", "4"]);

<Transfer
  dataSource={dataSource}
  titles={["Source", "Target"]}
  targetKeys={targetKeys()}
  render={(item) => item.title ?? ""}
  onChange={(keys) => targetKeys.set(keys)}
/>`,
        render: () => {
          const { token } = useToken();
          const targetKeys = signal<TransferKey[]>(["1", "4"]);
          return (
            <View style={{ gap: 10 }}>
              <Transfer
                dataSource={TRANSFER_DATA}
                titles={[t("待选模块", "Source"), t("已选模块", "Target")]}
                targetKeys={targetKeys()}
                render={(item) => item.title ?? String(item.key)}
                onChange={(keys) => targetKeys.set(keys)}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("目标栏 Keys", "Target keys")}: [${targetKeys().join(", ")}]`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "transfer-search-pagination",
        title: { zh: "带搜索与分页", en: "Search & pagination" },
        description: {
          zh: "开启 showSearch 过滤列表，通过 pagination 每页展示 5 项。",
          en: "Filter items per column with showSearch and paginate 5 items per page.",
        },
        code: `<Transfer
  dataSource={dataSource}
  showSearch
  pagination={{ pageSize: 5 }}
  targetKeys={targetKeys()}
  render={(item) => item.title + " - " + item.description}
  onChange={(keys) => targetKeys.set(keys)}
/>`,
        render: () => {
          const targetKeys = signal<TransferKey[]>(["2", "5", "6"]);
          return (
            <Transfer
              dataSource={TRANSFER_DATA}
              titles={[t("全部", "All"), t("启用", "Active")]}
              showSearch
              pagination={{ pageSize: 5 }}
              filterOption={(q, item) =>
                String(item.title ?? "").toLowerCase().includes(q.toLowerCase()) ||
                String(item.description ?? "").toLowerCase().includes(q.toLowerCase())
              }
              targetKeys={targetKeys()}
              render={(item) => `${item.title} · ${item.description}`}
              onChange={(keys) => targetKeys.set(keys)}
            />
          );
        },
      },
      {
        id: "transfer-oneway",
        title: { zh: "单向样式与底部操作", en: "One-way mode & footer" },
        description: {
          zh: "oneWay 将目标栏改为单向移除按钮，配合 footer 提供一键重置。",
          en: "Use oneWay for add-and-delete transfer UX plus a custom footer action.",
        },
        code: `<Transfer
  oneWay
  dataSource={dataSource.slice(0, 6)}
  targetKeys={targetKeys()}
  render={(item) => item.title ?? ""}
  footer={({ direction }) => direction === "right" ? <Button size="small">Clear</Button> : <View />}
  onChange={(keys) => targetKeys.set(keys)}
/>`,
        render: () => {
          const targetKeys = signal<TransferKey[]>(["1", "2"]);
          return (
            <Transfer
              oneWay
              dataSource={TRANSFER_DATA.slice(0, 6)}
              titles={[t("备选", "Available"), t("已添加", "Added")]}
              targetKeys={targetKeys()}
              render={(item) => item.title ?? String(item.key)}
              footer={({ direction }) =>
                direction === "right" ? (
                  <Button size="small" type="text" onPress={() => targetKeys.set([])}>
                    {t("清空右侧", "Clear all")}
                  </Button>
                ) : (
                  <Button
                    size="small"
                    type="text"
                    onPress={() => targetKeys.set(["1", "2"])}
                  >
                    {t("恢复默认", "Reset")}
                  </Button>
                )
              }
              onChange={(keys) => targetKeys.set(keys)}
            />
          );
        },
      },
    ],
    api: [
      { name: "dataSource", description: { zh: "数据源", en: "Source array" }, type: "TransferItem[]" },
      { name: "targetKeys", description: { zh: "显示在右侧框数据的 key 集合", en: "Keys displayed in right column" }, type: "TransferKey[]" },
      { name: "render", description: { zh: "每行数据渲染函数", en: "Item label renderer" }, type: "(item: TransferItem) => TransferRenderResult" },
      { name: "titles", description: { zh: "左右栏标题", en: "Column title nodes" }, type: "JSX.Element[]" },
      { name: "showSearch", description: { zh: "是否显示搜索框", en: "Show search input per list" }, type: "boolean | TransferSearchOption", defaultValue: "false" },
      { name: "oneWay", description: { zh: "展示为单向样式", en: "Enable one-way delete UX" }, type: "boolean", defaultValue: "false" },
      { name: "pagination", description: { zh: "分页配置", en: "Pagination config" }, type: "boolean | { pageSize?: number; simple?: boolean }", defaultValue: "false" },
      { name: "footer", description: { zh: "底部渲染函数", en: "Custom footer renderer" }, type: "({ direction }) => JSX.Element" },
      { name: "onChange", description: { zh: "选项在两栏之间转移时的回调", en: "Callback when items move" }, type: "(targetKeys, direction, moveKeys) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "section", description: { zh: "单侧列表容器", en: "Left/right list panel" } },
      { name: "header", description: { zh: "列表头部", en: "Panel header" } },
      { name: "list", description: { zh: "滚动列表体", en: "Scrollable item list" } },
      { name: "item", description: { zh: "单个列表项", en: "Transfer row item" } },
      { name: "actions", description: { zh: "中间操作按钮组", en: "Move arrow buttons" } },
      { name: "footer", description: { zh: "列表底部", en: "Panel footer" } },
    ],
    tokens: [
      { name: "listWidth / listHeight", description: { zh: "默认单栏尺寸（分页宽度 250）", en: "Default panel size (250 wide when paginated)" }, type: "number", defaultValue: "180 / 200" },
      { name: "headerHeight / itemHeight", description: { zh: "头部与列表项高度（40 / 32）", en: "Header & row height (40 / 32)" }, type: "number", defaultValue: "40 / 32" },
      { name: "colorBorder", description: { zh: "列表框边框色", en: "Panel border color" }, type: "string", defaultValue: "#d9d9d9" },
      { name: "borderRadiusLG", description: { zh: "列表框圆角", en: "Panel border radius" }, type: "number", defaultValue: "8" },
      { name: "controlItemBgActive", description: { zh: "勾选行高亮背景", en: "Checked row background" }, type: "string", defaultValue: "#e6f4ff" },
    ],
  },

  // =========================================================================
  // 8. Upload
  // =========================================================================
  {
    name: "upload",
    title: "Upload",
    subtitle: "上传",
    category: "data-entry",
    badge: "Click, Dragger & picture-card",
    description: {
      zh: "文件选择上传和拖拽上传控件，支持进度反馈与多种列表样式。",
      en: "File selection and drag-and-drop upload with progress tracking and list styles.",
    },
    whenToUse: {
      zh: [
        "需要上传一个或多个文件时。",
        "需要展现上传的进度时。",
        "需要使用拖拽交互时。",
      ],
      en: [
        "When publishing files, attachments, or avatars with progress feedback.",
        "When supporting drag-and-drop batch uploads.",
      ],
    },
    demos: [
      {
        id: "upload-basic",
        title: { zh: "点击上传（模拟进度）", en: "Click upload (mock progress)" },
        description: {
          zh: "通过 customRequest 模拟 0→100% 上传进度反馈，并支持删除已上传文件。",
          en: "Simulate upload progress using customRequest and remove items from the list.",
        },
        code: `const fileList = signal<UploadFile[]>([
  { uid: "1", name: "architecture.pdf", status: "done", size: 245760 },
]);

<Upload
  fileList={fileList()}
  customRequest={({ onProgress, onSuccess }) => {
    onProgress?.({ percent: 45 });
    setTimeout(() => onSuccess?.({ ok: true }), 600);
  }}
  onChange={({ fileList: next }) => fileList.set(next)}
>
  <Button icon={<Icon name="upload" size={14} />}>Click to Upload</Button>
</Upload>`,
        render: () => {
          const fileList = signal<UploadFile[]>([
            { uid: "demo-1", name: "architecture.pdf", status: "done", size: 245760 },
            { uid: "demo-2", name: "tokens.json", status: "done", size: 18432 },
          ]);
          const mockRequest = (opts: UploadRequestOption) => {
            opts.onProgress?.({ percent: 35 });
            setTimeout(() => opts.onProgress?.({ percent: 80 }), 250);
            setTimeout(() => {
              opts.onSuccess?.({ ok: true });
              message.success(`${opts.file.name} ${t("上传成功", "uploaded")}`);
            }, 550);
          };
          return (
            <Upload
              fileList={fileList()}
              customRequest={mockRequest}
              onChange={({ fileList: next }) => fileList.set(next)}
            >
              <Button icon={<Icon name="upload" size={14} />}>
                {t("点击上传文件", "Click to Upload")}
              </Button>
            </Upload>
          );
        },
      },
      {
        id: "upload-dragger",
        title: { zh: "拖拽上传", en: "Dragger" },
        description: {
          zh: "使用 Upload.Dragger 把文件拖入虚线区域，也支持点击选择。",
          en: "Drag files into the dashed dropzone or click to browse.",
        },
        code: `<Upload.Dragger multiple customRequest={mockRequest}>
  <Icon name="inbox" size={32} />
  <Text>Click or drag file to this area to upload</Text>
</Upload.Dragger>`,
        render: () => {
          const mockRequest = (opts: UploadRequestOption) => {
            opts.onProgress?.({ percent: 50 });
            setTimeout(() => {
              opts.onSuccess?.({ ok: true });
              message.success(`${opts.file.name} ${t("已上传", "uploaded")}`);
            }, 450);
          };
          return (
            <Upload.Dragger
              multiple
              height={130}
              customRequest={mockRequest}
            />
          );
        },
      },
      {
        id: "upload-picture-card",
        title: { zh: "照片墙模式", en: "Picture card list" },
        description: {
          zh: "listType=\"picture-card\" 用于图片或附件网格上传，通过 maxCount 限制数量。",
          en: "Grid card upload layout with maxCount and preview feedback.",
        },
        code: `<Upload
  listType="picture-card"
  maxCount={4}
  defaultFileList={[{ uid: "img-1", name: "cover.png", status: "done" }]}
  onPreview={(file) => message.info("Preview: " + file.name)}
/>`,
        render: () => {
          const list = signal<UploadFile[]>([
            { uid: "img-1", name: "cover.png", status: "done", size: 128000 },
            { uid: "img-2", name: "hero.webp", status: "done", size: 94200 },
          ]);
          return (
            <Upload
              listType="picture-card"
              maxCount={4}
              accept="image/*"
              fileList={list()}
              customRequest={(opts) => {
                opts.onProgress?.({ percent: 60 });
                setTimeout(() => opts.onSuccess?.({ ok: true }), 400);
              }}
              onChange={({ fileList: next }) => list.set(next)}
              onPreview={(f) => message.info(`${t("预览文件", "Preview")}: ${f.name}`)}
            />
          );
        },
      },
    ],
    api: [
      { name: "fileList", description: { zh: "已上传的文件列表（受控）", en: "Controlled list of files" }, type: "UploadFile[]" },
      { name: "defaultFileList", description: { zh: "默认已上传的文件列表", en: "Initial file list" }, type: "UploadFile[]" },
      { name: "listType", description: { zh: "上传列表的内建样式", en: "Built-in list style" }, type: '"text" | "picture" | "picture-card" | "picture-circle"', defaultValue: '"text"' },
      { name: "multiple", description: { zh: "是否支持多选文件", en: "Allow selecting multiple files" }, type: "boolean", defaultValue: "false" },
      { name: "maxCount", description: { zh: "限制上传数量", en: "Max number of uploaded files" }, type: "number" },
      { name: "accept", description: { zh: "接受上传的文件类型", en: "Accepted file MIME/extensions" }, type: "string" },
      { name: "customRequest", description: { zh: "覆盖默认上传实现", en: "Override default upload logic" }, type: "(options: UploadRequestOption) => void" },
      { name: "beforeUpload", description: { zh: "上传文件之前的钩子", en: "Hook before upload starts" }, type: "(file, fileList) => boolean | string | Promise" },
      { name: "onChange", description: { zh: "上传文件改变时的回调", en: "Callback when file state changes" }, type: "(info: UploadChangeParam) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { name: "trigger", description: { zh: "上传触发器", en: "Upload trigger button/area" } },
      { name: "list", description: { zh: "文件列表容器", en: "Uploaded file list" } },
      { name: "item", description: { zh: "单个文件行或卡片", en: "Individual file row/card" } },
    ],
    tokens: [
      { name: "pictureCardSize", description: { zh: "照片墙卡片尺寸（含圆形）", en: "Picture card/circle tile size" }, type: "number", defaultValue: "102" },
      { name: "colorPrimary", description: { zh: "拖拽激活边框色", en: "Drag-over border color" }, type: "string", defaultValue: "#1677ff" },
      { name: "colorFillAlter", description: { zh: "拖拽区背景色", en: "Dragger background" }, type: "string", defaultValue: "rgba(0,0,0,0.02)" },
      { name: "actionsColor", description: { zh: "列表操作图标颜色", en: "List action icon color" }, type: "string", defaultValue: "rgba(0,0,0,0.45)" },
      { name: "borderRadiusLG", description: { zh: "卡片与拖拽区圆角", en: "Dragger/card border radius" }, type: "number", defaultValue: "8" },
    ],
  },

  // =========================================================================
  // 9. Form
  // =========================================================================
  {
    name: "form",
    title: "Form",
    subtitle: "表单",
    category: "data-entry",
    badge: "useForm, rules, dependencies & Form.List",
    description: {
      zh: "高性能表单控件，自带数据域管理、异步校验引擎、内嵌反馈图标动效、无抖动错误信息与多种布局模式。",
      en: "High-performance form component with data binding, async validation, inline zoom-in feedback icons, jump-free help messages, and flexible layouts.",
    },
    whenToUse: {
      zh: [
        "用于创建一个实体或收集信息。",
        "需要对输入的数据类型进行校验时。",
      ],
      en: [
        "When creating an entity or collecting structured user input.",
        "When you need rule-based synchronous or async validation.",
      ],
    },
    demos: [
      {
        id: "form-basic-login",
        title: { zh: "登录表单、内嵌反馈与校验动画", en: "Validation, Feedback & Submit" },
        description: {
          zh: "使用 useForm() 绑定规则，hasFeedback 图标内嵌于输入框右侧并带缩放弹入动画，校验错误无缝占用 24px 底部间距避免抖动。",
          en: "Inline zoom-in feedback icons inside Input/Password suffixes with jump-free 24px animated validation help messages.",
        },
        code: `const [form] = useForm<{ email: string; password: string; remember: boolean }>();

<Form
  form={form}
  layout="vertical"
  initialValues={{ email: "", password: "", remember: true }}
  onFinish={(values) => message.success("Submitted: " + values.email)}
>
  <Form.Item name="email" label="Email" hasFeedback rules={[{ required: true }, { type: "email" }]}>
    <Input prefix={<Icon name="mail" size={14} />} placeholder="alice@example.com" />
  </Form.Item>
  <Button type="primary" htmlType="submit">Submit</Button>
</Form>`,
        render: () => {
          const { token } = useToken();
          const [form] = useForm<{ email: string; password: string; remember: boolean }>();
          const result = signal("");
          return (
            <View style={{ gap: 10, maxWidth: 420 }}>
              <Form
                form={form}
                layout="vertical"
                initialValues={{ email: "", password: "", remember: true }}
                onFinish={(values) => {
                  const summary = `${values.email} (remember=${values.remember ? "true" : "false"})`;
                  result.set(summary);
                  message.success(`${t("提交成功", "Submitted")}: ${values.email}`);
                }}
                onFinishFailed={() => {
                  result.set("");
                  message.error(t("请先修正表单错误", "Please fix validation errors"));
                }}
              >
                <Form.Item
                  name="email"
                  label={t("邮箱", "Email")}
                  hasFeedback
                  tooltip={t("用于接收登录通知", "Used for login notifications")}
                  rules={[{ required: true }, { type: "email" }]}
                >
                  <Input
                    placeholder="alice@example.com"
                    prefix={<Icon name="mail" size={14} color={token().colorTextDescription} />}
                  />
                </Form.Item>
                <Form.Item
                  name="password"
                  label={t("密码", "Password")}
                  hasFeedback
                  rules={[{ required: true }, { min: 6 }]}
                >
                  <Input.Password
                    placeholder={t("至少 6 位", "At least 6 chars")}
                    prefix={<Icon name="lock" size={14} color={token().colorTextDescription} />}
                  />
                </Form.Item>
                <Form.Item name="remember">
                  <Checkbox>{t("记住我", "Remember me")}</Checkbox>
                </Form.Item>
                <Flex gap={8}>
                  <Button type="primary" htmlType="submit">
                    {t("提交", "Submit")}
                  </Button>
                  <Button
                    htmlType="reset"
                    onClick={() => result.set("")}
                  >
                    {t("重置", "Reset")}
                  </Button>
                </Flex>
              </Form>
              <If when={result().length > 0}>
                <Tag color="success">{`${t("已提交数据", "Payload")}: ${result()}`}</Tag>
              </If>
            </View>
          );
        },
      },
      {
        id: "form-layouts",
        title: { zh: "布局、尺寸、形态与必选样式", en: "Layout, Size, Variant & RequiredMark" },
        description: {
          zh: "动态切换 horizontal、vertical、inline 三种布局，并支持尺寸、形态变体、禁用与必选标记模式。",
          en: "Switch between horizontal, vertical, and inline layouts along with size, variant, disabled, and requiredMark.",
        },
        code: `<Form layout={layout()} size={size()} variant={variant()} requiredMark={mark()} disabled={disabled()}>
  <Form.Item name="name" label="Project" rules={[{ required: true }]}><Input /></Form.Item>
  <Form.Item name="owner" label="Owner"><Input /></Form.Item>
</Form>`,
        render: () => {
          const layout = signal<"horizontal" | "vertical" | "inline">("horizontal");
          const size = signal<"small" | "middle" | "large">("middle");
          const variant = signal<"outlined" | "filled" | "underlined" | "borderless">("outlined");
          const mark = signal<boolean | "optional">("optional");
          return (
            <View style={{ gap: 12, width: "100%" }}>
              <Flex gap={8} wrap="wrap">
                <Radio.Group
                  optionType="button"
                  size="small"
                  value={layout()}
                  options={["horizontal", "vertical", "inline"]}
                  onChange={(v) => layout.set(v as "horizontal" | "vertical" | "inline")}
                />
                <Radio.Group
                  optionType="button"
                  size="small"
                  value={size()}
                  options={["small", "middle", "large"]}
                  onChange={(v) => size.set(v as "small" | "middle" | "large")}
                />
                <Radio.Group
                  optionType="button"
                  size="small"
                  value={variant()}
                  options={["outlined", "filled", "underlined", "borderless"]}
                  onChange={(v) => variant.set(v as "outlined" | "filled" | "underlined" | "borderless")}
                />
                <Radio.Group
                  optionType="button"
                  size="small"
                  value={mark() === "optional" ? "optional" : mark() ? "required" : "hidden"}
                  options={[
                    { label: "*", value: "required" },
                    { label: "optional", value: "optional" },
                    { label: "hidden", value: "hidden" },
                  ]}
                  onChange={(v) => mark.set(v === "optional" ? "optional" : v === "required")}
                />
              </Flex>
              <Form layout={layout()} size={size()} variant={variant()} requiredMark={mark()} labelCol={{ span: 6 }}>
                <Form.Item name="name" label={t("项目名", "Project")} rules={[{ required: true }]}>
                  <Input placeholder="nui-docs" style={{ width: layout() === "inline" ? 160 : undefined }} />
                </Form.Item>
                <Form.Item name="owner" label={t("负责人", "Owner")}>
                  <Input placeholder="alice" style={{ width: layout() === "inline" ? 140 : undefined }} />
                </Form.Item>
                <Form.Item name="env" label={t("环境", "Env")}>
                  <Select
                    defaultValue="prod"
                    options={[{ value: "dev", label: "Dev" }, { value: "prod", label: "Prod" }]}
                    style={{ width: layout() === "inline" ? 120 : undefined }}
                  />
                </Form.Item>
              </Form>
            </View>
          );
        },
      },
      {
        id: "form-dependencies-warning",
        title: { zh: "字段依赖、警告规则与校验状态", en: "Dependencies, Warning & Status" },
        description: {
          zh: "使用 dependencies 实现两次密码联动校验，warningOnly 展示非阻塞警告，validateStatus 静态展示校验反馈。",
          en: "Link confirm password via dependencies, show non-blocking warningOnly rules, and preview static validateStatus.",
        },
        code: `<Form.Item
  name="confirm"
  label="Confirm"
  dependencies={["pwd"]}
  hasFeedback
  rules={[
    { required: true },
    (form) => ({
      validator: (_, val) =>
        !val || form.getFieldValue("pwd") === val ? Promise.resolve() : Promise.reject(new Error("Mismatch")),
    }),
  ]}
>
  <Input.Password />
</Form.Item>`,
        render: () => {
          const [form] = useForm<{ pwd: string; confirm: string; url: string }>();
          return (
            <View style={{ maxWidth: 420 }}>
              <Form form={form} layout="vertical" onFinish={() => message.success(t("校验通过", "Validated"))}>
                <Form.Item name="pwd" label={t("密码", "Password")} hasFeedback rules={[{ required: true }, { min: 6 }]}>
                  <Input.Password placeholder="••••••" />
                </Form.Item>
                <Form.Item
                  name="confirm"
                  label={t("确认密码", "Confirm Password")}
                  dependencies={["pwd"]}
                  hasFeedback
                  rules={[
                    { required: true },
                    (inst) => ({
                      validator: (_rule, val) =>
                        !val || inst.getFieldValue("pwd") === val
                          ? Promise.resolve()
                          : Promise.reject(new Error(t("两次输入的密码不一致", "Passwords do not match"))),
                    }),
                  ]}
                >
                  <Input.Password placeholder={t("再次输入密码", "Confirm password")} />
                </Form.Item>
                <Form.Item
                  name="url"
                  label="URL"
                  extra={t("非阻塞 warningOnly 示例", "Non-blocking warningOnly example")}
                  rules={[{ type: "url", warningOnly: true, message: t("建议使用有效 URL", "Recommended: valid URL") }]}
                >
                  <Input placeholder="https://www.antdv-next.com" />
                </Form.Item>
                <Form.Item label={t("校验中状态", "Validating")} validateStatus="validating" hasFeedback>
                  <Input defaultValue="checking..." />
                </Form.Item>
                <Flex gap={8}>
                  <Button type="primary" htmlType="submit">{t("提交", "Submit")}</Button>
                  <Button
                    onPress={() => {
                      form
                        .validateFields(undefined, { validateOnly: true })
                        .then(() => message.success(t("仅校验通过", "Validate only: valid")))
                        .catch(() => message.warning(t("仅校验未通过（未修改 UI 状态）", "Validate only: invalid (UI untouched)")));
                    }}
                  >
                    {t("仅校验", "Validate Only")}
                  </Button>
                </Flex>
              </Form>
            </View>
          );
        },
      },
      {
        id: "form-dynamic-list",
        title: { zh: "动态增减表单项", en: "Dynamic Form.List" },
        description: {
          zh: "使用 Form.List 动态添加或移除数组字段，支持在头部插入并在提交时统一校验输出。",
          en: "Add, prepend, or remove dynamic rows with Form.List and submit the collected array.",
        },
        code: `const [form] = useForm<{ members: string[] }>();

<Form form={form} initialValues={{ members: ["Alice"] }} onFinish={(v) => message.success(v.members.join(", "))}>
  <Form.List name="members">
    {(fields, { add, remove }) => (
      <View>
        {fields.map((field) => (...))}
        <Button type="dashed" onPress={() => add("")}>Add member</Button>
      </View>
    )}
  </Form.List>
</Form>`,
        render: () => {
          const [form] = useForm<{ members: string[] }>();
          const saved = signal("");
          return (
            <View style={{ gap: 10, maxWidth: 420 }}>
              <Form
                form={form}
                initialValues={{ members: ["Alice", "Bob"] }}
                onFinish={(values) => {
                  const list = (values.members ?? []).filter(Boolean);
                  saved.set(list.join(", "));
                  message.success(`${t("已保存成员", "Saved")}: ${list.length}`);
                }}
              >
                <Form.List name="members">
                  {(fields, { add, remove }) => (
                    <View style={{ gap: 8 }}>
                      <Each of={fields} key={(f) => String(f.key)}>
                        {(field) => (
                          <Flex gap={8} align="center">
                            <View style={{ flex: 1 }}>
                              <Form.Item
                                name={["members", field().name]}
                                noStyle
                                rules={[{ required: true, message: t("必填", "Required") }]}
                              >
                                <Input placeholder={`${t("成员", "Member")} #${field().name + 1}`} />
                              </Form.Item>
                            </View>
                            <Button
                              size="small"
                              type="text"
                              danger
                              icon={<Icon name="delete" size={14} />}
                              onPress={() => remove(field().name)}
                            />
                          </Flex>
                        )}
                      </Each>
                      <Flex gap={8}>
                        <Button
                          type="dashed"
                          style={{ flex: 1 }}
                          icon={<Icon name="plus" size={14} />}
                          onPress={() => add("")}
                        >
                          {t("添加成员", "Add member")}
                        </Button>
                        <Button
                          type="dashed"
                          icon={<Icon name="plus" size={14} />}
                          onPress={() => add("", 0)}
                        >
                          {t("头部插入", "Add at head")}
                        </Button>
                      </Flex>
                    </View>
                  )}
                </Form.List>
                <View style={{ marginTop: 12 }}>
                  <Button type="primary" htmlType="submit">
                    {t("保存列表", "Save list")}
                  </Button>
                </View>
              </Form>
              <If when={saved().length > 0}>
                <Tag color="blue">{saved()}</Tag>
              </If>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "form", description: { zh: "经 useForm() 创建的表单控制实例", en: "Form instance created by useForm()" }, type: "FormInstance<Values>" },
      { name: "layout", description: { zh: "表单布局（Form.Item 可独立覆盖）", en: "Form layout (overridable per Form.Item)" }, type: '"horizontal" | "vertical" | "inline"', defaultValue: '"horizontal"' },
      { name: "size", description: { zh: "表单控件与标签高度尺寸", en: "Control and label height size" }, type: '"small" | "middle" | "large"', defaultValue: '"middle"' },
      { name: "variant", description: { zh: "统一设置表单内控件变体", en: "Shared variant for child controls" }, type: '"outlined" | "filled" | "borderless" | "underlined"', defaultValue: '"outlined"' },
      { name: "initialValues", description: { zh: "表单默认值", en: "Initial values map" }, type: "Partial<Values>" },
      { name: "requiredMark", description: { zh: "必选样式或可选文案", en: "Required/optional label mark" }, type: 'boolean | "optional" | ((label, info) => JSX.Element)', defaultValue: "true" },
      { name: "labelWrap", description: { zh: "标签文本是否换行", en: "Allow label text to wrap" }, type: "boolean", defaultValue: "false" },
      { name: "colon", description: { zh: "是否显示水平布局标签冒号", en: "Show colon on horizontal labels" }, type: "boolean", defaultValue: "true" },
      { name: "validateTrigger", description: { zh: "统一设置校验触发时机", en: "Validation trigger event" }, type: "string | string[] | false", defaultValue: '"onChange"' },
      { name: "validateMessages", description: { zh: "覆盖默认国际化校验提示模板", en: "Custom validation message templates" }, type: "Record<string, unknown>" },
      { name: "disabled", description: { zh: "禁用整张表单", en: "Disable all fields" }, type: "boolean", defaultValue: "false" },
      { name: "labelCol / wrapperCol", description: { zh: "标签与控件列宽比例", en: "Label and wrapper column specs" }, type: "ColLayoutSpec" },
      { name: "scrollToFirstError", description: { zh: "提交失败自动滚动至首个错误项", en: "Scroll to first error on submit failure" }, type: "boolean", defaultValue: "false" },
      { name: "onFinish", description: { zh: "提交且校验成功后回调", en: "Callback after successful submit" }, type: "(values: Values) => void" },
      { name: "onFinishFailed", description: { zh: "校验失败后回调", en: "Callback when validation fails" }, type: "(errorInfo: ValidateErrorEntity) => void" },
      { name: "onValuesChange", description: { zh: "字段值更新时触发", en: "Callback on any field change" }, type: "(changedValues, allValues) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "表单根容器", en: "Root form container" } },
      { name: "label", description: { zh: "表单项标签区域", en: "Form item label" } },
      { name: "content", description: { zh: "表单控件容器", en: "Form control container" } },
      { name: "help", description: { zh: "校验提示区域", en: "Validation error/help list" } },
      { name: "helpItem", description: { zh: "单条校验消息", en: "Single error message" } },
      { name: "extra", description: { zh: "额外提示信息", en: "Extra description text" } },
    ],
    tokens: [
      { name: "colorError", description: { zh: "校验错误文本与边框色", en: "Validation error color" }, type: "string", defaultValue: "#ff4d4f" },
      { name: "colorText", description: { zh: "表单标签颜色", en: "Label text color" }, type: "string", defaultValue: "rgba(0,0,0,0.88)" },
      { name: "marginLG", description: { zh: "表单项底部间距（24px）", en: "Form item margin-bottom" }, type: "number", defaultValue: "24" },
      { name: "controlHeight", description: { zh: "水平布局标签最小高度", en: "Label min-height" }, type: "number", defaultValue: "32" },
    ],
  },
];
