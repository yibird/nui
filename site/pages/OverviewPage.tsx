import { Scroll, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Badge, Card, Col, Empty, Icon, Input, Row, Tag, useToken } from "nui";
import { goComponent, isRtl, lang, t } from "../state";
import { CATEGORIES, type ComponentDocSpec } from "../types";

export interface OverviewPageProps {
  docs: ComponentDocSpec[];
}

export function OverviewPage(props: OverviewPageProps) {
  const { token } = useToken();
  const filter = signal("");

  const filteredDocs = () => {
    const q = filter().trim().toLowerCase();
    if (!q) return props.docs;
    return props.docs.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.subtitle.toLowerCase().includes(q) ||
        d.description.zh.toLowerCase().includes(q) ||
        d.description.en.toLowerCase().includes(q),
    );
  };

  return (
    <Scroll style={{ flex: 1 }} contentStyle={{ paddingHorizontal: 40, paddingVertical: 32, gap: 28 }}>
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Text
            role="header"
            accessibilityLevel={1}
            style={{ fontSize: 30, fontWeight: "700", color: token().colorTextHeading }}
          >
            {t("组件总览", "Components Overview")}
          </Text>
          <Badge count={props.docs.length} overflowCount={999} color={token().colorPrimary} />
        </View>
        <Text style={{ fontSize: 14, color: token().colorTextSecondary }}>
          {t(
            "nui 为 NSH 应用提供丰富完整的企业级组件，100% 复刻 antdv-next v1.9.0 全部组件与语义接口。",
            "nui provides a complete enterprise-class component suite with 100% antdv-next v1.9.0 parity.",
          )}
        </Text>
        <View style={{ maxWidth: 420, marginTop: 4 }}>
          <Input
            allowClear
            size="large"
            placeholder={t("搜索组件（英文名 / 中文名 / 描述）...", "Filter components...")}
            prefix={<Icon name="search" size={16} color={token().colorTextTertiary} />}
            value={filter()}
            onChange={(e) => filter.set(e.value)}
          />
        </View>
      </View>

      <If when={filteredDocs().length === 0}>
        <Empty description={t("没有找到匹配的组件", "No matching components")} />
      </If>

      <Each of={CATEGORIES} key={(c) => c.id}>
        {(cat) => {
          const catDocs = () => filteredDocs().filter((d) => d.category === cat().id);
          return (
            <If when={catDocs().length > 0}>
              <View style={{ gap: 14 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <Text
                    role="header"
                    accessibilityLevel={2}
                    style={{ fontSize: 20, fontWeight: "600", color: token().colorTextHeading }}
                  >
                    {t(cat().title.zh, cat().title.en)}
                  </Text>
                  <Tag color="default">{String(catDocs().length)}</Tag>
                </View>

                <Row gutter={[16, 16]} align="stretch">
                  <Each of={catDocs()} key={(d) => d.name}>
                    {(doc) => (
                      <Col xs={24} sm={12} md={8} lg={6}>
                        <BaseButton
                          accessibilityLabel={`${doc().title} ${doc().subtitle}`}
                          onPress={() => goComponent(doc().name)}
                          style={{ width: "100%", height: "100%", cursor: "pointer" }}
                        >
                          <Card
                            hoverable
                            size="small"
                            title={
                              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                                <Text style={{ fontSize: 14, fontWeight: "600", color: token().colorTextHeading }}>
                                  {doc().title}
                                </Text>
                                <If when={lang() === "zh"}>
                                  <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                                    {doc().subtitle}
                                  </Text>
                                </If>
                              </View>
                            }
                            style={{ width: "100%", height: "100%", minHeight: 112 }}
                          >
                            <View style={{ gap: 8 }}>
                              <Text
                                style={{
                                  fontSize: 12.5,
                                  lineHeight: 19,
                                  color: token().colorTextSecondary,
                                  numberOfLines: 2,
                                }}
                              >
                                {t(doc().description.zh, doc().description.en)}
                              </Text>
                              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                                <Tag color="blue" variant="filled">
                                  {`${doc().demos.length} ${t("示例", "demos")}`}
                                </Tag>
                                <Icon name={isRtl() ? "left" : "right"} size={12} color={token().colorTextTertiary} />
                              </View>
                            </View>
                          </Card>
                        </BaseButton>
                      </Col>
                    )}
                  </Each>
                </Row>
              </View>
            </If>
          );
        }}
      </Each>
    </Scroll>
  );
}
