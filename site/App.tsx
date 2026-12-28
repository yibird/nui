import { cleanup, keymap, mount, UrlScheme, View } from "nsh";
import { Head } from "nsh/web";
import { App, ConfigProvider } from "nui";
import { CommandSearch } from "./components/CommandSearch";
import { SiteHeader } from "./components/SiteHeader";
import { SiteSidebar } from "./components/SiteSidebar";
import { ThemeEditorDrawer } from "./components/ThemeEditorDrawer";
import { ALL_COMPONENT_DOCS, findComponentDoc } from "./demos/registry";
import { ComponentDocPage } from "./pages/ComponentDocPage";
import { DocsGuidePage } from "./pages/DocsGuidePage";
import { HomePage } from "./pages/HomePage";
import { OverviewPage } from "./pages/OverviewPage";
import { ThemesPage } from "./pages/ThemesPage";
import {
  activeThemeConfig,
  componentSize,
  currentDirection,
  currentLocale,
  lang,
  parseRouteFromUrl,
  route,
  searchOpen,
  sidebarOpen,
  siteToken,
  t,
  type DocsSection,
} from "./state";

function NuiDocsApp() {
  try {
    const unbind = keymap.bind("mod+k", () => searchOpen.update((v) => !v));
    cleanup(() => {
      if (typeof unbind === "function") unbind();
    });
  } catch {
    // Ignore in environments without keymap
  }

  try {
    const unsub = UrlScheme.on("change", (ev) => {
      const parsed = parseRouteFromUrl(ev.url ?? UrlScheme.url());
      if (parsed) route.set(parsed);
    });
    cleanup(() => {
      if (typeof unsub === "function") unsub();
    });
  } catch {
    // Ignore in environments without UrlScheme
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

  const pageTitle = () => {
    const r = route();
    if (r.kind === "component") {
      const doc = activeDoc();
      return `${doc.name} — nui Docs`;
    }
    if (r.kind === "overview") return t("组件总览 — nui 文档", "Components — nui Docs");
    if (r.kind === "themes") return t("主题工坊 — nui 文档", "Themes — nui Docs");
    if (r.kind === "docs") return t("文档 — nui 文档", "Docs — nui Docs");
    return t("nui — Native Shell 企业级组件库", "nui — Ant Design for NSH");
  };

  return (
    <ConfigProvider
      locale={currentLocale()}
      direction={currentDirection()}
      componentSize={componentSize()}
      theme={activeThemeConfig()}
    >
      <Head
        title={pageTitle()}
        lang={lang() === "zh" ? "zh-CN" : "en"}
        description={t(
          "面向 Native Shell (NSH) 的企业级 Ant Design (antdv-next v1.9.0) 风格 UI 组件库交互式文档站。",
          "Interactive documentation site for nui, an Ant Design (antdv-next v1.9.0) parity UI component library for Native Shell (NSH).",
        )}
      />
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
