import { signal, Text, View } from "nsh";
import {
  Flex,
  InputNumber,
  Pagination,
  Space,
  useToken,
  type PaginationProps,
  type PaginationSizeChangerProps,
} from "nui";
import { t } from "../../state";
import type { DemoItemSpec } from "../../types";

function CustomSizeChanger(props: PaginationSizeChangerProps) {
  return (
    <InputNumber
      disabled={props.disabled}
      min={1}
      precision={0}
      style={{ width: 100 }}
      value={props.value}
      onChange={(nextValue) => {
        if (nextValue !== null) {
          const parsed = Number(nextValue);
          if (Number.isFinite(parsed) && parsed >= 1) {
            props.onChange?.(Math.floor(parsed));
          }
        }
      }}
    />
  );
}

export const PAGINATION_DEMOS: DemoItemSpec[] = [
  {
    id: "pagination-demo-basic",
    title: { zh: "基本", en: "Basic" },
    description: { zh: "基础分页。", en: "Basic pagination." },
    code: `import { Pagination } from "nui";

<Pagination defaultCurrent={1} total={50} />`,
    render: () => <Pagination defaultCurrent={1} total={50} />,
  },
  {
    id: "pagination-demo-align",
    title: { zh: "对齐", en: "Align" },
    description: {
      zh: "通过 `align` 设置分页对齐方式。",
      en: "Set pagination alignment with `align`.",
    },
    code: `import { Pagination, Space } from "nui";

<Space direction="vertical" size="medium" style={{ width: "100%" }}>
  <Pagination align="start" defaultCurrent={1} total={50} />
  <Pagination align="center" defaultCurrent={1} total={50} />
  <Pagination align="end" defaultCurrent={1} total={50} />
</Space>`,
    render: () => (
      <Space direction="vertical" size="medium" style={{ width: "100%" }}>
        <Pagination align="start" defaultCurrent={1} total={50} />
        <Pagination align="center" defaultCurrent={1} total={50} />
        <Pagination align="end" defaultCurrent={1} total={50} />
      </Space>
    ),
  },
  {
    id: "pagination-demo-more",
    title: { zh: "更多", en: "More" },
    description: { zh: "更多分页。", en: "More pages." },
    code: `import { Pagination } from "nui";

<Pagination defaultCurrent={6} total={500} />`,
    render: () => <Pagination defaultCurrent={6} total={500} />,
  },
  {
    id: "pagination-demo-changer",
    title: { zh: "改变", en: "Changer" },
    description: { zh: "改变每页显示条目数。", en: "Change `pageSize`." },
    code: `import { Pagination, Space } from "nui";

const handleShowSizeChange = (current: number, pageSize: number) => {
  console.log(current, pageSize);
};

<Space direction="vertical" size="medium" style={{ width: "100%" }}>
  <Pagination
    showSizeChanger
    defaultCurrent={3}
    total={500}
    onShowSizeChange={handleShowSizeChange}
  />
  <Pagination
    showSizeChanger
    defaultCurrent={3}
    total={500}
    disabled
    onShowSizeChange={handleShowSizeChange}
  />
</Space>`,
    render: () => {
      const { token } = useToken();
      const lastChange = signal("");
      const handleShowSizeChange = (current: number, pageSize: number) => {
        console.log(current, pageSize);
        lastChange.set(`current=${current}, pageSize=${pageSize}`);
      };

      return (
        <Space direction="vertical" size="medium" style={{ width: "100%" }}>
          <Pagination
            showSizeChanger
            defaultCurrent={3}
            total={500}
            onShowSizeChange={handleShowSizeChange}
          />
          <Pagination
            showSizeChanger
            defaultCurrent={3}
            total={500}
            disabled
            onShowSizeChange={handleShowSizeChange}
          />
          <If when={lastChange()}>
            <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
              {`onShowSizeChange -> ${lastChange()}`}
            </Text>
          </If>
        </Space>
      );
    },
  },
  {
    id: "pagination-demo-jump",
    title: { zh: "跳转", en: "Jumper" },
    description: { zh: "快速跳转到某一页。", en: "Jump to a page directly." },
    code: `import { Pagination, Space } from "nui";

const handleChange = (pageNumber: number) => {
  console.log("Page: ", pageNumber);
};

<Space direction="vertical" size="medium" style={{ width: "100%" }}>
  <Pagination showQuickJumper defaultCurrent={2} total={500} onChange={handleChange} />
  <Pagination showQuickJumper defaultCurrent={2} total={500} disabled onChange={handleChange} />
</Space>`,
    render: () => {
      const { token } = useToken();
      const lastPage = signal<number | null>(null);
      const handleChange = (pageNumber: number) => {
        console.log("Page: ", pageNumber);
        lastPage.set(pageNumber);
      };

      return (
        <Space direction="vertical" size="medium" style={{ width: "100%" }}>
          <Pagination showQuickJumper defaultCurrent={2} total={500} onChange={handleChange} />
          <Pagination showQuickJumper defaultCurrent={2} total={500} disabled onChange={handleChange} />
          <If when={lastPage() !== null}>
            <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
              {`Page: ${lastPage()}`}
            </Text>
          </If>
        </Space>
      );
    },
  },
  {
    id: "pagination-demo-mini",
    title: { zh: "迷你", en: "Mini size" },
    description: { zh: "迷你版本。", en: "Mini size pagination." },
    code: `import { Text } from "nsh";
import { Pagination, Space } from "nui";

const showTotal = (total: number) => <Text>{\`Total \${total} items\`}</Text>;

<Space direction="vertical" size="medium" style={{ width: "100%" }}>
  <Pagination size="small" total={50} />
  <Pagination size="small" total={50} showSizeChanger showQuickJumper />
  <Pagination size="small" total={50} showTotal={showTotal} />
  <Pagination size="small" total={50} disabled showTotal={showTotal} showSizeChanger showQuickJumper />
</Space>`,
    render: () => {
      const showTotal: PaginationProps["showTotal"] = (total) => (
        <Text>{`Total ${total} items`}</Text>
      );
      return (
        <Space direction="vertical" size="medium" style={{ width: "100%" }}>
          <Pagination size="small" total={50} />
          <Pagination size="small" total={50} showSizeChanger showQuickJumper />
          <Pagination size="small" total={50} showTotal={showTotal} />
          <Pagination
            size="small"
            total={50}
            disabled
            showTotal={showTotal}
            showSizeChanger
            showQuickJumper
          />
        </Space>
      );
    },
  },
  {
    id: "pagination-demo-simple",
    title: { zh: "简洁", en: "Simple mode" },
    description: { zh: "简单的翻页。", en: "Simple mode." },
    code: `import { Pagination, Space } from "nui";

<Space direction="vertical" size="medium" style={{ width: "100%" }}>
  <Pagination simple defaultCurrent={2} total={50} />
  <Pagination simple={{ readOnly: true }} defaultCurrent={2} total={50} />
  <Pagination simple defaultCurrent={2} total={50} disabled />
</Space>`,
    render: () => (
      <Space direction="vertical" size="medium" style={{ width: "100%" }}>
        <Pagination simple defaultCurrent={2} total={50} />
        <Pagination simple={{ readOnly: true }} defaultCurrent={2} total={50} />
        <Pagination simple defaultCurrent={2} total={50} disabled />
      </Space>
    ),
  },
  {
    id: "pagination-demo-controlled",
    title: { zh: "受控", en: "Controlled" },
    description: { zh: "受控制的页码。", en: "Controlled page number." },
    code: `import { signal } from "nsh";
import { Pagination } from "nui";

const current = signal(3);

<Pagination
  current={current()}
  total={50}
  onChange={(page) => {
    console.log(page);
    current.set(page);
  }}
/>`,
    render: () => {
      const current = signal(3);
      return (
        <Pagination
          current={current()}
          total={50}
          onChange={(page) => {
            console.log(page);
            current.set(page);
          }}
        />
      );
    },
  },
  {
    id: "pagination-demo-total",
    title: { zh: "总数", en: "Total number" },
    description: {
      zh: "通过设置 `showTotal` 展示总共有多少数据。",
      en: "You can show the total number of data by setting `showTotal`.",
    },
    code: `import { Text } from "nsh";
import { Pagination, Space } from "nui";

const showTotal = (total: number) => <Text>{\`Total \${total} items\`}</Text>;
const showRangeTotal = (total: number, range: [number, number]) => (
  <Text>{\`\${range[0]}-\${range[1]} of \${total} items\`}</Text>
);

<Space direction="vertical" size="medium" style={{ width: "100%" }}>
  <Pagination total={85} showTotal={showTotal} defaultPageSize={20} defaultCurrent={1} />
  <Pagination total={85} showTotal={showRangeTotal} defaultPageSize={20} defaultCurrent={1} />
</Space>`,
    render: () => {
      const showTotal: PaginationProps["showTotal"] = (total) => (
        <Text>{`Total ${total} items`}</Text>
      );
      const showRangeTotal: PaginationProps["showTotal"] = (total, range) => (
        <Text>{`${range[0]}-${range[1]} of ${total} items`}</Text>
      );
      return (
        <Space direction="vertical" size="medium" style={{ width: "100%" }}>
          <Pagination total={85} showTotal={showTotal} defaultPageSize={20} defaultCurrent={1} />
          <Pagination
            total={85}
            showTotal={showRangeTotal}
            defaultPageSize={20}
            defaultCurrent={1}
          />
        </Space>
      );
    },
  },
  {
    id: "pagination-demo-all",
    title: { zh: "全部展示", en: "Show All" },
    description: { zh: "展示所有配置选项。", en: "Show all configured prop." },
    code: `import { Text } from "nsh";
import { Pagination } from "nui";

<Pagination
  total={85}
  showSizeChanger
  showQuickJumper
  showTotal={(total) => <Text>{\`Total \${total} items\`}</Text>}
/>`,
    render: () => (
      <Pagination
        total={85}
        showSizeChanger
        showQuickJumper
        showTotal={(total) => <Text>{`Total ${total} items`}</Text>}
      />
    ),
  },
  {
    id: "pagination-demo-itemRender",
    title: { zh: "上一步和下一步", en: "Prev and next" },
    description: {
      zh: "修改上一步和下一步为文字链接。",
      en: "Use text link for prev and next button.",
    },
    code: `import { Text } from "nsh";
import { Pagination, type PaginationProps } from "nui";

const itemRender: PaginationProps["itemRender"] = (_, type, originalElement) => {
  if (type === "prev") return <Text>Previous</Text>;
  if (type === "next") return <Text>Next</Text>;
  return originalElement;
};

<Pagination total={500} itemRender={itemRender} />`,
    render: () => {
      const itemRender: PaginationProps["itemRender"] = (_, type, originalElement) => {
        if (type === "prev") {
          return <Text>Previous</Text>;
        }
        if (type === "next") {
          return <Text>Next</Text>;
        }
        return originalElement;
      };
      return <Pagination total={500} itemRender={itemRender} />;
    },
  },
  {
    id: "pagination-demo-components",
    title: { zh: "定制组件", en: "Custom component" },
    description: {
      zh: "通过 `components` 替换每页条数切换器。",
      en: "Replace the page size changer with `components`.",
    },
    code: `import { signal, Text, View } from "nsh";
import { InputNumber, Pagination, type PaginationSizeChangerProps } from "nui";

function SizeChanger(props: PaginationSizeChangerProps) {
  return (
    <InputNumber
      disabled={props.disabled}
      min={1}
      precision={0}
      style={{ width: 100 }}
      value={props.value}
      onChange={(nextValue) => {
        if (nextValue !== null) props.onChange?.(Math.floor(Number(nextValue)));
      }}
    />
  );
}

// nui Pagination does not yet wire props.components.sizeChanger;
// compose Pagination (showSizeChanger={false}) alongside SizeChanger.
const total = 500;
const current = signal(3);
const pageSize = signal(10);

<View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
  <Pagination
    showSizeChanger={false}
    current={current()}
    pageSize={pageSize()}
    total={total}
    onChange={(page, size) => {
      current.set(page);
      pageSize.set(size);
    }}
  />
  <SizeChanger
    value={pageSize()}
    disabled={false}
    onChange={(nextSize) => {
      pageSize.set(nextSize);
      const maxPage = Math.max(1, Math.ceil(total / nextSize));
      if (current() > maxPage) current.set(maxPage);
    }}
  />
</View>`,
    render: () => {
      const { token } = useToken();
      const total = 500;
      const current = signal(3);
      const pageSize = signal(10);

      return (
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <Pagination
              showSizeChanger={false}
              current={current()}
              pageSize={pageSize()}
              total={total}
              onChange={(page, size) => {
                current.set(page);
                pageSize.set(size);
              }}
            />
            <CustomSizeChanger
              value={pageSize()}
              disabled={false}
              onChange={(nextSize) => {
                pageSize.set(nextSize);
                const maxPage = Math.max(1, Math.ceil(total / nextSize));
                if (current() > maxPage) current.set(maxPage);
              }}
            />
          </View>
          <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
            {t(
              "提示：nui 的 Pagination 暂未接入 components.sizeChanger，此处通过组合 InputNumber 实现同等自定义每页条数交互。",
              "Note: nui Pagination does not yet wire components.sizeChanger; this demo composes InputNumber to achieve the same custom page-size interaction.",
            )}
          </Text>
        </View>
      );
    },
  },
  {
    id: "pagination-demo-style-class",
    title: { zh: "语义化样式", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Pagination 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Pagination by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Flex, Pagination, type PaginationProps } from "nui";

const classes: PaginationProps["classes"] = {
  root: "demo-pagination-root",
};

const stylesObject: PaginationProps["styles"] = {
  root: { borderWidth: 2, borderStyle: "dashed", borderColor: "#ccc", padding: 8 },
  item: { borderRadius: 999 },
};

const stylesFn: PaginationProps["styles"] = ({ props }) => {
  if (props.size === "small") {
    return {
      root: { borderWidth: 2, borderStyle: "dashed", borderColor: "#ccc", padding: 8 },
      item: { backgroundColor: "rgba(200, 200, 200, 0.3)", marginRight: 4 },
    };
  }
  return {};
};

<Flex vertical gap="medium">
  <Pagination total={500} classes={classes} styles={stylesObject} />
  <Pagination total={500} size="small" classes={classes} styles={stylesFn} />
</Flex>`,
    render: () => {
      const classes: PaginationProps["classes"] = {
        root: "demo-pagination-root",
      };
      const stylesObject: PaginationProps["styles"] = {
        root: { borderWidth: 2, borderStyle: "dashed", borderColor: "#ccc", padding: 8 },
        item: { borderRadius: 999 },
      };
      const stylesFn: PaginationProps["styles"] = ({ props }) => {
        if (props.size === "small") {
          return {
            root: { borderWidth: 2, borderStyle: "dashed", borderColor: "#ccc", padding: 8 },
            item: { backgroundColor: "rgba(200, 200, 200, 0.3)", marginRight: 4 },
          };
        }
        return {};
      };

      return (
        <Flex vertical gap="medium">
          <Pagination total={500} classes={classes} styles={stylesObject} />
          <Pagination total={500} size="small" classes={classes} styles={stylesFn} />
        </Flex>
      );
    },
  },
];
