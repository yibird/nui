import { computed, signal, Text, View } from "nsh";
import {
  Button,
  Col,
  Divider,
  Flex,
  Icon,
  Layout,
  Masonry,
  Menu,
  message,
  Row,
  Segmented,
  Slider,
  Space,
  Splitter,
  Switch,
  Tag,
  useToken,
  type DividerVariant,
  type LayoutSiderProps,
  type MasonryItemType,
  type MenuProps,
  type RowAlign,
  type RowJustify,
  type SpaceAlign,
  type TitlePlacement,
} from "nui";
import { t } from "../state";
import type { ComponentDocSpec } from "../types";

interface SampleCardData {
  id: number;
  title: string;
  height: number;
  color: string;
}

const MASONRY_SEED: SampleCardData[] = [
  { id: 1, title: "Design Tokens", height: 110, color: "#1677ff" },
  { id: 2, title: "Motion Curve", height: 150, color: "#722ed1" },
  { id: 3, title: "Grid Spec", height: 90, color: "#00b96b" },
  { id: 4, title: "Dark Mode", height: 130, color: "#fa541c" },
  { id: 5, title: "Typography", height: 100, color: "#13c2c2" },
  { id: 6, title: "Accessibility", height: 145, color: "#eb2f96" },
  { id: 7, title: "Components", height: 115, color: "#2f54eb" },
];

