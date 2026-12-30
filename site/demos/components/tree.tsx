import { computed, signal, Text, View } from "nsh";
import {
  Button,
  DirectoryTree,
  Flex,
  Icon,
  InputSearch,
  Select,
  Space,
  Switch,
  Tooltip,
  Tree,
  useToken,
  type DataNode,
  type TreeDataNode,
  type TreeKey,
  type TreeProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const MEH_SVG = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><line x1="8" y1="15" x2="16" y2="15"/><circle cx="9" cy="10" r="0.8" fill="currentColor"/><circle cx="15" cy="10" r="0.8" fill="currentColor"/></svg>`;

const FROWN_SVG = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 16a4 4 0 0 1 7 0"/><circle cx="9" cy="10" r="0.8" fill="currentColor"/><circle cx="15" cy="10" r="0.8" fill="currentColor"/></svg>`;

const FROWN_FILLED_SVG = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><circle cx="12" cy="12" r="10"/><circle cx="9" cy="10" r="1.2" fill="#fff"/><circle cx="15" cy="10" r="1.2" fill="#fff"/><path d="M8.5 16a4 4 0 0 1 7 0" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`;

function generateSampleTree(x = 3, y = 2, z = 1): TreeDataNode[] {
  const root: TreeDataNode[] = [];
  const gen = (level: number, preKey: string, tns: TreeDataNode[]) => {
    const children: string[] = [];
    for (let i = 0; i < x; i++) {
      const key = `${preKey}-${i}`;
      tns.push({ title: key, key });
      if (i < y) children.push(key);
    }
    if (level < 0) return tns;
    const nextLevel = level - 1;
    children.forEach((key, index) => {
      tns[index]!.children = [];
      gen(nextLevel, key, tns[index]!.children!);
    });
    return tns;
  };
  return gen(z, "0", root);
}

function getNodePath(tree: TreeDataNode[], targetKey: TreeKey): TreeKey[] {
  for (const node of tree) {
    if (node.key === targetKey) return [node.key];
    if (node.children) {
      const sub = getNodePath(node.children, targetKey);
      if (sub.length > 0) return [node.key, ...sub];
    }
  }
  return [];
}

function cloneTree(list: TreeDataNode[]): TreeDataNode[] {
  return list.map((node) => ({
    ...node,
    children: node.children ? cloneTree(node.children) : undefined,
  }));
}

export const TREE_DEMOS: DemoItemSpec[] = [
  {
    id: "tree-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "最简单的用法，展示可勾选，可选中，禁用，默认展开等功能。",
      en: "The most basic usage, tell you how to use checkable, selectable, disabled, defaultExpandKeys, and etc.",
    },
    code: `import { signal, Text } from "nsh";
import { Tree, type TreeDataNode, type TreeKey } from "nui";

const expandedKeys = signal<TreeKey[]>(["0-0-0", "0-0-1"]);
const selectedKeys = signal<TreeKey[]>(["0-0-1"]);
const checkedKeys = signal<TreeKey[]>(["0-0-0", "0-0-1"]);

<Tree
  checkable
  expandedKeys={expandedKeys()}
  selectedKeys={selectedKeys()}
  checkedKeys={checkedKeys()}
  treeData={treeData}
  onExpand={(keys) => expandedKeys.set(keys)}
  onSelect={(keys) => selectedKeys.set(keys)}
  onCheck={(keys) => checkedKeys.set(Array.isArray(keys) ? keys : keys.checked)}
  titleRender={(node) =>
    node.key === "0-0-1-0"
      ? <Text style={{ color: "#1677ff" }}>{String(node.title)}</Text>
      : <Text>{String(node.title)}</Text>
  }
/>`,
    render: () => {
      const { token } = useToken();
      const treeData: TreeDataNode[] = [
        {
          title: "parent 1",
          key: "0-0",
          children: [
            {
              title: "parent 1-0",
              key: "0-0-0",
              disabled: true,
              children: [
                { title: "leaf", key: "0-0-0-0", disableCheckbox: true },
                { title: "leaf", key: "0-0-0-1" },
              ],
            },
            {
              title: "parent 1-1",
              key: "0-0-1",
              children: [{ title: "sss", key: "0-0-1-0" }],
            },
          ],
        },
      ];
      const expandedKeys = signal<TreeKey[]>(["0-0-0", "0-0-1"]);
      const selectedKeys = signal<TreeKey[]>(["0-0-1"]);
      const checkedKeys = signal<TreeKey[]>(["0-0-0", "0-0-1"]);

      return (
        <Tree
          checkable
          expandedKeys={expandedKeys()}
          selectedKeys={selectedKeys()}
          checkedKeys={checkedKeys()}
          treeData={treeData}
          onExpand={(keys) => expandedKeys.set(keys)}
          onSelect={(keys, info) => {
            selectedKeys.set(keys);
            console.log("selected", keys, info);
          }}
          onCheck={(keys, info) => {
            checkedKeys.set(Array.isArray(keys) ? keys : keys.checked);
            console.log("onCheck", keys, info);
          }}
          titleRender={(node) => (
            <Text
              style={{
                fontSize: token().fontSize,
                color:
                  node.key === "0-0-1-0"
                    ? "#1677ff"
                    : node.disabled
                      ? token().colorTextDisabled
                      : token().colorText,
              }}
            >
              {String(node.title ?? "")}
            </Text>
          )}
        />
      );
    },
  },
  {
    id: "tree-demo-basic-controlled",
    title: {
      zh: "受控操作示例",
      en: "Controlled Tree",
    },
    description: {
      zh: "受控操作示例",
      en: "Controlled mode lets parent nodes reflect the status of child nodes more intelligently.",
    },
    code: `const expandedKeys = signal<TreeKey[]>(["0-0-0", "0-0-1"]);
const checkedKeys = signal<TreeKey[]>(["0-0-0"]);
const selectedKeys = signal<TreeKey[]>([]);
const autoExpandParent = signal(true);

<Tree
  checkable
  expandedKeys={expandedKeys()}
  autoExpandParent={autoExpandParent()}
  checkedKeys={checkedKeys()}
  selectedKeys={selectedKeys()}
  treeData={treeData}
  onExpand={(keys) => { expandedKeys.set(keys); autoExpandParent.set(false); }}
  onCheck={(keys) => checkedKeys.set(Array.isArray(keys) ? keys : keys.checked)}
  onSelect={(keys) => selectedKeys.set(keys)}
/>`,
    render: () => {
      const treeData: TreeDataNode[] = [
        {
          title: "0-0",
          key: "0-0",
          children: [
            {
              title: "0-0-0",
              key: "0-0-0",
              children: [
                { title: "0-0-0-0", key: "0-0-0-0" },
                { title: "0-0-0-1", key: "0-0-0-1" },
                { title: "0-0-0-2", key: "0-0-0-2" },
              ],
            },
            {
              title: "0-0-1",
              key: "0-0-1",
              children: [
                { title: "0-0-1-0", key: "0-0-1-0" },
                { title: "0-0-1-1", key: "0-0-1-1" },
                { title: "0-0-1-2", key: "0-0-1-2" },
              ],
            },
            { title: "0-0-2", key: "0-0-2" },
          ],
        },
        {
          title: "0-1",
          key: "0-1",
          children: [
            { title: "0-1-0-0", key: "0-1-0-0" },
            { title: "0-1-0-1", key: "0-1-0-1" },
            { title: "0-1-0-2", key: "0-1-0-2" },
          ],
        },
        { title: "0-2", key: "0-2" },
      ];

      const expandedKeys = signal<TreeKey[]>(["0-0-0", "0-0-1"]);
      const checkedKeys = signal<TreeKey[]>(["0-0-0"]);
      const selectedKeys = signal<TreeKey[]>([]);
      const autoExpandParent = signal(true);

      return (
        <Tree
          checkable
          expandedKeys={expandedKeys()}
          autoExpandParent={autoExpandParent()}
          checkedKeys={checkedKeys()}
          selectedKeys={selectedKeys()}
          treeData={treeData}
          onExpand={(keys) => {
            expandedKeys.set(keys);
            autoExpandParent.set(false);
          }}
          onCheck={(keys) => {
            checkedKeys.set(Array.isArray(keys) ? keys : keys.checked);
          }}
          onSelect={(keys) => {
            selectedKeys.set(keys);
          }}
        />
      );
    },
  },
  {
    id: "tree-demo-draggable",
    title: {
      zh: "拖动示例",
      en: "draggable",
    },
    description: {
      zh: "将节点拖拽到其他节点内部或前后。",
      en: "Drag treeNode to insert after the other treeNode or insert into the other parent TreeNode.",
    },
    code: `// NSH adaptation: Tree doesn't expose HTML5 draggable/onDrop yet.
// Select any node and use Move Up / Move Down / Nest / Outdent controls to reorder nodes.`,
    render: () => {
      const { token } = useToken();
      const gData = signal<TreeDataNode[]>(generateSampleTree(3, 2, 1));
      const expandedKeys = signal<TreeKey[]>(["0-0", "0-0-0", "0-0-0-0"]);
      const selectedKeys = signal<TreeKey[]>(["0-0-0"]);

      const findNodeContext = (
        list: TreeDataNode[],
        key: TreeKey,
        parent: TreeDataNode | null = null,
      ): { list: TreeDataNode[]; index: number; parent: TreeDataNode | null } | null => {
        for (let i = 0; i < list.length; i++) {
          if (list[i]!.key === key) return { list, index: i, parent };
          if (list[i]!.children) {
            const found = findNodeContext(list[i]!.children!, key, list[i]!);
            if (found) return found;
          }
        }
        return null;
      };

      const mutateSelected = (action: "up" | "down" | "nest" | "outdent") => {
        const key = selectedKeys()[0];
        if (key === undefined) return;
        const next = cloneTree(gData());
        const ctx = findNodeContext(next, key);
        if (!ctx) return;

        if (action === "up" && ctx.index > 0) {
          const [moved] = ctx.list.splice(ctx.index, 1);
          if (moved) ctx.list.splice(ctx.index - 1, 0, moved);
        } else if (action === "down" && ctx.index < ctx.list.length - 1) {
          const [moved] = ctx.list.splice(ctx.index, 1);
          if (moved) ctx.list.splice(ctx.index + 1, 0, moved);
        } else if (action === "nest" && ctx.index > 0) {
          const target = ctx.list[ctx.index - 1]!;
          const [moved] = ctx.list.splice(ctx.index, 1);
          if (moved) {
            target.children = target.children ?? [];
            target.children.push(moved);
            if (!expandedKeys().includes(target.key)) {
              expandedKeys.update((prev) => [...prev, target.key]);
            }
          }
        } else if (action === "outdent" && ctx.parent) {
          const pCtx = findNodeContext(next, ctx.parent.key);
          if (pCtx) {
            const [moved] = ctx.list.splice(ctx.index, 1);
            if (moved) pCtx.list.splice(pCtx.index + 1, 0, moved);
          }
        }
        gData.set(next);
      };

      return (
        <View style={{ gap: 10 }}>
          <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
            NSH adaptation: drag-and-drop API is replaced with interactive reorder buttons for the selected node.
          </Text>
          <Space wrap size={6}>
            <Button size="small" onPress={() => mutateSelected("up")}>
              Move Up
            </Button>
            <Button size="small" onPress={() => mutateSelected("down")}>
              Move Down
            </Button>
            <Button size="small" onPress={() => mutateSelected("nest")}>
              Nest Into Prev
            </Button>
            <Button size="small" onPress={() => mutateSelected("outdent")}>
              Outdent
            </Button>
          </Space>
          <Tree
            blockNode
            expandedKeys={expandedKeys()}
            selectedKeys={selectedKeys()}
            treeData={gData()}
            onExpand={(keys) => expandedKeys.set(keys)}
            onSelect={(keys) => selectedKeys.set(keys)}
          />
        </View>
      );
    },
  },
  {
    id: "tree-demo-dynamic",
    title: {
      zh: "异步数据加载",
      en: "load data asynchronously",
    },
    description: {
      zh: "点击展开节点，动态加载数据。",
      en: "To load data asynchronously when click to expand a treeNode.",
    },
    code: `const initTreeData: TreeDataNode[] = [
  { title: "Expand to load", key: "0" },
  { title: "Expand to load", key: "1" },
  { title: "Tree Node", key: "2", isLeaf: true },
];
const treeData = signal(initTreeData);

const loadData = ({ key, children }: DataNode) =>
  new Promise<void>((resolve) => {
    if (children) { resolve(); return; }
    setTimeout(() => {
      treeData.update((prev) => updateTreeData(prev, key, [
        { title: "Child Node", key: \`\${key}-0\` },
        { title: "Child Node", key: \`\${key}-1\` },
      ]));
      resolve();
    }, 1000);
  });

<Tree loadData={loadData} treeData={treeData()} />`,
    render: () => {
      const initTreeData: TreeDataNode[] = [
        { title: "Expand to load", key: "0" },
        { title: "Expand to load", key: "1" },
        { title: "Tree Node", key: "2", isLeaf: true },
      ];

      const updateTreeData = (
        list: TreeDataNode[],
        key: TreeKey,
        children: TreeDataNode[],
      ): TreeDataNode[] =>
        list.map((node) => {
          if (node.key === key) return { ...node, children };
          if (node.children) {
            return { ...node, children: updateTreeData(node.children, key, children) };
          }
          return node;
        });

      const treeData = signal<TreeDataNode[]>(initTreeData);

      const loadData: TreeProps["loadData"] = ({ key, children }) =>
        new Promise<void>((resolve) => {
          if (children) {
            resolve();
            return;
          }
          setTimeout(() => {
            treeData.update((prev) =>
              updateTreeData(prev, key, [
                { title: "Child Node", key: `${String(key)}-0` },
                { title: "Child Node", key: `${String(key)}-1` },
              ]),
            );
            resolve();
          }, 1000);
        });

      return <Tree loadData={loadData} treeData={treeData()} />;
    },
  },
  {
    id: "tree-demo-search",
    title: {
      zh: "可搜索",
      en: "Searchable",
    },
    description: {
      zh: "可搜索的树。",
      en: "Searchable Tree.",
    },
    code: `import { computed, signal, Text, View } from "nsh";
import { InputSearch, Tree } from "nui";

const searchValue = signal("");
// Highlights matching substring in #f50 and auto-expands parent nodes.`,
    render: () => {
      const { token } = useToken();
      const defaultData = generateSampleTree(3, 2, 1);
      const dataList: Array<{ key: TreeKey; title: string }> = [];
      const generateList = (data: TreeDataNode[]) => {
        for (const node of data) {
          dataList.push({ key: node.key, title: String(node.key) });
          if (node.children) generateList(node.children);
        }
      };
      generateList(defaultData);

      const getParentKey = (key: TreeKey, tree: TreeDataNode[]): TreeKey | undefined => {
        let parentKey: TreeKey | undefined;
        for (const node of tree) {
          if (node.children) {
            if (node.children.some((item) => item.key === key)) {
              parentKey = node.key;
            } else {
              const found = getParentKey(key, node.children);
              if (found !== undefined) parentKey = found;
            }
          }
        }
        return parentKey;
      };

      const expandedKeys = signal<TreeKey[]>([]);
      const searchValue = signal("");
      const autoExpandParent = signal(true);

      const onSearchChange = (value: string) => {
        searchValue.set(value);
        if (!value) {
          expandedKeys.set([]);
          autoExpandParent.set(true);
          return;
        }
        const matchedParents = dataList
          .map((item) => (item.title.includes(value) ? getParentKey(item.key, defaultData) : undefined))
          .filter((item, i, self): item is TreeKey => item !== undefined && self.indexOf(item) === i);
        expandedKeys.set(matchedParents);
        autoExpandParent.set(true);
      };

      const treeData = computed<TreeDataNode[]>(() => {
        const kw = searchValue();
        const loop = (data: TreeDataNode[]): TreeDataNode[] =>
          data.map((item) => {
            const strTitle = String(item.title ?? "");
            const idx = kw ? strTitle.indexOf(kw) : -1;
            const titleNode =
              idx > -1 ? (
                <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                  {strTitle.substring(0, idx)}
                  <Text style={{ color: "#f50" }}>{kw}</Text>
                  {strTitle.slice(idx + kw.length)}
                </Text>
              ) : (
                strTitle
              );
            if (item.children) {
              return { title: titleNode, key: item.key, children: loop(item.children) };
            }
            return { title: titleNode, key: item.key };
          });
        return loop(defaultData);
      });

      return (
        <View style={{ gap: 8 }}>
          <InputSearch
            value={searchValue()}
            placeholder="Search"
            allowClear
            onChange={(e) => onSearchChange(e.value)}
            onSearch={(val) => onSearchChange(val)}
          />
          <Tree
            expandedKeys={expandedKeys()}
            autoExpandParent={autoExpandParent()}
            treeData={treeData()}
            onExpand={(keys) => {
              expandedKeys.set(keys);
              autoExpandParent.set(false);
            }}
          />
        </View>
      );
    },
  },
  {
    id: "tree-demo-line",
    title: {
      zh: "连接线",
      en: "Tree with line",
    },
    description: {
      zh: "节点之间带连接线的树，常用于文件目录结构展示。使用 `showLine` 开启，可以用 `switcherIcon` 修改默认图标。",
      en: "Tree with connected line between nodes, turn on by `showLine`, customize the preset icon by `switcherIcon`.",
    },
    code: `const showLine = signal(true);
const showIcon = signal(false);
const leafSelectVal = signal<"true" | "false" | "custom">("true");

<Tree
  expandedKeys={expandedKeys()}
  showLine={showLine() ? { showLeafIcon: ... } : false}
  showIcon={showIcon()}
  treeData={treeData}
/>`,
    render: () => {
      const { token } = useToken();
      const treeData: TreeDataNode[] = [
        {
          title: "parent 1",
          key: "0-0",
          icon: <Icon name="file-text" size={14} />,
          children: [
            {
              title: "parent 1-0",
              key: "0-0-0",
              icon: <Icon name="file-text" size={14} />,
              children: [
                { title: "leaf", key: "0-0-0-0", icon: <Icon name="file-text" size={14} /> },
                { key: "0-0-0-1", icon: <Icon name="file-text" size={14} /> },
                { title: "leaf", key: "0-0-0-2", icon: <Icon name="file-text" size={14} /> },
              ],
            },
            {
              title: "parent 1-1",
              key: "0-0-1",
              icon: <Icon name="file-text" size={14} />,
              children: [
                { title: "leaf", key: "0-0-1-0", icon: <Icon name="file-text" size={14} /> },
              ],
            },
            {
              title: "parent 1-2",
              key: "0-0-2",
              icon: <Icon name="file-text" size={14} />,
              children: [
                { title: "leaf", key: "0-0-2-0", icon: <Icon name="file-text" size={14} /> },
                { title: "leaf", key: "0-0-2-1", icon: <Icon name="edit" size={14} /> },
              ],
            },
          ],
        },
        {
          title: "parent 2",
          key: "0-1",
          icon: <Icon name="file-text" size={14} />,
          children: [
            {
              title: "parent 2-0",
              key: "0-1-0",
              icon: <Icon name="file-text" size={14} />,
              children: [
                { title: "leaf", key: "0-1-0-0", icon: <Icon name="file-text" size={14} /> },
                { title: "leaf", key: "0-1-0-1", icon: <Icon name="file-text" size={14} /> },
              ],
            },
          ],
        },
      ];

      const showLine = signal(true);
      const showIcon = signal(false);
      const leafSelectVal = signal<"true" | "false" | "custom">("true");
      const expandedKeys = signal<TreeKey[]>(["0-0-0"]);

      const showLineConfig = () => {
        if (!showLine()) return false;
        const mode = leafSelectVal();
        if (mode === "custom") return { showLeafIcon: <Icon name="check" size={12} /> };
        return { showLeafIcon: mode === "true" };
      };

      return (
        <View style={{ gap: 16 }}>
          <View style={{ gap: 10 }}>
            <Space align="center">
              <Text style={{ fontSize: 13, color: token().colorText }}>showLine:</Text>
              <Switch checked={showLine()} onChange={(v) => showLine.set(Boolean(v))} />
            </Space>
            <Space align="center">
              <Text style={{ fontSize: 13, color: token().colorText }}>showIcon:</Text>
              <Switch checked={showIcon()} onChange={(v) => showIcon.set(Boolean(v))} />
            </Space>
            <Space align="center">
              <Text style={{ fontSize: 13, color: token().colorText }}>showLeafIcon:</Text>
              <Select
                value={leafSelectVal()}
                style={{ width: 140 }}
                options={[
                  { label: "True", value: "true" },
                  { label: "False", value: "false" },
                  { label: "Custom icon", value: "custom" },
                ]}
                onChange={(val) => leafSelectVal.set(val as "true" | "false" | "custom")}
              />
            </Space>
          </View>
          <Tree
            expandedKeys={expandedKeys()}
            showLine={showLineConfig()}
            showIcon={showIcon()}
            treeData={treeData}
            onExpand={(keys) => expandedKeys.set(keys)}
            titleRender={(node) => {
              if (node.key === "0-0-0-1") {
                return (
                  <View>
                    <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                      multiple line title
                    </Text>
                    <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                      multiple line title
                    </Text>
                  </View>
                );
              }
              return (
                <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                  {String(node.title ?? "")}
                </Text>
              );
            }}
          />
        </View>
      );
    },
  },
  {
    id: "tree-demo-customized-icon",
    title: {
      zh: "自定义图标",
      en: "Customize Icon",
    },
    description: {
      zh: "可以针对不同的节点定制图标。",
      en: "You can customize icons for different nodes.",
    },
    code: `<Tree
  selectedKeys={selectedKeys()}
  onSelect={(keys) => selectedKeys.set(keys)}
  showIcon
  defaultExpandAll
  switcherIcon={<Icon name="down" size={12} />}
  treeData={treeData}
/>`,
    render: () => {
      const treeData: TreeDataNode[] = [
        {
          title: "parent 1",
          key: "0-0",
          icon: <Icon name="smile" size={14} />,
          children: [
            { title: "leaf", key: "0-0-0", icon: <Icon svg={MEH_SVG} size={14} /> },
            {
              title: "leaf",
              key: "0-0-1",
              icon: ({ selected }) => (
                <Icon svg={selected ? FROWN_FILLED_SVG : FROWN_SVG} size={14} />
              ),
            },
          ],
        },
      ];
      const selectedKeys = signal<TreeKey[]>(["0-0-0"]);

      return (
        <Tree
          selectedKeys={selectedKeys()}
          onSelect={(keys) => selectedKeys.set(keys)}
          showIcon
          defaultExpandAll
          switcherIcon={<Icon name="down" size={12} />}
          treeData={treeData}
        />
      );
    },
  },
  {
    id: "tree-demo-directory",
    title: {
      zh: "目录",
      en: "directory",
    },
    description: {
      zh: "内置的目录树，`multiple` 模式支持 `ctrl(Windows)` / `command(Mac)` 复选。",
      en: "Built-in directory tree. `multiple` support `ctrl(Windows)` / `command(Mac)` selection.",
    },
    code: `import { DirectoryTree } from "nui";

<DirectoryTree
  multiple
  defaultExpandAll
  treeData={treeData}
  onSelect={(keys, info) => console.log("Trigger Select", keys, info)}
  onExpand={(keys, info) => console.log("Trigger Expand", keys, info)}
/>`,
    render: () => {
      const treeData: TreeDataNode[] = [
        {
          title: "parent 0",
          key: "0-0",
          children: [
            { title: "leaf 0-0", key: "0-0-0", isLeaf: true },
            { title: "leaf 0-1", key: "0-0-1", isLeaf: true },
          ],
        },
        {
          title: "parent 1",
          key: "0-1",
          children: [
            { title: "leaf 1-0", key: "0-1-0", isLeaf: true },
            { title: "leaf 1-1", key: "0-1-1", isLeaf: true },
          ],
        },
      ];

      return (
        <DirectoryTree
          multiple
          defaultExpandAll
          treeData={treeData}
          onSelect={(keys, info) => console.log("Trigger Select", keys, info)}
          onExpand={(keys, info) => console.log("Trigger Expand", keys, info)}
        />
      );
    },
  },
  {
    id: "tree-demo-switcher-icon",
    title: {
      zh: "自定义展开/折叠图标",
      en: "Customize collapse/expand icon",
    },
    description: {
      zh: "自定义展开/折叠图标。",
      en: "customize collapse/expand icon of tree node",
    },
    code: `<Tree
  expandedKeys={expandedKeys()}
  onExpand={(keys) => expandedKeys.set(keys)}
  showLine
  switcherIcon={<Icon name="down" size={12} />}
  treeData={treeData}
/>`,
    render: () => {
      const treeData: TreeDataNode[] = [
        {
          title: "parent 1",
          key: "0-0",
          children: [
            {
              title: "parent 1-0",
              key: "0-0-0",
              children: [
                { title: "leaf", key: "0-0-0-0" },
                { title: "leaf", key: "0-0-0-1" },
                { title: "leaf", key: "0-0-0-2" },
              ],
            },
            {
              title: "parent 1-1",
              key: "0-0-1",
              children: [{ title: "leaf", key: "0-0-1-0" }],
            },
            {
              title: "parent 1-2",
              key: "0-0-2",
              children: [
                { title: "leaf", key: "0-0-2-0" },
                { title: "leaf", key: "0-0-2-1" },
              ],
            },
          ],
        },
      ];
      const expandedKeys = signal<TreeKey[]>(["0-0-0"]);

      return (
        <Tree
          expandedKeys={expandedKeys()}
          onExpand={(keys) => expandedKeys.set(keys)}
          showLine
          switcherIcon={<Icon name="down" size={12} />}
          treeData={treeData}
          onSelect={(keys, info) => console.log("selected", keys, info)}
        />
      );
    },
  },
  {
    id: "tree-demo-virtual-scroll",
    title: {
      zh: "虚拟滚动",
      en: "Virtual scroll",
    },
    description: {
      zh: "使用 `height` 属性则切换为虚拟滚动。",
      en: "Use virtual list through `height` prop.",
    },
    code: `<Tree
  treeData={treeData}
  height={233}
  defaultExpandedKeys={["0-0", "0-0-0", "0-1"]}
  titleRender={(node) => (
    <Tooltip title={String(node.title)}>{String(node.title)}</Tooltip>
  )}
/>`,
    render: () => {
      const { token } = useToken();
      const dig = (path = "0", level = 2): TreeDataNode[] => {
        const list: TreeDataNode[] = [];
        for (let i = 0; i < 10; i += 1) {
          const key = `${path}-${i}`;
          const treeNode: TreeDataNode = { title: key, key };
          if (level > 0) treeNode.children = dig(key, level - 1);
          list.push(treeNode);
        }
        return list;
      };
      const treeData = dig();

      return (
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
            NSH adaptation: Tree scrolls within fixed height; starts partially expanded to keep initial render instant (virtual windowing not yet built in).
          </Text>
          <Tree
            treeData={treeData}
            height={233}
            defaultExpandedKeys={["0-0", "0-0-0", "0-1"]}
            titleRender={(node) => (
              <Tooltip title={String(node.title ?? "")}>
                <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                  {String(node.title ?? "")}
                </Text>
              </Tooltip>
            )}
          />
        </View>
      );
    },
  },
  {
    id: "tree-demo-scroll-to",
    title: {
      zh: "滚动到嵌套节点",
      en: "Scroll to nested node",
    },
    description: {
      zh: "受控模式可使用 `useTree` 获取节点路径并更新 `expandedKeys`，然后滚动到目标节点。",
      en: "In controlled mode, use `useTree` to get the node path and update `expandedKeys` before scrolling to the target node.",
    },
    code: `const TARGET_KEY = "0-1-1-1-1";
const expandedKeys = signal<TreeKey[]>([]);
const selectedKeys = signal<TreeKey[]>([]);

const scrollTo = () => {
  expandedKeys.set(getNodePath(treeData, TARGET_KEY));
  selectedKeys.set([TARGET_KEY]);
};`,
    render: () => {
      const { token } = useToken();
      const TARGET_KEY = "0-1-1-1-1";
      const createTree = (key = "0", level = 1): TreeDataNode => ({
        key,
        title: key,
        children:
          level < 5 ? [0, 1].map((index) => createTree(`${key}-${index}`, level + 1)) : undefined,
      });
      const treeData: TreeDataNode[] = [createTree()];
      const expandedKeys = signal<TreeKey[]>([]);
      const selectedKeys = signal<TreeKey[]>([]);

      const scrollToTarget = () => {
        expandedKeys.set(getNodePath(treeData, TARGET_KEY));
        selectedKeys.set([TARGET_KEY]);
      };

      return (
        <Flex vertical gap="small">
          <View style={{ alignItems: "flex-start" }}>
            <Button onPress={scrollToTarget}>{`scrollTo: ${TARGET_KEY}`}</Button>
          </View>
          <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
            NSH adaptation: expands ancestor path and selects target node (imperative scrollTo ref not yet exposed on Tree).
          </Text>
          <Tree
            expandedKeys={expandedKeys()}
            selectedKeys={selectedKeys()}
            onExpand={(keys) => expandedKeys.set(keys)}
            onSelect={(keys) => selectedKeys.set(keys)}
            height={200}
            treeData={treeData}
          />
        </Flex>
      );
    },
  },
  {
    id: "tree-demo-block-node",
    title: {
      zh: "占据整行",
      en: "Block Node",
    },
    description: {
      zh: "让节点占据一行。",
      en: "Make tree nodes fill the remaining horizontal space.",
    },
    code: `<Tree
  selectedKeys={selectedKeys()}
  onSelect={(keys) => selectedKeys.set(keys)}
  checkable
  defaultExpandAll
  treeData={treeData}
  blockNode
/>`,
    render: () => {
      const treeData: TreeDataNode[] = [
        {
          title: "parent",
          key: "0",
          children: [
            { title: "child 1", key: "0-0", disabled: true },
            { title: "child 2", key: "0-1", disableCheckbox: true },
          ],
        },
      ];
      const selectedKeys = signal<TreeKey[]>(["0-1"]);

      return (
        <Tree
          selectedKeys={selectedKeys()}
          onSelect={(keys) => selectedKeys.set(keys)}
          checkable
          defaultExpandAll
          treeData={treeData}
          blockNode
        />
      );
    },
  },
  {
    id: "tree-demo-big-data",
    title: {
      zh: "大数据",
      en: "Big data",
    },
    description: {
      zh: "大数据展示。",
      en: "Plenty of tree nodes.",
    },
    code: `// 100 parents x 100 children (10,100 total nodes).
// Starts with only l-0 expanded because NSH Tree renders expanded rows eagerly.
<Tree defaultExpandedKeys={["l-0"]} height={400} treeData={treeData} />`,
    render: () => {
      const { token } = useToken();
      const treeData: TreeDataNode[] = [];
      for (let i = 0; i < 100; i += 1) {
        const children: TreeDataNode[] = [];
        for (let j = 0; j < 100; j += 1) {
          children.push({ title: `child ${i}-${j}`, key: `l-${i}-${j}` });
        }
        treeData.push({ title: `parent ${i}`, key: `l-${i}`, children });
      }

      return (
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
            100 × 100 nodes loaded; starts with first group expanded to keep scrolling smooth (virtual windowing not yet built in).
          </Text>
          <Tree defaultExpandedKeys={["l-0"]} height={400} treeData={treeData} />
        </View>
      );
    },
  },
  {
    id: "tree-demo-multiple-line",
    title: {
      zh: "多行",
      en: "Multiple lines",
    },
    description: {
      zh: "多行树节点。",
      en: "Multiple line tree node.",
    },
    code: `<Tree
  expandedKeys={expandedKeys()}
  selectedKeys={selectedKeys()}
  checkedKeys={checkedKeys()}
  checkable
  treeData={treeData}
  style={{ width: 200 }}
  titleRender={(node) =>
    node.key === "0-0-1-0"
      ? <Text style={{ color: "#1677ff" }}>sss</Text>
      : <Text>{String(node.title ?? "")}</Text>
  }
/>`,
    render: () => {
      const { token } = useToken();
      const treeData: TreeDataNode[] = [
        {
          title: "parent 1",
          key: "0-0",
          children: [
            {
              title: "parent 1-0",
              key: "0-0-0",
              disabled: true,
              children: [
                {
                  title: "This is a very very very very long text",
                  key: "0-0-0-0",
                  disableCheckbox: true,
                },
                {
                  title: "This is also a very very very very very long text",
                  key: "0-0-0-1",
                },
              ],
            },
            {
              title: "This is also a very very very very very long title",
              key: "0-0-1",
              children: [{ key: "0-0-1-0" }],
            },
          ],
        },
      ];
      const expandedKeys = signal<TreeKey[]>(["0-0-0", "0-0-1"]);
      const selectedKeys = signal<TreeKey[]>(["0-0-1"]);
      const checkedKeys = signal<TreeKey[]>(["0-0-0", "0-0-1"]);

      return (
        <Tree
          expandedKeys={expandedKeys()}
          selectedKeys={selectedKeys()}
          checkedKeys={checkedKeys()}
          checkable
          treeData={treeData}
          style={{ width: 200 }}
          onExpand={(keys) => expandedKeys.set(keys)}
          onSelect={(keys, info) => {
            selectedKeys.set(keys);
            console.log("selected", keys, info);
          }}
          onCheck={(keys, info) => {
            checkedKeys.set(Array.isArray(keys) ? keys : keys.checked);
            console.log("onCheck", keys, info);
          }}
          titleRender={(node) => {
            if (node.key === "0-0-1-0") {
              return (
                <Text style={{ fontSize: token().fontSize, color: "#1677ff" }}>sss</Text>
              );
            }
            return (
              <Text
                style={{
                  fontSize: token().fontSize,
                  color: node.disabled ? token().colorTextDisabled : token().colorText,
                }}
              >
                {String(node.title ?? "")}
              </Text>
            );
          }}
        />
      );
    },
  },
  {
    id: "tree-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Tree 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Tree by passing objects/functions through `classes` and `styles`.",
    },
    code: `const styles: TreeProps<DataNode>["styles"] = {
  root: { borderWidth: 2, borderColor: "#d9d9d9", padding: 8, borderRadius: 4 },
  item: { marginVertical: 2, borderRadius: 2 },
};

const stylesFn: TreeProps<DataNode>["styles"] = (info) =>
  !info.props.checkable
    ? { root: { borderWidth: 2, borderColor: "#E5D9F2", borderRadius: 4, padding: 8 } }
    : {};`,
    render: () => {
      const treeData: DataNode[] = [
        {
          title: "parent 1",
          key: "0-0",
          children: [
            {
              title: "parent 1-0",
              key: "0-0-0",
              children: [
                { title: "leaf", key: "0-0-0-0" },
                { title: "leaf", key: "0-0-0-1" },
              ],
            },
            {
              title: "parent 1-1",
              key: "0-0-1",
              children: [{ title: "leaf", key: "0-0-1-0" }],
            },
          ],
        },
      ];

      const styles: TreeProps<DataNode>["styles"] = {
        root: { borderWidth: 2, borderColor: "#d9d9d9", padding: 8, borderRadius: 4 },
        item: { marginVertical: 2, borderRadius: 2 },
      };

      const stylesFn: TreeProps<DataNode>["styles"] = (info) => {
        if (!info.props.checkable) {
          return {
            root: {
              borderWidth: 2,
              borderColor: "#E5D9F2",
              borderRadius: 4,
              padding: 8,
            },
            item: { borderRadius: 2 },
          };
        }
        return {};
      };

      const expandedKeys = signal<TreeKey[]>(["0-0-0", "0-0-1"]);
      const selectedKeys = signal<TreeKey[]>(["0-0-1"]);
      const checkedKeys = signal<TreeKey[]>(["0-0-0", "0-0-1"]);
      const classes = {
        root: "root",
        item: "item",
        itemTitle: "itemTitle",
      };

      return (
        <Flex vertical gap="medium">
          <Tree
            treeData={treeData}
            classes={classes}
            autoExpandParent
            checkable
            styles={styles}
          />
          <Tree
            expandedKeys={expandedKeys()}
            selectedKeys={selectedKeys()}
            checkedKeys={checkedKeys()}
            onExpand={(keys) => expandedKeys.set(keys)}
            onSelect={(keys) => selectedKeys.set(keys)}
            onCheck={(keys) => checkedKeys.set(Array.isArray(keys) ? keys : keys.checked)}
            treeData={treeData}
            classes={classes}
            autoExpandParent
            checkable={false}
            styles={stylesFn}
          />
        </Flex>
      );
    },
  },
];
