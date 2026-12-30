import { Scroll, signal, Text, View } from "nsh";
import type { ScrollRef } from "nsh";
import { Anchor, Col, Row, useToken, type AnchorLinkItemProps, type AnchorProps } from "nui";
import { t } from "../../state";
import type { DemoItemSpec } from "../../types";

const PART_ITEMS: AnchorLinkItemProps[] = [
  { key: "part-1", href: "#part-1", title: "Part 1" },
  { key: "part-2", href: "#part-2", title: "Part 2" },
  { key: "part-3", href: "#part-3", title: "Part 3" },
];

const STATIC_ITEMS: AnchorLinkItemProps[] = [
  { key: "1", href: "#anchor-demo-basic", title: "Basic demo" },
  { key: "2", href: "#anchor-demo-static", title: "Static demo" },
  {
    key: "3",
    href: "#api",
    title: "API",
    children: [
      { key: "4", href: "#anchor-props", title: "Anchor Props" },
      { key: "5", href: "#link-props", title: "Link Props" },
    ],
  },
];

function createScrollAnchorController(initialHref: string, getOffset: () => number = () => 0) {
  const active = signal(initialHref);
  const sectionY = new Map<string, number>();
  let scrollRef: ScrollRef | null = null;
  let ignoreScrollUntil = 0;

  const setRef = (el: ScrollRef | null) => {
    scrollRef = el;
  };

  const reportSection = (href: string, y: number) => {
    sectionY.set(href, y);
  };

  const jumpTo = (href: string) => {
    active.set(href);
    const y = sectionY.get(href);
    if (y !== undefined && scrollRef) {
      ignoreScrollUntil = Date.now() + 450;
      scrollRef.scrollTo({ y: Math.max(0, y - getOffset()), animated: true });
    }
  };

  const handleScroll = (offsetY: number) => {
    if (Date.now() < ignoreScrollUntil) return;
    const probe = offsetY + getOffset() + 8;
    let current = initialHref;
    let bestY = -Infinity;
    for (const [href, y] of sectionY.entries()) {
      if (y <= probe && y >= bestY) {
        bestY = y;
        current = href;
      }
    }
    if (current !== active()) {
      active.set(current);
    }
  };

  return { active, setRef, reportSection, jumpTo, handleScroll };
}

