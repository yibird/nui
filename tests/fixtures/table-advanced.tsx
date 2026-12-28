import { mount, signal, Text, View } from "nsh";
import { Button } from "nsh/base";
import {
  App,
  ConfigProvider,
  Table,
  type TableColumnsType,
  type TableKey,
  type TableSortOrder,
} from "nui";

type TabKey = "sort-filter" | "tree-sel" | "expand-merge" | "virtual-slot";

interface ScoreRow extends Record<string, unknown> {
  key: string;
  name: string;
  chinese: number;
  math: number;
  group: string;
}

const SCORE_ROWS: ScoreRow[] = [
  { key: "s1", name: "Alice", chinese: 90, math: 70, group: "A" },
  { key: "s2", name: "Bob", chinese: 90, math: 95, group: "B" },
  { key: "s3", name: "Carol", chinese: 80, math: 85, group: "A" },
  { key: "s4", name: "Dave", chinese: 95, math: 60, group: "C" },
];

interface TreeRow extends Record<string, unknown> {
  key: string;
  name: string;
  val: number;
  children?: TreeRow[];
}

const TREE_DATA: TreeRow[] = [
  {
    key: "p1",
    name: "Parent 1",
    val: 100,
    children: [
      { key: "c1", name: "Child 1", val: 40 },
      { key: "c2", name: "Child 2", val: 60 },
    ],
  },
  { key: "p2", name: "Parent 2", val: 50 },
];

const VIRTUAL_ROWS = Array.from({ length: 1200 }, (_, i) => ({
  key: `v-${i + 1}`,
  name: `VRow-${i + 1}`,
  num: i + 1,
}));

function SortFilterSection() {
  const sortLog = signal("none");
  const controlledSort = signal<TableSortOrder>(null);
  const controlledFilter = signal<string[] | null>(null);
  const filterCloseLog = signal("none");

  const multiCols: TableColumnsType<ScoreRow> = [
    { key: "name", title: "Name", dataIndex: "name" },
    {
      key: "chinese",
      title: "Chinese",
      dataIndex: "chinese",
      sorter: { compare: (a, b) => a.chinese - b.chinese, multiple: 2 },
    },
    {
      key: "math",
      title: "Math",
      dataIndex: "math",
      sorter: { compare: (a, b) => a.math - b.math, multiple: 1 },
    },
    {
      key: "group",
      title: "Group",
      dataIndex: "group",
      filterMode: "tree",
      filterSearch: true,
      filters: [
        {
          text: "AB",
          value: "AB",
          children: [
            { text: "GroupA", value: "A" },
            { text: "GroupB", value: "B" },
          ],
        },
        { text: "GroupC", value: "C" },
      ],
      onFilter: (v, r) => r.group === String(v),
    },
  ];

  const resetCols = (): TableColumnsType<ScoreRow> => [
    {
      key: "name",
      title: "RName",
      dataIndex: "name",
      filterOnClose: false,
      filterDropdown: ({ selectedKeys, setSelectedKeys, confirm, clearFilters, close }) => (
        <View style={{ padding: 8, gap: 6 }}>
          <Button
            testID="custom-filter-pick-bob"
            onPress={() => setSelectedKeys(["Bob"])}
            style={{ padding: 4, borderWidth: 1, borderColor: "#d9d9d9" }}
          >
            <Text>PickBob</Text>
          </Button>
          <Button
            testID="custom-filter-confirm"
            onPress={() => confirm({ closeDropdown: true })}
            style={{ padding: 4, borderWidth: 1, borderColor: "#1677ff" }}
          >
            <Text>DoConfirm</Text>
          </Button>
          <Button
            testID="custom-filter-clear"
            onPress={() => clearFilters?.({ confirm: true, closeDropdown: true })}
            style={{ padding: 4, borderWidth: 1, borderColor: "#d9d9d9" }}
          >
            <Text>DoClear</Text>
          </Button>
          <Button
            testID="custom-filter-close"
            onPress={() => close()}
            style={{ padding: 4, borderWidth: 1, borderColor: "#d9d9d9" }}
          >
            <Text>{`Draft:${selectedKeys.join(",")}`}</Text>
          </Button>
        </View>
      ),
      filteredValue: controlledFilter(),
      onFilter: (v, r) => r.name === String(v),
    },
    {
      key: "math",
      title: "RMath",
      dataIndex: "math",
      sorter: (a, b) => a.math - b.math,
      sortOrder: controlledSort(),
    },
  ];

  return (
    <View testID="sort-filter-section" style={{ gap: 12 }}>
      <Text testID="multi-sort-log">{`SortLog:${sortLog()}`}</Text>
      <View testID="multi-table">
        <Table<ScoreRow>
          columns={multiCols}
          dataSource={SCORE_ROWS}
          size="small"
          pagination={false}
          onChange={(_, __, sorter) => {
            const arr = Array.isArray(sorter) ? sorter : sorter.order ? [sorter] : [];
            sortLog.set(arr.map((s) => `${String(s.columnKey)}:${s.order}`).join("|") || "none");
          }}
        />
      </View>

      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button testID="btn-set-sort" onPress={() => controlledSort.set("descend")} style={{ padding: 4, borderWidth: 1 }}>
          <Text>SetDesc</Text>
        </Button>
        <Button
          testID="btn-clear-all"
          onPress={() => {
            controlledSort.set(null);
            controlledFilter.set(null);
          }}
          style={{ padding: 4, borderWidth: 1 }}
        >
          <Text>ResetAll</Text>
        </Button>
        <Text testID="filter-close-log">{`FilterClose:${filterCloseLog()}`}</Text>
      </View>

      <View testID="controlled-table">
        <Table<ScoreRow>
          columns={resetCols()}
          dataSource={SCORE_ROWS}
          size="small"
          pagination={false}
          onChange={(_, filters, sorter) => {
            const s = Array.isArray(sorter) ? sorter[0] : sorter;
            controlledSort.set(s?.order ?? null);
            const nf = filters.name as string[] | null;
            controlledFilter.set(nf ?? null);
            filterCloseLog.set(nf ? nf.join(",") : "none");
          }}
        />
      </View>
    </View>
  );
}

