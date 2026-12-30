import {
  Flex,
  Icon,
  RadioButton,
  RadioGroup,
  Space,
  Switch,
  TreeSelect,
  useToken,
  type AntdPlacement,
  type TreeKey,
  type TreeSelectDataNode,
  type TreeSelectProps,
  type TreeSelectValue,
} from "nui";
import { signal, Text, View } from "nsh";
import type { DemoItemSpec } from "../../types";

const BASIC_TREE_DATA: TreeSelectDataNode[] = [
  {
    value: "parent 1",
    title: "parent 1",
    children: [
      {
        value: "parent 1-0",
        title: "parent 1-0",
        children: [
          { value: "leaf1", title: "leaf1" },
          { value: "leaf2", title: "leaf2" },
          { value: "leaf3", title: "leaf3" },
          { value: "leaf4", title: "leaf4" },
          { value: "leaf5", title: "leaf5" },
          { value: "leaf6", title: "leaf6" },
        ],
      },
      {
        value: "parent 1-1",
        title: "parent 1-1",
        children: [{ value: "leaf11", title: "leaf11" }],
      },
    ],
  },
];

const MULTIPLE_TREE_DATA: TreeSelectDataNode[] = [
  {
    value: "parent 1",
    title: "parent 1",
    children: [
      {
        value: "parent 1-0",
        title: "parent 1-0",
        children: [
          { value: "leaf1", title: "my leaf" },
          { value: "leaf2", title: "your leaf" },
        ],
      },
      {
        value: "parent 1-1",
        title: "parent 1-1",
        children: [{ value: "sss", title: "sss" }],
      },
    ],
  },
];

const SIMPLE_JSON_TREE_DATA: TreeSelectDataNode[] = [
  {
    title: "Node1",
    value: "0-0",
    children: [
      { title: "Child Node1", value: "0-0-1" },
      { title: "Child Node2", value: "0-0-2" },
    ],
  },
  {
    title: "Node2",
    value: "0-1",
  },
];

const CHECKABLE_TREE_DATA: TreeSelectDataNode[] = [
  {
    title: "Node1",
    value: "0-0",
    key: "0-0",
    children: [{ title: "Child Node1", value: "0-0-0", key: "0-0-0" }],
  },
  {
    title: "Node2",
    value: "0-1",
    key: "0-1",
    children: [
      { title: "Child Node3", value: "0-1-0", key: "0-1-0" },
      { title: "Child Node4", value: "0-1-1", key: "0-1-1" },
      { title: "Child Node5", value: "0-1-2", key: "0-1-2" },
    ],
  },
];

const TREE_LINE_DATA: TreeSelectDataNode[] = [
  {
    value: "parent 1",
    title: "parent 1",
    children: [
      {
        value: "parent 1-0",
        title: "parent 1-0",
        children: [
          { value: "leaf1", title: "leaf1" },
          { value: "leaf2", title: "leaf2" },
        ],
      },
      {
        value: "parent 1-1",
        title: "parent 1-1",
        children: [{ value: "sss", title: "sss" }],
      },
    ],
  },
];

const PLACEMENT_TREE_DATA: TreeSelectDataNode[] = [
  {
    value: "parent 1",
    title: "parent 1",
    children: [
      {
        value: "parent 1-0",
        title: "parent 1-0",
        children: [
          { value: "leaf1", title: "leaf1" },
          { value: "leaf2", title: "leaf2" },
        ],
      },
      {
        value: "parent 1-1",
        title: "parent 1-1",
        children: [{ value: "leaf3", title: "leaf3" }],
      },
    ],
  },
];

const MAX_COUNT_TREE_DATA: TreeSelectDataNode[] = [
  {
    title: "Parent 1",
    value: "parent1",
    children: [
      { title: "Child 1-1", value: "child1-1" },
      { title: "Child 1-2", value: "child1-2" },
    ],
  },
  {
    title: "Parent 2",
    value: "parent2",
    children: [
      { title: "Child 2-1", value: "child2-1" },
      { title: "Child 2-2", value: "child2-2" },
    ],
  },
];

