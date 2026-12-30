import { Scroll, signal, Text, View } from "nsh";
import {
  Breadcrumb,
  Button,
  Flex,
  Icon,
  Layout,
  Menu,
  useToken,
  type BreadcrumbItemType,
  type MenuProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const YEAR = new Date().getFullYear();

export const LAYOUT_DEMOS: DemoItemSpec[] = [
  {
    id: "layout-demo-basic",
    title: { zh: "基本结构", en: "Basic Structure" },
    description: { zh: "典型的页面布局。", en: "Classic page layouts." },
    span: 2,
    code: `import { Flex, Layout } from "nui";

<Flex gap="medium" wrap>
  <Layout style={{ width: "48%", borderRadius: 8, overflow: "hidden" }}>
    <Layout.Header style={headerStyle}>Header</Layout.Header>
    <Layout.Content style={contentStyle}>Content</Layout.Content>
    <Layout.Footer style={footerStyle}>Footer</Layout.Footer>
  </Layout>
  {/* Header + Sider + Content + Footer */}
  {/* Header + Content + Sider + Footer */}
  {/* Sider + (Header + Content + Footer) */}
</Flex>`,
    render: () => {
      const layoutBox = {
        borderRadius: 8,
        overflow: "hidden" as const,
        width: "48%" as const,
        minWidth: 240,
      };
      const headerStyle = {
        height: 64,
        paddingHorizontal: 48,
        backgroundColor: "#4096ff",
        alignItems: "center" as const,
        justifyContent: "center" as const,
      };
      const contentStyle = {
        minHeight: 120,
        backgroundColor: "#0958d9",
        alignItems: "center" as const,
        justifyContent: "center" as const,
      };
      const siderStyle = {
        minHeight: 120,
        backgroundColor: "#1677ff",
        alignItems: "center" as const,
        justifyContent: "center" as const,
      };
      const footerStyle = {
        backgroundColor: "#4096ff",
        alignItems: "center" as const,
        justifyContent: "center" as const,
      };
      const label = (txt: string) => (
        <Text style={{ color: "#ffffff", fontSize: 14 }}>{txt}</Text>
      );

      return (
        <Flex gap="medium" wrap>
          <Layout style={layoutBox}>
            <Layout.Header style={headerStyle}>{label("Header")}</Layout.Header>
            <Layout.Content style={contentStyle}>{label("Content")}</Layout.Content>
            <Layout.Footer style={footerStyle}>{label("Footer")}</Layout.Footer>
          </Layout>

          <Layout style={layoutBox}>
            <Layout.Header style={headerStyle}>{label("Header")}</Layout.Header>
            <Layout>
              <Layout.Sider width="25%" style={siderStyle}>
                {label("Sider")}
              </Layout.Sider>
              <Layout.Content style={contentStyle}>{label("Content")}</Layout.Content>
            </Layout>
            <Layout.Footer style={footerStyle}>{label("Footer")}</Layout.Footer>
          </Layout>

          <Layout style={layoutBox}>
            <Layout.Header style={headerStyle}>{label("Header")}</Layout.Header>
            <Layout>
              <Layout.Content style={contentStyle}>{label("Content")}</Layout.Content>
              <Layout.Sider width="25%" style={siderStyle}>
                {label("Sider")}
              </Layout.Sider>
            </Layout>
            <Layout.Footer style={footerStyle}>{label("Footer")}</Layout.Footer>
          </Layout>

          <Layout style={layoutBox}>
            <Layout.Sider width="25%" style={siderStyle}>
              {label("Sider")}
            </Layout.Sider>
            <Layout>
              <Layout.Header style={headerStyle}>{label("Header")}</Layout.Header>
              <Layout.Content style={contentStyle}>{label("Content")}</Layout.Content>
              <Layout.Footer style={footerStyle}>{label("Footer")}</Layout.Footer>
            </Layout>
          </Layout>
        </Flex>
      );
    },
  },
  {
    id: "layout-demo-top",
    title: { zh: "上中下布局", en: "Header-Content-Footer" },
    description: {
      zh: "最基本的『上-中-下』布局。 一般主导航放置于页面的顶端，从左自右依次为：logo、一级导航项、辅助菜单（用户、设置、通知等）。通常将内容放在固定尺寸（例如：1200px）内，整个页面排版稳定，不受用户终端显示器影响；上下级的结构符合用户上下浏览的习惯，也是较为经典的网站导航模式。页面上下切分的方式提高了主工作区域的信息展示效率，但在纵向空间上会有一些牺牲。此外，由于导航栏水平空间的限制，不适合那些一级导航项很多的信息结构。",
      en: "The most basic \\\"header-content-footer\\\" layout. Generally, the mainnav is placed at the top of the page, and includes the logo, the first level navigation, and the secondary menu (users, settings, notifications) from left to right in it. We always put contents in a fixed size navigation (eg: `1200px`), the layout of the whole page is stable, it's not affected by the viewing area. Top-bottom structure is conformed with the top-bottom viewing habit, it's a classical navigation pattern of websites. This pattern demonstrates efficiency in the main workarea, while using some vertical space. And because the horizontal space of the navigation is limited, this pattern is not suitable for cases when the first level navigation contains many elements or links.",
    },
    span: 2,
    code: `import { Text, View } from "nsh";
import { Breadcrumb, Layout, Menu, useToken } from "nui";

const { token } = useToken();
const items = Array.from({ length: 15 }).map((_, i) => ({ key: String(i + 1), label: \`nav \${i + 1}\` }));

<Layout>
  <Layout.Header style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 24 }}>
    <View style={{ width: 120, height: 32, marginRight: 24, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 6 }} />
    <Menu theme="dark" mode="horizontal" defaultSelectedKeys={["2"]} items={items} style={{ flex: 1, minWidth: 0 }} />
  </Layout.Header>
  <Layout.Content style={{ paddingHorizontal: 48 }}>
    <Breadcrumb style={{ marginVertical: 16 }} items={[{ title: "Home" }, { title: "List" }, { title: "App" }]} />
    <View style={{ minHeight: 220, padding: 24, backgroundColor: token().colorBgContainer, borderRadius: token().borderRadiusLG }}>
      <Text>Content</Text>
    </View>
  </Layout.Content>
  <Layout.Footer style={{ alignItems: "center" }}>
    <Text>Antdv Next ©{new Date().getFullYear()} Created by Ant UED</Text>
  </Layout.Footer>
</Layout>`,
    render: () => {
      const { token } = useToken();
      const items: MenuProps["items"] = Array.from({ length: 15 }).map((_, index) => ({
        key: String(index + 1),
        label: `nav ${index + 1}`,
      }));
      const breadcrumbItems: BreadcrumbItemType[] = [
        { title: "Home" },
        { title: "List" },
        { title: "App" },
      ];
      return (
        <Layout style={{ borderRadius: 8, overflow: "hidden" }}>
          <Layout.Header style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 24 }}>
            <View
              style={{
                width: 120,
                height: 32,
                marginRight: 24,
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                borderRadius: 6,
                flexShrink: 0,
              }}
            />
            <Menu
              theme="dark"
              mode="horizontal"
              defaultSelectedKeys={["2"]}
              items={items}
              style={{ flex: 1, minWidth: 0 }}
            />
          </Layout.Header>
          <Layout.Content style={{ paddingHorizontal: 32 }}>
            <View style={{ marginVertical: 16 }}>
              <Breadcrumb items={breadcrumbItems} />
            </View>
            <View
              style={{
                minHeight: 160,
                padding: 24,
                backgroundColor: token().colorBgContainer,
                borderRadius: token().borderRadiusLG,
              }}
            >
              <Text style={{ color: token().colorText, fontSize: token().fontSize }}>Content</Text>
            </View>
          </Layout.Content>
          <Layout.Footer style={{ alignItems: "center", paddingVertical: 16 }}>
            <Text style={{ color: token().colorTextSecondary, fontSize: 13 }}>
              Antdv Next ©{YEAR} Created by Ant UED
            </Text>
          </Layout.Footer>
        </Layout>
      );
    },
  },
  {
    id: "layout-demo-top-side",
    title: { zh: "顶部-侧边布局", en: "Header-Sider" },
    description: {
      zh: "拥有顶部导航及侧边栏的页面，多用于展示类网站。",
      en: "Both the top navigation and the sidebar, commonly used in documentation site.",
    },
    span: 2,
    code: `import { Text, View } from "nsh";
import { Breadcrumb, Icon, Layout, Menu, useToken } from "nui";

<Layout>
  <Layout.Header>...</Layout.Header>
  <View style={{ paddingHorizontal: 32 }}>
    <Breadcrumb style={{ marginVertical: 16 }} items={breadcrumbItems} />
    <Layout style={{ paddingVertical: 16, backgroundColor: token().colorBgContainer, borderRadius: token().borderRadiusLG }}>
      <Layout.Sider width={200} style={{ backgroundColor: token().colorBgContainer }}>
        <Menu mode="inline" defaultSelectedKeys={["1"]} defaultOpenKeys={["sub1"]} items={items2} />
      </Layout.Sider>
      <Layout.Content style={{ paddingHorizontal: 24, minHeight: 200 }}>
        <Text>Content</Text>
      </Layout.Content>
    </Layout>
  </View>
  <Layout.Footer>Antdv Next ©{year} Created by Ant UED</Layout.Footer>
</Layout>`,
    render: () => {
      const { token } = useToken();
      const items1: MenuProps["items"] = ["1", "2", "3"].map((key) => ({
        key,
        label: `nav ${key}`,
      }));
      const iconNames = ["user", "laptop", "notification"] as const;
      const items2: MenuProps["items"] = iconNames.map((iconName, index) => {
        const key = String(index + 1);
        return {
          key: `sub${key}`,
          icon: <Icon name={iconName} size={14} />,
          label: `subnav ${key}`,
          children: Array.from({ length: 4 }).map((_, childIndex) => {
            const childKey = index * 4 + childIndex + 1;
            return {
              key: String(childKey),
              label: `option${childKey}`,
            };
          }),
        };
      });
      const breadcrumbItems: BreadcrumbItemType[] = [
        { title: "Home" },
        { title: "List" },
        { title: "App" },
      ];
      return (
        <Layout style={{ borderRadius: 8, overflow: "hidden" }}>
          <Layout.Header style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 24 }}>
            <View
              style={{
                width: 120,
                height: 32,
                marginRight: 24,
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                borderRadius: 6,
                flexShrink: 0,
              }}
            />
            <Menu
              theme="dark"
              mode="horizontal"
              defaultSelectedKeys={["2"]}
              items={items1}
              style={{ flex: 1, minWidth: 0 }}
            />
          </Layout.Header>
          <View style={{ paddingHorizontal: 32 }}>
            <View style={{ marginVertical: 16 }}>
              <Breadcrumb items={breadcrumbItems} />
            </View>
            <Layout
              style={{
                paddingVertical: 16,
                backgroundColor: token().colorBgContainer,
                borderRadius: token().borderRadiusLG,
              }}
            >
              <Layout.Sider
                width={200}
                theme="light"
                style={{ backgroundColor: token().colorBgContainer }}
              >
                <Menu
                  mode="inline"
                  defaultSelectedKeys={["1"]}
                  defaultOpenKeys={["sub1"]}
                  items={items2}
                  style={{ height: "100%" }}
                />
              </Layout.Sider>
              <Layout.Content style={{ paddingHorizontal: 24, minHeight: 200 }}>
                <Text style={{ color: token().colorText, fontSize: token().fontSize }}>Content</Text>
              </Layout.Content>
            </Layout>
          </View>
          <Layout.Footer style={{ alignItems: "center", paddingVertical: 16 }}>
            <Text style={{ color: token().colorTextSecondary, fontSize: 13 }}>
              Antdv Next ©{YEAR} Created by Ant UED
            </Text>
          </Layout.Footer>
        </Layout>
      );
    },
  },
  {
    id: "layout-demo-top-side-2",
    title: { zh: "顶部-侧边布局-通栏", en: "Header Sider 2" },
    description: {
      zh: "同样拥有顶部导航及侧边栏，区别是两边未留边距，多用于应用型的网站。",
      en: "Both the top navigation and the sidebar, commonly used in application site.",
    },
    span: 2,
    code: `import { Text, View } from "nsh";
import { Breadcrumb, Icon, Layout, Menu, useToken } from "nui";

<Layout>
  <Layout.Header>...</Layout.Header>
  <Layout>
    <Layout.Sider width={200} theme="light">
      <Menu mode="inline" defaultSelectedKeys={["1"]} defaultOpenKeys={["sub1"]} items={items2} />
    </Layout.Sider>
    <Layout style={{ paddingHorizontal: 24, paddingBottom: 24 }}>
      <Breadcrumb style={{ marginVertical: 16 }} items={breadcrumbItems} />
      <Layout.Content style={{ padding: 24, minHeight: 200, backgroundColor: token().colorBgContainer, borderRadius: token().borderRadiusLG }}>
        <Text>Content</Text>
      </Layout.Content>
    </Layout>
  </Layout>
</Layout>`,
    render: () => {
      const { token } = useToken();
      const items1: MenuProps["items"] = ["1", "2", "3"].map((key) => ({
        key,
        label: `nav ${key}`,
      }));
      const iconNames = ["user", "laptop", "notification"] as const;
      const items2: MenuProps["items"] = iconNames.map((iconName, index) => {
        const key = String(index + 1);
        return {
          key: `sub${key}`,
          icon: <Icon name={iconName} size={14} />,
          label: `subnav ${key}`,
          children: Array.from({ length: 4 }).map((_, childIndex) => {
            const childKey = index * 4 + childIndex + 1;
            return {
              key: String(childKey),
              label: `option${childKey}`,
            };
          }),
        };
      });
      const breadcrumbItems: BreadcrumbItemType[] = [
        { title: "Home" },
        { title: "List" },
        { title: "App" },
      ];
      return (
        <Layout style={{ borderRadius: 8, overflow: "hidden" }}>
          <Layout.Header style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 24 }}>
            <View
              style={{
                width: 120,
                height: 32,
                marginRight: 24,
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                borderRadius: 6,
                flexShrink: 0,
              }}
            />
            <Menu
              theme="dark"
              mode="horizontal"
              defaultSelectedKeys={["2"]}
              items={items1}
              style={{ flex: 1, minWidth: 0 }}
            />
          </Layout.Header>
          <Layout>
            <Layout.Sider
              width={200}
              theme="light"
              style={{ backgroundColor: token().colorBgContainer }}
            >
              <Menu
                mode="inline"
                defaultSelectedKeys={["1"]}
                defaultOpenKeys={["sub1"]}
                items={items2}
                style={{ height: "100%", borderRightWidth: 0 }}
              />
            </Layout.Sider>
            <Layout style={{ paddingHorizontal: 24, paddingBottom: 24 }}>
              <View style={{ marginVertical: 16 }}>
                <Breadcrumb items={breadcrumbItems} />
              </View>
              <Layout.Content
                style={{
                  padding: 24,
                  minHeight: 200,
                  backgroundColor: token().colorBgContainer,
                  borderRadius: token().borderRadiusLG,
                }}
              >
                <Text style={{ color: token().colorText, fontSize: token().fontSize }}>Content</Text>
              </Layout.Content>
            </Layout>
          </Layout>
        </Layout>
      );
    },
  },
  {
    id: "layout-demo-side",
    title: { zh: "侧边布局", en: "Sider" },
    description: {
      zh: "侧边两列式布局。页面横向空间有限时，侧边导航可收起。 侧边导航在页面布局上采用的是左右的结构，一般主导航放置于页面的左侧固定位置，辅助菜单放置于工作区顶部。内容根据浏览器终端进行自适应，能提高横向空间的使用率，但是整个页面排版不稳定。侧边导航的模式层级扩展性强，一、二、三级导航项目可以更为顺畅且具关联性的被展示，同时侧边导航可以固定，使得用户在操作和浏览中可以快速的定位和切换当前位置，有很高的操作效率。但这类导航横向页面内容的空间会被牺牲一部分。",
      en: "Two-columns layout. The sider menu can be collapsed when horizontal space is limited. Generally, the mainnav is placed on the left side of the page, and the secondary menu is placed on the top of the working area. Contents will adapt the layout to the viewing area to improve the horizontal space usage, while the layout of the whole page is not stable. The level of the aside navigation is scalable. The first, second, and third level navigations could be present more fluently and relevantly, and aside navigation can be fixed, allowing the user to quickly switch and spot the current position, improving the user experience. However, this navigation occupies some horizontal space of the contents.",
    },
    span: 2,
    code: `import { signal, Text, View } from "nsh";
import { Breadcrumb, Icon, Layout, Menu, useToken } from "nui";

const collapsed = signal(false);

<Layout style={{ minHeight: 320 }}>
  <Layout.Sider
    collapsible
    collapsed={collapsed()}
    onCollapse={(v) => collapsed.set(v)}
    trigger={<Icon name={collapsed() ? "right" : "left"} size={12} color="#fff" />}
  >
    <View style={{ height: 32, margin: 16, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 6 }} />
    <Menu theme="dark" mode="inline" defaultSelectedKeys={["1"]} items={items} />
  </Layout.Sider>
  <Layout>
    <Layout.Header style={{ padding: 0, backgroundColor: token().colorBgContainer }} />
    <Layout.Content style={{ marginHorizontal: 16 }}>
      <Breadcrumb style={{ marginVertical: 16 }} items={[{ title: "User" }, { title: "Bill" }]} />
      <View style={{ padding: 24, minHeight: 160, backgroundColor: token().colorBgContainer, borderRadius: token().borderRadiusLG }}>
        <Text>Bill is a cat.</Text>
      </View>
    </Layout.Content>
    <Layout.Footer style={{ alignItems: "center" }}>
      <Text>Antdv Next ©{year} Created by Ant UED</Text>
    </Layout.Footer>
  </Layout>
</Layout>`,
    render: () => {
      const { token } = useToken();
      const collapsed = signal(false);
      const items: MenuProps["items"] = [
        { key: "1", icon: <Icon name="pie-chart" size={14} />, label: "Option 1" },
        { key: "2", icon: <Icon name="laptop" size={14} />, label: "Option 2" },
        {
          key: "sub1",
          icon: <Icon name="user" size={14} />,
          label: "User",
          children: [
            { key: "3", label: "Tom" },
            { key: "4", label: "Bill" },
            { key: "5", label: "Alex" },
          ],
        },
        {
          key: "sub2",
          icon: <Icon name="team" size={14} />,
          label: "Team",
          children: [
            { key: "6", label: "Team 1" },
            { key: "8", label: "Team 2" },
          ],
        },
        { key: "9", icon: <Icon name="file" size={14} />, label: "Files" },
      ];
      const breadcrumbItems: BreadcrumbItemType[] = [
        { title: "User" },
        { title: "Bill" },
      ];

      return (
        <Layout style={{ minHeight: 320, borderRadius: 8, overflow: "hidden" }}>
          <Layout.Sider
            collapsible
            collapsed={collapsed()}
            onCollapse={(v) => collapsed.set(v)}
            trigger={<Icon name={collapsed() ? "right" : "left"} size={12} color="#ffffff" />}
          >
            <View
              style={{
                height: 32,
                margin: 16,
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                borderRadius: 6,
              }}
            />
            <Menu
              theme="dark"
              mode="inline"
              defaultSelectedKeys={["1"]}
              inlineCollapsed={collapsed()}
              items={items}
            />
          </Layout.Sider>
          <Layout>
            <Layout.Header style={{ paddingHorizontal: 0, height: 48, backgroundColor: token().colorBgContainer }} />
            <Layout.Content style={{ marginHorizontal: 16 }}>
              <View style={{ marginVertical: 16 }}>
                <Breadcrumb items={breadcrumbItems} />
              </View>
              <View
                style={{
                  padding: 24,
                  minHeight: 160,
                  backgroundColor: token().colorBgContainer,
                  borderRadius: token().borderRadiusLG,
                }}
              >
                <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
                  Bill is a cat.
                </Text>
              </View>
            </Layout.Content>
            <Layout.Footer style={{ alignItems: "center", paddingVertical: 16 }}>
              <Text style={{ color: token().colorTextSecondary, fontSize: 13 }}>
                Antdv Next ©{YEAR} Created by Ant UED
              </Text>
            </Layout.Footer>
          </Layout>
        </Layout>
      );
    },
  },
  {
    id: "layout-demo-custom-trigger",
    title: { zh: "自定义触发器", en: "Custom trigger" },
    description: {
      zh: "要使用自定义触发器，可以隐藏默认触发器。",
      en: "If you want to use a customized trigger, you can hide the default one.",
    },
    span: 2,
    code: `import { signal, Text, View } from "nsh";
import { Button, Icon, Layout, Menu, useToken } from "nui";

const collapsed = signal(false);

<Layout style={{ minHeight: 260 }}>
  <Layout.Sider collapsible collapsed={collapsed()} trigger={null}>
    <View style={{ height: 32, margin: 16, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 6 }} />
    <Menu theme="dark" mode="inline" defaultSelectedKeys={["1"]} inlineCollapsed={collapsed()} items={items} />
  </Layout.Sider>
  <Layout>
    <Layout.Header style={{ paddingHorizontal: 0, backgroundColor: token().colorBgContainer }}>
      <Button
        type="text"
        style={{ width: 64, height: 64 }}
        icon={<Icon name={collapsed() ? "menu-unfold" : "menu-fold"} size={16} />}
        onClick={() => collapsed.update((v) => !v)}
      />
    </Layout.Header>
    <Layout.Content style={{ marginVertical: 24, marginHorizontal: 16, padding: 24, minHeight: 160, backgroundColor: token().colorBgContainer, borderRadius: token().borderRadiusLG }}>
      <Text>Content</Text>
    </Layout.Content>
  </Layout>
</Layout>`,
    render: () => {
      const { token } = useToken();
      const collapsed = signal(false);
      const items: MenuProps["items"] = [
        { key: "1", icon: <Icon name="user" size={14} />, label: "nav 1" },
        { key: "2", icon: <Icon name="video" size={14} />, label: "nav 2" },
        { key: "3", icon: <Icon name="upload" size={14} />, label: "nav 3" },
      ];
      return (
        <Layout style={{ minHeight: 260, borderRadius: 8, overflow: "hidden" }}>
          <Layout.Sider collapsible collapsed={collapsed()} trigger={null}>
            <View
              style={{
                height: 32,
                margin: 16,
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                borderRadius: 6,
              }}
            />
            <Menu
              theme="dark"
              mode="inline"
              defaultSelectedKeys={["1"]}
              inlineCollapsed={collapsed()}
              items={items}
            />
          </Layout.Sider>
          <Layout>
            <Layout.Header style={{ paddingHorizontal: 0, backgroundColor: token().colorBgContainer }}>
              <Button
                type="text"
                style={{ width: 64, height: 64 }}
                icon={<Icon name={collapsed() ? "menu-unfold" : "menu-fold"} size={16} />}
                onClick={() => collapsed.update((v) => !v)}
              />
            </Layout.Header>
            <Layout.Content
              style={{
                marginVertical: 24,
                marginHorizontal: 16,
                padding: 24,
                minHeight: 160,
                backgroundColor: token().colorBgContainer,
                borderRadius: token().borderRadiusLG,
              }}
            >
              <Text style={{ color: token().colorText, fontSize: token().fontSize }}>Content</Text>
            </Layout.Content>
          </Layout>
        </Layout>
      );
    },
  },
  {
    id: "layout-demo-collapsible-overlay",
    title: { zh: "折叠覆盖布局", en: "Collapsible overlay" },
    description: {
      zh: "通过贴附在 Sider 边缘的自定义触发器控制收起展开。展开后的 Sider 可以通过业务样式脱离文档流并覆盖内容，避免挤压内容区域。",
      en: "Use a custom trigger attached to the Sider edge to collapse or expand it. The expanded Sider can leave the document flow and overlay the content with business styles to avoid squeezing the content area.",
    },
    span: 2,
    code: `import { signal, Text, View } from "nsh";
import { Icon, Layout, Menu, useToken } from "nui";

const collapsed = signal(false);

<Layout style={{ position: "relative", minHeight: 280 }}>
  <Layout.Sider
    collapsible
    collapsed={collapsed()}
    onCollapse={(v) => collapsed.set(v)}
    collapsedWidth={0}
    trigger={<Icon name={collapsed() ? "menu-unfold" : "menu-fold"} size={16} color="#fff" />}
    style={{ position: "absolute", top: 0, bottom: 0, left: 0, zIndex: 10 }}
  >
    <View style={{ height: 32, margin: 16, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 6 }} />
    <Menu theme="dark" mode="inline" defaultSelectedKeys={["1"]} items={items} />
  </Layout.Sider>
  <Layout>
    <Layout.Header style={{ paddingHorizontal: 0, backgroundColor: token().colorBgContainer }} />
    <Layout.Content style={{ marginTop: 24, marginHorizontal: 16 }}>
      <View style={{ padding: 24, minHeight: 160, backgroundColor: token().colorBgContainer, borderRadius: token().borderRadiusLG }}>
        <Text>Content keeps its full width when the sider overlays it.</Text>
      </View>
    </Layout.Content>
    <Layout.Footer style={{ alignItems: "center" }}>
      <Text>Antdv Next ©{year} Created by Ant UED</Text>
    </Layout.Footer>
  </Layout>
</Layout>`,
    render: () => {
      const { token } = useToken();
      const collapsed = signal(true);
      const items: MenuProps["items"] = [
        { key: "1", icon: <Icon name="pie-chart" size={14} />, label: "nav 1" },
        { key: "2", icon: <Icon name="laptop" size={14} />, label: "nav 2" },
        { key: "3", icon: <Icon name="team" size={14} />, label: "nav 3" },
        { key: "4", icon: <Icon name="file" size={14} />, label: "nav 4" },
      ];
      return (
        <Layout style={{ position: "relative", minHeight: 280, borderRadius: 8, overflow: "hidden" }}>
          <Layout.Sider
            collapsible
            collapsed={collapsed()}
            onCollapse={(v) => collapsed.set(v)}
            collapsedWidth={0}
            trigger={<Icon name={collapsed() ? "menu-unfold" : "menu-fold"} size={16} color="#ffffff" />}
            style={{ position: "absolute", top: 0, bottom: 0, left: 0, zIndex: 10 }}
          >
            <View
              style={{
                height: 32,
                margin: 16,
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                borderRadius: 6,
              }}
            />
            <Menu theme="dark" mode="inline" defaultSelectedKeys={["1"]} items={items} />
          </Layout.Sider>
          <Layout>
            <Layout.Header style={{ paddingHorizontal: 0, height: 48, backgroundColor: token().colorBgContainer }} />
            <Layout.Content style={{ marginTop: 24, marginHorizontal: 16 }}>
              <View
                style={{
                  padding: 24,
                  minHeight: 160,
                  backgroundColor: token().colorBgContainer,
                  borderRadius: token().borderRadiusLG,
                }}
              >
                <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
                  Content keeps its full width when the sider overlays it.
                </Text>
              </View>
            </Layout.Content>
            <Layout.Footer style={{ alignItems: "center", paddingVertical: 16 }}>
              <Text style={{ color: token().colorTextSecondary, fontSize: 13 }}>
                Antdv Next ©{YEAR} Created by Ant UED
              </Text>
            </Layout.Footer>
          </Layout>
        </Layout>
      );
    },
  },
  {
    id: "layout-demo-responsive",
    title: { zh: "响应式布局", en: "Responsive" },
    description: {
      zh: "a-layout-sider 支持响应式布局。 > 说明：配置 `breakpoint` 属性即生效，视窗宽度小于 `breakpoint` 时 Sider 缩小为 `collapsedWidth` 宽度，若将 `collapsedWidth` 设置为 0，会出现特殊 trigger。",
      en: "a-layout-sider supports responsive layout. > Note: You can get a responsive layout by setting `breakpoint`. The Sider will collapse to the width of `collapsedWidth` when window width is below the `breakpoint`. A special trigger will appear if `collapsedWidth` is set to 0.",
    },
    span: 2,
    code: `import { Text, View } from "nsh";
import { Icon, Layout, Menu, useToken } from "nui";

<Layout style={{ minHeight: 280 }}>
  <Layout.Sider
    breakpoint="lg"
    collapsedWidth={0}
    trigger={<Icon name="bars" size={16} color="#fff" />}
    onBreakpoint={(broken) => console.log(broken)}
    onCollapse={(collapsed, type) => console.log(collapsed, type)}
  >
    <View style={{ height: 32, margin: 16, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 6 }} />
    <Menu theme="dark" mode="inline" defaultSelectedKeys={["4"]} items={items} />
  </Layout.Sider>
  <Layout>
    <Layout.Header style={{ paddingHorizontal: 0, backgroundColor: token().colorBgContainer }} />
    <Layout.Content style={{ marginTop: 24, marginHorizontal: 16 }}>
      <View style={{ padding: 24, minHeight: 160, backgroundColor: token().colorBgContainer, borderRadius: token().borderRadiusLG }}>
        <Text>content</Text>
      </View>
    </Layout.Content>
    <Layout.Footer style={{ alignItems: "center" }}>
      <Text>Antdv Next ©{year} Created by Ant UED</Text>
    </Layout.Footer>
  </Layout>
</Layout>`,
    render: () => {
      const { token } = useToken();
      const items: MenuProps["items"] = ["user", "video", "upload", "user"].map(
        (iconName, index) => ({
          key: String(index + 1),
          icon: <Icon name={iconName as "user" | "video" | "upload"} size={14} />,
          label: `nav ${index + 1}`,
        }),
      );
      return (
        <Layout style={{ minHeight: 280, borderRadius: 8, overflow: "hidden" }}>
          <Layout.Sider
            breakpoint="lg"
            collapsedWidth={0}
            trigger={<Icon name="bars" size={16} color="#ffffff" />}
            onBreakpoint={(broken) => console.log(broken)}
            onCollapse={(collapsed, type) => console.log(collapsed, type)}
          >
            <View
              style={{
                height: 32,
                margin: 16,
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                borderRadius: 6,
              }}
            />
            <Menu theme="dark" mode="inline" defaultSelectedKeys={["4"]} items={items} />
          </Layout.Sider>
          <Layout>
            <Layout.Header style={{ paddingHorizontal: 0, height: 48, backgroundColor: token().colorBgContainer }} />
            <Layout.Content style={{ marginTop: 24, marginHorizontal: 16 }}>
              <View
                style={{
                  padding: 24,
                  minHeight: 160,
                  backgroundColor: token().colorBgContainer,
                  borderRadius: token().borderRadiusLG,
                }}
              >
                <Text style={{ color: token().colorText, fontSize: token().fontSize }}>content</Text>
              </View>
            </Layout.Content>
            <Layout.Footer style={{ alignItems: "center", paddingVertical: 16 }}>
              <Text style={{ color: token().colorTextSecondary, fontSize: 13 }}>
                Antdv Next ©{YEAR} Created by Ant UED
              </Text>
            </Layout.Footer>
          </Layout>
        </Layout>
      );
    },
  },
  {
    id: "layout-demo-fixed",
    title: { zh: "固定头部", en: "Fixed Header" },
    description: {
      zh: "一般用于固定顶部导航，方便页面切换。",
      en: "Sticky Header is generally used to fix the top navigation to facilitate page switching.",
    },
    span: 2,
    code: `import { Scroll, Text, View } from "nsh";
import { Breadcrumb, Layout, Menu, useToken } from "nui";

<Layout style={{ height: 300, borderRadius: 8, overflow: "hidden" }}>
  <Layout.Header style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 24, zIndex: 1 }}>
    <View style={{ width: 120, height: 32, marginRight: 24, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 6 }} />
    <Menu theme="dark" mode="horizontal" defaultSelectedKeys={["2"]} items={items} style={{ flex: 1, minWidth: 0 }} />
  </Layout.Header>
  <Scroll style={{ flex: 1 }}>
    <Layout.Content style={{ paddingHorizontal: 32 }}>
      <Breadcrumb style={{ marginVertical: 16 }} items={[{ title: "Home" }, { title: "List" }, { title: "App" }]} />
      <View style={{ padding: 24, minHeight: 380, backgroundColor: token().colorBgContainer, borderRadius: token().borderRadiusLG }}>
        <Text>Content (scrolls under fixed header)</Text>
      </View>
    </Layout.Content>
    <Layout.Footer style={{ alignItems: "center" }}>
      <Text>Antdv Next ©{year} Created by Ant UED</Text>
    </Layout.Footer>
  </Scroll>
</Layout>`,
    render: () => {
      const { token } = useToken();
      const items: MenuProps["items"] = Array.from({ length: 3 }).map((_, index) => ({
        key: String(index + 1),
        label: `nav ${index + 1}`,
      }));
      const breadcrumbItems: BreadcrumbItemType[] = [
        { title: "Home" },
        { title: "List" },
        { title: "App" },
      ];
      return (
        <Layout style={{ height: 300, borderRadius: 8, overflow: "hidden" }}>
          <Layout.Header
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 24,
              zIndex: 1,
            }}
          >
            <View
              style={{
                width: 120,
                height: 32,
                marginRight: 24,
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                borderRadius: 6,
                flexShrink: 0,
              }}
            />
            <Menu
              theme="dark"
              mode="horizontal"
              defaultSelectedKeys={["2"]}
              items={items}
              style={{ flex: 1, minWidth: 0 }}
            />
          </Layout.Header>
          <Scroll style={{ flex: 1 }}>
            <Layout.Content style={{ paddingHorizontal: 32 }}>
              <View style={{ marginVertical: 16 }}>
                <Breadcrumb items={breadcrumbItems} />
              </View>
              <View
                style={{
                  padding: 24,
                  minHeight: 380,
                  backgroundColor: token().colorBgContainer,
                  borderRadius: token().borderRadiusLG,
                }}
              >
                <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
                  Content (scroll down — header stays fixed)
                </Text>
              </View>
            </Layout.Content>
            <Layout.Footer style={{ alignItems: "center", paddingVertical: 16 }}>
              <Text style={{ color: token().colorTextSecondary, fontSize: 13 }}>
                Antdv Next ©{YEAR} Created by Ant UED
              </Text>
            </Layout.Footer>
          </Scroll>
        </Layout>
      );
    },
  },
  {
    id: "layout-demo-fixed-sider",
    title: { zh: "固定侧边栏", en: "Fixed Sider" },
    description: {
      zh: "当内容较长时，使用固定侧边栏可以提供更好的体验。",
      en: "When dealing with long content, a sticky sider can provide a better user experience.",
    },
    span: 2,
    code: `import { Scroll, Text, View } from "nsh";
import { Icon, Layout, Menu, useToken } from "nui";

<Layout hasSider style={{ height: 300, borderRadius: 8, overflow: "hidden" }}>
  <Layout.Sider style={{ height: "100%" }}>
    <Scroll style={{ flex: 1 }}>
      <View style={{ height: 32, margin: 16, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 6 }} />
      <Menu theme="dark" mode="inline" defaultSelectedKeys={["4"]} items={items} />
    </Scroll>
  </Layout.Sider>
  <Layout style={{ height: "100%" }}>
    <Scroll style={{ flex: 1 }}>
      <Layout.Header style={{ paddingHorizontal: 0, height: 48, backgroundColor: token().colorBgContainer }} />
      <Layout.Content style={{ marginTop: 24, marginHorizontal: 16 }}>
        <View style={{ padding: 24, alignItems: "center", backgroundColor: token().colorBgContainer, borderRadius: token().borderRadiusLG }}>
          <Text>long content</Text>
          {/* ... */}
        </View>
      </Layout.Content>
      <Layout.Footer style={{ alignItems: "center" }}>
        <Text>Antdv Next ©{year} Created by Ant UED</Text>
      </Layout.Footer>
    </Scroll>
  </Layout>
</Layout>`,
    render: () => {
      const { token } = useToken();
      const icons = [
        "user",
        "video",
        "upload",
        "bar-chart",
        "cloud-upload",
        "appstore",
        "team",
        "shopping-cart",
      ] as const;
      const items: MenuProps["items"] = icons.map((iconName, index) => ({
        key: String(index + 1),
        icon: <Icon name={iconName} size={14} />,
        label: `nav ${index + 1}`,
      }));

      return (
        <Layout hasSider style={{ height: 300, borderRadius: 8, overflow: "hidden" }}>
          <Layout.Sider style={{ height: "100%" }}>
            <Scroll style={{ flex: 1 }}>
              <View
                style={{
                  height: 32,
                  margin: 16,
                  backgroundColor: "rgba(255, 255, 255, 0.2)",
                  borderRadius: 6,
                }}
              />
              <Menu theme="dark" mode="inline" defaultSelectedKeys={["4"]} items={items} />
            </Scroll>
          </Layout.Sider>
          <Layout style={{ height: "100%" }}>
            <Scroll style={{ flex: 1 }}>
              <Layout.Header style={{ paddingHorizontal: 0, height: 48, backgroundColor: token().colorBgContainer }} />
              <Layout.Content style={{ marginTop: 24, marginHorizontal: 16 }}>
                <View
                  style={{
                    padding: 24,
                    alignItems: "center",
                    backgroundColor: token().colorBgContainer,
                    borderRadius: token().borderRadiusLG,
                  }}
                >
                  <Text style={{ color: token().colorText, fontSize: token().fontSize, marginBottom: 8 }}>
                    long content
                  </Text>
                  {Array.from({ length: 40 }).map((_, index) => (
                    <Text style={{ color: token().colorTextSecondary, fontSize: 13, lineHeight: 20 }}>
                      {index % 10 === 0 && index !== 0 ? "more" : "..."}
                    </Text>
                  ))}
                </View>
              </Layout.Content>
              <Layout.Footer style={{ alignItems: "center", paddingVertical: 16 }}>
                <Text style={{ color: token().colorTextSecondary, fontSize: 13 }}>
                  Antdv Next ©{YEAR} Created by Ant UED
                </Text>
              </Layout.Footer>
            </Scroll>
          </Layout>
        </Layout>
      );
    },
  },
];