function TreeSelectionSection() {
  const selKeys = signal<TableKey[]>([]);
  const preservedInfo = signal("");
  const page = signal(1);
  const rowsAll = [
    { key: "k1", name: "PageRow1" },
    { key: "k2", name: "PageRow2" },
    { key: "k3", name: "PageRow3" },
    { key: "k4", name: "PageRow4" },
  ];
  const preservedKeys = signal<TableKey[]>([]);

  const treeCols: TableColumnsType<TreeRow> = [
    { key: "name", title: "Node", dataIndex: "name" },
    { key: "val", title: "Val", dataIndex: "val" },
  ];

  const curPageRows = () => rowsAll.slice((page() - 1) * 2, page() * 2);

  return (
    <View testID="tree-sel-section" style={{ gap: 12 }}>
      <Text testID="tree-sel-keys">{`TreeSel:${selKeys().join(",")}`}</Text>
      <Table<TreeRow>
        columns={treeCols}
        dataSource={TREE_DATA}
        size="small"
        pagination={false}
        expandable={{ defaultExpandAllRows: true, indentSize: 18 }}
        rowSelection={{
          checkStrictly: false,
          selectedRowKeys: selKeys(),
          onChange: (ks) => selKeys.set(ks),
        }}
      />

      <Text testID="preserved-info">{`Preserved:${preservedInfo()}`}</Text>
      <View testID="preserve-table">
        <Table
          columns={[{ key: "name", title: "Item", dataIndex: "name" }]}
          dataSource={curPageRows()}
          size="small"
          pagination={{
            current: page(),
            pageSize: 2,
            total: 4,
            onChange: (p) => page.set(p),
          }}
          rowSelection={{
            preserveSelectedRowKeys: true,
            selectedRowKeys: preservedKeys(),
            selections: true,
            onChange: (ks, recs) => {
              preservedKeys.set(ks);
              preservedInfo.set(recs.map((r) => String(r.name)).join(","));
            },
          }}
        />
      </View>
    </View>
  );
}

