import { mount, signal, Text, View } from "nsh";
import type { ViewRef } from "nsh";
import { Button } from "nsh/base";
import {
  App,
  Avatar,
  AvatarGroup,
  Badge,
  BadgeRibbon,
  BorderBeam,
  Calendar,
  Card,
  CardMeta,
  Carousel,
  CheckableTagGroup,
  Collapse,
  ConfigProvider,
  Descriptions,
  DirectoryTree,
  Empty,
  Image,
  Listy,
  Popover,
  QRCode,
  Segmented,
  Statistic,
  StatisticTimer,
  Table,
  Tabs,
  Tag,
  Timeline,
  Tooltip,
  Tour,
  Tree,
} from "nui";
import type { Tab, TableColumnsType, TreeDataNode, TreeKey } from "nui";

type SectionKey = "w5a" | "w5b" | "w6a" | "w6b";

interface TableRow extends Record<string, unknown> {
  key: string;
  name: string;
  age: number;
  team: string;
}

const TEST_IMG_URI = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80"><rect width="120" height="80" fill="#1677ff"/><circle cx="60" cy="40" r="22" fill="#ffffff"/></svg>',
)}`;

const TABLE_ROWS: TableRow[] = [
  { key: "r1", name: "Alice", age: 32, team: "Eng" },
  { key: "r2", name: "Bob", age: 24, team: "Ops" },
  { key: "r3", name: "Carol", age: 40, team: "Eng" },
  { key: "r4", name: "Dave", age: 28, team: "Ops" },
];

const TREE_DATA: TreeDataNode[] = [
  {
    key: "p1",
    title: "Parent",
    children: [
      { key: "c1", title: "Child A" },
      { key: "c2", title: "Child B" },
    ],
  },
];

const DIR_TREE_DATA: TreeDataNode[] = [
  {
    key: "docs",
    title: "DocsFolder",
    children: [{ key: "readme", title: "README.md", isLeaf: true }],
  },
];

const LIST_DATA = [
  { key: "i1", title: "ListItem 1" },
  { key: "i2", title: "ListItem 2" },
  { key: "i3", title: "ListItem 3" },
  { key: "i4", title: "ListItem 4" },
];

function Wave5A() {
  const cardTab = signal("tab1");
  const cardLoading = signal(false);
  const carouselIdx = signal(0);
  const collapseKeys = signal<string[]>(["p1"]);

  return (
    <View style={{ flexDirection: "row", gap: 16, flex: 1 }}>
      {/* Left column */}
      <View style={{ flex: 1, gap: 14 }}>
        <View testID="avatar-section" style={{ gap: 6 }}>
          <Text style={{ fontWeight: "600" }}>Avatar</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Avatar alt="Primary User">U1</Avatar>
            <AvatarGroup
              max={{
                count: 2,
                popover: { trigger: "click", title: "Extra Members" },
              }}
            >
              <Avatar alt="Member A">MA</Avatar>
              <Avatar alt="Member B">MB</Avatar>
              <Avatar alt="Member C">MC</Avatar>
              <Avatar alt="Member D">MD</Avatar>
            </AvatarGroup>
          </View>
        </View>

        <View testID="badge-section" style={{ gap: 6 }}>
          <Text style={{ fontWeight: "600" }}>Badge</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 20 }}>
            <Badge count={5}>
              <View style={{ width: 36, height: 28, backgroundColor: "#e6f4ff" }} />
            </Badge>
            <Badge count={120} overflowCount={99}>
              <View style={{ width: 36, height: 28, backgroundColor: "#e6f4ff" }} />
            </Badge>
            <Badge status="processing" text="Syncing" />
          </View>
          <BadgeRibbon text="NEW">
            <View style={{ padding: 10, borderWidth: 1, borderColor: "#d9d9d9" }}>
              <Text>Ribbon Card</Text>
            </View>
          </BadgeRibbon>
        </View>

        <View testID="border-beam-section" style={{ gap: 6 }}>
          <Text style={{ fontWeight: "600" }}>BorderBeam</Text>
          <BorderBeam duration={4} count={2}>
            <View testID="border-beam-box" style={{ padding: 12, borderRadius: 8 }}>
              <Text>Beam Content</Text>
            </View>
          </BorderBeam>
        </View>

        <View testID="carousel-section" style={{ gap: 6 }}>
          <Text testID="carousel-idx">{`SlideIdx:${carouselIdx()}`}</Text>
          <Carousel
            arrows
            infinite={false}
            afterChange={(idx) => carouselIdx.set(idx)}
            style={{ height: 110, backgroundColor: "#1677ff", borderRadius: 6 }}
          >
            <View style={{ height: 110, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: "#ffffff" }}>Slide Alpha</Text>
            </View>
            <View style={{ height: 110, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: "#ffffff" }}>Slide Beta</Text>
            </View>
            <View style={{ height: 110, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: "#ffffff" }}>Slide Gamma</Text>
            </View>
          </Carousel>
        </View>
      </View>

      {/* Right column */}
      <View style={{ flex: 1, gap: 14 }}>
        <View testID="card-section" style={{ gap: 6 }}>
          <Button
            testID="toggle-card-loading"
            onPress={() => cardLoading.update((v) => !v)}
            style={{ padding: 6, borderWidth: 1, borderColor: "#d9d9d9", alignSelf: "flex-start" }}
          >
            <Text>{cardLoading() ? "Stop Card Loading" : "Start Card Loading"}</Text>
          </Button>
          <Card
            title="Project Card"
            loading={cardLoading()}
            activeTabKey={cardTab()}
            onTabChange={(k) => cardTab.set(k)}
            tabList={[
              { key: "tab1", label: "Overview" },
              { key: "tab2", label: "Metrics" },
            ]}
          >
            <CardMeta
              avatar={<Avatar size="small">PM</Avatar>}
              title={cardTab() === "tab1" ? "Overview Title" : "Metrics Title"}
              description={cardTab() === "tab1" ? "Overview Body" : "Metrics Body"}
            />
          </Card>
        </View>

        <View testID="collapse-section" style={{ gap: 6 }}>
          <Text testID="collapse-active">{`CollapseActive:${collapseKeys().join(",")}`}</Text>
          <Collapse
            accordion
            activeKey={collapseKeys()}
            onChange={(keys) => collapseKeys.set(keys)}
            items={[
              { key: "p1", label: "Panel One", children: "Body One" },
              { key: "p2", label: "Panel Two", children: "Body Two" },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

function Wave5B() {
  const segVal = signal<string>("Daily");

  return (
    <View style={{ flexDirection: "row", gap: 16, flex: 1 }}>
      <View style={{ flex: 1, gap: 14 }}>
        <View testID="descriptions-section">
          <Descriptions
            bordered
            title="User Info"
            column={2}
            items={[
              { key: "1", label: "Name", content: "Alice Smith" },
              { key: "2", label: "Role", content: "Engineer" },
              { key: "3", label: "Region", content: "APAC", span: 2 },
            ]}
          />
        </View>

        <View testID="empty-section" style={{ flexDirection: "row", gap: 16 }}>
          <Empty style={{ paddingVertical: 12 }} />
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Nothing here"
            style={{ paddingVertical: 12 }}
          />
        </View>

        <View testID="segmented-section" style={{ gap: 8 }}>
          <Text testID="segmented-val">{`Seg:${segVal()}`}</Text>
          <Segmented
            options={["Daily", "Weekly", "Monthly"]}
            value={segVal()}
            onChange={(v) => segVal.set(String(v))}
          />
        </View>
      </View>

      <View style={{ flex: 1, gap: 14 }}>
        <View testID="image-section" style={{ gap: 6 }}>
          <Text style={{ fontWeight: "600" }}>Image</Text>
          <Image
            src={TEST_IMG_URI}
            alt="Sample graphic"
            width={140}
            height={90}
            preview={{ mask: "Open Preview" }}
          />
        </View>

        <View testID="listy-section">
          <Listy
            bordered
            header="Items Header"
            footer="Items Footer"
            items={LIST_DATA}
            pagination={{ pageSize: 2 }}
            itemRender={(item) => <Text>{item.title}</Text>}
          />
        </View>
      </View>
    </View>
  );
}

function Wave6A() {
  const calDate = signal("2026-05-15");
  const calMode = signal("month");
  const qrStatus = signal<"active" | "expired">("active");
  const qrRefreshes = signal(0);
  const tagSelected = signal<string[]>(["Alpha"]);
  const tagClosed = signal(false);
  const timerTarget = Date.now() + 3600_000;

  return (
    <View style={{ flexDirection: "row", gap: 16, flex: 1 }}>
      <View style={{ flex: 1, gap: 14 }}>
        <View testID="calendar-section" style={{ gap: 6 }}>
          <Text testID="calendar-val">{`CalDate:${calDate()}`}</Text>
          <Text testID="calendar-mode">{`CalMode:${calMode()}`}</Text>
          <Calendar
            fullscreen={false}
            defaultValue="2026-05-15"
            onSelect={(d) => calDate.set(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`)}
            onPanelChange={(_, mode) => calMode.set(mode)}
          />
        </View>

        <View testID="overlay-section" style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
          <Popover trigger="click" title="Popover Title" content="Popover Body">
            <View
              testID="popover-trigger"
              role="button"
              style={{ padding: 8, borderWidth: 1, borderColor: "#d9d9d9" }}
            >
              <Text>Open Popover</Text>
            </View>
          </Popover>

          <Tooltip trigger="click" title="Helpful tip">
            <View
              testID="tooltip-trigger"
              role="button"
              style={{ padding: 8, borderWidth: 1, borderColor: "#d9d9d9" }}
            >
              <Text>Show Tooltip</Text>
            </View>
          </Tooltip>
        </View>
      </View>

      <View style={{ flex: 1, gap: 14 }}>
        <View testID="qrcode-section" style={{ gap: 8 }}>
          <Text testID="qr-status">{`QR:${qrStatus()}:${qrRefreshes()}`}</Text>
          <Button
            testID="qr-expire-btn"
            onPress={() => qrStatus.set("expired")}
            style={{ padding: 6, borderWidth: 1, borderColor: "#d9d9d9", alignSelf: "flex-start" }}
          >
            <Text>Expire QR</Text>
          </Button>
          <QRCode
            value="https://nsh.dev"
            size={140}
            status={qrStatus()}
            onRefresh={() => {
              qrRefreshes.update((n) => n + 1);
              qrStatus.set("active");
            }}
          />
        </View>

        <View testID="statistic-section" style={{ flexDirection: "row", gap: 24 }}>
          <Statistic title="Revenue" value={1234567.89} precision={2} prefix="$" />
          <StatisticTimer
            type="countdown"
            title="Countdown"
            value={timerTarget}
            format="HH:mm:ss"
          />
        </View>

        <View testID="tag-section" style={{ gap: 8 }}>
          <Text testID="tag-status">{`TagClosed:${tagClosed()}`}</Text>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <Tag
              color="blue"
              closable={{
                accessibilityLabel: "Close removable tag",
                onClose: () => tagClosed.set(true),
              }}
            >
              RemovableTag
            </Tag>
            <Tag color="success">StableTag</Tag>
          </View>
          <Text testID="tag-group-val">{`TagGroup:${tagSelected().join(",")}`}</Text>
          <CheckableTagGroup
            multiple
            options={["Alpha", "Beta", "Gamma"]}
            value={tagSelected()}
            onChange={(val) => tagSelected.set(Array.isArray(val) ? val.map(String) : [])}
          />
        </View>
      </View>
    </View>
  );
}