const MAX_COUNT_NO_EFFECT_DATA: TreeSelectDataNode[] = [
  {
    title: "Node1",
    value: "0-0",
    key: "0-0",
    children: [
      { title: "Child Node1", value: "0-0-1", key: "0-0-1" },
      { title: "Child Node2", value: "0-0-2", key: "0-0-2" },
    ],
  },
  {
    title: "Node2",
    value: "0-1",
    key: "0-1",
    children: [
      { title: "Child Node3", value: "0-1-1", key: "0-1-1" },
      { title: "Child Node4", value: "0-1-2", key: "0-1-2" },
    ],
  },
];

function appendChildrenByKey(
  nodes: TreeSelectDataNode[],
  targetKey: TreeKey,
  newChildren: TreeSelectDataNode[],
): TreeSelectDataNode[] {
  return nodes.map((node) => {
    if (node.value === targetKey) {
      return { ...node, children: newChildren };
    }
    if (node.children && node.children.length > 0) {
      return { ...node, children: appendChildrenByKey(node.children, targetKey, newChildren) };
    }
    return node;
  });
}

function applyLeafLimit(
  nodes: TreeSelectDataNode[],
  selectedSet: Set<TreeKey>,
  atLimit: boolean,
): TreeSelectDataNode[] {
  return nodes.map((node) => {
    if (node.children && node.children.length > 0) {
      return {
        ...node,
        disableCheckbox: atLimit && !node.children.some((c) => c.value !== undefined && selectedSet.has(c.value)),
        children: applyLeafLimit(node.children, selectedSet, atLimit),
      };
    }
    const isSelected = node.value !== undefined && selectedSet.has(node.value);
    return {
      ...node,
      disabled: atLimit && !isSelected,
    };
  });
}