export const LAYOUT_DOCS: ComponentDocSpec[] = [
  {
    name: "divider",
    title: "Divider",
    subtitle: "分割线",
    category: "layout",
    badge: "Visual separator",
    description: {
      zh: "区隔内容的分割线，支持水平/垂直方向、实线/虚线/点线以及带标题文字的分割线。",
      en: "A divider line separates different content sections horizontally or vertically.",
    },
    whenToUse: {
      zh: [
        "对不同章节的文本段落进行分割。",
        "对行内文字/链接进行分割，例如表格的操作列。",
      ],
      en: [
        "Divide sections of articles or configuration forms.",
        "Divide inline text and action links inside toolbars or tables.",
      ],
    },
    demos: [
      {
        id: "divider-variants",
        title: { zh: "水平分割线与线型", en: "Horizontal & Variants" },
        description: {
          zh: "默认水平实线，通过 variant 支持 solid、dashed 与 dotted 三种样式。",
          en: "Switch between solid, dashed, and dotted horizontal dividers.",
        },
        code: `import { Divider } from "nui";

<Divider />
<Divider variant="dashed" />
<Divider variant="dotted" />`,
        render: () => {
          const { token } = useToken();
          const variant = signal<DividerVariant>("solid");
          return (
            <View style={{ gap: 8 }}>
              <Segmented
                size="small"
                value={variant()}
                options={[
                  { label: "solid", value: "solid" },
                  { label: "dashed", value: "dashed" },
                  { label: "dotted", value: "dotted" },
                ]}
                onChange={(v) => variant.set(v as DividerVariant)}
              />
              <Text style={{ fontSize: 13, color: token().colorText }}>
                {t("上方内容区块：设计规范与原则。", "Upper content block: design rules and principles.")}
              </Text>
              <Divider variant={variant()} />
              <Text style={{ fontSize: 13, color: token().colorText }}>
                {t("下方内容区块：组件接口与主题变量。", "Lower content block: component APIs and tokens.")}
              </Text>
            </View>
          );
        },
      },
      {
        id: "divider-title",
        title: { zh: "带文字的分割线", en: "Divider with Title" },
        description: {
          zh: "通过 titlePlacement 控制文案位置（start / center / end），plain 可转为正文样式。",
          en: "Align embedded titles with titlePlacement and switch plain typography style.",
        },
        code: `import { Divider } from "nui";

<Divider titlePlacement="start">Start</Divider>
<Divider titlePlacement="center">Center</Divider>
<Divider titlePlacement="end" plain>End (Plain)</Divider>`,
        render: () => {
          const { token } = useToken();
          const placement = signal<TitlePlacement>("center");
          const plain = signal(false);
          return (
            <View style={{ gap: 10 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <Segmented
                  size="small"
                  value={placement()}
                  options={[
                    { label: "start", value: "start" },
                    { label: "center", value: "center" },
                    { label: "end", value: "end" },
                  ]}
                  onChange={(v) => placement.set(v as TitlePlacement)}
                />
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Switch checked={plain()} onChange={(v) => plain.set(Boolean(v))} />
                  <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>plain</Text>
                </View>
              </View>
              <Divider titlePlacement={placement()} plain={plain()}>
                {t("分割标题", "Section Title")}
              </Divider>
              <Divider variant="dashed" titlePlacement="start">
                {t("虚线左对齐", "Dashed Start")}
              </Divider>
            </View>
          );
        },
      },
      {
        id: "divider-vertical",
        title: { zh: "垂直分割线", en: "Vertical Divider" },
        description: {
          zh: "使用 vertical 或 orientation='vertical' 设置为行内垂直分割线。",
          en: "Use vertical or orientation='vertical' to split inline actions.",
        },
        code: `import { Divider } from "nui";

<Text>Overview</Text>
<Divider vertical />
<Text>API</Text>
<Divider vertical />
<Text>Tokens</Text>`,
        render: () => {
          const { token } = useToken();
          return (
            <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap" }}>
              <Text style={{ fontSize: 14, color: token().colorText }}>{t("概览", "Overview")}</Text>
              <Divider vertical />
              <Text style={{ fontSize: 14, color: token().colorPrimary }}>{t("编辑", "Edit")}</Text>
              <Divider vertical />
              <Text style={{ fontSize: 14, color: token().colorPrimary }}>{t("删除", "Delete")}</Text>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "orientation", description: { zh: "分割线方向", en: "Direction of divider" }, type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'" },
      { name: "vertical", description: { zh: "是否垂直方向快捷属性", en: "Shorthand for vertical orientation" }, type: "boolean", defaultValue: "false" },
      { name: "variant", description: { zh: "线型样式", en: "Line style variant" }, type: "'solid' | 'dashed' | 'dotted'", defaultValue: "'solid'" },
      { name: "titlePlacement", description: { zh: "分割线标题的位置", en: "Position of title inside divider" }, type: "'start' | 'center' | 'end' | 'left' | 'right'", defaultValue: "'center'" },
      { name: "plain", description: { zh: "文字是否显示为普通正文样式", en: "Display title as plain body text" }, type: "boolean", defaultValue: "false" },
      { name: "size", description: { zh: "分割线上下间距大小", en: "Vertical spacing preset" }, type: "'small' | 'middle' | 'large'", defaultValue: "'middle'" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器节点", en: "Root divider wrapper" } },
      { name: "rail", description: { zh: "分割线条节点", en: "Divider line rail" } },
      { name: "content", description: { zh: "内嵌标题文字节点", en: "Embedded title content" } },
    ],
    tokens: [
      { name: "colorSplit", description: { zh: "分割线颜色", en: "Divider line color" }, type: "string", defaultValue: "rgba(5,5,5,0.06)" },
      { name: "lineWidth", description: { zh: "分割线粗细", en: "Line thickness" }, type: "number", defaultValue: "1" },
    ],
  },
  {
    name: "flex",
    title: "Flex",
    subtitle: "弹性布局",
    category: "layout",
    badge: "Flexbox container",
    description: {
      zh: "用于快速搭建一维弹性排版容器，统一控制方向、对齐方式、换行与间距。",
      en: "A flex layout container for one-dimensional alignment, wrapping, and spacing.",
    },
    whenToUse: {
      zh: [
        "需要按行或列排列一组元素并控制对齐分布时使用。",
        "适合工具栏、卡片头部、表单操作条等轻量布局场景。",
      ],
      en: [
        "Aligning and distributing items along a single row or column.",
        "Ideal for toolbars, card headers, and button groups.",
      ],
    },
    demos: [
      {
        id: "flex-direction",
        title: { zh: "基础方向切换", en: "Basic Direction" },
        description: {
          zh: "通过 vertical 属性快速在水平与垂直主轴之间切换。",
          en: "Toggle between horizontal and vertical main axes with vertical.",
        },
        code: `import { Flex } from "nui";

<Flex vertical={vertical()} gap="small">
  {/* 4 boxes */}
</Flex>`,
        render: () => {
          const { token } = useToken();
          const vertical = signal(false);
          const boxes = [0, 1, 2, 3];
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                size="small"
                value={vertical() ? "vertical" : "horizontal"}
                options={[
                  { label: "horizontal", value: "horizontal" },
                  { label: "vertical", value: "vertical" },
                ]}
                onChange={(v) => vertical.set(v === "vertical")}
              />
              <Flex vertical={vertical()} gap="small">
                <Each of={boxes} key={(i) => i}>
                  {(i) => (
                    <View
                      style={{
                        flex: vertical() ? undefined : 1,
                        height: 44,
                        borderRadius: token().borderRadiusSM,
                        backgroundColor: i() % 2 === 0 ? token().colorPrimary : token().colorPrimaryHover,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text style={{ color: "#fff", fontSize: 12, fontWeight: "600" }}>
                        {`Item ${i() + 1}`}
                      </Text>
                    </View>
                  )}
                </Each>
              </Flex>
            </View>
          );
        },
      },
      {
        id: "flex-align",
        title: { zh: "主轴与交叉轴对齐", en: "Justify & Align" },
        description: {
          zh: "交互切换 justify 与 align 观察子元素在弹性容器内的分布。",
          en: "Interactively test justify and align values inside a Flex container.",
        },
        code: `import { Button, Flex } from "nui";

<Flex justify={justify()} align={align()} style={{ height: 110 }}>
  <Button type="primary">Primary</Button>
  <Button>Second</Button>
  <Button>Third</Button>
</Flex>`,
        render: () => {
          const { token } = useToken();
          const justify = signal<"flex-start" | "center" | "space-between" | "space-evenly">("space-between");
          const align = signal<"flex-start" | "center" | "flex-end">("center");
          return (
            <View style={{ gap: 10 }}>
              <Segmented
                size="small"
                value={justify()}
                options={[
                  { label: "start", value: "flex-start" },
                  { label: "center", value: "center" },
                  { label: "between", value: "space-between" },
                  { label: "evenly", value: "space-evenly" },
                ]}
                onChange={(v) => justify.set(v as "flex-start" | "center" | "space-between" | "space-evenly")}
              />
              <Segmented
                size="small"
                value={align()}
                options={[
                  { label: "top", value: "flex-start" },
                  { label: "middle", value: "center" },
                  { label: "bottom", value: "flex-end" },
                ]}
                onChange={(v) => align.set(v as "flex-start" | "center" | "flex-end")}
              />
              <Flex
                justify={justify()}
                align={align()}
                style={{
                  height: 104,
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: token().borderRadius,
                  borderWidth: token().lineWidth,
                  borderColor: token().colorPrimaryBorder,
                  backgroundColor: token().colorPrimaryBg,
                }}
              >
                <Button type="primary" size="small">One</Button>
                <Button size="small">Two</Button>
                <Button size="small">Three</Button>
              </Flex>
            </View>
          );
        },
      },
      {
        id: "flex-wrap-gap",
        title: { zh: "自动换行与间距", en: "Wrap & Gap" },
        description: {
          zh: "结合 wrap 与 gap 预设（small / middle / large）或任意像素值。",
          en: "Combine wrap with gap presets or numeric pixel spacing.",
        },
        code: `import { Button, Flex } from "nui";

<Flex wrap gap="small">
  {items.map((n) => <Button key={n}>Button {n}</Button>)}
</Flex>`,
        render: () => {
          const gapSize = signal<"small" | "middle" | "large">("small");
          const items = [1, 2, 3, 4, 5, 6, 7, 8];
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                size="small"
                value={gapSize()}
                options={["small", "middle", "large"]}
                onChange={(v) => gapSize.set(v as "small" | "middle" | "large")}
              />
              <Flex wrap gap={gapSize()}>
                <Each of={items} key={(n) => n}>
                  {(n) => <Button size="small">{`Btn ${n()}`}</Button>}
                </Each>
              </Flex>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "vertical", description: { zh: "flex 主轴方向是否为垂直", en: "Use column main axis" }, type: "boolean", defaultValue: "false" },
      { name: "wrap", description: { zh: "设置元素单行显示还是多行显示", en: "Flex wrap mode" }, type: "boolean | ViewStyle['flexWrap']", defaultValue: "'nowrap'" },
      { name: "justify", description: { zh: "主轴对齐方式", en: "justify-content alignment" }, type: "ViewStyle['justifyContent']", defaultValue: "-" },
      { name: "align", description: { zh: "交叉轴对齐方式", en: "align-items alignment" }, type: "ViewStyle['alignItems']", defaultValue: "-" },
      { name: "flex", description: { zh: "flex 伸缩值", en: "Flex grow/shrink shorthand" }, type: "ViewStyle['flex']", defaultValue: "-" },
      { name: "gap", description: { zh: "子元素间距", en: "Gap between child items" }, type: "'small' | 'middle' | 'large' | number | string", defaultValue: "-" },
    ],
    tokens: [
      { name: "paddingXS", description: { zh: "small 预设间距", en: "Small gap preset" }, type: "number", defaultValue: "8" },
      { name: "padding", description: { zh: "middle 预设间距", en: "Middle gap preset" }, type: "number", defaultValue: "16" },
      { name: "paddingLG", description: { zh: "large 预设间距", en: "Large gap preset" }, type: "number", defaultValue: "24" },
    ],
  },
  {
    name: "grid",
    title: "Grid",
    subtitle: "栅格",
    category: "layout",
    badge: "24-column grid",
    description: {
      zh: "基于 24 栅格体系的响应式布局组件 Row 与 Col，支持间隔、偏移、推拉与弹性比例。",
      en: "A 24-column responsive grid system with Row and Col supporting gutters, offsets, and flex ratios.",
    },
    whenToUse: {
      zh: [
        "需要严格遵循 24 等分比例构建多列页面骨架时使用。",
        "需要在不同屏幕断点下自动切换列宽和间距时使用。",
      ],
      en: [
        "Building multi-column dashboards and forms on a 24-column scale.",
        "Adapting column spans and gutters across responsive breakpoints.",
      ],
    },
    demos: [
      {
        id: "grid-basic",
        title: { zh: "基础 24 栅格", en: "Basic Grid" },
        description: {
          zh: "一行默认 24 份，通过 span 指定每一列所占份数。",
          en: "Divide rows evenly across 24 columns using Col span.",
        },
        code: `import { Col, Row } from "nui";

<Row>
  <Col span={12}>col-12</Col>
  <Col span={12}>col-12</Col>
</Row>
<Row>
  <Col span={8}>col-8</Col>
  <Col span={8}>col-8</Col>
  <Col span={8}>col-8</Col>
</Row>`,
        render: () => {
          const { token } = useToken();
          const cellStyle = (alt: boolean) => ({
            paddingVertical: 10,
            alignItems: "center" as const,
            backgroundColor: alt ? token().colorPrimary : token().colorPrimaryHover,
          });
          return (
            <View style={{ gap: 8 }}>
              <Row>
                <Col span={24}>
                  <View style={cellStyle(true)}>
                    <Text style={{ color: "#fff", fontSize: 12 }}>col-24</Text>
                  </View>
                </Col>
              </Row>
              <Row>
                <Col span={12}>
                  <View style={cellStyle(true)}><Text style={{ color: "#fff", fontSize: 12 }}>col-12</Text></View>
                </Col>
                <Col span={12}>
                  <View style={cellStyle(false)}><Text style={{ color: "#fff", fontSize: 12 }}>col-12</Text></View>
                </Col>
              </Row>
              <Row>
                <Col span={8}>
                  <View style={cellStyle(true)}><Text style={{ color: "#fff", fontSize: 12 }}>col-8</Text></View>
                </Col>
                <Col span={8}>
                  <View style={cellStyle(false)}><Text style={{ color: "#fff", fontSize: 12 }}>col-8</Text></View>
                </Col>
                <Col span={8}>
                  <View style={cellStyle(true)}><Text style={{ color: "#fff", fontSize: 12 }}>col-8</Text></View>
                </Col>
              </Row>
            </View>
          );
        },
      },
      {
        id: "grid-gutter",
        title: { zh: "区块间隔 Gutter", en: "Grid Gutter" },
        description: {
          zh: "通过 Slider 动态调节水平与垂直方向的 gutter 间隔。",
          en: "Adjust horizontal and vertical gutter spacing dynamically.",
        },
        code: `import { Col, Row } from "nui";

<Row gutter={[16, 12]}>
  <Col span={6}>col-6</Col>
  <Col span={6}>col-6</Col>
  <Col span={6}>col-6</Col>
  <Col span={6}>col-6</Col>
</Row>`,
        render: () => {
          const { token } = useToken();
          const hGap = signal(16);
          const cols = [1, 2, 3, 4, 5, 6, 7, 8];
          return (
            <View style={{ gap: 12 }}>
              <View style={{ gap: 4 }}>
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {`${t("水平间距 Gutter:", "Horizontal gutter:")} ${hGap()}px`}
                </Text>
                <Slider
                  min={0}
                  max={32}
                  step={4}
                  value={hGap()}
                  onChange={(v) => hGap.set(Array.isArray(v) ? (v[0] ?? 0) : v)}
                />
              </View>
              <Row gutter={[hGap(), 10]}>
                <Each of={cols} key={(n) => n}>
                  {(n) => (
                    <Col span={6}>
                      <View
                        style={{
                          paddingVertical: 10,
                          borderRadius: token().borderRadiusSM,
                          backgroundColor: token().colorPrimary,
                          alignItems: "center",
                        }}
                      >
                        <Text style={{ color: "#fff", fontSize: 12 }}>{`col-6`}</Text>
                      </View>
                    </Col>
                  )}
                </Each>
              </Row>
            </View>
          );
        },
      },
      {
        id: "grid-offset-flex",
        title: { zh: "左右偏移与 Flex 填充", en: "Offset & Flex Fill" },
        description: {
          zh: "使用 offset 将列向右偏移，或使用 Col flex='auto' 让剩余空间自动填充。",
          en: "Shift columns with offset or allocate remaining width with Col flex.",
        },
        code: `import { Col, Row } from "nui";

<Row gutter={8}>
  <Col span={8}>col-8</Col>
  <Col span={8} offset={8}>col-8 offset-8</Col>
</Row>
<Row gutter={8}>
  <Col flex="100px">100px</Col>
  <Col flex="auto">auto</Col>
</Row>`,
        render: () => {
          const { token } = useToken();
          const box = (bg: string) => ({
            paddingVertical: 10,
            borderRadius: token().borderRadiusSM,
            backgroundColor: bg,
            alignItems: "center" as const,
          });
          return (
            <View style={{ gap: 10 }}>
              <Row gutter={8}>
                <Col span={8}>
                  <View style={box(token().colorPrimary)}><Text style={{ color: "#fff", fontSize: 12 }}>col-8</Text></View>
                </Col>
                <Col span={8} offset={8}>
                  <View style={box(token().colorPrimaryHover)}><Text style={{ color: "#fff", fontSize: 12 }}>offset-8</Text></View>
                </Col>
              </Row>
              <Row gutter={8}>
                <Col flex="96px">
                  <View style={box("#00b96b")}><Text style={{ color: "#fff", fontSize: 12 }}>96px</Text></View>
                </Col>
                <Col flex="auto">
                  <View style={box(token().colorPrimary)}><Text style={{ color: "#fff", fontSize: 12 }}>flex="auto"</Text></View>
                </Col>
              </Row>
            </View>
          );
        },
      },
      {
        id: "grid-align-justify",
        title: { zh: "排版与对齐", en: "Justify & Align" },
        description: {
          zh: "通过 Row 的 justify 和 align 灵活控制子列水平及垂直位置。",
          en: "Control Row horizontal distribution and vertical alignment.",
        },
        code: `import { Col, Row } from "nui";

<Row justify="space-between" align="middle">
  <Col span={5}>col-5</Col>
  <Col span={5}>col-5</Col>
  <Col span={5}>col-5</Col>
</Row>`,
        render: () => {
          const { token } = useToken();
          const justify = signal<RowJustify>("space-between");
          const align = signal<RowAlign>("middle");
          return (
            <View style={{ gap: 10 }}>
              <Segmented
                size="small"
                value={justify()}
                options={["start", "center", "end", "space-between"]}
                onChange={(v) => justify.set(v as RowJustify)}
              />
              <Segmented
                size="small"
                value={align()}
                options={["top", "middle", "bottom"]}
                onChange={(v) => align.set(v as RowAlign)}
              />
              <Row
                justify={justify()}
                align={align()}
                style={{
                  minHeight: 74,
                  padding: 8,
                  borderRadius: token().borderRadiusSM,
                  backgroundColor: token().colorFillQuaternary,
                }}
              >
                <Col span={5}>
                  <View style={{ height: 50, backgroundColor: token().colorPrimary, borderRadius: 4, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ color: "#fff", fontSize: 12 }}>50px</Text>
                  </View>
                </Col>
                <Col span={5}>
                  <View style={{ height: 32, backgroundColor: token().colorPrimaryHover, borderRadius: 4, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ color: "#fff", fontSize: 12 }}>32px</Text>
                  </View>
                </Col>
                <Col span={5}>
                  <View style={{ height: 42, backgroundColor: token().colorPrimary, borderRadius: 4, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ color: "#fff", fontSize: 12 }}>42px</Text>
                  </View>
                </Col>
              </Row>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "Row.gutter", description: { zh: "栅格间隔，支持 [水平, 垂直] 及响应式对象", en: "Horizontal/vertical gap or responsive map" }, type: "Gutter | [Gutter, Gutter]", defaultValue: "0" },
      { name: "Row.align", description: { zh: "垂直对齐方式", en: "Vertical alignment" }, type: "'top' | 'middle' | 'bottom' | 'stretch'", defaultValue: "'top'" },
      { name: "Row.justify", description: { zh: "水平排列方式", en: "Horizontal justification" }, type: "'start' | 'end' | 'center' | 'space-around' | 'space-between' | 'space-evenly'", defaultValue: "'start'" },
      { name: "Col.span", description: { zh: "栅格占位格数", en: "Number of columns to span (1-24)" }, type: "number | string", defaultValue: "-" },
      { name: "Col.offset", description: { zh: "栅格左侧的间隔格数", en: "Offset columns from the left" }, type: "number | string", defaultValue: "0" },
      { name: "Col.flex", description: { zh: "flex 布局属性", en: "Flex layout fill value" }, type: "number | 'none' | 'auto' | string", defaultValue: "-" },
      { name: "Col.push / pull", description: { zh: "栅格向右/向左移动格数", en: "Shift column right/left" }, type: "number | string", defaultValue: "0" },
    ],
  },
  {
    name: "layout",
    title: "Layout",
    subtitle: "布局",
    category: "layout",
    badge: "Page skeleton",
    description: {
      zh: "协助进行页面级整体布局，提供 Header、Sider、Content、Footer 与响应式侧边栏折叠能力。",
      en: "Assists in overall page layout with Header, Sider, Content, Footer, and collapsible sidebar support.",
    },
    whenToUse: {
      zh: [
        "搭建后台管理系统常用的上中下、侧边栏导航页面骨架。",
        "需要在侧边栏中集成 collapsible 折叠按钮或响应式断点折叠。",
      ],
      en: [
        "Structuring top-header, sidebar, content, and footer shells for dashboards.",
        "Providing collapsible navigation sidebars with breakpoint awareness.",
      ],
    },
    demos: [
      {
        id: "layout-basic",
        title: { zh: "经典页面结构", en: "Basic Structures" },
        description: {
          zh: "组合 Layout.Header、Layout.Sider、Layout.Content 与 Layout.Footer 构建常见骨架。",
          en: "Compose Header, Sider, Content, and Footer into classic dashboard layouts.",
        },
        span: 2,
        code: `import { Layout } from "nui";

<Layout>
  <Layout.Header>Header</Layout.Header>
  <Layout hasSider>
    <Layout.Sider width={140}>Sider</Layout.Sider>
    <Layout.Content>Content</Layout.Content>
  </Layout>
  <Layout.Footer>Footer</Layout.Footer>
</Layout>`,
        render: () => {
          const { token } = useToken();
          const labelStyle = { color: "#fff", fontSize: 13, fontWeight: "600" as const };
          return (
            <View style={{ gap: 16 }}>
              <Layout style={{ borderRadius: token().borderRadius, overflow: "hidden", minHeight: 180 }}>
                <Layout.Header style={{ height: 42, paddingHorizontal: 16, justifyContent: "center" }}>
                  <Text style={labelStyle}>Header</Text>
                </Layout.Header>
                <Layout hasSider style={{ minHeight: 100 }}>
                  <Layout.Sider width={120} style={{ backgroundColor: "#1677ff", alignItems: "center", justifyContent: "center" }}>
                    <Text style={labelStyle}>Sider</Text>
                  </Layout.Sider>
                  <Layout.Content style={{ backgroundColor: token().colorPrimaryBg, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 13, fontWeight: "600", color: token().colorPrimary }}>Content</Text>
                  </Layout.Content>
                </Layout>
                <Layout.Footer style={{ paddingVertical: 10, paddingHorizontal: 16, alignItems: "center", backgroundColor: token().colorFillTertiary }}>
                  <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>Footer</Text>
                </Layout.Footer>
              </Layout>
            </View>
          );
        },
      },
      {
        id: "layout-sider-collapse",
        title: { zh: "可收起侧边栏布局", en: "Collapsible Sider" },
        description: {
          zh: "通过 collapsible 配合 Menu 构建可交互折叠的导航框架。",
          en: "Combine a collapsible Layout.Sider with Menu for an interactive app shell.",
        },
        span: 2,
        code: `import { signal } from "nsh";
import { Layout, Menu } from "nui";

const collapsed = signal(false);

<Layout hasSider style={{ height: 240 }}>
  <Layout.Sider
    collapsible
    collapsed={collapsed()}
    onCollapse={(c) => collapsed.set(c)}
    theme="dark"
    width={180}
    collapsedWidth={64}
  >
    <Menu theme="dark" mode="inline" inlineCollapsed={collapsed()} items={items} />
  </Layout.Sider>
  <Layout>
    <Layout.Header>Workspace</Layout.Header>
    <Layout.Content>Content Area</Layout.Content>
  </Layout>
</Layout>`,
        render: () => {
          const { token } = useToken();
          const collapsed = signal(false);
          const themeMode = signal<LayoutSiderProps["theme"]>("dark");
          const selected = signal("dashboard");
          const navItems: MenuProps["items"] = [
            { key: "dashboard", label: t("仪表盘", "Dashboard"), icon: <Icon name="dashboard" size={14} /> },
            { key: "projects", label: t("项目", "Projects"), icon: <Icon name="appstore" size={14} /> },
            { key: "settings", label: t("设置", "Settings"), icon: <Icon name="setting" size={14} /> },
          ];
          return (
            <View style={{ gap: 10 }}>
              <Segmented
                size="small"
                value={themeMode() ?? "dark"}
                options={[
                  { label: "dark", value: "dark" },
                  { label: "light", value: "light" },
                ]}
                onChange={(v) => themeMode.set(v as "dark" | "light")}
              />
              <Layout
                hasSider
                style={{
                  height: 230,
                  borderRadius: token().borderRadiusLG,
                  overflow: "hidden",
                  borderWidth: token().lineWidth,
                  borderColor: token().colorBorderSecondary,
                }}
              >
                <Layout.Sider
                  collapsible
                  collapsed={collapsed()}
                  onCollapse={(c) => collapsed.set(c)}
                  theme={themeMode()}
                  width={180}
                  collapsedWidth={64}
                >
                  <Menu
                    theme={themeMode()}
                    mode="inline"
                    inlineCollapsed={collapsed()}
                    selectedKeys={[selected()]}
                    onSelect={(info) => selected.set(info.key)}
                    items={navItems}
                  />
                </Layout.Sider>
                <Layout>
                  <Layout.Header style={{ height: 44, paddingHorizontal: 16, backgroundColor: token().colorBgContainer, borderBottomWidth: token().lineWidth, borderColor: token().colorBorderSecondary }}>
                    <Text style={{ fontSize: 13, fontWeight: "600", color: token().colorTextHeading }}>
                      {`${t("当前页面：", "Active Route: ")}${selected()}`}
                    </Text>
                  </Layout.Header>
                  <Layout.Content style={{ padding: 16, backgroundColor: token().colorBgLayout }}>
                    <View style={{ padding: 16, borderRadius: token().borderRadius, backgroundColor: token().colorBgContainer, flex: 1 }}>
                      <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                        {t("点击左下角触发器即可展开/收起侧边栏。", "Click the bottom sider trigger to collapse or expand.")}
                      </Text>
                    </View>
                  </Layout.Content>
                </Layout>
              </Layout>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "Layout.hasSider", description: { zh: "子元素中是否含有 Sider，避免样式抖动", en: "Explicitly treat layout as row with Sider" }, type: "boolean", defaultValue: "false" },
      { name: "Sider.collapsible", description: { zh: "是否可收起", en: "Whether sider can collapse" }, type: "boolean", defaultValue: "false" },
      { name: "Sider.collapsed", description: { zh: "当前收起状态", en: "Controlled collapsed state" }, type: "boolean", defaultValue: "-" },
      { name: "Sider.width", description: { zh: "侧边栏宽度", en: "Expanded width" }, type: "number | string", defaultValue: "200" },
      { name: "Sider.collapsedWidth", description: { zh: "收缩宽度", en: "Collapsed width" }, type: "number | string", defaultValue: "80" },
      { name: "Sider.theme", description: { zh: "主题颜色", en: "Sider color theme" }, type: "'light' | 'dark'", defaultValue: "'dark'" },
      { name: "Sider.breakpoint", description: { zh: "触发响应式布局的断点", en: "Responsive collapse breakpoint" }, type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'", defaultValue: "-" },
    ],
    events: [
      { name: "Sider.onCollapse", description: { zh: "展开/收起时的回调", en: "Fired when collapse state toggles" }, type: "(collapsed: boolean, type: CollapseType) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "Sider 根容器", en: "Sider root container" } },
      { name: "body", description: { zh: "Sider 内容包裹层", en: "Sider body content wrapper" } },
    ],
    tokens: [
      { name: "colorBgLayout", description: { zh: "Layout 主体背景色", en: "Main layout background color" }, type: "string", defaultValue: "#f5f5f5" },
    ],
  },
  {
    name: "masonry",
    title: "Masonry",
    subtitle: "瀑布流",
    category: "layout",
    badge: "Waterfall layout",
    description: {
      zh: "用于不等高卡片的多列瀑布流排列，支持动态列数、间距与自动负载均衡分配。",
      en: "A multi-column waterfall layout balancing variable-height cards with configurable columns and gutters.",
    },
    whenToUse: {
      zh: [
        "展示高度不一致的灵感卡片、图片墙、素材列表时使用。",
        "希望根据容器或交互动态调整列数时使用。",
      ],
      en: [
        "Presenting variable-height image galleries, feeds, or moodboards.",
        "Dynamically rearranging cards across 2–4 columns.",
      ],
    },
    demos: [
      {
        id: "masonry-basic",
        title: { zh: "动态列数与增删瀑布流", en: "Dynamic Columns & Items" },
        description: {
          zh: "切换 columns 与增删条目，Masonry 会自动把卡片分配到当前最矮的列。",
          en: "Adjust columns or add/remove cards to watch automatic shortest-column placement.",
        },
        span: 2,
        code: `import { Masonry } from "nui";

<Masonry
  columns={columns()}
  gutter={[12, 12]}
  items={items()}
  itemRender={(info) => <Card>{info.data.title}</Card>}
/>`,
        render: () => {
          const { token } = useToken();
          const columns = signal(3);
          const list = signal<SampleCardData[]>(MASONRY_SEED);
          const nextId = signal(MASONRY_SEED.length + 1);

          const masonryItems = computed<MasonryItemType<SampleCardData>[]>(() =>
            list().map((d) => ({ key: d.id, height: d.height, data: d })),
          );

          const addCard = () => {
            const id = nextId();
            const heights = [88, 120, 148, 102, 134];
            const colors = ["#1677ff", "#722ed1", "#00b96b", "#fa541c", "#eb2f96"];
            list.update((cur) => [
              ...cur,
              {
                id,
                title: `Card #${id}`,
                height: heights[id % heights.length]!,
                color: colors[id % colors.length]!,
              },
            ]);
            nextId.set(id + 1);
          };

          const popCard = () => {
            list.update((cur) => (cur.length > 2 ? cur.slice(0, -1) : cur));
          };

          return (
            <View style={{ gap: 12, width: "100%" }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <Segmented
                  size="small"
                  value={String(columns())}
                  options={[
                    { label: "2 Cols", value: "2" },
                    { label: "3 Cols", value: "3" },
                    { label: "4 Cols", value: "4" },
                  ]}
                  onChange={(v) => columns.set(Number(v))}
                />
                <Space size="small">
                  <Button size="small" type="primary" icon={<Icon name="plus" size={12} />} onClick={addCard}>
                    {t("新增", "Add")}
                  </Button>
                  <Button size="small" onClick={popCard}>
                    {t("移除末尾", "Remove Last")}
                  </Button>
                </Space>
              </View>

              <Masonry
                columns={columns()}
                gutter={[12, 12]}
                items={masonryItems()}
                itemRender={(info) => (
                  <View
                    style={{
                      height: info.data.height,
                      padding: 14,
                      borderRadius: token().borderRadiusLG,
                      backgroundColor: info.data.color,
                      justifyContent: "space-between",
                    }}
                  >
                    <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: 11 }}>
                      {`#${info.data.id} · ${info.data.height}px`}
                    </Text>
                    <Text style={{ color: "#fff", fontSize: 14, fontWeight: "600" }}>
                      {info.data.title}
                    </Text>
                  </View>
                )}
              />
            </View>
          );
        },
      },
      {
        id: "masonry-gutter",
        title: { zh: "自定义间距调节", en: "Adjustable Gutter" },
        description: {
          zh: "通过 gutter 控制列间水平与垂直空隙。",
          en: "Tune horizontal and vertical masonry spacing via gutter.",
        },
        span: 2,
        code: `import { Masonry, Slider } from "nui";

<Masonry columns={3} gutter={gutter()} items={items} itemRender={...} />`,
        render: () => {
          const { token } = useToken();
          const gutter = signal(12);
          const subset = MASONRY_SEED.slice(0, 6).map((d) => ({ key: d.id, height: d.height - 20, data: d }));
          return (
            <View style={{ gap: 10 }}>
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("当前间距 Gutter:", "Gutter:")} ${gutter()}px`}
              </Text>
              <Slider
                min={4}
                max={28}
                step={4}
                value={gutter()}
                onChange={(v) => gutter.set(Array.isArray(v) ? (v[0] ?? 12) : v)}
              />
              <Masonry
                columns={3}
                gutter={gutter()}
                items={subset}
                itemRender={(info) => (
                  <View
                    style={{
                      height: info.height ?? 90,
                      borderRadius: token().borderRadius,
                      borderWidth: token().lineWidth,
                      borderColor: token().colorBorderSecondary,
                      backgroundColor: token().colorFillQuaternary,
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 10,
                    }}
                  >
                    <Text style={{ fontSize: 13, fontWeight: "600", color: token().colorTextHeading }}>
                      {info.data.title}
                    </Text>
                  </View>
                )}
              />
            </View>
          );
        },
      },
    ],
    api: [
      { name: "items", description: { zh: "瀑布流数据源", en: "Masonry item definitions" }, type: "MasonryItemType<T>[]", defaultValue: "[]" },
      { name: "columns", description: { zh: "列数，支持响应式对象", en: "Column count or breakpoint map" }, type: "number | Partial<Record<Breakpoint, number>>", defaultValue: "3" },
      { name: "gutter", description: { zh: "水平与垂直间距", en: "Horizontal and vertical spacing" }, type: "Gutter | [Gutter, Gutter]", defaultValue: "0" },
      { name: "itemRender", description: { zh: "自定义条目渲染函数", en: "Custom renderer for each item" }, type: "(info) => JSX.Element", defaultValue: "-" },
      { name: "fresh", description: { zh: "是否始终重新测量动态高度", en: "Always re-measure changing heights" }, type: "boolean", defaultValue: "false" },
    ],
    events: [
      { name: "onLayoutChange", description: { zh: "条目列分配变化时触发", en: "Fired when column placement updates" }, type: "(sortInfo: Array<{ key: MasonryKey; column: number }>) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "瀑布流根容器", en: "Root masonry wrapper" } },
      { name: "item", description: { zh: "单个瀑布流元素节点", en: "Individual item wrapper" } },
    ],
  },
  {
    name: "space",
    title: "Space",
    subtitle: "间距",
    category: "layout",
    badge: "Consistent spacing",
    description: {
      zh: "设置组件之间的间距，并附带 Space.Compact 用于紧凑无缝拼接组合控件。",
      en: "Set consistent gaps between components, plus Space.Compact for joined controls.",
    },
    whenToUse: {
      zh: [
        "避免组件紧贴在一起，拉开统一的水平或垂直空间。",
        "使用 Space.Compact 将多个按钮或前缀/后缀无缝连接。",
      ],
      en: [
        "Prevent adjacent components from touching with uniform spacing.",
        "Join buttons or addons seamlessly using Space.Compact.",
      ],
    },
    demos: [
      {
        id: "space-basic-size",
        title: { zh: "基础间距与自定义大小", en: "Basic & Size Control" },
        description: {
          zh: "通过 Slider 或预设值（small / middle / large）动态调节相邻元素间距。",
          en: "Adjust spacing via presets or numeric Slider values.",
        },
        code: `import { Button, Space } from "nui";

<Space size={size()}>
  <Button type="primary">Primary</Button>
  <Button>Default</Button>
  <Button type="dashed">Dashed</Button>
</Space>`,
        render: () => {
          const { token } = useToken();
          const size = signal(12);
          return (
            <View style={{ gap: 12 }}>
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("间距大小:", "Space size:")} ${size()}px`}
              </Text>
              <Slider
                min={0}
                max={32}
                step={4}
                value={size()}
                onChange={(v) => size.set(Array.isArray(v) ? (v[0] ?? 8) : v)}
              />
              <Space wrap size={size()}>
                <Button type="primary">Primary</Button>
                <Button>Default</Button>
                <Button type="dashed">Dashed</Button>
                <Button type="link">Link</Button>
              </Space>
            </View>
          );
        },
      },
      {
        id: "space-align-separator",
        title: { zh: "对齐、垂直方向与分隔符", en: "Align, Vertical & Separator" },
        description: {
          zh: "使用 vertical 切换堆叠方向，使用 separator 在子元素之间自动插入分隔线。",
          en: "Stack vertically with vertical and insert custom separators between items.",
        },
        code: `import { Divider, Space } from "nui";

<Space separator={<Divider vertical />}>
  <Text>Overview</Text>
  <Text>Guide</Text>
  <Text>Changelog</Text>
</Space>`,
        render: () => {
          const { token } = useToken();
          const align = signal<SpaceAlign>("center");
          return (
            <View style={{ gap: 14 }}>
              <Segmented
                size="small"
                value={align()}
                options={["start", "center", "end"]}
                onChange={(v) => align.set(v as SpaceAlign)}
              />
              <Space align={align()} size="small">
                <Button type="primary" size="small">Btn</Button>
                <View style={{ padding: 14, backgroundColor: token().colorFillTertiary, borderRadius: 6 }}>
                  <Text style={{ fontSize: 12, color: token().colorText }}>Tall Block</Text>
                </View>
                <Tag color="blue">Tag</Tag>
              </Space>
              <Space separator={<Divider vertical />}>
                <Text style={{ fontSize: 13, color: token().colorPrimary }}>{t("概览", "Overview")}</Text>
                <Text style={{ fontSize: 13, color: token().colorPrimary }}>{t("指南", "Guide")}</Text>
                <Text style={{ fontSize: 13, color: token().colorPrimary }}>{t("更新日志", "Changelog")}</Text>
              </Space>
            </View>
          );
        },
      },
      {
        id: "space-compact",
        title: { zh: "紧凑组合 Space.Compact", en: "Compact Group" },
        description: {
          zh: "通过 Space.Compact 与 Space.Addon 将多个按钮或标签无缝拼接在一起。",
          en: "Merge adjacent controls and addons seamlessly with Space.Compact.",
        },
        code: `import { Button, Space } from "nui";

<Space.Compact>
  <Button>Left</Button>
  <Button>Middle</Button>
  <Button type="primary">Right</Button>
</Space.Compact>
<Space.Compact>
  <Space.Addon>https://</Space.Addon>
  <Button>antdv-next.com</Button>
</Space.Compact>`,
        render: () => (
          <View style={{ gap: 12 }}>
            <Space.Compact>
              <Button>{t("左侧", "Left")}</Button>
              <Button>{t("中间", "Middle")}</Button>
              <Button type="primary">{t("右侧", "Right")}</Button>
            </Space.Compact>
            <Space.Compact>
              <Space.Addon>https://</Space.Addon>
              <Button onClick={() => message.info("antdv-next.com")}>antdv-next.com</Button>
              <Space.Addon>.cn</Space.Addon>
            </Space.Compact>
          </View>
        ),
      },
    ],
    api: [
      { name: "size", description: { zh: "间距大小", en: "Gap size preset or pixels" }, type: "'small' | 'middle' | 'large' | number | [SpaceSize, SpaceSize]", defaultValue: "'small'" },
      { name: "orientation", description: { zh: "间距方向", en: "Layout orientation" }, type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'" },
      { name: "vertical", description: { zh: "是否垂直排列快捷属性", en: "Shorthand for vertical layout" }, type: "boolean", defaultValue: "false" },
      { name: "align", description: { zh: "交叉轴对齐方式", en: "Cross-axis alignment" }, type: "'start' | 'end' | 'center' | 'baseline' | 'stretch'", defaultValue: "-" },
      { name: "wrap", description: { zh: "是否自动换行", en: "Wrap items onto multiple lines" }, type: "boolean", defaultValue: "false" },
      { name: "separator", description: { zh: "自定义分隔符", en: "Element rendered between items" }, type: "JSX.Element", defaultValue: "-" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器节点", en: "Root space wrapper" } },
      { name: "item", description: { zh: "单个子项包裹层", en: "Wrapped item container" } },
      { name: "separator", description: { zh: "分隔符节点", en: "Separator wrapper" } },
    ],
  },
  {
    name: "splitter",
    title: "Splitter",
    subtitle: "分隔面板",
    category: "layout",
    badge: "Resizable panels",
    description: {
      zh: "通过拖拽分隔条自由调整相邻面板尺寸，支持水平、垂直、嵌套与折叠按钮。",
      en: "Freely resize adjacent panels by dragging dividers, with nesting and collapsible support.",
    },
    whenToUse: {
      zh: [
        "IDE、邮件客户端、分栏预览器等需要用户自主调节区域比例的场景。",
        "需要在多面板之间提供快捷折叠与最小/最大尺寸约束时使用。",
      ],
      en: [
        "IDEs, split-pane editors, and preview workspaces where users resize panels.",
        "When enforcing min/max bounds or one-click collapsible panels.",
      ],
    },
    demos: [
      {
        id: "splitter-basic",
        title: { zh: "基础水平分隔面板", en: "Basic Horizontal Splitter" },
        description: {
          zh: "拖拽中间分隔条调整左右面板宽度，下方实时显示当前像素尺寸。",
          en: "Drag the divider bar to resize panels and inspect live widths.",
        },
        span: 2,
        code: `import { Splitter } from "nui";

<Splitter style={{ height: 150 }} onResize={(s) => sizes.set(s)}>
  <Splitter.Panel defaultSize="40%" min="20%" max="75%">First</Splitter.Panel>
  <Splitter.Panel>Second</Splitter.Panel>
</Splitter>`,
        render: () => {
          const { token } = useToken();
          const sizes = signal<number[]>([]);
          return (
            <View style={{ gap: 8 }}>
              <Splitter
                onResize={(s) => sizes.set(s)}
                style={{
                  height: 140,
                  borderWidth: token().lineWidth,
                  borderColor: token().colorBorderSecondary,
                  borderRadius: token().borderRadius,
                  overflow: "hidden",
                }}
              >
                <Splitter.Panel defaultSize="40%" min="20%" max="75%">
                  <View style={{ flex: 1, backgroundColor: token().colorPrimaryBg, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ color: token().colorPrimary, fontWeight: "600", fontSize: 13 }}>
                      {t("左侧面板（拖拽调整）", "Left Panel (Drag bar)")}
                    </Text>
                  </View>
                </Splitter.Panel>
                <Splitter.Panel>
                  <View style={{ flex: 1, backgroundColor: token().colorBgContainer, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ color: token().colorText, fontSize: 13 }}>
                      {t("右侧面板", "Right Panel")}
                    </Text>
                  </View>
                </Splitter.Panel>
              </Splitter>
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {sizes().length > 0
                  ? `${t("当前尺寸：", "Sizes: ")}${sizes().map((n) => `${Math.round(n)}px`).join(" / ")}`
                  : t("提示：左右拖动分隔条实时更新尺寸", "Tip: drag the splitter bar to resize")}
              </Text>
            </View>
          );
        },
      },
      {
        id: "splitter-nested",
        title: { zh: "嵌套组合与垂直分割", en: "Nested & Vertical" },
        description: {
          zh: "在面板内部嵌套 vertical 方向 Splitter 构建多窗格工作区。",
          en: "Nest vertical Splitter inside horizontal panels for multi-pane layouts.",
        },
        span: 2,
        code: `import { Splitter } from "nui";

<Splitter style={{ height: 210 }}>
  <Splitter.Panel defaultSize="35%">Sidebar</Splitter.Panel>
  <Splitter.Panel>
    <Splitter vertical>
      <Splitter.Panel defaultSize="55%">Editor</Splitter.Panel>
      <Splitter.Panel>Console</Splitter.Panel>
    </Splitter>
  </Splitter.Panel>
</Splitter>`,
        render: () => {
          const { token } = useToken();
          return (
            <Splitter
              style={{
                height: 200,
                borderWidth: token().lineWidth,
                borderColor: token().colorBorderSecondary,
                borderRadius: token().borderRadius,
                overflow: "hidden",
              }}
            >
              <Splitter.Panel defaultSize="35%" min="20%">
                <View style={{ flex: 1, backgroundColor: token().colorFillQuaternary, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 13, fontWeight: "600", color: token().colorTextHeading }}>Explorer</Text>
                </View>
              </Splitter.Panel>
              <Splitter.Panel>
                <Splitter vertical>
                  <Splitter.Panel defaultSize="55%" min="25%">
                    <View style={{ flex: 1, backgroundColor: token().colorBgContainer, alignItems: "center", justifyContent: "center" }}>
                      <Text style={{ fontSize: 13, color: token().colorText }}>Editor</Text>
                    </View>
                  </Splitter.Panel>
                  <Splitter.Panel>
                    <View style={{ flex: 1, backgroundColor: token().colorFillTertiary, alignItems: "center", justifyContent: "center" }}>
                      <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>Console</Text>
                    </View>
                  </Splitter.Panel>
                </Splitter>
              </Splitter.Panel>
            </Splitter>
          );
        },
      },
      {
        id: "splitter-collapsible-lazy",
        title: { zh: "可折叠与延迟更新模式", en: "Collapsible & Lazy" },
        description: {
          zh: "设置 collapsible 显示一键收起按钮，设置 lazy 仅在拖拽结束时提交尺寸。",
          en: "Enable collapsible buttons and lazy resize commit for heavy panel content.",
        },
        span: 2,
        code: `import { Splitter } from "nui";

<Splitter lazy style={{ height: 140 }}>
  <Splitter.Panel collapsible defaultSize="45%" min="20%">Collapsible A</Splitter.Panel>
  <Splitter.Panel collapsible>Collapsible B</Splitter.Panel>
</Splitter>`,
        render: () => {
          const { token } = useToken();
          const lastCommit = signal<string>("");
          return (
            <View style={{ gap: 8 }}>
              <Splitter
                lazy
                onResizeEnd={(s) =>
                  lastCommit.set(s.map((v) => `${Math.round(v)}px`).join(" / "))
                }
                style={{
                  height: 136,
                  borderWidth: token().lineWidth,
                  borderColor: token().colorBorderSecondary,
                  borderRadius: token().borderRadius,
                  overflow: "hidden",
                }}
              >
                <Splitter.Panel collapsible defaultSize="45%" min="20%">
                  <View style={{ flex: 1, backgroundColor: token().colorSuccessBg, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 13, color: token().colorSuccess, fontWeight: "600" }}>
                      {t("可折叠面板 A", "Collapsible A")}
                    </Text>
                  </View>
                </Splitter.Panel>
                <Splitter.Panel collapsible>
                  <View style={{ flex: 1, backgroundColor: token().colorBgContainer, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 13, color: token().colorText }}>
                      {t("可折叠面板 B (Lazy)", "Collapsible B (Lazy)")}
                    </Text>
                  </View>
                </Splitter.Panel>
              </Splitter>
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {lastCommit()
                  ? `${t("松开后提交尺寸：", "Committed on drag end: ")}${lastCommit()}`
                  : t("点击分隔条按钮折叠面板，或拖拽查看 Lazy 预览条", "Click divider arrows to collapse or drag in lazy mode")}
              </Text>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "orientation", description: { zh: "面板排布方向", en: "Split direction" }, type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'" },
      { name: "lazy", description: { zh: "延迟渲染模式，松手后更新尺寸", en: "Commit size only on drag end" }, type: "boolean", defaultValue: "false" },
      { name: "Panel.defaultSize", description: { zh: "面板初始尺寸", en: "Initial panel size (px or %)" }, type: "number | string", defaultValue: "-" },
      { name: "Panel.min / max", description: { zh: "面板最小/最大尺寸约束", en: "Min/max panel size limits" }, type: "number | string", defaultValue: "-" },
      { name: "Panel.collapsible", description: { zh: "是否显示折叠触发按钮", en: "Allow collapsing the panel" }, type: "boolean | { start?: boolean; end?: boolean }", defaultValue: "false" },
      { name: "Panel.resizable", description: { zh: "是否允许拖拽调整尺寸", en: "Allow resizing via drag bar" }, type: "boolean", defaultValue: "true" },
    ],
    events: [
      { name: "onResize", description: { zh: "拖拽过程中尺寸变化回调", en: "Fired continuously during drag" }, type: "(sizes: number[]) => void" },
      { name: "onResizeEnd", description: { zh: "拖拽结束时回调", en: "Fired when dragging completes" }, type: "(sizes: number[]) => void" },
      { name: "onCollapse", description: { zh: "折叠状态变化时回调", en: "Fired when panels collapse/expand" }, type: "(collapsed: boolean[], sizes: number[]) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "分隔器根容器", en: "Root splitter container" } },
      { name: "panel", description: { zh: "面板容器节点", en: "Individual panel container" } },
    ],
  },
];
