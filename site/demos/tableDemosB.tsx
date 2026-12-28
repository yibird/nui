import { PanResponder, signal, Text, View } from "nsh";
import {
  Button,
  Checkbox,
  Icon,
  Input,
  InputNumber,
  Popconfirm,
  Radio,
  RadioGroup,
  Segmented,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
  useToken,
  type TableColumnsType,
  type TableKey,
  type TablePaginationPlacement,
  type TableSortOrder,
} from "nui";
import { t } from "../state";
import type { DemoItemSpec } from "../types";

interface SimpleRow extends Record<string, unknown> {
  key: string;
  name: string;
  age: number;
  address: string;
  description?: string;
}

const SIMPLE_DATA: SimpleRow[] = [
  { key: "1", name: "John Brown", age: 32, address: "New York No. 1 Lake Park", description: "My name is John Brown, I am 32 years old, living in New York No. 1 Lake Park." },
  { key: "2", name: "Jim Green", age: 42, address: "London No. 1 Lake Park", description: "My name is Jim Green, I am 42 years old, living in London No. 1 Lake Park." },
  { key: "3", name: "Joe Black", age: 32, address: "Sydney No. 1 Lake Park", description: "My name is Joe Black, I am 32 years old, living in Sydney No. 1 Lake Park." },
  { key: "4", name: "Disabled User", age: 99, address: "Sydney No. 2 Lake Park", description: "This row has rowExpandable/checkbox disabled in selected demos." },
];

interface TreeRow extends Record<string, unknown> {
  key: string;
  name: string;
  age: number;
  address: string;
  children?: TreeRow[];
}

const TREE_ROWS: TreeRow[] = [
  {
    key: "1",
    name: "John Brown sr.",
    age: 60,
    address: "New York No. 1 Lake Park",
    children: [
      { key: "11", name: "John Brown", age: 42, address: "New York No. 2 Lake Park" },
      {
        key: "12",
        name: "John Brown jr.",
        age: 30,
        address: "New York No. 3 Lake Park",
        children: [{ key: "121", name: "Jimmy Brown", age: 16, address: "New York No. 3 Lake Park" }],
      },
    ],
  },
  { key: "2", name: "Joe Black", age: 32, address: "Sydney No. 1 Lake Park" },
];

const VIRTUAL_DATA: Array<Record<string, unknown>> = Array.from({ length: 10000 }, (_, i) => ({
  key: String(i + 1),
  id: i + 1,
  name: `Record User #${i + 1}`,
  department: ["Frontend", "Backend", "Platform", "Design", "QA"][i % 5],
  score: 50 + (i % 51),
  city: ["Shanghai", "Beijing", "Hangzhou", "Shenzhen", "Chengdu"][i % 5],
  notes: `Virtual row payload generated for index ${i + 1}`,
}));

const OP_DATA = Array.from({ length: 18 }, (_, i) => ({
  key: String(i + 1),
  name: `Edward King ${i + 1}`,
  age: 24 + (i % 16),
  address: `London, Park Lane no. ${i + 1}`,
}));