export const TREE_SELECT_DEMOS: DemoItemSpec[] = [
  {
    id: "tree-select-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "最简单的用法。",
      en: "The most basic usage.",
    },
    code: `import { signal, Text, View } from "nsh";
import { TreeSelect, type TreeSelectValue } from "nui";

const value = signal<TreeSelectValue>(undefined);

<View style={{ gap: 8, width: "100%" }}>
  <TreeSelect
    value={value()}
    treeData={treeData}
    style={{ width: "100%" }}
    popupStyle={{ maxHeight: 400 }}
    placeholder="Please select"
    allowClear
    treeDefaultExpandAll
    onChange={(next) => value.set(next)}
    treeTitleRender={(item) =>
      item.value === "leaf11" ? (
        <Text style={{ fontWeight: "700", color: "#08c" }}>leaf11</Text>
      ) : (
        <Text>{item.title}</Text>
      )
    }
  />
  {value() !== undefined ? <Text>{String(value())}</Text> : null}
</View>`,
    render: () => {
      const value = signal<TreeSelectValue>(undefined);
      const { token } = useToken();
      return (
        <View style={{ gap: 8, width: "100%" }}>
          <TreeSelect
            value={value()}
            treeData={BASIC_TREE_DATA}
            style={{ width: "100%" }}
            popupStyle={{ maxHeight: 400 }}
            placeholder="Please select"
            allowClear
            treeDefaultExpandAll
            onChange={(next) => value.set(next)}
            treeTitleRender={(item) =>
              item.value === "leaf11" ? (
                <Text style={{ fontSize: token().fontSize, fontWeight: "700", color: "#08c" }}>
                  leaf11
                </Text>
              ) : (
                <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                  {String(item.title ?? "")}
                </Text>
              )
            }
          />
          <If when={value() !== undefined}>
            <Text style={{ fontSize: token().fontSize, color: token().colorTextSecondary }}>
              {String(value())}
            </Text>
          </If>
        </View>
      );
    },
  },
  {
    id: "tree-select-demo-multiple",
    title: {
      zh: "多选",
      en: "Multiple Selection",
    },
    description: {
      zh: "多选的树选择。",
      en: "Multiple selection usage.",
    },
    code: `import { signal, Text } from "nsh";
import { TreeSelect, type TreeSelectValue } from "nui";

const value = signal<TreeSelectValue>([]);

<TreeSelect
  value={value()}
  showSearch
  style={{ width: "100%" }}
  popupStyle={{ maxHeight: 400 }}
  placeholder="Please select"
  allowClear
  multiple
  treeDefaultExpandAll
  treeData={treeData}
  onChange={(next) => {
    value.set(next);
    console.log(next);
  }}
  treeTitleRender={(item) =>
    item.value === "sss" ? (
      <Text style={{ fontWeight: "700", color: "#08c" }}>sss</Text>
    ) : (
      <Text>{item.title}</Text>
    )
  }
/>`,
    render: () => {
      const value = signal<TreeSelectValue>([]);
      const { token } = useToken();
      return (
        <TreeSelect
          value={value()}
          showSearch
          style={{ width: "100%" }}
          popupStyle={{ maxHeight: 400 }}
          placeholder="Please select"
          allowClear
          multiple
          treeDefaultExpandAll
          treeData={MULTIPLE_TREE_DATA}
          onChange={(next) => {
            value.set(next);
            console.log(next);
          }}
          treeTitleRender={(item) =>
            item.value === "sss" ? (
              <Text style={{ fontSize: token().fontSize, fontWeight: "700", color: "#08c" }}>
                sss
              </Text>
            ) : (
              <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                {String(item.title ?? "")}
              </Text>
            )
          }
        />
      );
    },
  },
  {
    id: "tree-select-demo-treeData",
    title: {
      zh: "从数据直接生成",
      en: "Generate from tree data",
    },
    description: {
      zh: "使用 `treeData` 把 JSON 数据直接生成树结构。",
      en: "The tree structure can be populated using `treeData` property. This is a quick and easy way to provide the tree content.",
    },
    code: `import { signal } from "nsh";
import { TreeSelect, type TreeSelectValue } from "nui";

const value = signal<TreeSelectValue>(undefined);

<TreeSelect
  value={value()}
  style={{ width: "100%" }}
  popupStyle={{ maxHeight: 400 }}
  treeData={treeData}
  placeholder="Please select"
  treeDefaultExpandAll
  onChange={(next) => {
    value.set(next);
    console.log(next);
  }}
/>`,
    render: () => {
      const value = signal<TreeSelectValue>(undefined);
      return (
        <TreeSelect
          value={value()}
          style={{ width: "100%" }}
          popupStyle={{ maxHeight: 400 }}
          treeData={SIMPLE_JSON_TREE_DATA}
          placeholder="Please select"
          treeDefaultExpandAll
          onChange={(next) => {
            value.set(next);
            console.log(next);
          }}
        />
      );
    },
  },
  {
    id: "tree-select-demo-checkable",
    title: {
      zh: "可勾选",
      en: "Checkable",
    },
    description: {
      zh: "使用勾选框实现多选功能。",
      en: "Multiple and checkable.",
    },
    code: `import { signal } from "nsh";
import { TreeSelect, type TreeSelectValue } from "nui";

const value = signal<TreeSelectValue>(["0-0-0"]);

<TreeSelect
  value={value()}
  treeData={treeData}
  treeCheckable
  showCheckedStrategy={TreeSelect.SHOW_PARENT}
  placeholder="Please select"
  style={{ width: "100%" }}
  onChange={(next) => {
    value.set(next);
    console.log("onChange", next);
  }}
/>`,
    render: () => {
      const value = signal<TreeSelectValue>(["0-0-0"]);
      return (
        <TreeSelect
          value={value()}
          treeData={CHECKABLE_TREE_DATA}
          treeCheckable
          showCheckedStrategy={TreeSelect.SHOW_PARENT}
          placeholder="Please select"
          style={{ width: "100%" }}
          onChange={(next) => {
            value.set(next);
            console.log("onChange", next);
          }}
        />
      );
    },
  },
  {
    id: "tree-select-demo-async",
    title: {
      zh: "异步加载",
      en: "Asynchronous loading",
    },
    description: {
      zh: "异步加载树节点。",
      en: "Asynchronous loading tree node.",
    },
    code: `import { signal } from "nsh";
import { TreeSelect, type TreeKey, type TreeSelectDataNode, type TreeSelectValue } from "nui";

const value = signal<TreeSelectValue>(undefined);
const expandedKeys = signal<TreeKey[]>([]);
const loadedKeys = new Set<TreeKey>();
const loadingKeys = new Set<TreeKey>();

const genNode = (isLeaf = false): TreeSelectDataNode => {
  const random = Math.random().toString(36).substring(2, 6);
  return {
    value: random,
    title: isLeaf ? "Tree Node" : "Expand to load",
    isLeaf,
  };
};

const treeData = signal<TreeSelectDataNode[]>([
  { value: "1", title: "Expand to load", isLeaf: false },
  { value: "2", title: "Expand to load", isLeaf: false },
  { value: "3", title: "Tree Node", isLeaf: true },
]);

const handleExpand = (keys: TreeKey[]) => {
  expandedKeys.set(keys);
  for (const key of keys) {
    if (loadedKeys.has(key) || loadingKeys.has(key)) continue;
    loadingKeys.add(key);
    setTimeout(() => {
      loadingKeys.delete(key);
      loadedKeys.add(key);
      treeData.set(
        appendChildrenByKey(treeData(), key, [genNode(false), genNode(true), genNode(true)]),
      );
    }, 300);
  }
};

<TreeSelect
  value={value()}
  treeData={treeData()}
  treeExpandedKeys={expandedKeys()}
  style={{ width: "100%" }}
  popupStyle={{ maxHeight: 400 }}
  placeholder="Please select"
  onTreeExpand={handleExpand}
  onChange={(next) => value.set(next)}
/>`,
    render: () => {
      const value = signal<TreeSelectValue>(undefined);
      const expandedKeys = signal<TreeKey[]>([]);
      const loadedKeys = new Set<TreeKey>();
      const loadingKeys = new Set<TreeKey>();

      const genNode = (isLeaf = false): TreeSelectDataNode => {
        const random = Math.random().toString(36).substring(2, 6);
        return {
          value: random,
          title: isLeaf ? "Tree Node" : "Expand to load",
          isLeaf,
        };
      };

      const treeData = signal<TreeSelectDataNode[]>([
        { value: "1", title: "Expand to load", isLeaf: false },
        { value: "2", title: "Expand to load", isLeaf: false },
        { value: "3", title: "Tree Node", isLeaf: true },
      ]);

      const handleExpand = (keys: TreeKey[]) => {
        expandedKeys.set(keys);
        for (const key of keys) {
          if (loadedKeys.has(key) || loadingKeys.has(key)) continue;
          loadingKeys.add(key);
          setTimeout(() => {
            loadingKeys.delete(key);
            loadedKeys.add(key);
            treeData.set(
              appendChildrenByKey(treeData(), key, [
                genNode(false),
                genNode(true),
                genNode(true),
              ]),
            );
          }, 300);
        }
      };

      return (
        <TreeSelect
          value={value()}
          treeData={treeData()}
          treeExpandedKeys={expandedKeys()}
          style={{ width: "100%" }}
          popupStyle={{ maxHeight: 400 }}
          placeholder="Please select"
          onTreeExpand={handleExpand}
          onChange={(next) => {
            value.set(next);
            console.log(next);
          }}
        />
      );
    },
  },
  {
    id: "tree-select-demo-treeLine",
    title: {
      zh: "线性样式",
      en: "Show Tree Line",
    },
    description: {
      zh: "通过 `treeLine` 配置线性样式。",
      en: "Use `treeLine` to show the line style.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Icon, Space, Switch, TreeSelect } from "nui";

const treeLine = signal(true);
const showLeafIcon = signal(false);
const showIcon = signal(false);

<Space vertical>
  <Switch checked={showIcon()} checkedChildren="showIcon" unCheckedChildren="showIcon" onChange={(v) => showIcon.set(Boolean(v))} />
  <Switch checked={treeLine()} checkedChildren="treeLine" unCheckedChildren="treeLine" onChange={(v) => treeLine.set(Boolean(v))} />
  <Switch checked={showLeafIcon()} disabled={!treeLine()} checkedChildren="showLeafIcon" unCheckedChildren="showLeafIcon" onChange={(v) => showLeafIcon.set(Boolean(v))} />
  <TreeSelect
    treeLine={treeLine() ? { showLeafIcon: showLeafIcon() } : false}
    style={{ width: 300 }}
    treeData={treeData}
    treeTitleRender={(node) => (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        {showIcon() ? <Icon name="calendar" size={13} /> : null}
        <Text>{String(node.title ?? "")}</Text>
      </View>
    )}
  />
</Space>`,
    render: () => {
      const { token } = useToken();
      const treeLine = signal(true);
      const showLeafIcon = signal(false);
      const showIcon = signal(false);
      return (
        <Space vertical>
          <Switch
            checked={showIcon()}
            checkedChildren="showIcon"
            unCheckedChildren="showIcon"
            onChange={(v) => showIcon.set(Boolean(v))}
          />
          <Switch
            checked={treeLine()}
            checkedChildren="treeLine"
            unCheckedChildren="treeLine"
            onChange={(v) => treeLine.set(Boolean(v))}
          />
          <Switch
            checked={showLeafIcon()}
            disabled={!treeLine()}
            checkedChildren="showLeafIcon"
            unCheckedChildren="showLeafIcon"
            onChange={(v) => showLeafIcon.set(Boolean(v))}
          />
          <TreeSelect
            treeLine={treeLine() ? { showLeafIcon: showLeafIcon() } : false}
            style={{ width: 300 }}
            treeData={TREE_LINE_DATA}
            treeTitleRender={(node) => (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <If when={showIcon()}>
                  <Icon name="calendar" size={13} color={token().colorTextSecondary} />
                </If>
                <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                  {String(node.title ?? "")}
                </Text>
              </View>
            )}
          />
        </Space>
      );
    },
  },
  {
    id: "tree-select-demo-placement",
    title: {
      zh: "弹出位置",
      en: "Placement",
    },
    description: {
      zh: "可以通过 `placement` 手动指定弹出的位置。",
      en: "You can manually specify the position of the popup via `placement`.",
    },
    code: `import { signal } from "nsh";
import { Flex, RadioButton, RadioGroup, TreeSelect, type AntdPlacement, type TreeSelectValue } from "nui";

const placement = signal<AntdPlacement>("topLeft");
const value = signal<TreeSelectValue>(undefined);

<Flex vertical gap="middle" align="flex-start">
  <RadioGroup value={placement()} onChange={(val) => placement.set(val as AntdPlacement)}>
    <RadioButton value="topLeft">topLeft</RadioButton>
    <RadioButton value="topRight">topRight</RadioButton>
    <RadioButton value="bottomLeft">bottomLeft</RadioButton>
    <RadioButton value="bottomRight">bottomRight</RadioButton>
  </RadioGroup>
  <TreeSelect
    value={value()}
    showSearch
    popupStyle={{ maxHeight: 400, minWidth: 300 }}
    placeholder="Please select"
    popupMatchSelectWidth={false}
    placement={placement()}
    allowClear
    treeDefaultExpandAll
    treeData={treeData}
    onChange={(next) => value.set(next)}
  />
</Flex>`,
    render: () => {
      const placement = signal<AntdPlacement>("topLeft");
      const value = signal<TreeSelectValue>(undefined);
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
          <TreeSelect
            value={value()}
            showSearch
            popupStyle={{ maxHeight: 400, minWidth: 300 }}
            placeholder="Please select"
            popupMatchSelectWidth={false}
            placement={placement()}
            allowClear
            treeDefaultExpandAll
            treeData={PLACEMENT_TREE_DATA}
            onChange={(next) => value.set(next)}
          />
        </Flex>
      );
    },
  },
  {
    id: "tree-select-demo-variant",
    title: {
      zh: "形态变体",
      en: "Variants",
    },
    description: {
      zh: "TreeSelect 形态变体，可选 `outlined` `filled` `borderless` `underlined` 四种形态。",
      en: "Variants of TreeSelect, there are four variants: `outlined` `filled` `borderless` and `underlined`.",
    },
    code: `import { Flex, TreeSelect } from "nui";

<Flex vertical gap="middle" style={{ width: "100%" }}>
  <TreeSelect style={{ width: "100%" }} placeholder="Please select" variant="borderless" />
  <TreeSelect style={{ width: "100%" }} placeholder="Please select" variant="filled" />
  <TreeSelect style={{ width: "100%" }} placeholder="Please select" variant="outlined" />
  <TreeSelect style={{ width: "100%" }} placeholder="Please select" variant="underlined" />
</Flex>`,
    render: () => (
      <Flex vertical gap="middle" style={{ width: "100%" }}>
        <TreeSelect style={{ width: "100%" }} placeholder="Please select" variant="borderless" />
        <TreeSelect style={{ width: "100%" }} placeholder="Please select" variant="filled" />
        <TreeSelect style={{ width: "100%" }} placeholder="Please select" variant="outlined" />
        <TreeSelect style={{ width: "100%" }} placeholder="Please select" variant="underlined" />
      </Flex>
    ),
  },
  {
    id: "tree-select-demo-status",
    title: {
      zh: "状态",
      en: "Status",
    },
    description: {
      zh: "使用 `status` 为 TreeSelect 添加状态，可选 `error` 或者 `warning`。",
      en: "Add status to TreeSelect with `status`, which could be `error` or `warning`.",
    },
    code: `import { Space, TreeSelect } from "nui";

<Space vertical style={{ width: "100%" }}>
  <TreeSelect status="error" style={{ width: "100%" }} placeholder="Error" />
  <TreeSelect status="warning" style={{ width: "100%" }} multiple placeholder="Warning multiple" />
</Space>`,
    render: () => (
      <Space vertical style={{ width: "100%" }}>
        <TreeSelect status="error" style={{ width: "100%" }} placeholder="Error" />
        <TreeSelect
          status="warning"
          style={{ width: "100%" }}
          multiple
          placeholder="Warning multiple"
        />
      </Space>
    ),
  },
  {
    id: "tree-select-demo-maxCount",
    title: {
      zh: "最大选中数量",
      en: "Max Count",
    },
    description: {
      zh: "你可以通过设置 `maxCount` 约束最多可选中的数量，当超出限制时会变成禁止选中状态。",
      en: "You can set the `maxCount` prop to control the max number of items can be selected. When the limit is exceeded, the options will become disabled.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Icon, TreeSelect, type TreeKey } from "nui";

const MAX_COUNT = 3;
const value = signal<TreeKey[]>(["child1-1"]);

<TreeSelect
  value={value()}
  treeData={limitedTreeData()}
  multiple
  treeCheckable
  style={{ width: "100%" }}
  showCheckedStrategy={TreeSelect.SHOW_CHILD}
  placeholder="Please select"
  onChange={(next) => {
    const arr = Array.isArray(next) ? (next as TreeKey[]) : [];
    value.set(arr.slice(0, MAX_COUNT));
  }}
  suffix={
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <Text>{\`\${value().length} / \${MAX_COUNT}\`}</Text>
      <Icon name="down" size={12} />
    </View>
  }
/>`,
    render: () => {
      const MAX_COUNT = 3;
      const { token } = useToken();
      const value = signal<TreeKey[]>(["child1-1"]);
      const limitedTreeData = () =>
        applyLeafLimit(
          MAX_COUNT_TREE_DATA,
          new Set(value()),
          value().length >= MAX_COUNT,
        );
      return (
        <TreeSelect
          value={value()}
          treeData={limitedTreeData()}
          multiple
          treeCheckable
          style={{ width: "100%" }}
          showCheckedStrategy={TreeSelect.SHOW_CHILD}
          placeholder="Please select"
          onChange={(next) => {
            const arr = Array.isArray(next) ? (next as TreeKey[]) : [];
            value.set(arr.slice(0, MAX_COUNT));
          }}
          suffix={
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
                {`${value().length} / ${MAX_COUNT}`}
              </Text>
              <Icon name="down" size={12} color={token().colorTextQuaternary} />
            </View>
          }
        />
      );
    },
  },
  {
    id: "tree-select-demo-maxCountNoEffect",
    title: {
      zh: "最大选中数量不生效",
      en: "Max Count no effect",
    },
    description: {
      zh: "当 `showCheckedStrategy='SHOW_PARENT'` 或 `showCheckedStrategy='SHOW_ALL'` 且 `treeCheckStrictly=false` 时，`maxCount` 就不会生效。",
      en: "When `showCheckedStrategy=SHOW_PARENT` or `showCheckedStrategy=SHOW_ALL` and `treeCheckStrictly=false`, `maxCount` will not take effect.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Icon, TreeSelect, type TreeKey } from "nui";

const MAX_COUNT = 2;
const value = signal<TreeKey[]>([]);

<TreeSelect
  value={value()}
  treeCheckable
  showCheckedStrategy={TreeSelect.SHOW_PARENT}
  placeholder="please select"
  style={{ width: "100%" }}
  treeData={treeData}
  onChange={(next) => value.set(Array.isArray(next) ? (next as TreeKey[]) : [])}
  suffix={
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <Text>{\`\${value().length} / \${MAX_COUNT}\`}</Text>
      <Icon name="down" size={12} />
    </View>
  }
/>`,
    render: () => {
      const MAX_COUNT = 2;
      const { token } = useToken();
      const value = signal<TreeKey[]>([]);
      return (
        <TreeSelect
          value={value()}
          treeCheckable
          showCheckedStrategy={TreeSelect.SHOW_PARENT}
          placeholder="please select"
          style={{ width: "100%" }}
          treeData={MAX_COUNT_NO_EFFECT_DATA}
          onChange={(next) => value.set(Array.isArray(next) ? (next as TreeKey[]) : [])}
          suffix={
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
                {`${value().length} / ${MAX_COUNT}`}
              </Text>
              <Icon name="down" size={12} color={token().colorTextQuaternary} />
            </View>
          }
        />
      );
    },
  },
  {
    id: "tree-select-demo-suffix",
    title: {
      zh: "前后缀",
      en: "Prefix and Suffix",
    },
    description: {
      zh: "自定义前缀 `prefix` 和后缀 `suffix`。",
      en: "Custom `prefix` and `suffix`.",
    },
    code: `import { signal } from "nsh";
import { Flex, Icon, TreeSelect, type TreeSelectValue } from "nui";

const value = signal<TreeSelectValue>(undefined);

<Flex vertical gap="middle" style={{ width: "100%" }}>
  <TreeSelect
    value={value()}
    showSearch
    style={{ width: "100%" }}
    popupStyle={{ maxHeight: 400 }}
    placeholder="Please select"
    allowClear
    treeDefaultExpandAll
    treeData={treeData}
    suffix={<Icon name="smile" size={14} />}
    onChange={(next) => value.set(next)}
  />
  <TreeSelect
    value={value()}
    showSearch
    prefix="Prefix"
    style={{ width: "100%" }}
    popupStyle={{ maxHeight: 400 }}
    placeholder="Please select"
    allowClear
    treeDefaultExpandAll
    treeData={treeData}
    onChange={(next) => value.set(next)}
  />
</Flex>`,
    render: () => {
      const value = signal<TreeSelectValue>(undefined);
      const { token } = useToken();
      return (
        <Flex vertical gap="middle" style={{ width: "100%" }}>
          <TreeSelect
            value={value()}
            showSearch
            style={{ width: "100%" }}
            popupStyle={{ maxHeight: 400 }}
            placeholder="Please select"
            allowClear
            treeDefaultExpandAll
            treeData={MULTIPLE_TREE_DATA}
            suffix={<Icon name="smile" size={14} color={token().colorTextQuaternary} />}
            onChange={(next) => {
              value.set(next);
              console.log(next);
            }}
          />
          <TreeSelect
            value={value()}
            showSearch
            prefix="Prefix"
            style={{ width: "100%" }}
            popupStyle={{ maxHeight: 400 }}
            placeholder="Please select"
            allowClear
            treeDefaultExpandAll
            treeData={MULTIPLE_TREE_DATA}
            onChange={(next) => {
              value.set(next);
              console.log(next);
            }}
          />
        </Flex>
      );
    },
  },
  {
    id: "tree-select-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 TreeSelect 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of TreeSelect by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Flex, TreeSelect, type TreeSelectProps } from "nui";

const classes: TreeSelectProps["classes"] = {
  root: "custom-tree-select",
};

const stylesObject: TreeSelectProps["styles"] = {
  root: { width: 300, borderRadius: 6 },
  suffix: { opacity: 0.8 },
};

const stylesFn: TreeSelectProps["styles"] = (info) => {
  if (info.props.size === "middle" || info.props.size === "medium") {
    return {
      root: {
        width: 300,
        borderRadius: 6,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: "#722ed1",
      },
    };
  }
  return {};
};

<Flex vertical gap="large">
  <TreeSelect
    treeData={treeData}
    classes={classes}
    styles={stylesObject}
    popupStyle={{ borderWidth: 1, borderStyle: "solid", borderColor: "#1890ff" }}
    placeholder="Object"
  />
  <TreeSelect
    treeData={treeData}
    classes={classes}
    styles={stylesFn}
    placeholder="Function"
    size="medium"
  />
</Flex>`,
    render: () => {
      const classes: TreeSelectProps["classes"] = {
        root: "custom-tree-select",
      };
      const stylesObject: TreeSelectProps["styles"] = {
        root: { width: 300, borderRadius: 6 },
        suffix: { opacity: 0.8 },
      };
      const stylesFn: TreeSelectProps["styles"] = (info) => {
        if (info.props.size === "middle" || info.props.size === "medium") {
          return {
            root: {
              width: 300,
              borderRadius: 6,
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: "#722ed1",
            },
          };
        }
        return {};
      };
      return (
        <Flex vertical gap="large" align="flex-start">
          <TreeSelect
            treeData={PLACEMENT_TREE_DATA}
            classes={classes}
            styles={stylesObject}
            popupStyle={{ borderWidth: 1, borderStyle: "solid", borderColor: "#1890ff" }}
            placeholder="Object"
          />
          <TreeSelect
            treeData={PLACEMENT_TREE_DATA}
            classes={classes}
            styles={stylesFn}
            placeholder="Function"
            size="medium"
          />
        </Flex>
      );
    },
  },
];
