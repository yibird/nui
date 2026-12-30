import { computed, Image, Scroll, signal, Text, View } from "nsh";
import type { JSX } from "nsh";
import {
  Breadcrumb,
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

const MASONRY_BASIC_HEIGHTS = [150, 50, 90, 70, 110, 150, 130, 80, 50, 90, 100, 150, 60, 50, 80];

function makeMasonryArtworkUri(label: string, w: number, h: number, bgA: string, bgB: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bgA}"/><stop offset="100%" stop-color="${bgB}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${Math.round(w * 0.78)}" cy="${Math.round(h * 0.28)}" r="${Math.round(Math.min(w, h) * 0.18)}" fill="rgba(255,255,255,0.22)"/><circle cx="${Math.round(w * 0.22)}" cy="${Math.round(h * 0.76)}" r="${Math.round(Math.min(w, h) * 0.24)}" fill="rgba(255,255,255,0.12)"/><text x="${Math.round(w * 0.5)}" y="${Math.round(h * 0.54)}" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="16" font-weight="600">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const MASONRY_BASIC_COVER_URL = "https://images.unsplash.com/photo-1491961865842-98f7befd1a60?w=523&auto=format";

const MASONRY_IMAGE_LIST: Array<{ src: string; ratio: number }> = [
  { src: "https://images.unsplash.com/photo-1510001618818-4b4e3d86bf0f?w=523&auto=format", ratio: 523 / 349 },
  { src: "https://images.unsplash.com/photo-1507513319174-e556268bb244?w=523&auto=format", ratio: 523 / 785 },
  { src: "https://images.unsplash.com/photo-1474181487882-5abf3f0ba6c2?w=523&auto=format", ratio: 523 / 349 },
  { src: "https://images.unsplash.com/photo-1492778297155-7be4c83960c7?w=523&auto=format", ratio: 523 / 349 },
  { src: "https://images.unsplash.com/photo-1508062878650-88b52897f298?w=523&auto=format", ratio: 523 / 930 },
  { src: "https://images.unsplash.com/photo-1506158278516-d720e72406fc?w=523&auto=format", ratio: 523 / 785 },
  { src: "https://images.unsplash.com/photo-1552203274-e3c7bd771d26?w=523&auto=format", ratio: 523 / 349 },
  { src: "https://images.unsplash.com/photo-1528163186890-de9b86b54b51?w=523&auto=format", ratio: 523 / 349 },
  { src: "https://images.unsplash.com/photo-1727423304224-6d2fd99b864c?w=523&auto=format", ratio: 523 / 294 },
  { src: "https://images.unsplash.com/photo-1675090391405-432434e23595?w=523&auto=format", ratio: 523 / 349 },
  { src: "https://images.unsplash.com/photo-1554196967-97a8602084d9?w=523&auto=format", ratio: 523 / 697 },
  { src: "https://images.unsplash.com/photo-1491961865842-98f7befd1a60?w=523&auto=format", ratio: 523 / 349 },
  { src: "https://images.unsplash.com/photo-1721728613411-d56d2ddda959?w=523&auto=format", ratio: 523 / 732 },
  { src: "https://images.unsplash.com/photo-1731901245099-20ac7f85dbaa?w=523&auto=format", ratio: 523 / 784 },
  { src: "https://images.unsplash.com/photo-1617694455303-59af55af7e58?w=523&auto=format", ratio: 523 / 349 },
  { src: "https://images.unsplash.com/photo-1709198165282-1dab551df890?w=523&auto=format", ratio: 523 / 349 },
];

function MasonryPhotoTile(props: { src: string; initialRatio?: number; index: number }): JSX.Element {
  const { token } = useToken();
  const ratio = signal(props.initialRatio ?? 1);
  const failed = signal(false);
  const fallbackPalette = [
    ["#1677ff", "#69b1ff"],
    ["#00b96b", "#5cdbd3"],
    ["#fa541c", "#ffbb96"],
    ["#722ed1", "#b37feb"],
  ];
  const pair = fallbackPalette[props.index % fallbackPalette.length]!;
  return (
    <View
      style={{
        width: "100%",
        borderRadius: token().borderRadius,
        overflow: "hidden",
        backgroundColor: token().colorFillQuaternary,
      }}
    >
      <Image
        src={failed() ? makeMasonryArtworkUri(`Photo ${props.index + 1}`, 240, 180 + (props.index % 3) * 40, pair[0]!, pair[1]!) : props.src}
        onLoad={(e) => {
          if (!failed() && e.size.width > 0 && e.size.height > 0) {
            ratio.set(e.size.width / e.size.height);
          }
        }}
        onError={() => failed.set(true)}
        style={{
          width: "100%",
          aspectRatio: ratio(),
          objectFit: "cover",
        }}
      />
    </View>
  );
}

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
                value={justify()}
                options={["start", "center", "end", "space-between"]}
                onChange={(v) => justify.set(v as RowJustify)}
              />
              <Segmented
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
      {
        id: "grid-order",
        title: { zh: "栅格排序 Order", en: "Grid Order" },
        description: {
          zh: "通过 Col 的 order 属性改变列的视觉排列顺序。",
          en: "Reorder columns visually using Col order.",
        },
        code: `import { Col, Row } from "nui";

<Row gutter={8}>
  <Col span={6} order={4}>1 col-order-4</Col>
  <Col span={6} order={3}>2 col-order-3</Col>
  <Col span={6} order={2}>3 col-order-2</Col>
  <Col span={6} order={1}>4 col-order-1</Col>
</Row>`,
        render: () => {
          const { token } = useToken();
          const itemBox = (bg: string) => ({
            paddingVertical: 10,
            borderRadius: token().borderRadiusSM,
            backgroundColor: bg,
            alignItems: "center" as const,
          });
          return (
            <Row gutter={8}>
              <Col span={6} order={4}>
                <View style={itemBox(token().colorPrimary)}><Text style={{ color: "#fff", fontSize: 12 }}>1 order-4</Text></View>
              </Col>
              <Col span={6} order={3}>
                <View style={itemBox(token().colorPrimaryHover)}><Text style={{ color: "#fff", fontSize: 12 }}>2 order-3</Text></View>
              </Col>
              <Col span={6} order={2}>
                <View style={itemBox(token().colorPrimary)}><Text style={{ color: "#fff", fontSize: 12 }}>3 order-2</Text></View>
              </Col>
              <Col span={6} order={1}>
                <View style={itemBox(token().colorPrimaryHover)}><Text style={{ color: "#fff", fontSize: 12 }}>4 order-1</Text></View>
              </Col>
            </Row>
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
        title: { zh: "基本结构", en: "Basic Structure" },
        description: {
          zh: "经典的页面布局。包含上中下、侧边栏左置、侧边栏右置及通高侧边栏四种常见结构。",
          en: "Classic page layouts: Header-Content-Footer, Header-Sider-Footer (left/right), and full-height Sider.",
        },
        span: 2,
        code: `import { Flex, Layout } from "nui";

// 1. Header / Content / Footer
<Layout>
  <Layout.Header style={{ backgroundColor: "#4096ff" }}>Header</Layout.Header>
  <Layout.Content style={{ backgroundColor: "#0958d9", minHeight: 100 }}>Content</Layout.Content>
  <Layout.Footer style={{ backgroundColor: "#4096ff" }}>Footer</Layout.Footer>
</Layout>

// 2. Header / Sider + Content / Footer
<Layout>
  <Layout.Header style={{ backgroundColor: "#4096ff" }}>Header</Layout.Header>
  <Layout hasSider>
    <Layout.Sider width="25%" style={{ backgroundColor: "#1677ff" }}>Sider</Layout.Sider>
    <Layout.Content style={{ backgroundColor: "#0958d9" }}>Content</Layout.Content>
  </Layout>
  <Layout.Footer style={{ backgroundColor: "#4096ff" }}>Footer</Layout.Footer>
</Layout>

// 3. Header / Content + Sider / Footer
<Layout>
  <Layout.Header style={{ backgroundColor: "#4096ff" }}>Header</Layout.Header>
  <Layout hasSider>
    <Layout.Content style={{ backgroundColor: "#0958d9" }}>Content</Layout.Content>
    <Layout.Sider width="25%" style={{ backgroundColor: "#1677ff" }}>Sider</Layout.Sider>
  </Layout>
  <Layout.Footer style={{ backgroundColor: "#4096ff" }}>Footer</Layout.Footer>
</Layout>

// 4. Sider + Header / Content / Footer
<Layout hasSider>
  <Layout.Sider width="25%" style={{ backgroundColor: "#1677ff" }}>Sider</Layout.Sider>
  <Layout>
    <Layout.Header style={{ backgroundColor: "#4096ff" }}>Header</Layout.Header>
    <Layout.Content style={{ backgroundColor: "#0958d9" }}>Content</Layout.Content>
    <Layout.Footer style={{ backgroundColor: "#4096ff" }}>Footer</Layout.Footer>
  </Layout>
</Layout>`,
        render: () => {
          const textStyle = { color: "#ffffff", fontSize: 13 };
          const headerStyle = { height: 48, paddingHorizontal: 24, backgroundColor: "#4096ff", justifyContent: "center" as const };
          const siderStyle = { backgroundColor: "#1677ff", alignItems: "center" as const, justifyContent: "center" as const };
          const contentStyle = { minHeight: 96, backgroundColor: "#0958d9", alignItems: "center" as const, justifyContent: "center" as const };
          const footerStyle = { paddingVertical: 14, paddingHorizontal: 24, backgroundColor: "#4096ff", alignItems: "center" as const };
          const wrapStyle = { borderRadius: 8, overflow: "hidden" as const, flex: 1, minWidth: 260 };
          return (
            <View style={{ gap: 16 }}>
              <Flex gap={16} wrap>
                <Layout style={wrapStyle}>
                  <Layout.Header style={headerStyle}><Text style={textStyle}>Header</Text></Layout.Header>
                  <Layout.Content style={contentStyle}><Text style={textStyle}>Content</Text></Layout.Content>
                  <Layout.Footer style={footerStyle}><Text style={textStyle}>Footer</Text></Layout.Footer>
                </Layout>
                <Layout style={wrapStyle}>
                  <Layout.Header style={headerStyle}><Text style={textStyle}>Header</Text></Layout.Header>
                  <Layout hasSider>
                    <Layout.Sider width="25%" style={siderStyle}><Text style={textStyle}>Sider</Text></Layout.Sider>
                    <Layout.Content style={contentStyle}><Text style={textStyle}>Content</Text></Layout.Content>
                  </Layout>
                  <Layout.Footer style={footerStyle}><Text style={textStyle}>Footer</Text></Layout.Footer>
                </Layout>
              </Flex>
              <Flex gap={16} wrap>
                <Layout style={wrapStyle}>
                  <Layout.Header style={headerStyle}><Text style={textStyle}>Header</Text></Layout.Header>
                  <Layout hasSider>
                    <Layout.Content style={contentStyle}><Text style={textStyle}>Content</Text></Layout.Content>
                    <Layout.Sider width="25%" style={siderStyle}><Text style={textStyle}>Sider</Text></Layout.Sider>
                  </Layout>
                  <Layout.Footer style={footerStyle}><Text style={textStyle}>Footer</Text></Layout.Footer>
                </Layout>
                <Layout hasSider style={wrapStyle}>
                  <Layout.Sider width="25%" style={siderStyle}><Text style={textStyle}>Sider</Text></Layout.Sider>
                  <Layout>
                    <Layout.Header style={headerStyle}><Text style={textStyle}>Header</Text></Layout.Header>
                    <Layout.Content style={contentStyle}><Text style={textStyle}>Content</Text></Layout.Content>
                    <Layout.Footer style={footerStyle}><Text style={textStyle}>Footer</Text></Layout.Footer>
                  </Layout>
                </Layout>
              </Flex>
            </View>
          );
        },
      },
      {
        id: "layout-top",
        title: { zh: "上中下布局", en: "Header-Content-Footer" },
        description: {
          zh: "最基本的『上-中-下』布局。一般主导航放置于页面的顶端。",
          en: "The most basic header-content-footer layout with horizontal top navigation.",
        },
        span: 2,
        code: `import { Breadcrumb, Layout, Menu } from "nui";

<Layout>
  <Layout.Header style={{ gap: 20, paddingHorizontal: 24 }}>
    <View style={{ width: 96, height: 28, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.2)" }} />
    <Menu theme="dark" mode="horizontal" defaultSelectedKeys={["2"]} items={navItems} style={{ flex: 1 }} />
  </Layout.Header>
  <Layout.Content style={{ paddingHorizontal: 24 }}>
    <Breadcrumb items={[{ title: "Home" }, { title: "List" }, { title: "App" }]} style={{ marginVertical: 12 }} />
    <View style={{ padding: 20, minHeight: 140, borderRadius: 8, backgroundColor: token().colorBgContainer }}>
      Content
    </View>
  </Layout.Content>
  <Layout.Footer style={{ alignItems: "center" }}>Ant Design ©2026 Created by NUI</Layout.Footer>
</Layout>`,
        render: () => {
          const { token } = useToken();
          const selected = signal("2");
          const navItems: MenuProps["items"] = [
            { key: "1", label: "nav 1" },
            { key: "2", label: "nav 2" },
            { key: "3", label: "nav 3" },
          ];
          return (
            <Layout style={{ borderRadius: token().borderRadiusLG, overflow: "hidden", borderWidth: token().lineWidth, borderColor: token().colorBorderSecondary }}>
              <Layout.Header style={{ height: 56, paddingHorizontal: 24, gap: 20 }}>
                <View style={{ width: 96, height: 28, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.2)", flexShrink: 0 }} />
                <Menu
                  theme="dark"
                  mode="horizontal"
                  selectedKeys={[selected()]}
                  onSelect={(info) => selected.set(info.key)}
                  items={navItems}
                  style={{ flex: 1, backgroundColor: "transparent" }}
                />
              </Layout.Header>
              <Layout.Content style={{ paddingHorizontal: 24 }}>
                <Breadcrumb
                  style={{ marginVertical: 12 }}
                  items={[{ title: "Home" }, { title: "List" }, { title: "App" }]}
                />
                <View style={{ padding: 20, minHeight: 140, borderRadius: token().borderRadiusLG, backgroundColor: token().colorBgContainer }}>
                  <Text style={{ fontSize: 13, color: token().colorText }}>{`Content (nav ${selected()})`}</Text>
                </View>
              </Layout.Content>
              <Layout.Footer style={{ paddingVertical: 14, alignItems: "center" }}>
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>Ant Design ©2026 Created by NUI</Text>
              </Layout.Footer>
            </Layout>
          );
        },
      },
      {
        id: "layout-top-side",
        title: { zh: "顶部-侧边布局", en: "Header-Sider-2" },
        description: {
          zh: "拥有顶部导航及侧边栏的页面，多用于展示类网站。",
          en: "Both top navigation and an inner sidebar inside the padded content container.",
        },
        span: 2,
        code: `import { Breadcrumb, Layout, Menu } from "nui";

<Layout>
  <Layout.Header>...</Layout.Header>
  <Layout.Content style={{ paddingHorizontal: 24 }}>
    <Breadcrumb items={[{ title: "Home" }, { title: "List" }, { title: "App" }]} />
    <Layout hasSider style={{ paddingVertical: 12, borderRadius: 8, backgroundColor: token().colorBgContainer }}>
      <Layout.Sider theme="light" width={180}>
        <Menu mode="inline" defaultSelectedKeys={["1"]} defaultOpenKeys={["sub1"]} items={sideItems} />
      </Layout.Sider>
      <Layout.Content style={{ paddingHorizontal: 20, minHeight: 160 }}>Content</Layout.Content>
    </Layout>
  </Layout.Content>
  <Layout.Footer style={{ alignItems: "center" }}>Ant Design ©2026 Created by NUI</Layout.Footer>
</Layout>`,
        render: () => {
          const { token } = useToken();
          const selected = signal("1");
          const topItems: MenuProps["items"] = [
            { key: "t1", label: "nav 1" },
            { key: "t2", label: "nav 2" },
            { key: "t3", label: "nav 3" },
          ];
          const sideItems: MenuProps["items"] = [
            {
              key: "sub1",
              label: "subnav 1",
              icon: <Icon name="user" size={14} />,
              children: [
                { key: "1", label: "option 1" },
                { key: "2", label: "option 2" },
              ],
            },
            {
              key: "sub2",
              label: "subnav 2",
              icon: <Icon name="laptop" size={14} />,
              children: [
                { key: "3", label: "option 3" },
                { key: "4", label: "option 4" },
              ],
            },
          ];
          return (
            <Layout style={{ borderRadius: token().borderRadiusLG, overflow: "hidden", borderWidth: token().lineWidth, borderColor: token().colorBorderSecondary }}>
              <Layout.Header style={{ height: 56, paddingHorizontal: 24, gap: 20 }}>
                <View style={{ width: 96, height: 28, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.2)", flexShrink: 0 }} />
                <Menu theme="dark" mode="horizontal" defaultSelectedKeys={["t2"]} items={topItems} style={{ flex: 1, backgroundColor: "transparent" }} />
              </Layout.Header>
              <Layout.Content style={{ paddingHorizontal: 24 }}>
                <Breadcrumb style={{ marginVertical: 12 }} items={[{ title: "Home" }, { title: "List" }, { title: "App" }]} />
                <Layout hasSider style={{ paddingVertical: 12, borderRadius: token().borderRadiusLG, backgroundColor: token().colorBgContainer }}>
                  <Layout.Sider theme="light" width={180}>
                    <Menu
                      mode="inline"
                      defaultOpenKeys={["sub1"]}
                      selectedKeys={[selected()]}
                      onSelect={(info) => selected.set(info.key)}
                      items={sideItems}
                    />
                  </Layout.Sider>
                  <Layout.Content style={{ paddingHorizontal: 20, paddingVertical: 8, minHeight: 160 }}>
                    <Text style={{ fontSize: 13, color: token().colorText }}>{`Content (option ${selected()})`}</Text>
                  </Layout.Content>
                </Layout>
              </Layout.Content>
              <Layout.Footer style={{ paddingVertical: 14, alignItems: "center" }}>
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>Ant Design ©2026 Created by NUI</Text>
              </Layout.Footer>
            </Layout>
          );
        },
      },
      {
        id: "layout-top-side-2",
        title: { zh: "顶部-侧边布局-通栏", en: "Header-Sider" },
        description: {
          zh: "同样拥有顶部导航及侧边栏，区别是两边未留边距，多用于应用型的网站。",
          en: "Full-bleed top navigation paired with a flush light sidebar for workspace apps.",
        },
        span: 2,
        code: `import { Breadcrumb, Layout, Menu } from "nui";

<Layout>
  <Layout.Header>...</Layout.Header>
  <Layout hasSider>
    <Layout.Sider theme="light" width={180}>
      <Menu mode="inline" defaultOpenKeys={["sub1"]} items={sideItems} />
    </Layout.Sider>
    <Layout style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
      <Breadcrumb items={[{ title: "Home" }, { title: "List" }, { title: "App" }]} />
      <Layout.Content style={{ padding: 20, minHeight: 160, borderRadius: 8, backgroundColor: token().colorBgContainer }}>
        Content
      </Layout.Content>
    </Layout>
  </Layout>
</Layout>`,
        render: () => {
          const { token } = useToken();
          const selected = signal("1");
          const topItems: MenuProps["items"] = [
            { key: "t1", label: "nav 1" },
            { key: "t2", label: "nav 2" },
            { key: "t3", label: "nav 3" },
          ];
          const sideItems: MenuProps["items"] = [
            {
              key: "sub1",
              label: "subnav 1",
              icon: <Icon name="user" size={14} />,
              children: [
                { key: "1", label: "option 1" },
                { key: "2", label: "option 2" },
              ],
            },
            {
              key: "sub2",
              label: "subnav 2",
              icon: <Icon name="notification" size={14} />,
              children: [
                { key: "3", label: "option 3" },
                { key: "4", label: "option 4" },
              ],
            },
          ];
          return (
            <Layout style={{ borderRadius: token().borderRadiusLG, overflow: "hidden", borderWidth: token().lineWidth, borderColor: token().colorBorderSecondary }}>
              <Layout.Header style={{ height: 56, paddingHorizontal: 24, gap: 20 }}>
                <View style={{ width: 96, height: 28, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.2)", flexShrink: 0 }} />
                <Menu theme="dark" mode="horizontal" defaultSelectedKeys={["t2"]} items={topItems} style={{ flex: 1, backgroundColor: "transparent" }} />
              </Layout.Header>
              <Layout hasSider>
                <Layout.Sider theme="light" width={180}>
                  <Menu
                    mode="inline"
                    defaultOpenKeys={["sub1"]}
                    selectedKeys={[selected()]}
                    onSelect={(info) => selected.set(info.key)}
                    items={sideItems}
                  />
                </Layout.Sider>
                <Layout style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
                  <Breadcrumb style={{ marginVertical: 12 }} items={[{ title: "Home" }, { title: "List" }, { title: "App" }]} />
                  <Layout.Content style={{ padding: 20, minHeight: 160, borderRadius: token().borderRadiusLG, backgroundColor: token().colorBgContainer }}>
                    <Text style={{ fontSize: 13, color: token().colorText }}>{`Content (option ${selected()})`}</Text>
                  </Layout.Content>
                </Layout>
              </Layout>
            </Layout>
          );
        },
      },
      {
        id: "layout-side",
        title: { zh: "侧边布局", en: "Sider" },
        description: {
          zh: "侧边两列式布局。页面横向空间有限时，侧边导航可收起，底部触发器带平滑宽度过渡动画。",
          en: "Collapsible dark sidebar with logo placeholder, nested submenus, breadcrumb, and smooth 200ms width transition.",
        },
        span: 2,
        code: `import { signal } from "nsh";
import { Breadcrumb, Icon, Layout, Menu } from "nui";

const collapsed = signal(false);

<Layout hasSider style={{ height: 320 }}>
  <Layout.Sider
    collapsible
    collapsed={collapsed()}
    onCollapse={(val) => collapsed.set(val)}
    width={200}
    collapsedWidth={80}
  >
    <View style={{ height: 32, margin: 16, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.2)" }} />
    <Menu theme="dark" mode="inline" defaultSelectedKeys={["1"]} items={items} />
  </Layout.Sider>
  <Layout>
    <Layout.Header style={{ backgroundColor: token().colorBgContainer }} />
    <Layout.Content style={{ paddingHorizontal: 16 }}>
      <Breadcrumb items={[{ title: "User" }, { title: "Bill" }]} style={{ marginVertical: 12 }} />
      <View style={{ padding: 20, flex: 1, borderRadius: 8, backgroundColor: token().colorBgContainer }}>
        Bill is a cat.
      </View>
    </Layout.Content>
    <Layout.Footer style={{ alignItems: "center" }}>Ant Design ©2026 Created by NUI</Layout.Footer>
  </Layout>
</Layout>`,
        render: () => {
          const { token } = useToken();
          const collapsed = signal(false);
          const selected = signal("1");
          const items: MenuProps["items"] = [
            { key: "1", label: "Option 1", icon: <Icon name="pie-chart" size={14} /> },
            { key: "2", label: "Option 2", icon: <Icon name="laptop" size={14} /> },
            {
              key: "sub1",
              label: "User",
              icon: <Icon name="user" size={14} />,
              children: [
                { key: "3", label: "Tom" },
                { key: "4", label: "Bill" },
                { key: "5", label: "Alex" },
              ],
            },
            {
              key: "sub2",
              label: "Team",
              icon: <Icon name="team" size={14} />,
              children: [
                { key: "6", label: "Team 1" },
                { key: "8", label: "Team 2" },
              ],
            },
            { key: "9", label: "Files", icon: <Icon name="file" size={14} /> },
          ];
          return (
            <Layout
              hasSider
              style={{
                height: 320,
                borderRadius: token().borderRadiusLG,
                overflow: "hidden",
                borderWidth: token().lineWidth,
                borderColor: token().colorBorderSecondary,
              }}
            >
              <Layout.Sider
                collapsible
                collapsed={collapsed()}
                onCollapse={(val) => collapsed.set(val)}
                width={200}
                collapsedWidth={80}
              >
                <View style={{ height: 32, margin: 12, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.2)" }} />
                <Menu
                  theme="dark"
                  mode="inline"
                  selectedKeys={[selected()]}
                  onSelect={(info) => selected.set(info.key)}
                  items={items}
                />
              </Layout.Sider>
              <Layout>
                <Layout.Header style={{ height: 48, paddingHorizontal: 16, backgroundColor: token().colorBgContainer }} />
                <Layout.Content style={{ paddingHorizontal: 16 }}>
                  <Breadcrumb style={{ marginVertical: 12 }} items={[{ title: "User" }, { title: "Bill" }]} />
                  <View style={{ padding: 20, flex: 1, borderRadius: token().borderRadiusLG, backgroundColor: token().colorBgContainer }}>
                    <Text style={{ fontSize: 13, color: token().colorText }}>
                      {`Bill is a cat. (${t("当前选中：", "Selected: ")}${selected()})`}
                    </Text>
                  </View>
                </Layout.Content>
                <Layout.Footer style={{ paddingVertical: 12, alignItems: "center" }}>
                  <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>Ant Design ©2026 Created by NUI</Text>
                </Layout.Footer>
              </Layout>
            </Layout>
          );
        },
      },
      {
        id: "layout-custom-trigger",
        title: { zh: "自定义触发器", en: "Custom Trigger" },
        description: {
          zh: "要使用自定义触发器，可以设置 trigger={null} 来隐藏默认设定，并在 Header 中控制 collapsed。",
          en: "Hide the default bottom trigger with trigger={null} and control collapsed from the Header.",
        },
        span: 2,
        code: `import { signal } from "nsh";
import { Button, Icon, Layout, Menu } from "nui";

const collapsed = signal(false);

<Layout hasSider style={{ height: 240 }}>
  <Layout.Sider trigger={null} collapsible collapsed={collapsed()} width={200} collapsedWidth={80}>
    <View style={{ height: 32, margin: 16, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.2)" }} />
    <Menu theme="dark" mode="inline" defaultSelectedKeys={["1"]} items={items} />
  </Layout.Sider>
  <Layout>
    <Layout.Header style={{ paddingHorizontal: 0, backgroundColor: token().colorBgContainer }}>
      <Button
        type="text"
        icon={<Icon name={collapsed() ? "menu-unfold" : "menu-fold"} size={16} />}
        onClick={() => collapsed.update((v) => !v)}
        style={{ width: 64, height: 64, borderRadius: 0 }}
      />
    </Layout.Header>
    <Layout.Content style={{ margin: 16, padding: 20, backgroundColor: token().colorBgContainer }}>
      Content
    </Layout.Content>
  </Layout>
</Layout>`,
        render: () => {
          const { token } = useToken();
          const collapsed = signal(false);
          const selected = signal("1");
          const items: MenuProps["items"] = [
            { key: "1", label: "nav 1", icon: <Icon name="user" size={14} /> },
            { key: "2", label: "nav 2", icon: <Icon name="video" size={14} /> },
            { key: "3", label: "nav 3", icon: <Icon name="upload" size={14} /> },
          ];
          return (
            <Layout
              hasSider
              style={{
                height: 240,
                borderRadius: token().borderRadiusLG,
                overflow: "hidden",
                borderWidth: token().lineWidth,
                borderColor: token().colorBorderSecondary,
              }}
            >
              <Layout.Sider trigger={null} collapsible collapsed={collapsed()} width={200} collapsedWidth={80}>
                <View style={{ height: 32, margin: 12, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.2)" }} />
                <Menu
                  theme="dark"
                  mode="inline"
                  selectedKeys={[selected()]}
                  onSelect={(info) => selected.set(info.key)}
                  items={items}
                />
              </Layout.Sider>
              <Layout>
                <Layout.Header
                  style={{
                    height: 64,
                    paddingHorizontal: 0,
                    backgroundColor: token().colorBgContainer,
                    borderBottomWidth: token().lineWidth,
                    borderColor: token().colorBorderSecondary,
                  }}
                >
                  <Button
                    type="text"
                    accessibilityLabel={collapsed() ? "Expand sidebar" : "Collapse sidebar"}
                    icon={<Icon name={collapsed() ? "menu-unfold" : "menu-fold"} size={16} />}
                    onClick={() => collapsed.update((v) => !v)}
                    style={{ width: 64, height: 64, borderRadius: 0 }}
                  />
                </Layout.Header>
                <Layout.Content
                  style={{
                    margin: 16,
                    padding: 20,
                    borderRadius: token().borderRadiusLG,
                    backgroundColor: token().colorBgContainer,
                  }}
                >
                  <Text style={{ fontSize: 13, color: token().colorText }}>
                    {t("点击左上角自定义触发器切换侧边栏展开/收起。", "Click the header trigger button to toggle the sidebar.")}
                  </Text>
                </Layout.Content>
              </Layout>
            </Layout>
          );
        },
      },
      {
        id: "layout-collapsible-overlay",
        title: { zh: "折叠覆盖布局", en: "Collapsible Overlay" },
        description: {
          zh: "结合 position: 'absolute' 与 collapsedWidth={0}，侧边栏展开时覆盖在内容之上而不挤压主区域宽度，右侧提供 40×40 浮动触发器。",
          en: "Absolute-positioned overlay Sider with collapsedWidth={0} and a 40x40 floating edge trigger so content width stays fixed.",
        },
        span: 2,
        code: `import { signal } from "nsh";
import { Layout, Menu } from "nui";

const collapsed = signal(true);

<Layout style={{ position: "relative", height: 260, overflow: "hidden" }}>
  <Layout.Sider
    collapsible
    collapsedWidth={0}
    collapsed={collapsed()}
    onCollapse={(c) => collapsed.set(c)}
    style={{ position: "absolute", top: 0, bottom: 0, left: 0, zIndex: 10 }}
  >
    <Menu theme="dark" mode="inline" items={items} />
  </Layout.Sider>
  <Layout>
    <Layout.Header style={{ backgroundColor: token().colorBgContainer, paddingHorizontal: 56 }}>
      Overlay Header
    </Layout.Header>
    <Layout.Content style={{ margin: 16, padding: 20, backgroundColor: token().colorBgContainer }}>
      Content keeps constant width.
    </Layout.Content>
  </Layout>
</Layout>`,
        render: () => {
          const { token } = useToken();
          const collapsed = signal(true);
          const selected = signal("1");
          const items: MenuProps["items"] = [
            { key: "1", label: "nav 1", icon: <Icon name="user" size={14} /> },
            { key: "2", label: "nav 2", icon: <Icon name="video" size={14} /> },
            { key: "3", label: "nav 3", icon: <Icon name="upload" size={14} /> },
          ];
          return (
            <Layout
              style={{
                position: "relative",
                height: 260,
                borderRadius: token().borderRadiusLG,
                overflow: "hidden",
                borderWidth: token().lineWidth,
                borderColor: token().colorBorderSecondary,
              }}
            >
              <Layout>
                <Layout.Header
                  style={{
                    height: 52,
                    paddingHorizontal: 56,
                    backgroundColor: token().colorBgContainer,
                    borderBottomWidth: token().lineWidth,
                    borderColor: token().colorBorderSecondary,
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: "600", color: token().colorTextHeading }}>
                    {t("折叠覆盖布局（内容宽度固定）", "Overlay Header (fixed content width)")}
                  </Text>
                </Layout.Header>
                <Layout.Content
                  style={{
                    margin: 16,
                    padding: 20,
                    borderRadius: token().borderRadiusLG,
                    backgroundColor: token().colorBgContainer,
                  }}
                >
                  <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                    {t(
                      "点击右侧边缘 40×40 浮动按钮，侧边栏将从左侧滑出覆盖在内容层上方，主内容宽度不会发生挤压。",
                      "Click the 40x40 floating trigger to slide the sidebar over content without squeezing width.",
                    )}
                  </Text>
                </Layout.Content>
              </Layout>
              <Layout.Sider
                collapsible
                collapsedWidth={0}
                width={200}
                collapsed={collapsed()}
                onCollapse={(c) => collapsed.set(c)}
                zeroWidthTriggerStyle={{ top: 6 }}
                style={{ position: "absolute", top: 0, bottom: 0, left: 0, zIndex: 10 }}
              >
                <View style={{ height: 32, margin: 12, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.2)" }} />
                <Menu
                  theme="dark"
                  mode="inline"
                  selectedKeys={[selected()]}
                  onSelect={(info) => selected.set(info.key)}
                  items={items}
                />
              </Layout.Sider>
            </Layout>
          );
        },
      },
      {
        id: "layout-responsive",
        title: { zh: "响应式布局", en: "Responsive" },
        description: {
          zh: "Layout.Sider 支持 breakpoint 响应式断点（xs=480px .. xxxl=1920px），窗口宽度低于断点时自动收起至 collapsedWidth={0} 并触发 onBreakpoint。",
          en: "Set breakpoint (xs=480px .. xxxl=1920px) and collapsedWidth={0} to auto-collapse on narrow viewports.",
        },
        span: 2,
        code: `import { Layout, Menu } from "nui";

<Layout hasSider style={{ height: 220 }}>
  <Layout.Sider
    breakpoint="lg"
    collapsedWidth={0}
    onBreakpoint={(broken) => console.log(broken)}
    onCollapse={(collapsed, type) => console.log(collapsed, type)}
  >
    <Menu theme="dark" mode="inline" defaultSelectedKeys={["4"]} items={items} />
  </Layout.Sider>
  <Layout>
    <Layout.Header style={{ backgroundColor: token().colorBgContainer }} />
    <Layout.Content style={{ margin: 16, padding: 20, backgroundColor: token().colorBgContainer }}>
      Content
    </Layout.Content>
  </Layout>
</Layout>`,
        render: () => {
          const { token } = useToken();
          const brokenState = signal(false);
          const collapseInfo = signal("none");
          const items: MenuProps["items"] = [
            { key: "1", label: "nav 1", icon: <Icon name="user" size={14} /> },
            { key: "2", label: "nav 2", icon: <Icon name="video" size={14} /> },
            { key: "3", label: "nav 3", icon: <Icon name="upload" size={14} /> },
            { key: "4", label: "nav 4", icon: <Icon name="user" size={14} /> },
          ];
          return (
            <Layout
              hasSider
              style={{
                height: 220,
                borderRadius: token().borderRadiusLG,
                overflow: "hidden",
                borderWidth: token().lineWidth,
                borderColor: token().colorBorderSecondary,
              }}
            >
              <Layout.Sider
                breakpoint="lg"
                collapsedWidth={0}
                zeroWidthTriggerStyle={{ top: 4 }}
                onBreakpoint={(broken) => brokenState.set(broken)}
                onCollapse={(c, type) => collapseInfo.set(`${c ? "collapsed" : "expanded"} (${type})`)}
              >
                <View style={{ height: 28, margin: 12, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.2)" }} />
                <Menu theme="dark" mode="inline" defaultSelectedKeys={["4"]} items={items} />
              </Layout.Sider>
              <Layout>
                <Layout.Header style={{ height: 48, paddingLeft: brokenState() ? 52 : 16, paddingRight: 16, backgroundColor: token().colorBgContainer, borderBottomWidth: token().lineWidth, borderColor: token().colorBorderSecondary }}>
                  <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                    {`broken: ${String(brokenState())} | last: ${collapseInfo()}`}
                  </Text>
                </Layout.Header>
                <Layout.Content style={{ margin: 16, padding: 20, borderRadius: token().borderRadiusLG, backgroundColor: token().colorBgContainer }}>
                  <Text style={{ fontSize: 13, color: token().colorText }}>
                    {t("调整窗口宽度至小于 992px（lg），侧边栏将自动收起并展示浮动菜单按钮。", "Resize viewport below 992px (lg) to auto-collapse Sider into the zero-width trigger.")}
                  </Text>
                </Layout.Content>
              </Layout>
            </Layout>
          );
        },
      },
      {
        id: "layout-fixed-header",
        title: { zh: "固定头部", en: "Fixed Header" },
        description: {
          zh: "一般用于固定顶部导航，方便页面切换。下方在限定高度的滚动容器内演示滚动时顶部 Header 保持固定。",
          en: "Keep the top navigation bar anchored while scrolling the main content below.",
        },
        span: 2,
        code: `import { Scroll } from "nsh";
import { Breadcrumb, Layout, Menu } from "nui";

<Layout style={{ height: 260, overflow: "hidden" }}>
  <Layout.Header style={{ height: 56, paddingHorizontal: 24, zIndex: 10 }}>
    <Menu theme="dark" mode="horizontal" defaultSelectedKeys={["2"]} items={items} />
  </Layout.Header>
  <Scroll style={{ flex: 1 }}>
    <Layout.Content style={{ paddingHorizontal: 24 }}>
      <Breadcrumb items={[{ title: "Home" }, { title: "List" }, { title: "App" }]} />
      <View style={{ padding: 20, minHeight: 520, backgroundColor: token().colorBgContainer }}>
        Scrollable content...
      </View>
    </Layout.Content>
    <Layout.Footer style={{ alignItems: "center" }}>Ant Design ©2026 Created by NUI</Layout.Footer>
  </Scroll>
</Layout>`,
        render: () => {
          const { token } = useToken();
          const items: MenuProps["items"] = [
            { key: "1", label: "nav 1" },
            { key: "2", label: "nav 2" },
            { key: "3", label: "nav 3" },
          ];
          const rows = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
          return (
            <Layout
              style={{
                height: 260,
                borderRadius: token().borderRadiusLG,
                overflow: "hidden",
                borderWidth: token().lineWidth,
                borderColor: token().colorBorderSecondary,
              }}
            >
              <Layout.Header style={{ height: 56, paddingHorizontal: 24, gap: 20, zIndex: 10 }}>
                <View style={{ width: 96, height: 28, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.2)", flexShrink: 0 }} />
                <Menu theme="dark" mode="horizontal" defaultSelectedKeys={["2"]} items={items} style={{ flex: 1, backgroundColor: "transparent" }} />
              </Layout.Header>
              <Scroll style={{ flex: 1 }}>
                <View style={{ flexShrink: 0 }}>
                  <Layout.Content style={{ paddingHorizontal: 24, flex: "none" }}>
                    <Breadcrumb style={{ marginVertical: 12 }} items={[{ title: "Home" }, { title: "List" }, { title: "App" }]} />
                    <View style={{ padding: 20, gap: 14, borderRadius: token().borderRadiusLG, backgroundColor: token().colorBgContainer }}>
                      <Each of={rows} key={(r) => r}>
                        {(r) => (
                          <Text style={{ fontSize: 13, color: token().colorText }}>
                            {`${t("固定头部滚动内容行", "Scrollable content row")} #${r()}`}
                          </Text>
                        )}
                      </Each>
                    </View>
                  </Layout.Content>
                  <Layout.Footer style={{ paddingVertical: 14, alignItems: "center", flexShrink: 0 }}>
                    <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>Ant Design ©2026 Created by NUI</Text>
                  </Layout.Footer>
                </View>
              </Scroll>
            </Layout>
          );
        },
      },
      {
        id: "layout-fixed-sider",
        title: { zh: "固定侧边栏", en: "Fixed Sider" },
        description: {
          zh: "当内容较长时，使用固定侧边栏可以提供更好的体验。下方右侧内容独立滚动时左侧 Sider 保持固定。",
          en: "Keep the sidebar fixed in place while long right-side content scrolls independently.",
        },
        span: 2,
        code: `import { Scroll } from "nsh";
import { Layout, Menu } from "nui";

<Layout hasSider style={{ height: 260, overflow: "hidden" }}>
  <Layout.Sider width={180}>
    <Menu theme="dark" mode="inline" defaultSelectedKeys={["4"]} items={items} />
  </Layout.Sider>
  <Scroll style={{ flex: 1 }}>
    <Layout.Header style={{ backgroundColor: token().colorBgContainer }} />
    <Layout.Content style={{ margin: 16, padding: 20, backgroundColor: token().colorBgContainer }}>
      Long scrollable content...
    </Layout.Content>
    <Layout.Footer style={{ alignItems: "center" }}>Ant Design ©2026 Created by NUI</Layout.Footer>
  </Scroll>
</Layout>`,
        render: () => {
          const { token } = useToken();
          const items: MenuProps["items"] = [
            { key: "1", label: "nav 1", icon: <Icon name="user" size={14} /> },
            { key: "2", label: "nav 2", icon: <Icon name="video" size={14} /> },
            { key: "3", label: "nav 3", icon: <Icon name="upload" size={14} /> },
            { key: "4", label: "nav 4", icon: <Icon name="bar-chart" size={14} /> },
          ];
          const rows = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
          return (
            <Layout
              hasSider
              style={{
                height: 260,
                borderRadius: token().borderRadiusLG,
                overflow: "hidden",
                borderWidth: token().lineWidth,
                borderColor: token().colorBorderSecondary,
              }}
            >
              <Layout.Sider width={180}>
                <View style={{ height: 28, margin: 12, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.2)" }} />
                <Menu theme="dark" mode="inline" defaultSelectedKeys={["4"]} items={items} />
              </Layout.Sider>
              <Scroll style={{ flex: 1 }}>
                <View style={{ flexShrink: 0 }}>
                  <Layout.Header style={{ height: 48, paddingHorizontal: 16, backgroundColor: token().colorBgContainer, borderBottomWidth: token().lineWidth, borderColor: token().colorBorderSecondary }}>
                    <Text style={{ fontSize: 13, fontWeight: "600", color: token().colorTextHeading }}>Fixed Sider</Text>
                  </Layout.Header>
                  <Layout.Content style={{ margin: 16, padding: 20, gap: 12, flex: "none", borderRadius: token().borderRadiusLG, backgroundColor: token().colorBgContainer }}>
                    <Each of={rows} key={(r) => r}>
                      {(r) => (
                        <Text style={{ fontSize: 13, color: token().colorText }}>
                          {`${t("长内容区域第", "Long scrollable line")} ${r()}`}
                        </Text>
                      )}
                    </Each>
                  </Layout.Content>
                  <Layout.Footer style={{ paddingVertical: 14, alignItems: "center", flexShrink: 0 }}>
                    <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>Ant Design ©2026 Created by NUI</Text>
                  </Layout.Footer>
                </View>
              </Scroll>
            </Layout>
          );
        },
      },
    ],
    api: [
      { name: "Layout.hasSider", description: { zh: "表示子元素里有 Sider，避免样式闪动", en: "Explicitly indicate a child Sider to avoid layout flicker" }, type: "boolean", defaultValue: "-" },
      { name: "Sider.breakpoint", description: { zh: "触发响应式布局的断点（xs=480, sm=576, md=768, lg=992, xl=1200, xxl=1600, xxxl=1920）", en: "Breakpoints of the responsive layout" }, type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl'", defaultValue: "-" },
      { name: "Sider.classes", description: { zh: "用于自定义 Sider 内部各语义化结构类名", en: "Semantic class names for Sider internals" }, type: "LayoutSiderClassNamesType", defaultValue: "-" },
      { name: "Sider.collapsed", description: { zh: "当前收起状态（受控）", en: "Controlled collapsed state" }, type: "boolean", defaultValue: "-" },
      { name: "Sider.collapsedWidth", description: { zh: "收缩宽度，设置为 0 会出现特殊 40×40 浮动 trigger", en: "Width of collapsed sidebar; 0 shows a floating 40x40 trigger" }, type: "number | string", defaultValue: "80" },
      { name: "Sider.collapsible", description: { zh: "是否可收起", en: "Whether sider can be collapsed" }, type: "boolean", defaultValue: "false" },
      { name: "Sider.defaultCollapsed", description: { zh: "是否默认收起", en: "Initial collapsed state" }, type: "boolean", defaultValue: "false" },
      { name: "Sider.reverseArrow", description: { zh: "翻转折叠提示箭头的方向（当 Sider 在右边时使用）", en: "Reverse direction of arrow for right-side Sider" }, type: "boolean", defaultValue: "false" },
      { name: "Sider.styles", description: { zh: "用于自定义 Sider 内部各语义化结构样式", en: "Semantic inline styles for Sider internals" }, type: "LayoutSiderStylesType", defaultValue: "-" },
      { name: "Sider.theme", description: { zh: "主题颜色", en: "Color theme of the sidebar" }, type: "'light' | 'dark'", defaultValue: "'dark'" },
      { name: "Sider.trigger", description: { zh: "自定义 trigger，设置为 null 时隐藏 trigger", en: "Custom trigger element; null hides trigger" }, type: "JSX.Element | null", defaultValue: "-" },
      { name: "Sider.width", description: { zh: "侧边栏宽度", en: "Expanded width of the sidebar" }, type: "number | string", defaultValue: "200" },
      { name: "Sider.zeroWidthTriggerStyle", description: { zh: "指定当 collapsedWidth 为 0 时出现的特殊 trigger 的样式", en: "Custom style of the zero-width trigger" }, type: "StyleProp<ViewStyle>", defaultValue: "-" },
    ],
    events: [
      { name: "Sider.onBreakpoint", description: { zh: "触发响应式断点时的回调", en: "Callback when responsive breakpoint changes" }, type: "(broken: boolean) => void" },
      { name: "Sider.onCollapse", description: { zh: "展开-收起时的回调", en: "Callback when collapse state changes" }, type: "(collapsed: boolean, type: 'clickTrigger' | 'responsive') => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "Sider 根容器", en: "Sider root container" } },
      { name: "body", description: { zh: "Sider 内容包裹层", en: "Sider body content wrapper" } },
    ],
    tokens: [
      { name: "headerBg", description: { zh: "顶部背景色", en: "Background color of header" }, type: "string", defaultValue: "#001529" },
      { name: "headerHeight", description: { zh: "顶部高度", en: "Height of header" }, type: "number", defaultValue: "64" },
      { name: "headerPadding", description: { zh: "顶部内边距", en: "Padding of header" }, type: "string", defaultValue: "0 50px" },
      { name: "headerColor", description: { zh: "顶部文字颜色", en: "Text color of header" }, type: "string", defaultValue: "rgba(0, 0, 0, 0.88)" },
      { name: "bodyBg", description: { zh: "主体背景色（colorBgLayout）", en: "Background color of layout body" }, type: "string", defaultValue: "#f5f5f5" },
      { name: "footerBg", description: { zh: "底部背景色", en: "Background color of footer" }, type: "string", defaultValue: "#f5f5f5" },
      { name: "footerPadding", description: { zh: "底部内边距", en: "Padding of footer" }, type: "string", defaultValue: "24px 50px" },
      { name: "siderBg", description: { zh: "侧边栏背景色", en: "Background color of sider" }, type: "string", defaultValue: "#001529" },
      { name: "triggerBg", description: { zh: "侧边栏开关背景色", en: "Background color of trigger" }, type: "string", defaultValue: "#002140" },
      { name: "triggerColor", description: { zh: "侧边栏开关颜色", en: "Text/icon color of trigger" }, type: "string", defaultValue: "#fff" },
      { name: "triggerHeight", description: { zh: "侧边栏开关高度", en: "Height of trigger" }, type: "number", defaultValue: "48" },
      { name: "zeroTriggerWidth", description: { zh: "零宽开关宽度", en: "Width of zero-width trigger" }, type: "number", defaultValue: "40" },
      { name: "zeroTriggerHeight", description: { zh: "零宽开关高度", en: "Height of zero-width trigger" }, type: "number", defaultValue: "40" },
      { name: "lightSiderBg", description: { zh: "亮色主题侧边栏背景色", en: "Background color of light sider" }, type: "string", defaultValue: "#ffffff" },
      { name: "lightTriggerBg", description: { zh: "亮色主题侧边栏开关背景色", en: "Background color of light trigger" }, type: "string", defaultValue: "#ffffff" },
      { name: "lightTriggerColor", description: { zh: "亮色主题侧边栏开关颜色", en: "Text/icon color of light trigger" }, type: "string", defaultValue: "rgba(0, 0, 0, 0.88)" },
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
        title: { zh: "基础用法", en: "Basic" },
        description: {
          zh: "4 列基础瀑布流（gutter=16），使用最短列优先策略排布 15 张卡片；第 5 张通过 children 渲染特殊封面卡片。",
          en: "4-column waterfall layout (gutter=16) with 15 varied-height cards and a special cover card via children.",
        },
        span: 2,
        code: `import { Masonry } from "nui";

const heights = [150, 50, 90, 70, 110, 150, 130, 80, 50, 90, 100, 150, 60, 50, 80];
const items = heights.map((height, index) => ({
  key: index,
  height: index === 4 ? 196 : height,
  data: { index, height },
  children: index === 4 ? <SpecialCoverCard /> : undefined,
}));

<Masonry columns={4} gutter={16} items={items} itemRender={(info) => <Card>{info.index + 1}</Card>} />`,
        render: () => {
          const { token } = useToken();
          const items: MasonryItemType<{ index: number; height: number }>[] = MASONRY_BASIC_HEIGHTS.map((height, index) => ({
            key: index,
            height: index === 4 ? 196 : height,
            data: { index, height },
            children:
              index === 4 ? (
                <View
                  style={{
                    height: 196,
                    borderRadius: token().borderRadiusLG,
                    borderWidth: token().lineWidth,
                    borderColor: token().colorBorderSecondary,
                    backgroundColor: token().colorBgContainer,
                    overflow: "hidden",
                  }}
                >
                  <Image
                    src={MASONRY_BASIC_COVER_URL}
                    style={{ width: "100%", height: 128, objectFit: "cover" }}
                  />
                  <View style={{ paddingHorizontal: 12, paddingVertical: 10, gap: 2 }}>
                    <Text style={{ fontSize: 13, fontWeight: "600", color: token().colorTextHeading }}>I&apos;m Special</Text>
                    <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>Let&apos;s have a meal</Text>
                  </View>
                </View>
              ) : undefined,
          }));
          return (
            <Masonry
              columns={4}
              gutter={16}
              items={items}
              itemRender={(info) => (
                <View
                  style={{
                    height: info.data.height,
                    padding: 12,
                    borderRadius: token().borderRadiusLG,
                    borderWidth: token().lineWidth,
                    borderColor: token().colorBorderSecondary,
                    backgroundColor: token().colorBgContainer,
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: "500", color: token().colorText }}>
                    {`${info.index + 1}`}
                  </Text>
                </View>
              )}
            />
          );
        },
      },
      {
        id: "masonry-responsive",
        title: { zh: "响应式", en: "Responsive" },
        description: {
          zh: "同时支持响应式 columns 与响应式 gutter 对象，窗口宽度变化时所有卡片按 300ms ease-out 曲线平滑重排。",
          en: "Combine responsive columns and gutter breakpoint maps with smooth 300ms ease-out reflow.",
        },
        span: 2,
        code: `import { Masonry } from "nui";

<Masonry
  columns={{ xs: 1, sm: 2, md: 3, lg: 4 }}
  gutter={{ xs: 8, sm: 12, md: 16 }}
  items={items}
  onLayoutChange={(info) => log.set(info.map((x) => "#" + x.key + "→C" + x.column).join(" · "))}
  itemRender={(info) => <Card>{info.data.title}</Card>}
/>`,
        render: () => {
          const { token } = useToken();
          const summary = signal("-");
          const subset = MASONRY_SEED.map((d) => ({ key: d.id, height: d.height - 20, data: d }));
          return (
            <View style={{ gap: 10 }}>
              <Masonry
                columns={{ xs: 1, sm: 2, md: 3, lg: 4 }}
                gutter={{ xs: 8, sm: 12, md: 16 }}
                items={subset}
                onLayoutChange={(info) =>
                  summary.set(info.map((item) => `#${item.key}→C${item.column}`).join(" · "))
                }
                itemRender={(info) => (
                  <View
                    style={{
                      height: info.height ?? 90,
                      padding: 12,
                      borderRadius: token().borderRadiusLG,
                      backgroundColor: token().colorBgContainer,
                      borderWidth: token().lineWidth,
                      borderColor: token().colorBorderSecondary,
                      justifyContent: "space-between",
                    }}
                  >
                    <Text style={{ fontSize: 11, color: token().colorTextTertiary }}>{`#${info.data.id}`}</Text>
                    <Text style={{ fontSize: 13, fontWeight: "600", color: token().colorTextHeading }}>{info.data.title}</Text>
                  </View>
                )}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("列分配：", "Columns: ")}${summary()}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "masonry-image",
        title: { zh: "图片", en: "Image" },
        description: {
          zh: "使用真实图片构建 4 列瀑布流（与 antdv-next 官方示例同源），图片加载后按自然宽高比自动测高并重排平衡。",
          en: "4-column real photo waterfall matching antdv-next, automatically measuring each photo's aspect ratio on load and rebalancing.",
        },
        span: 2,
        code: `import { Image } from "nsh";
import { Masonry } from "nui";

const imageList = [
  "https://images.unsplash.com/photo-1510001618818-4b4e3d86bf0f?w=523&auto=format",
  "https://images.unsplash.com/photo-1507513319174-e556268bb244?w=523&auto=format",
  // ...16 photos total
];
const items = imageList.map((src, index) => ({ key: \`item-\${index}\`, data: src }));

<Masonry
  columns={4}
  gutter={16}
  items={items}
  itemRender={(info) => <MasonryPhotoTile src={info.data} index={info.index} />}
/>`,
        render: () => {
          const items = MASONRY_IMAGE_LIST.map((img, index) => ({ key: `item-${index}`, data: img }));
          return (
            <Masonry
              columns={4}
              gutter={16}
              items={items}
              itemRender={(info) => (
                <MasonryPhotoTile src={info.data.src} initialRatio={info.data.ratio} index={info.index} />
              )}
            />
          );
        },
      },
      {
        id: "masonry-dynamic",
        title: { zh: "动态更新", en: "Dynamic" },
        description: {
          zh: "通过 onLayoutChange 记录并回写 item.column，移除任意卡片时其余卡片保持在原列并平滑上移；也可切换列数观察跨列滑移动画。",
          en: "Persist item.column via onLayoutChange so removing any card keeps neighbors pinned in place while gliding smoothly; switch columns to watch cross-column glides.",
        },
        span: 2,
        code: `import { signal } from "nsh";
import { Button, Masonry } from "nui";

const items = signal(seed);
const removeItem = (key) => items.update((cur) => cur.filter((it) => it.key !== key));
const handleLayoutChange = (sortInfo) => {
  items.update((cur) =>
    cur.map((it) => {
      const hit = sortInfo.find((s) => s.key === it.key);
      return hit && hit.column !== it.column ? { ...it, column: hit.column } : it;
    }),
  );
};

<Masonry columns={cols()} gutter={16} items={items()} onLayoutChange={handleLayoutChange} itemRender={...} />`,
        render: () => {
          const { token } = useToken();
          const cols = signal(4);
          const seedHeights = [150, 90, 110, 80, 120, 95, 130, 85];
          const list = signal<MasonryItemType<{ id: number; height: number }>[]>(
            seedHeights.map((height, idx) => ({
              key: idx + 1,
              height,
              data: { id: idx + 1, height },
            })),
          );
          const nextId = signal(seedHeights.length + 1);

          const addItem = () => {
            const id = nextId();
            const h = [90, 130, 75, 115, 145][id % 5]!;
            list.update((cur) => [...cur, { key: id, height: h, data: { id, height: h } }]);
            nextId.set(id + 1);
          };

          const removeItem = (key: string | number) => {
            list.update((cur) => cur.filter((it) => it.key !== key));
          };

          const handleLayoutChange = (sortInfo: Array<{ key: string | number; column: number }>) => {
            if (cols() !== 4) return;
            const colMap = new Map(sortInfo.map((s) => [s.key, s.column]));
            const cur = list();
            const needsUpdate = cur.some((it) => {
              const target = colMap.get(it.key);
              return target !== undefined && it.column !== target;
            });
            if (needsUpdate) {
              list.set(cur.map((it) => ({ ...it, column: colMap.get(it.key) ?? it.column })));
            }
          };

          const handleColsChange = (nextCols: number) => {
            cols.set(nextCols);
            list.update((cur) => cur.map(({ column: _c, ...rest }) => rest));
          };

          return (
            <View style={{ gap: 12, width: "100%" }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <Segmented
                  value={String(cols())}
                  options={[
                    { label: "2 Cols", value: "2" },
                    { label: "3 Cols", value: "3" },
                    { label: "4 Cols", value: "4" },
                  ]}
                  onChange={(v) => handleColsChange(Number(v))}
                />
                <Button size="small" type="primary" icon={<Icon name="plus" size={12} />} onClick={addItem}>
                  {t("新增卡片", "Add Item")}
                </Button>
              </View>
              <Masonry
                columns={cols()}
                gutter={16}
                items={list()}
                onLayoutChange={handleLayoutChange}
                itemRender={(info) => (
                  <View
                    style={{
                      height: info.data.height,
                      padding: 12,
                      borderRadius: token().borderRadiusLG,
                      borderWidth: token().lineWidth,
                      borderColor: token().colorBorderSecondary,
                      backgroundColor: token().colorBgContainer,
                      justifyContent: "space-between",
                    }}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                      <Text style={{ fontSize: 13, fontWeight: "600", color: token().colorTextHeading }}>
                        {`#${info.data.id}`}
                      </Text>
                      <Button
                        type="text"
                        size="small"
                        accessibilityLabel={`Remove #${info.data.id}`}
                        icon={<Icon name="close" size={12} color={token().colorTextTertiary} />}
                        onClick={() => removeItem(info.key)}
                        style={{ width: 20, height: 20, paddingHorizontal: 0 }}
                      />
                    </View>
                    <Text style={{ fontSize: 11, color: token().colorTextTertiary }}>
                      {`Col ${info.column ?? "-"} · ${info.data.height}px`}
                    </Text>
                  </View>
                )}
              />
            </View>
          );
        },
      },
      {
        id: "masonry-style-class",
        title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
        description: {
          zh: "支持通过对象或函数形式传入 classes 与 styles，定制 root 与 item 语义部位。",
          en: "Customize root and item semantic slots using object or function forms of classes and styles.",
        },
        span: 2,
        code: `<Masonry
  columns={3}
  gutter={12}
  styles={{
    root: { padding: 12, borderRadius: 10, backgroundColor: "rgba(22,119,255,0.04)" },
    item: { borderRadius: 8 },
  }}
  items={items}
/>

<Masonry
  columns={3}
  gutter={12}
  styles={(info) => ({
    root: { padding: 12, borderRadius: 10, borderWidth: 1, borderColor: "#d3adf7" },
    item: { borderRadius: 8, backgroundColor: "#f9f0ff" },
  })}
  items={items}
/>`,
        render: () => {
          const { token } = useToken();
          const subset = [80, 110, 68, 95, 72, 100].map((height, i) => ({
            key: i + 1,
            height,
            data: { title: `Item ${i + 1}`, height },
          }));
          return (
            <View style={{ gap: 16, width: "100%" }}>
              <Masonry
                columns={3}
                gutter={12}
                styles={{
                  root: { padding: 12, borderRadius: 10, backgroundColor: token().colorPrimaryBg },
                  item: {
                    borderRadius: 8,
                    borderWidth: token().lineWidth,
                    borderColor: token().colorPrimaryBorder,
                    backgroundColor: token().colorBgContainer,
                  },
                }}
                items={subset}
                itemRender={(info) => (
                  <View style={{ height: info.data.height, padding: 10, justifyContent: "center", alignItems: "center" }}>
                    <Text style={{ fontSize: 12, fontWeight: "600", color: token().colorPrimary }}>{info.data.title}</Text>
                  </View>
                )}
              />
              <Masonry
                columns={3}
                gutter={12}
                styles={() => ({
                  root: { padding: 12, borderRadius: 10, borderWidth: token().lineWidth, borderColor: "#d3adf7" },
                  item: {
                    borderRadius: 8,
                    borderWidth: token().lineWidth,
                    borderColor: "#b37feb",
                    backgroundColor: token().isDark ? "#22075e" : "#f9f0ff",
                  },
                })}
                items={subset.slice(0, 3)}
                itemRender={(info) => (
                  <View style={{ height: info.data.height, padding: 10, justifyContent: "center", alignItems: "center" }}>
                    <Text style={{ fontSize: 12, fontWeight: "600", color: "#722ed1" }}>{`${info.data.title} (fn)`}</Text>
                  </View>
                )}
              />
            </View>
          );
        },
      },
    ],
    api: [
      { name: "classes", description: { zh: "用于自定义 Masonry 内部各语义化结构类名", en: "Semantic class names for root and item" }, type: "Record<'root' | 'item', string> | ((info) => ...)", defaultValue: "-" },
      { name: "columns", description: { zh: "列数，支持响应式断点对象", en: "Column count or responsive breakpoint map" }, type: "number | Partial<Record<Breakpoint, number>>", defaultValue: "3" },
      { name: "fresh", description: { zh: "是否始终重新测量动态变化的条目高度", en: "Always re-measure changing item heights" }, type: "boolean", defaultValue: "false" },
      { name: "gutter", description: { zh: "水平与垂直间距，支持数字、[水平, 垂直] 及响应式对象", en: "Horizontal and vertical spacing (number, tuple, or breakpoint map)" }, type: "Gutter | [Gutter, Gutter]", defaultValue: "0" },
      { name: "itemRender", description: { zh: "自定义条目渲染函数（条目自身 children 优先级更高）", en: "Custom item renderer (item.children takes precedence)" }, type: "(itemInfo: MasonryItemType<T> & { index: number }) => JSX.Element", defaultValue: "-" },
      { name: "items", description: { zh: "瀑布流数据源（每项支持 key / column / height / children / data / class / style）", en: "Masonry items supporting key, column pinning, height, children, data, class, style" }, type: "MasonryItemType<T>[]", defaultValue: "[]" },
      { name: "styles", description: { zh: "用于自定义 Masonry 内部各语义化结构样式", en: "Semantic inline styles for root and item" }, type: "Record<'root' | 'item', StyleProp<ViewStyle>> | ((info) => ...)", defaultValue: "-" },
      { name: "virtual / height", description: { zh: "开启虚拟滚动瀑布流及视口高度（NSH 扩展）", en: "Enable virtualized waterfall mode and viewport height (NSH extension)" }, type: "boolean / number", defaultValue: "false / -" },
    ],
    events: [
      { name: "onLayoutChange", description: { zh: "条目列分配变化时触发", en: "Fired when column placement updates" }, type: "(sortInfo: Array<{ key: MasonryKey; column: number }>) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "瀑布流根容器", en: "Root masonry wrapper" } },
      { name: "item", description: { zh: "单个瀑布流元素节点", en: "Individual item wrapper" } },
    ],
    tokens: [
      { name: "motionDurationFast", description: { zh: "快速动画时长（退场/微交互）", en: "Fast motion duration" }, type: "string", defaultValue: "0.1s" },
      { name: "motionDurationSlow", description: { zh: "重排平移动画时长", en: "Reflow glide motion duration" }, type: "string", defaultValue: "0.3s" },
      { name: "motionEaseOut", description: { zh: "重排动画缓动曲线", en: "Reflow motion easing curve" }, type: "string", defaultValue: "cubic-bezier(0.215, 0.61, 0.355, 1)" },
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
      zh: "通过拖拽分隔条自由调整相邻面板尺寸，支持水平/垂直、受控模式、嵌套、折叠动画、延迟渲染与双击重置。",
      en: "Freely resize adjacent panels by dragging dividers, with controlled sizes, nesting, animated collapsing, lazy preview, and double-click reset.",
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
        title: { zh: "基础用法", en: "Basic Usage" },
        description: {
          zh: "拖拽中间 6px 分隔条调整左右面板宽度，通过 defaultSize、min 与 max 约束尺寸比例。",
          en: "Drag the 6px divider bar to resize panels with defaultSize, min, and max constraints.",
        },
        span: 2,
        code: `import { Splitter } from "nui";

<Splitter style={{ height: 150, boxShadow: "0 0 10px rgba(0,0,0,0.1)" }}>
  <Splitter.Panel defaultSize="40%" min="20%" max="70%">First</Splitter.Panel>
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
                  height: 150,
                  backgroundColor: token().colorBgContainer,
                  boxShadow: "0 0 10px rgba(0, 0, 0, 0.08)",
                  borderRadius: token().borderRadiusSM,
                }}
              >
                <Splitter.Panel defaultSize="40%" min="20%" max="70%">
                  <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ color: token().colorTextSecondary, fontSize: 13 }}>First</Text>
                  </View>
                </Splitter.Panel>
                <Splitter.Panel>
                  <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ color: token().colorTextSecondary, fontSize: 13 }}>Second</Text>
                  </View>
                </Splitter.Panel>
              </Splitter>
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {sizes().length > 0
                  ? `${t("当前尺寸：", "Sizes: ")}${sizes().map((n) => `${Math.round(n)}px`).join(" / ")}`
                  : t("提示：左右拖动分隔条实时更新尺寸（20% ~ 70%）", "Tip: drag the splitter bar to resize (20% – 70%)")}
              </Text>
            </View>
          );
        },
      },
      {
        id: "splitter-vertical",
        title: { zh: "垂直分割", en: "Vertical" },
        description: {
          zh: "使用 orientation=\"vertical\" 垂直上下排列面板（优先级高于 vertical）。",
          en: "Stack panels vertically using orientation=\"vertical\" (takes priority over vertical).",
        },
        code: `import { Splitter } from "nui";

<Splitter orientation="vertical" style={{ height: 180 }}>
  <Splitter.Panel defaultSize="45%">First</Splitter.Panel>
  <Splitter.Panel>Second</Splitter.Panel>
</Splitter>`,
        render: () => {
          const { token } = useToken();
          return (
            <Splitter
              orientation="vertical"
              style={{
                height: 180,
                backgroundColor: token().colorBgContainer,
                boxShadow: "0 0 10px rgba(0, 0, 0, 0.08)",
                borderRadius: token().borderRadiusSM,
              }}
            >
              <Splitter.Panel defaultSize="45%" min="20%">
                <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ color: token().colorTextSecondary, fontSize: 13 }}>First</Text>
                </View>
              </Splitter.Panel>
              <Splitter.Panel>
                <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ color: token().colorTextSecondary, fontSize: 13 }}>Second</Text>
                </View>
              </Splitter.Panel>
            </Splitter>
          );
        },
      },
      {
        id: "splitter-control",
        title: { zh: "受控模式", en: "Controlled Size" },
        description: {
          zh: "通过 size 和 onResize 完全受控面板尺寸，支持外部按钮一键重置。",
          en: "Control panel widths externally with size, onResize, and a reset action.",
        },
        code: `const sizes = signal<number[]>([180, 260]);

<Splitter onResize={(s) => sizes.set(s)}>
  <Splitter.Panel size={sizes()[0]} resizable={enabled()}>First</Splitter.Panel>
  <Splitter.Panel size={sizes()[1]}>Second</Splitter.Panel>
</Splitter>`,
        render: () => {
          const { token } = useToken();
          const leftSize = signal<number | string>("40%");
          const enabled = signal(true);
          return (
            <View style={{ gap: 10 }}>
              <Space wrap size="small">
                <Button size="small" onPress={() => leftSize.set("50%")}>
                  {t("重置 50%", "Reset 50%")}
                </Button>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Switch size="small" checked={enabled()} onChange={(v) => enabled.set(Boolean(v))} />
                  <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>resizable</Text>
                </View>
              </Space>
              <Splitter
                onResize={(s) => {
                  if (s[0] !== undefined) leftSize.set(Math.round(s[0]));
                }}
                style={{
                  height: 140,
                  backgroundColor: token().colorBgContainer,
                  boxShadow: "0 0 10px rgba(0, 0, 0, 0.08)",
                  borderRadius: token().borderRadiusSM,
                }}
              >
                <Splitter.Panel size={leftSize()} resizable={enabled()}>
                  <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ color: token().colorTextSecondary, fontSize: 13 }}>{String(leftSize())}</Text>
                  </View>
                </Splitter.Panel>
                <Splitter.Panel>
                  <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ color: token().colorTextSecondary, fontSize: 13 }}>Second</Text>
                  </View>
                </Splitter.Panel>
              </Splitter>
            </View>
          );
        },
      },
      {
        id: "splitter-collapsible-icon",
        title: { zh: "可折叠与折叠图标策略", en: "Collapsible & Icon Visibility" },
        description: {
          zh: "通过 showCollapsibleIcon 切换 'auto'（悬停显示）、true（常驻）或 false（隐藏）。",
          en: "Switch showCollapsibleIcon between 'auto', true (always visible), and false (hidden).",
        },
        span: 2,
        code: `import { Splitter } from "nui";

<Splitter style={{ height: 150 }}>
  <Splitter.Panel collapsible={{ start: true, end: true, showCollapsibleIcon: iconMode() }} defaultSize="45%" min="20%">
    Collapsible A
  </Splitter.Panel>
  <Splitter.Panel collapsible={{ start: true, end: true, showCollapsibleIcon: iconMode() }}>
    Collapsible B
  </Splitter.Panel>
</Splitter>`,
        render: () => {
          const { token } = useToken();
          const iconMode = signal<"auto" | boolean>("auto");
          const collapsedText = signal("");
          return (
            <View style={{ gap: 10 }}>
              <Segmented
                value={String(iconMode())}
                options={[
                  { label: "auto", value: "auto" },
                  { label: "true", value: "true" },
                  { label: "false", value: "false" },
                ]}
                onChange={(v) => iconMode.set(v === "true" ? true : v === "false" ? false : "auto")}
              />
              <Splitter
                onCollapse={(flags) =>
                  collapsedText.set(flags.map((f, i) => `P${i + 1}:${f ? "hidden" : "open"}`).join("  "))
                }
                style={{
                  height: 140,
                  backgroundColor: token().colorBgContainer,
                  boxShadow: "0 0 10px rgba(0, 0, 0, 0.08)",
                  borderRadius: token().borderRadiusSM,
                }}
              >
                <Splitter.Panel
                  collapsible={{ start: true, end: true, showCollapsibleIcon: iconMode() }}
                  defaultSize="45%"
                  min="20%"
                >
                  <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                      {t("可折叠面板 A", "Collapsible A")}
                    </Text>
                  </View>
                </Splitter.Panel>
                <Splitter.Panel collapsible={{ start: true, end: true, showCollapsibleIcon: iconMode() }}>
                  <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                      {t("可折叠面板 B", "Collapsible B")}
                    </Text>
                  </View>
                </Splitter.Panel>
              </Splitter>
              <If when={collapsedText().length > 0}>
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>{collapsedText()}</Text>
              </If>
            </View>
          );
        },
      },
      {
        id: "splitter-nested",
        title: { zh: "布局组合与多面板", en: "Nested & Multiple Panels" },
        description: {
          zh: "在水平面板内部嵌套垂直方向 Splitter，构建多窗格 IDE 工作区。",
          en: "Nest a vertical Splitter inside horizontal panels for a multi-pane workspace.",
        },
        span: 2,
        code: `import { Splitter } from "nui";

<Splitter style={{ height: 210 }}>
  <Splitter.Panel defaultSize="30%">Explorer</Splitter.Panel>
  <Splitter.Panel>
    <Splitter orientation="vertical">
      <Splitter.Panel defaultSize="55%">Editor</Splitter.Panel>
      <Splitter.Panel>Console</Splitter.Panel>
    </Splitter>
  </Splitter.Panel>
  <Splitter.Panel defaultSize="25%">Inspector</Splitter.Panel>
</Splitter>`,
        render: () => {
          const { token } = useToken();
          return (
            <Splitter
              style={{
                height: 200,
                backgroundColor: token().colorBgContainer,
                boxShadow: "0 0 10px rgba(0, 0, 0, 0.08)",
                borderRadius: token().borderRadiusSM,
              }}
            >
              <Splitter.Panel defaultSize="28%" min="15%">
                <View style={{ flex: 1, backgroundColor: token().colorFillQuaternary, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 13, fontWeight: "600", color: token().colorTextHeading }}>Explorer</Text>
                </View>
              </Splitter.Panel>
              <Splitter.Panel min="25%">
                <Splitter orientation="vertical">
                  <Splitter.Panel defaultSize="55%" min="25%">
                    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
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
              <Splitter.Panel defaultSize="24%" min="15%">
                <View style={{ flex: 1, backgroundColor: token().colorFillQuaternary, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>Inspector</Text>
                </View>
              </Splitter.Panel>
            </Splitter>
          );
        },
      },
      {
        id: "splitter-lazy-reset",
        title: { zh: "延迟渲染与双击重置", en: "Lazy Preview & Double-Click Reset" },
        description: {
          zh: "开启 lazy 后拖拽仅显示半透明主色预览条，松手后提交尺寸；双击拖拽条自动重置为默认比例。",
          en: "Drag shows a translucent preview bar and commits on release; double-click the bar to reset default sizes.",
        },
        span: 2,
        code: `import { Splitter } from "nui";

<Splitter lazy onDraggerDoubleClick={(i) => message.info("Reset bar " + i)} style={{ height: 140 }}>
  <Splitter.Panel defaultSize="40%" min="20%">First</Splitter.Panel>
  <Splitter.Panel>Second</Splitter.Panel>
</Splitter>`,
        render: () => {
          const { token } = useToken();
          const lastCommit = signal("");
          return (
            <View style={{ gap: 8 }}>
              <Splitter
                lazy
                onResizeEnd={(s) =>
                  lastCommit.set(s.map((v) => `${Math.round(v)}px`).join(" / "))
                }
                onDraggerDoubleClick={() =>
                  message.info(t("已重置为默认尺寸", "Reset to default size"))
                }
                style={{
                  height: 140,
                  backgroundColor: token().colorBgContainer,
                  boxShadow: "0 0 10px rgba(0, 0, 0, 0.08)",
                  borderRadius: token().borderRadiusSM,
                }}
              >
                <Splitter.Panel defaultSize="40%" min="20%" max="75%">
                  <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                      {t("拖拽预览（Lazy）", "Lazy Preview")}
                    </Text>
                  </View>
                </Splitter.Panel>
                <Splitter.Panel>
                  <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                      {t("双击分隔条重置", "Double-click bar to reset")}
                    </Text>
                  </View>
                </Splitter.Panel>
              </Splitter>
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {lastCommit()
                  ? `${t("松开后提交尺寸：", "Committed on drag end: ")}${lastCommit()}`
                  : t("拖拽查看半透明预览条，双击分隔条重置回 40%", "Drag for translucent preview, double-click bar to reset to 40%")}
              </Text>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "orientation", description: { zh: "面板排布方向（优先级高于 vertical）", en: "Split direction (takes priority over vertical)" }, type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'" },
      { name: "vertical", description: { zh: "快捷垂直方向", en: "Shorthand vertical orientation" }, type: "boolean", defaultValue: "false" },
      { name: "lazy", description: { zh: "延迟渲染模式，松手后更新尺寸", en: "Commit size only on drag end" }, type: "boolean", defaultValue: "false" },
      { name: "destroyOnHidden", description: { zh: "面板折叠时是否销毁内容", en: "Unmount collapsed panel children" }, type: "boolean", defaultValue: "false" },
      { name: "collapsible", description: { zh: "折叠动效与自定义图标配置", en: "Collapse motion and icon config" }, type: "{ motion?: boolean; icon?: { start?: JSX.Element; end?: JSX.Element } }", defaultValue: "-" },
      { name: "Panel.defaultSize", description: { zh: "面板初始尺寸", en: "Initial panel size (px or %)" }, type: "number | string", defaultValue: "-" },
      { name: "Panel.size", description: { zh: "受控面板尺寸", en: "Controlled panel size (px or %)" }, type: "number | string", defaultValue: "-" },
      { name: "Panel.min / max", description: { zh: "面板最小/最大尺寸约束", en: "Min/max panel size limits" }, type: "number | string", defaultValue: "-" },
      { name: "Panel.collapsible", description: { zh: "是否显示折叠触发按钮及显隐策略", en: "Collapsible flags & icon visibility" }, type: "boolean | { start?: boolean; end?: boolean; showCollapsibleIcon?: boolean | 'auto' }", defaultValue: "false" },
      { name: "Panel.resizable", description: { zh: "是否允许拖拽调整尺寸", en: "Allow resizing via drag bar" }, type: "boolean", defaultValue: "true" },
    ],
    events: [
      { name: "onResizeStart", description: { zh: "开始拖拽回调", en: "Fired when dragging starts" }, type: "(sizes: number[]) => void" },
      { name: "onResize", description: { zh: "拖拽过程中尺寸变化回调", en: "Fired continuously during drag" }, type: "(sizes: number[]) => void" },
      { name: "onResizeEnd", description: { zh: "拖拽结束时回调", en: "Fired when dragging completes" }, type: "(sizes: number[]) => void" },
      { name: "onCollapse", description: { zh: "折叠状态变化时回调", en: "Fired when panels collapse/expand" }, type: "(collapsed: boolean[], sizes: number[]) => void" },
      { name: "onDraggerDoubleClick", description: { zh: "双击分隔条重置回调", en: "Fired on dragger double-click reset" }, type: "(index: number) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "分隔器根容器", en: "Root splitter container" } },
      { name: "panel", description: { zh: "面板容器节点", en: "Individual panel container" } },
      { name: "dragger", description: { zh: "拖拽分隔条节点", en: "Draggable split bar handle" } },
    ],
    tokens: [
      { name: "controlItemBgHover", description: { zh: "分隔条默认底色", en: "Idle divider color" }, type: "string", defaultValue: "rgba(0,0,0,0.04)" },
      { name: "controlItemBgActive", description: { zh: "分隔条悬停高亮色", en: "Hovered divider color" }, type: "string", defaultValue: "#e6f4ff" },
      { name: "controlItemBgActiveHover", description: { zh: "分隔条拖拽高亮色", en: "Dragging divider color" }, type: "string", defaultValue: "#bae0ff" },
      { name: "colorFill", description: { zh: "中间握把指示条颜色", en: "Center grip indicator color" }, type: "string", defaultValue: "rgba(0,0,0,0.15)" },
    ],
  },
];
