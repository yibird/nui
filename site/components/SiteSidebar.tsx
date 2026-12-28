import { effect, Scroll, Text, View, type ScrollRef } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Badge, useToken } from "nui";
import { DOCS_SECTIONS, goComponent, isRtl, navigateTo, route, t, type DocsSection } from "../state";
import { CATEGORIES, type ComponentDocSpec } from "../types";

export interface SiteSidebarProps {
  docs: ComponentDocSpec[];
}

export function SiteSidebar(props: SiteSidebarProps) {
  const { token } = useToken();
  let scrollRef: ScrollRef | null = null;
  let listOffsetY = 0;
  const catOffsets = new Map<string, number>();
  const itemOffsets = new Map<string, { cat: string; y: number }>();

  const isDocsRoute = () => route().kind === "docs";
  const activeComponent = () => {
    const r = route();
    return r.kind === "component" ? r.name : "";
  };
  const activeDocsSection = () => {
    const r = route();
    return r.kind === "docs" ? r.section : "";
  };

  effect(() => {
    const name = activeComponent();
    if (!name) return;
    const item = itemOffsets.get(name);
    if (!item) return;
    const catY = catOffsets.get(item.cat) ?? 0;
    const absY = listOffsetY + catY + item.y;
    if (absY > 280) {
      scrollRef?.scrollTo({ y: Math.max(0, absY - 180), animated: true });
    }
  });

  return (
    <View
      style={{
        width: 252,
        backgroundColor: token().colorBgContainer,
        borderRightWidth: isRtl() ? 0 : token().lineWidth,
        borderLeftWidth: isRtl() ? token().lineWidth : 0,
        borderColor: token().colorBorderSecondary,
        flexShrink: 0,
      }}
    >
      <Scroll ref={(node) => { scrollRef = node; }} style={{ flex: 1 }} contentStyle={{ paddingVertical: 14, paddingHorizontal: 10, gap: 4 }}>
        <If
          when={isDocsRoute()}
          else={
            <View onLayout={(e) => { listOffsetY = e.bounds.origin.y; }} style={{ gap: 14 }}>
              {/* Overview link */}
              <BaseButton
                accessibilityLabel={t("组件总览", "Components Overview")}
                onPress={() => navigateTo({ kind: "overview" })}
                hoverStyle={{ backgroundColor: token().colorFillTertiary }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingHorizontal: 14,
                  height: 38,
                  borderRadius: token().borderRadius,
                  backgroundColor:
                    route().kind === "overview" ? token().colorPrimaryBg : "transparent",
                  cursor: "pointer",
                }}
              >
                <Text
                  style={{
                    fontSize: 13.5,
                    fontWeight: route().kind === "overview" ? "600" : "500",
                    color:
                      route().kind === "overview" ? token().colorPrimary : token().colorText,
                  }}
                >
                  {t("组件总览", "Components Overview")}
                </Text>
                <Badge count={props.docs.length} overflowCount={999} color={token().colorPrimary} />
              </BaseButton>

              {/* 7 Component categories */}
              <Each of={CATEGORIES} key={(c) => c.id}>
                {(cat) => {
                  const items = () =>
                    props.docs.filter((d) => d.category === cat().id);
                  return (
                    <View
                      onLayout={(e) => { catOffsets.set(cat().id, e.bounds.origin.y); }}
                      style={{ gap: 2 }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                          paddingHorizontal: 14,
                          paddingTop: 10,
                          paddingBottom: 6,
                          borderBottomWidth: token().lineWidth,
                          borderColor: token().colorBorderSecondary,
                          marginBottom: 4,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: "600",
                            color: token().colorTextDescription,
                          }}
                        >
                          {`${t(cat().title.zh, cat().title.en)}`}
                        </Text>
                        <Text style={{ fontSize: 11, color: token().colorTextQuaternary }}>
                          {String(items().length)}
                        </Text>
                      </View>

                      <Each of={items()} key={(d) => d.name}>
                        {(doc) => {
                          const selected = () => activeComponent() === doc().name;
                          return (
                            <BaseButton
                              accessibilityLabel={`${doc().title} ${doc().subtitle}`}
                              onLayout={(e) => {
                                itemOffsets.set(doc().name, { cat: cat().id, y: e.bounds.origin.y });
                              }}
                              onPress={() => goComponent(doc().name)}
                              hoverStyle={{
                                backgroundColor: selected()
                                  ? token().colorPrimaryBg
                                  : token().colorFillTertiary,
                              }}
                              style={{
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 6,
                                paddingHorizontal: 14,
                                height: 36,
                                borderRadius: token().borderRadius,
                                backgroundColor: selected()
                                  ? token().colorPrimaryBg
                                  : "transparent",
                                cursor: "pointer",
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 13.5,
                                  fontWeight: selected() ? "600" : "400",
                                  color: selected()
                                    ? token().colorPrimary
                                    : token().colorText,
                                }}
                              >
                                {doc().title}
                              </Text>
                              <If when={t("zh", "en") === "zh"}>
                                <Text
                                  style={{
                                    fontSize: 12,
                                    color: selected()
                                      ? token().colorPrimary
                                      : token().colorTextTertiary,
                                  }}
                                >
                                  {doc().subtitle}
                                </Text>
                              </If>
                            </BaseButton>
                          );
                        }}
                      </Each>
                    </View>
                  );
                }}
              </Each>
            </View>
          }
        >
          <View style={{ gap: 4 }}>
            <View style={{ paddingHorizontal: 14, paddingTop: 6, paddingBottom: 8 }}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "600",
                  color: token().colorTextDescription,
                }}
              >
                {t("研发指南", "Guide")}
              </Text>
            </View>
            <Each of={DOCS_SECTIONS} key={(s) => s.id}>
              {(sec) => {
                const selected = () => activeDocsSection() === sec().id;
                return (
                  <BaseButton
                    accessibilityLabel={t(sec().title.zh, sec().title.en)}
                    onPress={() => navigateTo({ kind: "docs", section: sec().id as DocsSection })}
                    hoverStyle={{
                      backgroundColor: selected()
                        ? token().colorPrimaryBg
                        : token().colorFillTertiary,
                    }}
                    style={{
                      paddingHorizontal: 14,
                      height: 38,
                      borderRadius: token().borderRadius,
                      justifyContent: "center",
                      backgroundColor: selected() ? token().colorPrimaryBg : "transparent",
                      cursor: "pointer",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13.5,
                        fontWeight: selected() ? "600" : "400",
                        color: selected() ? token().colorPrimary : token().colorText,
                      }}
                    >
                      {t(sec().title.zh, sec().title.en)}
                    </Text>
                  </BaseButton>
                );
              }}
            </Each>
          </View>
        </If>
      </Scroll>
    </View>
  );
}
