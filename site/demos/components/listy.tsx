import { cleanup, Scroll, signal, Text, View } from "nsh";
import {
  Avatar,
  Button,
  Flex,
  Icon,
  InputNumber,
  Listy,
  Segmented,
  Select,
  Space,
  Spin,
  Tag,
  Typography,
  useToken,
  type ListyProps,
  type ListyRef,
} from "nui";
import type { DemoItemSpec } from "../../types";

interface BasicItem {
  id: number;
  content: string;
}

interface HorizontalItem {
  id: number;
  name: string;
  email: string;
  address: string;
  status: string;
}

interface Contact {
  id: number;
  name: string;
}

interface Notification {
  id: number;
  user: string;
  message: string;
  time: string;
}

interface TeamUser {
  id: number;
  name: string;
  team: string;
}

const CONTACT_NAMES = [
  "Aaron Baker",
  "Alice Adams",
  "Bella Carter",
  "Brian Diaz",
  "Chloe Evans",
  "Colin Foster",
  "Daisy Garcia",
  "David Hayes",
  "Elena Ingram",
  "Eric Jensen",
  "Fiona Kim",
  "Frank Lopez",
  "Grace Miller",
  "Gavin Nguyen",
  "Hannah Ortiz",
  "Henry Parker",
  "Iris Quincy",
  "Ivan Reed",
  "Jack Smith",
  "Julia Turner",
];

const CONTACT_COLORS = ["#f56a00", "#7265e6", "#ffbf00", "#00a2ae", "#87d068"];
const colorOfLetter = (letter: string) =>
  CONTACT_COLORS[(letter.charCodeAt(0) - 65) % CONTACT_COLORS.length];

const NOTIF_USERS = ["Olivia", "Liam", "Emma", "Noah", "Ava", "Ethan", "Sophia", "Lucas"];
const NOTIF_MESSAGES = [
  "commented on your merge request",
  "invited you to the quarterly planning review. Please confirm your availability before Friday so the agenda can be finalized in time.",
  "mentioned you in the design review thread",
  "assigned you a task that is due next Monday. It covers the remaining accessibility issues found in the latest audit.",
  "starred the report you shared yesterday",
  "requested changes on your pull request. Most of the comments are about naming and the test coverage of the new cache layer.",
];
const NOTIF_COLORS = ["#f56a00", "#7265e6", "#ffbf00", "#00a2ae"];
const pad2 = (v: number) => String(v).padStart(2, "0");

const TEAM_USERS: TeamUser[] = [
  { id: 0, name: "Olivia", team: "Design" },
  { id: 1, name: "Liam", team: "Design" },
  { id: 2, name: "Emma", team: "Design" },
  { id: 3, name: "Noah", team: "Engineering" },
  { id: 4, name: "Ava", team: "Engineering" },
  { id: 5, name: "Ethan", team: "Engineering" },
  { id: 6, name: "Sophia", team: "Marketing" },
  { id: 7, name: "Lucas", team: "Marketing" },
];