function Wave6B() {
  const selectedRows = signal<string[]>([]);
  const expandedRows = signal<string[]>([]);
  const tabActive = signal("t1");
  const tabSeq = signal(2);
  const tabItems = signal<Tab[]>([
    { key: "t1", label: "Tab One", content: "TabOneContent" },
    { key: "t2", label: "Tab Two", content: "TabTwoContent" },
  ]);

  const tourOpen = signal(false);
  const tourCurrent = signal(0);
  const tourFinished = signal(false);
  const tourRef1 = signal<ViewRef | null>(null);
  const tourRef2 = signal<ViewRef | null>(null);

  const treeChecked = signal<TreeKey[]>([]);
  const treeHalf = signal<TreeKey[]>([]);

  const columns: TableColumnsType<TableRow> = [
    { key: "name", title: "Name", dataIndex: "name" },
    {
      key: "age",
      title: "Age",
      dataIndex: "age",
      sorter: (a, b) => a.age - b.age,
    },
    {
      key: "team",
      title: "Team",
      dataIndex: "team",
      filters: [
        { text: "Eng", value: "Eng" },
        { text: "Ops", value: "Ops" },
      ],
      onFilter: (value, record) => record.team === value,
    },
  ];

  const handleTabEdit = (targetKey: string | "add", action: "add" | "remove") => {
    if (action === "add") {
      const nextNum = tabSeq() + 1;
      tabSeq.set(nextNum);
      const key = `t${nextNum}`;
      tabItems.update((prev) => [
        ...prev,
        { key, label: `Tab ${nextNum}`, content: `Tab${nextNum}Content` },
      ]);
      tabActive.set(key);
    } else {
      const next = tabItems().filter((t) => t.key !== targetKey);
      tabItems.set(next);
      if (tabActive() === targetKey && next.length > 0) {
        tabActive.set(next[0].key);
      }
    }
  };

  return (
    <View style={{ flexDirection: "row", gap: 16, flex: 1 }}>
      {/* Left column: Table + Tabs */}
      <View style={{ flex: 1.2, gap: 14 }}>
        <View testID="table-section" style={{ gap: 6 }}>
          <Text testID="table-selected">{`Selected:${selectedRows().join(",")}`}</Text>
          <Text testID="table-expanded">{`Expanded:${expandedRows().join(",")}`}</Text>
          <Table<TableRow>
            rowKey="key"
            size="small"
            columns={columns}
            dataSource={TABLE_ROWS}
            pagination={{ pageSize: 2 }}
            rowSelection={{
              selectedRowKeys: selectedRows(),
              onChange: (keys) => selectedRows.set(keys.map(String)),
            }}
            expandable={{
              expandedRowKeys: expandedRows(),
              onExpandedRowsChange: (keys) => expandedRows.set(keys.map(String)),
              expandedRowRender: (record) => <Text>{`Detail:${record.name}`}</Text>,
              expandIcon: ({ expanded, record, onExpand }) => (
                <Button
                  testID={`tbl-expand-${record.key}`}
                  accessibilityLabel={`Expand ${record.name}`}
                  onPress={onExpand}
                  style={{ paddingHorizontal: 4, borderWidth: 1, borderColor: "#d9d9d9" }}
                >
                  <Text>{expanded ? "-" : "+"}</Text>
                </Button>
              ),
            }}
          />
        </View>

        <View testID="tabs-section" style={{ gap: 6 }}>
          <Text testID="tabs-active">{`ActiveTab:${tabActive()}`}</Text>
          <Tabs
            type="editable-card"
            activeKey={tabActive()}
            items={tabItems()}
            addIcon={<Text>+Add</Text>}
            onChange={(k) => tabActive.set(k)}
            onEdit={handleTabEdit}
          />
        </View>
      </View>

      {/* Right column: Timeline + Tour + Tree/DirectoryTree */}
      <View style={{ flex: 1, gap: 14 }}>
        <View testID="timeline-section">
          <Timeline
            mode="alternate"
            pending="Pending step"
            items={[
              { key: "tl1", title: "2026-01", content: "Created", color: "green" },
              { key: "tl2", title: "2026-02", content: "Deployed", color: "blue" },
            ]}
          />
        </View>

        <View testID="tour-section" style={{ gap: 8 }}>
          <Text testID="tour-status">{`Tour:${tourCurrent()}:Done=${tourFinished()}`}</Text>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <Button
              testID="start-tour-btn"
              onPress={() => {
                tourCurrent.set(0);
                tourFinished.set(false);
                tourOpen.set(true);
              }}
              style={{ padding: 6, borderWidth: 1, borderColor: "#1677ff" }}
            >
              <Text>Start Tour</Text>
            </Button>
            <View
              ref={(el) => tourRef1.set(el)}
              style={{ padding: 6, borderWidth: 1, borderColor: "#d9d9d9" }}
            >
              <Text>Target 1</Text>
            </View>
            <View
              ref={(el) => tourRef2.set(el)}
              style={{ padding: 6, borderWidth: 1, borderColor: "#d9d9d9" }}
            >
              <Text>Target 2</Text>
            </View>
          </View>
          <Tour
            open={tourOpen()}
            current={tourCurrent()}
            onChange={(c) => tourCurrent.set(c)}
            onClose={() => tourOpen.set(false)}
            onFinish={() => tourFinished.set(true)}
            steps={[
              {
                title: "Step One",
                description: "First tour step",
                target: () => tourRef1(),
              },
              {
                title: "Step Two",
                description: "Second tour step",
                target: () => tourRef2(),
              },
              {
                title: "Step Three",
                description: "Final tour step",
              },
            ]}
          />
        </View>

        <View testID="tree-section" style={{ gap: 6 }}>
          <Text testID="tree-checked">{`Checked:${treeChecked().join(",")}`}</Text>
          <Text testID="tree-half">{`Half:${treeHalf().join(",")}`}</Text>
          <Tree
            checkable
            defaultExpandAll
            treeData={TREE_DATA}
            onCheck={(checked, info) => {
              const list = Array.isArray(checked) ? checked : checked.checked;
              treeChecked.set(list);
              treeHalf.set(info.halfCheckedKeys);
            }}
          />
        </View>

        <View testID="dir-tree-section" style={{ gap: 6 }}>
          <Text style={{ fontWeight: "600" }}>DirectoryTree</Text>
          <DirectoryTree treeData={DIR_TREE_DATA} />
        </View>
      </View>
    </View>
  );
}