export const ANCHOR_DEMOS: DemoItemSpec[] = [
  {
    id: "anchor-demo-basic",
    title: { zh: "基本", en: "Basic" },
    description: { zh: "最简单的用法。", en: "The simplest usage." },
    code: `import { Scroll, signal, Text, View } from "nsh";
import type { ScrollRef } from "nsh";
import { Anchor, Col, Row } from "nui";

let scrollRef: ScrollRef | null = null;
const active = signal("#part-1");

<Scroll ref={(el) => { scrollRef = el; }} style={{ height: 220 }}>
  <Row>
    <Col span={16}>
      <View style={{ height: 220, backgroundColor: "rgba(255,0,0,0.04)" }}>
        <Text>Part 1</Text>
      </View>
      <View style={{ height: 220, backgroundColor: "rgba(0,255,0,0.04)" }}>
        <Text>Part 2</Text>
      </View>
      <View style={{ height: 220, backgroundColor: "rgba(0,0,255,0.04)" }}>
        <Text>Part 3</Text>
      </View>
    </Col>
    <Col span={8}>
      <Anchor
        getCurrentAnchor={() => active()}
        onClick={(e, link) => {
          e.preventDefault();
          active.set(link.href);
        }}
        items={[
          { key: "part-1", href: "#part-1", title: "Part 1" },
          { key: "part-2", href: "#part-2", title: "Part 2" },
          { key: "part-3", href: "#part-3", title: "Part 3" },
        ]}
      />
    </Col>
  </Row>
</Scroll>`,
    render: () => {
      const { token } = useToken();
      const ctrl = createScrollAnchorController("#part-1");
      return (
        <Scroll
          ref={ctrl.setRef}
          onScroll={(e) => ctrl.handleScroll(e.offset.y)}
          style={{
            height: 220,
            borderWidth: token().lineWidth,
            borderColor: token().colorBorderSecondary,
            borderRadius: token().borderRadius,
          }}
        >
          <Row>
            <Col span={16}>
              <View
                onLayout={(e) => ctrl.reportSection("#part-1", e.bounds.origin.y)}
                style={{ height: 220, padding: 12, backgroundColor: "rgba(255,0,0,0.04)" }}
              >
                <Text style={{ color: token().colorText, fontWeight: "500" }}>Part 1</Text>
              </View>
              <View
                onLayout={(e) => ctrl.reportSection("#part-2", e.bounds.origin.y)}
                style={{ height: 220, padding: 12, backgroundColor: "rgba(0,255,0,0.04)" }}
              >
                <Text style={{ color: token().colorText, fontWeight: "500" }}>Part 2</Text>
              </View>
              <View
                onLayout={(e) => ctrl.reportSection("#part-3", e.bounds.origin.y)}
                style={{ height: 220, padding: 12, backgroundColor: "rgba(0,0,255,0.04)" }}
              >
                <Text style={{ color: token().colorText, fontWeight: "500" }}>Part 3</Text>
              </View>
            </Col>
            <Col span={8}>
              <View style={{ padding: 8 }}>
                <Anchor
                  offsetTop={8}
                  items={PART_ITEMS}
                  getCurrentAnchor={() => ctrl.active()}
                  onClick={(e, link) => {
                    e.preventDefault();
                    ctrl.jumpTo(link.href);
                  }}
                />
              </View>
            </Col>
          </Row>
        </Scroll>
      );
    },
  },
  {
    id: "anchor-demo-horizontal",
    title: { zh: "横向 Anchor", en: "Horizontal Anchor" },
    description: { zh: "横向 Anchor。", en: "Horizontally aligned anchors" },
    code: `import { Scroll, Text, View } from "nsh";
import { Anchor } from "nui";

<Scroll style={{ height: 220 }}>
  <View style={{ padding: 12 }}>
    <Anchor
      direction="horizontal"
      items={[
        { key: "part-1", href: "#part-1", title: "Part 1" },
        { key: "part-2", href: "#part-2", title: "Part 2" },
        { key: "part-3", href: "#part-3", title: "Part 3" },
      ]}
    />
  </View>
  <View style={{ height: 220, backgroundColor: "rgba(0,255,0,0.04)" }}>
    <Text>Part 1</Text>
  </View>
  <View style={{ height: 220, backgroundColor: "rgba(0,0,255,0.04)" }}>
    <Text>Part 2</Text>
  </View>
  <View style={{ height: 220, backgroundColor: "rgba(255,251,233,0.65)" }}>
    <Text>Part 3</Text>
  </View>
</Scroll>`,
    render: () => {
      const { token } = useToken();
      const ctrl = createScrollAnchorController("#part-1", () => 48);
      return (
        <Scroll
          ref={ctrl.setRef}
          onScroll={(e) => ctrl.handleScroll(e.offset.y)}
          style={{
            height: 220,
            borderWidth: token().lineWidth,
            borderColor: token().colorBorderSecondary,
            borderRadius: token().borderRadius,
          }}
        >
          <View style={{ backgroundColor: token().colorBgContainer }}>
            <Anchor
              direction="horizontal"
              offsetTop={0}
              items={PART_ITEMS}
              getCurrentAnchor={() => ctrl.active()}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 10,
                backgroundColor: token().colorBgContainer,
              }}
              onClick={(e, link) => {
                e.preventDefault();
                ctrl.jumpTo(link.href);
              }}
            />
            <View
              onLayout={(e) => ctrl.reportSection("#part-1", e.bounds.origin.y)}
              style={{
                height: 200,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(0, 255, 0, 0.04)",
              }}
            >
              <Text style={{ color: token().colorText }}>Part 1</Text>
            </View>
            <View
              onLayout={(e) => ctrl.reportSection("#part-2", e.bounds.origin.y)}
              style={{
                height: 200,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(0, 0, 255, 0.04)",
              }}
            >
              <Text style={{ color: token().colorText }}>Part 2</Text>
            </View>
            <View
              onLayout={(e) => ctrl.reportSection("#part-3", e.bounds.origin.y)}
              style={{
                height: 200,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(255, 251, 233, 0.65)",
              }}
            >
              <Text style={{ color: token().colorText }}>Part 3</Text>
            </View>
          </View>
        </Scroll>
      );
    },
  },
  {
    id: "anchor-demo-static",
    title: { zh: "静态位置", en: "Static Anchor" },
    description: {
      zh: "不浮动，状态不随页面滚动变化。",
      en: "Do not change state when page is scrolling.",
    },
    code: `import { Anchor } from "nui";

<Anchor
  affix={false}
  items={[
    { key: "1", href: "#anchor-demo-basic", title: "Basic demo" },
    { key: "2", href: "#anchor-demo-static", title: "Static demo" },
    {
      key: "3",
      href: "#api",
      title: "API",
      children: [
        { key: "4", href: "#anchor-props", title: "Anchor Props" },
        { key: "5", href: "#link-props", title: "Link Props" },
      ],
    },
  ]}
/>`,
    render: () => <Anchor affix={false} items={STATIC_ITEMS} />,
  },
  {
    id: "anchor-demo-onClick",
    title: { zh: "自定义 onClick 事件", en: "Customize the onClick event" },
    description: {
      zh: "点击锚点不记录历史。",
      en: "Clicking on an anchor does not record history.",
    },
    code: `import { Anchor, type AnchorClickEvent, type AnchorLinkInfo } from "nui";

function handleClick(e: AnchorClickEvent, link: AnchorLinkInfo) {
  e.preventDefault();
  console.log(link);
}

<Anchor
  affix={false}
  items={items}
  onClick={handleClick}
/>`,
    render: () => {
      const { token } = useToken();
      const clicked = signal<string>("");
      return (
        <View style={{ gap: 8 }}>
          <Anchor
            affix={false}
            items={STATIC_ITEMS}
            onClick={(e, link) => {
              e.preventDefault();
              clicked.set(link.href);
              console.log(link);
            }}
          />
          <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
            {clicked()
              ? `${t("已点击：", "Clicked: ")}${clicked()}`
              : t("点击任意锚点触发 onClick", "Click an anchor link to trigger onClick")}
          </Text>
        </View>
      );
    },
  },
  {
    id: "anchor-demo-customizeHighlight",
    title: { zh: "自定义锚点高亮", en: "Customize the anchor highlight" },
    description: { zh: "自定义锚点高亮。", en: "Customize the anchor highlight." },
    code: `import { Anchor } from "nui";

const getCurrentAnchor = () => "#anchor-demo-static";

<Anchor
  affix={false}
  getCurrentAnchor={getCurrentAnchor}
  items={items}
/>`,
    render: () => (
      <Anchor
        affix={false}
        getCurrentAnchor={() => "#anchor-demo-static"}
        items={STATIC_ITEMS}
      />
    ),
  },
  {
    id: "anchor-demo-targetOffset",
    title: { zh: "设置锚点滚动偏移量", en: "Set Anchor scroll offset" },
    description: {
      zh: "锚点目标滚动到屏幕正中间。",
      en: "Anchor target scroll to screen center.",
    },
    code: `import { Scroll, signal, Text, View } from "nsh";
import { Anchor, Col, Row } from "nui";

const targetOffset = signal<number | undefined>(66);

<View style={{ position: "relative" }}>
  <Scroll style={{ height: 220 }}>
    <Row>
      <Col span={18}>
        <View style={{ height: 220, marginTop: 66, backgroundColor: "rgba(255,0,0,0.04)" }}>
          <Text>Part 1</Text>
        </View>
        <View style={{ height: 220, backgroundColor: "rgba(0,255,0,0.04)" }}>
          <Text>Part 2</Text>
        </View>
        <View style={{ height: 220, backgroundColor: "rgba(0,0,255,0.04)" }}>
          <Text>Part 3</Text>
        </View>
      </Col>
      <Col span={6}>
        <Anchor targetOffset={targetOffset()} items={items} />
      </Col>
    </Row>
  </Scroll>
  <View
    onLayout={(e) => targetOffset.set(e.bounds.size.height)}
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      width: "75%",
      height: 66,
      backgroundColor: "rgba(0, 0, 0, 0.85)",
      pointerEvents: "none",
    }}
  >
    <Text style={{ color: "#fff" }}>Fixed Top Block</Text>
  </View>
</View>`,
    render: () => {
      const { token } = useToken();
      const targetOffset = signal<number>(66);
      const ctrl = createScrollAnchorController("#part-1", () => targetOffset());

      return (
        <View
          style={{
            position: "relative",
            borderWidth: token().lineWidth,
            borderColor: token().colorBorderSecondary,
            borderRadius: token().borderRadius,
            overflow: "hidden",
          }}
        >
          <Scroll
            ref={ctrl.setRef}
            onScroll={(e) => ctrl.handleScroll(e.offset.y)}
            style={{ height: 220 }}
          >
            <Row>
              <Col span={18}>
                <View
                  onLayout={(e) => ctrl.reportSection("#part-1", e.bounds.origin.y)}
                  style={{
                    height: 220,
                    marginTop: 66,
                    padding: 12,
                    backgroundColor: "rgba(255, 0, 0, 0.04)",
                  }}
                >
                  <Text style={{ color: token().colorText }}>Part 1</Text>
                </View>
                <View
                  onLayout={(e) => ctrl.reportSection("#part-2", e.bounds.origin.y)}
                  style={{
                    height: 220,
                    padding: 12,
                    backgroundColor: "rgba(0, 255, 0, 0.04)",
                  }}
                >
                  <Text style={{ color: token().colorText }}>Part 2</Text>
                </View>
                <View
                  onLayout={(e) => ctrl.reportSection("#part-3", e.bounds.origin.y)}
                  style={{
                    height: 220,
                    padding: 12,
                    backgroundColor: "rgba(0, 0, 255, 0.04)",
                  }}
                >
                  <Text style={{ color: token().colorText }}>Part 3</Text>
                </View>
              </Col>
              <Col span={6}>
                <View style={{ padding: 8 }}>
                  <Anchor
                    offsetTop={8}
                    targetOffset={targetOffset()}
                    items={PART_ITEMS}
                    getCurrentAnchor={() => ctrl.active()}
                    onClick={(e, link) => {
                      e.preventDefault();
                      ctrl.jumpTo(link.href);
                    }}
                  />
                </View>
              </Col>
            </Row>
          </Scroll>
          <View
            onLayout={(e) => targetOffset.set(e.bounds.size.height)}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "75%",
              height: 66,
              padding: 12,
              backgroundColor: "rgba(0, 0, 0, 0.85)",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <Text style={{ color: "#fff", fontSize: 13 }}>Fixed Top Block</Text>
          </View>
        </View>
      );
    },
  },
  {
    id: "anchor-demo-onChange",
    title: { zh: "监听锚点链接改变", en: "Listening for anchor link change" },
    description: { zh: "监听锚点链接改变", en: "Listening for anchor link change." },
    code: `import { Anchor } from "nui";

function onChange(link: string) {
  console.log("Anchor:OnChange", link);
}

<Anchor
  affix={false}
  items={items}
  onChange={onChange}
/>`,
    render: () => {
      const { token } = useToken();
      const current = signal("#anchor-demo-basic");
      return (
        <View style={{ gap: 8 }}>
          <Anchor
            affix={false}
            items={STATIC_ITEMS}
            onChange={(link) => {
              current.set(link);
              console.log("Anchor:OnChange", link);
            }}
          />
          <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
            {`Anchor:OnChange -> ${current()}`}
          </Text>
        </View>
      );
    },
  },
  {
    id: "anchor-demo-replace",
    title: { zh: "替换历史中的 href", en: "Replace href in history" },
    description: {
      zh: "替换浏览器历史记录中的路径，后退按钮将返回到上一页而不是上一个锚点。",
      en: "Replace path in browser history, so back button returns to previous page instead of previous anchor item.",
    },
    code: `import { Scroll, View } from "nsh";
import { Anchor, Col, Row } from "nui";

<Scroll style={{ height: 220 }}>
  <Row>
    <Col span={16}>
      <View style={{ height: 220, backgroundColor: "rgba(255,0,0,0.04)" }} />
      <View style={{ height: 220, backgroundColor: "rgba(0,255,0,0.04)" }} />
      <View style={{ height: 220, backgroundColor: "rgba(0,0,255,0.04)" }} />
    </Col>
    <Col span={8}>
      <Anchor
        replace
        items={[
          { key: "part-1", href: "#part-1", title: "Part 1" },
          { key: "part-2", href: "#part-2", title: "Part 2" },
          { key: "part-3", href: "#part-3", title: "Part 3" },
        ]}
      />
    </Col>
  </Row>
</Scroll>`,
    render: () => {
      const { token } = useToken();
      const ctrl = createScrollAnchorController("#part-1");
      return (
        <Scroll
          ref={ctrl.setRef}
          onScroll={(e) => ctrl.handleScroll(e.offset.y)}
          style={{
            height: 220,
            borderWidth: token().lineWidth,
            borderColor: token().colorBorderSecondary,
            borderRadius: token().borderRadius,
          }}
        >
          <Row>
            <Col span={16}>
              <View
                onLayout={(e) => ctrl.reportSection("#part-1", e.bounds.origin.y)}
                style={{ height: 220, padding: 12, backgroundColor: "rgba(255,0,0,0.04)" }}
              >
                <Text style={{ color: token().colorText }}>Part 1</Text>
              </View>
              <View
                onLayout={(e) => ctrl.reportSection("#part-2", e.bounds.origin.y)}
                style={{ height: 220, padding: 12, backgroundColor: "rgba(0,255,0,0.04)" }}
              >
                <Text style={{ color: token().colorText }}>Part 2</Text>
              </View>
              <View
                onLayout={(e) => ctrl.reportSection("#part-3", e.bounds.origin.y)}
                style={{ height: 220, padding: 12, backgroundColor: "rgba(0,0,255,0.04)" }}
              >
                <Text style={{ color: token().colorText }}>Part 3</Text>
              </View>
            </Col>
            <Col span={8}>
              <View style={{ padding: 8 }}>
                <Anchor
                  replace
                  offsetTop={8}
                  items={PART_ITEMS}
                  getCurrentAnchor={() => ctrl.active()}
                  onClick={(e, link) => {
                    e.preventDefault();
                    ctrl.jumpTo(link.href);
                  }}
                />
              </View>
            </Col>
          </Row>
        </Scroll>
      );
    },
  },
  {
    id: "anchor-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "您可以通过 `classes` 和 `styles` 传入对象/函数可以自定义 Anchor 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Anchor by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Scroll, View } from "nsh";
