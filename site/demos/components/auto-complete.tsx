import { signal, Text, View } from "nsh";
import {
  AutoComplete,
  Flex,
  Icon,
  InputSearch,
  Space,
  TextArea,
  TypographyLink,
  useToken,
  type AutoCompleteOptionItem,
  type AutoCompleteProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const CLOSE_SQUARE_FILLED_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm4.293 6.293a1 1 0 0 1 1.414 0L12 10.586l1.293-1.293a1 1 0 1 1 1.414 1.414L13.414 12l1.293 1.293a1 1 0 0 1-1.414 1.414L12 13.414l-1.293 1.293a1 1 0 0 1-1.414-1.414L10.586 12 9.293 10.707a1 1 0 0 1 0-1.414z"/></svg>`;

const mockVal = (str: string, repeat = 1): AutoCompleteOptionItem => ({
  value: str.repeat(repeat),
});

function getPanelValue(searchText: string): AutoCompleteOptionItem[] {
  return searchText
    ? [mockVal(searchText), mockVal(searchText, 2), mockVal(searchText, 3)]
    : [];
}

const getRandomInt = (max: number, min = 0) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export const AUTO_COMPLETE_DEMOS: DemoItemSpec[] = [
  {
    id: "auto-complete-demo-basic",
    title: {
      zh: "基本使用",
      en: "Basic Usage",
    },
    description: {
      zh: "基本使用，通过 `options` 设置自动完成的数据源。",
      en: "Basic Usage, set data source of autocomplete with `options` property.",
    },
    code: `import { signal } from "nsh";
import { AutoComplete, Flex, type AutoCompleteOptionItem } from "nui";

const value = signal("");
const options = signal<AutoCompleteOptionItem[]>([]);
const anotherOptions = signal<AutoCompleteOptionItem[]>([]);

const mockVal = (str: string, repeat = 1) => ({ value: str.repeat(repeat) });
const getPanelValue = (text: string) =>
  text ? [mockVal(text), mockVal(text, 2), mockVal(text, 3)] : [];

<Flex vertical gap="medium">
  <AutoComplete
    options={options()}
    style={{ width: 200 }}
    placeholder="input here"
    onSearch={(text) => options.set(getPanelValue(text))}
    onSelect={(data) => console.log("onSelect", data)}
  />
  <AutoComplete
    value={value()}
    options={anotherOptions()}
    style={{ width: 200 }}
    placeholder="control mode"
    onChange={(val) => value.set(val)}
    onSearch={(text) => anotherOptions.set(getPanelValue(text))}
    onSelect={(data) => console.log("onSelect", data)}
  />
</Flex>`,
    render: () => {
      const value = signal("");
      const options = signal<AutoCompleteOptionItem[]>([]);
      const anotherOptions = signal<AutoCompleteOptionItem[]>([]);
      return (
        <Flex vertical gap="medium">
          <AutoComplete
            options={options()}
            style={{ width: 200 }}
            placeholder="input here"
            onSearch={(text) => options.set(getPanelValue(text))}
            onSelect={(data) => console.log("onSelect", data)}
          />
          <AutoComplete
            value={value()}
            options={anotherOptions()}
            style={{ width: 200 }}
            placeholder="control mode"
            onChange={(val) => value.set(val)}
            onSearch={(text) => anotherOptions.set(getPanelValue(text))}
            onSelect={(data) => console.log("onSelect", data)}
          />
        </Flex>
      );
    },
  },
  {
    id: "auto-complete-demo-options",
    title: {
      zh: "自定义选项",
      en: "Customized Options",
    },
    description: {
      zh: "可以返回自定义的 `Option` label",
      en: "You could set custom `Option` label",
    },
    code: `import { signal } from "nsh";
import { AutoComplete, type AutoCompleteOptionItem } from "nui";

const options = signal<AutoCompleteOptionItem[]>([]);

const handleSearch = (value: string) => {
  if (!value || value.includes("@")) {
    options.set([]);
    return;
  }
  options.set(
    ["gmail.com", "163.com", "qq.com"].map((domain) => ({
      label: \`\${value}@\${domain}\`,
      value: \`\${value}@\${domain}\`,
    })),
  );
};

<AutoComplete
  style={{ width: 200 }}
  placeholder="input here"
  onSearch={handleSearch}
  options={options()}
/>`,
    render: () => {
      const options = signal<AutoCompleteOptionItem[]>([]);
      const handleSearch = (val: string) => {
        if (!val || val.includes("@")) {
          options.set([]);
          return;
        }
        options.set(
          ["gmail.com", "163.com", "qq.com"].map((domain) => ({
            label: `${val}@${domain}`,
            value: `${val}@${domain}`,
          })),
        );
      };
      return (
        <AutoComplete
          style={{ width: 200 }}
          placeholder="input here"
          onSearch={handleSearch}
          options={options()}
        />
      );
    },
  },
  {
    id: "auto-complete-demo-custom",
    title: {
      zh: "自定义输入组件",
      en: "Custom Input Component",
    },
    description: {
      zh: "自定义输入组件。",
      en: "Customize Input Component",
    },
    code: `import { signal } from "nsh";
import { AutoComplete, TextArea, type AutoCompleteOptionItem } from "nui";

const value = signal("");
const open = signal(false);
const options = signal<AutoCompleteOptionItem[]>([]);

const handleSearch = (val: string) => {
  options.set(
    val ? [{ value: val }, { value: val + val }, { value: val + val + val }] : [],
  );
};

<AutoComplete
  value={value()}
  open={open()}
  options={options()}
  style={{ width: 220 }}
  onOpenChange={(next) => open.set(next)}
  onSelect={(val) => {
    value.set(val);
    console.log("onSelect", val);
  }}
>
  <TextArea
    value={value()}
    placeholder="input here"
    style={{ height: 50 }}
    onFocus={() => open.set(true)}
    onChange={(e) => {
      value.set(e.value);
      handleSearch(e.value);
      open.set(true);
    }}
  />
</AutoComplete>`,
    render: () => {
      const value = signal("");
      const open = signal(false);
      const options = signal<AutoCompleteOptionItem[]>([]);
      const handleSearch = (val: string) => {
        options.set(
          val ? [{ value: val }, { value: val + val }, { value: val + val + val }] : [],
        );
      };
      return (
        <AutoComplete
          value={value()}
          open={open()}
          options={options()}
          style={{ width: 220 }}
          onOpenChange={(next) => open.set(next)}
          onSelect={(val) => {
            value.set(val);
            console.log("onSelect", val);
          }}
        >
          <TextArea
            value={value()}
            placeholder="input here"
            style={{ height: 50 }}
            onFocus={() => open.set(true)}
            onChange={(e) => {
              value.set(e.value);
              handleSearch(e.value);
              open.set(true);
            }}
          />
        </AutoComplete>
      );
    },
  },
  {
    id: "auto-complete-demo-non-case-sensitive",
    title: {
      zh: "不区分大小写",
      en: "Non-case-sensitive AutoComplete",
    },
    description: {
      zh: "不区分大小写的 AutoComplete",
      en: "A non-case-sensitive AutoComplete",
    },
    code: `import { AutoComplete } from "nui";

const options = [
  { value: "Burns Bay Road" },
  { value: "Downing Street" },
  { value: "Wall Street" },
];

<AutoComplete
  style={{ width: 200 }}
  options={options}
  placeholder="try to type \`b\`"
  showSearch={{
    filterOption: (inputValue, option) =>
      String(option.value ?? "").toUpperCase().includes(inputValue.toUpperCase()),
  }}
/>`,
    render: () => {
      const options: AutoCompleteOptionItem[] = [
        { value: "Burns Bay Road" },
        { value: "Downing Street" },
        { value: "Wall Street" },
      ];
      return (
        <AutoComplete
          style={{ width: 200 }}
          options={options}
          placeholder="try to type `b`"
          showSearch={{
            filterOption: (inputValue, option) =>
              String(option.value ?? "")
                .toUpperCase()
                .includes(inputValue.toUpperCase()),
          }}
        />
      );
    },
  },
  {
    id: "auto-complete-demo-certain-category",
    title: {
      zh: "查询模式 - 确定类目",
      en: "Lookup-Patterns - Certain Category",
    },
    description: {
      zh: "[查询模式: 确定类目](https://ant.design/docs/spec/reaction#lookup-patterns) 示例。",
      en: "Demonstration of [Lookup Patterns: Certain Category](https://ant.design/docs/spec/reaction#lookup-patterns). Basic Usage, set options of autocomplete with `options` property.",
    },
    code: `import { signal, Text, View } from "nsh";
import { AutoComplete, Icon, InputSearch, TypographyLink, useToken } from "nui";

const { token } = useToken();
const value = signal("");
const open = signal(false);

const renderTitle = (title: string) => (
  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
    <Text style={{ color: token().colorTextSecondary, fontWeight: "600" }}>{title}</Text>
    <TypographyLink href="https://www.google.com/search?q=antd" target="_blank">
      more
    </TypographyLink>
  </View>
);

const renderItem = (title: string, count: number) => ({
  value: title,
  label: (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: 8 }}>
      <Text>{title}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        <Icon name="user" size={12} color={token().colorTextSecondary} />
        <Text style={{ color: token().colorTextSecondary }}>{String(count)}</Text>
      </View>
    </View>
  ),
});

<AutoComplete
  value={value()}
  open={open()}
  popupMatchSelectWidth={360}
  style={{ width: 250 }}
  options={options}
  onOpenChange={(next) => open.set(next)}
  onSelect={(val) => value.set(val)}
>
  <InputSearch
    value={value()}
    size="large"
    placeholder="input here"
    onFocus={() => open.set(true)}
    onChange={(e) => { value.set(e.value); open.set(true); }}
  />
</AutoComplete>`,
    render: () => {
      const { token } = useToken();
      const value = signal("");
      const open = signal(false);
      const renderTitle = (title: string) => (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={{ color: token().colorTextSecondary, fontWeight: "600" }}>
            {title}
          </Text>
          <TypographyLink href="https://www.google.com/search?q=antd" target="_blank">
            more
          </TypographyLink>
        </View>
      );
      const renderItem = (title: string, count: number): AutoCompleteOptionItem => ({
        value: title,
        label: (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingLeft: 8,
            }}
          >
            <Text>{title}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Icon name="user" size={12} color={token().colorTextSecondary} />
              <Text style={{ color: token().colorTextSecondary }}>{String(count)}</Text>
            </View>
          </View>
        ),
      });
      const options: AutoCompleteOptionItem[] = [
        {
          value: "group-libraries",
          label: renderTitle("Libraries"),
          options: [renderItem("AntDesign", 10000), renderItem("AntDesign UI", 10600)],
        },
        {
          value: "group-solutions",
          label: renderTitle("Solutions"),
          options: [
            renderItem("AntDesign UI FAQ", 60100),
            renderItem("AntDesign FAQ", 30010),
          ],
        },
        {
          value: "group-articles",
          label: renderTitle("Articles"),
          options: [renderItem("AntDesign design language", 100000)],
        },
      ];
      return (
        <AutoComplete
          value={value()}
          open={open()}
          popupMatchSelectWidth={360}
          style={{ width: 250 }}
          options={options}
          onOpenChange={(next) => open.set(next)}
          onSelect={(val) => value.set(val)}
        >
          <InputSearch
            value={value()}
            size="large"
            placeholder="input here"
            onFocus={() => open.set(true)}
            onChange={(e) => {
              value.set(e.value);
              open.set(true);
            }}
          />
        </AutoComplete>
      );
    },
  },
  {
    id: "auto-complete-demo-uncertain-category",
    title: {
      zh: "查询模式 - 不确定类目",
      en: "Lookup-Patterns - Uncertain Category",
    },
    description: {
      zh: "[查询模式: 不确定类目](https://ant.design/docs/spec/reaction#lookup-patterns) 示例。",
      en: "Demonstration of [Lookup Patterns: Uncertain Category](https://ant.design/docs/spec/reaction#lookup-patterns).",
    },
    code: `import { signal, Text, View } from "nsh";
import { AutoComplete, InputSearch, TypographyLink, useToken, type AutoCompleteOptionItem } from "nui";

const { token } = useToken();
const value = signal("");
const open = signal(false);
const options = signal<AutoCompleteOptionItem[]>([]);

const searchResult = (query: string): AutoCompleteOptionItem[] =>
  Array.from({ length: getRandomInt(5, 1) }).map((_, idx) => {
    const category = \`\${query}\${idx}\`;
    return {
      value: category,
      label: (
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Text>{\`Found \${query} on\`}</Text>
            <TypographyLink href={\`https://s.taobao.com/search?q=\${query}\`} target="_blank">
              {category}
            </TypographyLink>
          </View>
          <Text style={{ color: token().colorTextSecondary }}>{\`\${getRandomInt(200, 100)} results\`}</Text>
        </View>
      ),
    };
  });

<AutoComplete
  value={value()}
  open={open()}
  popupMatchSelectWidth={280}
  style={{ width: 300 }}
  options={options()}
  onOpenChange={(next) => open.set(next)}
  onSelect={(val) => { value.set(val); console.log("onSelect", val); }}
>
  <InputSearch
    value={value()}
    size="large"
    placeholder="input here"
    enterButton
    onFocus={() => open.set(true)}
    onChange={(e) => {
      value.set(e.value);
      options.set(e.value ? searchResult(e.value) : []);
      open.set(Boolean(e.value));
    }}
  />
</AutoComplete>`,
    render: () => {
      const { token } = useToken();
      const value = signal("");
      const open = signal(false);
      const options = signal<AutoCompleteOptionItem[]>([]);
      const searchResult = (query: string): AutoCompleteOptionItem[] =>
        Array.from({ length: getRandomInt(5, 1) }).map((_, idx) => {
          const category = `${query}${idx}`;
          return {
            value: category,
            label: (
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <Text>{`Found ${query} on`}</Text>
                  <TypographyLink
                    href={`https://s.taobao.com/search?q=${query}`}
                    target="_blank"
                  >
                    {category}
                  </TypographyLink>
                </View>
                <Text style={{ color: token().colorTextSecondary }}>
                  {`${getRandomInt(200, 100)} results`}
                </Text>
              </View>
            ),
          };
        });
      return (
        <AutoComplete
          value={value()}
          open={open()}
          popupMatchSelectWidth={280}
          style={{ width: 300 }}
          options={options()}
          onOpenChange={(next) => open.set(next)}
          onSelect={(val) => {
            value.set(val);
            console.log("onSelect", val);
          }}
        >
          <InputSearch
            value={value()}
            size="large"
            placeholder="input here"
            enterButton
            onFocus={() => open.set(true)}
            onChange={(e) => {
              value.set(e.value);
              options.set(e.value ? searchResult(e.value) : []);
              open.set(Boolean(e.value));
            }}
          />
        </AutoComplete>
      );
    },
  },
  {
    id: "auto-complete-demo-status",
    title: {
      zh: "自定义状态",
      en: "Status",
    },
    description: {
      zh: "使用 `status` 为 AutoComplete 添加状态，可选 `error` 或者 `warning`。",
      en: "Add status to AutoComplete with `status`, which could be `error` or `warning`.",
    },
    code: `import { signal } from "nsh";
import { AutoComplete, Space, type AutoCompleteOptionItem } from "nui";

const options = signal<AutoCompleteOptionItem[]>([]);
const anotherOptions = signal<AutoCompleteOptionItem[]>([]);

<Space vertical style={{ width: "100%" }}>
  <AutoComplete
    options={options()}
    onSearch={(text) => options.set(getPanelValue(text))}
    status="error"
    style={{ width: 200 }}
  />
  <AutoComplete
    options={anotherOptions()}
    onSearch={(text) => anotherOptions.set(getPanelValue(text))}
    status="warning"
    style={{ width: 200 }}
  />
</Space>`,
    render: () => {
      const options = signal<AutoCompleteOptionItem[]>([]);
      const anotherOptions = signal<AutoCompleteOptionItem[]>([]);
      return (
        <Space vertical style={{ width: "100%" }}>
          <AutoComplete
            options={options()}
            onSearch={(text) => options.set(getPanelValue(text))}
            status="error"
            style={{ width: 200 }}
          />
          <AutoComplete
            options={anotherOptions()}
            onSearch={(text) => anotherOptions.set(getPanelValue(text))}
            status="warning"
            style={{ width: 200 }}
          />
        </Space>
      );
    },
  },
  {
    id: "auto-complete-demo-variant",
    title: {
      zh: "多种形态",
      en: "Variants",
    },
    description: {
      zh: "可选 `outlined` `filled` `borderless` `underlined` 四种形态。",
      en: "There are `outlined`, `filled`, `borderless`, and `underlined` variants to choose from.",
    },
    code: `import { signal } from "nsh";
import { AutoComplete, Flex, type AutoCompleteOptionItem } from "nui";

const options = signal<AutoCompleteOptionItem[]>([]);
const handleSearch = (text: string) => options.set(getPanelValue(text));
const handleSelect = (val: string) => console.log("onSelect", val);

<Flex vertical gap="medium">
  <AutoComplete options={options()} style={{ width: 200 }} placeholder="Outlined" onSearch={handleSearch} onSelect={handleSelect} />
  <AutoComplete options={options()} style={{ width: 200 }} placeholder="Filled" variant="filled" onSearch={handleSearch} onSelect={handleSelect} />
  <AutoComplete options={options()} style={{ width: 200 }} placeholder="Borderless" variant="borderless" onSearch={handleSearch} onSelect={handleSelect} />
  <AutoComplete options={options()} style={{ width: 200 }} placeholder="Underlined" variant="underlined" onSearch={handleSearch} onSelect={handleSelect} />
</Flex>`,
    render: () => {
      const options = signal<AutoCompleteOptionItem[]>([]);
      const handleSearch = (text: string) => options.set(getPanelValue(text));
      const handleSelect = (val: string) => console.log("onSelect", val);
      return (
        <Flex vertical gap="medium">
          <AutoComplete
            options={options()}
            style={{ width: 200 }}
            placeholder="Outlined"
            onSearch={handleSearch}
            onSelect={handleSelect}
          />
          <AutoComplete
            options={options()}
            style={{ width: 200 }}
            placeholder="Filled"
            variant="filled"
            onSearch={handleSearch}
            onSelect={handleSelect}
          />
          <AutoComplete
            options={options()}
            style={{ width: 200 }}
            placeholder="Borderless"
            variant="borderless"
            onSearch={handleSearch}
            onSelect={handleSelect}
          />
          <AutoComplete
            options={options()}
            style={{ width: 200 }}
            placeholder="Underlined"
            variant="underlined"
            onSearch={handleSearch}
            onSelect={handleSelect}
          />
        </Flex>
      );
    },
  },
  {
    id: "auto-complete-demo-allowClear",
    title: {
      zh: "自定义清除按钮",
      en: "Customize clear button",
    },
    description: {
      zh: "自定义清除按钮",
      en: "Customize clear button",
    },
    code: `import { signal } from "nsh";
import { AutoComplete, Flex, Icon, type AutoCompleteOptionItem } from "nui";

const options = signal<AutoCompleteOptionItem[]>([]);
const handleSearch = (text: string) => options.set(getPanelValue(text));

<Flex vertical gap="medium">
  <AutoComplete
    options={options()}
    style={{ width: 200 }}
    onSearch={handleSearch}
    placeholder="UnClearable"
    allowClear={false}
  />
  <AutoComplete
    options={options()}
    style={{ width: 200 }}
    onSearch={handleSearch}
    placeholder="Customized clear icon"
    allowClear={{ clearIcon: <Icon svg={CLOSE_SQUARE_FILLED_SVG} size={12} /> }}
  />
</Flex>`,
    render: () => {
      const options = signal<AutoCompleteOptionItem[]>([]);
      const handleSearch = (text: string) => options.set(getPanelValue(text));
      return (
        <Flex vertical gap="medium">
          <AutoComplete
            options={options()}
            style={{ width: 200 }}
            onSearch={handleSearch}
            placeholder="UnClearable"
            allowClear={false}
          />
          <AutoComplete
            options={options()}
            style={{ width: 200 }}
            onSearch={handleSearch}
            placeholder="Customized clear icon"
            allowClear={{
              clearIcon: <Icon svg={CLOSE_SQUARE_FILLED_SVG} size={12} />,
            }}
          />
        </Flex>
      );
    },
  },
  {
    id: "auto-complete-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 AutoComplete 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of AutoComplete by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { signal } from "nsh";
import { AutoComplete, Flex, type AutoCompleteProps } from "nui";

const options = [
  { value: "Burnaby" },
  { value: "Seattle" },
  { value: "Los Angeles" },
  { value: "San Francisco" },
  { value: "Meet student" },
];
const value = signal("");

const stylesObject: AutoCompleteProps["styles"] = {
  root: { borderRadius: 4, borderColor: "#1890ff" },
  input: { color: "#272727" },
};

const stylesFn: AutoCompleteProps["styles"] = ({ props }) =>
  props.variant === "filled"
    ? {
        root: { borderRadius: 4, borderWidth: 1, borderColor: "#ccc" },
        input: { color: "#272727" },
      }
    : {};

<Flex vertical gap="medium">
  <AutoComplete
    value={value()}
    options={options}
    style={{ width: 200 }}
    placeholder="object styles"
    styles={stylesObject}
    onChange={(v) => value.set(v)}
  />
  <AutoComplete
    value={value()}
    options={options}
    style={{ width: 200 }}
    placeholder="function styles"
    styles={stylesFn}
    variant="filled"
    onChange={(v) => value.set(v)}
  />
</Flex>`,
    render: () => {
      const options: AutoCompleteOptionItem[] = [
        { value: "Burnaby" },
        { value: "Seattle" },
        { value: "Los Angeles" },
        { value: "San Francisco" },
        { value: "Meet student" },
      ];
      const value = signal("");
      const stylesObject: AutoCompleteProps["styles"] = {
        root: { borderRadius: 4, borderColor: "#1890ff" },
        input: { color: "#272727" },
      };
      const stylesFn: AutoCompleteProps["styles"] = ({ props }) =>
        props.variant === "filled"
          ? {
              root: { borderRadius: 4, borderWidth: 1, borderColor: "#ccc" },
              input: { color: "#272727" },
            }
          : {};
      return (
        <Flex vertical gap="medium">
          <AutoComplete
            value={value()}
            options={options}
            classes={{ root: "auto-complete-style-root" }}
            style={{ width: 200 }}
            placeholder="object styles"
            styles={stylesObject}
            onChange={(v) => value.set(v)}
          />
          <AutoComplete
            value={value()}
            options={options}
            classes={{ root: "auto-complete-style-root" }}
            style={{ width: 200 }}
            placeholder="function styles"
            styles={stylesFn}
            variant="filled"
            onChange={(v) => value.set(v)}
          />
        </Flex>
      );
    },
  },
];
