import { mount, Scroll, signal, Text, View } from "nsh";
import {
  Affix,
  Anchor,
  App,
  Breadcrumb,
  Button,
  ConfigProvider,
  Dropdown,
  enUS,
  Flex,
  Menu,
  Pagination,
  Steps,
} from "nui";

function NavigationFixture() {
  const anchorActive = signal("#sec-one");
  const affixChanged = signal("init");
  const breadcrumbClicked = signal("none");
  const dropdownOpen = signal(false);
  const dropdownSelected = signal("none");
  const menuSelected = signal("dashboard");
  const menuOpenKeys = signal<string[]>([]);
  const pageCurrent = signal(1);
  const pageSize = signal(10);
  const stepCurrent = signal(0);

  return (
    <ConfigProvider locale={enUS}>
      <App>
        <Scroll testID="nav-scroll" style={{ flex: 1, backgroundColor: "#ffffff" }}>
          <View style={{ padding: 16, gap: 20, paddingBottom: 120 }}>
            {/* 1. Affix */}
            <View testID="section-affix" style={{ gap: 6 }}>
              <Affix
                offsetTop={0}
                onChange={(affixed) => affixChanged.set(affixed ? "affixed" : "normal")}
              >
                <View
                  testID="affix-bar"
                  style={{ padding: 8, backgroundColor: "#e6f4ff", borderRadius: 6 }}
                >
                  <Text>{`Affix Header (${affixChanged()})`}</Text>
                </View>
              </Affix>
            </View>

            {/* 2. Anchor */}
            <View testID="section-anchor" style={{ gap: 6 }}>
              <Text style={{ fontWeight: 600 }}>Anchor Section</Text>
              <View testID="anchor-wrap">
                <Anchor
                  affix={false}
                  onChange={(link) => anchorActive.set(link)}
                  items={[
                    { key: "sec-one", href: "#sec-one", title: "Section One" },
                    { key: "sec-two", href: "#sec-two", title: "Section Two" },
                    { key: "sec-three", href: "#sec-three", title: "Section Three" },
                  ]}
                />
              </View>
              <Text testID="anchor-active">{`anchor:${anchorActive()}`}</Text>
            </View>

            {/* 3. Breadcrumb */}
            <View testID="section-breadcrumb" style={{ gap: 6 }}>
              <Text style={{ fontWeight: 600 }}>Breadcrumb Section</Text>
              <View testID="breadcrumb-wrap">
                <Breadcrumb
                  onClickItem={(item) => {
                    breadcrumbClicked.set(String(item.key ?? item.title ?? "unknown"));
                  }}
                  items={[
                    { key: "home", title: "Crumb Home", href: "#/" },
                    {
                      key: "catalog",
                      title: "Crumb Catalog",
                      menu: {
                        items: [
                          { key: "books", label: "Sub Books" },
                          { key: "music", label: "Sub Music" },
                        ],
                        onClick: (info) => breadcrumbClicked.set(`menu:${info.key}`),
                      },
                    },
                    { key: "detail", title: "Crumb Detail" },
                  ]}
                />
              </View>
              <Text testID="breadcrumb-clicked">{`crumb:${breadcrumbClicked()}`}</Text>
            </View>

            {/* 4. Dropdown */}
            <View testID="section-dropdown" style={{ gap: 6 }}>
              <Text style={{ fontWeight: 600 }}>Dropdown Section</Text>
              <Flex gap={12} align="center">
                <Dropdown
                  trigger={["click"]}
                  open={dropdownOpen()}
                  onOpenChange={(o) => dropdownOpen.set(o)}
                  onMenuClick={(info) => dropdownSelected.set(info.key)}
                  menu={{
                    items: [
                      { key: "rename", label: "Rename Record" },
                      { key: "archive", label: "Archive Record" },
                      { key: "remove", label: "Delete Record", danger: true },
                    ],
                  }}
                >
                  <View
                    testID="dropdown-trigger"
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderWidth: 1,
                      borderColor: "#d9d9d9",
                      borderRadius: 6,
                      backgroundColor: "#ffffff",
                    }}
                  >
                    <Text>Open Dropdown Menu</Text>
                  </View>
                </Dropdown>
                <Text testID="dropdown-state">{`dropdown:${dropdownOpen() ? "open" : "closed"}:${dropdownSelected()}`}</Text>
              </Flex>
            </View>

            {/* 5. Menu (inline expand & select) */}
            <View testID="section-menu" style={{ gap: 6, width: 260 }}>
              <Text style={{ fontWeight: 600 }}>Menu Section</Text>
              <View testID="menu-wrap" style={{ borderWidth: 1, borderColor: "#f0f0f0", borderRadius: 6 }}>
                <Menu
                  mode="inline"
                  openKeys={menuOpenKeys()}
                  onOpenChange={(keys) => menuOpenKeys.set(keys)}
                  selectedKeys={[menuSelected()]}
                  onSelect={(info) => menuSelected.set(info.key)}
                  items={[
                    { key: "dashboard", label: "Menu Dashboard" },
                    {
                      key: "sub-settings",
                      label: "Menu Settings Group",
                      children: [
                        { key: "profile", label: "Menu Profile Page" },
                        { key: "security", label: "Menu Security Page" },
                      ],
                    },
                    { key: "billing", label: "Menu Billing" },
                  ]}
                />
              </View>
              <Text testID="menu-state">{`menu:${menuSelected()}:open=${menuOpenKeys().join(",")}`}</Text>
            </View>

            {/* 6. Pagination */}
            <View testID="section-pagination" style={{ gap: 6 }}>
              <Text style={{ fontWeight: 600 }}>Pagination Section</Text>
              <View testID="pagination-wrap">
                <Pagination
                  total={60}
                  current={pageCurrent()}
                  pageSize={pageSize()}
                  showSizeChanger
                  pageSizeOptions={[10, 20, 30]}
                  onChange={(p, ps) => {
                    pageCurrent.set(p);
                    pageSize.set(ps);
                  }}
                />
              </View>
              <Text testID="pagination-state">{`page:${pageCurrent()}:size:${pageSize()}`}</Text>
            </View>

            {/* 7. Steps */}
            <View testID="section-steps" style={{ gap: 6 }}>
              <Text style={{ fontWeight: 600 }}>Steps Section</Text>
              <View testID="steps-wrap">
                <Steps
                  current={stepCurrent()}
                  onChange={(next) => stepCurrent.set(next)}
                  items={[
                    { title: "Step Plan", content: "Define scope" },
                    { title: "Step Build", content: "Implement components" },
                    { title: "Step Ship", content: "Release package" },
                  ]}
                />
              </View>
              <Text testID="steps-state">{`step:${stepCurrent()}`}</Text>
            </View>
          </View>
        </Scroll>
      </App>
    </ConfigProvider>
  );
}

mount(NavigationFixture);
