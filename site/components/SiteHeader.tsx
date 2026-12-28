import { Image, Text, View, windowSize } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Button, Icon, Tag, Tooltip, useToken } from "nui";
import {
  isCompact,
  isDark,
  isRtl,
  lang,
  navigateTo,
  route,
  searchOpen,
  sidebarOpen,
  t,
  themeDrawerOpen,
  toggleDark,
} from "../state";

export function SiteHeader() {
  const { token } = useToken();
  const isCompactHeader = () => windowSize().width < 980;
  const navPadH = () => (isCompactHeader() ? 10 : 14);

  const logoSvg = () =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="8" fill="${token().colorPrimary}"/><path d="M9 22V10l8 12V10" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="22.5" cy="11.5" r="2.5" fill="#fff"/><path d="M22.5 16v6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>`;

  const navItem = (label: string, active: boolean, onPress: () => void) => (
    <BaseButton
      accessibilityLabel={label}
      onPress={onPress}
      hoverStyle={{ backgroundColor: token().colorFillTertiary }}
      style={{
        height: 60,
        paddingHorizontal: navPadH(),
        alignItems: "center",
        justifyContent: "center",
        borderBottomWidth: 2,
        borderColor: active ? token().colorPrimary : "transparent",
        cursor: "pointer",
        flexShrink: 0,
      }}
    >
      <Text
        style={{
          fontSize: 14,
          fontWeight: active ? "600" : "400",
          color: active ? token().colorPrimary : token().colorText,
        }}
      >
        {label}
      </Text>
    </BaseButton>
  );

  return (
    <View
      style={{
        height: 60,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        backgroundColor: token().colorBgContainer,
        borderBottomWidth: token().lineWidth,
        borderColor: token().colorBorderSecondary,
        zIndex: 100,
        gap: 12,
        flexShrink: 0,
      }}
    >
      {/* Left: Brand + Search */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flexShrink: 1, minWidth: 0, overflow: "hidden" }}>
        <If when={route().kind !== "home" && route().kind !== "themes"}>
          <Tooltip title={sidebarOpen() ? t("收起菜单", "Collapse menu") : t("展开菜单", "Expand menu")}>
            <Button
              type="text"
              size="small"
              accessibilityLabel={sidebarOpen() ? t("收起菜单", "Collapse menu") : t("展开菜单", "Expand menu")}
              icon={<Icon name={sidebarOpen() ? "menu-fold" : "menu-unfold"} size={16} color={token().colorTextSecondary} />}
              onPress={() => sidebarOpen.update((v) => !v)}
            />
          </Tooltip>
        </If>

        <BaseButton
          accessibilityLabel="nui home"
          onPress={() => navigateTo({ kind: "home" })}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <Image
            src={`data:image/svg+xml;utf8,${encodeURIComponent(logoSvg())}`}
            style={{ width: 28, height: 28, borderRadius: 7 }}
          />
          <Text
            style={{
              fontSize: 18,
              fontWeight: "700",
              color: token().colorTextHeading,
              letterSpacing: -0.3,
            }}
          >
            nui
          </Text>
          <If when={!isCompactHeader()}>
            <Tag color="blue" variant="filled">
              v0.0.1
            </Tag>
          </If>
        </BaseButton>

        <View style={{ width: 1, height: 20, backgroundColor: token().colorBorderSecondary, flexShrink: 0 }} />

        <If
          when={!isCompactHeader()}
          else={
            <Tooltip title={t("搜索文档", "Search docs")}>
              <BaseButton
                accessibilityLabel={t("搜索文档", "Search docs")}
                onPress={() => searchOpen.set(true)}
                hoverStyle={{ borderColor: token().colorPrimary, backgroundColor: token().colorFillTertiary }}
                style={{
                  width: 32,
                  height: 32,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: token().borderRadius,
                  borderWidth: token().lineWidth,
                  borderColor: token().colorBorder,
                  backgroundColor: token().colorFillQuaternary,
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <Icon name="search" size={14} color={token().colorTextTertiary} />
              </BaseButton>
            </Tooltip>
          }
        >
          <BaseButton
            accessibilityLabel={t("搜索文档", "Search docs")}
            onPress={() => searchOpen.set(true)}
            hoverStyle={{ borderColor: token().colorPrimary }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              height: 34,
              width: 200,
              flexShrink: 1,
              minWidth: 0,
              paddingHorizontal: 12,
              borderRadius: token().borderRadius,
              borderWidth: token().lineWidth,
              borderColor: token().colorBorder,
              backgroundColor: token().colorFillQuaternary,
              cursor: "pointer",
              overflow: "hidden",
            }}
          >
            <Icon name="search" size={14} color={token().colorTextTertiary} />
            <Text style={{ flex: 1, minWidth: 0, numberOfLines: 1, textOverflow: "ellipsis", fontSize: 13, color: token().colorTextPlaceholder }}>
              {t("搜索组件...", "Search components...")}
            </Text>
            <View
              style={{
                paddingHorizontal: 5,
                paddingVertical: 1,
                borderRadius: 4,
                borderWidth: token().lineWidth,
                borderColor: token().colorBorderSecondary,
                backgroundColor: token().colorBgContainer,
                flexShrink: 0,
              }}
            >
              <Text style={{ fontSize: 10, color: token().colorTextTertiary }}>Ctrl K</Text>
            </View>
          </BaseButton>
        </If>
      </View>

      {/* Right: Nav + Utility toggles */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 0 }}>
        <View style={{ flexDirection: "row", alignItems: "center", marginEnd: 8 }}>
          {navItem(t("首页", "Home"), route().kind === "home", () => navigateTo({ kind: "home" }))}
          {navItem(t("文档", "Docs"), route().kind === "docs", () =>
            navigateTo({ kind: "docs", section: "introduce" }),
          )}
          {navItem(
            t("组件", "Components"),
            route().kind === "overview" || route().kind === "component",
            () => navigateTo({ kind: "overview" }),
          )}
          {navItem(t("主题", "Theme"), route().kind === "themes", () => navigateTo({ kind: "themes" }))}
        </View>

        <View style={{ width: 1, height: 18, backgroundColor: token().colorBorderSecondary }} />

        <Tooltip title={t("切换语言", "Switch language")}>
          <Button
            size="small"
            accessibilityLabel={t("切换语言", "Switch language")}
            onPress={() => lang.update((l) => (l === "zh" ? "en" : "zh"))}
          >
            {lang() === "zh" ? "EN" : "中"}
          </Button>
        </Tooltip>

        <Tooltip title={isCompact() ? t("切换默认密度", "Default density") : t("切换紧凑密度", "Compact density")}>
          <Button
            size="small"
            autoInsertSpace={false}
            type={isCompact() ? "primary" : "default"}
            accessibilityLabel={t("紧凑模式", "Compact mode")}
            onPress={() => isCompact.update((v) => !v)}
          >
            {t("紧凑", "Compact")}
          </Button>
        </Tooltip>

        <Tooltip title={isRtl() ? "LTR" : "RTL"}>
          <Button
            size="small"
            type={isRtl() ? "primary" : "default"}
            accessibilityLabel="RTL"
            onPress={() => isRtl.update((v) => !v)}
          >
            RTL
          </Button>
        </Tooltip>

        <Tooltip title={isDark() ? t("切换亮色模式", "Light mode") : t("切换暗黑模式", "Dark mode")}>
          <Button
            size="small"
            shape="circle"
            accessibilityLabel={isDark() ? t("亮色模式", "Light mode") : t("暗黑模式", "Dark mode")}
            icon={
              <If when={isDark()} else={<Icon name="moon" size={15} />}>
                <Icon name="sun" size={15} />
              </If>
            }
            onPress={() => toggleDark()}
          />
        </Tooltip>

        <Tooltip title={t("主题编辑器", "Theme Editor")}>
          <Button
            size="small"
            autoInsertSpace={false}
            type="primary"
            accessibilityLabel={t("主题编辑器", "Theme Editor")}
            icon={<Icon name="bg-colors" size={14} color="#ffffff" />}
            onPress={() => themeDrawerOpen.set(true)}
          >
            {t("定制", "Theme")}
          </Button>
        </Tooltip>
      </View>
    </View>
  );
}
