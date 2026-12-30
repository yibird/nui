import { computed, signal, Scroll, Text, View } from "nsh";
import {
  Button,
  CheckboxGroup,
  Divider,
  Flex,
  Icon,
  Input,
  InputNumber,
  Menu,
  Popover,
  RadioButton,
  RadioGroup,
  Segmented,
  Space,
  Tabs,
  useToken,
  type SizeType,
  type Tab,
  type TabItem,
  type TabPlacement,
  type TabsProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const APPLE_SVG = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.12-1.94 1-3.08-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1 2.97 1.07.08 2.16-.54 2.82-1.34"/></svg>`;

const ANDROID_SVG = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M17.6 9.48l1.84-3.18a.4.4 0 0 0-.14-.55.4.4 0 0 0-.55.14l-1.87 3.24a11.4 11.4 0 0 0-9.76 0L5.25 5.89a.4.4 0 0 0-.55-.14.4.4 0 0 0-.14.55L6.4 9.48A10.6 10.6 0 0 0 1 18h22a10.6 10.6 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z"/></svg>`;

const HEART_SVG = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 20.7l-1.4-1.3C5.4 14.8 2 11.7 2 8a5 5 0 0 1 10-1.7A5 5 0 0 1 22 8c0 3.7-3.4 6.8-8.6 11.4L12 20.7z"/></svg>`;

export const TABS_DEMOS: DemoItemSpec[] = [
  {
    id: "tabs-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "默认选中第一项。",
      en: "Default activate first tab.",
    },
    code: `import { Tabs, type Tab } from "nui";

const items: Tab[] = [
  { key: "1", label: "Tab 1", content: "Content of Tab Pane 1" },
  { key: "2", label: "Tab 2", content: "Content of Tab Pane 2" },
  { key: "3", label: "Tab 3", content: "Content of Tab Pane 3" },
];

<Tabs items={items} />`,
    render: () => {
      const items: Tab[] = [
        { key: "1", label: "Tab 1", content: "Content of Tab Pane 1" },
        { key: "2", label: "Tab 2", content: "Content of Tab Pane 2" },
        { key: "3", label: "Tab 3", content: "Content of Tab Pane 3" },
      ];
      return <Tabs items={items} />;
    },
  },
  {
    id: "tabs-demo-disabled",
    title: {
      zh: "禁用",
      en: "Disabled",
    },
    description: {
      zh: "禁用某一项。",
      en: "Disabled a tab.",
    },
    code: `import { Tabs, type Tab } from "nui";

const items: Tab[] = [
  { key: "1", label: "Tab 1", content: "Tab 1" },
  { key: "2", label: "Tab 2", content: "Tab 2", disabled: true },
  { key: "3", label: "Tab 3", content: "Tab 3" },
];

<Tabs defaultActiveKey="1" items={items} />`,
    render: () => {
      const items: Tab[] = [
        { key: "1", label: "Tab 1", content: "Tab 1" },
        { key: "2", label: "Tab 2", content: "Tab 2", disabled: true },
        { key: "3", label: "Tab 3", content: "Tab 3" },
      ];
      return <Tabs defaultActiveKey="1" items={items} />;
    },
  },
  {
    id: "tabs-demo-centered",
    title: {
      zh: "居中",
      en: "Centered",
    },
    description: {
      zh: "标签居中展示。",
      en: "Centered tabs.",
    },
    code: `import { Tabs, type Tab } from "nui";

const items: Tab[] = Array.from({ length: 3 }, (_, i) => {
  const id = String(i + 1);
  return { key: id, label: \`Tab \${id}\`, content: \`Content of Tab Pane \${id}\` };
});

<Tabs centered items={items} />`,
    render: () => {
      const items: Tab[] = Array.from({ length: 3 }, (_, i) => {
        const id = String(i + 1);
        return {
          key: id,
          label: `Tab ${id}`,
          content: `Content of Tab Pane ${id}`,
        };
      });
      return <Tabs centered items={items} />;
    },
  },
  {
    id: "tabs-demo-icon",
    title: {
      zh: "图标",
      en: "Icon",
    },
    description: {
      zh: "有图标的标签。",
      en: "The Tab with Icon.",
    },
    code: `import { Icon, Tabs, type Tab } from "nui";

const svgs = [APPLE_SVG, ANDROID_SVG, HEART_SVG];
const items: Tab[] = svgs.map((svg, i) => {
  const id = String(i + 1);
  return {
    key: id,
    label: \`Tab \${id}\`,
    content: \`Tab \${id}\`,
    icon: <Icon svg={svg} size={14} />,
  };
});

<Tabs defaultActiveKey="2" items={items} />`,
    render: () => {
      const svgs = [APPLE_SVG, ANDROID_SVG, HEART_SVG];
      const items: Tab[] = svgs.map((svg, i) => {
        const id = String(i + 1);
        return {
          key: id,
          label: `Tab ${id}`,
          content: `Tab ${id}`,
          icon: <Icon svg={svg} size={14} />,
        };
      });
      return <Tabs defaultActiveKey="2" items={items} />;
    },
  },
  {
    id: "tabs-demo-custom-indicator",
    title: {
      zh: "指示条",
      en: "Indicator",
    },
    description: {
      zh: "设置 `indicator` 属性，自定义指示条宽度和对齐方式。",
      en: "Set `indicator` prop to custom indicator size and align.",
    },
    code: `import { signal, View } from "nsh";
import { Segmented, Tabs, type Tab } from "nui";

const alignValue = signal<"start" | "center" | "end">("center");
const items: Tab[] = [
  { key: "1", label: "Tab 1", content: "Content of Tab Pane 1" },
  { key: "2", label: "Tab 2", content: "Content of Tab Pane 2" },
  { key: "3", label: "Tab 3", content: "Content of Tab Pane 3" },
];

<View>
  <Segmented
    value={alignValue()}
    onChange={(v) => alignValue.set(v as "start" | "center" | "end")}
    style={{ marginBottom: 8 }}
    options={["start", "center", "end"]}
  />
  <Tabs
    defaultActiveKey="1"
    items={items}
    indicator={{ size: (origin) => Math.max(0, origin - 20), align: alignValue() }}
  />
</View>`,
    render: () => {
      const items: Tab[] = [
        { key: "1", label: "Tab 1", content: "Content of Tab Pane 1" },
        { key: "2", label: "Tab 2", content: "Content of Tab Pane 2" },
        { key: "3", label: "Tab 3", content: "Content of Tab Pane 3" },
      ];
      const alignValue = signal<"start" | "center" | "end">("center");
      return (
        <View>
          <Segmented
            value={alignValue()}
            onChange={(v) => alignValue.set(v as "start" | "center" | "end")}
            style={{ marginBottom: 8 }}
            options={["start", "center", "end"]}
          />
          <Tabs
            defaultActiveKey="1"
            items={items}
            indicator={{ size: (origin) => Math.max(0, origin - 20), align: alignValue() }}
            onChange={(key) => console.log(key)}
          />
        </View>
      );
    },
  },
  {
    id: "tabs-demo-scroll-position",
    title: {
      zh: "滚动位置",
      en: "Scroll position",
    },
    description: {
      zh: "通过 `scrollPosition` 控制切换标签时激活标签的滚动对齐方式。",
      en: "Use `scrollPosition` to control the scroll alignment of the active tab when switching.",
    },
    code: `import { computed, signal, Text, View } from "nsh";
import { Flex, InputNumber, RadioGroup, Segmented, Tabs, type Tab, type TabPlacement } from "nui";

const scrollPositionMode = signal<"auto" | "start" | "center" | "end" | "custom">("center");
const ratio = signal(0.25);
const mode = signal<TabPlacement>("top");
const scrollPosition = computed(() =>
  scrollPositionMode() === "custom" ? ratio() : scrollPositionMode()
);

// Note: scrollPosition prop is not yet exposed on NSH Tabs; tabs scroll via Scroll container.`,
    render: () => {
      const { token } = useToken();
      type ScrollPositionOption = "auto" | "start" | "center" | "end" | "custom";
      const items: Tab[] = Array.from({ length: 30 }, (_, i) => {
        const id = String(i);
        return {
          key: id,
          label: `Tab ${id}`,
          content: `Content of Tab ${id}`,
        };
      });
      const scrollPositionMode = signal<ScrollPositionOption>("center");
      const ratio = signal(0.25);
      const scrollPosition = computed(() =>
        scrollPositionMode() === "custom" ? ratio() : scrollPositionMode(),
      );
      const mode = signal<TabPlacement>("top");

      return (
        <View style={{ gap: 15 }}>
          <Flex vertical gap="large">
            <RadioGroup
              value={mode()}
              onChange={(v) => mode.set(v as TabPlacement)}
              options={[
                { label: "Horizontal", value: "top" },
                { label: "Vertical", value: "start" },
              ]}
              optionType="button"
            />
            <Flex align="center" gap="small" wrap>
              <Segmented
                value={scrollPositionMode()}
                onChange={(v) => scrollPositionMode.set(v as ScrollPositionOption)}
                options={[
                  { label: "auto", value: "auto" },
                  { label: "start", value: "start" },
                  { label: "center", value: "center" },
                  { label: "end", value: "end" },
                  { label: "custom", value: "custom" },
                ]}
              />
              <If when={scrollPositionMode() === "custom"}>
                <Text style={{ fontSize: 13, color: token().colorText }}>ratio:</Text>
                <InputNumber
                  value={ratio()}
                  min={0}
                  max={2}
                  step={0.05}
                  onChange={(v) => {
                    if (typeof v === "number") ratio.set(v);
                  }}
                />
              </If>
            </Flex>
          </Flex>
          <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
            {`scrollPosition: ${String(scrollPosition())} (NSH Tabs scrolls natively via Scroll container; auto-alignment prop not yet implemented)`}
          </Text>
          <Tabs
            defaultActiveKey="6"
            tabPlacement={mode()}
            style={{ height: 180 }}
            items={items}
          />
        </View>
      );
    },
  },
  {
    id: "tabs-demo-slide",
    title: {
      zh: "滑动",
      en: "Slide",
    },
    description: {
      zh: "可以左右、上下滑动，容纳更多标签。",
      en: "In order to fit in more tabs, they can slide left and right (or up and down).",
    },
    code: `import { signal, View } from "nsh";
import { RadioButton, RadioGroup, Tabs, type Tab, type TabPlacement } from "nui";

const mode = signal<TabPlacement>("top");
const activeKey = signal("0");
const items: Tab[] = Array.from({ length: 30 }, (_, i) => ({
  key: String(i),
  label: \`Tab-\${i}\`,
  content: \`Content of tab \${i}\`,
  disabled: i === 28,
}));

<View>
  <RadioGroup value={mode()} onChange={(v) => mode.set(v as TabPlacement)} style={{ marginBottom: 8 }}>
    <RadioButton value="top">Horizontal</RadioButton>
    <RadioButton value="start">Vertical</RadioButton>
  </RadioGroup>
  <Tabs
    activeKey={activeKey()}
    onChange={(k) => activeKey.set(k)}
    tabPlacement={mode()}
    style={{ height: 220 }}
    items={items}
  />
</View>`,
    render: () => {
      const mode = signal<TabPlacement>("top");
      const activeKey = signal("0");
      const items: Tab[] = Array.from({ length: 30 }, (_, i) => {
        const id = String(i);
        return {
          key: id,
          label: `Tab-${id}`,
          content: `Content of tab ${id}`,
          disabled: i === 28,
        };
      });
      return (
        <View>
          <RadioGroup
            value={mode()}
            onChange={(v) => mode.set(v as TabPlacement)}
            style={{ marginBottom: 8 }}
          >
            <RadioButton value="top">Horizontal</RadioButton>
            <RadioButton value="start">Vertical</RadioButton>
          </RadioGroup>
          <Tabs
            activeKey={activeKey()}
            onChange={(k) => activeKey.set(k)}
            tabPlacement={mode()}
            style={{ height: 220 }}
            items={items}
          />
        </View>
      );
    },
  },
  {
    id: "tabs-demo-extra",
    title: {
      zh: "附加内容",
      en: "Extra content",
    },
    description: {
      zh: "可以在页签两边添加附加操作。",
      en: "You can add extra actions to the right or left or even both side of Tabs.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, CheckboxGroup, Divider, Tabs, type Tab } from "nui";

const position = signal<string[]>(["left", "right"]);

<View style={{ gap: 16 }}>
  <Tabs items={items} tabBarExtraContent={<Button>Extra Action</Button>} />
  <View>
    <Text>You can also specify its direction or both side</Text>
    <Divider />
    <CheckboxGroup value={position()} options={["left", "right"]} onChange={(v) => position.set(v as string[])} />
  </View>
  <Tabs
    items={items}
    tabBarExtraContent={{
      left: position().includes("left") ? <Button>Left Extra Action</Button> : undefined,
      right: position().includes("right") ? <Button>Right Extra Action</Button> : undefined,
    }}
  />
</View>`,
    render: () => {
      const { token } = useToken();
      const options = ["left", "right"];
      const items: Tab[] = Array.from({ length: 3 }, (_, i) => {
        const id = String(i + 1);
        return {
          key: id,
          label: `Tab ${id}`,
          content: `Content of tab ${id}`,
        };
      });
      const position = signal<string[]>(["left", "right"]);

      return (
        <View style={{ gap: 24 }}>
          <Tabs items={items} tabBarExtraContent={<Button>Extra Action</Button>} />
          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 14, color: token().colorText }}>
              You can also specify its direction or both side
            </Text>
            <Divider style={{ marginVertical: 4 }} />
            <CheckboxGroup
              value={position()}
              options={options}
              onChange={(v) => position.set(v as string[])}
            />
          </View>
          <Tabs
            items={items}
            tabBarExtraContent={{
              left: position().includes("left") ? (
                <Button style={{ marginRight: 4 }}>Left Extra Action</Button>
              ) : undefined,
              right: position().includes("right") ? <Button>Right Extra Action</Button> : undefined,
            }}
          />
        </View>
      );
    },
  },
  {
    id: "tabs-demo-size",
    title: {
      zh: "大小",
      en: "Size",
    },
    description: {
      zh: "大号页签用在页头区域，小号用在弹出框等较狭窄的容器内。",
      en: "Large size tabs are usually used in page header, and small size could be used in Modal.",
    },
    code: `import { signal, View } from "nsh";
import { RadioButton, RadioGroup, Tabs, type SizeType, type Tab } from "nui";

const size = signal<SizeType>("small");
// Renders line, card, and editable-card Tabs bound to size()`,
    render: () => {
      const size = signal<SizeType>("small");
      const activeKey = signal("1");
      const items = signal<Tab[]>([
        { key: "1", label: "Tab 1", content: "Content of editable tab 1" },
        { key: "2", label: "Tab 2", content: "Content of editable tab 2" },
        { key: "3", label: "Tab 3", content: "Content of editable tab 3" },
      ]);

      const staticItems: Tab[] = Array.from({ length: 3 }, (_, i) => {
        const id = String(i + 1);
        return { key: id, label: `Tab ${id}`, content: `Content of tab ${id}` };
      });

      const cardItems: Tab[] = Array.from({ length: 3 }, (_, i) => {
        const id = String(i + 1);
        return { key: id, label: `Card Tab ${id}`, content: `Content of card tab ${id}` };
      });

      let nextId = 4;
      const add = () => {
        const newKey = String(nextId++);
        items.update((prev) => [
          ...prev,
          { key: newKey, label: `Tab ${newKey}`, content: `Content of editable tab ${newKey}` },
        ]);
        activeKey.set(newKey);
      };

      const remove = (targetKey: string) => {
        const list = items();
        const targetIndex = list.findIndex((item) => item.key === targetKey);
        const newItems = list.filter((item) => item.key !== targetKey);
        if (newItems.length && targetKey === activeKey()) {
          const newIndex = targetIndex === newItems.length ? targetIndex - 1 : targetIndex;
          activeKey.set(newItems[newIndex]?.key ?? newItems[0]?.key ?? "1");
        }
        items.set(newItems);
      };

      const onEdit = (targetKey: string | "add", action: "add" | "remove") => {
        if (action === "add") add();
        else remove(targetKey);
      };

      return (
        <View>
          <RadioGroup
            value={size()}
            onChange={(v) => size.set(v as SizeType)}
            style={{ marginBottom: 16 }}
          >
            <RadioButton value="small">Small</RadioButton>
            <RadioButton value="medium">Medium</RadioButton>
            <RadioButton value="large">Large</RadioButton>
          </RadioGroup>
          <Tabs
            defaultActiveKey="1"
            size={size()}
            style={{ marginBottom: 32 }}
            items={staticItems}
          />
          <Tabs
            defaultActiveKey="1"
            type="card"
            size={size()}
            style={{ marginBottom: 32 }}
            items={cardItems}
          />
          <Tabs
            activeKey={activeKey()}
            onChange={(k) => activeKey.set(k)}
            type="editable-card"
            size={size()}
            items={items()}
            onEdit={onEdit}
          />
        </View>
      );
    },
  },
  {
    id: "tabs-demo-placement",
    title: {
      zh: "位置",
      en: "Placement",
    },
    description: {
      zh: "有四个位置，`tabPlacement=\"start|end|top|bottom\"`。在移动端下，`start|end` 会自动切换成 `top`。",
      en: "Tab's placement: start, end, top or bottom. Will auto switch to `top` in mobile.",
    },
    code: `import { signal, Text, View } from "nsh";
import { RadioButton, RadioGroup, Space, Tabs, type Tab, type TabPlacement } from "nui";

const tabPlacement = signal<TabPlacement>("start");
const items: Tab[] = Array.from({ length: 3 }, (_, i) => {
  const id = String(i + 1);
  return { key: id, label: \`Tab \${id}\`, content: \`Content of Tab \${id}\` };
});

<View style={{ gap: 24 }}>
  <Space align="center">
    <Text>Tab placement:</Text>
    <RadioGroup value={tabPlacement()} onChange={(v) => tabPlacement.set(v as TabPlacement)}>
      <RadioButton value="top">top</RadioButton>
      <RadioButton value="bottom">bottom</RadioButton>
      <RadioButton value="start">start</RadioButton>
      <RadioButton value="end">end</RadioButton>
    </RadioGroup>
  </Space>
  <Tabs tabPlacement={tabPlacement()} items={items} />
</View>`,
    render: () => {
      const { token } = useToken();
      const tabPlacement = signal<TabPlacement>("start");
      const items: Tab[] = Array.from({ length: 3 }, (_, i) => {
        const id = String(i + 1);
        return {
          key: id,
          label: `Tab ${id}`,
          content: `Content of Tab ${id}`,
        };
      });
      return (
        <View style={{ gap: 24 }}>
          <Space align="center" wrap>
            <Text style={{ fontSize: 14, color: token().colorText }}>Tab placement:</Text>
            <RadioGroup
              value={tabPlacement()}
              onChange={(v) => tabPlacement.set(v as TabPlacement)}
            >
              <RadioButton value="top">top</RadioButton>
              <RadioButton value="bottom">bottom</RadioButton>
              <RadioButton value="start">start</RadioButton>
              <RadioButton value="end">end</RadioButton>
            </RadioGroup>
          </Space>
          <Tabs tabPlacement={tabPlacement()} items={items} />
        </View>
      );
    },
  },
  {
    id: "tabs-demo-popup-render-search",
    title: {
      zh: "自定义折叠菜单搜索",
      en: "Custom Popup Search",
    },
    description: {
      zh: "通过 `more.popupRender` 自定义 Tabs 折叠菜单，这里加上了搜索能力。",
      en: "Customize the Tabs more dropdown menu via `more.popupRender`, here with a search box.",
    },
    code: `import { computed, Scroll, signal, Text, View } from "nsh";
import { Button, Icon, Input, Menu, Popover, Tabs, type Tab } from "nui";

// NSH adaptation: Tabs uses horizontal Scroll without a more.popupRender prop yet,
// so the searchable popup menu is triggered from tabBarExtraContent.right via Popover.`,
    render: () => {
      const { token } = useToken();
      const items: Tab[] = Array.from({ length: 30 }, (_, i) => {
        const id = String(i);
        return {
          key: id,
          label: `Tab-${id}`,
          disabled: i === 28,
          content: `Content of tab ${id}`,
        };
      });
      const activeKey = signal("0");
      const searchTerm = signal("");
      const popupOpen = signal(false);

      const filteredTabs = computed(() => {
        const kw = searchTerm().trim().toLowerCase();
        return kw
          ? items.filter((tab) => String(tab.label).toLowerCase().includes(kw))
          : items;
      });

      const popupContent = () => (
        <View
          style={{
            width: 210,
            backgroundColor: token().colorBgContainer,
            borderRadius: token().borderRadiusLG,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              paddingVertical: token().paddingXS,
              paddingHorizontal: token().paddingSM,
              borderBottomWidth: 1,
              borderColor: token().colorSplit,
            }}
          >
            <Input
              placeholder="Search tabs..."
              prefix={<Icon name="search" size={14} color={token().colorTextTertiary} />}
              value={searchTerm()}
              allowClear
              onChange={(e) => searchTerm.set(e.value)}
            />
          </View>
          <If
            when={filteredTabs().length > 0}
            else={
              <View style={{ padding: token().paddingSM, alignItems: "center" }}>
                <Text style={{ fontSize: 13, color: token().colorTextDisabled }}>
                  No matching tabs
                </Text>
              </View>
            }
          >
            <Scroll style={{ maxHeight: 240 }}>
              <Menu
                selectedKeys={[activeKey()]}
                items={filteredTabs().map((tab) => ({
                  key: tab.key,
                  label: tab.label,
                  disabled: tab.disabled,
                }))}
                onClick={({ key }) => {
                  searchTerm.set("");
                  activeKey.set(key);
                  popupOpen.set(false);
                }}
              />
            </Scroll>
          </If>
        </View>
      );

      return (
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
            NSH adaptation: searchable popup is mounted via Popover in tabBarExtraContent.right.
          </Text>
          <Tabs
            activeKey={activeKey()}
            onChange={(k) => activeKey.set(k)}
            items={items}
            tabBarExtraContent={{
              right: (
                <Popover
                  trigger="click"
                  placement="bottomRight"
                  open={popupOpen()}
                  onOpenChange={(open) => popupOpen.set(open)}
                  content={popupContent()}
                >
                  <Button
                    size="small"
                    type="text"
                    icon={<Icon name="ellipsis" size={16} />}
                    accessibilityLabel="More tabs"
                  />
                </Popover>
              ),
            }}
          />
        </View>
      );
    },
  },
  {
    id: "tabs-demo-card",
    title: {
      zh: "卡片式页签",
      en: "Card type tab",
    },
    description: {
      zh: "另一种样式的页签，不提供对应的垂直样式。",
      en: "Another type of Tabs, which doesn't support vertical mode.",
    },
    code: `import { Tabs, type Tab } from "nui";

const items: Tab[] = Array.from({ length: 3 }, (_, i) => {
  const id = String(i + 1);
  return { key: id, label: \`Tab \${id}\`, content: \`Content of Tab Pane \${id}\` };
});

<Tabs defaultActiveKey="1" type="card" items={items} onChange={(k) => console.log(k)} />`,
    render: () => {
      const items: Tab[] = Array.from({ length: 3 }, (_, i) => {
        const id = String(i + 1);
        return {
          key: id,
          label: `Tab ${id}`,
          content: `Content of Tab Pane ${id}`,
        };
      });
      return (
        <Tabs
          defaultActiveKey="1"
          type="card"
          items={items}
          onChange={(key) => console.log(key)}
        />
      );
    },
  },
  {
    id: "tabs-demo-editable-card",
    title: {
      zh: "新增和关闭页签",
      en: "Add & close tab",
    },
    description: {
      zh: "只有卡片样式的页签支持新增和关闭选项。使用 `closable={false}` 禁止关闭。",
      en: "Only card type Tabs support adding & closable. Use `closable={false}` to disable close.",
    },
    code: `import { signal } from "nsh";
import { Tabs, type Tab } from "nui";

const items = signal<Tab[]>([
  { key: "1", label: "Tab 1", content: "Content of Tab 1" },
  { key: "2", label: "Tab 2", content: "Content of Tab 2" },
  { key: "3", label: "Tab 3", content: "Content of Tab 3", closable: false },
]);
const activeKey = signal("1");

<Tabs
  activeKey={activeKey()}
  type="editable-card"
  items={items()}
  onChange={(k) => activeKey.set(k)}
  onEdit={onEdit}
/>`,
    render: () => {
      const initialItems: Tab[] = [
        { key: "1", label: "Tab 1", content: "Content of Tab 1" },
        { key: "2", label: "Tab 2", content: "Content of Tab 2" },
        { key: "3", label: "Tab 3", content: "Content of Tab 3", closable: false },
      ];
      const activeKey = signal(initialItems[0]!.key);
      const items = signal<Tab[]>([...initialItems]);
      let newTabIndex = 0;

      const add = () => {
        const newActiveKey = `newTab${newTabIndex++}`;
        items.update((prev) => [
          ...prev,
          { key: newActiveKey, label: "New Tab", content: "Content of new Tab" },
        ]);
        activeKey.set(newActiveKey);
      };

      const remove = (targetKey: string) => {
        const list = items();
        let newActiveKey = activeKey();
        let lastIndex = -1;
        list.forEach((item, i) => {
          if (item.key === targetKey) lastIndex = i - 1;
        });
        const newPanes = list.filter((item) => item.key !== targetKey);
        if (newPanes.length && newActiveKey === targetKey) {
          if (lastIndex >= 0 && newPanes[lastIndex]) newActiveKey = newPanes[lastIndex]!.key;
          else if (newPanes[0]) newActiveKey = newPanes[0]!.key;
        }
        items.set(newPanes);
        activeKey.set(newActiveKey);
      };

      const onEdit = (targetKey: string | "add", action: "add" | "remove") => {
        if (action === "add") add();
        else remove(targetKey);
      };

      return (
        <Tabs
          activeKey={activeKey()}
          type="editable-card"
          items={items()}
          onChange={(k) => activeKey.set(k)}
          onEdit={onEdit}
        />
      );
    },
  },
  {
    id: "tabs-demo-custom-add-trigger",
    title: {
      zh: "自定义新增页签触发器",
      en: "Customized trigger of new tab",
    },
    description: {
      zh: "隐藏默认的页签增加图标，给自定义触发器绑定事件。",
      en: "Hide default plus icon, and bind event for customized trigger.",
    },
    code: `import { signal, View } from "nsh";
import { Button, Tabs, type Tab } from "nui";

const items = signal<Tab[]>([
  { key: "1", label: "Tab 1", content: "Content of Tab Pane 1" },
  { key: "2", label: "Tab 2", content: "Content of Tab Pane 2" },
]);
const activeKey = signal("1");

<View>
  <View style={{ marginBottom: 16 }}>
    <Button onPress={add}>ADD</Button>
  </View>
  <Tabs
    activeKey={activeKey()}
    type="editable-card"
    hideAdd
    items={items()}
    onChange={(k) => activeKey.set(k)}
    onEdit={onEdit}
  />
</View>`,
    render: () => {
      const defaultPanes: Tab[] = Array.from({ length: 2 }, (_, index) => {
        const id = String(index + 1);
        return {
          key: id,
          label: `Tab ${id}`,
          content: `Content of Tab Pane ${index + 1}`,
        };
      });
      const activeKey = signal(defaultPanes[0]!.key);
      const items = signal<Tab[]>([...defaultPanes]);
      let newTabIndex = 0;

      const add = () => {
        const newActiveKey = `newTab${newTabIndex++}`;
        items.update((prev) => [
          ...prev,
          { key: newActiveKey, label: "New Tab", content: "New Tab Pane" },
        ]);
        activeKey.set(newActiveKey);
      };

      const remove = (targetKey: string) => {
        const list = items();
        const targetIndex = list.findIndex((pane) => pane.key === targetKey);
        const newPanes = list.filter((pane) => pane.key !== targetKey);
        if (newPanes.length && targetKey === activeKey()) {
          const nextPane = newPanes[targetIndex === newPanes.length ? targetIndex - 1 : targetIndex];
          if (nextPane) activeKey.set(nextPane.key);
        }
        items.set(newPanes);
      };

      const onEdit = (targetKey: string | "add", action: "add" | "remove") => {
        if (action === "add") add();
        else remove(targetKey);
      };

      return (
        <View>
          <View style={{ marginBottom: 16, alignItems: "flex-start" }}>
            <Button onPress={add}>ADD</Button>
          </View>
          <Tabs
            activeKey={activeKey()}
            type="editable-card"
            hideAdd
            items={items()}
            onChange={(k) => activeKey.set(k)}
            onEdit={onEdit}
          />
        </View>
      );
    },
  },
  {
    id: "tabs-demo-custom-tab-bar",
    title: {
      zh: "自定义页签头",
      en: "Customized bar of tab",
    },
    description: {
      zh: "使用 `renderTabBar` 配合吸顶容器实现固定页签头。",
      en: "Use `renderTabBar` with a sticky container to pin the tab bar.",
    },
    code: `import { Scroll, signal, Text, View } from "nsh";
import { useToken } from "nui";

// NSH adaptation: Tabs doesn't expose renderTabBar yet, so we pin a custom
// tab bar header above a Scroll container for the pane body.`,
    render: () => {
      const { token } = useToken();
      const panes = [
        { key: "1", label: "Tab 1", content: "Content of Tab Pane 1", height: 260 },
        { key: "2", label: "Tab 2", content: "Content of Tab Pane 2", height: 200 },
        { key: "3", label: "Tab 3", content: "Content of Tab Pane 3", height: 180 },
      ];
      const activeKey = signal("1");
      const currentPane = computed(() => panes.find((p) => p.key === activeKey()) ?? panes[0]!);

      return (
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
            NSH adaptation: pinned tab bar rendered above a scrollable pane viewport (renderTabBar prop not yet exposed).
          </Text>
          <View
            style={{
              height: 180,
              borderWidth: 1,
              borderColor: token().colorBorderSecondary,
              borderRadius: token().borderRadius,
              overflow: "hidden",
              backgroundColor: token().colorBgContainer,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                gap: 24,
                paddingHorizontal: 16,
                borderBottomWidth: 1,
                borderColor: token().colorSplit,
                backgroundColor: token().colorBgContainer,
              }}
            >
              <Each of={panes} key={(p) => p.key}>
                {(pane) => {
                  const active = () => activeKey() === pane().key;
                  return (
                    <View
                      role="tab"
                      onPress={() => activeKey.set(pane().key)}
                      style={{
                        paddingVertical: 12,
                        borderBottomWidth: 2,
                        borderColor: active() ? token().colorPrimary : "transparent",
                        cursor: "pointer",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 14,
                          color: active() ? token().colorPrimary : token().colorText,
                        }}
                      >
                        {pane().label}
                      </Text>
                    </View>
                  );
                }}
              </Each>
            </View>
            <Scroll style={{ flex: 1 }}>
              <View style={{ padding: 16, height: currentPane().height, gap: 12 }}>
                <Text style={{ fontSize: 14, color: token().colorText }}>
                  {currentPane().content}
                </Text>
                <Text style={{ fontSize: 12, color: token().colorTextTertiary }}>
                  Scroll inside this pane — the tab bar above remains pinned.
                </Text>
              </View>
            </Scroll>
          </View>
        </View>
      );
    },
  },
  {
    id: "tabs-demo-custom-tab-bar-node",
    title: {
      zh: "可拖拽标签",
      en: "Draggable Tabs",
    },
    description: {
      zh: "使用 `renderTabBar` 结合拖拽能力实现标签可排序。",
      en: "Use `renderTabBar` with drag support to reorder tabs.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Space, Tabs, type Tab } from "nui";

// NSH adaptation: renderTabBar and HTML5 DragEvent aren't exposed yet;
// reorder the active tab live using Move Left / Move Right controls.`,
    render: () => {
      const { token } = useToken();
      const items = signal<Tab[]>([
        { key: "1", label: "Tab 1", content: "Content of Tab Pane 1" },
        { key: "2", label: "Tab 2", content: "Content of Tab Pane 2" },
        { key: "3", label: "Tab 3", content: "Content of Tab Pane 3" },
      ]);
      const activeKey = signal("1");

      const moveActive = (delta: -1 | 1) => {
        const list = items().slice();
        const idx = list.findIndex((it) => it.key === activeKey());
        const target = idx + delta;
        if (idx < 0 || target < 0 || target >= list.length) return;
        const [moved] = list.splice(idx, 1);
        if (!moved) return;
        list.splice(target, 0, moved);
        items.set(list);
      };

      const activeIdx = computed(() => items().findIndex((it) => it.key === activeKey()));

      return (
        <View style={{ gap: 10 }}>
          <Space wrap align="center" size={8}>
            <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
              NSH adaptation (no renderTabBar / DragEvent):
            </Text>
            <Button
              size="small"
              disabled={activeIdx() <= 0}
              icon={<Icon name="left" size={12} />}
              onPress={() => moveActive(-1)}
            >
              Move Left
            </Button>
            <Button
              size="small"
              disabled={activeIdx() < 0 || activeIdx() >= items().length - 1}
              icon={<Icon name="right" size={12} />}
              iconPlacement="end"
              onPress={() => moveActive(1)}
            >
              Move Right
            </Button>
          </Space>
          <Tabs
            activeKey={activeKey()}
            onChange={(k) => activeKey.set(k)}
            items={items()}
            styles={{ item: { cursor: "move" } }}
          />
        </View>
      );
    },
  },
  {
    id: "tabs-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Tabs 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Tabs by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Flex, Tabs, type Tab, type TabsProps } from "nui";

const items: Tab[] = [
  { key: "1", label: "Tab 1", content: "Content of Tab Pane 1" },
  { key: "2", label: "Tab 2", content: "Content of Tab Pane 2" },
  { key: "3", label: "Tab 3", content: "Content of Tab Pane 3" },
];

const stylesObject: TabsProps["styles"] = {
  root: { borderWidth: 2, borderStyle: "dashed", padding: 16, marginBottom: 10 },
  header: { backgroundColor: "rgba(245,245,245,0.5)" },
  item: { paddingVertical: 6, paddingHorizontal: 10 },
  indicator: { backgroundColor: "rgba(255,77,79, 0.3)", height: 4 },
  body: { backgroundColor: "rgba(230,247,255,0.8)" },
  content: { padding: 16 },
};

const stylesFn: TabsProps["styles"] = (info) =>
  info.props.type === "card"
    ? { root: { backgroundColor: "rgba(250,250,250, 0.8)", borderColor: "#d9d9d9" } }
    : {};

<Flex vertical gap="medium">
  <Tabs items={items} classes={{ root: "custom-tabs-root" }} styles={stylesObject} />
  <Tabs type="card" items={items} classes={{ root: "custom-tabs-root" }} styles={stylesFn} />
</Flex>`,
    render: () => {
      const items: TabItem[] = [
        { key: "1", label: "Tab 1", content: "Content of Tab Pane 1" },
        { key: "2", label: "Tab 2", content: "Content of Tab Pane 2" },
        { key: "3", label: "Tab 3", content: "Content of Tab Pane 3" },
      ];

      const classes: TabsProps["classes"] = {
        root: "custom-tabs-root",
      };

      const stylesObject: TabsProps["styles"] = {
        root: {
          borderWidth: 2,
          borderStyle: "dashed",
          borderColor: "#d9d9d9",
          padding: 16,
          marginBottom: 10,
        },
        header: { backgroundColor: "rgba(245,245,245,0.5)" },
        item: { paddingVertical: 6, paddingHorizontal: 10 },
        indicator: { backgroundColor: "rgba(255,77,79,0.3)", height: 4 },
        body: { backgroundColor: "rgba(230,247,255,0.8)" },
        content: { padding: 16 },
      };

      const stylesFn: TabsProps["styles"] = (info) => {
        if (info.props.type === "card") {
          return {
            root: {
              backgroundColor: "rgba(250,250,250,0.8)",
              borderWidth: 2,
              borderStyle: "dashed",
              borderColor: "#d9d9d9",
              padding: 16,
            },
            header: { alignItems: "flex-start" },
          };
        }
        return {};
      };

      return (
        <Flex vertical gap="medium">
          <Tabs items={items} classes={classes} styles={stylesObject} />
          <Tabs type="card" items={items} classes={classes} styles={stylesFn} />
        </Flex>
      );
    },
  },
];
