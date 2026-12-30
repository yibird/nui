import { Text, View } from "nsh";
import {
  Breadcrumb,
  Flex,
  Icon,
  useToken,
  type BreadcrumbItemType,
  type BreadcrumbItemUnionType,
  type BreadcrumbMenuItem,
  type BreadcrumbProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const OVERLAY_MENU_ITEMS: BreadcrumbMenuItem[] = [
  { key: "1", label: "General", href: "http://www.alipay.com/" },
  { key: "2", label: "Layout", href: "http://www.taobao.com/" },
  { key: "3", label: "Navigation", href: "http://www.tmall.com/" },
];

export const BREADCRUMB_DEMOS: DemoItemSpec[] = [
  {
    id: "breadcrumb-demo-basic",
    title: { zh: "基本", en: "Basic Usage" },
    description: { zh: "最简单的用法。", en: "The simplest use." },
    code: `import { Breadcrumb } from "nui";

const items = [
  { title: "Home" },
  { title: "Application Center", onClick: () => {} },
  { title: "Application List", onClick: () => {} },
  { title: "An Application" },
];

<Breadcrumb items={items} />`,
    render: () => {
      const items: BreadcrumbItemType[] = [
        { title: "Home" },
        { title: "Application Center", onClick: () => {} },
        { title: "Application List", onClick: () => {} },
        { title: "An Application" },
      ];
      return <Breadcrumb items={items} />;
    },
  },
  {
    id: "breadcrumb-demo-withIcon",
    title: { zh: "带有图标的", en: "With an Icon" },
    description: {
      zh: "图标放在文字前面。",
      en: "The icon should be placed in front of the text.",
    },
    code: `import { Text, View } from "nsh";
import { Breadcrumb, Icon, type BreadcrumbItemType } from "nui";

const items: BreadcrumbItemType[] = [
  { onClick: () => {} },
  { onClick: () => {} },
  { onClick: () => {} },
  { title: "Application" },
];

<Breadcrumb
  items={items}
  titleRender={({ item, index }) => {
    if (index === 0) return <Icon name="home" size={14} />;
    if (index === 1) {
      return (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Icon name="user" size={14} />
          <Text>Application List</Text>
        </View>
      );
    }
    if (index === 2) {
      return (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Icon name="line-chart" size={14} />
          <Text>Dashboard</Text>
        </View>
      );
    }
    return item.title;
  }}
/>`,
    render: () => {
      const { token } = useToken();
      const items: BreadcrumbItemType[] = [
        { onClick: () => {} },
        { onClick: () => {} },
        { onClick: () => {} },
        { title: "Application" },
      ];
      return (
        <Breadcrumb
          items={items}
          titleRender={({ item, index }) => {
            if (index === 0) {
              return <Icon name="home" size={14} />;
            }
            if (index === 1) {
              return (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <Icon name="user" size={14} />
                  <Text style={{ fontSize: token().fontSize, color: token().colorTextDescription }}>Application List</Text>
                </View>
              );
            }
            if (index === 2) {
              return (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <Icon name="line-chart" size={14} />
                  <Text style={{ fontSize: token().fontSize, color: token().colorTextDescription }}>Dashboard</Text>
                </View>
              );
            }
            return item.title;
          }}
        />
      );
    },
  },
  {
    id: "breadcrumb-demo-withParams",
    title: { zh: "带有参数的", en: "With Params" },
    description: { zh: "带有路由参数的。", en: "With route params." },
    code: `import { Text } from "nsh";
import { Breadcrumb, type BreadcrumbItemType } from "nui";

const items: BreadcrumbItemType[] = [
  { title: "Users" },
  { path: ":id", title: ":id", onClick: () => {} },
];
const routeParams: Record<string, unknown> = { id: 1 };

<Breadcrumb
  items={items}
  params={routeParams}
  itemRender={(route, params) => {
    const label = String(route.title ?? "").replace(/:([a-zA-Z0-9_]+)/g, (_, key: string) =>
      params[key] !== undefined ? String(params[key]) : \`:\${key}\`,
    );
    return <Text>{label}</Text>;
  }}
/>`,
    render: () => {
      const items: BreadcrumbItemType[] = [
        { title: "Users" },
        { path: ":id", title: ":id", onClick: () => {} },
      ];
      const routeParams: Record<string, unknown> = { id: 1 };
      return (
        <Breadcrumb
          items={items}
          params={routeParams}
          itemRender={(route, params) => {
            return String(route.title ?? "").replace(
              /:([a-zA-Z0-9_]+)/g,
              (_, key: string) => (params[key] !== undefined ? String(params[key]) : `:${key}`),
            );
          }}
        />
      );
    },
  },
  {
    id: "breadcrumb-demo-separator",
    title: { zh: "分隔符", en: "Configuring the Separator" },
    description: {
      zh: "使用 `separator=\">\"` 可以自定义分隔符。",
      en: "The separator can be customized by setting the separator property: `separator=\">\"`.",
    },
    code: `import { Breadcrumb } from "nui";

const items = [
  { title: "Home" },
  { title: "Application Center", onClick: () => {} },
  { title: "Application List", onClick: () => {} },
  { title: "An Application" },
];

<Breadcrumb separator=">" items={items} />`,
    render: () => {
      const items: BreadcrumbItemType[] = [
        { title: "Home" },
        { title: "Application Center", onClick: () => {} },
        { title: "Application List", onClick: () => {} },
        { title: "An Application" },
      ];
      return <Breadcrumb separator=">" items={items} />;
    },
  },
  {
    id: "breadcrumb-demo-overlay",
    title: { zh: "带下拉菜单的面包屑", en: "Bread crumbs with drop down menu" },
    description: { zh: "面包屑支持下拉菜单。", en: "Breadcrumbs support drop down menu." },
    code: `import { Breadcrumb } from "nui";

const menuItems = [
  { key: "1", label: "General", href: "http://www.alipay.com/" },
  { key: "2", label: "Layout", href: "http://www.taobao.com/" },
  { key: "3", label: "Navigation", href: "http://www.tmall.com/" },
];

const items = [
  { title: "Antdv Next" },
  { title: "Component", onClick: () => {} },
  { title: "General", menu: { items: menuItems } },
  { title: "Button" },
];

<Breadcrumb items={items} />`,
    render: () => {
      const items: BreadcrumbItemType[] = [
        { title: "Antdv Next" },
        { title: "Component", onClick: () => {} },
        { title: "General", menu: { items: OVERLAY_MENU_ITEMS } },
        { title: "Button" },
      ];
      return <Breadcrumb items={items} />;
    },
  },
  {
    id: "breadcrumb-demo-separator-component",
    title: { zh: "独立的分隔符", en: "Configuring the Separator Independently" },
    description: { zh: "自定义单独的分隔符。", en: "Customize separator for each other." },
    code: `import { Breadcrumb, type BreadcrumbItemUnionType } from "nui";

const items: BreadcrumbItemUnionType[] = [
  { title: "Location" },
  { type: "separator", separator: ":" },
  { title: "Application Center", onClick: () => {} },
  { type: "separator" },
  { title: "Application List", onClick: () => {} },
  { type: "separator" },
  { title: "An Application" },
];

<Breadcrumb items={items} />`,
    render: () => {
      const items: BreadcrumbItemUnionType[] = [
        { title: "Location" },
        { type: "separator", separator: ":" },
        { title: "Application Center", onClick: () => {} },
        { type: "separator" },
        { title: "Application List", onClick: () => {} },
        { type: "separator" },
        { title: "An Application" },
      ];
      return <Breadcrumb items={items} />;
    },
  },
  {
    id: "breadcrumb-demo-sfc",
    title: { zh: "SFC 模式", en: "SFC Mode" },
    description: {
      zh: "支持 SFC 模式，使用 `a-breadcrumb-item` 与 `a-breadcrumb-separator` 组合并支持下拉菜单。",
      en: "Support SFC mode using `a-breadcrumb-item` and `a-breadcrumb-separator` with dropdown menu.",
    },
    code: `import { Breadcrumb } from "nui";

const menuItems = [
  { key: "1", label: "General", href: "http://www.alipay.com/" },
  { key: "2", label: "Layout", href: "http://www.taobao.com/" },
  { key: "3", label: "Navigation", href: "http://www.tmall.com/" },
];

<Breadcrumb>
  <Breadcrumb.Item>Antdv Next</Breadcrumb.Item>
  <Breadcrumb.Separator>{">"}</Breadcrumb.Separator>
  <Breadcrumb.Item onClick={() => {}}>Component</Breadcrumb.Item>
  <Breadcrumb.Separator />
  <Breadcrumb.Item menu={{ items: menuItems }}>General</Breadcrumb.Item>
  <Breadcrumb.Separator />
  <Breadcrumb.Item isLast>Button</Breadcrumb.Item>
</Breadcrumb>`,
    render: () => (
      <Breadcrumb>
        <Breadcrumb.Item>Antdv Next</Breadcrumb.Item>
        <Breadcrumb.Separator>{">"}</Breadcrumb.Separator>
        <Breadcrumb.Item onClick={() => {}}>Component</Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item menu={{ items: OVERLAY_MENU_ITEMS }}>General</Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item isLast>Button</Breadcrumb.Item>
      </Breadcrumb>
    ),
  },
  {
    id: "breadcrumb-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Breadcrumb 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Breadcrumb by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Breadcrumb, Flex, type BreadcrumbProps } from "nui";

const classesObject = {
  root: "demo-breadcrumb-root",
  item: "demo-breadcrumb-item",
  separator: "demo-breadcrumb-separator",
};

const stylesObject: BreadcrumbProps["styles"] = {
  root: { borderWidth: 1, borderColor: "#f0f0f0", padding: 8, borderRadius: 4 },
  item: { backgroundColor: "rgba(24, 144, 255, 0.08)", borderRadius: 4, paddingHorizontal: 6 },
  separator: { opacity: 0.65 },
};

const stylesFn: BreadcrumbProps["styles"] = (info) => {
  const items = info.props.items || [];
  if (items.length > 2) {
    return {
      root: { borderWidth: 1, borderColor: "#F5EFFF", padding: 8, borderRadius: 4 },
      item: { backgroundColor: "rgba(143, 135, 241, 0.14)", borderRadius: 4, paddingHorizontal: 6 },
    };
  }
  return {};
};

const items = [
  { title: "Antdv Next" },
  { title: "Component" },
  { title: "Breadcrumb" },
];

<Flex vertical gap="medium">
  <Breadcrumb classes={classesObject} items={items.slice(0, 2)} styles={stylesObject} />
  <Breadcrumb classes={classesObject} items={items} styles={stylesFn} />
</Flex>`,
    render: () => {
      const classesObject = {
        root: "demo-breadcrumb-root",
        item: "demo-breadcrumb-item",
        separator: "demo-breadcrumb-separator",
      };
      const stylesObject: BreadcrumbProps["styles"] = {
        root: { borderWidth: 1, borderColor: "#f0f0f0", padding: 8, borderRadius: 4 },
        item: { backgroundColor: "rgba(24, 144, 255, 0.08)", borderRadius: 4, paddingHorizontal: 6 },
        separator: { opacity: 0.65 },
      };
      const stylesFn: BreadcrumbProps["styles"] = (info) => {
        const list = info.props.items ?? [];
        if (list.length > 2) {
          return {
            root: { borderWidth: 1, borderColor: "#F5EFFF", padding: 8, borderRadius: 4 },
            item: { backgroundColor: "rgba(143, 135, 241, 0.14)", borderRadius: 4, paddingHorizontal: 6 },
          };
        }
        return {};
      };
      const items: BreadcrumbItemType[] = [
        { title: "Antdv Next" },
        { title: "Component" },
        { title: "Breadcrumb" },
      ];

      return (
        <Flex vertical gap="medium">
          <Breadcrumb classes={classesObject} items={items.slice(0, 2)} styles={stylesObject} />
          <Breadcrumb classes={classesObject} items={items} styles={stylesFn} />
        </Flex>
      );
    },
  },
];