function DataDisplayFixture() {
  const section = signal<SectionKey>("w5a");
  const navItems: Array<{ key: SectionKey; label: string }> = [
    { key: "w5a", label: "Wave 5A" },
    { key: "w5b", label: "Wave 5B" },
    { key: "w6a", label: "Wave 6A" },
    { key: "w6b", label: "Wave 6B" },
  ];

  return (
    <ConfigProvider>
      <App>
        <View style={{ flex: 1, padding: 16, gap: 12 }}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Each of={navItems} key={(item) => item.key}>
              {(item) => (
                <Button
                  testID={`nav-${item().key}`}
                  onPress={() => section.set(item().key)}
                  style={{
                    paddingVertical: 6,
                    paddingHorizontal: 12,
                    borderWidth: 1,
                    borderColor: section() === item().key ? "#1677ff" : "#d9d9d9",
                    backgroundColor: section() === item().key ? "#e6f4ff" : "#ffffff",
                    borderRadius: 6,
                  }}
                >
                  <Text>{item().label}</Text>
                </Button>
              )}
            </Each>
          </View>

          <If when={section() === "w5a"}><Wave5A /></If>
          <If when={section() === "w5b"}><Wave5B /></If>
          <If when={section() === "w6a"}><Wave6A /></If>
          <If when={section() === "w6b"}><Wave6B /></If>
        </View>
      </App>
    </ConfigProvider>
  );
}

mount(() => <DataDisplayFixture />);