import { Anchor, Col, Row, type AnchorProps } from "nui";

const classesObject: AnchorProps["classes"] = {
  root: "demo-anchor-root",
  item: "demo-anchor-item",
  itemTitle: "demo-anchor-title",
  indicator: "demo-anchor-indicator",
};

const stylesFn: AnchorProps["styles"] = (info) => {
  if ((info.props.direction ?? "vertical") === "vertical") {
    return {
      root: {
        backgroundColor: "rgba(255,251,230,0.5)",
        minHeight: 204,
      },
    };
  }
  return {};
};

<Scroll style={{ height: 220 }}>
  <Row>
    <Col span={16}>
      <View style={{ height: 220, backgroundColor: "rgba(255,0,0,0.08)" }} />
      <View style={{ height: 220, backgroundColor: "rgba(0,255,0,0.08)" }} />
      <View style={{ height: 220, backgroundColor: "rgba(0,0,255,0.08)" }} />
    </Col>
    <Col span={8}>
      <Anchor
        direction="vertical"
        replace
        items={items}
        styles={stylesFn}
        classes={classesObject}
      />
    </Col>
  </Row>
</Scroll>`,
    render: () => {
      const { token } = useToken();
      const ctrl = createScrollAnchorController("#part-1");
      const classesObject: AnchorProps["classes"] = {
        root: "demo-anchor-root",
        item: "demo-anchor-item",
        itemTitle: "demo-anchor-title",
        indicator: "demo-anchor-indicator",
      };
      const stylesFn: AnchorProps["styles"] = (info) => {
        if ((info.props.direction ?? "vertical") === "vertical") {
          return {
            root: {
              backgroundColor: "rgba(255,251,230,0.5)",
              minHeight: 204,
            },
          };
        }
        return {};
      };

      return (
        <Scroll
          ref={ctrl.setRef}
          onScroll={(e) => ctrl.handleScroll(e.offset.y)}
          style={{
            height: 220,
            borderWidth: token().lineWidth,
            borderColor: token().colorBorderSecondary,
            borderRadius: token().borderRadius,
          }}
        >
          <Row>
            <Col span={16}>
              <View
                onLayout={(e) => ctrl.reportSection("#part-1", e.bounds.origin.y)}
                style={{ height: 220, padding: 12, backgroundColor: "rgba(255, 0, 0, 0.08)" }}
              >
                <Text style={{ color: token().colorText }}>Part 1</Text>
              </View>
              <View
                onLayout={(e) => ctrl.reportSection("#part-2", e.bounds.origin.y)}
                style={{ height: 220, padding: 12, backgroundColor: "rgba(0, 255, 0, 0.08)" }}
              >
                <Text style={{ color: token().colorText }}>Part 2</Text>
              </View>
              <View
                onLayout={(e) => ctrl.reportSection("#part-3", e.bounds.origin.y)}
                style={{ height: 220, padding: 12, backgroundColor: "rgba(0, 0, 255, 0.08)" }}
              >
                <Text style={{ color: token().colorText }}>Part 3</Text>
              </View>
            </Col>
            <Col span={8}>
              <View style={{ padding: 8 }}>
                <Anchor
                  direction="vertical"
                  replace
                  offsetTop={8}
                  items={PART_ITEMS}
                  styles={stylesFn}
                  classes={classesObject}
                  getCurrentAnchor={() => ctrl.active()}
                  onClick={(e, link) => {
                    e.preventDefault();
                    ctrl.jumpTo(link.href);
                  }}
                />
              </View>
            </Col>
          </Row>
        </Scroll>
      );
    },
  },
];
