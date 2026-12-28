import { signal, Text, View } from "nsh";
import {
  Button,
  Icon,
  Input,
  Radio,
  RadioGroup,
  Segmented,
  Space,
  Table,
  Tag,
  useToken,
  type ColumnFilterItem,
  type TableColumnsType,
  type TableFilterValue,
  type TableKey,
  type TablePaginationConfig,
  type TablePaginationPlacement,
  type TableSortOrder,
} from "nui";
import { t } from "../state";
import type { DemoItemSpec } from "../types";

interface BasicRow extends Record<string, unknown> {
  key: string;
  name: string;
  age: number;
  address: string;
  tags: string[];
}

const BASIC_DATA: BasicRow[] = [
  { key: "1", name: "John Brown", age: 32, address: "New York No. 1 Lake Park", tags: ["nice", "developer"] },
  { key: "2", name: "Jim Green", age: 42, address: "London No. 1 Lake Park", tags: ["loser"] },
  { key: "3", name: "Joe Black", age: 32, address: "Sydney No. 1 Lake Park", tags: ["cool", "teacher"] },
];

interface WideRow extends Record<string, unknown> {
  key: string;
  name: string;
  age: number;
  address: string;
  col1?: string;
  col2?: string;
  col3?: string;
  col4?: string;
  col5?: string;
  col6?: string;
}

const WIDE_DATA: WideRow[] = Array.from({ length: 12 }, (_, i) => ({
  key: String(i + 1),
  name: `Edward King ${i + 1}`,
  age: 28 + (i % 15),
  address: `London Park Lane no. ${i + 1}`,
  col1: `Value A-${i + 1}`,
  col2: `Value B-${i + 1}`,
  col3: `Value C-${i + 1}`,
  col4: `Value D-${i + 1}`,
  col5: `Value E-${i + 1}`,
  col6: `Value F-${i + 1}`,
}));

interface ScoreRow extends Record<string, unknown> {
  key: string;
  name: string;
  chinese: number;
  math: number;
  english: number;
}

const SCORE_DATA: ScoreRow[] = [
  { key: "1", name: "John Brown", chinese: 98, math: 60, english: 70 },
  { key: "2", name: "Jim Green", chinese: 98, math: 66, english: 89 },
  { key: "3", name: "Joe Black", chinese: 98, math: 90, english: 70 },
  { key: "4", name: "Jim Red", chinese: 88, math: 99, english: 89 },
];

interface MergeRow extends Record<string, unknown> {
  key: string;
  name: string;
  age: number;
  tel: string;
  phone: number;
  address: string;
}

const MERGE_DATA: MergeRow[] = [
  { key: "1", name: "John Brown", age: 32, tel: "0571-22098909", phone: 18889898989, address: "New York No. 1 Lake Park" },
  { key: "2", name: "Jim Green", age: 42, tel: "0571-22098333", phone: 18889898888, address: "London No. 1 Lake Park" },
  { key: "3", name: "Joe Black", age: 32, tel: "0575-22098909", phone: 18900010002, address: "Sydney No. 1 Lake Park" },
  { key: "4", name: "Jim Red", age: 18, tel: "0575-22098909", phone: 18900010002, address: "London No. 2 Lake Park" },
  { key: "5", name: "Jake White", age: 18, tel: "0575-22098909", phone: 18900010002, address: "Dublin No. 2 Lake Park" },
];

interface AjaxRow extends Record<string, unknown> {
  key: string;
  name: string;
  gender: "male" | "female";
  email: string;
  score: number;
}

const MOCK_SERVER_ROWS: AjaxRow[] = Array.from({ length: 24 }, (_, i) => ({
  key: `srv-${i + 1}`,
  name: `${["Olivia", "Liam", "Emma", "Noah", "Ava", "Lucas"][i % 6]} ${i + 1}`,
  gender: i % 2 === 0 ? "female" : "male",
  email: `user${i + 1}@antdv-next.dev`,
  score: 60 + ((i * 17) % 41),
}));

