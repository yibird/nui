import {
  Button,
  Checkbox,
  Flex,
  Icon,
  Input,
  message,
  SELECTION_ALL,
  SELECTION_INVERT,
  SELECTION_NONE,
  Space,
  Switch,
  Table,
  Tag,
  Transfer,
  Tree,
  useToken,
  type TableColumnsType,
  type TableKey,
  type TransferItem,
  type TransferKey,
  type TransferProps,
  type TreeDataNode,
  type TreeKey,
} from "nui";
import { Scroll, signal, Text, View } from "nsh";
import type { DemoItemSpec } from "../../types";

interface BasicRecord extends TransferItem {
  key: string;
  title: string;
  description: string;
}

interface ChosenRecord extends BasicRecord {
  chosen: boolean;
}

interface DisabledRecord extends BasicRecord {
  disabled: boolean;
}

interface TableTransferRow extends Record<string, unknown> {
  key: string;
  title: string;
  description: string;
  tag: string;
  disabled?: boolean;
}

function createChosenMock(): { data: ChosenRecord[]; targets: string[] } {
  const data: ChosenRecord[] = [];
  const targets: string[] = [];
  for (let i = 0; i < 20; i += 1) {
    const item: ChosenRecord = {
      key: String(i),
      title: `content${i + 1}`,
      description: `description of content${i + 1}`,
      chosen: i % 2 === 0,
    };
    if (item.chosen) targets.push(item.key);
    data.push(item);
  }
  return { data, targets };
}

const BASIC_MOCK_DATA: BasicRecord[] = Array.from({ length: 20 }, (_, i) => ({
  key: String(i),
  title: `content${i + 1}`,
  description: `description of content${i + 1}`,
}));

const BASIC_INITIAL_TARGETS = BASIC_MOCK_DATA.filter((item) => Number(item.key) > 10).map(
  (item) => item.key,
);

const ONE_WAY_MOCK_DATA: DisabledRecord[] = Array.from({ length: 20 }, (_, i) => ({
  key: String(i),
  title: `content${i + 1}`,
  description: `description of content${i + 1}`,
  disabled: i % 3 < 1,
}));

const ONE_WAY_INITIAL_TARGETS = ONE_WAY_MOCK_DATA.filter((item) => Number(item.key) % 3 > 1).map(
  (item) => item.key,
);

const ACTIONS_MOCK_DATA: BasicRecord[] = Array.from({ length: 20 }, (_, i) => ({
  key: String(i),
  title: `Content ${i + 1}`,
  description: `Description ${i + 1}`,
}));

const ACTIONS_INITIAL_TARGETS = ACTIONS_MOCK_DATA.filter((item) => Number(item.key) > 10).map(
  (item) => item.key,
);

const MOCK_TAGS = ["cat", "dog", "bird"] as const;

const TABLE_TRANSFER_DATA: TableTransferRow[] = Array.from({ length: 20 }, (_, i) => ({
  key: String(i),
  title: `content${i + 1}`,
  description: `description of content${i + 1}`,
  tag: MOCK_TAGS[i % 3]!,
}));

const TREE_TRANSFER_DATA: TreeDataNode[] = [
  { key: "0-0", title: "0-0" },
  {
    key: "0-1",
    title: "0-1",
    children: [
      { key: "0-1-0", title: "0-1-0" },
      { key: "0-1-1", title: "0-1-1" },
    ],
  },
  { key: "0-2", title: "0-2" },
  { key: "0-3", title: "0-3" },
  { key: "0-4", title: "0-4" },
];

function flattenTree(list: TreeDataNode[] = [], result: TreeDataNode[] = []): TreeDataNode[] {
  for (const item of list) {
    result.push(item);
    if (item.children) {
      flattenTree(item.children, result);
    }
  }
  return result;
}

const TREE_TRANSFER_FLAT = flattenTree(TREE_TRANSFER_DATA).map((item) => ({
  key: String(item.key),
  title: String(item.title ?? item.key),
}));

function generateTransferTree(nodes: TreeDataNode[], movedKeys: Set<string>): TreeDataNode[] {
  return nodes.map(({ children, ...rest }) => ({
    ...rest,
    disabled: movedKeys.has(String(rest.key)),
    children: children ? generateTransferTree(children, movedKeys) : undefined,
  }));
}

const SELECT_ALL_MOCK_DATA: BasicRecord[] = Array.from({ length: 10 }, (_, i) => ({
  key: String(i),
  title: `content${i + 1}`,
  description: `description of content${i + 1}`,
}));

const SELECT_ALL_INITIAL_TARGETS = SELECT_ALL_MOCK_DATA.filter(
  (item) => Number(item.key) % 3 > 1,
).map((item) => item.key);

