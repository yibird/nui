import { Flex, Icon, RadioButton, RadioGroup, Space, Switch, Divider, Cascader, CascaderPanel, useToken, type CascaderOption, type CascaderProps, type CascaderValue } from "nui";
import { signal, Text, View, type TextStyle, type ViewStyle } from "nsh";
import type { AntdPlacement } from "nui";
import type { DemoItemSpec } from "../../types";

const REGION_OPTIONS: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [
          {
            value: "xihu",
            label: "West Lake",
          },
        ],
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
        children: [
          {
            value: "zhonghuamen",
            label: "Zhong Hua Men",
          },
        ],
      },
    ],
  },
];

const SHORT_REGION_OPTIONS: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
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
      },
    ],
  },
];

const DISABLED_REGION_OPTIONS: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [
          {
            value: "xihu",
            label: "West Lake",
          },
        ],
      },
    ],
  },
  {
    value: "jiangsu",
    label: "Jiangsu",
    disabled: true,
    children: [
      {
        value: "nanjing",
        label: "Nanjing",
        children: [
          {
            value: "zhonghuamen",
            label: "Zhong Hua Men",
          },
        ],
      },
    ],
  },
];

const MULTI_OPTIONS: CascaderOption[] = [
  {
    label: "Light",
    value: "light",
    children: Array.from({ length: 20 }).map((_, index) => ({
      label: `Number ${index}`,
      value: index,
    })),
  },
  {
    label: "Bamboo",
    value: "bamboo",
    children: [
      {
        label: "Little",
        value: "little",
        children: [
          {
            label: "Toy Fish",
            value: "fish",
            disabled: true,
          },
          {
            label: "Toy Cards",
            value: "cards",
          },
          {
            label: "Toy Bird",
            value: "bird",
          },
        ],
      },
    ],
  },
];

const STRATEGY_OPTIONS: CascaderOption[] = [
  {
    label: "Light",
    value: "light",
    children: Array.from({ length: 20 }).map((_, index) => ({
      label: `Number ${index}`,
      value: index,
    })),
  },
  {
    label: "Bamboo",
    value: "bamboo",
    children: [
      {
        label: "Little",
        value: "little",
        children: [
          {
            label: "Toy Fish",
            value: "fish",
          },
          {
            label: "Toy Cards",
            value: "cards",
          },
          {
            label: "Toy Bird",
            value: "bird",
          },
        ],
      },
    ],
  },
];

const ZIP_REGION_OPTIONS: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [
          {
            value: "xihu",
            label: "West Lake",
            code: 752100,
          },
        ],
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
        children: [
          {
            value: "zhonghuamen",
            label: "Zhong Hua Men",
            code: 453400,
          },
        ],
      },
    ],
  },
];

const SEARCH_OPTIONS: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [
          {
            value: "xihu",
            label: "West Lake",
          },
          {
            value: "xiasha",
            label: "Xia Sha",
            disabled: true,
          },
        ],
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
        children: [
          {
            value: "zhonghuamen",
            label: "Zhong Hua men",
          },
        ],
      },
    ],
  },
];

const CUSTOM_FIELD_OPTIONS: CascaderOption[] = [
  {
    code: "zhejiang",
    name: "Zhejiang",
    items: [
      {
        code: "hangzhou",
        name: "Hangzhou",
        items: [
          {
            code: "xihu",
            name: "West Lake",
          },
        ],
      },
    ],
  },
  {
    code: "jiangsu",
    name: "Jiangsu",
    items: [
      {
        code: "nanjing",
        name: "Nanjing",
        items: [
          {
            code: "zhonghuamen",
            name: "Zhong Hua Men",
          },
        ],
      },
    ],
  },
];

const STYLE_CLASS_OPTIONS: CascaderOption[] = [
  {
    value: "meet-student",
    label: "meet-student",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [
          {
            value: "xihu",
            label: "West Lake",
          },
        ],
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
        children: [
          {
            value: "zhonghuamen",
            label: "Zhong Hua Men",
          },
        ],
      },
    ],
  },
];