function ExpandMergeSection() {
  const expandAllLog = signal("none");
  const showSecret = signal(false);

  const cols = (): TableColumnsType<Record<string, unknown>> => [
    { key: "name", title: "MName", dataIndex: "name", width: 120 },
    Table.EXPAND_COLUMN,
    {
      key: "a",
      title: "ColA",
      dataIndex: "a",
      colSpan: 2,
      onCell: (_, idx) => ({ colSpan: idx === 0 ? 2 : 1 }),
    },
    {
      key: "b",
      title: "ColB",
      dataIndex: "b",
      colSpan: 0,
      onCell: (_, idx) => ({ colSpan: idx === 0 ? 0 : 1 }),
    },
    { key: "secret", title: "SecretCol", dataIndex: "secret", hidden: !showSecret() },
  ];

  const rows = [
    { key: "m1", name: "First", a: "MergedVal", b: "HiddenCell", secret: "TopSecret" },
    { key: "m2", name: "Second", a: "A2", b: "B2", secret: "Secret2" },
  ];

  return (
    <View testID="expand-merge-section" style={{ gap: 12 }}>
      <Text testID="expand-all-log">{`ExpandAll:${expandAllLog()}`}</Text>
      <Button testID="btn-toggle-secret" onPress={() => showSecret.update((v) => !v)} style={{ padding: 4, borderWidth: 1 }}>
        <Text>ToggleSecret</Text>
      </Button>
      <Table
        columns={cols()}
        dataSource={rows}
        size="small"
        bordered
        pagination={false}
        expandable={{
          showExpandAll: true,
          onExpandAll: (expanded, rs) => expandAllLog.set(`${expanded}:${rs.length}`),
          expandedRowRender: (r) => <Text>{`ExpBody:${String(r.name)}`}</Text>,
        }}
        summary={() => (
          <Table.Summary fixed="top">
            <Table.Summary.Row>
              <Table.Summary.Cell index={0}>
                <Text>TopSum</Text>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={1} colSpan={3}>
                <Text>SumBody</Text>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          </Table.Summary>
        )}
      />
    </View>
  );
}

function VirtualSlotSection() {
  return (
    <View testID="virtual-slot-section" style={{ gap: 12 }}>
      <Table
        virtual
        size="small"
        columns={[
          { key: "name", title: "VName", dataIndex: "name", width: 160, fixed: "left" },
          { key: "num", title: "VNum", dataIndex: "num", width: 120 },
        ]}
        dataSource={VIRTUAL_ROWS}
        scroll={{ x: 400, y: 200 }}
        pagination={false}
        headerCell={({ column, title }) =>
          column.key === "name" ? <Text>{`HDR:${String(title)}`}</Text> : undefined
        }
        bodyCell={({ column, text }) =>
          column.key === "num" ? <Text>{`#${String(text)}`}</Text> : undefined
        }
      />

      <Table
        columns={[{ key: "a", title: "EmptyCol", dataIndex: "a" }]}
        dataSource={[]}
        pagination={false}
        emptyText={<Text>CustomNoData</Text>}
      />
    </View>
  );
}

function Fixture() {
  const tab = signal<TabKey>("sort-filter");
  return (
    <ConfigProvider>
      <App>
        <View style={{ flex: 1, padding: 16, gap: 12 }}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button testID="tab-sort-filter" onPress={() => tab.set("sort-filter")} style={{ padding: 6, borderWidth: 1 }}>
              <Text>SortFilter</Text>
            </Button>
            <Button testID="tab-tree-sel" onPress={() => tab.set("tree-sel")} style={{ padding: 6, borderWidth: 1 }}>
              <Text>TreeSel</Text>
            </Button>
            <Button testID="tab-expand-merge" onPress={() => tab.set("expand-merge")} style={{ padding: 6, borderWidth: 1 }}>
              <Text>ExpandMerge</Text>
            </Button>
            <Button testID="tab-virtual-slot" onPress={() => tab.set("virtual-slot")} style={{ padding: 6, borderWidth: 1 }}>
              <Text>VirtualSlot</Text>
            </Button>
          </View>
          <If when={tab() === "sort-filter"}><SortFilterSection /></If>
          <If when={tab() === "tree-sel"}><TreeSelectionSection /></If>
          <If when={tab() === "expand-merge"}><ExpandMergeSection /></If>
          <If when={tab() === "virtual-slot"}><VirtualSlotSection /></If>
        </View>
      </App>
    </ConfigProvider>
  );
}

mount(() => <Fixture />);