export const TABLE_DEMOS_A: DemoItemSpec[] = [
  // 1. 基础用法
  {
    id: "table-demo-basic",
    title: { zh: "基础用法", en: "Basic Usage" },
    description: {
      zh: "简单的表格，最后一列是各种操作。",
      en: "Simple table with actions in the last column.",
    },
    code: `const columns: TableColumnsType<DataType> = [
  { title: "Name", dataIndex: "name", key: "name", render: (v) => <Text>{v}</Text> },
  { title: "Age", dataIndex: "age", key: "age" },
  { title: "Address", dataIndex: "address", key: "address" },
  { title: "Tags", dataIndex: "tags", key: "tags", render: (tags) => ... },
  { title: "Action", key: "action", render: (_, r) => <Space>...</Space> },
];

<Table columns={columns} dataSource={data} pagination={false} />`,
    render: () => {
      const { token } = useToken();
      const columns = (): TableColumnsType<BasicRow> => [
        {
          title: t("姓名", "Name"),
          dataIndex: "name",
          key: "name",
          render: (val) => (
            <Text style={{ color: token().colorPrimary, fontWeight: "500" }}>{String(val ?? "")}</Text>
          ),
        },
        { title: t("年龄", "Age"), dataIndex: "age", key: "age", width: 80 },
        { title: t("住址", "Address"), dataIndex: "address", key: "address" },
        {
          title: t("标签", "Tags"),
          dataIndex: "tags",
          key: "tags",
          render: (val) => (
            <Space size={4} wrap>
              {(Array.isArray(val) ? val : []).map((tag) => {
                const s = String(tag);
                const color = s === "loser" ? "volcano" : s.length > 5 ? "geekblue" : "green";
                return <Tag color={color}>{s.toUpperCase()}</Tag>;
              })}
            </Space>
          ),
        },
        {
          title: t("操作", "Action"),
          key: "action",
          render: (_, record) => (
            <Space size={10}>
              <Text style={{ color: token().colorPrimary, fontSize: 13 }}>{`${t("邀请", "Invite")} ${record.name.split(" ")[0]}`}</Text>
              <Text style={{ color: token().colorError, fontSize: 13 }}>{t("删除", "Delete")}</Text>
            </Space>
          ),
        },
      ];
      return <Table<BasicRow> columns={columns()} dataSource={BASIC_DATA} pagination={false} scroll={{ x: 640 }} />;
    },
  },

  // 2. 带边框
  {
    id: "table-demo-bordered",
    title: { zh: "带边框", en: "Border" },
    description: {
      zh: "添加表格边框线，页头和页脚。",
      en: "Add border, title, and footer for the table.",
    },
    code: `<Table
  bordered
  columns={columns}
  dataSource={data}
  title={() => "Header"}
  footer={() => "Footer"}
  pagination={false}
/>`,
    render: () => {
      const { token } = useToken();
      const columns = (): TableColumnsType<Record<string, unknown>> => [
        {
          title: t("姓名", "Name"),
          dataIndex: "name",
          render: (v) => <Text style={{ color: token().colorPrimary }}>{String(v ?? "")}</Text>,
        },
        { title: t("资产", "Cash Assets"), dataIndex: "money", align: "right" },
        { title: t("住址", "Address"), dataIndex: "address" },
      ];
      const rows = [
        { key: "1", name: "John Brown", money: "￥300,000.00", address: "New York No. 1 Lake Park" },
        { key: "2", name: "Jim Green", money: "￥1,256,000.00", address: "London No. 1 Lake Park" },
        { key: "3", name: "Joe Black", money: "￥120,000.00", address: "Sydney No. 1 Lake Park" },
      ];
      return (
        <Table
          bordered
          columns={columns()}
          dataSource={rows}
          pagination={false}
          title={() => t("表格标题 (Header)", "Header")}
          footer={() => t("表格页脚 (Footer)", "Footer")}
        />
      );
    },
  },

  // 3. 异步数据
  {
    id: "table-demo-ajax",
    title: { zh: "异步数据", en: "Ajax" },
    description: {
      zh: "演示从服务端分页读取数据，支持服务端筛选、排序、loading 效果与 preserveSelectedRowKeys。",
      en: "Simulated async remote fetch with server-side sort/filter/pagination, loading spinner, and preserveSelectedRowKeys.",
    },
    code: `<Table
  columns={columns}
  dataSource={rows()}
  loading={loading()}
  pagination={{ current: page(), pageSize: pageSize(), total: total(), showSizeChanger: true }}
  rowSelection={{ preserveSelectedRowKeys: true, selectedRowKeys: selectedKeys(), onChange: ... }}
  onChange={handleTableChange}
/>`,
    render: () => {
      const rows = signal<AjaxRow[]>(MOCK_SERVER_ROWS.slice(0, 5));
      const loading = signal(false);
      const page = signal(1);
      const pageSize = signal(5);
      const total = signal(MOCK_SERVER_ROWS.length);
      const selectedKeys = signal<TableKey[]>([]);
      const preservedNames = signal<string[]>([]);
      const currentGender = signal<string[]>([]);
      const currentOrder = signal<TableSortOrder>(null);

      const fetchServer = (nextPage: number, nextSize: number, genders: string[], order: TableSortOrder) => {
        loading.set(true);
        setTimeout(() => {
          let list = [...MOCK_SERVER_ROWS];
          if (genders.length > 0) {
            list = list.filter((r) => genders.includes(r.gender));
          }
          if (order === "ascend") list.sort((a, b) => a.score - b.score);
          if (order === "descend") list.sort((a, b) => b.score - a.score);
          total.set(list.length);
          const start = (nextPage - 1) * nextSize;
          rows.set(list.slice(start, start + nextSize));
          page.set(nextPage);
          pageSize.set(nextSize);
          currentGender.set(genders);
          currentOrder.set(order);
          loading.set(false);
        }, 320);
      };

      const columns = (): TableColumnsType<AjaxRow> => [
        { title: t("姓名", "Name"), dataIndex: "name", key: "name", width: 140 },
        {
          title: t("性别", "Gender"),
          dataIndex: "gender",
          key: "gender",
          width: 110,
          filters: [
            { text: "Male", value: "male" },
            { text: "Female", value: "female" },
          ],
          filteredValue: currentGender().length > 0 ? currentGender() : null,
        },
        {
          title: t("评分", "Score"),
          dataIndex: "score",
          key: "score",
          width: 100,
          align: "right",
          sorter: true,
          sortOrder: currentOrder(),
        },
        { title: t("邮箱", "Email"), dataIndex: "email", key: "email" },
      ];

      return (
        <View style={{ gap: 10 }}>
          <Space wrap align="center">
            <Tag color="blue">{`${t("跨页已选", "Preserved selected")}: ${selectedKeys().length}`}</Tag>
            <If when={preservedNames().length > 0}>
              <Text style={{ fontSize: 12 }}>{preservedNames().slice(0, 4).join(", ")}{preservedNames().length > 4 ? "..." : ""}</Text>
            </If>
            <Button size="small" onPress={() => fetchServer(1, pageSize(), [], null)}>
              {t("重置远程查询", "Reload")}
            </Button>
          </Space>
          <Table<AjaxRow>
            columns={columns()}
            dataSource={rows()}
            rowKey="key"
            size="small"
            loading={{ spinning: loading(), tip: t("加载中...", "Loading...") }}
            pagination={{ current: page(), pageSize: pageSize(), total: total(), showSizeChanger: true, pageSizeOptions: [5, 10] }}
            rowSelection={{
              preserveSelectedRowKeys: true,
              selectedRowKeys: selectedKeys(),
              onChange: (keys, recs) => {
                selectedKeys.set(keys);
                preservedNames.set(recs.map((r) => r.name));
              },
            }}
            onChange={(pag: TablePaginationConfig, filters: Record<string, TableFilterValue | null>, sorter) => {
              const s = Array.isArray(sorter) ? sorter[0] : sorter;
              const gs = (filters.gender ?? []).map(String);
              fetchServer(pag.current ?? 1, pag.pageSize ?? 5, gs, s?.order ?? null);
            }}
          />
        </View>
      );
    },
  },

  // 4. 分页
  {
    id: "table-demo-pagination",
    title: { zh: "分页", en: "Pagination Settings" },
    description: {
      zh: "通过 pagination.placement 配置上下分页位置（如 topStart / bottomEnd / none）。",
      en: "Configure top and bottom pagination placements via pagination.placement.",
    },
    code: `<Table
  columns={columns}
  dataSource={data}
  pagination={{ placement: [topPos(), bottomPos()], pageSize: 4, showQuickJumper: true }}
/>`,
    render: () => {
      const topPos = signal<TablePaginationPlacement>("topStart");
      const bottomPos = signal<TablePaginationPlacement>("bottomEnd");
      const columns = (): TableColumnsType<WideRow> => [
        { title: t("姓名", "Name"), dataIndex: "name", key: "name" },
        { title: t("年龄", "Age"), dataIndex: "age", key: "age", width: 80 },
        { title: t("住址", "Address"), dataIndex: "address", key: "address" },
      ];
      return (
        <View style={{ gap: 12 }}>
          <Space wrap align="center">
            <Text style={{ fontSize: 13 }}>Top:</Text>
            <RadioGroup
              value={topPos()}
              onChange={(val) => topPos.set(val as TablePaginationPlacement)}
            >
              <Radio value="topStart">topStart</Radio>
              <Radio value="topCenter">topCenter</Radio>
              <Radio value="topEnd">topEnd</Radio>
              <Radio value="none">none</Radio>
            </RadioGroup>
          </Space>
          <Space wrap align="center">
            <Text style={{ fontSize: 13 }}>Bottom:</Text>
            <RadioGroup
              value={bottomPos()}
              onChange={(val) => bottomPos.set(val as TablePaginationPlacement)}
            >
              <Radio value="bottomStart">bottomStart</Radio>
              <Radio value="bottomCenter">bottomCenter</Radio>
              <Radio value="bottomEnd">bottomEnd</Radio>
              <Radio value="none">none</Radio>
            </RadioGroup>
          </Space>
          <Table<WideRow>
            columns={columns()}
            dataSource={WIDE_DATA}
            size="small"
            pagination={{
              placement: [topPos(), bottomPos()],
              pageSize: 4,
              showSizeChanger: true,
              showQuickJumper: true,
              pageSizeOptions: [4, 8, 12],
              showTotal: (tot, range) => `${range[0]}-${range[1]} / ${tot}`,
            }}
          />
        </View>
      );
    },
  },

  // 5. 尺寸
  {
    id: "table-demo-size",
    title: { zh: "尺寸", en: "Size" },
    description: {
      zh: "提供 large、medium、small 三种密度尺寸。",
      en: "Supports large, medium, and small density sizes.",
    },
    code: `<Table columns={columns} dataSource={data} size={size()} pagination={false} />`,
    render: () => {
      const size = signal<"large" | "medium" | "small">("medium");
      const columns = (): TableColumnsType<BasicRow> => [
        { title: t("姓名", "Name"), dataIndex: "name" },
        { title: t("年龄", "Age"), dataIndex: "age", width: 80 },
        { title: t("住址", "Address"), dataIndex: "address" },
      ];
      return (
        <View style={{ gap: 12 }}>
          <Segmented
            value={size()}
            onChange={(v) => size.set(v as "large" | "medium" | "small")}
            options={[
              { label: "large", value: "large" },
              { label: "medium", value: "medium" },
              { label: "small", value: "small" },
            ]}
          />
          <Table<BasicRow> columns={columns()} dataSource={BASIC_DATA} size={size()} pagination={false} />
        </View>
      );
    },
  },

  // 6. 粘性表头
  {
    id: "table-demo-sticky",
    title: { zh: "粘性表头", en: "Fixed Header and Scroll Bar with Page" },
    description: {
      zh: "设置 sticky 属性开启粘性表头，配合 scroll.x / scroll.y 在容器内滚动时固定表头。",
      en: "Set sticky to keep header pinned while scrolling inside the container.",
    },
    code: `<Table sticky={{ offsetHeader: 0 }} columns={columns} dataSource={data} scroll={{ x: 860, y: 200 }} pagination={false} />`,
    render: () => {
      const columns = (): TableColumnsType<WideRow> => [
        { title: "Full Name", width: 150, dataIndex: "name", key: "name", fixed: "left" },
        { title: "Age", width: 80, dataIndex: "age", key: "age" },
        { title: "Column 1", dataIndex: "col1", key: "1", width: 140 },
        { title: "Column 2", dataIndex: "col2", key: "2", width: 140 },
        { title: "Column 3", dataIndex: "col3", key: "3", width: 140 },
        { title: "Column 4", dataIndex: "col4", key: "4", width: 140 },
        { title: "Action", key: "op", fixed: "right", width: 90, render: () => <Tag color="blue">Action</Tag> },
      ];
      return (
        <Table<WideRow>
          sticky={{ offsetHeader: 0 }}
          columns={columns()}
          dataSource={WIDE_DATA}
          scroll={{ x: 880, y: 200 }}
          size="small"
          pagination={false}
        />
      );
    },
  },

  // 7. 固定表头
  {
    id: "table-demo-fixed-header",
    title: { zh: "固定表头", en: "Fixed Header" },
    description: {
      zh: "方便一页内展示大量数据，通过 scroll.y 限定表体高度。",
      en: "Display large data in one page by setting scroll.y.",
    },
    code: `<Table columns={columns} dataSource={data} scroll={{ y: 180 }} pagination={false} />`,
    render: () => {
      const columns = (): TableColumnsType<WideRow> => [
        { title: t("姓名", "Name"), dataIndex: "name", width: 150 },
        { title: t("年龄", "Age"), dataIndex: "age", width: 80 },
        { title: t("住址", "Address"), dataIndex: "address" },
      ];
      return (
        <Table<WideRow>
          columns={columns()}
          dataSource={WIDE_DATA}
          scroll={{ y: 180 }}
          size="small"
          pagination={false}
        />
      );
    },
  },

  // 8. 自动高度
  {
    id: "table-demo-auto-height",
    title: { zh: "自动高度", en: "Auto Height" },
    description: {
      zh: "通过外层容器高度测量动态计算 scroll.y，实现 Table 自动填充容器高度。",
      en: "Dynamically compute scroll.y from the wrapper container height.",
    },
    code: `<View style={{ height: containerH() }} onLayout={(e) => height.set(e.bounds.size.height)}>
  <Table scroll={{ y: Math.max(80, height() - 42) }} ... />
</View>`,
    render: () => {
      const containerH = signal(220);
      const measuredH = signal(220);
      const columns = (): TableColumnsType<WideRow> => [
        { title: t("姓名", "Name"), dataIndex: "name", width: 150 },
        { title: t("年龄", "Age"), dataIndex: "age", width: 80 },
        { title: t("住址", "Address"), dataIndex: "address" },
      ];
      return (
        <View style={{ gap: 10 }}>
          <Segmented
            value={String(containerH())}
            onChange={(v) => containerH.set(Number(v))}
            options={[
              { label: "180px", value: "180" },
              { label: "220px", value: "220" },
              { label: "300px", value: "300" },
            ]}
          />
          <View
            onLayout={(e) => {
              const h = Math.round(e.bounds.size.height);
              if (h > 0 && h !== measuredH()) measuredH.set(h);
            }}
            style={{ height: containerH(), overflow: "hidden", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 6 }}
          >
            <Table<WideRow>
              columns={columns()}
              dataSource={WIDE_DATA}
              size="small"
              scroll={{ y: Math.max(80, measuredH() - 40) }}
              pagination={false}
            />
          </View>
        </View>
      );
    },
  },

  // 9. 固定列
  {
    id: "table-demo-fixed-columns",
    title: { zh: "固定列", en: "Fixed Columns" },
    description: {
      zh: "通过 column.fixed='left' 或 'right' 固定首尾列，配合 scroll.x 横向滚动。",
      en: "Pin leading and trailing columns while scrolling horizontally.",
    },
    code: `<Table columns={columns} dataSource={data} scroll={{ x: 1020 }} pagination={false} />`,
    render: () => {
      const columns = (): TableColumnsType<WideRow> => [
        { title: "Full Name", width: 140, dataIndex: "name", key: "name", fixed: "left" },
        { title: "Age", width: 70, dataIndex: "age", key: "age", fixed: "left" },
        { title: "Column 1", dataIndex: "col1", key: "1", width: 150 },
        { title: "Column 2", dataIndex: "col2", key: "2", width: 150 },
        { title: "Column 3", dataIndex: "col3", key: "3", width: 150 },
        { title: "Column 4", dataIndex: "col4", key: "4", width: 150 },
        { title: "Column 5", dataIndex: "col5", key: "5", width: 150 },
        { title: "Action", key: "op", fixed: "right", width: 90, render: () => <Tag color="processing">Edit</Tag> },
      ];
      return <Table<WideRow> columns={columns()} dataSource={WIDE_DATA.slice(0, 4)} scroll={{ x: 1050 }} size="small" pagination={false} />;
    },
  },

  // 10. 固定列与表头
  {
    id: "table-demo-fixed-columns-header",
    title: { zh: "固定列与表头", en: "Fixed Columns and Header" },
    description: {
      zh: "同时设置 fixed 列与 scroll.x / scroll.y，适合展示大量数据和数据列。",
      en: "Pin both columns and header simultaneously.",
    },
    code: `<Table columns={columns} dataSource={data} scroll={{ x: 1050, y: 190 }} />`,
    render: () => {
      const columns = (): TableColumnsType<WideRow> => [
        { title: "Full Name", width: 140, dataIndex: "name", key: "name", fixed: "left" },
        { title: "Age", width: 70, dataIndex: "age", key: "age" },
        { title: "Column 1", dataIndex: "col1", key: "1", width: 150 },
        { title: "Column 2", dataIndex: "col2", key: "2", width: 150 },
        { title: "Column 3", dataIndex: "col3", key: "3", width: 150 },
        { title: "Column 4", dataIndex: "col4", key: "4", width: 150 },
        { title: "Column 5", dataIndex: "col5", key: "5", width: 150 },
        { title: "Action", key: "op", fixed: "right", width: 90, render: () => <Tag color="blue">View</Tag> },
      ];
      return (
        <Table<WideRow>
          columns={columns()}
          dataSource={WIDE_DATA}
          scroll={{ x: 1050, y: 190 }}
          size="small"
          pagination={false}
        />
      );
    },
  },

  // 11. 超宽固定列
  {
    id: "table-demo-fixed-gapped-columns",
    title: { zh: "超宽固定列", en: "Fixed Gapped Columns" },
    description: {
      zh: "混合固定列，滚动到一定距离后自动堆叠，推荐配合 bordered 使用。",
      en: "Interleaved fixed columns that stack as you scroll horizontally.",
    },
    code: `<Table bordered columns={columns} dataSource={data} scroll={{ x: 1120 }} pagination={false} />`,
    render: () => {
      const columns = (): TableColumnsType<WideRow> => [
        { title: "Full Name", width: 130, dataIndex: "name", key: "name", fixed: "left" },
        { title: "Column 1", dataIndex: "col1", key: "1", width: 150 },
        { title: "Age (Fixed)", width: 100, dataIndex: "age", key: "age", fixed: "left" },
        { title: "Column 2", dataIndex: "col2", key: "2", width: 150 },
        { title: "Column 3", dataIndex: "col3", key: "3", width: 150 },
        { title: "Column 4 (Fixed)", dataIndex: "col4", key: "4", width: 130, fixed: "right" },
        { title: "Column 5", dataIndex: "col5", key: "5", width: 150 },
        { title: "Action", key: "op", fixed: "right", width: 90, render: () => <Text style={{ color: "#1677ff" }}>Edit</Text> },
      ];
      return <Table<WideRow> bordered columns={columns()} dataSource={WIDE_DATA.slice(0, 4)} scroll={{ x: 1120 }} size="small" pagination={false} />;
    },
  },

  // 12. 窄屏表格
  {
    id: "table-demo-narrow",
    title: { zh: "窄屏表格", en: "Narrow Table" },
    description: {
      zh: "展示窄容器下的紧凑型表格布局。",
      en: "Compact table suited for narrow cards or drawers.",
    },
    code: `<View style={{ width: 340 }}><Table size="small" columns={columns} dataSource={data} /></View>`,
    render: () => {
      const columns = (): TableColumnsType<BasicRow> => [
        { title: t("姓名", "Name"), dataIndex: "name", ellipsis: true },
        { title: t("年龄", "Age"), dataIndex: "age", width: 56, align: "right" },
        { title: t("住址", "Address"), dataIndex: "address", ellipsis: true },
      ];
      return (
        <View style={{ maxWidth: 340 }}>
          <Table<BasicRow> columns={columns()} dataSource={BASIC_DATA} size="small" pagination={false} bordered />
        </View>
      );
    },
  },

  // 13. 响应式
  {
    id: "table-demo-responsive",
    title: { zh: "响应式", en: "Responsive" },
    description: {
      zh: "通过 column.responsive 指定列在不同屏幕断点下的显示与隐藏。",
      en: "Show or hide columns based on active viewport breakpoints.",
    },
    code: `const columns = [
  { title: "Name", dataIndex: "name" },
  { title: "Age (md+)", dataIndex: "age", responsive: ["md", "lg", "xl", "xxl"] },
  { title: "Address (lg+)", dataIndex: "address", responsive: ["lg", "xl", "xxl"] },
];`,
    render: () => {
      const columns = (): TableColumnsType<BasicRow> => [
        { title: t("姓名 (始终显示)", "Name (Always)"), dataIndex: "name" },
        { title: t("年龄 (md+)", "Age (md+)"), dataIndex: "age", responsive: ["md", "lg", "xl", "xxl"], width: 120 },
        { title: t("住址 (lg+)", "Address (lg+)"), dataIndex: "address", responsive: ["lg", "xl", "xxl"] },
      ];
      return <Table<BasicRow> columns={columns()} dataSource={BASIC_DATA} size="small" pagination={false} />;
    },
  },

  // 14. 分组表头
  {
    id: "table-demo-grouping-columns",
    title: { zh: "分组表头", en: "Grouping Table Head" },
    description: {
      zh: "columns[n] 内嵌 children，以渲染多级分组表头。",
      en: "Nest column definitions via children to build multi-level grouped headers.",
    },
    code: `const columns = [
  { title: "Name", dataIndex: "name", width: 120 },
  { title: "Other", children: [
    { title: "Age", dataIndex: "age", width: 80 },
    { title: "Address", children: [{ title: "Street", dataIndex: "street" }, { title: "Block", dataIndex: "block" }] },
  ]},
];`,
    render: () => {
      const columns = (): TableColumnsType<Record<string, unknown>> => [
        { title: "Name", dataIndex: "name", key: "name", width: 120, fixed: "left" },
        {
          title: "Other",
          key: "other",
          children: [
            { title: "Age", dataIndex: "age", key: "age", width: 70, sorter: (a, b) => Number(a.age) - Number(b.age) },
            {
              title: "Address",
              key: "addr",
              children: [
                { title: "Street", dataIndex: "street", key: "street", width: 130 },
                { title: "Building", dataIndex: "building", key: "building", width: 90 },
              ],
            },
          ],
        },
        {
          title: "Company",
          key: "company",
          children: [
            { title: "Company Address", dataIndex: "companyAddress", key: "companyAddress", width: 160 },
            { title: "Company Name", dataIndex: "companyName", key: "companyName", width: 130 },
          ],
        },
        { title: "Gender", dataIndex: "gender", key: "gender", width: 80, fixed: "right" },
      ];
      const data = Array.from({ length: 4 }, (_, i) => ({
        key: String(i + 1),
        name: `John Brown ${i + 1}`,
        age: 20 + i * 5,
        street: "Lake Park",
        building: `C-${i + 1}`,
        companyAddress: "Lake Street 42",
        companyName: "SoftLake Co",
        gender: i % 2 === 0 ? "M" : "F",
      }));
      return <Table bordered columns={columns()} dataSource={data} scroll={{ x: 780 }} size="small" pagination={false} />;
    },
  },

  // 15. 合并单元格
  {
    id: "table-demo-colspan-rowspan",
    title: { zh: "合并单元格", en: "ColSpan and RowSpan" },
    description: {
      zh: "表头支持 colSpan 列合并，表体通过 onCell 返回 colSpan / rowSpan 实现行列合并。",
      en: "Merge header columns with colSpan and body cells via onCell colSpan/rowSpan.",
    },
    code: `{
  title: "Phone",
  colSpan: 2,
  dataIndex: "tel",
  onCell: (_, idx) => ({ rowSpan: idx === 2 ? 2 : idx === 3 ? 0 : 1 }),
}`,
    render: () => {
      const columns = (): TableColumnsType<MergeRow> => [
        {
          title: "RowHead",
          dataIndex: "key",
          width: 72,
          rowScope: "row",
        },
        {
          title: "Name",
          dataIndex: "name",
          width: 120,
          render: (v) => <Text style={{ color: "#1677ff" }}>{String(v ?? "")}</Text>,
        },
        {
          title: "Age",
          dataIndex: "age",
          width: 70,
          onCell: (_, index) => ({ colSpan: index === 1 ? 2 : 1 }),
        },
        {
          title: "Home phone",
          colSpan: 2,
          dataIndex: "tel",
          width: 130,
          onCell: (_, index) => {
            if (index === 1) return { colSpan: 0 };
            if (index === 2) return { rowSpan: 2 };
            if (index === 3) return { rowSpan: 0 };
            return {};
          },
        },
        {
          title: "Phone",
          colSpan: 0,
          dataIndex: "phone",
          width: 130,
        },
        {
          title: "Address",
          dataIndex: "address",
        },
      ];
      return <Table<MergeRow> bordered columns={columns()} dataSource={MERGE_DATA} size="small" pagination={false} scroll={{ x: 680 }} />;
    },
  },

  // 16. 汇总行
  {
    id: "table-demo-summary",
    title: { zh: "汇总行", en: "Summary" },
    description: {
      zh: "通过 summary 设置总结栏，支持 Table.Summary.Row、Table.Summary.Cell 及 fixed='top'/'bottom'。",
      en: "Render aggregated summary rows using Table.Summary with optional fixed top/bottom.",
    },
    code: `<Table
  columns={columns}
  dataSource={data}
  bordered
  summary={(pageData) => (
    <Table.Summary fixed="bottom">
      <Table.Summary.Row>
        <Table.Summary.Cell index={0}>Total</Table.Summary.Cell>
        <Table.Summary.Cell index={1}>{totalBorrow}</Table.Summary.Cell>
      </Table.Summary.Row>
    </Table.Summary>
  )}
/>`,
    render: () => {
      const fixPos = signal<"none" | "top" | "bottom">("bottom");
      const columns = (): TableColumnsType<Record<string, unknown>> => [
        { title: "Name", dataIndex: "name", width: 160, fixed: "left" },
        { title: "Borrow", dataIndex: "borrow", width: 110, align: "right" },
        { title: "Repayment", dataIndex: "repayment", width: 120, align: "right" },
        { title: "Notes", dataIndex: "notes" },
      ];
      const rows = [
        { key: "1", name: "John Brown", borrow: 10, repayment: 33, notes: "Quarter 1" },
        { key: "2", name: "Jim Green", borrow: 100, repayment: 0, notes: "Pending" },
        { key: "3", name: "Joe Black", borrow: 10, repayment: 10, notes: "Settled" },
        { key: "4", name: "Jim Red", borrow: 75, repayment: 45, notes: "Partial" },
      ];
      return (
        <View style={{ gap: 10 }}>
          <Segmented
            value={fixPos()}
            onChange={(v) => fixPos.set(v as "none" | "top" | "bottom")}
            options={[
              { label: "Normal", value: "none" },
              { label: "fixed='top'", value: "top" },
              { label: "fixed='bottom'", value: "bottom" },
            ]}
          />
          <Table
            bordered
            size="small"
            columns={columns()}
            dataSource={rows}
            pagination={false}
            summary={(pageData) => {
              const totalBorrow = pageData.reduce((acc, r) => acc + Number(r.borrow ?? 0), 0);
              const totalRepay = pageData.reduce((acc, r) => acc + Number(r.repayment ?? 0), 0);
              const fp = fixPos();
              return (
                <Table.Summary fixed={fp === "none" ? undefined : fp}>
                  <Table.Summary.Row>
                    <Table.Summary.Cell index={0}>
                      <Text style={{ fontWeight: "700" }}>{t("合计", "Total")}</Text>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={1} align="right">
                      <Text style={{ color: "#cf1322", fontWeight: "600" }}>{String(totalBorrow)}</Text>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={2} align="right">
                      <Text style={{ color: "#3f8600", fontWeight: "600" }}>{String(totalRepay)}</Text>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={3}>
                      <Text style={{ fontSize: 12 }}>{`Balance: ${totalBorrow - totalRepay}`}</Text>
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                </Table.Summary>
              );
            }}
          />
        </View>
      );
    },
  },

  // 17. 自定义空状态
  {
    id: "table-demo-custom-empty",
    title: { zh: "自定义空状态", en: "Custom Empty" },
    description: {
      zh: "通过 emptyText 自定义无数据时的空状态展示。",
      en: "Customize the empty state placeholder via emptyText.",
    },
    code: `<Table columns={columns} dataSource={[]} emptyText={<View>...</View>} />`,
    render: () => {
      const { token } = useToken();
      const columns: TableColumnsType<BasicRow> = [
        { title: t("姓名", "Name"), dataIndex: "name" },
        { title: t("年龄", "Age"), dataIndex: "age" },
        { title: t("住址", "Address"), dataIndex: "address" },
      ];
      return (
        <Table<BasicRow>
          bordered
          columns={columns}
          dataSource={[]}
          pagination={false}
          emptyText={
            <View style={{ alignItems: "center", gap: 6 }}>
              <Icon name="smile" size={26} color={token().colorPrimary} />
              <Text style={{ color: token().colorTextSecondary }}>
                {t("暂无匹配记录，点击筛选或新增数据", "No matching records yet.")}
              </Text>
            </View>
          }
        />
      );
    },
  },

  // 18. 自定义筛选
  {
    id: "table-demo-custom-filter-panel",
    title: { zh: "自定义筛选", en: "Customized Filter Panel" },
    description: {
      zh: "通过 filterDropdown 自定义列筛选面板（如关键词搜索），支持 confirm / clearFilters 参数。",
      en: "Build a custom search filter panel via filterDropdown.",
    },
    code: `{
  filterDropdown: ({ selectedKeys, setSelectedKeys, confirm, clearFilters, close }) => (
    <View style={{ padding: 8, gap: 8 }}>
      <Input value={String(selectedKeys[0] ?? "")} onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])} />
      <Space>
        <Button type="primary" size="small" onPress={() => confirm()}>Search</Button>
        <Button size="small" onPress={() => clearFilters?.({ confirm: true })}>Reset</Button>
      </Space>
    </View>
  ),
}`,
    render: () => {
      const { token } = useToken();
      const columns = (): TableColumnsType<BasicRow> => [
        {
          title: t("姓名", "Name"),
          dataIndex: "name",
          key: "name",
          filterIcon: (filtered) => (
            <Icon name="search" size={12} color={filtered ? token().colorPrimary : token().colorTextQuaternary} />
          ),
          filterDropdown: ({ selectedKeys, setSelectedKeys, confirm, clearFilters, close }) => (
            <View style={{ padding: 10, gap: 8, width: 210 }}>
              <Input
                size="small"
                placeholder={t("搜索姓名", "Search name")}
                value={String(selectedKeys[0] ?? "")}
                onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
              />
              <Space size={6}>
                <Button type="primary" size="small" onPress={() => confirm({ closeDropdown: true })}>
                  {t("搜索", "Search")}
                </Button>
                <Button size="small" onPress={() => clearFilters?.({ confirm: true, closeDropdown: false })}>
                  {t("重置", "Reset")}
                </Button>
                <Button type="text" size="small" onPress={() => close()}>
                  {t("关闭", "Close")}
                </Button>
              </Space>
            </View>
          ),
          onFilter: (value, record) =>
            record.name.toLowerCase().includes(String(value).toLowerCase()),
        },
        { title: t("年龄", "Age"), dataIndex: "age", key: "age", width: 80 },
        { title: t("住址", "Address"), dataIndex: "address", key: "address" },
      ];
      return <Table<BasicRow> columns={columns()} dataSource={BASIC_DATA} size="small" pagination={false} />;
    },
  },

  // 19. 关闭自定义筛选面板
  {
    id: "table-demo-custom-filter-close",
    title: { zh: "关闭自定义筛选面板", en: "Filter Dropdown Close Without Commit" },
    description: {
      zh: "设置 filterOnClose: false 后，点击面板外部关闭不会自动提交暂存值，仅在调用 confirm 时应用。",
      en: "With filterOnClose: false, closing the dropdown discards draft input unless confirm() is called.",
    },
    code: `{
  filterOnClose: false,
  filterDropdown: ({ selectedKeys, setSelectedKeys, confirm, close }) => ...,
}`,
    render: () => {
      const lastCommitted = signal("none");
      const columns = (): TableColumnsType<BasicRow> => [
        {
          title: t("姓名 (filterOnClose: false)", "Name (filterOnClose: false)"),
          dataIndex: "name",
          key: "name",
          filterOnClose: false,
          filterDropdown: ({ selectedKeys, setSelectedKeys, confirm, close }) => (
            <View style={{ padding: 10, gap: 8, width: 210 }}>
              <Input
                size="small"
                placeholder={t("输入后点击外部测试", "Type & click outside")}
                value={String(selectedKeys[0] ?? "")}
                onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
              />
              <Space size={6}>
                <Button type="primary" size="small" onPress={() => confirm()}>
                  {t("应用", "Apply")}
                </Button>
                <Button size="small" onPress={() => close()}>
                  {t("取消", "Cancel")}
                </Button>
              </Space>
            </View>
          ),
          onFilter: (v, r) => r.name.toLowerCase().includes(String(v).toLowerCase()),
        },
        { title: t("住址", "Address"), dataIndex: "address", key: "address" },
      ];
      return (
        <View style={{ gap: 8 }}>
          <Tag color="default">{`${t("已提交筛选", "Committed filter")}: ${lastCommitted()}`}</Tag>
          <Table<BasicRow>
            columns={columns()}
            dataSource={BASIC_DATA}
            size="small"
            pagination={false}
            onChange={(_, filters) => {
              const vals = filters.name;
              lastCommitted.set(vals && vals.length > 0 ? vals.join(", ") : "none");
            }}
          />
        </View>
      );
    },
  },

  // 20. 筛选搜索
  {
    id: "table-demo-filter-search",
    title: { zh: "筛选搜索", en: "Filter Search" },
    description: {
      zh: "通过 filterSearch 开启筛选项搜索，支持传入自定义匹配函数。",
      en: "Enable searchable filter menus with boolean or custom matcher function.",
    },
    code: `{
  filters: [{ text: "Joe", value: "Joe" }, { text: "John", value: "John" }],
  filterSearch: (input, item) => String(item.value).toLowerCase().startsWith(input.toLowerCase()),
  onFilter: (value, record) => record.name.startsWith(String(value)),
}`,
    render: () => {
      const columns: TableColumnsType<BasicRow> = [
        {
          title: t("姓名 (前缀搜索)", "Name (prefix search)"),
          dataIndex: "name",
          key: "name",
          filters: [
            { text: "Joe", value: "Joe" },
            { text: "Jim", value: "Jim" },
            { text: "John", value: "John" },
          ],
          filterSearch: (input: string, item: ColumnFilterItem) =>
            String(item.value).toLowerCase().startsWith(input.toLowerCase()),
          onFilter: (v, r) => r.name.startsWith(String(v)),
        },
        {
          title: t("住址 (默认搜索)", "Address (default search)"),
          dataIndex: "address",
          key: "address",
          filters: [
            { text: "London", value: "London" },
            { text: "New York", value: "New York" },
            { text: "Sydney", value: "Sydney" },
          ],
          filterSearch: true,
          onFilter: (v, r) => r.address.includes(String(v)),
        },
      ];
      return <Table<BasicRow> columns={columns} dataSource={BASIC_DATA} size="small" pagination={false} />;
    },
  },

  // 21. 树形筛选
  {
    id: "table-demo-filter-in-tree",
    title: { zh: "树形筛选", en: "Filter in Tree" },
    description: {
      zh: "使用 filterMode='tree' 渲染带父子级联与全选的树形筛选菜单。",
      en: "Use filterMode='tree' for hierarchical filter menus with cascading check state.",
    },
    code: `{
  filterMode: "tree",
  filterSearch: true,
  filters: [
    { text: "Joe", value: "Joe" },
    { text: "Category 1", value: "cat1", children: [{ text: "John", value: "John" }, { text: "Jim", value: "Jim" }] },
  ],
}`,
    render: () => {
      const columns: TableColumnsType<BasicRow> = [
        {
          title: t("姓名 (树形筛选)", "Name (Tree filter)"),
          dataIndex: "name",
          key: "name",
          filterMode: "tree",
          filterSearch: true,
          filters: [
            { text: "Joe", value: "Joe" },
            {
              text: "J-Group",
              value: "j-group",
              children: [
                { text: "John", value: "John" },
                { text: "Jim", value: "Jim" },
              ],
            },
          ],
          onFilter: (v, r) => r.name.includes(String(v)),
        },
        { title: t("年龄", "Age"), dataIndex: "age", key: "age", width: 80 },
        { title: t("住址", "Address"), dataIndex: "address", key: "address" },
      ];
      return <Table<BasicRow> columns={columns} dataSource={BASIC_DATA} size="small" pagination={false} />;
    },
  },

  // 22. 排序与筛选
  {
    id: "table-demo-head",
    title: { zh: "排序与筛选", en: "Filter and Sorter" },
    description: {
      zh: "使用 filters、onFilter、filterMultiple、defaultFilteredValue 与 sorter、defaultSortOrder、sortDirections。",
      en: "Full filtering and sorting configuration including single-select filter and custom sort directions.",
    },
    code: `{
  title: "Age",
  dataIndex: "age",
  defaultSortOrder: "descend",
  sorter: (a, b) => a.age - b.age,
}`,
    render: () => {
      const columns: TableColumnsType<BasicRow> = [
        {
          title: t("姓名", "Name"),
          dataIndex: "name",
          key: "name",
          filters: [
            { text: "Joe", value: "Joe" },
            { text: "Jim", value: "Jim" },
            { text: "John", value: "John" },
          ],
          filterMultiple: false,
          onFilter: (v, r) => r.name.includes(String(v)),
          sorter: (a, b) => a.name.length - b.name.length,
          sortDirections: ["descend", "ascend"],
        },
        {
          title: t("年龄", "Age"),
          dataIndex: "age",
          key: "age",
          width: 100,
          defaultSortOrder: "descend",
          sorter: (a, b) => a.age - b.age,
        },
        {
          title: t("住址", "Address"),
          dataIndex: "address",
          key: "address",
          filters: [
            { text: "London", value: "London" },
            { text: "New York", value: "New York" },
          ],
          defaultFilteredValue: null,
          onFilter: (v, r) => r.address.includes(String(v)),
        },
      ];
      return <Table<BasicRow> columns={columns} dataSource={BASIC_DATA} size="small" pagination={false} />;
    },
  },

  // 23. 多列排序
  {
    id: "table-demo-multiple-sorter",
    title: { zh: "多列排序", en: "Multiple Sorter" },
    description: {
      zh: "column.sorter 支持对象形式并设置 multiple 优先级实现多列同时排序。",
      en: "Set sorter: { compare, multiple } for priority-based multi-column sorting.",
    },
    code: `{
  title: "Math Score",
  dataIndex: "math",
  sorter: { compare: (a, b) => a.math - b.math, multiple: 2 },
}`,
    render: () => {
      const sortLog = signal("click headers to combine sorts");
      const columns: TableColumnsType<ScoreRow> = [
        { title: t("姓名", "Name"), dataIndex: "name", key: "name" },
        {
          title: "Chinese Score",
          dataIndex: "chinese",
          key: "chinese",
          align: "right",
          sorter: { compare: (a, b) => a.chinese - b.chinese, multiple: 3 },
        },
        {
          title: "Math Score",
          dataIndex: "math",
          key: "math",
          align: "right",
          sorter: { compare: (a, b) => a.math - b.math, multiple: 2 },
        },
        {
          title: "English Score",
          dataIndex: "english",
          key: "english",
          align: "right",
          sorter: { compare: (a, b) => a.english - b.english, multiple: 1 },
        },
      ];
      return (
        <View style={{ gap: 8 }}>
          <Tag color="blue">{sortLog()}</Tag>
          <Table<ScoreRow>
            columns={columns}
            dataSource={SCORE_DATA}
            size="small"
            pagination={false}
            onChange={(_, __, sorter) => {
              const arr = Array.isArray(sorter) ? sorter : sorter.order ? [sorter] : [];
              sortLog.set(
                arr.length > 0
                  ? arr.map((s) => `${String(s.columnKey)}:${s.order}`).join(" -> ")
                  : "none",
              );
            }}
          />
        </View>
      );
    },
  },
];