function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export const TABLE_DEMOS_B: DemoItemSpec[] = [
  // 24. 列顺序
  {
    id: "table-demo-order-column",
    title: { zh: "列顺序", en: "Order Specific Column" },
    description: {
      zh: "通过 Table.EXPAND_COLUMN 和 Table.SELECTION_COLUMN 显式控制选择列与展开列的位置。",
      en: "Control placement of selection and expand columns with Table.SELECTION_COLUMN and Table.EXPAND_COLUMN.",
    },
    code: `const columns = [
  { title: "Name", dataIndex: "name" },
  Table.EXPAND_COLUMN,
  { title: "Age", dataIndex: "age" },
  Table.SELECTION_COLUMN,
  { title: "Address", dataIndex: "address" },
];`,
    render: () => {
      const columns: TableColumnsType<SimpleRow> = [
        { title: t("姓名", "Name"), dataIndex: "name", key: "name" },
        Table.EXPAND_COLUMN,
        { title: t("年龄", "Age"), dataIndex: "age", key: "age", width: 80 },
        Table.SELECTION_COLUMN,
        { title: t("住址", "Address"), dataIndex: "address", key: "address" },
      ];
      return (
        <Table<SimpleRow>
          columns={columns}
          dataSource={SIMPLE_DATA.slice(0, 3)}
          size="small"
          pagination={false}
          rowSelection={{}}
          expandable={{ expandedRowRender: (r) => <Text style={{ fontSize: 13 }}>{r.description ?? ""}</Text> }}
        />
      );
    },
  },

  // 25. 隐藏列
  {
    id: "table-demo-hidden-columns",
    title: { zh: "隐藏列", en: "Hidden Columns" },
    description: {
      zh: "使用 column.hidden 动态隐藏或显示指定列。",
      en: "Toggle column visibility dynamically via column.hidden.",
    },
    code: `const columns = baseColumns.map((col) => ({
  ...col,
  hidden: !checkedList().includes(String(col.key)),
}));`,
    render: () => {
      const visible = signal<string[]>(["name", "age", "address"]);
      const toggle = (k: string, checked: boolean) => {
        visible.update((prev) => (checked ? Array.from(new Set([...prev, k])) : prev.filter((x) => x !== k)));
      };
      const columns = (): TableColumnsType<SimpleRow> => [
        { title: "Name", dataIndex: "name", key: "name", hidden: !visible().includes("name") },
        { title: "Age", dataIndex: "age", key: "age", width: 80, hidden: !visible().includes("age") },
        { title: "Address", dataIndex: "address", key: "address", hidden: !visible().includes("address") },
        { title: "Description", dataIndex: "description", key: "description", ellipsis: true, hidden: !visible().includes("description") },
      ];
      return (
        <View style={{ gap: 10 }}>
          <Space wrap size={12}>
            {["name", "age", "address", "description"].map((k) => (
              <Checkbox checked={visible().includes(k)} onChange={(e) => toggle(k, Boolean(e.target.checked))}>
                {k}
              </Checkbox>
            ))}
          </Space>
          <Table<SimpleRow> columns={columns()} dataSource={SIMPLE_DATA.slice(0, 3)} size="small" pagination={false} />
        </View>
      );
    },
  },

  // 26. 拖动行排序
  {
    id: "table-demo-drag-sorting",
    title: { zh: "拖动行排序", en: "Drag Sorting" },
    description: {
      zh: "通过 components.body.row 与 PanResponder 实现整行拖动排序。",
      en: "Reorder rows by dragging any row vertically using components.body.row and PanResponder.",
    },
    code: `<Table
  dataSource={rows()}
  columns={columns}
  components={{ body: { row: DraggableRow } }}
/>`,
    render: () => {
      const { token } = useToken();
      const rows = signal<SimpleRow[]>(SIMPLE_DATA.slice(0, 4).map((r) => ({ ...r })));
      const draggingIdx = signal<number | null>(null);
      const targetIdx = signal<number | null>(null);

      const columns: TableColumnsType<SimpleRow> = [
        { title: t("姓名", "Name"), dataIndex: "name", width: 140 },
        { title: t("年龄", "Age"), dataIndex: "age", width: 80 },
        { title: t("住址", "Address"), dataIndex: "address" },
      ];

      return (
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
            {t("按住任意行上下拖动以重排顺序", "Press and drag any row up or down to reorder.")}
          </Text>
          <Table<SimpleRow>
            columns={columns}
            dataSource={rows()}
            size="small"
            pagination={false}
            components={{
              body: {
                row: (rowProps) => {
                  const idx = rowProps.index ?? 0;
                  const pan = PanResponder.create({
                    onStartShouldSetPanResponder: () => false,
                    onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dy) > 4,
                    onPanResponderGrant: () => {
                      draggingIdx.set(idx);
                      targetIdx.set(idx);
                    },
                    onPanResponderMove: (_e, g) => {
                      const next = Math.max(0, Math.min(rows().length - 1, idx + Math.round(g.dy / 39)));
                      targetIdx.set(next);
                    },
                    onPanResponderRelease: () => {
                      const from = draggingIdx();
                      const to = targetIdx();
                      if (from !== null && to !== null && from !== to) {
                        rows.set(moveItem(rows(), from, to));
                      }
                      draggingIdx.set(null);
                      targetIdx.set(null);
                    },
                    onPanResponderTerminate: () => {
                      draggingIdx.set(null);
                      targetIdx.set(null);
                    },
                  });
                  return (
                    <View
                      {...pan.panHandlers}
                      style={{
                        opacity: draggingIdx() === idx ? 0.55 : 1,
                        borderTopWidth: targetIdx() === idx && draggingIdx() !== null && targetIdx()! < draggingIdx()! ? 2 : 0,
                        borderBottomWidth: targetIdx() === idx && draggingIdx() !== null && targetIdx()! > draggingIdx()! ? 2 : 0,
                        borderColor: token().colorPrimary,
                        cursor: "grab",
                      }}
                    >
                      {rowProps.children}
                    </View>
                  );
                },
              },
            }}
          />
        </View>
      );
    },
  },

  // 27. 拖动手柄排序
  {
    id: "table-demo-drag-sorting-handler",
    title: { zh: "拖动手柄排序", en: "Drag Sorting with Handler" },
    description: {
      zh: "通过自定义手柄列拖拽重排行（同时提供上/下快捷微调按钮）。",
      en: "Drag rows exclusively via the handle column icon (with quick up/down controls).",
    },
    code: `{
  key: "sort",
  width: 60,
  render: (_, __, idx) => <DragHandle index={idx} />,
}`,
    render: () => {
      const { token } = useToken();
      const rows = signal<SimpleRow[]>(SIMPLE_DATA.slice(0, 4).map((r) => ({ ...r })));
      const draggingIdx = signal<number | null>(null);
      const targetIdx = signal<number | null>(null);

      const columns = (): TableColumnsType<SimpleRow> => [
        {
          title: "",
          key: "sort",
          width: 72,
          align: "center",
          render: (_, __, idx) => {
            const pan = PanResponder.create({
              onStartShouldSetPanResponder: () => true,
              onMoveShouldSetPanResponder: () => true,
              onPanResponderGrant: () => {
                draggingIdx.set(idx);
                targetIdx.set(idx);
              },
              onPanResponderMove: (_e, g) => {
                const next = Math.max(0, Math.min(rows().length - 1, idx + Math.round(g.dy / 42)));
                targetIdx.set(next);
              },
              onPanResponderRelease: () => {
                const from = draggingIdx();
                const to = targetIdx();
                if (from !== null && to !== null && from !== to) {
                  rows.set(moveItem(rows(), from, to));
                }
                draggingIdx.set(null);
                targetIdx.set(null);
              },
              onPanResponderTerminate: () => {
                draggingIdx.set(null);
                targetIdx.set(null);
              },
            });
            return (
              <Space size={4} align="center">
                <View {...pan.panHandlers} style={{ padding: 2, cursor: "grab" }}>
                  <Icon name="holder" size={14} color={token().colorTextTertiary} />
                </View>
                <View
                  role="button"
                  onPress={() => idx > 0 && rows.set(moveItem(rows(), idx, idx - 1))}
                  style={{ padding: 2, cursor: idx > 0 ? "pointer" : undefined, opacity: idx > 0 ? 1 : 0.3 }}
                >
                  <Icon name="arrow-up" size={11} color={token().colorTextSecondary} />
                </View>
                <View
                  role="button"
                  onPress={() => idx < rows().length - 1 && rows.set(moveItem(rows(), idx, idx + 1))}
                  style={{ padding: 2, cursor: idx < rows().length - 1 ? "pointer" : undefined, opacity: idx < rows().length - 1 ? 1 : 0.3 }}
                >
                  <Icon name="arrow-down" size={11} color={token().colorTextSecondary} />
                </View>
              </Space>
            );
          },
        },
        { title: t("姓名", "Name"), dataIndex: "name", width: 140 },
        { title: t("年龄", "Age"), dataIndex: "age", width: 70 },
        { title: t("住址", "Address"), dataIndex: "address" },
      ];

      return <Table<SimpleRow> columns={columns()} dataSource={rows()} size="small" pagination={false} />;
    },
  },

  // 28. 调整列宽
  {
    id: "table-demo-resizable-column",
    title: { zh: "调整列宽", en: "Resizable Column" },
    description: {
      zh: "给列设置 resizable: true 即可拖动表头右边缘调整列宽，并通过 onResizeColumn 回写宽度。",
      en: "Enable drag-to-resize on column header edges via resizable and onResizeColumn.",
    },
    code: `<Table
  bordered
  columns={columns()}
  dataSource={data}
  onResizeColumn={(w, col, key) => setWidths({ ...widths, [key]: w })}
/>`,
    render: () => {
      const widths = signal<Record<string, number>>({ name: 160, age: 100, address: 260 });
      const columns = (): TableColumnsType<SimpleRow> => [
        { title: t("姓名", "Name"), dataIndex: "name", key: "name", width: widths().name, resizable: true },
        { title: t("年龄", "Age"), dataIndex: "age", key: "age", width: widths().age, resizable: true },
        { title: t("住址", "Address"), dataIndex: "address", key: "address", width: widths().address, resizable: true },
      ];
      return (
        <View style={{ gap: 8 }}>
          <Tag color="blue">{`Widths: name=${widths().name}px, age=${widths().age}px, address=${widths().address}px`}</Tag>
          <Table<SimpleRow>
            bordered
            size="small"
            columns={columns()}
            dataSource={SIMPLE_DATA.slice(0, 3)}
            pagination={false}
            scroll={{ x: 520 }}
            onResizeColumn={(w, _col, key) => {
              widths.update((prev) => ({ ...prev, [String(key)]: w }));
            }}
          />
        </View>
      );
    },
  },

  // 29. 整行编辑
  {
    id: "table-demo-edit-row",
    title: { zh: "整行编辑", en: "Editable Rows" },
    description: {
      zh: "支持整行切换到编辑态并保存或取消修改。",
      en: "Switch an entire row into inline editing mode with save and cancel actions.",
    },
    code: `if (editingKey() === record.key) return <Input value={draft().name} onChange={...} />;`,
    render: () => {
      const { token } = useToken();
      const rows = signal<SimpleRow[]>(SIMPLE_DATA.slice(0, 3).map((r) => ({ ...r })));
      const editingKey = signal<string | null>(null);
      const draftName = signal("");
      const draftAge = signal<number>(0);
      const draftAddr = signal("");

      const startEdit = (r: SimpleRow) => {
        editingKey.set(r.key);
        draftName.set(r.name);
        draftAge.set(r.age);
        draftAddr.set(r.address);
      };

      const save = (key: string) => {
        rows.update((prev) =>
          prev.map((r) => (r.key === key ? { ...r, name: draftName(), age: draftAge(), address: draftAddr() } : r)),
        );
        editingKey.set(null);
      };

      const columns = (): TableColumnsType<SimpleRow> => [
        {
          title: t("姓名", "Name"),
          dataIndex: "name",
          width: 150,
          render: (v, r) =>
            editingKey() === r.key ? (
              <Input size="small" value={draftName()} onChange={(e) => draftName.set(e.target.value)} />
            ) : (
              String(v ?? "")
            ),
        },
        {
          title: t("年龄", "Age"),
          dataIndex: "age",
          width: 90,
          render: (v, r) =>
            editingKey() === r.key ? (
              <InputNumber size="small" value={draftAge()} onChange={(n) => draftAge.set(Number(n ?? 0))} style={{ width: 70 }} />
            ) : (
              String(v ?? "")
            ),
        },
        {
          title: t("住址", "Address"),
          dataIndex: "address",
          render: (v, r) =>
            editingKey() === r.key ? (
              <Input size="small" value={draftAddr()} onChange={(e) => draftAddr.set(e.target.value)} />
            ) : (
              String(v ?? "")
            ),
        },
        {
          title: t("操作", "Operation"),
          key: "op",
          width: 120,
          render: (_, r) =>
            editingKey() === r.key ? (
              <Space size={8}>
                <Text onPress={() => save(r.key)} style={{ color: token().colorPrimary, cursor: "pointer", fontSize: 13 }}>
                  {t("保存", "Save")}
                </Text>
                <Popconfirm title={t("确定取消？", "Sure to cancel?")} onConfirm={() => editingKey.set(null)}>
                  <Text style={{ color: token().colorTextSecondary, cursor: "pointer", fontSize: 13 }}>
                    {t("取消", "Cancel")}
                  </Text>
                </Popconfirm>
              </Space>
            ) : (
              <Text
                onPress={() => editingKey() === null && startEdit(r)}
                style={{
                  color: editingKey() !== null ? token().colorTextDisabled : token().colorPrimary,
                  cursor: editingKey() !== null ? undefined : "pointer",
                  fontSize: 13,
                }}
              >
                {t("编辑", "Edit")}
              </Text>
            ),
        },
      ];

      return <Table<SimpleRow> bordered columns={columns()} dataSource={rows()} size="small" pagination={false} />;
    },
  },

  // 30. 单元格编辑
  {
    id: "table-demo-edit-cell",
    title: { zh: "单元格编辑", en: "Editable Cells" },
    description: {
      zh: "点击姓名单元格进入就地编辑，并支持新增行与删除行。",
      en: "Click name cells to edit inline, plus add and delete rows.",
    },
    code: `<Table bordered columns={columns()} dataSource={rows()} pagination={false} />`,
    render: () => {
      const { token } = useToken();
      const rows = signal<SimpleRow[]>(SIMPLE_DATA.slice(0, 2).map((r) => ({ ...r })));
      const editKey = signal<string | null>(null);
      const editVal = signal("");
      let seq = 2;

      const commitCell = (key: string) => {
        rows.update((prev) => prev.map((r) => (r.key === key ? { ...r, name: editVal().trim() || r.name } : r)));
        editKey.set(null);
      };

      const columns = (): TableColumnsType<SimpleRow> => [
        {
          title: t("姓名 (点击编辑)", "Name (Click to edit)"),
          dataIndex: "name",
          width: 190,
          render: (v, r) =>
            editKey() === r.key ? (
              <Space size={4}>
                <Input size="small" value={editVal()} onChange={(e) => editVal.set(e.target.value)} style={{ width: 120 }} />
                <Button size="small" type="primary" onPress={() => commitCell(r.key)}>
                  {t("好", "OK")}
                </Button>
              </Space>
            ) : (
              <View
                onPress={() => {
                  editKey.set(r.key);
                  editVal.set(r.name);
                }}
                hoverStyle={{ backgroundColor: token().colorFillAlter }}
                style={{ padding: 4, borderRadius: 4, cursor: "pointer" }}
              >
                <Text>{String(v ?? "")}</Text>
              </View>
            ),
        },
        { title: t("年龄", "Age"), dataIndex: "age", width: 80 },
        { title: t("住址", "Address"), dataIndex: "address" },
        {
          title: t("操作", "Operation"),
          key: "op",
          width: 80,
          render: (_, r) => (
            <Popconfirm title={t("确定删除？", "Sure to delete?")} onConfirm={() => rows.update((p) => p.filter((x) => x.key !== r.key))}>
              <Text style={{ color: token().colorError, cursor: "pointer", fontSize: 13 }}>{t("删除", "Delete")}</Text>
            </Popconfirm>
          ),
        },
      ];

      return (
        <View style={{ gap: 10 }}>
          <Button
            size="small"
            type="primary"
            style={{ alignSelf: "flex-start" }}
            onPress={() => {
              seq += 1;
              rows.update((p) => [...p, { key: String(seq), name: `Edward King ${seq}`, age: 30, address: `London No. ${seq}` }]);
            }}
          >
            {t("新增一行", "Add a row")}
          </Button>
          <Table<SimpleRow> bordered columns={columns()} dataSource={rows()} size="small" pagination={false} />
        </View>
      );
    },
  },

  // 31. 超出省略
  {
    id: "table-demo-ellipsis",
    title: { zh: "超出省略", en: "Ellipsis Column" },
    description: {
      zh: "设置 column.ellipsis 让单元格内容根据宽度自动单行省略并悬停提示。",
      en: "Automatically truncate overflowing text with ellipsis and hover tooltip.",
    },
    code: `{ title: "Long Column", dataIndex: "address", ellipsis: true }`,
    render: () => {
      const columns: TableColumnsType<SimpleRow> = [
        { title: "Name", dataIndex: "name", width: 120 },
        { title: "Age", dataIndex: "age", width: 70 },
        { title: "Address", dataIndex: "address", ellipsis: true, width: 160 },
        { title: "Long Description", dataIndex: "description", ellipsis: true },
      ];
      return <Table<SimpleRow> columns={columns} dataSource={SIMPLE_DATA.slice(0, 3)} size="small" pagination={false} />;
    },
  },

  // 32. 自定义省略提示
  {
    id: "table-demo-ellipsis-custom-tooltip",
    title: { zh: "自定义省略提示", en: "Ellipsis Column Custom Tooltip" },
    description: {
      zh: "设置 ellipsis: { showTitle: false } 关闭默认提示，自行包裹 Tooltip 定制提示内容。",
      en: "Disable default ellipsis tooltip with showTitle: false and wrap with custom Tooltip.",
    },
    code: `{
  ellipsis: { showTitle: false },
  render: (val) => <Tooltip placement="topLeft" title={val}><Text>{val}</Text></Tooltip>,
}`,
    render: () => {
      const columns: TableColumnsType<SimpleRow> = [
        { title: "Name", dataIndex: "name", width: 120 },
        {
          title: "Description",
          dataIndex: "description",
          ellipsis: { showTitle: false },
          render: (val) => (
            <Tooltip placement="topLeft" color="blue" title={`Full text: ${String(val ?? "")}`}>
              <Text style={{ numberOfLines: 1, textOverflow: "ellipsis" }}>{String(val ?? "")}</Text>
            </Tooltip>
          ),
        },
      ];
      return <Table<SimpleRow> columns={columns} dataSource={SIMPLE_DATA.slice(0, 3)} size="small" pagination={false} />;
    },
  },

  // 33. 可展开行
  {
    id: "table-demo-expand",
    title: { zh: "可展开行", en: "Expandable Row" },
    description: {
      zh: "当表格内容较多不能一次性完全展示时，使用 expandable 展开查看详情。",
      en: "Expand rows inline via expandable.expandedRowRender and rowExpandable.",
    },
    code: `<Table
  columns={columns}
  dataSource={data}
  expandable={{
    expandedRowRender: (r) => <Text>{r.description}</Text>,
    rowExpandable: (r) => r.name !== "Disabled User",
  }}
/>`,
    render: () => {
      const columns: TableColumnsType<SimpleRow> = [
        { title: "Name", dataIndex: "name", width: 140 },
        { title: "Age", dataIndex: "age", width: 80 },
        { title: "Address", dataIndex: "address" },
      ];
      return (
        <Table<SimpleRow>
          columns={columns}
          dataSource={SIMPLE_DATA}
          size="small"
          pagination={false}
          expandable={{
            expandedRowRender: (r) => <Text style={{ fontSize: 13 }}>{r.description ?? ""}</Text>,
            rowExpandable: (r) => r.name !== "Disabled User",
          }}
        />
      );
    },
  },

  // 34. 展开全部行
  {
    id: "table-demo-expand-all",
    title: { zh: "展开全部行", en: "Expand All Rows" },
    description: {
      zh: "设置 expandable.showExpandAll 在展开列表头显示全部展开/收起控件，并触发 onExpandAll。",
      en: "Render an expand-all / collapse-all toggle inside the expand column header.",
    },
    code: `<Table
  expandable={{
    showExpandAll: true,
    onExpandAll: (expanded, rows) => console.log(expanded, rows.length),
    expandedRowRender: (r) => <Text>{r.description}</Text>,
  }}
/>`,
    render: () => {
      const stateText = signal("click header + to expand all");
      const columns: TableColumnsType<SimpleRow> = [
        { title: "Name", dataIndex: "name", width: 140 },
        { title: "Age", dataIndex: "age", width: 80 },
        { title: "Address", dataIndex: "address" },
      ];
      return (
        <View style={{ gap: 8 }}>
          <Tag color="blue">{stateText()}</Tag>
          <Table<SimpleRow>
            columns={columns}
            dataSource={SIMPLE_DATA.slice(0, 3)}
            size="small"
            pagination={false}
            expandable={{
              showExpandAll: true,
              onExpandAll: (expanded, rows) => stateText.set(`expanded=${expanded}, count=${rows.length}`),
              expandedRowRender: (r) => <Text style={{ fontSize: 13 }}>{r.description ?? ""}</Text>,
            }}
          />
        </View>
      );
    },
  },

  // 35. 展开与粘性表头
  {
    id: "table-demo-expand-sticky",
    title: { zh: "展开与粘性表头", en: "Expandable Row with Sticky Header" },
    description: {
      zh: "通过 expandedRowOffset 自定义展开内容缩进偏移列数，结合 sticky 与固定列展示。",
      en: "Combine expandedRowOffset with sticky header and fixed columns.",
    },
    code: `<Table sticky scroll={{ x: 760, y: 180 }} expandable={{ expandedRowOffset: 2, ... }} />`,
    render: () => {
      const columns: TableColumnsType<SimpleRow> = [
        { title: "Name", dataIndex: "name", width: 140, fixed: "left" },
        { title: "Age", dataIndex: "age", width: 80 },
        { title: "Address", dataIndex: "address", width: 260 },
        { title: "Summary", dataIndex: "description", width: 320, ellipsis: true },
      ];
      return (
        <Table<SimpleRow>
          sticky
          size="small"
          scroll={{ x: 800, y: 180 }}
          columns={columns}
          dataSource={SIMPLE_DATA.slice(0, 3)}
          pagination={false}
          expandable={{
            expandedRowOffset: 2,
            defaultExpandedRowKeys: ["1"],
            expandedRowRender: (r) => <Text style={{ fontSize: 13 }}>{`Offset panel: ${r.description ?? ""}`}</Text>,
          }}
        />
      );
    },
  },

  // 36. 嵌套表格
  {
    id: "table-demo-nested-table",
    title: { zh: "嵌套表格", en: "Nested Tables" },
    description: {
      zh: "在 expandedRowRender 中嵌套子 Table 展示更详细的层级记录。",
      en: "Render a nested sub-Table inside expandable.expandedRowRender.",
    },
    code: `<Table
  columns={columns}
  dataSource={data}
  expandable={{
    expandedRowRender: () => <Table columns={innerCols} dataSource={innerRows} pagination={false} />,
  }}
/>`,
    render: () => {
      const innerCols: TableColumnsType<Record<string, unknown>> = [
        { title: "Date", dataIndex: "date", width: 140 },
        { title: "Status", dataIndex: "status", width: 100, render: (v) => <Tag color={v === "Finished" ? "success" : "processing"}>{String(v)}</Tag> },
        { title: "Upgrade", dataIndex: "upgrade" },
      ];
      const innerRows = [
        { key: "sub-1", date: "2026-10-01", status: "Finished", upgrade: "Cluster node #12" },
        { key: "sub-2", date: "2026-10-02", status: "Running", upgrade: "Cluster node #18" },
      ];
      const cols: TableColumnsType<SimpleRow> = [
        { title: "Service", dataIndex: "name", width: 150 },
        { title: "Nodes", dataIndex: "age", width: 80 },
        { title: "Region", dataIndex: "address" },
      ];
      return (
        <Table<SimpleRow>
          size="small"
          columns={cols}
          dataSource={SIMPLE_DATA.slice(0, 3)}
          pagination={false}
          expandable={{
            defaultExpandedRowKeys: ["1"],
            expandedRowRender: () => (
              <Table bordered size="small" columns={innerCols} dataSource={innerRows} pagination={false} />
            ),
          }}
        />
      );
    },
  },

  // 37. 树形数据
  {
    id: "table-demo-tree-data",
    title: { zh: "树形数据", en: "Tree Data" },
    description: {
      zh: "展示树形数据，支持 children 嵌套、indentSize 缩进与 checkStrictly 父子联动开关。",
      en: "Render hierarchical tree data with inline expand icons, indentSize, and checkStrictly toggle.",
    },
    code: `<Table
  columns={columns}
  dataSource={treeData}
  expandable={{ indentSize: 20, defaultExpandAllRows: true }}
  rowSelection={{ checkStrictly: strict() }}
/>`,
    render: () => {
      const strict = signal(false);
      const selected = signal<TableKey[]>([]);
      const columns: TableColumnsType<TreeRow> = [
        { title: "Name", dataIndex: "name", key: "name", width: 220 },
        { title: "Age", dataIndex: "age", key: "age", width: 80 },
        { title: "Address", dataIndex: "address", key: "address" },
      ];
      return (
        <View style={{ gap: 10 }}>
          <Space align="center" size={12}>
            <Space align="center" size={6}>
              <Switch size="small" checked={strict()} onChange={(v) => strict.set(Boolean(v))} />
              <Text style={{ fontSize: 13 }}>checkStrictly</Text>
            </Space>
            <Tag color="blue">{`${t("已选", "Selected")}: ${selected().join(", ") || "none"}`}</Tag>
          </Space>
          <Table<TreeRow>
            columns={columns}
            dataSource={TREE_ROWS}
            size="small"
            pagination={false}
            expandable={{ indentSize: 20, defaultExpandAllRows: true }}
            rowSelection={{
              checkStrictly: strict(),
              selectedRowKeys: selected(),
              onChange: (keys) => selected.set(keys),
            }}
          />
        </View>
      );
    },
  },

  // 38. 行选择
  {
    id: "table-demo-row-selection",
    title: { zh: "行选择", en: "Selection" },
    description: {
      zh: "第一列为联动选择框，支持 checkbox / radio 与 getCheckboxProps 禁用指定行。",
      en: "Row selection supporting checkbox/radio modes and disabled rows via getCheckboxProps.",
    },
    code: `<Table
  rowSelection={{
    type: selType(),
    getCheckboxProps: (r) => ({ disabled: r.name === "Disabled User" }),
  }}
/>`,
    render: () => {
      const selType = signal<"checkbox" | "radio">("checkbox");
      const columns: TableColumnsType<SimpleRow> = [
        { title: "Name", dataIndex: "name" },
        { title: "Age", dataIndex: "age", width: 80 },
        { title: "Address", dataIndex: "address" },
      ];
      return (
        <View style={{ gap: 10 }}>
          <RadioGroup value={selType()} onChange={(val) => selType.set(val as "checkbox" | "radio")}>
            <Radio value="checkbox">Checkbox</Radio>
            <Radio value="radio">Radio</Radio>
          </RadioGroup>
          <Table<SimpleRow>
            columns={columns}
            dataSource={SIMPLE_DATA}
            size="small"
            pagination={false}
            rowSelection={{
              type: selType(),
              getCheckboxProps: (r) => ({ disabled: r.name === "Disabled User" }),
            }}
          />
        </View>
      );
    },
  },

  // 39. 点击行选中
  {
    id: "table-demo-row-selection-row-click",
    title: { zh: "点击行选中", en: "Selection by Row Click" },
    description: {
      zh: "通过 onRow 绑定点击事件实现点击整行触发选中（自动忽略禁用行）。",
      en: "Toggle selection when clicking anywhere on a non-disabled row via onRow.",
    },
    code: `onRow={(record) => ({
  onPress: () => toggleKey(record.key),
})}`,
    render: () => {
      const selected = signal<TableKey[]>(["1"]);
      const columns: TableColumnsType<SimpleRow> = [
        { title: "Name", dataIndex: "name" },
        { title: "Age", dataIndex: "age", width: 80 },
        { title: "Address", dataIndex: "address" },
      ];
      return (
        <Table<SimpleRow>
          columns={columns}
          dataSource={SIMPLE_DATA}
          size="small"
          pagination={false}
          rowSelection={{
            selectedRowKeys: selected(),
            onChange: (keys) => selected.set(keys),
            getCheckboxProps: (r) => ({ disabled: r.name === "Disabled User" }),
          }}
          onRow={(record) => ({
            style: { cursor: record.name === "Disabled User" ? undefined : "pointer" },
            onPress: () => {
              if (record.name === "Disabled User") return;
              selected.update((prev) =>
                prev.includes(record.key) ? prev.filter((k) => k !== record.key) : [...prev, record.key],
              );
            },
          })}
        />
      );
    },
  },

  // 40. 自定义选择
  {
    id: "table-demo-row-selection-custom",
    title: { zh: "自定义选择", en: "Custom Selection" },
    description: {
      zh: "通过 rowSelection.selections 添加全选、反选、清空及自定义奇偶行选择菜单。",
      en: "Add built-in and custom selection actions inside the header dropdown menu.",
    },
    code: `rowSelection={{
  selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT, Table.SELECTION_NONE, { key: "odd", text: "Odd rows", onSelect: ... }],
}}`,
    render: () => {
      const selected = signal<TableKey[]>([]);
      const columns: TableColumnsType<Record<string, unknown>> = [
        { title: "Name", dataIndex: "name" },
        { title: "Age", dataIndex: "age", width: 80 },
        { title: "Address", dataIndex: "address" },
      ];
      return (
        <Table
          columns={columns}
          dataSource={OP_DATA.slice(0, 8)}
          size="small"
          pagination={{ pageSize: 4 }}
          rowSelection={{
            selectedRowKeys: selected(),
            onChange: (ks) => selected.set(ks),
            selections: [
              Table.SELECTION_ALL,
              Table.SELECTION_INVERT,
              Table.SELECTION_NONE,
              {
                key: "odd",
                text: t("选择奇数行", "Select Odd Row"),
                onSelect: () => selected.set(OP_DATA.slice(0, 8).filter((_, i) => i % 2 === 0).map((r) => r.key)),
              },
              {
                key: "even",
                text: t("选择偶数行", "Select Even Row"),
                onSelect: () => selected.set(OP_DATA.slice(0, 8).filter((_, i) => i % 2 === 1).map((r) => r.key)),
              },
            ],
          }}
        />
      );
    },
  },

  // 41. 选择与操作
  {
    id: "table-demo-row-selection-and-operation",
    title: { zh: "选择与操作", en: "Selection and Operation" },
    description: {
      zh: "选择后批量触发操作并在完成后清空选中状态。",
      en: "Perform a bulk action on selected rows and reset selection afterwards.",
    },
    code: `<Button type="primary" disabled={selected().length === 0} loading={loading()} onPress={reload}>Reload</Button>`,
    render: () => {
      const selected = signal<TableKey[]>([]);
      const loading = signal(false);
      const start = () => {
        loading.set(true);
        setTimeout(() => {
          selected.set([]);
          loading.set(false);
        }, 500);
      };
      const columns: TableColumnsType<Record<string, unknown>> = [
        { title: "Name", dataIndex: "name" },
        { title: "Age", dataIndex: "age", width: 80 },
        { title: "Address", dataIndex: "address" },
      ];
      return (
        <View style={{ gap: 10 }}>
          <Space align="center" size={10}>
            <Button type="primary" size="small" disabled={selected().length === 0} loading={loading()} onPress={start}>
              {t("批量刷新", "Reload")}
            </Button>
            <If when={selected().length > 0}>
              <Text style={{ fontSize: 13 }}>{`${t("已选择", "Selected")} ${selected().length} ${t("项", "items")}`}</Text>
            </If>
          </Space>
          <Table
            columns={columns}
            dataSource={OP_DATA.slice(0, 8)}
            size="small"
            pagination={{ pageSize: 4 }}
            rowSelection={{ selectedRowKeys: selected(), onChange: (ks) => selected.set(ks) }}
          />
        </View>
      );
    },
  },

  // 42. 重置筛选
  {
    id: "table-demo-reset-filter",
    title: { zh: "重置筛选", en: "Reset Filters and Sorters" },
    description: {
      zh: "使用受控 filteredValue 和 sortOrder 管理并一键重置筛选与排序状态。",
      en: "Control and reset active filters and sorters programmatically.",
    },
    code: `<Space>
  <Button onPress={setAgeSort}>Sort age</Button>
  <Button onPress={clearFilters}>Clear filters</Button>
  <Button onPress={clearAll}>Clear filters and sorters</Button>
</Space>`,
    render: () => {
      const filteredInfo = signal<Record<string, string[] | null>>({});
      const sortedInfo = signal<{ columnKey?: string; order?: TableSortOrder }>({});

      const clearFilters = () => filteredInfo.set({});
      const clearAll = () => {
        filteredInfo.set({});
        sortedInfo.set({});
      };
      const setAgeSort = () => sortedInfo.set({ columnKey: "age", order: "descend" });

      const columns = (): TableColumnsType<SimpleRow> => [
        {
          title: "Name",
          dataIndex: "name",
          key: "name",
          filters: [
            { text: "Joe", value: "Joe" },
            { text: "Jim", value: "Jim" },
            { text: "John", value: "John" },
          ],
          filteredValue: filteredInfo().name ?? null,
          onFilter: (v, r) => r.name.includes(String(v)),
          sorter: (a, b) => a.name.length - b.name.length,
          sortOrder: sortedInfo().columnKey === "name" ? sortedInfo().order ?? null : null,
        },
        {
          title: "Age",
          dataIndex: "age",
          key: "age",
          width: 90,
          sorter: (a, b) => a.age - b.age,
          sortOrder: sortedInfo().columnKey === "age" ? sortedInfo().order ?? null : null,
        },
        {
          title: "Address",
          dataIndex: "address",
          key: "address",
          filters: [
            { text: "London", value: "London" },
            { text: "New York", value: "New York" },
          ],
          filteredValue: filteredInfo().address ?? null,
          onFilter: (v, r) => r.address.includes(String(v)),
        },
      ];

      return (
        <View style={{ gap: 10 }}>
          <Space wrap size={8}>
            <Button size="small" onPress={setAgeSort}>{t("按年龄降序", "Sort age")}</Button>
            <Button size="small" onPress={clearFilters}>{t("清除筛选", "Clear filters")}</Button>
            <Button size="small" onPress={clearAll}>{t("清除筛选与排序", "Clear filters and sorters")}</Button>
          </Space>
          <Table<SimpleRow>
            columns={columns()}
            dataSource={SIMPLE_DATA.slice(0, 3)}
            size="small"
            pagination={false}
            onChange={(_, filters, sorter) => {
              filteredInfo.set({
                name: (filters.name as string[] | null) ?? null,
                address: (filters.address as string[] | null) ?? null,
              });
              const s = Array.isArray(sorter) ? sorter[0] : sorter;
              sortedInfo.set({ columnKey: s?.columnKey ? String(s.columnKey) : undefined, order: s?.order ?? null });
            }}
          />
        </View>
      );
    },
  },

  // 43. 虚拟列表
  {
    id: "table-demo-virtual-list",
    title: { zh: "虚拟列表", en: "Virtual List" },
    description: {
      zh: "设置 virtual 开启窗口化虚拟滚动，流畅渲染 10,000 条数据并同步固定列。",
      en: "Windowed virtual scrolling effortlessly handles 10,000 rows with pinned columns.",
    },
    code: `<Table
  virtual
  columns={columns}
  dataSource={tenThousandRows}
  scroll={{ x: 860, y: 320 }}
  pagination={false}
/>`,
    render: () => {
      const columns: TableColumnsType<Record<string, unknown>> = [
        { title: "ID", dataIndex: "id", width: 80, fixed: "left" },
        { title: "Name", dataIndex: "name", width: 170, fixed: "left" },
        { title: "Department", dataIndex: "department", width: 120 },
        { title: "Score", dataIndex: "score", width: 80, align: "right", sorter: (a, b) => Number(a.score) - Number(b.score) },
        { title: "City", dataIndex: "city", width: 120 },
        { title: "Notes", dataIndex: "notes", width: 290, ellipsis: true },
      ];
      return (
        <View style={{ gap: 8 }}>
          <Tag color="green">{`${t("总行数", "Total rows")}: 10,000 (virtual)`}</Tag>
          <Table
            virtual
            bordered
            size="small"
            columns={columns}
            dataSource={VIRTUAL_DATA}
            scroll={{ x: 860, y: 300 }}
            pagination={false}
          />
        </View>
      );
    },
  },

  // 44. 自定义样式
  {
    id: "table-demo-style-class",
    title: { zh: "自定义样式", en: "Custom Semantic Dom Styling" },
    description: {
      zh: "通过 classes 与 styles 对象自定义 Table 各语义化节点（header.wrapper、header.cell、body.row、body.cell 等）。",
      en: "Customize Table semantic slots via nested classes and styles props.",
    },
    code: `<Table
  classes={{ header: { wrapper: "custom-hd" }, body: { row: "custom-row" } }}
  styles={{
    root: { borderWidth: 1, borderColor: "#91caff", borderRadius: 10, overflow: "hidden" },
    header: { wrapper: { backgroundColor: "#e6f4ff" }, cell: { backgroundColor: "#e6f4ff" } },
    body: { row: { backgroundColor: "#fcfeff" } },
  }}
/>`,
    render: () => {
      const columns: TableColumnsType<SimpleRow> = [
        { title: "Name", dataIndex: "name", width: 140 },
        { title: "Age", dataIndex: "age", width: 80 },
        { title: "Address", dataIndex: "address" },
      ];
      return (
        <Table<SimpleRow>
          columns={columns}
          dataSource={SIMPLE_DATA.slice(0, 3)}
          size="small"
          pagination={false}
          styles={{
            root: { borderWidth: 1, borderColor: "#91caff", borderRadius: 10, overflow: "hidden" },
            header: {
              wrapper: { backgroundColor: "#e6f4ff" },
              cell: { backgroundColor: "#e6f4ff" },
            },
            body: {
              row: { backgroundColor: "#f8fbff" },
            },
          }}
        />
      );
    },
  },

  // 45. 动态配置
  {
    id: "table-demo-dynamic-settings",
    title: { zh: "动态配置", en: "Dynamic Settings" },
    description: {
      zh: "动态切换边框、加载、标题、页脚、表头、展开行、行选择、密度、悬停与分页位置组合。",
      en: "Interactive playground toggling Table features live.",
    },
    code: `<Table bordered={bordered()} loading={loading()} size={size()} showHeader={showHeader()} rowHoverable={hoverable()} ... />`,
    render: () => {
      const bordered = signal(false);
      const loading = signal(false);
      const showTitle = signal(false);
      const showFooter = signal(false);
      const showHeader = signal(true);
      const hasExpand = signal(true);
      const hasSelection = signal(true);
      const hoverable = signal(true);
      const ellipsis = signal(false);
      const size = signal<"large" | "medium" | "small">("small");
      const bottomPos = signal<TablePaginationPlacement>("bottomEnd");

      const columns = (): TableColumnsType<SimpleRow> => [
        { title: "Name", dataIndex: "name", width: 140, ellipsis: ellipsis() },
        { title: "Age", dataIndex: "age", width: 80, sorter: (a, b) => a.age - b.age },
        { title: "Address", dataIndex: "address", ellipsis: ellipsis() },
      ];

      return (
        <View style={{ gap: 12 }}>
          <Space wrap size={12} align="center">
            <Space size={4} align="center"><Switch size="small" checked={bordered()} onChange={(v) => bordered.set(Boolean(v))} /><Text style={{ fontSize: 12 }}>Bordered</Text></Space>
            <Space size={4} align="center"><Switch size="small" checked={loading()} onChange={(v) => loading.set(Boolean(v))} /><Text style={{ fontSize: 12 }}>Loading</Text></Space>
            <Space size={4} align="center"><Switch size="small" checked={showTitle()} onChange={(v) => showTitle.set(Boolean(v))} /><Text style={{ fontSize: 12 }}>Title</Text></Space>
            <Space size={4} align="center"><Switch size="small" checked={showFooter()} onChange={(v) => showFooter.set(Boolean(v))} /><Text style={{ fontSize: 12 }}>Footer</Text></Space>
            <Space size={4} align="center"><Switch size="small" checked={showHeader()} onChange={(v) => showHeader.set(Boolean(v))} /><Text style={{ fontSize: 12 }}>Header</Text></Space>
            <Space size={4} align="center"><Switch size="small" checked={hasExpand()} onChange={(v) => hasExpand.set(Boolean(v))} /><Text style={{ fontSize: 12 }}>Expand</Text></Space>
            <Space size={4} align="center"><Switch size="small" checked={hasSelection()} onChange={(v) => hasSelection.set(Boolean(v))} /><Text style={{ fontSize: 12 }}>Selection</Text></Space>
            <Space size={4} align="center"><Switch size="small" checked={hoverable()} onChange={(v) => hoverable.set(Boolean(v))} /><Text style={{ fontSize: 12 }}>RowHover</Text></Space>
            <Space size={4} align="center"><Switch size="small" checked={ellipsis()} onChange={(v) => ellipsis.set(Boolean(v))} /><Text style={{ fontSize: 12 }}>Ellipsis</Text></Space>
            <Segmented
              value={size()}
              onChange={(v) => size.set(v as "large" | "medium" | "small")}
              options={["large", "medium", "small"]}
            />
            <Segmented
              value={bottomPos()}
              onChange={(v) => bottomPos.set(v as TablePaginationPlacement)}
              options={[
                { label: "Start", value: "bottomStart" },
                { label: "Center", value: "bottomCenter" },
                { label: "End", value: "bottomEnd" },
                { label: "None", value: "none" },
              ]}
            />
          </Space>
          <Table<SimpleRow>
            columns={columns()}
            dataSource={SIMPLE_DATA}
            bordered={bordered()}
            loading={loading()}
            showHeader={showHeader()}
            rowHoverable={hoverable()}
            size={size()}
            title={showTitle() ? () => t("动态表格标题", "Dynamic Title") : undefined}
            footer={showFooter() ? () => t("动态表格页脚", "Dynamic Footer") : undefined}
            rowSelection={hasSelection() ? {} : undefined}
            expandable={hasExpand() ? { expandedRowRender: (r) => <Text style={{ fontSize: 13 }}>{r.description ?? ""}</Text> } : undefined}
            pagination={bottomPos() === "none" ? false : { pageSize: 2, placement: [bottomPos()] }}
          />
        </View>
      );
    },
  },

  // 46. 表头与单元格插槽
  {
    id: "table-demo-cell-slot",
    title: { zh: "表头与单元格插槽", en: "Header & Body Cell Slots" },
    description: {
      zh: "通过 headerCell 与 bodyCell 回调统一自定义表头与单元格渲染。",
      en: "Customize header and body cells globally via headerCell and bodyCell props.",
    },
    code: `<Table
  headerCell={({ column, title }) => column.key === "name" ? <Space><Icon name="smile" />{title}</Space> : undefined}
  bodyCell={({ column, text }) => column.key === "age" ? <Tag color="blue">{text}</Tag> : undefined}
/>`,
    render: () => {
      const { token } = useToken();
      const columns: TableColumnsType<SimpleRow> = [
        { title: "Name", dataIndex: "name", key: "name", width: 150 },
        { title: "Age", dataIndex: "age", key: "age", width: 90 },
        { title: "Address", dataIndex: "address", key: "address" },
      ];
      return (
        <Table<SimpleRow>
          columns={columns}
          dataSource={SIMPLE_DATA.slice(0, 3)}
          size="small"
          pagination={false}
          headerCell={({ column, title }) => {
            if (column.key === "name") {
              return (
                <Space size={4} align="center">
                  <Icon name="smile" size={14} color={token().colorPrimary} />
                  <Text style={{ fontWeight: "600", color: token().colorPrimary }}>{String(title ?? "")}</Text>
                </Space>
              );
            }
            return undefined;
          }}
          bodyCell={({ column, text }) => {
            if (column.key === "age") {
              return <Tag color={Number(text) > 35 ? "orange" : "blue"}>{`${String(text)} yrs`}</Tag>;
            }
            return undefined;
          }}
        />
      );
    },
  },
];
