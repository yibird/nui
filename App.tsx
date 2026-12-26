import { cleanup, keymap, mount, View } from "nsh";
import { App, ConfigProvider } from "nui";
import { CommandSearch } from "./site/components/CommandSearch";
import { SiteHeader } from "./site/components/SiteHeader";
import { SiteSidebar } from "./site/components/SiteSidebar";
import { ThemeEditorDrawer } from "./site/components/ThemeEditorDrawer";
import { ALL_COMPONENT_DOCS, findComponentDoc } from "./site/demos/registry";
import { ComponentDocPage } from "./site/pages/ComponentDocPage";
import { DocsGuidePage } from "./site/pages/DocsGuidePage";
import { HomePage } from "./site/pages/HomePage";
import { OverviewPage } from "./site/pages/OverviewPage";
import { ThemesPage } from "./site/pages/ThemesPage";
import {
  activeThemeConfig,
  componentSize,
  currentDirection,
  currentLocale,
  route,
  searchOpen,
  sidebarOpen,
  siteToken,
  type DocsSection,
} from "./site/state";

function NuiDocsApp() {
  try {
    const unbind = keymap.bind("mod+k", () => searchOpen.update((v) => !v));
    cleanup(() => {
      if (typeof unbind === "function") unbind();
    });
  } catch {
    // Ignore in environments without keymap
  }

  const activeDoc = () => {
    const r = route();
    if (r.kind !== "component") return ALL_COMPONENT_DOCS[0];
    return findComponentDoc(r.name) ?? ALL_COMPONENT_DOCS[0];
  };

  const docsSection = (): DocsSection => {
    const r = route();
    return r.kind === "docs" ? r.section : "introduce";
  };

  return (
    <ConfigProvider
      locale={currentLocale()}
      direction={currentDirection()}
      componentSize={componentSize()}
      theme={activeThemeConfig()}
    >
      <App>
        <View
          style={{
            flex: 1,
            flexDirection: "column",
            backgroundColor: siteToken().colorBgLayout,
            overflow: "hidden",
          }}
        >
          <SiteHeader />

          <If when={route().kind === "home"}>
            <HomePage />
          </If>

          <If when={route().kind !== "home"}>
            <View
              style={{
                flex: 1,
                flexDirection: "row",
                minHeight: 0,
                backgroundColor: siteToken().colorBgContainer,
              }}
            >
              <If when={sidebarOpen() && route().kind !== "themes"}>
                <SiteSidebar docs={ALL_COMPONENT_DOCS} />
              </If>

              <View style={{ flex: 1, minWidth: 0, minHeight: 0 }}>
                <If when={route().kind === "docs"}>
                  <DocsGuidePage section={docsSection()} />
                </If>
                <If when={route().kind === "overview"}>
                  <OverviewPage docs={ALL_COMPONENT_DOCS} />
                </If>
                <If when={route().kind === "themes"}>
                  <ThemesPage />
                </If>
                <If when={route().kind === "component"}>
                  <Each of={[activeDoc()]} key={(d) => d.name}>
                    {(doc) => <ComponentDocPage doc={doc()} />}
                  </Each>
                </If>
              </View>
            </View>
          </If>

          <CommandSearch docs={ALL_COMPONENT_DOCS} />
          <ThemeEditorDrawer />
        </View>
      </App>
    </ConfigProvider>
  );
}

mount(NuiDocsApp);
