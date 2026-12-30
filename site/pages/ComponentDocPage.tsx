import { Clipboard, Scroll, signal, Text, View } from "nsh";
import type { ScrollRef } from "nsh";
import {
  Anchor,
  BackTop,
  Button,
  Col,
  Divider,
  Icon,
  Row,
  Tag,
  useToken,
} from "nui";
import { ApiPropsTable, SemanticTable, TokensTable } from "../components/ApiTable";
import { DemoBox } from "../components/DemoBox";
import { isRtl, lang, t } from "../state";
import { CATEGORIES, type ComponentDocSpec } from "../types";

export interface ComponentDocPageProps {
  doc: ComponentDocSpec;
}

export function ComponentDocPage(props: ComponentDocPageProps) {
  const { token } = useToken();
  let scrollRef: ScrollRef | null = null;
  const scrollTop = signal(0);
  const sectionOffsets: Record<string, number> = {};
  const demoHeights: Record<string, number> = {};
  let demosContainerY: number | undefined;
  let demosRowY: number | undefined;
  let apiContainerY: number | undefined;
  const importCopied = signal(false);

  const categoryLabel = () => {
    const found = CATEGORIES.find((c) => c.id === props.doc.category);
    return found ? t(found.title.zh, found.title.en) : props.doc.category;
  };

  const importLine = () => {
    const name = props.doc.name;
    if (name === "message") return `import { message, useMessage } from "nui";`;
    if (name === "notification") return `import { notification, useNotification } from "nui";`;
    if (name === "grid") return `import { Row, Col } from "nui";`;
    return `import { ${props.doc.title} } from "nui";`;
  };

  const getOffset = (href: string): number | undefined => {
    if (href === "#api") return apiContainerY;
    if (href === "#semantic-dom" || href === "#design-token") {
      const local = sectionOffsets[href];
      return apiContainerY !== undefined && local !== undefined ? apiContainerY + local : undefined;
    }
    const id = href.startsWith("#") ? href.slice(1) : href;
    const direct = sectionOffsets[href];
    if (direct !== undefined) return direct;
    if (demosContainerY === undefined || demosRowY === undefined) return undefined;
    const idx = props.doc.demos.findIndex((d) => d.id === id);
    if (idx < 0) return undefined;
    let y = demosContainerY + demosRowY;
    for (let i = 0; i < idx; i++) {
      const h = demoHeights[props.doc.demos[i].id];
      if (h === undefined) return undefined;
      y += h + 16;
    }
    return y;
  };

  const getCurrentAnchor = () => {
    const items = tocItems();
    if (items.length === 0) return "";
    const y = scrollTop() + 48;
    let current = items[0].href;
    for (const item of items) {
      const offset = getOffset(item.href);
      if (offset !== undefined && y >= offset) {
        current = item.href;
      }
    }
    return current;
  };

  const copyImport = () => {
    void Clipboard.writeText(importLine()).catch(() => {});
    importCopied.set(true);
    setTimeout(() => importCopied.set(false), 1800);
  };

  const tocItems = () => {
    const list = [
      ...props.doc.demos.map((d) => ({
        key: d.id,
        href: `#${d.id}`,
        title: t(d.title.zh, d.title.en),
      })),
      { key: "api", href: "#api", title: "API" },
    ];
    if (props.doc.semantic && props.doc.semantic.length > 0) {
      list.push({
        key: "semantic-dom",
        href: "#semantic-dom",
        title: t("语义化 DOM", "Semantic DOM"),
      });
    }
    if (props.doc.tokens && props.doc.tokens.length > 0) {
      list.push({
        key: "design-token",
        href: "#design-token",
        title: "Design Token",
      });
    }
    return list;
  };

  return (
    <View style={{ flex: 1, flexDirection: "row", minWidth: 0, position: "relative" }}>
      <Scroll
        ref={(node) => { scrollRef = node; }}
        onScroll={(e) => scrollTop.set(e.offset.y)}
        style={{ flex: 1, minWidth: 0 }}
        contentStyle={{ paddingHorizontal: 40, paddingTop: 28, paddingBottom: 72, gap: 24 }}
      >
        {/* Header */}
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <Text
              role="header"
              accessibilityLevel={1}
              style={{ fontSize: 32, fontWeight: "700", color: token().colorTextHeading }}
            >
              {props.doc.title}
            </Text>
            <If when={lang() === "zh"}>
              <Text style={{ fontSize: 24, fontWeight: "500", color: token().colorTextSecondary }}>
                {props.doc.subtitle}
              </Text>
            </If>
            <Tag color="blue">{categoryLabel()}</Tag>
          </View>

          <Text style={{ fontSize: 14.5, lineHeight: 24, color: token().colorText }}>
            {t(props.doc.description.zh, props.doc.description.en)}
          </Text>

          {/* Import strip */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderRadius: token().borderRadius,
              backgroundColor: token().colorFillQuaternary,
              borderWidth: token().lineWidth,
              borderColor: token().colorBorderSecondary,
              maxWidth: 460,
            }}
          >
            <Text
              style={{
                fontFamily: token().fontFamilyCode,
                fontSize: 13,
                color: token().colorTextHeading,
              }}
            >
              {importLine()}
            </Text>
            <Button
              size="small"
              type="text"
              icon={
                <Icon
                  name={importCopied() ? "check" : "copy"}
                  size={13}
                  color={importCopied() ? token().colorSuccess : token().colorTextSecondary}
                />
              }
              onPress={copyImport}
            >
              {importCopied() ? t("已复制", "Copied") : t("复制", "Copy")}
            </Button>
          </View>
        </View>

        {/* When To Use */}
        <View style={{ gap: 10 }}>
          <Text
            role="header"
            accessibilityLevel={2}
            style={{ fontSize: 22, fontWeight: "600", color: token().colorTextHeading }}
          >
            {t("何时使用", "When To Use")}
          </Text>
          <View style={{ gap: 6, paddingStart: 6 }}>
            <Each of={t("zh", "en") === "zh" ? props.doc.whenToUse.zh : props.doc.whenToUse.en} key="index">
              {(item) => (
                <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
                  <Text style={{ fontSize: 14, color: token().colorPrimary, lineHeight: 22 }}>•</Text>
                  <Text style={{ fontSize: 14, lineHeight: 22, color: token().colorText, flex: 1 }}>
                    {item()}
                  </Text>
                </View>
              )}
            </Each>
          </View>
        </View>

        {/* Code Demos */}
        <View
          onLayout={(e) => { demosContainerY = e.bounds.origin.y; }}
          style={{ gap: 16 }}
        >
          <Text
            role="header"
            accessibilityLevel={2}
            style={{ fontSize: 22, fontWeight: "600", color: token().colorTextHeading }}
          >
            {t("代码演示", "Examples")}
          </Text>

          <View onLayout={(e) => { demosRowY = e.bounds.origin.y; }}>
            <Row gutter={[16, 16]} align="stretch">
              <Each of={props.doc.demos} key={(d) => d.id}>
                {(demo) => (
                  <Col span={demo().span === 2 ? 24 : 24}>
                    <DemoBox
                      demo={demo()}
                      onLayout={(e) => {
                        demoHeights[demo().id] = e.bounds.size.height;
                        if (e.bounds.origin.y > 0) {
                          sectionOffsets[`#${demo().id}`] =
                            (demosContainerY ?? 0) + (demosRowY ?? 0) + e.bounds.origin.y;
                        }
                      }}
                    />
                  </Col>
                )}
              </Each>
            </Row>
          </View>
        </View>

        <Divider />

        {/* API Section */}
        <View
          onLayout={(e) => { apiContainerY = e.bounds.origin.y; }}
          style={{ gap: 24 }}
        >
          <Text
            role="header"
            accessibilityLevel={2}
            style={{ fontSize: 22, fontWeight: "600", color: token().colorTextHeading }}
          >
            API
          </Text>

          <ApiPropsTable
            title={props.doc.title}
            rows={props.doc.api}
          />

          <If when={props.doc.events && props.doc.events.length > 0}>
            <ApiPropsTable
              title={t("事件 (Events)", "Events")}
              rows={props.doc.events ?? []}
            />
          </If>

          <If when={props.doc.methods && props.doc.methods.length > 0}>
            <ApiPropsTable
              title={t("方法 (Methods)", "Methods")}
              rows={props.doc.methods ?? []}
            />
          </If>

          <If when={props.doc.extraApiSections && props.doc.extraApiSections.length > 0}>
            <Each of={props.doc.extraApiSections ?? []} key="index">
              {(sec) => (
                <ApiPropsTable
                  title={t(sec().title.zh, sec().title.en)}
                  rows={sec().rows}
                />
              )}
            </Each>
          </If>

          <If when={props.doc.semantic && props.doc.semantic.length > 0}>
            <View onLayout={(e) => { sectionOffsets["#semantic-dom"] = e.bounds.origin.y; }}>
              <SemanticTable rows={props.doc.semantic ?? []} />
            </View>
          </If>

          <If when={props.doc.tokens && props.doc.tokens.length > 0}>
            <View onLayout={(e) => { sectionOffsets["#design-token"] = e.bounds.origin.y; }}>
              <TokensTable rows={props.doc.tokens ?? []} />
            </View>
          </If>
        </View>
      </Scroll>

      {/* Right-hand Anchor TOC */}
      <View
        style={{
          width: 176,
          paddingTop: 28,
          paddingHorizontal: 14,
          borderLeftWidth: isRtl() ? 0 : token().lineWidth,
          borderRightWidth: isRtl() ? token().lineWidth : 0,
          borderColor: token().colorBorderSecondary,
          flexShrink: 0,
        }}
      >
        <Text
          style={{
            fontSize: 12,
            fontWeight: "600",
            color: token().colorTextDescription,
            marginBottom: 10,
          }}
        >
          {t("本页目录", "On This Page")}
        </Text>
        <Scroll style={{ flex: 1 }}>
          <Anchor
            affix={false}
            items={tocItems()}
            getCurrentAnchor={getCurrentAnchor}
            onClick={(e, link) => {
              e.preventDefault();
              const y = getOffset(link.href);
              if (y !== undefined) {
                scrollRef?.scrollTo({ y: Math.max(0, y - 16), animated: true });
              }
            }}
          />
        </Scroll>
      </View>

      <BackTop
        scrollTop={scrollTop()}
        visibilityHeight={240}
        onClick={() => scrollRef?.scrollTo({ y: 0, animated: true })}
        style={isRtl() ? { left: 196, right: undefined, bottom: 28 } : { right: 196, bottom: 28 }}
      />
    </View>
  );
}