export const CASCADER_DEMOS: DemoItemSpec[] = [
  {
    id: "cascader-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "省市区级联。",
      en: "Cascade selection box for selecting province/city/district.",
    },
    code: `import { signal } from "nsh";
import { Cascader, type CascaderValue } from "nui";

const value = signal<CascaderValue>([]);

<Cascader
  value={value()}
  options={options}
  placeholder="Please select"
  onChange={(val) => value.set(val)}
/>`,
    render: () => {
      const value = signal<CascaderValue>([]);
      return (
        <Cascader
          value={value()}
          options={REGION_OPTIONS}
          placeholder="Please select"
          onChange={(val) => value.set(val)}
        />
      );
    },
  },
  {
    id: "cascader-demo-default-value",
    title: {
      zh: "默认值",
      en: "Default value",
    },
    description: {
      zh: "默认值通过数组的方式指定。",
      en: "Specifies default value by an array.",
    },
    code: `import { Cascader } from "nui";

<Cascader
  defaultValue={["zhejiang", "hangzhou", "xihu"]}
  options={options}
  onChange={(value) => console.log(value)}
/>`,
    render: () => (
      <Cascader
        defaultValue={["zhejiang", "hangzhou", "xihu"]}
        options={REGION_OPTIONS}
        onChange={(value) => console.log(value)}
      />
    ),
  },
  {
    id: "cascader-demo-custom-trigger",
    title: {
      zh: "可以自定义显示",
      en: "Custom trigger",
    },
    description: {
      zh: "切换按钮和结果分开。",
      en: "Separate trigger button and result.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Cascader, useToken, type CascaderOption } from "nui";

const { token } = useToken();
const text = signal("Unselect");

<View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
  <Text style={{ fontSize: token().fontSize, color: token().colorText }}>{text()}</Text>
  <Cascader
    variant="borderless"
    allowClear={false}
    suffix={<View />}
    options={options}
    placeholder="Change city"
    displayRender={() => (
      <Text style={{ fontSize: token().fontSize, color: token().colorLink }}>Change city</Text>
    )}
    onChange={(_value, selectedOptions) => {
      const labels = (selectedOptions as CascaderOption[])
        .map((option) => String(option.label ?? ""))
        .join(", ");
      text.set(labels || "Unselect");
    }}
  />
</View>`,
    render: () => {
      const { token } = useToken();
      const text = signal("Unselect");
      return (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={{ fontSize: token().fontSize, color: token().colorText }}>{text()}</Text>
          <Cascader
            variant="borderless"
            allowClear={false}
            suffix={<View />}
            options={SHORT_REGION_OPTIONS}
            placeholder="Change city"
            style={{ minWidth: 0, width: 96, paddingHorizontal: 0 }}
            styles={{
              placeholder: { color: token().colorLink } as unknown as ViewStyle,
            }}
            displayRender={() => (
              <Text style={{ fontSize: token().fontSize, color: token().colorLink }}>
                Change city
              </Text>
            )}
            onChange={(_value, selectedOptions) => {
              const labels = (selectedOptions as CascaderOption[])
                .map((option) => String(option.label ?? ""))
                .join(", ");
              text.set(labels || "Unselect");
            }}
          />
        </View>
      );
    },
  },
  {
    id: "cascader-demo-hover",
    title: {
      zh: "移入展开",
      en: "Hover",
    },
    description: {
      zh: "通过移入展开下级菜单，点击完成选择。",
      en: "Hover to expand sub menu, click to select option.",
    },
    code: `import { Text } from "nsh";
import { Cascader } from "nui";

<Cascader
  options={options}
  expandTrigger="hover"
  displayRender={(labels) => <Text>{labels[labels.length - 1] ?? ""}</Text>}
  onChange={(value) => console.log(value)}
/>`,
    render: () => (
      <Cascader
        options={REGION_OPTIONS}
        expandTrigger="hover"
        displayRender={(labels) => <Text>{labels[labels.length - 1] ?? ""}</Text>}
        onChange={(value) => console.log(value)}
      />
    ),
  },
  {
    id: "cascader-demo-disabled-option",
    title: {
      zh: "禁用选项",
      en: "Disabled option",
    },
    description: {
      zh: "通过指定 options 里的 `disabled` 字段。",
      en: "Disable option by specifying the `disabled` property in `options`.",
    },
    code: `import { Cascader } from "nui";

<Cascader
  options={options}
  onChange={(value) => console.log(value)}
/>`,
    render: () => (
      <Cascader
        options={DISABLED_REGION_OPTIONS}
        onChange={(value) => console.log(value)}
      />
    ),
  },
  {
    id: "cascader-demo-change-on-select",
    title: {
      zh: "选择即改变",
      en: "Change on select",
    },
    description: {
      zh: "这种交互允许只选中父级选项。",
      en: "Allows the selection of only parent options.",
    },
    code: `import { signal } from "nsh";
import { Cascader, type CascaderValue } from "nui";

const value = signal<CascaderValue>([]);

<Cascader
  value={value()}
  options={options}
  changeOnSelect
  onChange={(val) => {
    value.set(val);
    console.log(val);
  }}
/>`,
    render: () => {
      const value = signal<CascaderValue>([]);
      return (
        <Cascader
          value={value()}
          options={REGION_OPTIONS}
          changeOnSelect
          onChange={(val) => {
            value.set(val);
            console.log(val);
          }}
        />
      );
    },
  },
  {
    id: "cascader-demo-multiple",
    title: {
      zh: "多选",
      en: "Multiple",
    },
    description: {
      zh: "一次性选择多个选项。通过添加 `disableCheckbox` 属性,选择具体某一个`checkbox`禁用 。可以通过类名修改禁用的样式。",
      en: "Select multiple options. Disable the `checkbox` by adding the `disableCheckbox` property and selecting a specific item. The style of the disable can be modified by the className.",
    },
    code: `import { Cascader } from "nui";

<Cascader
  style={{ width: "100%" }}
  options={options}
  multiple
  maxTagCount="responsive"
  onChange={(value) => console.log(value)}
/>`,
    render: () => (
      <Cascader
        style={{ width: "100%" }}
        options={MULTI_OPTIONS}
        multiple
        maxTagCount="responsive"
        onChange={(value) => console.log(value)}
      />
    ),
  },
  {
    id: "cascader-demo-showCheckedStrategy",
    title: {
      zh: "自定义回填方式",
      en: "ShowCheckedStrategy",
    },
    description: {
      zh: "通过设置 `showCheckedStrategy` 选择回填方式。",
      en: "Shows a selected item in a box using `showCheckedStrategy`.",
    },
    code: `import { signal } from "nsh";
import { Cascader, Flex, type CascaderValue } from "nui";

const value = signal<CascaderValue>([
  ["bamboo", "little", "fish"],
  ["bamboo", "little", "cards"],
  ["bamboo", "little", "bird"],
]);
const value1 = signal<CascaderValue>([["bamboo"]]);

<Flex vertical gap="middle">
  <Cascader
    value={value()}
    style={{ width: "100%" }}
    options={options}
    multiple
    maxTagCount="responsive"
    showCheckedStrategy={Cascader.SHOW_CHILD}
    onChange={(val) => value.set(val)}
  />
  <Cascader
    value={value1()}
    style={{ width: "100%" }}
    options={options}
    multiple
    maxTagCount="responsive"
    onChange={(val) => value1.set(val)}
  />
</Flex>`,
    render: () => {
      const value = signal<CascaderValue>([
        ["bamboo", "little", "fish"],
        ["bamboo", "little", "cards"],
        ["bamboo", "little", "bird"],
      ]);
      const value1 = signal<CascaderValue>([["bamboo"]]);
      return (
        <Flex vertical gap="middle" style={{ width: "100%" }}>
          <Cascader
            value={value()}
            style={{ width: "100%" }}
            options={STRATEGY_OPTIONS}
            multiple
            maxTagCount="responsive"
            showCheckedStrategy={Cascader.SHOW_CHILD}
            onChange={(val) => {
              value.set(val);
              console.log(val);
            }}
          />
          <Cascader
            value={value1()}
            style={{ width: "100%" }}
            options={STRATEGY_OPTIONS}
            multiple
            maxTagCount="responsive"
            onChange={(val) => {
              value1.set(val);
              console.log(val);
            }}
          />
        </Flex>
      );
    },
  },
  {
    id: "cascader-demo-size",
    title: {
      zh: "大小",
      en: "Size",
    },
    description: {
      zh: "不同大小的级联选择器。",
      en: "Cascade selection box of different sizes.",
    },
    code: `import { Cascader, Flex } from "nui";

<Flex vertical gap="middle" align="flex-start">
  <Cascader size="large" options={options} onChange={(value) => console.log(value)} />
  <Cascader options={options} onChange={(value) => console.log(value)} />
  <Cascader size="small" options={options} onChange={(value) => console.log(value)} />
</Flex>`,
    render: () => (
      <Flex vertical gap="middle" align="flex-start">
        <Cascader size="large" options={REGION_OPTIONS} onChange={(value) => console.log(value)} />
        <Cascader options={REGION_OPTIONS} onChange={(value) => console.log(value)} />
        <Cascader size="small" options={REGION_OPTIONS} onChange={(value) => console.log(value)} />
      </Flex>
    ),
  },
  {
    id: "cascader-demo-custom-render",
    title: {
      zh: "自定义已选项",
      en: "Custom render",
    },
    description: {
      zh: "例如给最后一项加上邮编链接。",
      en: "For instance, add an external link after the selected value.",
    },
    code: `import { Text, View } from "nsh";
import { Cascader, useToken, type CascaderOption } from "nui";

const { token } = useToken();

<Cascader
  options={options}
  defaultValue={["zhejiang", "hangzhou", "xihu"]}
  style={{ width: "100%" }}
  displayRender={(labels, selectedOptions) => (
    <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap" }}>
      {labels.map((label, index) => {
        const option = selectedOptions[index];
        const isLast = index === labels.length - 1;
        return (
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
              {isLast ? label : \`\${label} / \`}
            </Text>
            {isLast && option?.code !== undefined ? (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={{ fontSize: token().fontSize, color: token().colorText }}> (</Text>
                <View onPress={() => console.log("clicked", label, option)}>
                  <Text style={{ fontSize: token().fontSize, color: token().colorLink }}>
                    {String(option.code)}
                  </Text>
                </View>
                <Text style={{ fontSize: token().fontSize, color: token().colorText }}>)</Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  )}
  optionRender={(option: CascaderOption) => (
    <Text>{\`\${String(option.label ?? "")} (\${String(option.value ?? "")})\`}</Text>
  )}
/>`,
    render: () => {
      const { token } = useToken();
      return (
        <Cascader
          options={ZIP_REGION_OPTIONS}
          defaultValue={["zhejiang", "hangzhou", "xihu"]}
          style={{ width: "100%" }}
          displayRender={(labels, selectedOptions) => (
            <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap" }}>
              {labels.map((label, index) => {
                const option = selectedOptions[index];
                const isLast = index === labels.length - 1;
                return (
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                      {isLast ? label : `${label} / `}
                    </Text>
                    {isLast && option?.code !== undefined ? (
                      <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <Text style={{ fontSize: token().fontSize, color: token().colorText }}> (</Text>
                        <View
                          onPress={() => console.log("clicked", label, option)}
                          style={{ cursor: "pointer" }}
                        >
                          <Text style={{ fontSize: token().fontSize, color: token().colorLink }}>
                            {String(option.code)}
                          </Text>
                        </View>
                        <Text style={{ fontSize: token().fontSize, color: token().colorText }}>)</Text>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          )}
          optionRender={(option: CascaderOption) => (
            <Text>{`${String(option.label ?? "")} (${String(option.value ?? "")})`}</Text>
          )}
        />
      );
    },
  },
  {
    id: "cascader-demo-search",
    title: {
      zh: "搜索",
      en: "Search",
    },
    description: {
      zh: "可以直接搜索选项并选择。 > `Cascader[showSearch]` 暂不支持服务端搜索，更多信息见 [#5547](https://github.com/ant-design/ant-design/issues/5547)",
      en: "Search and select options directly. > Now, `Cascader[showSearch]` doesn't support search on server, more info [#5547](https://github.com/ant-design/ant-design/issues/5547)",
    },
    code: `import { Cascader, type CascaderOption } from "nui";

const filter = (inputValue: string, path: CascaderOption[]) =>
  path.some((option) => String(option.label ?? "").toLowerCase().includes(inputValue.toLowerCase()));

<Cascader
  options={options}
  showSearch={{ filter }}
  placeholder="Please select"
  onSearch={(value) => console.log(value)}
  onChange={(value, selectedOptions) => console.log(value, selectedOptions)}
/>`,
    render: () => {
      const filter = (inputValue: string, path: CascaderOption[]) =>
        path.some((option) =>
          String(option.label ?? "").toLowerCase().includes(inputValue.toLowerCase()),
        );
      return (
        <Cascader
          options={SEARCH_OPTIONS}
          showSearch={{ filter }}
          placeholder="Please select"
          onSearch={(value) => console.log(value)}
          onChange={(value, selectedOptions) => console.log(value, selectedOptions)}
        />
      );
    },
  },
  {
    id: "cascader-demo-lazy",
    title: {
      zh: "动态加载选项",
      en: "Load Options Lazily",
    },
    description: {
      zh: "使用 `loadData` 实现动态加载选项。 > 注意：`loadData` 与 `showSearch` 无法一起使用。",
      en: "Load options lazily with `loadData`. > Note: `loadData` cannot work with `showSearch`.",
    },
    code: `import { signal } from "nsh";
import { Cascader, type CascaderOption } from "nui";

const options = signal<CascaderOption[]>([
  { value: "zhejiang", label: "Zhejiang", isLeaf: false },
  { value: "jiangsu", label: "Jiangsu", isLeaf: false },
]);

const loadData = (selectedOptions: CascaderOption[]) =>
  new Promise<void>((resolve) => {
    const targetOption = selectedOptions[selectedOptions.length - 1];
    if (!targetOption) {
      resolve();
      return;
    }
    setTimeout(() => {
      targetOption.children = [
        { label: \`\${String(targetOption.label)} Dynamic 1\`, value: "dynamic1" },
        { label: \`\${String(targetOption.label)} Dynamic 2\`, value: "dynamic2" },
      ];
      options.set([...options()]);
      resolve();
    }, 1000);
  });

<Cascader
  options={options()}
  loadData={loadData}
  changeOnSelect
  onChange={(value, selectedOptions) => console.log(value, selectedOptions)}
/>`,
    render: () => {
      const options = signal<CascaderOption[]>([
        { value: "zhejiang", label: "Zhejiang", isLeaf: false },
        { value: "jiangsu", label: "Jiangsu", isLeaf: false },
      ]);

      const loadData = (selectedOptions: CascaderOption[]) =>
        new Promise<void>((resolve) => {
          const targetOption = selectedOptions[selectedOptions.length - 1];
          if (!targetOption) {
            resolve();
            return;
          }
          setTimeout(() => {
            targetOption.children = [
              {
                label: `${String(targetOption.label)} Dynamic 1`,
                value: "dynamic1",
              },
              {
                label: `${String(targetOption.label)} Dynamic 2`,
                value: "dynamic2",
              },
            ];
            options.set([...options()]);
            resolve();
          }, 1000);
        });

      return (
        <Cascader
          options={options()}
          loadData={loadData}
          changeOnSelect
          onChange={(value, selectedOptions) => console.log(value, selectedOptions)}
        />
      );
    },
  },
  {
    id: "cascader-demo-fields-name",
    title: {
      zh: "自定义字段名",
      en: "Custom Field Names",
    },
    description: {
      zh: "自定义字段名。",
      en: "Custom field names.",
    },
    code: `import { Cascader } from "nui";

<Cascader
  fieldNames={{ label: "name", value: "code", children: "items" }}
  options={options}
  placeholder="Please select"
  onChange={(value) => console.log(value)}
/>`,
    render: () => (
      <Cascader
        fieldNames={{ label: "name", value: "code", children: "items" }}
        options={CUSTOM_FIELD_OPTIONS}
        placeholder="Please select"
        onChange={(value) => console.log(value)}
      />
    ),
  },
  {
    id: "cascader-demo-suffix",
    title: {
      zh: "前后缀",
      en: "Prefix and Suffix",
    },
    description: {
      zh: "通过 `prefix` 自定义前缀，通过 `suffix` 自定义选择框后缀，通过 `expandIcon` 自定义次级菜单展开图标。",
      en: "Use `prefix` to customize the prefix content, use `suffix` to customize the selection box suffix, and use `expandIcon` to customize the current item expand icon.",
    },
    code: `import { Text } from "nsh";
import { Cascader, Flex, Icon } from "nui";

<Flex vertical gap="middle" align="flex-start">
  <Cascader suffix={<Icon name="smile" size={14} />} options={options} placeholder="Please select" />
  <Cascader suffix={<Text>ab</Text>} options={options} placeholder="Please select" />
  <Cascader expandIcon={<Icon name="smile" size={14} />} options={options} placeholder="Please select" />
  <Cascader expandIcon={<Text>ab</Text>} options={options} placeholder="Please select" />
  <Cascader prefix={<Icon name="smile" size={14} />} options={options} placeholder="Please select" />
</Flex>`,
    render: () => {
      const { token } = useToken();
      return (
        <Flex vertical gap="middle" align="flex-start">
          <Cascader
            suffix={<Icon name="smile" size={14} color={token().colorTextQuaternary} />}
            options={REGION_OPTIONS}
            placeholder="Please select"
            onChange={(value) => console.log(value)}
          />
          <Cascader
            suffix={
              <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextQuaternary }}>
                ab
              </Text>
            }
            options={REGION_OPTIONS}
            placeholder="Please select"
            onChange={(value) => console.log(value)}
          />
          <Cascader
            expandIcon={<Icon name="smile" size={12} color={token().colorTextDescription} />}
            options={REGION_OPTIONS}
            placeholder="Please select"
            onChange={(value) => console.log(value)}
          />
          <Cascader
            expandIcon={
              <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextDescription }}>
                ab
              </Text>
            }
            options={REGION_OPTIONS}
            placeholder="Please select"
            onChange={(value) => console.log(value)}
          />
          <Cascader
            prefix={<Icon name="smile" size={14} color={token().colorTextSecondary} />}
            options={REGION_OPTIONS}
            placeholder="Please select"
            onChange={(value) => console.log(value)}
          />
        </Flex>
      );
    },
  },
  {
    id: "cascader-demo-custom-dropdown",
    title: {
      zh: "扩展菜单",
      en: "Custom dropdown",
    },
    description: {
      zh: "使用 `popupRender` 对下拉菜单进行自由扩展。",
      en: "Customize the dropdown menu via `popupRender`.",
    },
    code: `import { Text, View } from "nsh";
import { Cascader, Divider, useToken } from "nui";

const { token } = useToken();

<Cascader
  options={options}
  placeholder="Please select"
  popupRender={(menus) => (
    <View
      style={{
        backgroundColor: token().colorBgElevated,
        borderRadius: token().borderRadiusLG,
        boxShadow: token().boxShadowSecondary,
        overflow: "hidden",
      }}
    >
      {menus}
      <Divider style={{ margin: 0 }} />
      <View style={{ padding: 8 }}>
        <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
          The footer is not very short.
        </Text>
      </View>
    </View>
  )}
/>`,
    render: () => {
      const { token } = useToken();
      return (
        <Cascader
          options={REGION_OPTIONS}
          placeholder="Please select"
          popupRender={(menus) => (
            <View
              style={{
                backgroundColor: token().colorBgElevated,
                borderRadius: token().borderRadiusLG,
                boxShadow: token().boxShadowSecondary,
                overflow: "hidden",
              }}
            >
              {menus}
              <Divider style={{ margin: 0 }} />
              <View style={{ padding: 8 }}>
                <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                  The footer is not very short.
                </Text>
              </View>
            </View>
          )}
        />
      );
    },
  },
  {
    id: "cascader-demo-placement",
    title: {
      zh: "弹出位置",
      en: "Placement",
    },
    description: {
      zh: "可以通过 `placement` 手动指定弹出的位置。",
      en: "You can manually specify the position of the popup via `placement`.",
    },
    code: `import { signal } from "nsh";
import { Cascader, Flex, RadioButton, RadioGroup, type AntdPlacement } from "nui";

const placement = signal<AntdPlacement>("topLeft");

<Flex vertical gap="middle" align="flex-start">
  <RadioGroup value={placement()} onChange={(val) => placement.set(val as AntdPlacement)}>
    <RadioButton value="topLeft">topLeft</RadioButton>
    <RadioButton value="topRight">topRight</RadioButton>
    <RadioButton value="bottomLeft">bottomLeft</RadioButton>
    <RadioButton value="bottomRight">bottomRight</RadioButton>
  </RadioGroup>
  <Cascader options={options} placeholder="Please select" placement={placement()} />
</Flex>`,
    render: () => {
      const placement = signal<AntdPlacement>("topLeft");
      return (
        <Flex vertical gap="middle" align="flex-start">
          <RadioGroup
            value={placement()}
            onChange={(val) => placement.set(val as AntdPlacement)}
          >
            <RadioButton value="topLeft">topLeft</RadioButton>
            <RadioButton value="topRight">topRight</RadioButton>
            <RadioButton value="bottomLeft">bottomLeft</RadioButton>
            <RadioButton value="bottomRight">bottomRight</RadioButton>
          </RadioGroup>
          <Cascader
            options={REGION_OPTIONS}
            placeholder="Please select"
            placement={placement()}
          />
        </Flex>
      );
    },
  },
  {
    id: "cascader-demo-variant",
    title: {
      zh: "形态变体",
      en: "Variants",
    },
    description: {
      zh: "Cascader 形态变体，可选 `outlined` `filled` `borderless` `underlined` 四种形态。",
      en: "Variants of Cascader, there are four variants: `outlined` `filled` `borderless` and `underlined`.",
    },
    code: `import { Cascader, Flex } from "nui";

<Flex vertical gap="middle">
  <Cascader placeholder="Please select" variant="borderless" />
  <Cascader placeholder="Please select" variant="filled" />
  <Cascader placeholder="Please select" variant="outlined" />
  <Cascader placeholder="Please select" variant="underlined" />
</Flex>`,
    render: () => (
      <Flex vertical gap="middle" style={{ width: "100%" }}>
        <Cascader placeholder="Please select" variant="borderless" />
        <Cascader placeholder="Please select" variant="filled" />
        <Cascader placeholder="Please select" variant="outlined" />
        <Cascader placeholder="Please select" variant="underlined" />
      </Flex>
    ),
  },
  {
    id: "cascader-demo-status",
    title: {
      zh: "自定义状态",
      en: "Status",
    },
    description: {
      zh: "使用 `status` 为 Cascader 添加状态，可选 `error` 或者 `warning`。",
      en: "Add status to Cascader with `status`, which could be `error` or `warning`.",
    },
    code: `import { Cascader, Space } from "nui";

<Space vertical>
  <Cascader status="error" placeholder="Error" />
  <Cascader status="warning" multiple placeholder="Warning multiple" />
</Space>`,
    render: () => (
      <Space vertical>
        <Cascader status="error" placeholder="Error" />
        <Cascader status="warning" multiple placeholder="Warning multiple" />
      </Space>
    ),
  },
  {
    id: "cascader-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Cascader 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Cascader by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Cascader, Flex, type CascaderProps } from "nui";

const classes: CascaderProps["classes"] = {
  root: "cascader-demo-root",
};

const stylesObject: CascaderProps["styles"] = {
  root: { borderRadius: 8, width: 300 },
  prefix: { opacity: 0.65 },
  suffix: { opacity: 0.65 },
};

const stylesFn: CascaderProps["styles"] = ({ props }) => {
  if (props.variant === "filled") {
    return {
      root: {
        borderRadius: 8,
        width: 300,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: "#1890ff",
      },
      placeholder: { color: "#1890ff" },
    };
  }
  return {};
};

<Flex vertical gap="middle">
  <Cascader options={options} classes={classes} styles={stylesObject} placeholder="Object styles" prefix="🏠" />
  <Cascader options={options} classes={classes} styles={stylesFn} placeholder="Function styles" variant="filled" prefix="✅" />
</Flex>`,
    render: () => {
      const classes: CascaderProps["classes"] = {
        root: "cascader-demo-root",
      };
      const stylesObject: CascaderProps["styles"] = {
        root: { borderRadius: 8, width: 300 },
        prefix: { opacity: 0.65 },
        suffix: { opacity: 0.65 },
      };
      const stylesFn: CascaderProps["styles"] = ({ props }) => {
        if (props.variant === "filled") {
          return {
            root: {
              borderRadius: 8,
              width: 300,
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: "#1890ff",
            },
            placeholder: { color: "#1890ff" } as unknown as ViewStyle & TextStyle,
          };
        }
        return {};
      };
      return (
        <Flex vertical gap="middle" align="flex-start">
          <Cascader
            options={STYLE_CLASS_OPTIONS}
            classes={classes}
            styles={stylesObject}
            placeholder="Object styles"
            prefix="🏠"
            onChange={(value) => console.log(value)}
          />
          <Cascader
            options={STYLE_CLASS_OPTIONS}
            classes={classes}
            styles={stylesFn}
            placeholder="Function styles"
            variant="filled"
            prefix="✅"
            onChange={(value) => console.log(value)}
          />
        </Flex>
      );
    },
  },
  {
    id: "cascader-demo-panel",
    title: {
      zh: "面板使用",
      en: "Panel",
    },
    description: {
      zh: "适用于一些需要内嵌适用的场景。",
      en: "Used for inline view case.",
    },
    span: 2,
    code: `import { signal } from "nsh";
import { CascaderPanel, Flex, Switch } from "nui";

const disabled = signal(false);

<Flex vertical gap="small" align="flex-start">
  <Switch
    checked={disabled()}
    checkedChildren="Disabled"
    unCheckedChildren="Enabled"
    accessibilityLabel="disabled switch"
    onChange={(checked) => disabled.set(Boolean(checked))}
  />
  <CascaderPanel options={options} disabled={disabled()} onChange={(value) => console.log(value)} />
  <CascaderPanel multiple options={options} disabled={disabled()} onChange={(value) => console.log(value)} />
  <CascaderPanel />
</Flex>`,
    render: () => {
      const disabled = signal(false);
      return (
        <Flex vertical gap="small" align="flex-start">
          <Switch
            checked={disabled()}
            checkedChildren="Disabled"
            unCheckedChildren="Enabled"
            accessibilityLabel="disabled switch"
            onChange={(checked) => disabled.set(Boolean(checked))}
          />
          <CascaderPanel
            options={REGION_OPTIONS}
            disabled={disabled()}
            onChange={(value) => console.log(value)}
          />
          <CascaderPanel
            multiple
            options={REGION_OPTIONS}
            disabled={disabled()}
            onChange={(value) => console.log(value)}
          />
          <CascaderPanel />
        </Flex>
      );
    },
  },
];
