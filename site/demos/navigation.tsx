import { signal, Scroll, Text, View } from "nsh";
import {
  Affix,
  Anchor,
  Breadcrumb,
  Button,
  Dropdown,
  Icon,
  Menu,
  message,
  Pagination,
  Segmented,
  Space,
  Steps,
  Switch,
  Tag,
  useToken,
  type BreadcrumbItemType,
  type DropdownPlacement,
  type MenuProps,
  type StepItem,
} from "nui";
import { t } from "../state";
import type { ComponentDocSpec } from "../types";

export const NAVIGATION_DOCS: ComponentDocSpec[] = [
  {
    name: "affix",
    title: "Affix",
    subtitle: "固钉",
    category: "navigation",
    badge: "Sticky pinning",
    description: {
      zh: "将页面元素固定在可视区域内的特定位置，当滚动超出阈值时触发粘性定位与状态回调。",
      en: "Pins an element within the scrollable viewport once scroll reaches a specified offset.",
    },
    whenToUse: {
      zh: [
        "当页面内容很长时，需要让导航栏、筛选条或主要操作按钮持续可见。",
        "在底部固定提交/结算操作栏时配合 offsetBottom 使用。",
      ],
      en: [
        "Keep navigation bars, filters, or primary actions visible during long scrolls.",
        "Pin bottom toolbars or checkout bars with offsetBottom.",
      ],
    },
    demos: [
      {
        id: "affix-top",
        title: { zh: "滚动容器顶部固钉", en: "Top Sticky Affix" },
        description: {
          zh: "在可滚动容器内设置 offsetTop，滚过阈值后工具栏吸顶并触发 onChange。",
          en: "Scroll inside the container to pin the bar at offsetTop and fire onChange.",
        },
        code: `import { Scroll, signal } from "nsh";
import { Affix, Button } from "nui";

const affixed = signal(false);

<Scroll style={{ height: 180 }}>
  <Affix offsetTop={0} onChange={(val) => affixed.set(val)}>
    <Button type="primary">Affix top</Button>
  </Affix>
  {/* tall content */}
</Scroll>`,
        render: () => {
          const { token } = useToken();
          const affixed = signal(false);
          const items = Array.from({ length: 10 }, (_, i) => i + 1);
          return (
            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {t("向下滚动查看吸顶效果", "Scroll down to test sticky pinning")}
                </Text>
                <Tag color={affixed() ? "processing" : "default"}>
                  {affixed() ? t("已固定 Affixed", "Affixed") : t("未固定 Normal", "Normal")}
                </Tag>
              </View>
              <Scroll
                style={{
                  height: 180,
                  borderWidth: token().lineWidth,
                  borderColor: token().colorBorderSecondary,
                  borderRadius: token().borderRadius,
                }}
              >
                <View style={{ padding: 12, gap: 10 }}>
                  <Text style={{ fontSize: 12, color: token().colorTextTertiary }}>
                    {t("滚动前区域", "Header area above affix")}
                  </Text>
                  <Affix offsetTop={0} onChange={(val) => affixed.set(val)}>
                    <View
                      style={{
                        paddingVertical: 8,
                        paddingHorizontal: 12,
                        borderRadius: token().borderRadiusSM,
                        backgroundColor: token().colorBgContainer,
                        borderWidth: token().lineWidth,
                        borderColor: affixed() ? token().colorPrimary : token().colorBorderSecondary,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Button type="primary" size="small">
                        {t("固定工具栏", "Pinned Toolbar")}
                      </Button>
                      <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>offsetTop=0</Text>
                    </View>
                  </Affix>
                  <Each of={items} key={(i) => i}>
                    {(i) => (
                      <View
                        style={{
                          padding: 10,
                          borderRadius: token().borderRadiusSM,
                          backgroundColor: token().colorFillQuaternary,
                        }}
                      >
                        <Text style={{ fontSize: 12, color: token().colorText }}>
                          {`${t("内容段落", "Content row")} #${i()}`}
                        </Text>
                      </View>
                    )}
                  </Each>
                </View>
              </Scroll>
            </View>
          );
        },
      },
      {
        id: "affix-bottom",
        title: { zh: "底部固钉", en: "Bottom Sticky Affix" },
        description: {
          zh: "使用 offsetBottom 将底部操作条贴附在滚动视图下缘。",
          en: "Pin action bars to the bottom edge of a scroll container using offsetBottom.",
        },
        code: `import { Scroll } from "nsh";
import { Affix, Button } from "nui";

<Scroll style={{ height: 180 }}>
  {/* content */}
  <Affix offsetBottom={0}>
    <Button type="primary">Affix bottom</Button>
  </Affix>
</Scroll>`,
        render: () => {
          const { token } = useToken();
          const items = Array.from({ length: 8 }, (_, i) => i + 1);
          return (
            <Scroll
              style={{
                height: 180,
                borderWidth: token().lineWidth,
                borderColor: token().colorBorderSecondary,
                borderRadius: token().borderRadius,
              }}
            >
              <View style={{ padding: 12, gap: 10 }}>
                <Each of={items} key={(i) => i}>
                  {(i) => (
                    <View
                      style={{
                        padding: 10,
                        borderRadius: token().borderRadiusSM,
                        backgroundColor: token().colorFillQuaternary,
                      }}
                    >
                      <Text style={{ fontSize: 12, color: token().colorText }}>
                        {`${t("长表单项", "Form row")} #${i()}`}
                      </Text>
                    </View>
                  )}
                </Each>
                <Affix offsetBottom={0}>
                  <View
                    style={{
                      paddingVertical: 8,
                      paddingHorizontal: 12,
                      borderRadius: token().borderRadiusSM,
                      backgroundColor: token().colorBgElevated,
                      borderWidth: token().lineWidth,
                      borderColor: token().colorBorderSecondary,
                      flexDirection: "row",
                      justifyContent: "flex-end",
                    }}
                  >
                    <Button type="primary" size="small">
                      {t("保存更改", "Save Changes")}
                    </Button>
                  </View>
                </Affix>
              </View>
            </Scroll>
          );
        },
      },
    ],
    api: [
      { name: "offsetTop", description: { zh: "距离窗口顶部达到指定偏移量后触发", en: "Offset from the top edge before pinning" }, type: "number", defaultValue: "0" },
      { name: "offsetBottom", description: { zh: "距离窗口底部达到指定偏移量后触发", en: "Offset from the bottom edge before pinning" }, type: "number", defaultValue: "-" },
      { name: "target", description: { zh: "兼容 API：NSH 默认绑定最近滚动容器", en: "Parity prop; binds to nearest Scroll container" }, type: "() => unknown", defaultValue: "-" },
    ],
    events: [
      { name: "onChange", description: { zh: "固定状态改变时触发", en: "Callback fired when affixed state changes" }, type: "(affixed: boolean) => void" },
    ],
  },
  {
    name: "anchor",
    title: "Anchor",
    subtitle: "锚点",
    category: "navigation",
    badge: "In-page directory",
    description: {
      zh: "用于跳转到页面指定位置并高亮当前章节，支持垂直目录与水平导航两种形态。",
      en: "Hyperlinks to navigate between page sections with animated active indicator.",
    },
    whenToUse: {
      zh: [
        "文档页、长详情页需要侧边目录快速跳转时使用。",
        "需要在顶部提供轻量横向锚点标签条时使用 direction='horizontal'。",
      ],
      en: [
        "Provide quick section jumping on documentation or detail pages.",
        "Use horizontal direction for compact in-page navigation bars.",
      ],
    },
    demos: [
      {
        id: "anchor-vertical",
        title: { zh: "垂直目录与嵌套锚点", en: "Vertical Nested Anchor" },
        description: {
          zh: "通过 items 声明多级目录，点击后高亮指示条平滑切换并回调 onChange。",
          en: "Declare nested links via items with an animated indicator and onChange feedback.",
        },
        code: `import { Anchor } from "nui";

<Anchor
  affix={false}
  onChange={(link) => active.set(link)}
  items={[
    { key: "intro", href: "#intro", title: "Introduction" },
    {
      key: "api",
      href: "#api",
      title: "API",
      children: [
        { key: "props", href: "#props", title: "Props" },
        { key: "events", href: "#events", title: "Events" },
      ],
    },
  ]}
/>`,
        render: () => {
          const { token } = useToken();
          const active = signal("#intro");
          return (
            <View style={{ flexDirection: "row", gap: 20, flexWrap: "wrap", alignItems: "flex-start" }}>
              <Anchor
                affix={false}
                getCurrentAnchor={() => active()}
                onChange={(href) => active.set(href)}
                onClick={(e, link) => {
                  e.preventDefault();
                  active.set(link.href);
                }}
                items={[
                  { key: "intro", href: "#intro", title: t("基础介绍", "Introduction") },
                  { key: "usage", href: "#usage", title: t("代码演示", "Examples") },
                  {
                    key: "api",
                    href: "#api",
                    title: "API",
                    children: [
                      { key: "props", href: "#props", title: "Props" },
                      { key: "tokens", href: "#tokens", title: "Design Tokens" },
                    ],
                  },
                ]}
              />
              <View
                style={{
                  flex: 1,
                  minWidth: 160,
                  padding: 14,
                  borderRadius: token().borderRadius,
                  backgroundColor: token().colorFillQuaternary,
                  gap: 6,
                }}
              >
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {t("当前选中锚点：", "Active anchor:")}
                </Text>
                <Tag color="blue">{active()}</Tag>
              </View>
            </View>
          );
        },
      },
      {
        id: "anchor-horizontal",
        title: { zh: "水平锚点导航", en: "Horizontal Anchor" },
        description: {
          zh: "设置 direction='horizontal' 渲染横向带底部滑块指示条的锚点栏。",
          en: "Render a horizontal anchor bar with a sliding underline indicator.",
        },
        code: `import { Anchor } from "nui";

<Anchor
  affix={false}
  direction="horizontal"
  items={[
    { key: "part-1", href: "#part-1", title: "Overview" },
    { key: "part-2", href: "#part-2", title: "Architecture" },
    { key: "part-3", href: "#part-3", title: "FAQ" },
  ]}
/>`,
        render: () => {
          const { token } = useToken();
          const active = signal("#overview");
          return (
            <View style={{ gap: 10 }}>
              <Anchor
                affix={false}
                direction="horizontal"
                getCurrentAnchor={() => active()}
                onClick={(e, link) => {
                  e.preventDefault();
                  active.set(link.href);
                }}
                items={[
                  { key: "overview", href: "#overview", title: t("概览", "Overview") },
                  { key: "arch", href: "#arch", title: t("架构设计", "Architecture") },
                  { key: "faq", href: "#faq", title: "FAQ" },
                ]}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("已跳转：", "Selected: ")}${active()}`}
              </Text>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "items", description: { zh: "数据化配置选项内容", en: "Array of anchor link items" }, type: "AnchorLinkItemProps[]", defaultValue: "[]" },
      { name: "direction", description: { zh: "设置导航方向", en: "Layout orientation" }, type: "'vertical' | 'horizontal'", defaultValue: "'vertical'" },
      { name: "affix", description: { zh: "固定模式", en: "Wrap anchor with Affix" }, type: "boolean | AffixProps", defaultValue: "true" },
      { name: "offsetTop", description: { zh: "距离窗口顶部达到指定偏移量后触发", en: "Sticky offset from top" }, type: "number", defaultValue: "-" },
      { name: "targetOffset", description: { zh: "锚点滚动偏移量", en: "Scroll target offset" }, type: "number", defaultValue: "-" },
      { name: "getCurrentAnchor", description: { zh: "自定义高亮的锚点", en: "Override active anchor href" }, type: "(activeLink: string) => string", defaultValue: "-" },
    ],
    events: [
      { name: "onChange", description: { zh: "监听锚点链接改变", en: "Fired when active link changes" }, type: "(currentActiveLink: string) => void" },
      { name: "onClick", description: { zh: "点击锚点时的回调", en: "Fired when a link is pressed" }, type: "(e: AnchorClickEvent, link: AnchorLinkInfo) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root anchor wrapper" } },
      { name: "item", description: { zh: "单个锚点条目", en: "Anchor item wrapper" } },
      { name: "itemTitle", description: { zh: "锚点文字节点", en: "Anchor link label" } },
      { name: "indicator", description: { zh: "高亮指示条", en: "Active sliding indicator" } },
    ],
  },
  {
    name: "breadcrumb",
    title: "Breadcrumb",
    subtitle: "面包屑",
    category: "navigation",
    badge: "Location trail",
    description: {
      zh: "显示当前页面在系统层级结构中的位置，并能向上返回。",
      en: "Displays the current location within a hierarchy and lets users navigate back.",
    },
    whenToUse: {
      zh: [
        "当系统拥有超过两级以上的层级结构时。",
        "当需要告知用户『你在哪里』并支持快捷回跳或子菜单切换时。",
      ],
      en: [
        "When the app hierarchy contains more than two levels.",
        "To clarify current location and allow quick parent or sibling navigation.",
      ],
    },
    demos: [
      {
        id: "breadcrumb-basic",
        title: { zh: "基础用法与自定义分隔符", en: "Basic & Custom Separator" },
        description: {
          zh: "通过 items 声明路径，并自由切换 `/`、`>` 或图标分隔符。",
          en: "Declare paths via items and customize separators with text or icons.",
        },
        code: `import { Breadcrumb } from "nui";

<Breadcrumb
  separator={separator()}
  items={[
    { title: "Home" },
    { title: "Components" },
    { title: "Breadcrumb" },
  ]}
/>`,
        render: () => {
          const { token } = useToken();
          const sep = signal<"/" | ">" | "arrow">("/");
          const lastClick = signal("");
          const items: BreadcrumbItemType[] = [
            { title: t("首页", "Home"), path: "/" },
            { title: t("组件", "Components"), path: "/components" },
            { title: t("导航", "Navigation"), path: "/navigation" },
            { title: "Breadcrumb" },
          ];
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                size="small"
                value={sep()}
                options={[
                  { label: "/", value: "/" },
                  { label: ">", value: ">" },
                  { label: "Icon", value: "arrow" },
                ]}
                onChange={(v) => sep.set(v as "/" | ">" | "arrow")}
              />
              <Breadcrumb
                separator={
                  sep() === "arrow"
                    ? <Icon name="right" size={12} color={token().colorTextDescription} />
                    : sep()
                }
                items={items}
                onClickItem={(it) => lastClick.set(String(it.title ?? ""))}
              />
              <If when={Boolean(lastClick())}>
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {`${t("点击了：", "Clicked: ")}${lastClick()}`}
                </Text>
              </If>
            </View>
          );
        },
      },
      {
        id: "breadcrumb-dropdown",
        title: { zh: "带图标与下拉菜单", en: "With Icons & Dropdown Menu" },
        description: {
          zh: "在某个节点上配置 menu 属性即可展开同级快捷菜单。",
          en: "Attach a menu object to any breadcrumb item for sibling switching.",
        },
        code: `import { Breadcrumb, Icon } from "nui";

<Breadcrumb
  items={[
    { title: <Icon name="home" size={14} /> },
    {
      title: "Navigation",
      menu: {
        items: [
          { key: "menu", label: "Menu" },
          { key: "pagination", label: "Pagination" },
          { key: "steps", label: "Steps" },
        ],
      },
    },
    { title: "Breadcrumb" },
  ]}
/>`,
        render: () => {
          const current = signal("Breadcrumb");
          return (
            <Breadcrumb
              items={[
                { title: <Icon name="home" size={14} />, onClick: () => message.info(t("回到首页", "Go home")) },
                {
                  title: t("导航组件", "Navigation"),
                  menu: {
                    items: [
                      { key: "menu", label: "Menu" },
                      { key: "pagination", label: "Pagination" },
                      { key: "steps", label: "Steps" },
                    ],
                    onClick: (info) => {
                      current.set(info.key);
                      message.success(`${t("切换到", "Switched to")} ${info.key}`);
                    },
                  },
                },
                { title: current() },
              ]}
            />
          );
        },
      },
      {
        id: "breadcrumb-params",
        title: { zh: "路由参数模板", en: "Route Params" },
        description: {
          zh: "使用 params 自动替换 path 中的动态占位符（例如 :id）。",
          en: "Automatically interpolate :param tokens in item paths with params.",
        },
        code: `import { Breadcrumb } from "nui";

<Breadcrumb
  params={{ org: "nui", id: "42" }}
  items={[
    { title: "Workspace", path: "/:org" },
    { title: "Release #42", path: "/releases/:id" },
  ]}
/>`,
        render: () => (
          <Breadcrumb
            params={{ org: "nui", id: "42" }}
            items={[
              { title: "Workspace", path: "/:org" },
              { title: "Releases", path: "/:org/releases" },
              { title: "v1.0.0 (#42)", path: "/:org/releases/:id" },
            ]}
            onClickItem={(item) => message.info(String(item.path ?? item.title ?? ""))}
          />
        ),
      },
    ],
    api: [
      { name: "items", description: { zh: "路由栈配置信息", en: "Breadcrumb items array" }, type: "ItemType[]", defaultValue: "[]" },
      { name: "separator", description: { zh: "分隔符自定义", en: "Custom separator element" }, type: "JSX.Element", defaultValue: "'/'" },
      { name: "params", description: { zh: "路由参数对象", en: "Route parameter map" }, type: "Record<string, unknown>", defaultValue: "-" },
      { name: "itemRender", description: { zh: "自定义节点渲染函数", en: "Custom item renderer" }, type: "(route, params, routes, paths) => JSX.Element", defaultValue: "-" },
      { name: "dropdownIcon", description: { zh: "自定义下拉菜单图标", en: "Custom icon for menu items" }, type: "JSX.Element", defaultValue: "-" },
    ],
    events: [
      { name: "onClickItem", description: { zh: "点击面包屑节点时触发", en: "Fired when an item is clicked" }, type: "(item: ItemType, event?: unknown) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root navigation wrapper" } },
      { name: "item", description: { zh: "路径条目节点", en: "Individual item wrapper" } },
      { name: "separator", description: { zh: "分隔符节点", en: "Separator element" } },
    ],
  },
  {
    name: "dropdown",
    title: "Dropdown",
    subtitle: "下拉菜单",
    category: "navigation",
    badge: "Action popover",
    description: {
      zh: "向下弹出的命令列表，用于收纳非核心但常用的操作入口。",
      en: "A floating dropdown menu triggered by hover or click to organize secondary actions.",
    },
    whenToUse: {
      zh: [
        "当页面上的操作命令过多时，用此组件可以收纳操作元素。",
        "点击或移入触点，会出现一个下拉菜单。",
      ],
      en: [
        "When there are too many action commands on the screen.",
        "Collect secondary operations behind a hover or click trigger.",
      ],
    },
    demos: [
      {
        id: "dropdown-basic",
        title: { zh: "基础下拉与触发方式", en: "Basic & Triggers" },
        description: {
          zh: "切换 hover / click 触发方式，点击菜单项触发消息反馈。",
          en: "Toggle between hover and click triggers and respond to item selections.",
        },
        code: `import { Button, Dropdown, Icon } from "nui";

<Dropdown
  trigger={["click"]}
  menu={{
    items: [
      { key: "edit", label: "Edit", icon: <Icon name="edit" size={14} /> },
      { key: "copy", label: "Duplicate", icon: <Icon name="copy" size={14} /> },
      { type: "divider" },
      { key: "delete", label: "Delete", danger: true, icon: <Icon name="delete" size={14} /> },
    ],
    onClick: (info) => message.info(info.key),
  }}
>
  <Button>Actions <Icon name="down" size={12} /></Button>
</Dropdown>`,
        render: () => {
          const trigger = signal<"hover" | "click">("click");
          const menu: MenuProps = {
            items: [
              { key: "edit", label: t("编辑项目", "Edit item"), icon: <Icon name="edit" size={14} /> },
              { key: "copy", label: t("创建副本", "Duplicate"), icon: <Icon name="copy" size={14} /> },
              { key: "disabled", label: t("已禁用项", "Disabled item"), disabled: true },
              { type: "divider" },
              { key: "delete", label: t("删除", "Delete"), danger: true, icon: <Icon name="delete" size={14} /> },
            ],
            onClick: (info) => message.info(`${t("选择了：", "Selected: ")}${info.key}`),
          };
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                size="small"
                value={trigger()}
                options={["click", "hover"]}
                onChange={(v) => trigger.set(v as "hover" | "click")}
              />
              <View style={{ alignItems: "flex-start" }}>
                <Dropdown menu={menu} trigger={[trigger()]}>
                  <Button icon={<Icon name="down" size={12} />} iconPlacement="end">
                    {t("更多操作", "Actions")}
                  </Button>
                </Dropdown>
              </View>
            </View>
          );
        },
      },
      {
        id: "dropdown-placement",
        title: { zh: "弹出位置与箭头", en: "Placements & Arrow" },
        description: {
          zh: "支持 6 种常用弹出方位，可通过 arrow 控制是否显示指向箭头。",
          en: "Position dropdown overlays with placement and optional arrow.",
        },
        code: `import { Button, Dropdown, Space } from "nui";

<Space wrap size="small">
  <Dropdown arrow placement="bottomLeft" menu={menu}><Button>bottomLeft</Button></Dropdown>
  <Dropdown arrow placement="bottomCenter" menu={menu}><Button>bottomCenter</Button></Dropdown>
  <Dropdown arrow placement="topRight" menu={menu}><Button>topRight</Button></Dropdown>
</Space>`,
        render: () => {
          const placements: DropdownPlacement[] = ["bottomLeft", "bottomCenter", "bottomRight", "topLeft", "topRight"];
          const menu: MenuProps = {
            items: [
              { key: "1", label: t("选项一", "Menu item 1") },
              { key: "2", label: t("选项二", "Menu item 2") },
              { key: "3", label: t("选项三", "Menu item 3") },
            ],
            onClick: (info) => message.info(info.key),
          };
          return (
            <Space wrap size="small">
              <Each of={placements} key={(p) => p}>
                {(p) => (
                  <Dropdown menu={menu} placement={p()} arrow trigger={["click"]}>
                    <Button size="small">{p()}</Button>
                  </Dropdown>
                )}
              </Each>
            </Space>
          );
        },
      },
      {
        id: "dropdown-button",
        title: { zh: "带下拉框的按钮 Dropdown.Button", en: "Dropdown.Button" },
        description: {
          zh: "左侧为主操作按钮，右侧按钮触发下拉菜单。",
          en: "Split button combining a primary action on the left with a dropdown trigger on the right.",
        },
        code: `import { Dropdown, Space } from "nui";

<Space wrap size="small">
  <Dropdown.Button type="primary" menu={menu} onClick={() => message.success("Saved")}>
    Publish
  </Dropdown.Button>
  <Dropdown.Button danger menu={menu}>Remove</Dropdown.Button>
</Space>`,
        render: () => {
          const menu: MenuProps = {
            items: [
              { key: "draft", label: t("存为草稿", "Save as draft") },
              { key: "schedule", label: t("定时发布", "Schedule release") },
            ],
            onClick: (info) => message.info(info.key),
          };
          return (
            <Space wrap size="small">
              <Dropdown.Button
                type="primary"
                trigger={["click"]}
                menu={menu}
                onClick={() => message.success(t("已发布", "Published!"))}
              >
                {t("发布", "Publish")}
              </Dropdown.Button>
              <Dropdown.Button
                danger
                trigger={["click"]}
                menu={menu}
                onClick={() => message.warning(t("已触发危险操作", "Danger action clicked"))}
              >
                {t("删除", "Remove")}
              </Dropdown.Button>
            </Space>
          );
        },
      },
    ],
    api: [
      { name: "menu", description: { zh: "下拉菜单配置对象", en: "Menu props object" }, type: "MenuProps", defaultValue: "-" },
      { name: "trigger", description: { zh: "触发下拉的行为", en: "Trigger mode list" }, type: "('click' | 'hover' | 'contextMenu')[]", defaultValue: "['hover']" },
      { name: "placement", description: { zh: "菜单弹出位置", en: "Popup placement" }, type: "DropdownPlacement", defaultValue: "'bottomLeft'" },
      { name: "arrow", description: { zh: "是否显示下拉箭头", en: "Show popup arrow" }, type: "boolean | { pointAtCenter?: boolean }", defaultValue: "false" },
      { name: "open", description: { zh: "受控菜单显示状态", en: "Controlled visible state" }, type: "boolean", defaultValue: "-" },
      { name: "disabled", description: { zh: "菜单是否禁用", en: "Disable trigger" }, type: "boolean", defaultValue: "false" },
      { name: "popupRender", description: { zh: "自定义下拉弹层内容", en: "Customize rendered popup element" }, type: "(node: JSX.Element) => JSX.Element", defaultValue: "-" },
    ],
    events: [
      { name: "onOpenChange", description: { zh: "菜单显示状态改变时调用", en: "Fired when open state changes" }, type: "(open: boolean, info: { source: 'trigger' | 'menu' }) => void" },
      { name: "onMenuClick", description: { zh: "点击菜单项时调用", en: "Fired when a menu item is clicked" }, type: "(info: MenuInfo) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "触发根容器", en: "Root trigger wrapper" } },
      { name: "menu", description: { zh: "弹出菜单容器", en: "Popup menu wrapper" } },
      { name: "item", description: { zh: "菜单项节点", en: "Menu item element" } },
    ],
  },
  {
    name: "menu",
    title: "Menu",
    subtitle: "菜单",
    category: "navigation",
    badge: "Nav menu",
    description: {
      zh: "为页面和功能提供导航的菜单列表，支持水平顶部栏、垂直弹出与内嵌可折叠模式。",
      en: "A versatile navigation menu supporting horizontal, vertical, and collapsible inline modes.",
    },
    whenToUse: {
      zh: [
        "顶部导航使用 mode='horizontal'。",
        "侧边导航使用 mode='inline' 并配合 inlineCollapsed 切换展开与收起。",
        "需要明暗双主题时通过 theme='dark' / 'light' 一键切换。",
      ],
      en: [
        "Use mode='horizontal' for top navigation bars.",
        "Use mode='inline' with inlineCollapsed for collapsible sidebars.",
        "Switch appearance easily between light and dark themes.",
      ],
    },
    demos: [
      {
        id: "menu-horizontal",
        title: { zh: "顶部导航 Horizontal 模式", en: "Horizontal Mode" },
        description: {
          zh: "水平菜单适合作为应用顶部主导航栏，支持二级子菜单。",
          en: "Horizontal menu bar for top navigation with nested submenu support.",
        },
        span: 2,
        code: `import { Icon, Menu } from "nui";

<Menu
  mode="horizontal"
  selectedKeys={[current()]}
  onSelect={(info) => current.set(info.key)}
  items={[
    { key: "mail", label: "Navigation One", icon: <Icon name="mail" size={14} /> },
    { key: "app", label: "Navigation Two", icon: <Icon name="appstore" size={14} />, disabled: true },
    {
      key: "sub",
      label: "Settings",
      icon: <Icon name="setting" size={14} />,
      children: [
        { key: "profile", label: "Profile" },
        { key: "security", label: "Security" },
      ],
    },
  ]}
/>`,
        render: () => {
          const current = signal("mail");
          const items: MenuProps["items"] = [
            { key: "mail", label: t("导航一", "Navigation One"), icon: <Icon name="mail" size={14} /> },
            { key: "app", label: t("禁用项", "Disabled"), icon: <Icon name="appstore" size={14} />, disabled: true },
            {
              key: "sub",
              label: t("子菜单", "Settings"),
              icon: <Icon name="setting" size={14} />,
              children: [
                { key: "profile", label: t("个人资料", "Profile") },
                { key: "security", label: t("安全中心", "Security") },
              ],
            },
          ];
          return (
            <Menu
              mode="horizontal"
              selectedKeys={[current()]}
              onSelect={(info) => current.set(info.key)}
              items={items}
            />
          );
        },
      },
      {
        id: "menu-inline-collapsible",
        title: { zh: "内嵌可折叠 Inline 模式", en: "Inline Collapsible Mode" },
        description: {
          zh: "点击按钮切换 inlineCollapsed，配合多级 SubMenu 展开收起。",
          en: "Toggle inlineCollapsed with a button to collapse nested SubMenus.",
        },
        code: `import { signal } from "nsh";
import { Button, Icon, Menu } from "nui";

const collapsed = signal(false);

<Button onClick={() => collapsed.update((v) => !v)}>
  {collapsed() ? "Expand" : "Collapse"}
</Button>
<Menu
  mode="inline"
  inlineCollapsed={collapsed()}
  defaultOpenKeys={["sub1"]}
  selectedKeys={[selected()]}
  onSelect={(info) => selected.set(info.key)}
  items={items}
/>`,
        render: () => {
          const { token } = useToken();
          const collapsed = signal(false);
          const selected = signal("1");
          const items: MenuProps["items"] = [
            { key: "1", label: t("概览", "Overview"), icon: <Icon name="pie-chart" size={14} /> },
            { key: "2", label: t("工作台", "Workspace"), icon: <Icon name="laptop" size={14} /> },
            {
              key: "sub1",
              label: t("导航分组", "Navigation"),
              icon: <Icon name="appstore" size={14} />,
              children: [
                { key: "5", label: t("子项 5", "Option 5") },
                { key: "6", label: t("子项 6", "Option 6") },
              ],
            },
            {
              key: "sub2",
              label: t("系统管理", "System"),
              icon: <Icon name="setting" size={14} />,
              children: [
                { key: "7", label: t("角色权限", "Roles") },
                { key: "8", label: t("审计日志", "Audit Logs") },
              ],
            },
          ];
          return (
            <View style={{ gap: 12, alignItems: "flex-start" }}>
              <Button
                type="primary"
                size="small"
                icon={<Icon name={collapsed() ? "menu-unfold" : "menu-fold"} size={14} />}
                onClick={() => collapsed.update((v) => !v)}
              >
                {collapsed() ? t("展开", "Expand") : t("收起", "Collapse")}
              </Button>
              <View
                style={{
                  borderWidth: token().lineWidth,
                  borderColor: token().colorBorderSecondary,
                  borderRadius: token().borderRadius,
                  overflow: "hidden",
                }}
              >
                <Menu
                  mode="inline"
                  inlineCollapsed={collapsed()}
                  defaultOpenKeys={["sub1"]}
                  selectedKeys={[selected()]}
                  onSelect={(info) => selected.set(info.key)}
                  items={items}
                  style={{ width: collapsed() ? 64 : 230 }}
                />
              </View>
            </View>
          );
        },
      },
      {
        id: "menu-theme-vertical",
        title: { zh: "暗黑主题与垂直模式", en: "Dark Theme & Vertical" },
        description: {
          zh: "切换 theme='dark' / 'light' 与 mode='vertical'。",
          en: "Toggle between light/dark themes in vertical popup menu mode.",
        },
        code: `import { Menu } from "nui";

<Menu
  theme={dark() ? "dark" : "light"}
  mode="vertical"
  items={items}
/>`,
        render: () => {
          const { token } = useToken();
          const dark = signal(true);
          const selected = signal("analytics");
          const items: MenuProps["items"] = [
            { key: "analytics", label: t("数据分析", "Analytics"), icon: <Icon name="line-chart" size={14} /> },
            {
              key: "team",
              label: t("团队协作", "Team"),
              icon: <Icon name="team" size={14} />,
              children: [
                { key: "members", label: t("成员列表", "Members") },
                { key: "invites", label: t("邀请管理", "Invites") },
              ],
            },
            { type: "divider" },
            { key: "billing", label: t("账单中心", "Billing"), icon: <Icon name="dollar" size={14} /> },
          ];
          return (
            <View style={{ gap: 12, alignItems: "flex-start" }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Switch checked={dark()} onChange={(v) => dark.set(Boolean(v))} />
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {dark() ? "theme='dark'" : "theme='light'"}
                </Text>
              </View>
              <Menu
                theme={dark() ? "dark" : "light"}
                mode="vertical"
                selectedKeys={[selected()]}
                onSelect={(info) => selected.set(info.key)}
                items={items}
                style={{ width: 220, borderRadius: 8 }}
              />
            </View>
          );
        },
      },
    ],
    api: [
      { name: "items", description: { zh: "菜单内容数组", en: "Menu item tree data" }, type: "ItemType[]", defaultValue: "[]" },
      { name: "mode", description: { zh: "菜单类型", en: "Menu layout mode" }, type: "'vertical' | 'horizontal' | 'inline'", defaultValue: "'vertical'" },
      { name: "theme", description: { zh: "主题颜色", en: "Color theme of the menu" }, type: "'light' | 'dark'", defaultValue: "'light'" },
      { name: "selectedKeys", description: { zh: "当前选中的菜单项 key 数组", en: "Controlled selected keys" }, type: "string[]", defaultValue: "-" },
      { name: "openKeys", description: { zh: "当前展开的 SubMenu 菜单项 key 数组", en: "Controlled open submenu keys" }, type: "string[]", defaultValue: "-" },
      { name: "inlineCollapsed", description: { zh: "inline 时菜单是否收起状态", en: "Collapse inline menu to icons" }, type: "boolean", defaultValue: "false" },
      { name: "inlineIndent", description: { zh: "inline 模式的菜单缩进宽度", en: "Indent width per nesting level" }, type: "number", defaultValue: "24" },
      { name: "multiple", description: { zh: "是否允许多选", en: "Allow selecting multiple items" }, type: "boolean", defaultValue: "false" },
    ],
    events: [
      { name: "onClick", description: { zh: "点击 MenuItem 调用", en: "Fired on item click" }, type: "(info: MenuInfo) => void" },
      { name: "onSelect", description: { zh: "被选中时调用", en: "Fired on item selection" }, type: "(info: SelectInfo) => void" },
      { name: "onOpenChange", description: { zh: "SubMenu 展开/关闭的回调", en: "Fired when submenus open/close" }, type: "(openKeys: string[]) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "菜单根容器", en: "Root menu container" } },
      { name: "item", description: { zh: "菜单项节点", en: "Menu item element" } },
      { name: "itemIcon", description: { zh: "菜单项图标节点", en: "Menu item icon" } },
      { name: "itemContent", description: { zh: "菜单项文本节点", en: "Menu item content" } },
    ],
  },
  {
    name: "pagination",
    title: "Pagination",
    subtitle: "分页",
    category: "navigation",
    badge: "Paged lists",
    description: {
      zh: "采用分页的形式分隔长列表，每次只加载一个页面，支持页码跳转与每页条数切换。",
      en: "Splits long lists into pages with quick jumping, page size switching, and total counters.",
    },
    whenToUse: {
      zh: [
        "当加载/渲染所有数据将花费很多时间时。",
        "可切换页码浏览数据。",
      ],
      en: [
        "When rendering all items at once would hurt clarity or performance.",
        "When users need predictable page numbers and page-size controls.",
      ],
    },
    demos: [
      {
        id: "pagination-basic",
        title: { zh: "基础分页", en: "Basic Pagination" },
        description: {
          zh: "受控分页，展示当前页码状态反馈。",
          en: "Controlled basic pagination displaying the active page.",
        },
        code: `import { signal } from "nsh";
import { Pagination } from "nui";

const page = signal(1);

<Pagination
  current={page()}
  total={50}
  onChange={(p) => page.set(p)}
/>`,
        render: () => {
          const { token } = useToken();
          const page = signal(1);
          return (
            <View style={{ gap: 10 }}>
              <Pagination current={page()} total={50} onChange={(p) => page.set(p)} />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("当前第", "Current page:")} ${page()} ${t("页", "")}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "pagination-more",
        title: { zh: "更多页码折叠", en: "More Pages" },
        description: {
          zh: "页数较多时自动折叠为省略号，支持前后快进 5 页。",
          en: "Automatically collapses long page ranges with 5-page jump controls.",
        },
        span: 2,
        code: `import { Pagination } from "nui";

<Pagination defaultCurrent={6} total={500} />`,
        render: () => <Pagination defaultCurrent={6} total={500} />,
      },
      {
        id: "pagination-changer-jumper",
        title: { zh: "改变每页条数与快速跳转", en: "Size Changer & Quick Jumper" },
        description: {
          zh: "同时开启 showSizeChanger、showQuickJumper 与 showTotal 展示数据总量范围。",
          en: "Enable page-size selector, quick page input, and total range display together.",
        },
        span: 2,
        code: `import { signal } from "nsh";
import { Pagination } from "nui";

const page = signal(2);
const pageSize = signal(20);

<Pagination
  current={page()}
  pageSize={pageSize()}
  total={248}
  showSizeChanger
  showQuickJumper
  showTotal={(total, range) => \`\${range[0]}-\${range[1]} of \${total}\`}
  onChange={(p, ps) => {
    page.set(p);
    pageSize.set(ps);
  }}
/>`,
        render: () => {
          const page = signal(2);
          const pageSize = signal(20);
          return (
            <Pagination
              current={page()}
              pageSize={pageSize()}
              total={248}
              showSizeChanger
              showQuickJumper
              showTotal={(total, range) =>
                t(
                  `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
                  `${range[0]}-${range[1]} of ${total} items`,
                )
              }
              onChange={(p, ps) => {
                page.set(p);
                pageSize.set(ps);
              }}
            />
          );
        },
      },
      {
        id: "pagination-mini-simple",
        title: { zh: "迷你尺寸、简洁与禁用", en: "Small, Simple & Disabled" },
        description: {
          zh: "适用于侧边栏或空间受限场景的紧凑形态。",
          en: "Compact variants suited for drawers, popovers, or narrow tables.",
        },
        span: 2,
        code: `import { Pagination } from "nui";

<Pagination size="small" total={50} showTotal={(total) => \`Total \${total}\`} />
<Pagination simple defaultCurrent={2} total={50} />
<Pagination disabled defaultCurrent={1} total={50} />`,
        render: () => (
          <View style={{ gap: 14 }}>
            <Pagination size="small" total={50} showTotal={(total) => `Total ${total}`} />
            <Pagination simple defaultCurrent={2} total={50} />
            <Pagination disabled defaultCurrent={1} total={50} />
          </View>
        ),
      },
    ],
    api: [
      { name: "current", description: { zh: "当前页数", en: "Current page number" }, type: "number", defaultValue: "-" },
      { name: "total", description: { zh: "数据总数", en: "Total number of items" }, type: "number", defaultValue: "0" },
      { name: "pageSize", description: { zh: "每页条数", en: "Items per page" }, type: "number", defaultValue: "10" },
      { name: "showSizeChanger", description: { zh: "是否展示 pageSize 切换器", en: "Display page-size selector" }, type: "boolean", defaultValue: "false" },
      { name: "showQuickJumper", description: { zh: "是否可以快速跳转至某页", en: "Enable direct page jump input" }, type: "boolean | { goButton?: JSX.Element }", defaultValue: "false" },
      { name: "showTotal", description: { zh: "用于显示数据总量和当前数据顺序", en: "Render total items summary" }, type: "(total: number, range: [number, number]) => JSX.Element", defaultValue: "-" },
      { name: "simple", description: { zh: "简洁版本分页", en: "Simple compact pagination" }, type: "boolean | { readOnly?: boolean }", defaultValue: "false" },
      { name: "size", description: { zh: "尺寸大小", en: "Control size" }, type: "'small' | 'middle' | 'large' | 'default'", defaultValue: "'middle'" },
      { name: "disabled", description: { zh: "禁用分页", en: "Disabled state" }, type: "boolean", defaultValue: "false" },
    ],
    events: [
      { name: "onChange", description: { zh: "页码或 pageSize 改变的回调", en: "Fired when page or pageSize changes" }, type: "(page: number, pageSize: number, info?: PaginationOnChangeInfo) => void" },
      { name: "onShowSizeChange", description: { zh: "pageSize 变化的回调", en: "Fired when page size changes" }, type: "(current: number, size: number) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "分页根容器", en: "Root pagination container" } },
      { name: "item", description: { zh: "页码按钮节点", en: "Page item button" } },
    ],
  },
  {
    name: "steps",
    title: "Steps",
    subtitle: "步骤条",
    category: "navigation",
    badge: "Flow progress",
    description: {
      zh: "引导用户按照流程完成任务的导航条，支持可点击切换、垂直步骤、点状与错误状态。",
      en: "A navigation bar guiding users through a multi-step workflow with clickable, vertical, dot, and error modes.",
    },
    whenToUse: {
      zh: [
        "当任务复杂或者存在先后关系时，将其分解成一系列步骤，从而简化任务。",
        "注册向导、订单流程、部署进度追踪等场景。",
      ],
      en: [
        "Break complex tasks into sequential stages to reduce cognitive load.",
        "Ideal for onboarding wizards, checkout flows, and pipeline tracking.",
      ],
    },
    demos: [
      {
        id: "steps-basic-clickable",
        title: { zh: "基础可点击步骤条", en: "Basic Clickable Steps" },
        description: {
          zh: "直接点击任意步骤节点或使用底部上一步/下一步按钮切换进度。",
          en: "Click step nodes directly or use Previous/Next buttons to move across stages.",
        },
        span: 2,
        code: `import { signal } from "nsh";
import { Button, Space, Steps } from "nui";

const current = signal(1);

<Steps
  current={current()}
  onChange={(next) => current.set(next)}
  items={[
    { title: "Account", content: "Create login" },
    { title: "Verify", content: "Confirm email" },
    { title: "Deploy", content: "Launch workspace" },
  ]}
/>`,
        render: () => {
          const { token } = useToken();
          const current = signal(1);
          const steps: StepItem[] = [
            { title: t("账号信息", "Account"), content: t("填写基础资料", "Create login") },
            { title: t("验证身份", "Verify"), content: t("确认邮箱与手机", "Confirm email") },
            { title: t("完成部署", "Deploy"), content: t("初始化工作区", "Launch workspace") },
          ];
          return (
            <View style={{ gap: 16 }}>
              <Steps
                current={current()}
                onChange={(next) => current.set(next)}
                items={steps}
              />
              <View
                style={{
                  padding: 14,
                  borderRadius: token().borderRadius,
                  backgroundColor: token().colorFillQuaternary,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <Text style={{ fontSize: 13, color: token().colorText }}>
                  {`${t("当前步骤：", "Active step: ")}${steps[current()]?.title ?? ""}`}
                </Text>
                <Space size="small">
                  <Button
                    size="small"
                    disabled={current() <= 0}
                    onClick={() => current.update((v) => Math.max(0, v - 1))}
                  >
                    {t("上一步", "Previous")}
                  </Button>
                  <Button
                    size="small"
                    type="primary"
                    disabled={current() >= steps.length - 1}
                    onClick={() => current.update((v) => Math.min(steps.length - 1, v + 1))}
                  >
                    {t("下一步", "Next")}
                  </Button>
                </Space>
              </View>
            </View>
          );
        },
      },
      {
        id: "steps-vertical",
        title: { zh: "垂直方向步骤条", en: "Vertical Steps" },
        description: {
          zh: "设置 orientation='vertical' 垂直展示完整说明内容。",
          en: "Set orientation='vertical' for stacked steps with detailed descriptions.",
        },
        code: `import { Steps } from "nui";

<Steps
  orientation="vertical"
  current={1}
  items={[
    { title: "Submitted", content: "Order received by warehouse." },
    { title: "In Progress", content: "Packaging items for shipment." },
    { title: "Delivered", content: "Waiting for courier pickup." },
  ]}
/>`,
        render: () => (
          <Steps
            orientation="vertical"
            current={1}
            items={[
              { title: t("已提交", "Submitted"), content: t("仓库已确认接收订单。", "Order received by warehouse.") },
              { title: t("处理中", "In Progress"), content: t("正在分拣与打包商品。", "Packaging items for shipment.") },
              { title: t("待签收", "Delivered"), content: t("等待物流派送完成。", "Waiting for courier pickup.") },
            ]}
          />
        ),
      },
      {
        id: "steps-dot-error",
        title: { zh: "点状样式与错误状态", en: "Dot Style & Error Status" },
        description: {
          zh: "通过 type='dot' 切换为极简点状步骤条，通过 status='error' 高亮异常节点。",
          en: "Switch to minimalist dot indicators and highlight failed steps with status='error'.",
        },
        span: 2,
        code: `import { Steps } from "nui";

<Steps type="dot" current={1} items={items} />
<Steps current={1} status="error" items={items} />`,
        render: () => {
          const { token } = useToken();
          const isError = signal(true);
          const items: StepItem[] = [
            { title: t("构建", "Build"), content: "v1.0.0" },
            { title: t("测试", "Test"), content: isError() ? t("2 个用例失败", "2 tests failed") : t("运行中", "Running") },
            { title: t("发布", "Release"), content: t("待执行", "Pending") },
          ];
          return (
            <View style={{ gap: 18 }}>
              <Steps type="dot" current={1} items={items} />
              <View style={{ gap: 10 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Switch checked={isError()} onChange={(v) => isError.set(Boolean(v))} />
                  <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                    {isError() ? "status='error'" : "status='process'"}
                  </Text>
                </View>
                <Steps current={1} status={isError() ? "error" : "process"} items={items} />
              </View>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "items", description: { zh: "步骤配置项列表", en: "Array of step item configs" }, type: "StepItem[]", defaultValue: "[]" },
      { name: "current", description: { zh: "指定当前步骤索引", en: "Index of current active step" }, type: "number", defaultValue: "0" },
      { name: "status", description: { zh: "指定当前步骤的状态", en: "Status of the current step" }, type: "'wait' | 'process' | 'finish' | 'error'", defaultValue: "'process'" },
      { name: "orientation", description: { zh: "步骤条方向", en: "Direction of the step bar" }, type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'" },
      { name: "type", description: { zh: "步骤条类型", en: "Visual style type" }, type: "'default' | 'navigation' | 'inline' | 'panel' | 'dot'", defaultValue: "'default'" },
      { name: "size", description: { zh: "步骤条尺寸", en: "Size preset" }, type: "'small' | 'middle' | 'default'", defaultValue: "'default'" },
      { name: "progressDot", description: { zh: "点状步骤条（或使用 type='dot'）", en: "Render dot style steps" }, type: "boolean | ProgressDotRender", defaultValue: "false" },
      { name: "percent", description: { zh: "当前步骤进度环百分比", en: "Progress ring percentage" }, type: "number", defaultValue: "-" },
    ],
    events: [
      { name: "onChange", description: { zh: "点击切换步骤时触发", en: "Fired when user clicks a step" }, type: "(current: number) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "步骤条根容器", en: "Root steps container" } },
      { name: "item", description: { zh: "单个步骤容器", en: "Individual step wrapper" } },
      { name: "itemIcon", description: { zh: "步骤图标圆点", en: "Step icon / dot node" } },
      { name: "itemTitle", description: { zh: "步骤标题节点", en: "Step title element" } },
      { name: "itemContent", description: { zh: "步骤描述内容", en: "Step content description" } },
      { name: "itemRail", description: { zh: "连接轨道线", en: "Connector line between steps" } },
    ],
  },
];
