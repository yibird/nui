import { computed, effect, signal, Text, View } from "nsh";
import {
  Button,
  ConfigProvider,
  Divider,
  Flex,
  Icon,
  Menu,
  Space,
  Switch,
  TypographyLink,
  useToken,
  type MenuItemUnionType,
  type MenuProps,
  type TooltipProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

interface LevelKeyNode {
  key?: string | number;
  children?: LevelKeyNode[];
}

function getLevelKeys(list: LevelKeyNode[]): Record<string, number> {
  const map: Record<string, number> = {};
  const walk = (nodes: LevelKeyNode[], level = 1) => {
    nodes.forEach((node) => {
      if (node.key !== undefined) {
        map[String(node.key)] = level;
      }
      if (node.children) {
        walk(node.children, level + 1);
      }
    });
  };
  walk(list);
  return map;
}

const makeCollapsedItems = (tooltip?: false | TooltipProps): MenuItemUnionType[] => [
  { key: "1", icon: <Icon name="pie-chart" />, label: "Option 1", tooltip },
  { key: "2", icon: <Icon name="laptop" />, label: "Option 2", tooltip },
  { key: "3", icon: <Icon name="inbox" />, label: "Option 3", tooltip },
  {
    key: "sub1",
    label: "Navigation One",
    icon: <Icon name="mail" />,
    children: [
      { key: "5", label: "Option 5" },
      { key: "6", label: "Option 6" },
      { key: "7", label: "Option 7" },
      { key: "8", label: "Option 8" },
    ],
  },
  {
    key: "sub2",
    label: "Navigation Two",
    icon: <Icon name="appstore" />,
    children: [
      { key: "9", label: "Option 9" },
      { key: "10", label: "Option 10" },
      {
        key: "sub3",
        label: "Submenu",
        children: [
          { key: "11", label: "Option 11" },
          { key: "12", label: "Option 12" },
        ],
      },
    ],
  },
];

const NAV_SUB_ITEMS: MenuItemUnionType[] = [
  {
    key: "sub1",
    label: "Navigation One",
    icon: <Icon name="mail" />,
    children: [
      { key: "1", label: "Option 1" },
      { key: "2", label: "Option 2" },
      { key: "3", label: "Option 3" },
      { key: "4", label: "Option 4" },
    ],
  },
  {
    key: "sub2",
    label: "Navigation Two",
    icon: <Icon name="appstore" />,
    children: [
      { key: "5", label: "Option 5" },
      { key: "6", label: "Option 6" },
      {
        key: "sub3",
        label: "Submenu",
        children: [
          { key: "7", label: "Option 7" },
          { key: "8", label: "Option 8" },
        ],
      },
    ],
  },
  {
    key: "sub4",
    label: "Navigation Three",
    icon: <Icon name="setting" />,
    children: [
      { key: "9", label: "Option 9" },
      { key: "10", label: "Option 10" },
      { key: "11", label: "Option 11" },
      { key: "12", label: "Option 12" },
    ],
  },
];

export const MENU_DEMOS: DemoItemSpec[] = [
  {
    id: "menu-demo-horizontal",
    title: { zh: "顶部导航", en: "Top Navigation" },
    description: { zh: "水平的顶部导航菜单。", en: "Horizontal top navigation menu." },
    code: `import { signal } from "nsh";
import { Icon, Menu, TypographyLink, type MenuItemUnionType } from "nui";

const current = signal("mail");
const items: MenuItemUnionType[] = [
  { label: "Navigation One", key: "mail", icon: <Icon name="mail" /> },
  { label: "Navigation Two", key: "app", icon: <Icon name="appstore" />, disabled: true },
  {
    label: "Navigation Three - Submenu",
    key: "SubMenu",
    icon: <Icon name="setting" />,
    children: [
      {
        type: "group",
        label: "Item 1",
        children: [
          { label: "Option 1", key: "setting:1" },
          { label: "Option 2", key: "setting:2" },
        ],
      },
      {
        type: "group",
        label: "Item 2",
        children: [
          { label: "Option 3", key: "setting:3" },
          { label: "Option 4", key: "setting:4" },
        ],
      },
    ],
  },
  {
    key: "alipay",
    label: (
      <TypographyLink href="https://ant.design" target="_blank">
        Navigation Four - Link
      </TypographyLink>
    ),
  },
];

<Menu
  selectedKeys={[current()]}
  mode="horizontal"
  items={items}
  onClick={(e) => current.set(e.key)}
/>`,
    render: () => {
      const current = signal("mail");
      const items: MenuItemUnionType[] = [
        { label: "Navigation One", key: "mail", icon: <Icon name="mail" /> },
        { label: "Navigation Two", key: "app", icon: <Icon name="appstore" />, disabled: true },
        {
          label: "Navigation Three - Submenu",
          key: "SubMenu",
          icon: <Icon name="setting" />,
          children: [
            {
              type: "group",
              label: "Item 1",
              children: [
                { label: "Option 1", key: "setting:1" },
                { label: "Option 2", key: "setting:2" },
              ],
            },
            {
              type: "group",
              label: "Item 2",
              children: [
                { label: "Option 3", key: "setting:3" },
                { label: "Option 4", key: "setting:4" },
              ],
            },
          ],
        },
        {
          key: "alipay",
          label: (
            <TypographyLink href="https://ant.design" target="_blank">
              Navigation Four - Link
            </TypographyLink>
          ),
        },
      ];
      return (
        <Menu
          selectedKeys={[current()]}
          mode="horizontal"
          items={items}
          onClick={(e) => current.set(e.key)}
        />
      );
    },
  },
  {
    id: "menu-demo-inline",
    title: { zh: "内嵌菜单", en: "Inline menu" },
    description: { zh: "垂直菜单，子菜单内嵌在菜单区域。", en: "Vertical menu with inline submenus." },
    code: `import { signal } from "nsh";
import { Icon, Menu, type MenuItemUnionType } from "nui";

const openKeys = signal(["sub1"]);
const selectedKeys = signal(["1"]);

<Menu
  openKeys={openKeys()}
  selectedKeys={selectedKeys()}
  onOpenChange={(keys) => openKeys.set(keys)}
  onSelect={(info) => selectedKeys.set(info.selectedKeys)}
  style={{ width: 256 }}
  mode="inline"
  items={items}
/>`,
    render: () => {
      const openKeys = signal(["sub1"]);
      const selectedKeys = signal(["1"]);
      const items: MenuItemUnionType[] = [
        {
          key: "sub1",
          label: "Navigation One",
          icon: <Icon name="mail" />,
          children: [
            {
              key: "g1",
              label: "Item 1",
              type: "group",
              children: [
                { key: "1", label: "Option 1" },
                { key: "2", label: "Option 2" },
              ],
            },
            {
              key: "g2",
              label: "Item 2",
              type: "group",
              children: [
                { key: "3", label: "Option 3" },
                { key: "4", label: "Option 4" },
              ],
            },
          ],
        },
        {
          key: "sub2",
          label: "Navigation Two",
          icon: <Icon name="appstore" />,
          children: [
            { key: "5", label: "Option 5" },
            { key: "6", label: "Option 6" },
            {
              key: "sub3",
              label: "Submenu",
              children: [
                { key: "7", label: "Option 7" },
                { key: "8", label: "Option 8" },
              ],
            },
          ],
        },
        { type: "divider" },
        {
          key: "sub4",
          label: "Navigation Three",
          icon: <Icon name="setting" />,
          children: [
            { key: "9", label: "Option 9" },
            { key: "10", label: "Option 10" },
            { key: "11", label: "Option 11" },
            { key: "12", label: "Option 12" },
          ],
        },
        {
          key: "grp",
          label: "Group",
          type: "group",
          children: [
            { key: "13", label: "Option 13" },
            { key: "14", label: "Option 14" },
          ],
        },
      ];
      return (
        <Menu
          openKeys={openKeys()}
          selectedKeys={selectedKeys()}
          onOpenChange={(keys) => openKeys.set(keys)}
          onSelect={(info) => selectedKeys.set(info.selectedKeys)}
          style={{ width: 256 }}
          mode="inline"
          items={items}
        />
      );
    },
  },
  {
    id: "menu-demo-inline-collapsed",
    title: { zh: "缩起内嵌菜单", en: "Collapsed inline menu" },
    description: {
      zh: "内嵌菜单可以被缩起/展开。 你可以在 [Layout](/components/layout#layout-demo-side) 里查看侧边布局结合的完整示例。",
      en: "Inline menu could be collapsed. Here is [a complete demo](/components/layout#layout-demo-side) with sider layout.",
    },
    code: `import { signal, View } from "nsh";
import { Button, Icon, Menu } from "nui";

const collapsed = signal(false);

<View style={{ width: 256, gap: 16 }}>
  <View style={{ alignItems: "flex-start" }}>
    <Button
      type="primary"
      icon={<Icon name={collapsed() ? "menu-unfold" : "menu-fold"} size={14} />}
      onClick={() => collapsed.update((v) => !v)}
    />
  </View>
  <Menu
    defaultSelectedKeys={["1"]}
    defaultOpenKeys={["sub1"]}
    mode="inline"
    theme="dark"
    inlineCollapsed={collapsed()}
    items={items}
  />
</View>`,
    render: () => {
      const collapsed = signal(false);
      const items = makeCollapsedItems();
      return (
        <View style={{ width: 256, gap: 16 }}>
          <View style={{ alignItems: "flex-start" }}>
            <Button
              type="primary"
              accessibilityLabel={collapsed() ? "Expand menu" : "Collapse menu"}
              icon={<Icon name={collapsed() ? "menu-unfold" : "menu-fold"} size={14} />}
              onClick={() => collapsed.update((v) => !v)}
            />
          </View>
          <Menu
            defaultSelectedKeys={["1"]}
            defaultOpenKeys={["sub1"]}
            mode="inline"
            theme="dark"
            inlineCollapsed={collapsed()}
            items={items}
          />
        </View>
      );
    },
  },
  {
    id: "menu-demo-tooltip",
    title: { zh: "菜单项提示", en: "Menu tooltip" },
    description: {
      zh: "折叠状态下可配置 `tooltip`，也可以关闭。",
      en: "Configure `tooltip` in inline collapsed mode, or disable it.",
    },
    code: `import { computed, signal, View } from "nsh";
import { Button, Icon, Menu, Space, Switch } from "nui";

const collapsed = signal(false);
const tooltipEnabled = signal(true);
const items = computed(() =>
  makeCollapsedItems(tooltipEnabled() ? { placement: "left" } : false),
);

<View style={{ width: 256, gap: 16 }}>
  <Space align="center">
    <Button
      type="primary"
      icon={<Icon name={collapsed() ? "menu-unfold" : "menu-fold"} size={14} />}
      onClick={() => collapsed.update((v) => !v)}
    />
    <Switch
      checked={tooltipEnabled()}
      checkedChildren="Tooltip On"
      unCheckedChildren="Tooltip Off"
      onChange={(v) => tooltipEnabled.set(Boolean(v))}
    />
  </Space>
  <Menu
    defaultSelectedKeys={["1"]}
    defaultOpenKeys={["sub1"]}
    mode="inline"
    theme="dark"
    inlineCollapsed={collapsed()}
    items={items()}
  />
</View>`,
    render: () => {
      const collapsed = signal(false);
      const tooltipEnabled = signal(true);
      const items = computed<MenuItemUnionType[]>(() =>
        makeCollapsedItems(tooltipEnabled() ? { placement: "left" } : false),
      );
      return (
        <View style={{ width: 256, gap: 16 }}>
          <Space align="center">
            <Button
              type="primary"
              accessibilityLabel={collapsed() ? "Expand menu" : "Collapse menu"}
              icon={<Icon name={collapsed() ? "menu-unfold" : "menu-fold"} size={14} />}
              onClick={() => collapsed.update((v) => !v)}
            />
            <Switch
              checked={tooltipEnabled()}
              checkedChildren="Tooltip On"
              unCheckedChildren="Tooltip Off"
              onChange={(v) => tooltipEnabled.set(Boolean(v))}
            />
          </Space>
          <Menu
            defaultSelectedKeys={["1"]}
            defaultOpenKeys={["sub1"]}
            mode="inline"
            theme="dark"
            inlineCollapsed={collapsed()}
            items={items()}
          />
        </View>
      );
    },
  },
  {
    id: "menu-demo-sider-current",
    title: { zh: "只展开当前父级菜单", en: "Open current submenu only" },
    description: {
      zh: "点击菜单，收起其他展开的所有菜单，保持菜单聚焦简洁。",
      en: "Click the menu and you will see that all the other menus gets collapsed to keep the entire menu compact.",
    },
    code: `import { signal } from "nsh";
import { Menu } from "nui";

const stateOpenKeys = signal<string[]>(["2", "23"]);
const levelKeys = getLevelKeys(items);

const onOpenChange = (openKeys: string[]) => {
  const currentOpenKey = openKeys.find((key) => !stateOpenKeys().includes(key));
  if (currentOpenKey !== undefined) {
    const repeatIndex = openKeys
      .filter((key) => key !== currentOpenKey)
      .findIndex((key) => levelKeys[key] === levelKeys[currentOpenKey]);
    stateOpenKeys.set(
      openKeys
        .filter((_, index) => index !== repeatIndex)
        .filter((key) => (levelKeys[key] ?? 0) <= (levelKeys[currentOpenKey] ?? 0)),
    );
  } else {
    stateOpenKeys.set(openKeys);
  }
};

<Menu
  mode="inline"
  style={{ width: 256 }}
  defaultSelectedKeys={["231"]}
  openKeys={stateOpenKeys()}
  items={items}
  onOpenChange={onOpenChange}
/>`,
    render: () => {
      const items: MenuItemUnionType[] = [
        {
          key: "1",
          icon: <Icon name="mail" />,
          label: "Navigation One",
          children: [
            { key: "11", label: "Option 1" },
            { key: "12", label: "Option 2" },
            { key: "13", label: "Option 3" },
            { key: "14", label: "Option 4" },
          ],
        },
        {
          key: "2",
          icon: <Icon name="appstore" />,
          label: "Navigation Two",
          children: [
            { key: "21", label: "Option 1" },
            { key: "22", label: "Option 2" },
            {
              key: "23",
              label: "Submenu",
              children: [
                { key: "231", label: "Option 1" },
                { key: "232", label: "Option 2" },
                { key: "233", label: "Option 3" },
              ],
            },
            {
              key: "24",
              label: "Submenu 2",
              children: [
                { key: "241", label: "Option 1" },
                { key: "242", label: "Option 2" },
                { key: "243", label: "Option 3" },
              ],
            },
          ],
        },
        {
          key: "3",
          icon: <Icon name="setting" />,
          label: "Navigation Three",
          children: [
            { key: "31", label: "Option 1" },
            { key: "32", label: "Option 2" },
            { key: "33", label: "Option 3" },
            { key: "34", label: "Option 4" },
          ],
        },
      ];
      const levelKeys = getLevelKeys(items as LevelKeyNode[]);
      const stateOpenKeys = signal<string[]>(["2", "23"]);

      const onOpenChange = (openKeys: string[]) => {
        const currentOpenKey = openKeys.find((key) => !stateOpenKeys().includes(key));
        if (currentOpenKey !== undefined) {
          const repeatIndex = openKeys
            .filter((key) => key !== currentOpenKey)
            .findIndex((key) => levelKeys[key] === levelKeys[currentOpenKey]);

          stateOpenKeys.set(
            openKeys
              .filter((_, index) => index !== repeatIndex)
              .filter((key) => (levelKeys[key] ?? 0) <= (levelKeys[currentOpenKey] ?? 0)),
          );
        } else {
          stateOpenKeys.set(openKeys);
        }
      };

      return (
        <Menu
          mode="inline"
          style={{ width: 256 }}
          defaultSelectedKeys={["231"]}
          openKeys={stateOpenKeys()}
          items={items}
          onOpenChange={onOpenChange}
        />
      );
    },
  },
  {
    id: "menu-demo-vertical",
    title: { zh: "垂直菜单", en: "Vertical menu" },
    description: { zh: "子菜单是弹出的形式。", en: "Submenus open as pop-ups." },
    code: `import { Icon, Menu, type MenuItemUnionType } from "nui";

<Menu style={{ width: 256 }} mode="vertical" items={items} />`,
    render: () => {
      const items: MenuItemUnionType[] = [
        {
          key: "sub1",
          icon: <Icon name="mail" />,
          label: "Navigation One",
          children: [
            {
              key: "1-1",
              label: "Item 1",
              type: "group",
              children: [
                { key: "1", label: "Option 1" },
                { key: "2", label: "Option 2" },
              ],
            },
            {
              key: "1-2",
              label: "Item 2",
              type: "group",
              children: [
                { key: "3", label: "Option 3" },
                { key: "4", label: "Option 4" },
              ],
            },
          ],
        },
        {
          key: "sub2",
          icon: <Icon name="appstore" />,
          label: "Navigation Two",
          children: [
            { key: "5", label: "Option 5" },
            { key: "6", label: "Option 6" },
            {
              key: "sub3",
              label: "Submenu",
              children: [
                { key: "7", label: "Option 7" },
                { key: "8", label: "Option 8" },
              ],
            },
          ],
        },
        {
          key: "sub4",
          label: "Navigation Three",
          icon: <Icon name="setting" />,
          children: [
            { key: "9", label: "Option 9" },
            { key: "10", label: "Option 10" },
            { key: "11", label: "Option 11" },
            { key: "12", label: "Option 12" },
          ],
        },
      ];
      return <Menu style={{ width: 256 }} mode="vertical" items={items} />;
    },
  },
  {
    id: "menu-demo-theme",
    title: { zh: "主题", en: "Menu Themes" },
    description: {
      zh: "内建了两套主题 `light` 和 `dark`，默认 `light`。",
      en: "There are two built-in themes: `light` and `dark`. The default value is `light`.",
    },
    code: `import { signal, View } from "nsh";
import { Menu, Switch } from "nui";

const theme = signal<"dark" | "light">("dark");
const current = signal("1");

<View style={{ gap: 16 }}>
  <Switch
    checked={theme() === "dark"}
    checkedChildren="Dark"
    unCheckedChildren="Light"
    onChange={(v) => theme.set(v ? "dark" : "light")}
  />
  <Menu
    theme={theme()}
    selectedKeys={[current()]}
    style={{ width: 256 }}
    defaultOpenKeys={["sub1"]}
    mode="inline"
    items={items}
    onClick={(e) => current.set(e.key)}
  />
</View>`,
    render: () => {
      const menuTheme = signal<"dark" | "light">("dark");
      const current = signal("1");
      return (
        <View style={{ gap: 16, alignItems: "flex-start" }}>
          <Switch
            checked={menuTheme() === "dark"}
            checkedChildren="Dark"
            unCheckedChildren="Light"
            onChange={(v) => menuTheme.set(Boolean(v) ? "dark" : "light")}
          />
          <Menu
            theme={menuTheme()}
            selectedKeys={[current()]}
            style={{ width: 256 }}
            defaultOpenKeys={["sub1"]}
            mode="inline"
            items={NAV_SUB_ITEMS}
            onClick={(e) => current.set(e.key)}
          />
        </View>
      );
    },
  },
  {
    id: "menu-demo-submenu-theme",
    title: { zh: "子菜单主题", en: "Sub-menu theme" },
    description: {
      zh: "你可以通过 `theme` 属性来设置 SubMenu 的主题从而达到不同目录树下不同主题色的效果。该例子默认为根目录深色，子目录浅色效果。",
      en: "You can config SubMenu theme with `theme` prop to enable different theme color effect. This sample is dark for root and light for SubMenu.",
    },
    code: `import { computed, signal, View } from "nsh";
import { Icon, Menu, Switch, type MenuItemUnionType } from "nui";

const subTheme = signal<"dark" | "light">("light");
const current = signal("1");
const items = computed<MenuItemUnionType[]>(() => [
  {
    key: "sub1",
    icon: <Icon name="mail" />,
    label: "Navigation One",
    theme: subTheme(),
    children: [
      { key: "1", label: "Option 1" },
      { key: "2", label: "Option 2" },
      { key: "3", label: "Option 3" },
    ],
  },
  { key: "5", label: "Option 5" },
  { key: "6", label: "Option 6" },
]);

<View style={{ gap: 16, alignItems: "flex-start" }}>
  <Switch
    checked={subTheme() === "dark"}
    checkedChildren="Dark"
    unCheckedChildren="Light"
    onChange={(v) => subTheme.set(v ? "dark" : "light")}
  />
  <Menu
    style={{ width: 256 }}
    selectedKeys={[current()]}
    mode="vertical"
    theme="dark"
    items={items()}
    onClick={(e) => current.set(e.key)}
  />
</View>`,
    render: () => {
      const subTheme = signal<"dark" | "light">("light");
      const current = signal("1");
      const items = computed<MenuItemUnionType[]>(() => [
        {
          key: "sub1",
          icon: <Icon name="mail" />,
          label: "Navigation One",
          theme: subTheme(),
          children: [
            { key: "1", label: "Option 1" },
            { key: "2", label: "Option 2" },
            { key: "3", label: "Option 3" },
          ],
        },
        { key: "5", label: "Option 5" },
        { key: "6", label: "Option 6" },
      ]);
      return (
        <View style={{ gap: 16, alignItems: "flex-start" }}>
          <Switch
            checked={subTheme() === "dark"}
            checkedChildren="Dark"
            unCheckedChildren="Light"
            onChange={(v) => subTheme.set(Boolean(v) ? "dark" : "light")}
          />
          <Menu
            style={{ width: 256 }}
            selectedKeys={[current()]}
            mode="vertical"
            theme="dark"
            items={items()}
            onClick={(e) => current.set(e.key)}
          />
        </View>
      );
    },
  },
  {
    id: "menu-demo-switch-mode",
    title: { zh: "切换菜单类型", en: "Switch the menu type" },
    description: {
      zh: "展示动态切换模式。",
      en: "Show the dynamic switching mode (between `inline` and `vertical`).",
    },
    code: `import { signal, View } from "nsh";
import { Divider, Menu, Space, Switch } from "nui";

const mode = signal<"vertical" | "inline">("inline");
const theme = signal<"dark" | "light">("light");

<View style={{ gap: 16 }}>
  <Space align="center">
    <Switch checked={mode() === "vertical"} onChange={(v) => mode.set(v ? "vertical" : "inline")} />
    <Text>Change Mode</Text>
    <Divider orientation="vertical" />
    <Switch checked={theme() === "dark"} onChange={(v) => theme.set(v ? "dark" : "light")} />
    <Text>Change Style</Text>
  </Space>
  <Menu
    style={{ width: 256 }}
    defaultSelectedKeys={["1"]}
    defaultOpenKeys={["sub1"]}
    mode={mode()}
    theme={theme()}
    items={items}
  />
</View>`,
    render: () => {
      const { token } = useToken();
      const mode = signal<"vertical" | "inline">("inline");
      const menuTheme = signal<"dark" | "light">("light");
      const items: MenuItemUnionType[] = [
        { key: "1", icon: <Icon name="mail" />, label: "Navigation One" },
        { key: "2", icon: <Icon name="calendar" />, label: "Navigation Two" },
        {
          key: "sub1",
          label: "Navigation Two",
          icon: <Icon name="appstore" />,
          children: [
            { key: "3", label: "Option 3" },
            { key: "4", label: "Option 4" },
            {
              key: "sub1-2",
              label: "Submenu",
              children: [
                { key: "5", label: "Option 5" },
                { key: "6", label: "Option 6" },
              ],
            },
          ],
        },
        {
          key: "sub2",
          label: "Navigation Three",
          icon: <Icon name="setting" />,
          children: [
            { key: "7", label: "Option 7" },
            { key: "8", label: "Option 8" },
            { key: "9", label: "Option 9" },
            { key: "10", label: "Option 10" },
          ],
        },
        {
          key: "link",
          icon: <Icon name="link" />,
          label: (
            <TypographyLink href="https://ant.design" target="_blank">
              Antdv Next
            </TypographyLink>
          ),
        },
      ];
      return (
        <View style={{ gap: 16 }}>
          <Space wrap align="center">
            <Switch
              checked={mode() === "vertical"}
              onChange={(v) => mode.set(Boolean(v) ? "vertical" : "inline")}
            />
            <Text style={{ color: token().colorText }}>Change Mode</Text>
            <Divider orientation="vertical" />
            <Switch
              checked={menuTheme() === "dark"}
              onChange={(v) => menuTheme.set(Boolean(v) ? "dark" : "light")}
            />
            <Text style={{ color: token().colorText }}>Change Style</Text>
          </Space>
          <Menu
            style={{ width: 256 }}
            defaultSelectedKeys={["1"]}
            defaultOpenKeys={["sub1"]}
            mode={mode()}
            theme={menuTheme()}
            items={items}
          />
        </View>
      );
    },
  },
  {
    id: "menu-demo-sfc",
    title: { zh: "标签模式（多层嵌套）", en: "SFC Mode (Nested)" },
    description: {
      zh: "使用声明式 `a-menu-item`、`a-sub-menu` 编写与 `items` 结构等价的 SFC 菜单。",
      en: "Build an SFC menu with declarative `a-menu-item` and `a-sub-menu`, equivalent to the `items` structure.",
    },
    code: `import { Menu, Icon, TypographyLink } from "nui";

<Menu
  selectedKeys={selectedKeys()}
  openKeys={openKeys()}
  inlineCollapsed={inlineCollapsed()}
  mode={mode()}
  theme={theme()}
  onOpenChange={(keys) => openKeys.set(keys)}
  onSelect={(info) => selectedKeys.set(info.selectedKeys)}
>
  <Menu.Item eventKey="1" icon={<Icon name="mail" />}>Navigation One</Menu.Item>
  <Menu.Item eventKey="2" icon={<Icon name="calendar" />}>Navigation Two</Menu.Item>
  <Menu.SubMenu eventKey="sub1" icon={<Icon name="appstore" />} title="Navigation Two">
    <Menu.Item eventKey="3">Option 3</Menu.Item>
    <Menu.Item eventKey="4">Option 4</Menu.Item>
    <Menu.SubMenu eventKey="sub1-2" title="Submenu">
      <Menu.Item eventKey="5">Option 5</Menu.Item>
      <Menu.Item eventKey="6">Option 6</Menu.Item>
    </Menu.SubMenu>
  </Menu.SubMenu>
  <Menu.SubMenu eventKey="sub2" icon={<Icon name="setting" />} title="Navigation Three">
    <Menu.Item eventKey="7">Option 7</Menu.Item>
    <Menu.Item eventKey="8">Option 8</Menu.Item>
    <Menu.Item eventKey="9">Option 9</Menu.Item>
    <Menu.Item eventKey="10">Option 10</Menu.Item>
  </Menu.SubMenu>
  <Menu.Item eventKey="link" icon={<Icon name="link" />}>
    <TypographyLink href="https://antdv-next.com" target="_blank">Antdv Next</TypographyLink>
  </Menu.Item>
</Menu>`,
    render: () => {
      const { token } = useToken();
      const mode = signal<"vertical" | "inline">("inline");
      const menuTheme = signal<"dark" | "light">("light");
      const collapsed = signal(false);
      const openKeys = signal<string[]>(["sub1"]);
      const cachedOpenKeys = signal<string[]>(["sub1"]);
      const selectedKeys = signal<string[]>(["1"]);

      const inlineCollapsed = computed(() => mode() === "inline" && collapsed());
      const expandAllChecked = computed(() => !collapsed() && openKeys().length > 0);

      effect(() => {
        const keys = openKeys();
        if (!collapsed()) {
          cachedOpenKeys.set([...keys]);
        }
      });

      const changeExpanded = (value: boolean) => {
        if (collapsed()) return;
        openKeys.set(value ? ["sub1", "sub1-2", "sub2"] : []);
      };

      const changeCollapsed = (value: boolean) => {
        collapsed.set(value);
        if (value) {
          openKeys.set([]);
        } else {
          openKeys.set([...cachedOpenKeys()]);
        }
      };

      return (
        <View style={{ gap: 16 }}>
          <Space wrap align="center">
            <Switch
              checked={mode() === "vertical"}
              onChange={(v) => mode.set(Boolean(v) ? "vertical" : "inline")}
            />
            <Text style={{ color: token().colorText }}>Change Mode</Text>
            <Divider orientation="vertical" />
            <Switch checked={collapsed()} onChange={(v) => changeCollapsed(Boolean(v))} />
            <Text style={{ color: token().colorText }}>Inline Collapsed</Text>
            <Divider orientation="vertical" />
            <Switch
              checked={expandAllChecked()}
              disabled={collapsed()}
              onChange={(v) => changeExpanded(Boolean(v))}
            />
            <Text style={{ color: token().colorText }}>Expand All</Text>
            <Divider orientation="vertical" />
            <Switch
              checked={menuTheme() === "dark"}
              onChange={(v) => menuTheme.set(Boolean(v) ? "dark" : "light")}
            />
            <Text style={{ color: token().colorText }}>Change Style</Text>
          </Space>
          <View style={{ width: 256 }}>
            <Menu
              selectedKeys={selectedKeys()}
              openKeys={openKeys()}
              inlineCollapsed={inlineCollapsed()}
              mode={mode()}
              theme={menuTheme()}
              onOpenChange={(keys) => openKeys.set(keys)}
              onSelect={(info) => selectedKeys.set(info.selectedKeys)}
            >
              <Menu.Item eventKey="1" icon={<Icon name="mail" />}>
                Navigation One
              </Menu.Item>
              <Menu.Item eventKey="2" icon={<Icon name="calendar" />}>
                Navigation Two
              </Menu.Item>
              <Menu.SubMenu
                eventKey="sub1"
                icon={<Icon name="appstore" />}
                title="Navigation Two"
              >
                <Menu.Item eventKey="3">Option 3</Menu.Item>
                <Menu.Item eventKey="4">Option 4</Menu.Item>
                <Menu.SubMenu eventKey="sub1-2" title="Submenu">
                  <Menu.Item eventKey="5">Option 5</Menu.Item>
                  <Menu.Item eventKey="6">Option 6</Menu.Item>
                </Menu.SubMenu>
              </Menu.SubMenu>
              <Menu.SubMenu
                eventKey="sub2"
                icon={<Icon name="setting" />}
                title="Navigation Three"
              >
                <Menu.Item eventKey="7">Option 7</Menu.Item>
                <Menu.Item eventKey="8">Option 8</Menu.Item>
                <Menu.Item eventKey="9">Option 9</Menu.Item>
                <Menu.Item eventKey="10">Option 10</Menu.Item>
              </Menu.SubMenu>
              <Menu.Item eventKey="link" icon={<Icon name="link" />}>
                <TypographyLink href="https://antdv-next.com" target="_blank">
                  Antdv Next
                </TypographyLink>
              </Menu.Item>
            </Menu>
          </View>
        </View>
      );
    },
  },
  {
    id: "menu-demo-slot-render",
    title: { zh: "插槽渲染（items 模式）", en: "Slot Render (items mode)" },
    description: {
      zh: "通过 `labelRender`、`extraRender` 与 `iconRender` 插槽自定义菜单项渲染。",
      en: "Customize menu item rendering with `labelRender`, `extraRender`, and `iconRender` slots.",
    },
    code: `import { Text, View } from "nsh";
import { Icon, Menu } from "nui";

<Menu
  style={{ width: 320 }}
  defaultOpenKeys={["sub1"]}
  defaultSelectedKeys={["1"]}
  mode="inline"
  items={items}
  labelRender={(item) => <Text style={{ fontWeight: 500 }}>{String(item.label ?? "")}</Text>}
  extraRender={(item) =>
    item.key && !item.children && item.type !== "group" ? (
      <Text style={{ color: "#1677ff", fontSize: 12 }}>{\`#\${item.key}\`}</Text>
    ) : null
  }
  iconRender={(item) =>
    item.key ? (
      <View
        style={{
          width: 16,
          height: 16,
          borderRadius: 8,
          backgroundColor: "#1677ff",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name="clock-circle" size={10} color="#ffffff" />
      </View>
    ) : null
  }
/>`,
    render: () => {
      const items: MenuItemUnionType[] = [
        {
          key: "sub1",
          label: "Navigation One",
          children: [
            {
              key: "g1",
              label: "Item 1",
              type: "group",
              children: [
                { key: "1", label: "Option 1" },
                { key: "2", label: "Option 2" },
              ],
            },
            {
              key: "g2",
              label: "Item 2",
              type: "group",
              children: [
                { key: "3", label: "Option 3" },
                { key: "4", label: "Option 4" },
              ],
            },
          ],
        },
        {
          key: "sub2",
          label: "Navigation Two",
          children: [
            { key: "5", label: "Option 5" },
            { key: "6", label: "Option 6" },
            {
              key: "sub3",
              label: "Submenu",
              children: [
                { key: "7", label: "Option 7" },
                { key: "8", label: "Option 8" },
              ],
            },
          ],
        },
        { type: "divider" },
        {
          key: "sub4",
          label: "Navigation Three",
          children: [
            { key: "9", label: "Option 9" },
            { key: "10", label: "Option 10" },
            { key: "11", label: "Option 11" },
            { key: "12", label: "Option 12" },
          ],
        },
        {
          key: "grp",
          label: "Group",
          type: "group",
          children: [
            { key: "13", label: "Option 13" },
            { key: "14", label: "Option 14" },
          ],
        },
      ];
      return (
        <Menu
          style={{ width: 320 }}
          defaultOpenKeys={["sub1"]}
          defaultSelectedKeys={["1"]}
          mode="inline"
          items={items}
          labelRender={(item) => (
            <Text style={{ fontWeight: 500 }}>{String(item.label ?? "")}</Text>
          )}
          extraRender={(item) =>
            item.key && !Array.isArray(item.children) && item.type !== "group" ? (
              <Text style={{ color: "#1677ff", fontSize: 12 }}>{`#${item.key}`}</Text>
            ) : null
          }
          iconRender={(item) =>
            item.key ? (
              <View
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 8,
                  backgroundColor: "#1677ff",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="clock-circle" size={10} color="#ffffff" />
              </View>
            ) : null
          }
        />
      );
    },
  },
  {
    id: "menu-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Menu 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Menu by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Flex, Menu, type MenuProps } from "nui";

const styles: MenuProps["styles"] = {
  root: { borderWidth: 1, borderColor: "#f0f0f0", padding: 8, borderRadius: 4 },
  item: { backgroundColor: "rgba(22, 119, 255, 0.06)" },
  subMenu: { list: { backgroundColor: "rgba(250, 84, 28, 0.06)" } },
};

const stylesFn: MenuProps["styles"] = (info) => ({
  root: {
    borderWidth: 1,
    borderColor: "#f0f0f0",
    padding: 8,
    borderRadius: 4,
    backgroundColor: info.props.items?.[0] ? "rgba(240, 249, 255, 0.6)" : "#fff",
  },
});

<Flex vertical gap="medium">
  <Menu items={items} styles={styles} />
  <Menu mode="inline" items={items} styles={stylesFn} />
</Flex>`,
    render: () => {
      const items: MenuItemUnionType[] = [
        {
          key: "SubMenu",
          label: "Navigation One",
          children: [
            {
              key: "g1",
              label: "Item 1",
              type: "group",
              children: [
                { key: "1", label: "Option 1" },
                { key: "2", label: "Option 2" },
              ],
            },
          ],
        },
        { key: "mail", label: "Navigation Two" },
      ];
      const classes: MenuProps["classes"] = {
        root: "menu-demo-root",
        item: "menu-demo-item",
      };
      const styles: MenuProps["styles"] = {
        root: {
          borderWidth: 1,
          borderColor: "#f0f0f0",
          maxWidth: 600,
          padding: 8,
          borderRadius: 4,
        },
        item: {
          backgroundColor: "rgba(22, 119, 255, 0.06)",
        },
        subMenu: {
          list: {
            backgroundColor: "rgba(250, 84, 28, 0.06)",
          },
        },
      };
      const stylesFn: MenuProps["styles"] = (info) => {
        const hasSub = info.props.items?.[0];
        return {
          root: {
            borderWidth: 1,
            borderColor: "#f0f0f0",
            maxWidth: 600,
            padding: 8,
            borderRadius: 4,
            backgroundColor: hasSub ? "rgba(240, 249, 255, 0.6)" : "#ffffff",
          },
        };
      };
      return (
        <Flex vertical gap="medium">
          <Menu classes={classes} items={items} styles={styles} />
          <Menu mode="inline" classes={classes} items={items} styles={stylesFn} />
        </Flex>
      );
    },
  },
  {
    id: "menu-demo-custom-popup-render",
    title: { zh: "自定义弹出框", en: "Custom Submenu Render" },
    description: {
      zh: "使用 `popupRender` 属性自定义弹出菜单的渲染。",
      en: "Use the `popupRender` prop to customize submenu popup rendering.",
    },
    code: `import { Text, View } from "nsh";
import { ConfigProvider, Menu, useToken, type MenuItemUnionType, type MenuProps } from "nui";

const { token } = useToken();

const renderMenuCard = (title: string, description: string) => (
  <View style={{ paddingVertical: 8, gap: 2 }}>
    <Text style={{ fontWeight: 600, color: token().colorText }}>{title}</Text>
    <Text style={{ fontSize: 12, color: token().colorTextTertiary }}>{description}</Text>
  </View>
);

const popupRender: MenuProps["popupRender"] = (node) => (
  <View style={{ padding: token().padding, minWidth: 280, gap: 8 }}>
    <View style={{ paddingBottom: token().paddingXS, borderBottomWidth: 1, borderColor: token().colorSplit }}>
      <Text style={{ fontWeight: 600, color: token().colorText }}>Explore</Text>
    </View>
    {node}
  </View>
);

<ConfigProvider
  theme={{
    components: {
      Menu: {
        popupBg: "#fff",
        horizontalItemSelectedColor: "#1677ff",
        horizontalItemHoverColor: "#1677ff",
      },
    },
  }}
>
  <Menu mode="horizontal" items={menuItems} popupRender={popupRender} />
</ConfigProvider>`,
    render: () => {
      const { token } = useToken();
      const renderMenuCard = (title: string, description: string) => (
        <View style={{ paddingVertical: 6, gap: 2 }}>
          <Text style={{ fontWeight: 600, color: token().colorText }}>{title}</Text>
          <Text style={{ fontSize: 12, color: token().colorTextTertiary }}>{description}</Text>
        </View>
      );
      const cardItemStyle = {
        height: undefined,
        minHeight: 56,
        borderRadius: token().borderRadius,
      };
      const menuItems = computed<MenuItemUnionType[]>(() => [
        { key: "home", label: "Home" },
        {
          key: "features",
          label: "Features",
          children: [
            {
              key: "getting-started",
              label: renderMenuCard("Getting Started", "Quick start guide and learn the basics."),
              style: cardItemStyle,
            },
            {
              key: "components",
              label: renderMenuCard("Components", "Explore our component library."),
              style: cardItemStyle,
            },
            {
              key: "templates",
              label: renderMenuCard("Templates", "Ready-to-use template designs."),
              style: cardItemStyle,
            },
          ],
        },
        {
          key: "resources",
          label: "Resources",
          children: [
            {
              key: "blog",
              label: renderMenuCard("Blog", "Latest updates and articles."),
              style: cardItemStyle,
            },
            {
              key: "community",
              label: renderMenuCard("Community", "Join our developer community."),
              style: cardItemStyle,
            },
          ],
        },
      ]);

      const popupRender: MenuProps["popupRender"] = (node) => (
        <View
          style={{
            padding: token().padding,
            minWidth: 300,
            backgroundColor: token().colorBgElevated,
            borderRadius: token().borderRadiusLG,
            gap: 8,
          }}
        >
          <View
            style={{
              paddingBottom: token().paddingXS,
              borderBottomWidth: 1,
              borderColor: token().colorSplit,
            }}
          >
            <Text style={{ fontWeight: 600, color: token().colorText }}>Submenu</Text>
          </View>
          {node}
        </View>
      );

      return (
        <ConfigProvider
          theme={{
            components: {
              Menu: {
                popupBg: "#fff",
                horizontalItemSelectedColor: "#1677ff",
                horizontalItemHoverColor: "#1677ff",
              },
            },
          }}
        >
          <Menu mode="horizontal" items={menuItems()} popupRender={popupRender} />
        </ConfigProvider>
      );
    },
  },
];