export const LISTY_DEMOS: DemoItemSpec[] = [
  {
    id: "listy-demo-basic",
    title: {
      zh: "基础用法",
      en: "Basic",
    },
    description: {
      zh: "基础示例，渲染一个简单的列表。",
      en: "Basic example.",
    },
    code: `import { Listy } from "nui";

const items = Array.from({ length: 20 }, (_, index) => ({
  id: index,
  content: \`Item \${index}\`,
}));

<Listy
  items={items}
  rowKey={(item) => item.id}
  height={400}
  itemRender={(item) => item.content}
/>`,
    render: () => {
      const items: BasicItem[] = Array.from({ length: 20 }, (_, index) => ({
        id: index,
        content: `Item ${index}`,
      }));
      return (
        <Listy
          items={items}
          rowKey={(item) => item.id}
          height={400}
          itemRender={(item) => item.content}
        />
      );
    },
  },
  {
    id: "listy-demo-virtual",
    title: {
      zh: "虚拟滚动",
      en: "Virtual scrolling",
    },
    description: {
      zh: "一万条数据的长列表。通过设置 `virtual` 和 `height` 开启虚拟滚动，仅渲染视口内的行。",
      en: "A long list of 10,000 rows. Set `virtual` and `height` to enable virtual scrolling, so only the rows in view are rendered.",
    },
    code: `import { Listy } from "nui";

const items = Array.from({ length: 10000 }, (_, index) => ({
  id: index,
  content: \`Item \${index}\`,
}));

<Listy
  virtual
  items={items}
  height={400}
  rowKey={(item) => item.id}
  itemRender={(item) => item.content}
/>`,
    render: () => {
      const items: BasicItem[] = Array.from({ length: 10000 }, (_, index) => ({
        id: index,
        content: `Item ${index}`,
      }));
      return (
        <Listy
          virtual
          items={items}
          height={400}
          rowKey={(item) => item.id}
          itemRender={(item) => item.content}
        />
      );
    },
  },
  {
    id: "listy-demo-horizontal",
    title: {
      zh: "横向滚动",
      en: "Horizontal scrolling",
    },
    description: {
      zh: "设置 `scrollWidth` 后，内容宽度超出容器时可以横向滚动，仅在开启 `virtual` 时生效。",
      en: "Set `scrollWidth` to scroll horizontally when the content is wider than the container. Only works when `virtual` is enabled.",
    },
    span: 2,
    code: `import { Scroll, Text } from "nsh";
import { Flex, Listy, Tag } from "nui";

<Scroll horizontal style={{ maxWidth: 600 }}>
  <Listy
    virtual
    items={items}
    height={400}
    scrollWidth={1000}
    style={{ width: 1000 }}
    rowKey="id"
    sticky
    group={{
      key: (item) => Math.floor(item.id / 50),
      title: (groupKey) => \`User \${Number(groupKey) * 50} - \${Number(groupKey) * 50 + 49}\`,
    }}
    itemRender={(item) => (
      <Flex gap="middle" align="center">
        <Text style={{ width: 100 }}>{item.name}</Text>
        <Text style={{ width: 220 }}>{item.email}</Text>
        <Text style={{ width: 480 }}>{item.address}</Text>
        <Tag color={item.status === "Active" ? "green" : "default"}>{item.status}</Tag>
      </Flex>
    )}
  />
</Scroll>`,
    render: () => {
      const { token } = useToken();
      const items: HorizontalItem[] = Array.from({ length: 1000 }, (_, index) => ({
        id: index,
        name: `User ${index}`,
        email: `user.${index}@ant.design`,
        address: `No. ${index} Zhongshan Road, Xihu District, Hangzhou, Zhejiang`,
        status: index % 2 ? "Active" : "Inactive",
      }));
      return (
        <Scroll horizontal style={{ maxWidth: 600 }}>
          <Listy
            virtual
            items={items}
            height={400}
            scrollWidth={1000}
            style={{ width: 1000 }}
            rowKey="id"
            sticky
            group={{
              key: (item) => Math.floor(item.id / 50),
              title: (groupKey) =>
                `User ${Number(groupKey) * 50} - ${Number(groupKey) * 50 + 49}`,
            }}
            itemRender={(item) => (
              <Flex gap="middle" align="center">
                <Text style={{ width: 100, flexShrink: 0, color: token().colorText }}>
                  {item.name}
                </Text>
                <Text style={{ width: 220, flexShrink: 0, color: token().colorText }}>
                  {item.email}
                </Text>
                <Text style={{ width: 480, flexShrink: 0, color: token().colorText }}>
                  {item.address}
                </Text>
                <Tag color={item.status === "Active" ? "green" : "default"}>{item.status}</Tag>
              </Flex>
            )}
          />
        </Scroll>
      );
    },
  },
  {
    id: "listy-demo-group",
    title: {
      zh: "分组与吸顶",
      en: "Grouping and sticky headers",
    },
    description: {
      zh: "通过 `group` 从数据项中取出分组键并渲染分组标题，开启 `sticky` 后分组标题会在滚动时吸顶。",
      en: "Use `group` to derive a group key from each item and render group headers. With `sticky` enabled, the current group header sticks to the top while scrolling.",
    },
    code: `import { Avatar, Flex, Listy, Typography } from "nui";

<Listy
  items={contacts}
  rowKey={(item) => item.id}
  height={400}
  sticky
  group={{
    key: (contact) => contact.name.charAt(0),
    title: (letter) => String(letter),
  }}
  itemRender={(item) => (
    <Flex gap="small" align="center">
      <Avatar style={{ backgroundColor: colorOfLetter(item.name[0]) }}>
        {item.name[0]}
      </Avatar>
      <Typography.Text>{item.name}</Typography.Text>
    </Flex>
  )}
/>`,
    render: () => {
      const contacts: Contact[] = CONTACT_NAMES.map((name, id) => ({ id, name }));
      return (
        <Listy
          items={contacts}
          rowKey={(item) => item.id}
          height={400}
          sticky
          group={{
            key: (contact) => contact.name.charAt(0),
            title: (letter) => String(letter),
          }}
          itemRender={(item) => (
            <Flex gap="small" align="center">
              <Avatar style={{ backgroundColor: colorOfLetter(item.name[0]!) }}>
                {item.name[0]}
              </Avatar>
              <Typography.Text>{item.name}</Typography.Text>
            </Flex>
          )}
        />
      );
    },
  },
  {
    id: "listy-demo-scroll-to",
    title: {
      zh: "滚动控制",
      en: "Scroll control",
    },
    description: {
      zh: "通过 ref 的 `scrollTo` 滚动到指定像素位置、数据项或分组，`align` 与 `offset` 控制对齐方式。`onScroll` 可以监听原生滚动事件。",
      en: "Use `scrollTo` on the ref to jump to a pixel position, an item or a group, with `align` and `offset` controlling the alignment. `onScroll` listens to the native scroll event.",
    },
    span: 2,
    code: `import { signal } from "nsh";
import { Button, Flex, InputNumber, Listy, Segmented, Select, Space, Typography, type ListyRef } from "nui";

let listRef: ListyRef | null = null;
const align = signal<"top" | "bottom" | "auto">("top");
const key = signal(40);
const groupKey = signal("Group 3");
const scrollTop = signal(0);

<Flex vertical gap="middle">
  <Flex gap="small" wrap align="center">
    <Segmented value={align()} options={["top", "bottom", "auto"]} onChange={align.set} />
    <Space.Compact>
      <InputNumber value={key()} min={0} max={59} style={{ width: 70 }} onChange={(v) => typeof v === "number" && key.set(v)} />
      <Button onClick={() => listRef?.scrollTo({ key: key(), align: align() })}>Scroll to item</Button>
    </Space.Compact>
    <Space.Compact>
      <Select value={groupKey()} options={groups.map((g) => ({ value: g, label: g }))} style={{ width: 110 }} onChange={(v) => typeof v === "string" && groupKey.set(v)} />
      <Button onClick={() => listRef?.scrollTo({ groupKey: groupKey(), align: align() })}>Scroll to group</Button>
    </Space.Compact>
    <Button onClick={() => listRef?.scrollTo(0)}>Back to top</Button>
  </Flex>
  <Listy
    ref={(api) => { listRef = api; }}
    items={items}
    rowKey={(item) => item.id}
    height={400}
    sticky
    group={{ key: (item) => item.group, title: (g) => String(g) }}
    itemRender={(item) => \`Item \${item.id}\`}
    onScroll={(e) => scrollTop.set(Math.round(e.offset.y))}
  />
  <Typography.Text type="secondary">{\`scrollTop: \${scrollTop()}px\`}</Typography.Text>
</Flex>`,
    render: () => {
      const items = Array.from({ length: 60 }, (_, index) => ({
        id: index,
        group: `Group ${Math.floor(index / 10)}`,
      }));
      const groups = Array.from({ length: 6 }, (_, index) => `Group ${index}`);
      let listRef: ListyRef | null = null;
      const align = signal<"top" | "bottom" | "auto">("top");
      const targetKey = signal(40);
      const groupKey = signal("Group 3");
      const scrollTop = signal(0);

      return (
        <Flex vertical gap="middle">
          <Flex gap="small" wrap align="center">
            <Segmented
              value={align()}
              options={["top", "bottom", "auto"]}
              onChange={(val) => {
                if (val === "top" || val === "bottom" || val === "auto") align.set(val);
              }}
            />
            <Space.Compact>
              <InputNumber
                value={targetKey()}
                min={0}
                max={59}
                style={{ width: 72 }}
                onChange={(val) => {
                  if (typeof val === "number" && Number.isFinite(val)) targetKey.set(val);
                }}
              />
              <Button onClick={() => listRef?.scrollTo({ key: targetKey(), align: align() })}>
                Scroll to item
              </Button>
            </Space.Compact>
            <Space.Compact>
              <Select
                value={groupKey()}
                options={groups.map((g) => ({ value: g, label: g }))}
                style={{ width: 112 }}
                onChange={(val) => {
                  if (typeof val === "string") groupKey.set(val);
                }}
              />
              <Button onClick={() => listRef?.scrollTo({ groupKey: groupKey(), align: align() })}>
                Scroll to group
              </Button>
            </Space.Compact>
            <Button onClick={() => listRef?.scrollTo(0)}>Back to top</Button>
          </Flex>
          <Listy
            ref={(api) => {
              listRef = api;
            }}
            items={items}
            rowKey={(item) => item.id}
            height={400}
            sticky
            group={{
              key: (item) => item.group,
              title: (group) => String(group),
            }}
            itemRender={(item) => `Item ${item.id}`}
            onScroll={(e) => scrollTop.set(Math.round(e.offset.y))}
          />
          <Typography.Text type="secondary">
            {() => `scrollTop: ${scrollTop()}px`}
          </Typography.Text>
        </Flex>
      );
    },
  },
  {
    id: "listy-demo-rich",
    title: {
      zh: "复杂内容",
      en: "Rich content",
    },
    description: {
      zh: "`itemRender` 可以渲染任意复杂的内容。行高不必相同。",
      en: "`itemRender` can render arbitrarily rich content, and rows do not need the same height.",
    },
    code: `import { Avatar, Flex, Listy, Typography } from "nui";

<Listy
  items={notifications}
  rowKey={(item) => item.id}
  height={400}
  itemRender={(item) => (
    <Flex gap="middle" align="flex-start">
      <Avatar style={{ backgroundColor: colorOf(item.user) }}>{item.user[0]}</Avatar>
      <Flex vertical flex={1} style={{ minWidth: 0 }}>
        <Flex justify="space-between" gap="small">
          <Typography.Text strong>{item.user}</Typography.Text>
          <Typography.Text type="secondary">{item.time}</Typography.Text>
        </Flex>
        <Typography.Text type="secondary">{item.message}</Typography.Text>
      </Flex>
    </Flex>
  )}
/>`,
    render: () => {
      const notifications: Notification[] = Array.from({ length: 12 }, (_, index) => ({
        id: index,
        user: NOTIF_USERS[index % NOTIF_USERS.length]!,
        message: NOTIF_MESSAGES[index % NOTIF_MESSAGES.length]!,
        time: `${pad2((8 + index) % 24)}:${pad2((index * 17) % 60)}`,
      }));
      const colorOfUser = (user: string) =>
        NOTIF_COLORS[NOTIF_USERS.indexOf(user) % NOTIF_COLORS.length];

      return (
        <Listy
          items={notifications}
          rowKey={(item) => item.id}
          height={400}
          itemRender={(item) => (
            <Flex gap="middle" align="flex-start">
              <Avatar style={{ backgroundColor: colorOfUser(item.user), flexShrink: 0 }}>
                {item.user[0]}
              </Avatar>
              <Flex vertical flex={1} style={{ minWidth: 0 }}>
                <Flex justify="space-between" gap="small">
                  <Typography.Text strong>{item.user}</Typography.Text>
                  <Typography.Text type="secondary">{item.time}</Typography.Text>
                </Flex>
                <Typography.Text type="secondary">{item.message}</Typography.Text>
              </Flex>
            </Flex>
          )}
        />
      );
    },
  },
  {
    id: "listy-demo-drag-sorting",
    title: {
      zh: "拖拽排序",
      en: "Drag sorting",
    },
    description: {
      zh: "通过集成第三方库 [dnd-kit](https://github.com/clauderic/dnd-kit)（`@dnd-kit/vue`），实现列表项的拖拽排序。",
      en: "Implement drag sorting for list items by integrating the third-party library [dnd-kit](https://github.com/clauderic/dnd-kit) (`@dnd-kit/vue`).",
    },
    code: `import { signal, Text } from "nsh";
import { Button, Flex, Icon, Listy } from "nui";

// Native NSH reorder interaction (replaces @dnd-kit/vue)
const data = signal(Array.from({ length: 20 }, (_, i) => ({ id: i, content: \`Item \${i}\` })));
const activeId = signal<number | null>(null);

const move = (from: number, to: number) => {
  const list = [...data()];
  if (from === to || to < 0 || to >= list.length) return;
  const [moved] = list.splice(from, 1);
  list.splice(to, 0, moved);
  data.set(list);
};`,
    render: () => {
      const { token } = useToken();
      const data = signal<BasicItem[]>(
        Array.from({ length: 20 }, (_, index) => ({
          id: index,
          content: `Item ${index}`,
        })),
      );
      const pickedId = signal<number | null>(null);

      const moveByIndex = (from: number, to: number) => {
        const list = [...data()];
        if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return;
        const [moved] = list.splice(from, 1);
        list.splice(to, 0, moved!);
        data.set(list);
      };

      const handlePickOrDrop = (id: number) => {
        const cur = pickedId();
        if (cur === null) {
          pickedId.set(id);
          return;
        }
        if (cur === id) {
          pickedId.set(null);
          return;
        }
        const list = data();
        const from = list.findIndex((it) => it.id === cur);
        const to = list.findIndex((it) => it.id === id);
        moveByIndex(from, to);
        pickedId.set(null);
      };

      return (
        <Flex vertical gap="small">
          <Typography.Text type="secondary">
            {() =>
              pickedId() === null
                ? "Click the drag handle to pick up a row, then click another row to drop it (or use arrows)."
                : `Moving item #${pickedId()} — click any target row handle to drop here.`
            }
          </Typography.Text>
          <Listy
            items={data()}
            height={400}
            rowKey={(item) => item.id}
            itemRender={(item, index) => {
              const isPicked = () => pickedId() === item.id;
              return (
                <Flex
                  align="center"
                  justify="space-between"
                  gap="small"
                  style={{
                    paddingVertical: 2,
                    paddingHorizontal: 6,
                    borderRadius: token().borderRadiusSM,
                    backgroundColor: isPicked() ? token().colorPrimaryBg : "transparent",
                  }}
                >
                  <Flex align="center" gap="small">
                    <Button
                      type={isPicked() ? "primary" : "text"}
                      size="small"
                      style={{ cursor: "grab" }}
                      icon={<Icon name="holder" size={14} />}
                      onClick={() => handlePickOrDrop(item.id)}
                    />
                    <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
                      {item.content}
                    </Text>
                  </Flex>
                  <Space size={4}>
                    <Button
                      size="small"
                      type="text"
                      disabled={index === 0}
                      icon={<Icon name="arrow-up" size={12} />}
                      onClick={() => moveByIndex(index, index - 1)}
                    />
                    <Button
                      size="small"
                      type="text"
                      disabled={index === data().length - 1}
                      icon={<Icon name="arrow-down" size={12} />}
                      onClick={() => moveByIndex(index, index + 1)}
                    />
                  </Space>
                </Flex>
              );
            }}
          />
        </Flex>
      );
    },
  },
  {
    id: "listy-demo-infinite",
    title: {
      zh: "无限加载",
      en: "Infinite loading",
    },
    description: {
      zh: "在 `onScroll` 中判断列表即将滚动到底部时，按需加载下一页数据，实现无限滚动。配合 `virtual`，数据积累也只渲染视口内的行。",
      en: "Detect in `onScroll` that the list is about to reach the bottom, then load the next page on demand for endless scrolling. Combined with `virtual`, only the rows in view are rendered no matter how much data piles up.",
    },
    code: `import { signal } from "nsh";
import { Flex, Listy, Spin, Typography } from "nui";

const PAGE_SIZE = 50;
const LIST_HEIGHT = 400;
const ROW_HEIGHT = 46;
const items = signal(makePage(0));
const loading = signal(false);

const onScroll = (e: { offset: { x: number; y: number } }) => {
  const approxScrollHeight = items().length * ROW_HEIGHT;
  if (approxScrollHeight - e.offset.y - LIST_HEIGHT > 200 || loading()) return;
  loading.set(true);
  setTimeout(() => {
    items.update((prev) => [...prev, ...makePage(prev.length)]);
    loading.set(false);
  }, 600);
};

<Flex vertical gap="small">
  <Listy
    virtual
    items={items()}
    rowKey={(item) => item.id}
    height={LIST_HEIGHT}
    estimatedItemSize={ROW_HEIGHT}
    itemRender={(item) => item.content}
    onScroll={onScroll}
  />
  <Flex justify="center" align="center" style={{ height: 24 }}>
    {loading() ? <Spin size="small" /> : <Typography.Text type="secondary">{\`\${items().length} items loaded\`}</Typography.Text>}
  </Flex>
</Flex>`,
    render: () => {
      const PAGE_SIZE = 50;
      const LIST_HEIGHT = 400;
      const ROW_HEIGHT = 46;
      const makePage = (offset: number): BasicItem[] =>
        Array.from({ length: PAGE_SIZE }, (_, index) => ({
          id: offset + index,
          content: `Item ${offset + index}`,
        }));
      const items = signal<BasicItem[]>(makePage(0));
      const loading = signal(false);
      let timer: ReturnType<typeof setTimeout> | null = null;
      cleanup(() => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
      });

      const onScroll = (e: { offset: { x: number; y: number } }) => {
        const approxScrollHeight = items().length * ROW_HEIGHT;
        if (approxScrollHeight - e.offset.y - LIST_HEIGHT > 200 || loading()) return;
        loading.set(true);
        timer = setTimeout(() => {
          items.update((prev) => [...prev, ...makePage(prev.length)]);
          loading.set(false);
          timer = null;
        }, 600);
      };

      return (
        <Flex vertical gap="small">
          <Listy
            virtual
            items={items()}
            rowKey={(item) => item.id}
            height={LIST_HEIGHT}
            estimatedItemSize={ROW_HEIGHT}
            itemRender={(item) => item.content}
            onScroll={onScroll}
          />
          <Flex justify="center" align="center" style={{ height: 24 }}>
            <If
              when={loading()}
              else={
                <Typography.Text type="secondary">
                  {() => `${items().length} items loaded`}
                </Typography.Text>
              }
            >
              <Spin size="small" />
            </If>
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "listy-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 自定义 Listy 的[语义化结构](#semantic-dom)样式。",
      en: "Customize the [semantic DOM](#semantic-dom) styles of Listy with `classes` and `styles`.",
    },
    code: `import { Listy, type ListyProps } from "nui";

const classes: ListyProps<TeamUser>["classes"] = {
  root: "listy-custom-root",
  groupHeader: "listy-custom-group-header",
};

const styles: ListyProps<TeamUser>["styles"] = {
  root: { borderWidth: 1, borderColor: "#91caff", borderRadius: 8, overflow: "hidden" },
  groupHeader: { backgroundColor: "#e6f4ff" },
  item: { paddingLeft: 24 },
};

<Listy
  items={users}
  rowKey={(item) => item.id}
  height={260}
  sticky
  group={{ key: (user) => user.team, title: (team) => String(team) }}
  itemRender={(user) => user.name}
  classes={classes}
  styles={styles}
/>`,
    render: () => {
      const classes: ListyProps<TeamUser>["classes"] = {
        root: "listy-custom-root",
        groupHeader: "listy-custom-group-header",
      };
      const styles: ListyProps<TeamUser>["styles"] = {
        root: {
          borderWidth: 1,
          borderColor: "#91caff",
          borderRadius: 8,
          overflow: "hidden",
        },
        groupHeader: {
          backgroundColor: "#e6f4ff",
        },
        item: {
          paddingLeft: 24,
        },
      };
      return (
        <Listy
          items={TEAM_USERS}
          rowKey={(item) => item.id}
          height={260}
          sticky
          group={{
            key: (user) => user.team,
            title: (team) => (
              <Text style={{ fontWeight: "600", color: "#1677ff" }}>{String(team)}</Text>
            ),
          }}
          itemRender={(user) => user.name}
          classes={classes}
          styles={styles}
        />
      );
    },
  },
];