export const TRANSFER_DEMOS: DemoItemSpec[] = [
  {
    id: "transfer-demo-basic",
    title: {
      zh: "基本用法",
      en: "Basic",
    },
    description: {
      zh: "最基本的用法，展示了 `dataSource`、`targetKeys`、每行的渲染函数 `render` 以及回调函数 `change` `selectChange` `scroll` 的用法。",
      en: "The most basic usage of `Transfer` involves providing the source data and target keys arrays, plus the rendering and some callback functions.",
    },
    span: 2,
    code: `import { signal } from "nsh";
import { Transfer, type TransferKey } from "nui";

const targetKeys = signal<TransferKey[]>(initialTargetKeys);
const selectedKeys = signal<TransferKey[]>([]);

<Transfer
  targetKeys={targetKeys()}
  selectedKeys={selectedKeys()}
  dataSource={mockData}
  titles={["Source", "Target"]}
  render={(item) => item.title ?? ""}
  onChange={(nextTargetKeys, direction, moveKeys) => {
    console.log("targetKeys:", nextTargetKeys, "direction:", direction, "moveKeys:", moveKeys);
    targetKeys.set(nextTargetKeys);
  }}
  onSelectChange={(sourceSelectedKeys, targetSelectedKeys) => {
    selectedKeys.set([...sourceSelectedKeys, ...targetSelectedKeys]);
  }}
/>`,
    render: () => {
      const targetKeys = signal<TransferKey[]>(BASIC_INITIAL_TARGETS);
      const selectedKeys = signal<TransferKey[]>([]);
      return (
        <Transfer
          targetKeys={targetKeys()}
          selectedKeys={selectedKeys()}
          dataSource={BASIC_MOCK_DATA}
          titles={["Source", "Target"]}
          render={(item) => item.title ?? ""}
          onChange={(nextTargetKeys, direction, moveKeys) => {
            console.log("targetKeys:", nextTargetKeys);
            console.log("direction:", direction);
            console.log("moveKeys:", moveKeys);
            targetKeys.set(nextTargetKeys);
          }}
          onSelectChange={(sourceSelectedKeys, targetSelectedKeys) => {
            console.log("sourceSelectedKeys:", sourceSelectedKeys);
            console.log("targetSelectedKeys:", targetSelectedKeys);
            selectedKeys.set([...sourceSelectedKeys, ...targetSelectedKeys]);
          }}
        />
      );
    },
  },
  {
    id: "transfer-demo-oneWay",
    title: {
      zh: "单向样式",
      en: "One Way",
    },
    description: {
      zh: "通过 `oneWay` 将 Transfer 转为单向样式。",
      en: "Use `oneWay` to make Transfer the one way style.",
    },
    span: 2,
    code: `import { signal, View } from "nsh";
import { Switch, Transfer, type TransferKey } from "nui";

const targetKeys = signal<TransferKey[]>(oriTargetKeys);
const selectedKeys = signal<TransferKey[]>([]);
const disabled = signal(false);

<View style={{ gap: 16, alignItems: "flex-start" }}>
  <Transfer
    targetKeys={targetKeys()}
    selectedKeys={selectedKeys()}
    dataSource={mockData}
    titles={["Source", "Target"]}
    render={(item) => item.title ?? ""}
    disabled={disabled()}
    oneWay
    onChange={(next) => targetKeys.set(next)}
    onSelectChange={(src, tgt) => selectedKeys.set([...src, ...tgt])}
  />
  <Switch
    checked={disabled()}
    checkedChildren="disabled"
    unCheckedChildren="disabled"
    onChange={(checked) => disabled.set(Boolean(checked))}
  />
</View>`,
    render: () => {
      const targetKeys = signal<TransferKey[]>(ONE_WAY_INITIAL_TARGETS);
      const selectedKeys = signal<TransferKey[]>([]);
      const disabled = signal(false);
      return (
        <View style={{ gap: 16, alignItems: "flex-start" }}>
          <Transfer
            targetKeys={targetKeys()}
            selectedKeys={selectedKeys()}
            dataSource={ONE_WAY_MOCK_DATA}
            titles={["Source", "Target"]}
            render={(item) => item.title ?? ""}
            disabled={disabled()}
            oneWay
            onChange={(nextTargetKeys, direction, moveKeys) => {
              targetKeys.set(nextTargetKeys);
              console.log("targetKeys: ", nextTargetKeys);
              console.log("direction: ", direction);
              console.log("moveKeys: ", moveKeys);
            }}
            onSelectChange={(sourceSelectedKeys, targetSelectedKeys) => {
              selectedKeys.set([...sourceSelectedKeys, ...targetSelectedKeys]);
            }}
          />
          <Switch
            checked={disabled()}
            checkedChildren="disabled"
            unCheckedChildren="disabled"
            onChange={(checked) => disabled.set(Boolean(checked))}
          />
        </View>
      );
    },
  },
  {
    id: "transfer-demo-search",
    title: {
      zh: "带搜索框",
      en: "Search",
    },
    description: {
      zh: "带搜索框的穿梭框，可以自定义搜索函数。",
      en: "Transfer with a search box.",
    },
    span: 2,
    code: `import { signal } from "nsh";
import { Transfer, type TransferKey } from "nui";

const { data, targets } = createChosenMock();
const targetKeys = signal<TransferKey[]>(targets);

<Transfer
  targetKeys={targetKeys()}
  dataSource={data}
  showSearch
  filterOption={(inputValue, option) => String(option.description ?? "").includes(inputValue)}
  render={(item) => item.title ?? ""}
  onChange={(next) => targetKeys.set(next)}
  onSearch={(direction, value) => console.log("search:", direction, value)}
/>`,
    render: () => {
      const initial = createChosenMock();
      const targetKeys = signal<TransferKey[]>(initial.targets);
      return (
        <Transfer
          targetKeys={targetKeys()}
          dataSource={initial.data}
          showSearch
          filterOption={(inputValue, option) =>
            String(option.description ?? "").includes(inputValue)
          }
          render={(item) => item.title ?? ""}
          onChange={(next) => targetKeys.set(next)}
          onSearch={(direction, value) => console.log("search:", direction, value)}
        />
      );
    },
  },
  {
    id: "transfer-demo-advanced",
    title: {
      zh: "高级用法",
      en: "Advanced",
    },
    description: {
      zh: "穿梭框高级用法，可配置操作文案，可定制宽高，可对底部进行自定义渲染。",
      en: "Advanced Usage of Transfer. You can customize the labels of the transfer buttons, the width and height of the columns, and what should be displayed in the footer.",
    },
    span: 2,
    code: `import { signal, View } from "nsh";
import { Button, Transfer, type TransferKey } from "nui";

const mockData = signal<ChosenRecord[]>(initial.data);
const targetKeys = signal<TransferKey[]>(initial.targets);

const reload = () => {
  const next = createChosenMock();
  mockData.set(next.data);
  targetKeys.set(next.targets);
};

<Transfer
  targetKeys={targetKeys()}
  dataSource={mockData()}
  showSearch
  styles={{ section: { width: 250, height: 300 } }}
  actions={["to right", "to left"]}
  render={(item) => \`\${item.title}-\${item.description}\`}
  onChange={(next) => targetKeys.set(next)}
  footer={({ direction }) => (
    <View style={{ flexDirection: "row", justifyContent: direction === "left" ? "flex-start" : "flex-end" }}>
      <Button size="small" onPress={reload}>
        {direction === "left" ? "Left button reload" : "Right button reload"}
      </Button>
    </View>
  )}
/>`,
    render: () => {
      const initial = createChosenMock();
      const mockData = signal<ChosenRecord[]>(initial.data);
      const targetKeys = signal<TransferKey[]>(initial.targets);

      const reload = () => {
        const next = createChosenMock();
        mockData.set(next.data);
        targetKeys.set(next.targets);
      };

      return (
        <Transfer
          targetKeys={targetKeys()}
          dataSource={mockData()}
          showSearch
          styles={{ section: { width: 250, height: 300 } }}
          actions={["to right", "to left"]}
          render={(item) => `${item.title}-${item.description}`}
          onChange={(next) => targetKeys.set(next)}
          footer={({ direction }) => (
            <View
              style={{
                flexDirection: "row",
                justifyContent: direction === "left" ? "flex-start" : "flex-end",
              }}
            >
              <Button size="small" onPress={reload}>
                {direction === "left" ? "Left button reload" : "Right button reload"}
              </Button>
            </View>
          )}
        />
      );
    },
  },
  {
    id: "transfer-demo-custom-item",
    title: {
      zh: "自定义渲染",
      en: "Custom datasource",
    },
    description: {
      zh: "自定义渲染每一个 Transfer Item，可用于渲染复杂数据。",
      en: "Customize each Transfer Item, allowing you to render a complex datasource.",
    },
    span: 2,
    code: `import { signal, Text, View } from "nsh";
import { Transfer, type TransferKey } from "nui";

const initial = createChosenMock();
const targetKeys = signal<TransferKey[]>(initial.targets);

<Transfer
  targetKeys={targetKeys()}
  dataSource={initial.data}
  styles={{ section: { width: 300, height: 300 } }}
  render={(item) => ({
    label: (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        <Text>{\`\${item.title} - \${item.description}\`}</Text>
      </View>
    ),
    value: item.title ?? "",
  })}
  onChange={(next, direction, moveKeys) => {
    console.log(next, direction, moveKeys);
    targetKeys.set(next);
  }}
/>`,
    render: () => {
      const initial = createChosenMock();
      const targetKeys = signal<TransferKey[]>(initial.targets);
      return (
        <Transfer
          targetKeys={targetKeys()}
          dataSource={initial.data}
          styles={{ section: { width: 300, height: 300 } }}
          render={(item) => ({
            label: (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Text>{`${item.title} - ${item.description}`}</Text>
              </View>
            ),
            value: item.title ?? "",
          })}
          onChange={(next, direction, moveKeys) => {
            console.log(next, direction, moveKeys);
            targetKeys.set(next);
          }}
        />
      );
    },
  },
  {
    id: "transfer-demo-actions",
    title: {
      zh: "自定义操作",
      en: "Custom Actions",
    },
    description: {
      zh: "使用 `actions` 属性可以自定义操作按钮。 当 `actions` 传入字符串数组时，会使用默认的 Button 组件，并将字符串作为按钮文本。 当 `actions` 传入 VueNode 数组时，会直接使用这些元素作为操作按钮，这样你可以使用自定义的按钮组件，如本例中的带有加载状态的按钮。 注意： 1. 当使用自定义按钮时，Transfer 组件会自动处理按钮的禁用状态和点击事件。 2. 你可以在自定义按钮上添加 `disabled` 属性来控制按钮的禁用状态。 3. 你可以在自定义按钮上添加 `onClick` 事件处理函数，它会与 Transfer 组件的内部处理函数合并执行。",
      en: "You can customize operations with the `actions` prop. This example demonstrates how to customize actions, including handling disabled and loading states. When `actions` is an array of strings, it will use the default Button component and set the strings as button text. When `actions` is an array of Vue nodes, it will use these elements directly as action buttons, allowing you to use custom button components, such as buttons with loading state in this example. Note: 1. When using custom buttons, the Transfer component will automatically handle the button's disabled state and click events. 2. You can add a `disabled` property to your custom button to control its disabled state. 3. You can add an `onClick` event handler to your custom button, which will be merged with the Transfer component's internal handler.",
    },
    span: 2,
    code: `import { signal, Text, View } from "nsh";
import { Icon, message, Transfer, type TransferKey } from "nui";

const targetKeys = signal<TransferKey[]>(initialTargetKeys);
const selectedKeys = signal<TransferKey[]>([]);
const loadingRight = signal(false);
const loadingLeft = signal(false);

<Transfer
  targetKeys={targetKeys()}
  selectedKeys={selectedKeys()}
  dataSource={mockData}
  actions={[
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <Icon name={loadingRight() ? "loading" : "double-right"} spin={loadingRight()} size={12} />
      <Text>Move To Right</Text>
    </View>,
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <Icon name={loadingLeft() ? "loading" : "double-left"} spin={loadingLeft()} size={12} />
      <Text>Move To Left</Text>
    </View>,
  ]}
  render={(item) => item.title ?? ""}
  onChange={(next, direction, moveKeys) => {
    targetKeys.set(next);
    if (direction === "right") {
      loadingRight.set(true);
      setTimeout(() => {
        loadingRight.set(false);
        message.success(\`Successfully added \${moveKeys.length} items to the right\`);
      }, 1000);
    } else {
      loadingLeft.set(true);
      setTimeout(() => {
        loadingLeft.set(false);
        message.success(\`Successfully added \${moveKeys.length} items to the left\`);
      }, 1000);
    }
  }}
  onSelectChange={(src, tgt) => selectedKeys.set([...src, ...tgt])}
/>`,
    render: () => {
      const targetKeys = signal<TransferKey[]>(ACTIONS_INITIAL_TARGETS);
      const selectedKeys = signal<TransferKey[]>([]);
      const loadingRight = signal(false);
      const loadingLeft = signal(false);

      return (
        <Transfer
          targetKeys={targetKeys()}
          selectedKeys={selectedKeys()}
          dataSource={ACTIONS_MOCK_DATA}
          actions={[
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Icon
                name={loadingRight() ? "loading" : "double-right"}
                spin={loadingRight()}
                size={12}
              />
              <Text>Move To Right</Text>
            </View>,
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Icon
                name={loadingLeft() ? "loading" : "double-left"}
                spin={loadingLeft()}
                size={12}
              />
              <Text>Move To Left</Text>
            </View>,
          ]}
          render={(item) => item.title ?? ""}
          onChange={(next, direction, moveKeys) => {
            targetKeys.set(next);
            if (direction === "right") {
              loadingRight.set(true);
              setTimeout(() => {
                loadingRight.set(false);
                message.success(`Successfully added ${moveKeys.length} items to the right`);
              }, 1000);
            } else {
              loadingLeft.set(true);
              setTimeout(() => {
                loadingLeft.set(false);
                message.success(`Successfully added ${moveKeys.length} items to the left`);
              }, 1000);
            }
          }}
          onSelectChange={(src, tgt) => selectedKeys.set([...src, ...tgt])}
        />
      );
    },
  },
  {
    id: "transfer-demo-large-data",
    title: {
      zh: "分页",
      en: "Pagination",
    },
    description: {
      zh: "大数据下使用分页。",
      en: "Store a large amount of items with pagination.",
    },
    span: 2,
    code: `import { signal, View } from "nsh";
import { Switch, Transfer, type TransferKey } from "nui";

const oneWay = signal(false);
const targetKeys = signal<TransferKey[]>(initialTargets);

<View style={{ gap: 16, alignItems: "flex-start" }}>
  <Transfer
    targetKeys={targetKeys()}
    dataSource={largeData}
    render={(item) => item.title ?? ""}
    oneWay={oneWay()}
    pagination
    onChange={(next) => targetKeys.set(next)}
  />
  <Switch
    checked={oneWay()}
    checkedChildren="one way"
    unCheckedChildren="one way"
    onChange={(checked) => oneWay.set(Boolean(checked))}
  />
</View>`,
    render: () => {
      const largeData: ChosenRecord[] = [];
      const initialTargets: TransferKey[] = [];
      for (let i = 0; i < 2000; i += 1) {
        const item: ChosenRecord = {
          key: String(i),
          title: `content${i + 1}`,
          description: `description of content${i + 1}`,
          chosen: i % 2 === 0,
        };
        if (item.chosen) initialTargets.push(item.key);
        largeData.push(item);
      }

      const oneWay = signal(false);
      const targetKeys = signal<TransferKey[]>(initialTargets);

      return (
        <View style={{ gap: 16, alignItems: "flex-start" }}>
          <Transfer
            targetKeys={targetKeys()}
            dataSource={largeData}
            render={(item) => item.title ?? ""}
            oneWay={oneWay()}
            pagination
            onChange={(next, direction, moveKeys) => {
              console.log(next, direction, moveKeys);
              targetKeys.set(next);
            }}
          />
          <Switch
            checked={oneWay()}
            checkedChildren="one way"
            unCheckedChildren="one way"
            onChange={(checked) => oneWay.set(Boolean(checked))}
          />
        </View>
      );
    },
  },
  {
    id: "transfer-demo-table-transfer",
    title: {
      zh: "表格穿梭框",
      en: "Table Transfer",
    },
    description: {
      zh: "使用 Table 组件作为自定义渲染列表。",
      en: "Use the Table component as the customize render list.",
    },
    span: 2,
    code: `import { signal, Text, View } from "nsh";
import { Button, Input, Switch, Table, Tag } from "nui";

// Composed using Table + Tag + Input + Button + Switch matching Transfer layout
// Left/right panes filter rows independently and transfer selected keys between tables.`,
    render: () => {
      const { token } = useToken();
      const targetKeys = signal<string[]>([]);
      const leftSelected = signal<TableKey[]>([]);
      const rightSelected = signal<TableKey[]>([]);
      const leftQuery = signal("");
      const rightQuery = signal("");
      const disabled = signal(false);

      const columns: TableColumnsType<TableTransferRow> = [
        { title: "Name", dataIndex: "title", key: "title" },
        {
          title: "Tag",
          dataIndex: "tag",
          key: "tag",
          render: (val) => <Tag color="cyan">{String(val ?? "").toUpperCase()}</Tag>,
        },
        { title: "Description", dataIndex: "description", key: "description" },
      ];

      const filterRows = (rows: TableTransferRow[], query: string) => {
        const q = query.trim().toLowerCase();
        if (!q) return rows;
        return rows.filter((item) => item.title.toLowerCase().includes(q));
      };

      const leftRows = () => {
        const set = new Set(targetKeys());
        return filterRows(
          TABLE_TRANSFER_DATA.filter((item) => !set.has(item.key)),
          leftQuery(),
        );
      };

      const rightRows = () => {
        const set = new Set(targetKeys());
        return filterRows(
          TABLE_TRANSFER_DATA.filter((item) => set.has(item.key)),
          rightQuery(),
        );
      };

      const moveRight = () => {
        if (disabled() || leftSelected().length === 0) return;
        const moving = leftSelected().map(String);
        targetKeys.set(Array.from(new Set([...targetKeys(), ...moving])));
        leftSelected.set([]);
      };

      const moveLeft = () => {
        if (disabled() || rightSelected().length === 0) return;
        const removeSet = new Set(rightSelected().map(String));
        targetKeys.set(targetKeys().filter((k) => !removeSet.has(k)));
        rightSelected.set([]);
      };

      const renderPane = (dir: "left" | "right") => {
        const isLeft = dir === "left";
        const rows = isLeft ? leftRows : rightRows;
        const selected = isLeft ? leftSelected : rightSelected;
        const query = isLeft ? leftQuery : rightQuery;

        return (
          <View
            style={{
              flex: 1,
              minWidth: 320,
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: token().colorBorder,
              borderRadius: token().borderRadiusLG,
              backgroundColor: disabled()
                ? token().colorBgContainerDisabled
                : token().colorBgContainer,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                height: token().controlHeightLG,
                paddingHorizontal: 12,
                borderBottomWidth: 1,
                borderBottomColor: token().colorSplit,
              }}
            >
              <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                {selected().length > 0
                  ? `${selected().length}/${rows().length} items`
                  : `${rows().length} items`}
              </Text>
              <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                {isLeft ? "Source" : "Target"}
              </Text>
            </View>
            <View style={{ padding: 12 }}>
              <Input
                value={query()}
                disabled={disabled()}
                allowClear
                placeholder="Search here"
                prefix={<Icon name="search" size={12} color={token().colorTextQuaternary} />}
                onChange={(e) => query.set(e.value)}
              />
            </View>
            <View style={{ paddingHorizontal: 8, paddingBottom: 8 }}>
              <Table<TableTransferRow>
                size="small"
                rowKey="key"
                columns={columns}
                dataSource={rows()}
                pagination={{ pageSize: 10, showSizeChanger: false, hideOnSinglePage: false }}
                rowSelection={{
                  selectedRowKeys: selected(),
                  getCheckboxProps: (record) => ({
                    disabled: disabled() || Boolean(record.disabled),
                  }),
                  onChange: (keys) => selected.set(keys),
                  selections: [SELECTION_ALL, SELECTION_INVERT, SELECTION_NONE],
                }}
                onRow={(record) => ({
                  onClick: () => {
                    if (disabled() || record.disabled) return;
                    const cur = new Set(selected());
                    if (cur.has(record.key)) cur.delete(record.key);
                    else cur.add(record.key);
                    selected.set(Array.from(cur));
                  },
                  style: { cursor: disabled() || record.disabled ? "not-allowed" : "pointer" },
                })}
              />
            </View>
          </View>
        );
      };

      return (
        <View style={{ gap: 12, width: "100%" }}>
          <View style={{ flexDirection: "row", alignItems: "stretch", gap: 8, width: "100%", flexWrap: "wrap" }}>
            {renderPane("left")}
            <View style={{ justifyContent: "center", alignItems: "center", gap: 4 }}>
              <Button
                type="primary"
                size="small"
                disabled={disabled() || leftSelected().length === 0}
                icon={<Icon name="right" size={12} />}
                onPress={moveRight}
              />
              <Button
                type="primary"
                size="small"
                disabled={disabled() || rightSelected().length === 0}
                icon={<Icon name="left" size={12} />}
                onPress={moveLeft}
              />
            </View>
            {renderPane("right")}
          </View>
          <Space align="center">
            <Switch
              checked={disabled()}
              checkedChildren="disabled"
              unCheckedChildren="disabled"
              onChange={(checked) => disabled.set(Boolean(checked))}
            />
          </Space>
        </View>
      );
    },
  },
  {
    id: "transfer-demo-tree-transfer",
    title: {
      zh: "树形穿梭框",
      en: "Tree Transfer",
    },
    description: {
      zh: "使用 Tree 组件作为自定义渲染列表。",
      en: "Customize the render list with a Tree component.",
    },
    span: 2,
    code: `import { signal, Text, View } from "nsh";
import { Button, Checkbox, Icon, Tree, type TreeKey } from "nui";

// Composed using Tree (checkable + checkStrictly) on the left and a selectable list on the right.`,
    render: () => {
      const { token } = useToken();
      const targetKeys = signal<string[]>([]);
      const leftSelected = signal<string[]>([]);
      const rightSelected = signal<string[]>([]);

      const toggleLeftKey = (key: TreeKey) => {
        const k = String(key);
        if (targetKeys().includes(k)) return;
        const cur = new Set(leftSelected());
        if (cur.has(k)) cur.delete(k);
        else cur.add(k);
        leftSelected.set(Array.from(cur));
      };

      const toggleRightKey = (key: string) => {
        const cur = new Set(rightSelected());
        if (cur.has(key)) cur.delete(key);
        else cur.add(key);
        rightSelected.set(Array.from(cur));
      };

      const moveRight = () => {
        if (leftSelected().length === 0) return;
        targetKeys.set(Array.from(new Set([...targetKeys(), ...leftSelected()])));
        leftSelected.set([]);
      };

      const moveLeft = () => {
        if (rightSelected().length === 0) return;
        const removeSet = new Set(rightSelected());
        targetKeys.set(targetKeys().filter((k) => !removeSet.has(k)));
        rightSelected.set([]);
      };

      const targetItems = () => {
        const set = new Set(targetKeys());
        return TREE_TRANSFER_FLAT.filter((item) => set.has(item.key));
      };

      return (
        <View style={{ flexDirection: "row", alignItems: "stretch", gap: 8, width: "100%" }}>
          <View
            style={{
              flex: 1,
              minHeight: 220,
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: token().colorBorder,
              borderRadius: token().borderRadiusLG,
              backgroundColor: token().colorBgContainer,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                height: token().controlHeightLG,
                paddingHorizontal: 12,
                borderBottomWidth: 1,
                borderBottomColor: token().colorSplit,
              }}
            >
              <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                {leftSelected().length > 0
                  ? `${leftSelected().length}/${TREE_TRANSFER_FLAT.length - targetKeys().length} items`
                  : `${TREE_TRANSFER_FLAT.length - targetKeys().length} items`}
              </Text>
              <Text style={{ fontSize: token().fontSize, color: token().colorText }}>Source</Text>
            </View>
            <View style={{ padding: 8 }}>
              <Tree
                blockNode
                checkable
                checkStrictly
                defaultExpandAll
                checkedKeys={[...leftSelected(), ...targetKeys()]}
                treeData={generateTransferTree(TREE_TRANSFER_DATA, new Set(targetKeys()))}
                onCheck={(_, info) => toggleLeftKey(info.node.key)}
                onSelect={(_, info) => toggleLeftKey(info.node.key)}
              />
            </View>
          </View>

          <View style={{ justifyContent: "center", alignItems: "center", gap: 4 }}>
            <Button
              type="primary"
              size="small"
              disabled={leftSelected().length === 0}
              icon={<Icon name="right" size={12} />}
              onPress={moveRight}
            />
            <Button
              type="primary"
              size="small"
              disabled={rightSelected().length === 0}
              icon={<Icon name="left" size={12} />}
              onPress={moveLeft}
            />
          </View>

          <View
            style={{
              flex: 1,
              minHeight: 220,
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: token().colorBorder,
              borderRadius: token().borderRadiusLG,
              backgroundColor: token().colorBgContainer,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                height: token().controlHeightLG,
                paddingHorizontal: 12,
                borderBottomWidth: 1,
                borderBottomColor: token().colorSplit,
              }}
            >
              <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                {rightSelected().length > 0
                  ? `${rightSelected().length}/${targetItems().length} items`
                  : `${targetItems().length} items`}
              </Text>
              <Text style={{ fontSize: token().fontSize, color: token().colorText }}>Target</Text>
            </View>
            <Scroll style={{ flex: 1, paddingVertical: 4 }}>
              <If
                when={targetItems().length > 0}
                else={
                  <View style={{ padding: 24, alignItems: "center" }}>
                    <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextDescription }}>
                      No data
                    </Text>
                  </View>
                }
              >
                <Each of={targetItems()} key={(item) => item.key}>
                  {(item) => (
                    <View
                      onPress={() => toggleRightKey(item().key)}
                      hoverStyle={{ backgroundColor: token().controlItemBgHover }}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        gap: 8,
                        backgroundColor: rightSelected().includes(item().key)
                          ? token().controlItemBgActive
                          : "transparent",
                        cursor: "pointer",
                      }}
                    >
                      <Checkbox
                        checked={rightSelected().includes(item().key)}
                        onChange={() => toggleRightKey(item().key)}
                      />
                      <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                        {item().title}
                      </Text>
                    </View>
                  )}
                </Each>
              </If>
            </Scroll>
          </View>
        </View>
      );
    },
  },
  {
    id: "transfer-demo-status",
    title: {
      zh: "状态",
      en: "Status",
    },
    description: {
      zh: "使用 `status` 为 Transfer 添加状态，可选 `error` 或者 `warning`。",
      en: "Add status to Transfer with `status`, which could be `error` or `warning`.",
    },
    span: 2,
    code: `import { Flex, Transfer } from "nui";

<Flex vertical gap="middle">
  <Transfer dataSource={[]} status="error" />
  <Transfer dataSource={[]} status="warning" showSearch />
</Flex>`,
    render: () => (
      <Flex vertical gap="middle">
        <Transfer dataSource={[]} status="error" />
        <Transfer dataSource={[]} status="warning" showSearch />
      </Flex>
    ),
  },
  {
    id: "transfer-demo-style-class",
    title: {
      zh: "语义化样式",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Transfers 的语义化结构样式。",
      en: "You can customize the semantic dom style of Transfers by passing objects/functions through `classes` and `styles`.",
    },
    span: 2,
    code: `import { signal } from "nsh";
import { Flex, Transfer, type TransferKey, type TransferProps } from "nui";

const targetKeysError = signal<TransferKey[]>(initialTargetKeys);
const targetKeysWarning = signal<TransferKey[]>(initialTargetKeys);

const classes: TransferProps["classes"] = {
  section: "transfer-demo-section",
  header: "transfer-demo-header",
  actions: "transfer-demo-actions",
};

const stylesObject: TransferProps["styles"] = {
  section: { backgroundColor: "rgba(250, 250, 250, 0.5)" },
  header: { backgroundColor: "rgba(22, 119, 255, 0.08)" },
  actions: { backgroundColor: "rgba(255, 242, 232, 0.6)", borderRadius: 6, padding: 4 },
};

const stylesFn: TransferProps["styles"] = (info) => {
  if (info.props.status === "warning") {
    return {
      section: { backgroundColor: "rgba(246, 255, 237, 0.6)", borderColor: "#b7eb8f" },
      header: { borderBottomColor: "#b7eb8f" },
    };
  }
  return {};
};

<Flex vertical gap="large" style={{ width: "100%" }}>
  <Transfer targetKeys={targetKeysError()} dataSource={mockData} render={(item) => item.title ?? ""} status="error" classes={classes} styles={stylesObject} onChange={(next) => targetKeysError.set(next)} />
  <Transfer targetKeys={targetKeysWarning()} dataSource={mockData} render={(item) => item.title ?? ""} status="warning" classes={classes} styles={stylesFn} onChange={(next) => targetKeysWarning.set(next)} />
</Flex>`,
    render: () => {
      const targetKeysError = signal<TransferKey[]>(BASIC_INITIAL_TARGETS);
      const targetKeysWarning = signal<TransferKey[]>(BASIC_INITIAL_TARGETS);

      const classes: TransferProps<BasicRecord>["classes"] = {
        section: "transfer-demo-section",
        header: "transfer-demo-header",
        actions: "transfer-demo-actions",
      };

      const stylesObject: TransferProps<BasicRecord>["styles"] = {
        section: { backgroundColor: "rgba(250, 250, 250, 0.5)" },
        header: { backgroundColor: "rgba(22, 119, 255, 0.08)" },
        actions: { backgroundColor: "rgba(255, 242, 232, 0.6)", borderRadius: 6, padding: 4 },
      };

      const stylesFn: TransferProps<BasicRecord>["styles"] = (info) => {
        if (info.props.status === "warning") {
          return {
            section: {
              backgroundColor: "rgba(246, 255, 237, 0.6)",
              borderColor: "#b7eb8f",
            },
            header: { borderBottomColor: "#b7eb8f" },
          };
        }
        return {};
      };

      return (
        <Flex vertical gap="large" style={{ width: "100%" }}>
          <Transfer
            targetKeys={targetKeysError()}
            dataSource={BASIC_MOCK_DATA}
            render={(item) => item.title ?? ""}
            status="error"
            classes={classes}
            styles={stylesObject}
            onChange={(next) => targetKeysError.set(next)}
          />
          <Transfer
            targetKeys={targetKeysWarning()}
            dataSource={BASIC_MOCK_DATA}
            render={(item) => item.title ?? ""}
            status="warning"
            classes={classes}
            styles={stylesFn}
            onChange={(next) => targetKeysWarning.set(next)}
          />
        </Flex>
      );
    },
  },
  {
    id: "transfer-demo-custom-select-all-labels",
    title: {
      zh: "自定义全选文案",
      en: "Custom Select All Labels",
    },
    description: {
      zh: "自定义穿梭框全选按钮的文字。",
      en: "Custom the labels for select all checkboxes.",
    },
    span: 2,
    code: `import { signal } from "nsh";
import { Transfer, type TransferKey } from "nui";

const targetKeys = signal<TransferKey[]>(oriTargetKeys);
const targetSelected = signal<TransferKey[]>([]);

<Transfer
  targetKeys={targetKeys()}
  dataSource={mockData}
  render={(item) => item.title ?? ""}
  titles={["Select All", \`\${targetSelected().length}/\${targetKeys().length}\`]}
  onChange={(next) => targetKeys.set(next)}
  onSelectChange={(_src, tgt) => targetSelected.set(tgt)}
/>`,
    render: () => {
      const targetKeys = signal<TransferKey[]>(SELECT_ALL_INITIAL_TARGETS);
      const targetSelected = signal<TransferKey[]>([]);

      return (
        <Transfer
          targetKeys={targetKeys()}
          dataSource={SELECT_ALL_MOCK_DATA}
          render={(item) => item.title ?? ""}
          titles={["Select All", `${targetSelected().length}/${targetKeys().length}`]}
          onChange={(next) => targetKeys.set(next)}
          onSelectChange={(_src, tgt) => targetSelected.set(tgt)}
        />
      );
    },
  },
];
