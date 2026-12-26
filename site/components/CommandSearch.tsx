import { effect, Scroll, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Empty, Icon, Input, Modal, Tag, useToken } from "nui";
import { DOCS_SECTIONS, goComponent, lang, navigateTo, searchOpen, t, type DocsSection } from "../state";
import { CATEGORIES, type ComponentDocSpec } from "../types";

export interface CommandSearchProps {
  docs: ComponentDocSpec[];
}

export function CommandSearch(props: CommandSearchProps) {
  const { token } = useToken();
  const query = signal("");

  effect(() => {
    if (!searchOpen()) query.set("");
  });

  const close = () => {
    searchOpen.set(false);
    query.set("");
  };

  const matchedGuides = () => {
    const q = query().trim().toLowerCase();
    if (!q) return DOCS_SECTIONS.slice(0, 3);
    return DOCS_SECTIONS.filter(
      (s) =>
        s.id.toLowerCase().includes(q) ||
        s.title.zh.toLowerCase().includes(q) ||
        s.title.en.toLowerCase().includes(q),
    );
  };

  const matchedDocs = () => {
    const q = query().trim().toLowerCase();
    if (!q) return props.docs.slice(0, 12);
    return props.docs.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.subtitle.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.description.zh.toLowerCase().includes(q) ||
        d.description.en.toLowerCase().includes(q),
    );
  };

  const categoryTitle = (catId: string) => {
    const found = CATEGORIES.find((c) => c.id === catId);
    return found ? t(found.title.zh, found.title.en) : catId;
  };

  return (
    <Modal
      open={searchOpen()}
      title={t("搜索文档与组件", "Search Docs & Components")}
      width={560}
      footer={null}
      onCancel={close}
    >
      <View style={{ gap: 12 }}>
        <Input
          autoFocus
          allowClear
          placeholder={t("输入组件英文名、中文名或分类...", "Type component name, Chinese label, or category...")}
          prefix={<Icon name="search" size={15} color={token().colorTextTertiary} />}
          value={query()}
          onChange={(e) => query.set(e.value)}
        />

        <Scroll style={{ maxHeight: 380 }} contentStyle={{ gap: 6, paddingVertical: 4 }}>
          <If when={matchedGuides().length > 0}>
            <View style={{ gap: 4, marginBottom: 6 }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: token().colorTextDescription }}>
                {t("研发指南", "Guides")}
              </Text>
              <Each of={matchedGuides()} key={(g) => g.id}>
                {(g) => (
                  <BaseButton
                    testID={`search-guide-${g().id}`}
                    onPress={() => {
                      navigateTo({ kind: "docs", section: g().id as DocsSection });
                      close();
                    }}
                    hoverStyle={{ backgroundColor: token().colorFillTertiary }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      borderRadius: token().borderRadius,
                      cursor: "pointer",
                    }}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <Icon name="book" size={14} color={token().colorPrimary} />
                      <Text style={{ fontSize: 14, color: token().colorText }}>
                        {t(g().title.zh, g().title.en)}
                      </Text>
                    </View>
                    <Tag color="blue">{t("文档", "Doc")}</Tag>
                  </BaseButton>
                )}
              </Each>
            </View>
          </If>

          <If when={matchedDocs().length > 0}>
            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: token().colorTextDescription }}>
                {`${t("组件", "Components")} (${matchedDocs().length})`}
              </Text>
              <Each of={matchedDocs()} key={(d) => d.name}>
                {(doc) => (
                  <BaseButton
                    testID={`search-item-${doc().name}`}
                    onPress={() => {
                      goComponent(doc().name);
                      close();
                    }}
                    hoverStyle={{ backgroundColor: token().colorPrimaryBg }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      borderRadius: token().borderRadius,
                      cursor: "pointer",
                    }}
                  >
                    <View style={{ gap: 2, flex: 1, minWidth: 0 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <Text style={{ fontSize: 14, fontWeight: "600", color: token().colorTextHeading }}>
                          {doc().title}
                        </Text>
                        <If when={lang() === "zh"}>
                          <Text style={{ fontSize: 12.5, color: token().colorTextSecondary }}>
                            {doc().subtitle}
                          </Text>
                        </If>
                      </View>
                      <Text style={{ fontSize: 12, color: token().colorTextTertiary, numberOfLines: 1, textOverflow: "ellipsis" }}>
                        {t(doc().description.zh, doc().description.en)}
                      </Text>
                    </View>
                    <Tag color="default">{categoryTitle(doc().category)}</Tag>
                  </BaseButton>
                )}
              </Each>
            </View>
          </If>

          <If when={matchedGuides().length === 0 && matchedDocs().length === 0}>
            <Empty description={t("未找到匹配的组件或文档", "No matching components or docs")} />
          </If>
        </Scroll>
      </View>
    </Modal>
  );
}
