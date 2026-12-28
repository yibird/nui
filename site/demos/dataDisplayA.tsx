import { signal, Text, View } from "nsh";
import {
  Avatar,
  AvatarGroup,
  Badge,
  BadgeRibbon,
  BorderBeam,
  Button,
  Card,
  CardGrid,
  CardMeta,
  Carousel,
  Collapse,
  Descriptions,
  Empty,
  Icon,
  Image,
  ImagePreviewGroup,
  Input,
  Listy,
  Segmented,
  Space,
  Switch,
  Tag,
  useToken,
  type CarouselRef,
  type CollapseItemType,
  type DescriptionsItemType,
  type ListyRef,
  type SegmentedOptions,
} from "nui";
import { t } from "../state";
import type { ComponentDocSpec } from "../types";

function makeSvgUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const SAMPLE_ART_BLUE = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 240">` +
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="#1677ff"/><stop offset="55%" stop-color="#36cfc9"/><stop offset="100%" stop-color="#003a8c"/>` +
    `</linearGradient></defs>` +
    `<rect width="480" height="240" fill="url(#g1)"/>` +
    `<circle cx="380" cy="64" r="34" fill="rgba(255,255,255,0.28)"/>` +
    `<path d="M0 175 L110 112 L215 162 L320 96 L480 172 L480 240 L0 240 Z" fill="rgba(255,255,255,0.18)"/>` +
    `<path d="M0 198 L145 142 L268 188 L392 132 L480 190 L480 240 L0 240 Z" fill="rgba(0,29,102,0.32)"/>` +
    `</svg>`,
);

const SAMPLE_ART_PURPLE = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 240">` +
    `<defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="#722ed1"/><stop offset="50%" stop-color="#eb2f96"/><stop offset="100%" stop-color="#fa8c16"/>` +
    `</linearGradient></defs>` +
    `<rect width="480" height="240" fill="url(#g2)"/>` +
    `<circle cx="112" cy="74" r="46" fill="rgba(255,255,255,0.22)"/>` +
    `<circle cx="364" cy="168" r="68" fill="rgba(255,255,255,0.14)"/>` +
    `<path d="M0 165 Q120 110 240 160 T480 140 L480 240 L0 240 Z" fill="rgba(34,7,94,0.28)"/>` +
    `</svg>`,
);

const SAMPLE_ART_EMERALD = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 240">` +
    `<defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="#00b96b"/><stop offset="60%" stop-color="#13c2c2"/><stop offset="100%" stop-color="#096dd9"/>` +
    `</linearGradient></defs>` +
    `<rect width="480" height="240" fill="url(#g3)"/>` +
    `<rect x="44" y="42" width="120" height="120" rx="20" fill="rgba(255,255,255,0.16)" transform="rotate(14 104 102)"/>` +
    `<path d="M0 185 Q160 120 310 175 T480 138 L480 240 L0 240 Z" fill="rgba(0,71,79,0.3)"/>` +
    `</svg>`,
);

const SAMPLE_AVATAR_A = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">` +
    `<rect width="80" height="80" fill="#1677ff"/>` +
    `<circle cx="40" cy="30" r="14" fill="#e6f4ff"/>` +
    `<path d="M14 72 C14 52 66 52 66 72" fill="#e6f4ff"/>` +
    `</svg>`,
);

const SAMPLE_AVATAR_B = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">` +
    `<rect width="80" height="80" fill="#00b96b"/>` +
    `<circle cx="40" cy="30" r="14" fill="#f6ffed"/>` +
    `<path d="M14 72 C14 52 66 52 66 72" fill="#f6ffed"/>` +
    `</svg>`,
);

const SAMPLE_FALLBACK = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160">` +
    `<rect width="240" height="160" fill="#f5f5f5"/>` +
    `<rect x="64" y="34" width="112" height="72" rx="8" fill="#d9d9d9"/>` +
    `<circle cx="96" cy="60" r="9" fill="#ffffff"/>` +
    `<path d="M76 96 L112 66 L138 88 L152 76 L168 96 Z" fill="#bfbfbf"/>` +
    `<text x="120" y="130" font-size="13" fill="#8c8c8c" text-anchor="middle" font-family="sans-serif">Fallback</text>` +
    `</svg>`,
);

export const DATA_DISPLAY_A_DOCS: ComponentDocSpec[] = [
  // 1. Avatar
  {
    name: "avatar",
    title: "Avatar",
    subtitle: "头像",
    category: "data-display",
    description: {
      zh: "用来代表用户或事物，支持图片、图标或字符展示，并提供头像组折叠。",
      en: "Avatars represent users or objects via images, icons, or characters, with group stacking and overflow popovers.",
    },
    whenToUse: {
      zh: [
        "展示用户资料、协作者列表或消息发送者身份。",
        "需要在有限空间内堆叠多名成员并折叠超出部分。",
      ],
      en: [
        "Display user profiles, collaborator lists, or message authors.",
        "Stack multiple members in compact spaces with overflow popover previews.",
      ],
    },
    badge: "Image / icon / text / group",
    demos: [
      {
        id: "avatar-sizes-shapes",
        title: { zh: "基本尺寸与形状", en: "Sizes & Shapes" },
        description: {
          zh: "切换圆形与方形，动态调节头像尺寸（含图标、字符、图片三种形式）。",
          en: "Toggle circle/square shape and adjust size across icon, text, and image avatars.",
        },
        code: `const shape = signal<"circle" | "square">("circle");
const size = signal<"small" | "default" | "large" | number>("large");

<Avatar size={size()} shape={shape()} icon={<Icon name="user" />} />
<Avatar size={size()} shape={shape()} style={{ backgroundColor: "#f56a00" }}>N</Avatar>
<Avatar size={size()} shape={shape()} src={avatarUrl} />`,
        render: () => {
          const shape = signal<"circle" | "square">("circle");
          const size = signal<"small" | "default" | "large" | number>("large");
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size={12}>
                <Segmented
                  options={[
                    { label: t("圆形", "Circle"), value: "circle" },
                    { label: t("方形", "Square"), value: "square" },
                  ]}
                  value={shape()}
                  onChange={(v) => shape.set(v as "circle" | "square")}
                />
                <Segmented
                  options={[
                    { label: "S", value: "small" },
                    { label: "M", value: "default" },
                    { label: "L", value: "large" },
                    { label: "56", value: 56 },
                  ]}
                  value={size()}
                  onChange={(v) => size.set(v as "small" | "default" | "large" | number)}
                />
              </Space>
              <Space wrap size={14} align="center">
                <Avatar size={size()} shape={shape()} icon={<Icon name="user" />} />
                <Avatar size={size()} shape={shape()} style={{ backgroundColor: "#1677ff" }}>
                  U
                </Avatar>
                <Avatar size={size()} shape={shape()} style={{ backgroundColor: "#f56a00" }}>
                  NUI
                </Avatar>
                <Avatar size={size()} shape={shape()} style={{ backgroundColor: "#722ed1" }}>
                  Alice
                </Avatar>
                <Avatar size={size()} shape={shape()} src={SAMPLE_AVATAR_A} alt="Member A" />
                <Avatar size={size()} shape={shape()} src={SAMPLE_AVATAR_B} alt="Member B" />
              </Space>
            </View>
          );
        },
      },
      {
        id: "avatar-group",
        title: { zh: "头像组与自动折叠", en: "Avatar.Group & Max Count" },
        description: {
          zh: "动态调整最多显示数量，悬停或点击 `+N` 浮层查看其余成员。",
          en: "Adjust max visible count dynamically; hover or click `+N` to reveal hidden members.",
        },
        code: `const maxCount = signal(3);

<AvatarGroup max={{ count: maxCount(), popover: { trigger: "click", title: "All Members" } }}>
  <Avatar src={avatarA} />
  <Avatar style={{ backgroundColor: "#f56a00" }}>K</Avatar>
  <Avatar style={{ backgroundColor: "#87d068" }} icon={<Icon name="user" />} />
  <Avatar style={{ backgroundColor: "#1677ff" }}>L</Avatar>
  <Avatar style={{ backgroundColor: "#722ed1" }}>M</Avatar>
</AvatarGroup>`,
        render: () => {
          const maxCount = signal(3);
          const trigger = signal<"hover" | "click">("hover");
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size={12} align="center">
                <Segmented
                  options={[
                    { label: "Max 2", value: 2 },
                    { label: "Max 3", value: 3 },
                    { label: "Max 4", value: 4 },
                    { label: "All", value: 6 },
                  ]}
                  value={maxCount()}
                  onChange={(v) => maxCount.set(Number(v))}
                />
                <Segmented
                  options={[
                    { label: t("悬停", "Hover"), value: "hover" },
                    { label: t("点击", "Click"), value: "click" },
                  ]}
                  value={trigger()}
                  onChange={(v) => trigger.set(v as "hover" | "click")}
                />
              </Space>
              <AvatarGroup
                size={36}
                max={{
                  count: maxCount(),
                  popover: {
                    trigger: trigger(),
                    title: t("隐藏成员", "Hidden Members"),
                  },
                }}
              >
                <Avatar src={SAMPLE_AVATAR_A} />
                <Avatar style={{ backgroundColor: "#f56a00" }}>K</Avatar>
                <Avatar style={{ backgroundColor: "#52c41a" }} icon={<Icon name="user" />} />
                <Avatar style={{ backgroundColor: "#722ed1" }}>Lin</Avatar>
                <Avatar src={SAMPLE_AVATAR_B} />
                <Avatar style={{ backgroundColor: "#eb2f96" }}>Z</Avatar>
              </AvatarGroup>
            </View>
          );
        },
      },
      {
        id: "avatar-autosize-badge",
        title: { zh: "字符自适应与徽标组合", en: "Auto Font Scale & Badge" },
        description: {
          zh: "点击切换长短用户名，字符会自动缩放适配头像内边距。",
          en: "Click to cycle through usernames and watch text auto-scale within the avatar.",
        },
        code: `const users = ["U", "Lucy", "Tom", "Edward"];
const idx = signal(0);

<Badge dot status="processing">
  <Avatar shape="square" size={40} style={{ backgroundColor: "#1677ff" }}>
    {users[idx()]}
  </Avatar>
</Badge>`,
        render: () => {
          const users = ["U", "Lucy", "Tom", "Edward", "Zhang"];
          const colors = ["#f56a00", "#7265e6", "#ffbf00", "#00a2ae", "#1677ff"];
          const idx = signal(0);
          return (
            <Space size={16} align="center" wrap>
              <Badge count={3}>
                <Avatar
                  shape="square"
                  size={44}
                  gap={4}
                  style={{ backgroundColor: colors[idx() % colors.length] }}
                  onPress={() => idx.update((v) => (v + 1) % users.length)}
                >
                  {users[idx()]}
                </Avatar>
              </Badge>
              <Button
                size="small"
                onPress={() => idx.update((v) => (v + 1) % users.length)}
              >
                {t("切换用户", "Switch User")}
              </Button>
              <Text>{users[idx()]}</Text>
            </Space>
          );
        },
      },
    ],
    api: [
      { name: "shape", description: { zh: "指定头像形状", en: "Shape of the avatar" }, type: "'circle' | 'square'", defaultValue: "'circle'" },
      { name: "size", description: { zh: "头像大小（支持预设、像素和响应式映射）", en: "Avatar size (preset, number, or responsive map)" }, type: "'small' | 'default' | 'large' | number | ScreenSizeMap", defaultValue: "'default'" },
      { name: "gap", description: { zh: "字符距离两侧边界的最小像素间距", en: "Horizontal gap for auto-scaled text" }, type: "number", defaultValue: "4" },
      { name: "src", description: { zh: "图片地址或自定义节点", en: "Image URL, asset, or custom element" }, type: "string | ImageAsset | JSX.Element" },
      { name: "icon", description: { zh: "头像内显示的图标节点", en: "Icon element inside avatar" }, type: "JSX.Element" },
      { name: "onError", description: { zh: "图片加载失败回调，返回 false 阻止回退", en: "Image error callback; return false to prevent fallback" }, type: "() => boolean | void" },
      { name: "max", description: { zh: "Avatar.Group 溢出折叠与浮层配置", en: "Overflow collapse and popover config on Avatar.Group" }, type: "{ count?: number; style?: StyleProp; popover?: AvatarGroupPopoverProps }" },
    ],
    tokens: [
      { name: "containerSize (SM/MD/LG)", description: { zh: "预设头像尺寸（24 / 32 / 40）", en: "Preset sizes (24 / 32 / 40)" }, type: "number", defaultValue: "24 / 32 / 40" },
      { name: "iconFontSize (SM/MD/LG)", description: { zh: "预设图标字号（14 / 18 / 24）", en: "Preset icon sizes (14 / 18 / 24)" }, type: "number", defaultValue: "14 / 18 / 24" },
      { name: "textFontSize", description: { zh: "标准尺寸字符字号", en: "Text font size across presets" }, type: "number", defaultValue: "14" },
      { name: "groupOverlapping / Space", description: { zh: "组重叠与弹层间距（-8 / 4）", en: "Group overlap & popover gap (-8 / 4)" }, type: "number", defaultValue: "-8 / 4" },
      { name: "colorTextPlaceholder", description: { zh: "默认头像背景色", en: "Default avatar background color" }, type: "string", defaultValue: "rgba(0,0,0,0.25)" },
      { name: "colorTextLightSolid", description: { zh: "字符与图标前景色", en: "Text and icon foreground color" }, type: "string", defaultValue: "#ffffff" },
      { name: "borderRadius", description: { zh: "方形头像默认圆角", en: "Square avatar border radius" }, type: "number", defaultValue: "6" },
    ],
  },

  // 2. Badge
  {
    name: "badge",
    title: "Badge",
    subtitle: "徽标数",
    category: "data-display",
    description: {
      zh: "图标右上角的圆形徽标数字、状态点或卡片角标飘带。",
      en: "Small numerical value, status dot, or corner ribbon attached to UI elements.",
    },
    whenToUse: {
      zh: [
        "提醒未读消息、待办事项或新版本更新数量。",
        "用状态点直观标识任务运行、成功、警告或异常状态。",
      ],
      en: [
        "Highlight unread message counts, pending tasks, or updates.",
        "Indicate running, success, warning, or error status with colored dots.",
      ],
    },
    badge: "Counter / dot / status / ribbon",
    demos: [
      {
        id: "badge-dynamic",
        title: { zh: "动态增减与小红点", en: "Dynamic Counter & Dot" },
        description: {
          zh: "通过按钮实时增减徽标数量，并可切换 showZero 与小红点模式。",
          en: "Increment/decrement count live, toggle showZero and dot indicator.",
        },
        code: `const count = signal(5);
const showDot = signal(false);
const showZero = signal(false);

<Badge count={count()} dot={showDot()} showZero={showZero()} overflowCount={15}>
  <Avatar shape="square" size="large" icon={<Icon name="bell" />} />
</Badge>`,
        render: () => {
          const { token } = useToken();
          const count = signal(5);
          const showDot = signal(false);
          const showZero = signal(false);
          return (
            <View style={{ gap: 16 }}>
              <Space size={24} align="center" wrap>
                <Badge
                  count={count()}
                  dot={showDot()}
                  showZero={showZero()}
                  overflowCount={15}
                >
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: token().borderRadius,
                      backgroundColor: token().colorFillSecondary,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon name="bell" size={20} color={token().colorText} />
                  </View>
                </Badge>
                <Badge count={count()} size="small" showZero={showZero()}>
                  <Avatar shape="square" size={36} icon={<Icon name="mail" />} />
                </Badge>
                <Badge
                  count={<Icon name="clock-circle" size={14} color="#f5222d" />}
                >
                  <Avatar shape="square" size={36} icon={<Icon name="inbox" />} />
                </Badge>
              </Space>
              <Space size={10} align="center" wrap>
                <Button size="small" icon={<Icon name="minus" size={12} />} onPress={() => count.update((c) => Math.max(0, c - 1))} />
                <Button size="small" icon={<Icon name="plus" size={12} />} onPress={() => count.update((c) => c + 1)} />
                <Button size="small" onPress={() => count.set(20)}>20</Button>
                <Button size="small" onPress={() => count.set(0)}>0</Button>
                <Space size={6} align="center">
                  <Switch size="small" checked={showDot()} onChange={(v) => showDot.set(Boolean(v))} />
                  <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>Dot</Text>
                </Space>
                <Space size={6} align="center">
                  <Switch size="small" checked={showZero()} onChange={(v) => showZero.set(Boolean(v))} />
                  <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>showZero</Text>
                </Space>
              </Space>
            </View>
          );
        },
      },
      {
        id: "badge-status-ribbon",
        title: { zh: "状态点与 Ribbon 缎带", en: "Status Dots & Ribbon" },
        description: {
          zh: "展示内置状态色（含 processing 脉冲动画）以及可切换位置的缎带角标。",
          en: "Built-in status dots with processing pulse, plus switchable start/end ribbon badges.",
        },
        code: `const placement = signal<"start" | "end">("end");

<BadgeRibbon text="Hippies" color="purple" placement={placement()}>
  <Card title="Pushes open the window" size="small">
    and raises the spyglass.
  </Card>
</BadgeRibbon>`,
        render: () => {
          const placement = signal<"start" | "end">("end");
          return (
            <View style={{ gap: 16 }}>
              <Space wrap size={16}>
                <Badge status="success" text={t("成功", "Success")} />
                <Badge status="processing" text={t("进行中", "Processing")} />
                <Badge status="default" text={t("默认", "Default")} />
                <Badge status="warning" text={t("警告", "Warning")} />
                <Badge status="error" text={t("错误", "Error")} />
              </Space>
              <Segmented
                options={[
                  { label: t("右侧 End", "End"), value: "end" },
                  { label: t("左侧 Start", "Start"), value: "start" },
                ]}
                value={placement()}
                onChange={(v) => placement.set(v as "start" | "end")}
              />
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <BadgeRibbon text="PRO" color="purple" placement={placement()}>
                    <Card title={t("企业版本", "Enterprise Plan")} size="small">
                      <Text>{t("包含 SLA 与专属支持通道。", "Includes SLA and dedicated support.")}</Text>
                    </Card>
                  </BadgeRibbon>
                </View>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <BadgeRibbon text={t("限时", "Hot")} color="volcano" placement={placement()}>
                    <Card title={t("新品推荐", "Featured Release")} size="small">
                      <Text>{t("NSH 原生渲染性能提升 3 倍。", "3x faster native rendering on NSH.")}</Text>
                    </Card>
                  </BadgeRibbon>
                </View>
              </View>
            </View>
          );
        },
      },
      {
        id: "badge-overflow-offset",
        title: { zh: "封顶数值与位置偏移", en: "Overflow Count & Offset" },
        description: {
          zh: "动态调整 overflowCount 封顶值与 offset 偏移量，支持悬停 title 说明。",
          en: "Adjust overflowCount capping and [x, y] badge offset live.",
        },
        code: `<Badge count={120} overflowCount={overflow()} offset={[offsetX(), offsetY()]} title="Unread notifications">
  <Avatar shape="square" size="large" />
</Badge>`,
        render: () => {
          const { token } = useToken();
          const overflow = signal(99);
          const offsetX = signal(0);
          const offsetY = signal(0);
          return (
            <View style={{ gap: 14 }}>
              <Space size={24} align="center" wrap>
                <Badge
                  count={120}
                  overflowCount={overflow()}
                  offset={[offsetX(), offsetY()]}
                  title={t("120 条未读提醒", "120 unread alerts")}
                >
                  <Avatar shape="square" size={44} icon={<Icon name="mail" />} />
                </Badge>
                <Badge count={1000} overflowCount={999} offset={[offsetX(), offsetY()]}>
                  <Avatar shape="square" size={44} icon={<Icon name="notification" />} />
                </Badge>
                <Badge dot offset={[offsetX(), offsetY()]}>
                  <Text style={{ color: token().colorText }}>{t("系统公告", "Announcements")}</Text>
                </Badge>
              </Space>
              <Space wrap size={10} align="center">
                <Segmented
                  options={[
                    { label: "max 10", value: 10 },
                    { label: "max 99", value: 99 },
                    { label: "max 999", value: 999 },
                  ]}
                  value={overflow()}
                  onChange={(v) => overflow.set(Number(v))}
                />
                <Button size="small" onPress={() => { offsetX.set(offsetX() === 0 ? 6 : 0); offsetY.set(offsetY() === 0 ? -4 : 0); }}>
                  {offsetX() === 0 ? t("偏移 [6, -4]", "Offset [6, -4]") : t("重置偏移 [0, 0]", "Reset [0, 0]")}
                </Button>
              </Space>
            </View>
          );
        },
      },
      {
        id: "badge-colors",
        title: { zh: "预设与自定义色彩", en: "Preset & Custom Colors" },
        description: {
          zh: "使用预设色名或任意十六进制颜色渲染多彩状态圆点。",
          en: "Render colorful status dots using preset names or custom hex strings.",
        },
        code: `<Space wrap>
  <Badge color="pink" text="pink" />
  <Badge color="cyan" text="cyan" />
  <Badge color="#87d068" text="#87d068" />
</Space>`,
        render: () => {
          const presets = ["pink", "red", "yellow", "orange", "cyan", "green", "blue", "purple"];
          const custom = ["#f50", "#2db7f5", "#87d068", "#108ee9"];
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size={14}>
                <Each of={presets}>
                  {(c) => <Badge color={c()} text={c()} />}
                </Each>
              </Space>
              <Space wrap size={14}>
                <Each of={custom}>
                  {(c) => <Badge color={c()} text={c()} />}
                </Each>
              </Space>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "count", description: { zh: "展示的数字或自定义节点", en: "Number or custom element to show" }, type: "JSX.Element" },
      { name: "overflowCount", description: { zh: "展示封顶的数字值", en: "Max count before showing +" }, type: "number", defaultValue: "99" },
      { name: "showZero", description: { zh: "当数值为 0 时是否展示 Badge", en: "Show badge when count is zero" }, type: "boolean", defaultValue: "false" },
      { name: "dot", description: { zh: "不展示数字，只有一个小红点", en: "Display a red dot instead of count" }, type: "boolean", defaultValue: "false" },
      { name: "status", description: { zh: "设置 Badge 为状态点", en: "Status dot type" }, type: "'success' | 'processing' | 'default' | 'error' | 'warning'" },
      { name: "color", description: { zh: "自定义小圆点或缎带背景色", en: "Custom dot or ribbon color" }, type: "AntdPresetColorKey | string" },
      { name: "offset", description: { zh: "设置状态点的位置偏移", en: "Offset of the badge indicator" }, type: "[number | string, number | string]" },
      { name: "placement", description: { zh: "Ribbon 缎带角标位置", en: "Badge.Ribbon corner placement" }, type: "'start' | 'end'", defaultValue: "'end'" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器节点", en: "Root container element" } },
      { name: "indicator", description: { zh: "数字/红点/状态指示器节点", en: "Counter, dot, or ribbon indicator" } },
      { name: "content", description: { zh: "Ribbon 文本内容容器", en: "Badge.Ribbon label content wrapper" } },
    ],
    tokens: [
      { name: "indicatorHeight / SM", description: { zh: "计数徽标高度（20 / 14）", en: "Count indicator height (20 / 14)" }, type: "number", defaultValue: "20 / 14" },
      { name: "dotSize / paddingInline", description: { zh: "圆点尺寸与多位内边距（6 / 8）", en: "Dot size & multi-digit padding (6 / 8)" }, type: "number", defaultValue: "6 / 8" },
      { name: "textFontSize", description: { zh: "徽标字号（默认与小号均为 12）", en: "Count font size (12 for both sizes)" }, type: "number", defaultValue: "12" },
      { name: "colorError", description: { zh: "默认徽标数字背景色", en: "Default badge background color" }, type: "string", defaultValue: "#ff4d4f" },
      { name: "colorPrimary", description: { zh: "Ribbon 默认主色", en: "Default Ribbon background color" }, type: "string", defaultValue: "#1677ff" },
      { name: "colorTextLightSolid", description: { zh: "徽标内文本颜色", en: "Badge text color" }, type: "string", defaultValue: "#ffffff" },
    ],
  },

  // 3. BorderBeam
  {
    name: "border-beam",
    title: "BorderBeam",
    subtitle: "流光边框",
    category: "data-display",
    description: {
      zh: "基于 NSH Canvas 驱动的圆角流光描边动画容器，适合突出 AI 卡片与重点功能。",
      en: "Canvas-driven animated glowing border beam wrapper for highlighting AI cards and key actions.",
    },
    whenToUse: {
      zh: [
        "突出展示 AI 生成状态、主推方案或实时计算卡片。",
        "需要在不改变布局尺寸的情况下增加视觉动效焦点。",
      ],
      en: [
        "Spotlight AI processing states, featured tiers, or active cards.",
        "Add subtle motion emphasis without shifting surrounding layout.",
      ],
    },
    badge: "Animated Canvas border beam",
    demos: [
      {
        id: "border-beam-basic",
        title: { zh: "单束与双束流光", en: "Single & Dual Glowing Beams" },
        description: {
          zh: "可切换渐变色板、光束数量与速度，实时观察 Canvas 流光轨迹。",
          en: "Switch gradient palette, beam count, and speed live.",
        },
        code: `const beamCount = signal(1);
const duration = signal(4);

<BorderBeam
  count={beamCount()}
  duration={duration()}
  borderRadius={12}
  color={[
    { color: "#1677ff", percent: 0 },
    { color: "#722ed1", percent: 50 },
    { color: "#13c2c2", percent: 100 },
  ]}
>
  <Card variant="borderless">...</Card>
</BorderBeam>`,
        render: () => {
          const { token } = useToken();
          const beamCount = signal(2);
          const duration = signal(4);
          const palette = signal<"aurora" | "sunset" | "solid">("aurora");

          const colorVal = () => {
            if (palette() === "sunset") {
              return [
                { color: "#fa541c", percent: 0 },
                { color: "#faad14", percent: 50 },
                { color: "#eb2f96", percent: 100 },
              ];
            }
            if (palette() === "solid") return token().colorPrimary;
            return [
              { color: "#1677ff", percent: 0 },
              { color: "#722ed1", percent: 50 },
              { color: "#13c2c2", percent: 100 },
            ];
          };

          return (
            <View style={{ gap: 16 }}>
              <Space wrap size={12}>
                <Segmented
                  options={[
                    { label: t("极光", "Aurora"), value: "aurora" },
                    { label: t("日落", "Sunset"), value: "sunset" },
                    { label: t("单色", "Solid"), value: "solid" },
                  ]}
                  value={palette()}
                  onChange={(v) => palette.set(v as "aurora" | "sunset" | "solid")}
                />
                <Segmented
                  options={[
                    { label: "1 Beam", value: 1 },
                    { label: "2 Beams", value: 2 },
                  ]}
                  value={beamCount()}
                  onChange={(v) => beamCount.set(Number(v))}
                />
                <Segmented
                  options={[
                    { label: "2s", value: 2 },
                    { label: "4s", value: 4 },
                    { label: "8s", value: 8 },
                  ]}
                  value={duration()}
                  onChange={(v) => duration.set(Number(v))}
                />
              </Space>

              <BorderBeam
                color={colorVal()}
                count={beamCount()}
                duration={duration()}
                lineWidth={2.5}
                borderRadius={token().borderRadiusLG}
              >
                <View
                  style={{
                    padding: 20,
                    borderRadius: token().borderRadiusLG,
                    backgroundColor: token().colorBgContainer,
                    borderWidth: 1,
                    borderColor: token().colorBorderSecondary,
                    gap: 8,
                  }}
                >
                  <Space size={8} align="center">
                    <Icon name="bulb" size={18} color={token().colorPrimary} />
                    <Text style={{ fontSize: 16, fontWeight: "600", color: token().colorTextHeading }}>
                      {t("AI 智能分析引擎", "AI Reasoning Engine")}
                    </Text>
                    <Tag color="processing">LIVE</Tag>
                  </Space>
                  <Text style={{ color: token().colorTextSecondary, lineHeight: 22 }}>
                    {t(
                      "正在使用 NSH 原生 Canvas 实时绘制平滑圆角虚线流光，支持多段渐变与自定义速度。",
                      "Smooth rounded-rect dashed beam rendered on NSH native Canvas with multi-stop gradients.",
                    )}
                  </Text>
                </View>
              </BorderBeam>
            </View>
          );
        },
      },
      {
        id: "border-beam-items",
        title: { zh: "独立多束配置 (items)", en: "Custom Multi-Beam Items" },
        description: {
          zh: "为每束流光单独配置颜色、线宽与长度，并用开关控制动画速度。",
          en: "Configure individual beam color, lineWidth, and size via the items array.",
        },
        code: `<BorderBeam
  duration={5}
  items={[
    { color: "#00b96b", lineWidth: 2, size: 120 },
    { color: "#1677ff", lineWidth: 3, size: 90 },
  ]}
>
  <View style={{ padding: 16 }}>Featured Action</View>
</BorderBeam>`,
        render: () => {
          const { token } = useToken();
          const fast = signal(false);
          return (
            <Space size={16} align="center" wrap>
              <BorderBeam
                duration={fast() ? 2 : 6}
                outset={2}
                borderRadius={10}
                items={[
                  { color: "#00b96b", lineWidth: 2, size: 110 },
                  { color: "#1677ff", lineWidth: 2.5, size: 80 },
                ]}
              >
                <View
                  style={{
                    paddingHorizontal: 22,
                    paddingVertical: 14,
                    borderRadius: 10,
                    backgroundColor: token().colorBgElevated,
                    borderWidth: 1,
                    borderColor: token().colorBorderSecondary,
                  }}
                >
                  <Text style={{ fontWeight: "600", color: token().colorTextHeading }}>
                    {t("立即升级 Pro 方案", "Upgrade to Pro")}
                  </Text>
                </View>
              </BorderBeam>
              <Space size={8} align="center">
                <Switch size="small" checked={fast()} onChange={(v) => fast.set(Boolean(v))} />
                <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                  {fast() ? t("加速 (2s)", "Fast (2s)") : t("标准 (6s)", "Normal (6s)")}
                </Text>
              </Space>
            </Space>
          );
        },
      },
      {
        id: "border-beam-geometry",
        title: { zh: "线宽、光束长度与外扩", en: "LineWidth, Size & Outset" },
        description: {
          zh: "调节 lineWidth、size 与 outset，观察不同描边粗细与贴合距离的视觉效果。",
          en: "Tune stroke width, arc length, and outward outset distance interactively.",
        },
        code: `<BorderBeam lineWidth={lineWidth()} size={beamSize()} outset={outset()} color="#1677ff">
  <View style={{ padding: 16 }}>Geometry Preview</View>
</BorderBeam>`,
        render: () => {
          const { token } = useToken();
          const lineWidth = signal(2);
          const beamSize = signal(100);
          const outset = signal(0);
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size={10} align="center">
                <Segmented
                  options={[
                    { label: "1px", value: 1 },
                    { label: "2px", value: 2 },
                    { label: "4px", value: 4 },
                  ]}
                  value={lineWidth()}
                  onChange={(v) => lineWidth.set(Number(v))}
                />
                <Segmented
                  options={[
                    { label: "60", value: 60 },
                    { label: "100", value: 100 },
                    { label: "180", value: 180 },
                  ]}
                  value={beamSize()}
                  onChange={(v) => beamSize.set(Number(v))}
                />
                <Segmented
                  options={[
                    { label: "outset 0", value: 0 },
                    { label: "outset 4", value: 4 },
                  ]}
                  value={outset()}
                  onChange={(v) => outset.set(Number(v))}
                />
              </Space>
              <BorderBeam
                lineWidth={lineWidth()}
                size={beamSize()}
                outset={outset()}
                color={token().colorPrimary}
                duration={5}
                borderRadius={token().borderRadiusLG}
              >
                <View
                  style={{
                    padding: 18,
                    borderRadius: token().borderRadiusLG,
                    backgroundColor: token().colorBgContainer,
                    borderWidth: 1,
                    borderColor: token().colorBorderSecondary,
                  }}
                >
                  <Text style={{ color: token().colorTextHeading, fontWeight: "600" }}>
                    {`lineWidth=${lineWidth()} · size=${beamSize()} · outset=${outset()}`}
                  </Text>
                </View>
              </BorderBeam>
            </View>
          );
        },
      },
      {
        id: "border-beam-input-focus",
        title: { zh: "输入条与状态卡强调", en: "Highlighted Input & Status Pill" },
        description: {
          zh: "常用于 AI 对话输入框或运行中状态提示条，结合主题色保持暗黑模式可读性。",
          en: "Highlight an AI prompt input or active badge while remaining legible in dark mode.",
        },
        code: `<BorderBeam duration={4} borderRadius={8} color={[{ color: "#1677ff", percent: 0 }, { color: "#13c2c2", percent: 100 }]}>
  <Input placeholder="Ask AI anything..." />
</BorderBeam>`,
        render: () => {
          const { token } = useToken();
          const prompt = signal("");
          return (
            <Space wrap size={16} align="center">
              <View style={{ minWidth: 260, flex: 1 }}>
                <BorderBeam
                  duration={4}
                  lineWidth={1.5}
                  borderRadius={token().borderRadius}
                  color={[
                    { color: token().colorPrimary, percent: 0 },
                    { color: "#13c2c2", percent: 100 },
                  ]}
                >
                  <Input
                    value={prompt()}
                    onChange={(e) => prompt.set(e.value)}
                    placeholder={t("输入问题，体验流光边框输入框...", "Ask AI anything...")}
                    prefix={<Icon name="bulb" size={14} color={token().colorPrimary} />}
                    allowClear
                  />
                </BorderBeam>
              </View>
              <BorderBeam duration={3} lineWidth={1.5} size={48} borderRadius={999} color={token().colorSuccess}>
                <View
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 6,
                    borderRadius: 999,
                    backgroundColor: token().colorBgElevated,
                  }}
                >
                  <Text style={{ fontSize: 12, color: token().colorSuccess, fontWeight: "600" }}>
                    {t("实时同步中", "Syncing Live")}
                  </Text>
                </View>
              </BorderBeam>
            </Space>
          );
        },
      },
    ],
    api: [
      { name: "color", description: { zh: "流光颜色或渐变色标数组", en: "Beam color string or gradient stops array" }, type: "string | Array<{ color: string; percent: number }>" },
      { name: "count", description: { zh: "均匀分布的光束数量", en: "Number of evenly spaced beams" }, type: "number", defaultValue: "1" },
      { name: "duration", description: { zh: "完整绕行一圈的秒数", en: "Loop duration in seconds" }, type: "number", defaultValue: "6" },
      { name: "lineWidth", description: { zh: "流光线宽（像素）", en: "Stroke line width in pixels" }, type: "number | string", defaultValue: "2" },
      { name: "size", description: { zh: "单束流光长度", en: "Beam arc length" }, type: "number | string" },
      { name: "outset", description: { zh: "流光相对容器向外扩展的偏移", en: "Outward inset offset around container" }, type: "number | string", defaultValue: "0" },
      { name: "borderRadius", description: { zh: "轨迹圆角半径", en: "Rounded corner radius of the beam path" }, type: "number", defaultValue: "token.borderRadiusLG" },
      { name: "items", description: { zh: "独立配置多束流光属性", en: "Per-beam overrides for color, width, and size" }, type: "BorderBeamItem[]" },
    ],
    tokens: [
      { name: "colorPrimary", description: { zh: "默认流光颜色", en: "Default beam color" }, type: "string", defaultValue: "#1677ff" },
      { name: "borderRadiusLG", description: { zh: "默认流光圆角", en: "Default beam border radius" }, type: "number", defaultValue: "8" },
    ],
  },

  // 4. Card
  {
    name: "card",
    title: "Card",
    subtitle: "卡片",
    category: "data-display",
    description: {
      zh: "通用卡片容器，支持标题栏、额外操作、封面、Meta、页签、网格及加载骨架屏。",
      en: "Versatile container supporting header, extra actions, cover media, Meta, tabs, Grid, and skeleton loading.",
    },
    whenToUse: {
      zh: [
        "承载文字、列表、图片或操作按钮组成的独立信息块。",
        "需要在同一卡片内通过标签页切换多组相关内容。",
      ],
      en: [
        "Group related text, media, lists, and actions into a contained unit.",
        "Switch between related content panels using card-level tabs.",
      ],
    },
    badge: "Meta / tabs / grid / loading",
    demos: [
      {
        id: "card-meta-loading",
        title: { zh: "封面、Meta 与加载态", en: "Cover, Meta & Loading" },
        description: {
          zh: "使用开关在真实内容与骨架屏加载状态之间切换。",
          en: "Toggle between rich Meta + cover content and animated skeleton loading.",
        },
        code: `const loading = signal(false);

<Card
  hoverable
  loading={loading()}
  cover={<Image src={artBlue} preview={false} style={{ width: "100%", height: 120 }} />}
  actions={[<Icon name="setting" />, <Icon name="edit" />, <Icon name="ellipsis" />]}
>
  <CardMeta avatar={<Avatar src={avatarA} />} title="Card title" description="Description" />
</Card>`,
        render: () => {
          const { token } = useToken();
          const loading = signal(false);
          const likes = signal(42);
          return (
            <View style={{ gap: 14 }}>
              <Space size={8} align="center">
                <Switch size="small" checked={loading()} onChange={(v) => loading.set(Boolean(v))} />
                <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                  {loading() ? t("加载中...", "Loading...") : t("显示内容", "Show Content")}
                </Text>
              </Space>
              <View style={{ maxWidth: 340 }}>
                <Card
                  hoverable
                  loading={loading()}
                  cover={
                    <Image
                      src={SAMPLE_ART_BLUE}
                      preview={false}
                      style={{ width: "100%", height: 120, objectFit: "cover" }}
                    />
                  }
                  actions={[
                    <Button
                      type="text"
                      size="small"
                      icon={<Icon name="heart" size={14} color="#eb2f96" />}
                      onPress={() => likes.update((n) => n + 1)}
                    >
                      {String(likes())}
                    </Button>,
                    <Icon name="edit" size={15} color={token().colorTextSecondary} />,
                    <Icon name="ellipsis" size={15} color={token().colorTextSecondary} />,
                  ]}
                >
                  <CardMeta
                    avatar={<Avatar src={SAMPLE_AVATAR_A} />}
                    title={t("组件设计规范", "Design System Spec")}
                    description={t(
                      "覆盖 71 个 Ant Design 组件的 NSH 原生实现。",
                      "Native NSH implementation of 71 Ant Design components.",
                    )}
                  />
                </Card>
              </View>
            </View>
          );
        },
      },
      {
        id: "card-tabs-grid",
        title: { zh: "带页签与内嵌网格卡片", en: "Card Tabs & Inner Grid" },
        description: {
          zh: "通过 tabList 切换卡片视图，也可搭配 Card.Grid 实现宫格布局。",
          en: "Switch views via tabList and arrange items with Card.Grid.",
        },
        code: `const activeTab = signal("overview");

<Card
  title="Workspace"
  extra={<Tag color="blue">v1.0</Tag>}
  tabList={[{ key: "overview", label: "Overview" }, { key: "grid", label: "Grid" }]}
  activeTabKey={activeTab()}
  onTabChange={(k) => activeTab.set(k)}
>...</Card>`,
        render: () => {
          const { token } = useToken();
          const activeTab = signal("overview");
          return (
            <Card
              title={t("工作区概览", "Workspace Overview")}
              extra={<Tag color="blue">v1.0</Tag>}
              tabList={[
                { key: "overview", label: t("概览", "Overview"), icon: <Icon name="dashboard" size={14} /> },
                { key: "grid", label: t("宫格", "Grid"), icon: <Icon name="appstore" size={14} /> },
                { key: "disabled", label: t("禁用", "Disabled"), disabled: true },
              ]}
              activeTabKey={activeTab()}
              onTabChange={(k) => activeTab.set(k)}
            >
              <If when={activeTab() === "overview"}>
                <View style={{ gap: 6 }}>
                  <Text style={{ fontWeight: "600", color: token().colorTextHeading }}>
                    {t("本周发布统计", "Weekly Release Stats")}
                  </Text>
                  <Text style={{ color: token().colorTextSecondary }}>
                    {t("全部 71 个组件已通过类型检查与跨端渲染测试。", "All 71 components pass typecheck and cross-platform rendering.")}
                  </Text>
                </View>
              </If>
              <If when={activeTab() === "grid"}>
                <View style={{ flexDirection: "row", flexWrap: "wrap", width: "100%" }}>
                  <CardGrid style={{ width: "33.3333%" }}>
                    <Text style={{ textAlign: "center" }}>General</Text>
                  </CardGrid>
                  <CardGrid style={{ width: "33.3333%" }}>
                    <Text style={{ textAlign: "center" }}>Layout</Text>
                  </CardGrid>
                  <CardGrid style={{ width: "33.3333%" }}>
                    <Text style={{ textAlign: "center" }}>Navigation</Text>
                  </CardGrid>
                  <CardGrid style={{ width: "33.3333%" }}>
                    <Text style={{ textAlign: "center" }}>Data Entry</Text>
                  </CardGrid>
                  <CardGrid style={{ width: "33.3333%" }}>
                    <Text style={{ textAlign: "center" }}>Data Display</Text>
                  </CardGrid>
                  <CardGrid style={{ width: "33.3333%" }}>
                    <Text style={{ textAlign: "center" }}>Feedback</Text>
                  </CardGrid>
                </View>
              </If>
            </Card>
          );
        },
      },
      {
        id: "card-inner",
        title: { zh: "内部卡片 (type='inner')", en: "Inner Cards" },
        description: {
          zh: "在标准卡片内部嵌套 type='inner' 子卡片，形成清晰的多级信息分组。",
          en: "Nest type='inner' sub-cards inside a parent Card for clear visual hierarchy.",
        },
        code: `<Card title="Card title">
  <Card type="inner" title="Inner Card 1" extra={<Button type="link" size="small">More</Button>}>
    Inner content
  </Card>
</Card>`,
        render: () => {
          const { token } = useToken();
          return (
            <Card title={t("服务部署详情", "Deployment Summary")}>
              <View style={{ gap: 12 }}>
                <Card
                  type="inner"
                  title={t("华东集群", "East Cluster")}
                  extra={<Tag color="success">{t("健康", "Healthy")}</Tag>}
                >
                  <Text style={{ color: token().colorTextSecondary }}>
                    {t("节点数：12 · CPU 占用 34% · 延迟 18ms", "Nodes: 12 · CPU 34% · Latency 18ms")}
                  </Text>
                </Card>
                <Card
                  type="inner"
                  title={t("亚太集群", "APAC Cluster")}
                  extra={<Tag color="processing">{t("扩容中", "Scaling")}</Tag>}
                >
                  <Text style={{ color: token().colorTextSecondary }}>
                    {t("节点数：8 -> 10 · 正在同步镜像缓存", "Nodes: 8 -> 10 · Syncing image cache")}
                  </Text>
                </Card>
              </View>
            </Card>
          );
        },
      },
      {
        id: "card-variant-size",
        title: { zh: "无边框变体与尺寸", en: "Borderless Variant & Size" },
        description: {
          zh: "对比 outlined 与 borderless 卡片（无边框模式自带柔和阴影），并支持切换 small / default。",
          en: "Compare outlined vs. shadowed borderless variants across default and small sizes.",
        },
        code: `<Card variant={variant()} size={size()} title="Panel">...</Card>`,
        render: () => {
          const { token } = useToken();
          const variant = signal<"outlined" | "borderless">("borderless");
          const size = signal<"default" | "small">("default");
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size={12} align="center">
                <Segmented
                  options={[
                    { label: "outlined", value: "outlined" },
                    { label: "borderless", value: "borderless" },
                  ]}
                  value={variant()}
                  onChange={(v) => variant.set(v as "outlined" | "borderless")}
                />
                <Segmented
                  options={[
                    { label: "default", value: "default" },
                    { label: "small", value: "small" },
                  ]}
                  value={size()}
                  onChange={(v) => size.set(v as "default" | "small")}
                />
              </Space>
              <View style={{ padding: 16, borderRadius: token().borderRadiusLG, backgroundColor: token().colorFillAlter }}>
                <Card variant={variant()} size={size()} title={t("季度报表", "Quarterly Report")}>
                  <Text style={{ color: token().colorTextSecondary }}>
                    {t("在浅灰底或深色背景容器内，borderless 卡片通过投影呈现层级。", "On tinted surfaces, borderless cards rely on subtle elevation.")}
                  </Text>
                </Card>
              </View>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "title", description: { zh: "卡片标题", en: "Card title" }, type: "JSX.Element" },
      { name: "extra", description: { zh: "卡片右上角操作区域", en: "Content to render in top-right corner" }, type: "JSX.Element" },
      { name: "variant", description: { zh: "卡片边框形态", en: "Card border style variant" }, type: "'outlined' | 'borderless'", defaultValue: "'outlined'" },
      { name: "size", description: { zh: "卡片尺寸", en: "Card size" }, type: "'default' | 'small'", defaultValue: "'default'" },
      { name: "loading", description: { zh: "是否显示骨架屏加载占位", en: "Show skeleton loading placeholder" }, type: "boolean", defaultValue: "false" },
      { name: "hoverable", description: { zh: "鼠标移入时是否浮起阴影", en: "Lift shadow on hover" }, type: "boolean", defaultValue: "false" },
      { name: "cover", description: { zh: "卡片封面区域", en: "Card cover media element" }, type: "JSX.Element" },
      { name: "actions", description: { zh: "卡片底部操作组", en: "Action list rendered at card footer" }, type: "JSX.Element[]" },
      { name: "tabList", description: { zh: "页签标题列表", en: "Tab items in card header" }, type: "CardTabListType[]" },
      { name: "onTabChange", description: { zh: "页签切换回调", en: "Callback when active tab changes" }, type: "(key: string) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "卡片根元素", en: "Card root element" } },
      { name: "header", description: { zh: "头部区域", en: "Card header area" } },
      { name: "title", description: { zh: "标题容器", en: "Header title wrapper" } },
      { name: "extra", description: { zh: "右上角操作容器", en: "Header extra wrapper" } },
      { name: "cover", description: { zh: "封面容器", en: "Cover wrapper" } },
      { name: "body", description: { zh: "内容区域", en: "Card body wrapper" } },
      { name: "actions", description: { zh: "底部操作栏", en: "Footer actions bar" } },
    ],
    tokens: [
      { name: "colorBgContainer", description: { zh: "卡片背景色", en: "Card background color" }, type: "string", defaultValue: "#ffffff" },
      { name: "colorBorderSecondary", description: { zh: "卡片边框与分割线颜色", en: "Card border and divider color" }, type: "string", defaultValue: "#f0f0f0" },
      { name: "borderRadiusLG", description: { zh: "卡片圆角大小", en: "Card border radius" }, type: "number", defaultValue: "8" },
    ],
  },

  // 5. Carousel
  {
    name: "carousel",
    title: "Carousel",
    subtitle: "走马灯",
    category: "data-display",
    description: {
      zh: "旋转木马式的轮播容器，支持水平滑动、渐显切换、指示点位置与左右箭头控制。",
      en: "Rotating slide container supporting scroll/fade transitions, dot placements, arrows, and imperative control.",
    },
    whenToUse: {
      zh: [
        "空间有限时轮播展示多张海报、卡片或公告内容。",
        "需要通过指示点、箭头或程序化方法切换幻灯片。",
      ],
      en: [
        "Cycle through banners, cards, or announcements in a fixed area.",
        "Navigate slides via dots, arrow buttons, or imperative ref methods.",
      ],
    },
    badge: "Arrows / dots / fade / ref",
    demos: [
      {
        id: "carousel-interactive",
        title: { zh: "箭头、指示点位置与切换动画", en: "Arrows, Dot Placement & Effect" },
        description: {
          zh: "切换 scrollx / fade 效果与指示点方位，支持上一张 / 下一张按钮控制。",
          en: "Switch between scrollx/fade effects and dot positions, with arrow controls.",
        },
        code: `const effect = signal<"scrollx" | "fade">("scrollx");
const dotPos = signal<"bottom" | "top" | "start" | "end">("bottom");
let api: CarouselRef | null = null;

<Carousel ref={(r) => { api = r; }} arrows effect={effect()} dotPlacement={dotPos()}>
  <View>Slide 1</View>
  <View>Slide 2</View>
</Carousel>`,
        render: () => {
          const { token } = useToken();
          const effectMode = signal<"scrollx" | "fade">("scrollx");
          const dotPlacement = signal<"bottom" | "top" | "start" | "end">("bottom");
          const currentSlide = signal(0);
          const apiRef = signal<CarouselRef | null>(null);

          const slideStyle = (bg: string) => ({
            height: 150,
            backgroundColor: bg,
            alignItems: "center" as const,
            justifyContent: "center" as const,
            borderRadius: token().borderRadius,
          });

          return (
            <View style={{ gap: 14 }}>
              <Space wrap size={12} align="center">
                <Segmented
                  options={[
                    { label: "scrollx", value: "scrollx" },
                    { label: "fade", value: "fade" },
                  ]}
                  value={effectMode()}
                  onChange={(v) => effectMode.set(v as "scrollx" | "fade")}
                />
                <Segmented
                  options={[
                    { label: "bottom", value: "bottom" },
                    { label: "top", value: "top" },
                    { label: "start", value: "start" },
                    { label: "end", value: "end" },
                  ]}
                  value={dotPlacement()}
                  onChange={(v) => dotPlacement.set(v as "bottom" | "top" | "start" | "end")}
                />
                <Button size="small" onPress={() => apiRef()?.prev()}>
                  {t("上一页", "Prev")}
                </Button>
                <Button size="small" onPress={() => apiRef()?.next()}>
                  {t("下一页", "Next")}
                </Button>
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {`${currentSlide() + 1} / 4`}
                </Text>
              </Space>

              <Carousel
                ref={(api) => apiRef.set(api)}
                arrows
                effect={effectMode()}
                dotPlacement={dotPlacement()}
                afterChange={(idx) => currentSlide.set(idx)}
                style={{ borderRadius: token().borderRadiusLG }}
              >
                <View style={slideStyle("#1677ff")}>
                  <Text style={{ fontSize: 22, fontWeight: "700", color: "#ffffff" }}>1 · Daybreak Blue</Text>
                </View>
                <View style={slideStyle("#00b96b")}>
                  <Text style={{ fontSize: 22, fontWeight: "700", color: "#ffffff" }}>2 · Geek Green</Text>
                </View>
                <View style={slideStyle("#722ed1")}>
                  <Text style={{ fontSize: 22, fontWeight: "700", color: "#ffffff" }}>3 · Golden Purple</Text>
                </View>
                <View style={slideStyle("#fa541c")}>
                  <Text style={{ fontSize: 22, fontWeight: "700", color: "#ffffff" }}>4 · Volcano Orange</Text>
                </View>
              </Carousel>
            </View>
          );
        },
      },
      {
        id: "carousel-autoplay",
        title: { zh: "自动轮播与进度条指示点", en: "Autoplay with Progress Dots" },
        description: {
          zh: "开启 autoplay 后支持鼠标悬停暂停。",
          en: "Toggle autoplay with live dot progress indicator; pauses on hover.",
        },
        code: `const autoplay = signal(false);

<Carousel autoplay={autoplay() ? { dotDuration: true } : false} autoplaySpeed={2600}>
  <Image src={artBlue} preview={false} />
  <Image src={artPurple} preview={false} />
</Carousel>`,
        render: () => {
          const { token } = useToken();
          const autoplay = signal(false);
          return (
            <View style={{ gap: 12 }}>
              <Space size={8} align="center">
                <Switch size="small" checked={autoplay()} onChange={(v) => autoplay.set(Boolean(v))} />
                <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                  {autoplay() ? t("自动播放中（悬停暂停）", "Autoplay ON (pauses on hover)") : t("已暂停", "Autoplay OFF")}
                </Text>
              </Space>
              <Carousel
                autoplay={autoplay() ? { dotDuration: true } : false}
                autoplaySpeed={2600}
                arrows
                style={{ borderRadius: token().borderRadiusLG }}
              >
                <Image src={SAMPLE_ART_BLUE} preview={false} style={{ width: "100%", height: 140, objectFit: "cover" }} />
                <Image src={SAMPLE_ART_PURPLE} preview={false} style={{ width: "100%", height: 140, objectFit: "cover" }} />
                <Image src={SAMPLE_ART_EMERALD} preview={false} style={{ width: "100%", height: 140, objectFit: "cover" }} />
              </Carousel>
            </View>
          );
        },
      },
      {
        id: "carousel-goto-callbacks",
        title: { zh: "程序化跳转与事件日志", en: "Imperative goTo & Callbacks" },
        description: {
          zh: "通过 ref.goTo(index, dontAnimate) 精确跳转幻灯片，并监听 beforeChange / afterChange。",
          en: "Jump directly with ref.goTo(index, dontAnimate) and inspect change callbacks.",
        },
        code: `apiRef()?.goTo(2, instant());
<Carousel
  ref={(api) => apiRef.set(api)}
  beforeChange={(from, to) => log(\`\${from} -> \${to}\`)}
  afterChange={(idx) => current.set(idx)}
>...</Carousel>`,
        render: () => {
          const { token } = useToken();
          const apiRef = signal<CarouselRef | null>(null);
          const instant = signal(false);
          const infinite = signal(true);
          const logText = signal(t("等待切换...", "Waiting for slide change..."));
          const colors = ["#1677ff", "#13c2c2", "#722ed1", "#fa8c16"];
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size={8} align="center">
                <Each of={[0, 1, 2, 3]}>
                  {(idx) => (
                    <Button size="small" onPress={() => apiRef()?.goTo(idx(), instant())}>
                      {`#${idx() + 1}`}
                    </Button>
                  )}
                </Each>
                <Switch size="small" checked={instant()} onChange={(v) => instant.set(Boolean(v))} />
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>dontAnimate</Text>
                <Switch size="small" checked={infinite()} onChange={(v) => infinite.set(Boolean(v))} />
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>infinite</Text>
              </Space>
              <Carousel
                ref={(api) => apiRef.set(api)}
                infinite={infinite()}
                beforeChange={(from, to) => logText.set(`beforeChange: ${from} -> ${to}`)}
                afterChange={(curr) => logText.set(`afterChange: #${curr + 1}`)}
                style={{ borderRadius: token().borderRadiusLG }}
              >
                <Each of={colors}>
                  {(c, i) => (
                    <View style={{ height: 110, backgroundColor: c(), alignItems: "center", justifyContent: "center" }}>
                      <Text style={{ fontSize: 20, fontWeight: "700", color: "#ffffff" }}>{`Panel ${i() + 1}`}</Text>
                    </View>
                  )}
                </Each>
              </Carousel>
              <Text style={{ fontSize: 12, color: token().colorTextDescription }}>{logText()}</Text>
            </View>
          );
        },
      },
      {
        id: "carousel-dots-visibility",
        title: { zh: "指示点显隐与切换箭头", en: "Dots Visibility & Speed" },
        description: {
          zh: "可隐藏指示点并仅保留 arrows 箭头切换，适合紧凑型轮播横幅。",
          en: "Hide pagination dots and rely solely on arrow buttons for compact banners.",
        },
        code: `<Carousel dots={showDots()} arrows autoplay={false}>...</Carousel>`,
        render: () => {
          const { token } = useToken();
          const showDots = signal(false);
          return (
            <View style={{ gap: 12 }}>
              <Space size={8} align="center">
                <Switch size="small" checked={showDots()} onChange={(v) => showDots.set(Boolean(v))} />
                <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                  {showDots() ? t("显示指示点", "Dots ON") : t("隐藏指示点", "Dots OFF")}
                </Text>
              </Space>
              <Carousel dots={showDots()} arrows style={{ borderRadius: token().borderRadiusLG }}>
                <View style={{ height: 96, backgroundColor: "#0958d9", alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ color: "#ffffff", fontWeight: "600" }}>{t("公告 1：NSH v0.9 已发布", "Notice 1: NSH v0.9 released")}</Text>
                </View>
                <View style={{ height: 96, backgroundColor: "#237804", alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ color: "#ffffff", fontWeight: "600" }}>{t("公告 2：暗黑与紧凑模式上线", "Notice 2: Dark & compact themes live")}</Text>
                </View>
                <View style={{ height: 96, backgroundColor: "#531dab", alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ color: "#ffffff", fontWeight: "600" }}>{t("公告 3：71 个组件全量对齐", "Notice 3: 71 components aligned")}</Text>
                </View>
              </Carousel>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "autoplay", description: { zh: "是否自动切换（可开启指示点进度条）", en: "Auto-advance slides or show dot duration" }, type: "boolean | { dotDuration?: boolean }", defaultValue: "false" },
      { name: "autoplaySpeed", description: { zh: "自动切换间隔（毫秒）", en: "Autoplay interval in ms" }, type: "number", defaultValue: "3000" },
      { name: "arrows", description: { zh: "是否显示左右切换箭头", en: "Show prev/next arrow buttons" }, type: "boolean", defaultValue: "false" },
      { name: "dots", description: { zh: "是否显示面板指示点", en: "Show pagination dots" }, type: "boolean | { class?: string }", defaultValue: "true" },
      { name: "dotPlacement", description: { zh: "指示点位置", en: "Position of pagination dots" }, type: "'top' | 'bottom' | 'start' | 'end'", defaultValue: "'bottom'" },
      { name: "effect", description: { zh: "动画效果函数", en: "Transition effect mode" }, type: "'scrollx' | 'fade'", defaultValue: "'scrollx'" },
      { name: "infinite", description: { zh: "是否循环切换", en: "Wrap infinitely between slides" }, type: "boolean", defaultValue: "true" },
      { name: "afterChange", description: { zh: "切换面板后的回调", en: "Callback after slide changes" }, type: "(current: number) => void" },
    ],
    tokens: [
      { name: "borderRadiusLG", description: { zh: "容器圆角", en: "Carousel container border radius" }, type: "number", defaultValue: "8" },
      { name: "colorPrimary", description: { zh: "聚焦/高亮主题色", en: "Accent color token" }, type: "string", defaultValue: "#1677ff" },
    ],
  },

  // 6. Collapse
  {
    name: "collapse",
    title: "Collapse",
    subtitle: "折叠面板",
    category: "data-display",
    description: {
      zh: "可以折叠或展开的内容区域，支持手风琴、幽灵透明模式、额外操作区与图标位置。",
      en: "Expandable/collapsible content panels supporting accordion, ghost mode, extra slots, and icon placement.",
    },
    whenToUse: {
      zh: [
        "对复杂区域进行分组和隐藏，保持页面整洁。",
        "FAQ 列表、设置项分区或手风琴式向导面板。",
      ],
      en: [
        "Group and hide dense content to keep pages uncluttered.",
        "Build FAQ sections, settings groups, or accordion views.",
      ],
    },
    badge: "Accordion / ghost / extra",
    demos: [
      {
        id: "collapse-accordion",
        title: { zh: "手风琴与基础模式", en: "Basic & Accordion Mode" },
        description: {
          zh: "切换 accordion 模式，控制一次最多展开一个面板或同时展开多个。",
          en: "Toggle accordion mode to restrict expansion to a single panel at a time.",
        },
        code: `const accordion = signal(true);
const activeKey = signal<string[]>(["1"]);

<Collapse
  accordion={accordion()}
  activeKey={activeKey()}
  onChange={(keys) => activeKey.set(keys)}
  items={items}
/>`,
        render: () => {
          const { token } = useToken();
          const accordion = signal(true);
          const activeKeys = signal<string[]>(["1"]);

          const items: CollapseItemType[] = [
            {
              key: "1",
              label: t("什么是 NUI？", "What is NUI?"),
              extra: <Tag color="blue">Core</Tag>,
              children: (
                <Text style={{ lineHeight: 22 }}>
                  {t(
                    "NUI 是面向 Native Shell (NSH) 的 Ant Design 对齐组件库，原生支持桌面、移动端与 Web。",
                    "NUI is an Ant Design parity component library built natively for NSH across desktop, mobile, and web.",
                  )}
                </Text>
              ),
            },
            {
              key: "2",
              label: t("如何自定义主题 Token？", "How do I customize theme tokens?"),
              extra: <Icon name="setting" size={14} color={token().colorTextSecondary} />,
              children: (
                <Text style={{ lineHeight: 22 }}>
                  {t(
                    "使用 ConfigProvider 包裹根应用，并通过 theme.token 和 algorithm 实时切换亮暗色与紧凑模式。",
                    "Wrap your root app in ConfigProvider and pass theme.token and algorithm for live light/dark/compact switching.",
                  )}
                </Text>
              ),
            },
            {
              key: "3",
              label: t("禁用面板示例", "Disabled Panel"),
              collapsible: "disabled",
              children: <Text>Disabled content</Text>,
            },
          ];

          return (
            <View style={{ gap: 14 }}>
              <Space size={12} align="center" wrap>
                <Switch
                  size="small"
                  checked={accordion()}
                  onChange={(v) => {
                    const next = Boolean(v);
                    accordion.set(next);
                    if (next && activeKeys().length > 1) {
                      activeKeys.set(activeKeys().slice(0, 1));
                    }
                  }}
                />
                <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                  {accordion() ? t("手风琴模式 (Accordion)", "Accordion ON") : t("自由展开 (Multi)", "Multi-expand")}
                </Text>
                <Tag>{`active: [${activeKeys().join(", ")}]`}</Tag>
              </Space>
              <Collapse
                accordion={accordion()}
                activeKey={activeKeys()}
                onChange={(keys) => activeKeys.set(keys)}
                items={items}
              />
            </View>
          );
        },
      },
      {
        id: "collapse-ghost",
        title: { zh: "幽灵模式与图标位置", en: "Ghost Mode & Icon Placement" },
        description: {
          zh: "切换 ghost 背景透明与展开箭头位置（start / end）。",
          en: "Toggle ghost transparent style and expand arrow placement (start / end).",
        },
        code: `<Collapse ghost expandIconPlacement="end" defaultActiveKey={["a"]} items={items} />`,
        render: () => {
          const ghost = signal(true);
          const iconPos = signal<"start" | "end">("end");
          const items: CollapseItemType[] = [
            {
              key: "a",
              label: t("性能优化建议", "Performance Tips"),
              children: <Text>{t("使用 signal 细粒度响应，避免不必要的大树重渲染。", "Use fine-grained signals to minimize unnecessary re-renders.")}</Text>,
            },
            {
              key: "b",
              label: t("无障碍与键盘支持", "Accessibility & Keyboard"),
              children: <Text>{t("组件默认绑定语义化 role、状态与键盘快捷键。", "Semantic roles, states, and keyboard navigation are built in.")}</Text>,
            },
          ];
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size={12} align="center">
                <Switch size="small" checked={ghost()} onChange={(v) => ghost.set(Boolean(v))} />
                <Text style={{ fontSize: 13 }}>Ghost</Text>
                <Segmented
                  options={[
                    { label: "start", value: "start" },
                    { label: "end", value: "end" },
                  ]}
                  value={iconPos()}
                  onChange={(v) => iconPos.set(v as "start" | "end")}
                />
              </Space>
              <Collapse
                ghost={ghost()}
                expandIconPlacement={iconPos()}
                defaultActiveKey={["a"]}
                items={items}
              />
            </View>
          );
        },
      },
      {
        id: "collapse-size-collapsible",
        title: { zh: "尺寸、边框与触发区域", en: "Size, Border & Collapsible Area" },
        description: {
          zh: "切换 small / middle / large 尺寸、bordered 边框及 collapsible（仅标题或仅图标可点击）。",
          en: "Toggle size density, outer border, and trigger region (header / icon / disabled).",
        },
        code: `<Collapse size={size()} bordered={bordered()} collapsible={trigger()} items={items} />`,
        render: () => {
          const size = signal<"small" | "middle" | "large">("middle");
          const bordered = signal(true);
          const trigger = signal<"header" | "icon">("header");
          const items: CollapseItemType[] = [
            {
              key: "s1",
              label: t("第一项配置", "First Section"),
              children: <Text>{t("点击展开区域取决于 collapsible 属性。", "Expand trigger follows the collapsible prop.")}</Text>,
            },
            {
              key: "s2",
              label: t("第二项配置", "Second Section"),
              children: <Text>{t("不同尺寸自动应用对应内边距规范。", "Each size adjusts header and body padding.")}</Text>,
            },
          ];
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size={10} align="center">
                <Segmented
                  options={[
                    { label: "small", value: "small" },
                    { label: "middle", value: "middle" },
                    { label: "large", value: "large" },
                  ]}
                  value={size()}
                  onChange={(v) => size.set(v as "small" | "middle" | "large")}
                />
                <Segmented
                  options={[
                    { label: "header", value: "header" },
                    { label: "icon", value: "icon" },
                  ]}
                  value={trigger()}
                  onChange={(v) => trigger.set(v as "header" | "icon")}
                />
                <Switch size="small" checked={bordered()} onChange={(v) => bordered.set(Boolean(v))} />
                <Text style={{ fontSize: 12 }}>bordered</Text>
              </Space>
              <Collapse
                size={size()}
                bordered={bordered()}
                collapsible={trigger()}
                defaultActiveKey={["s1"]}
                items={items}
              />
            </View>
          );
        },
      },
      {
        id: "collapse-nested-custom-icon",
        title: { zh: "嵌套面板与自定义展开图标", en: "Nested Panel & Custom Icon" },
        description: {
          zh: "在面板内容中嵌套另一个 Collapse，并通过 expandIcon 替换默认箭头图标。",
          en: "Nest Collapse panels and replace the default caret via expandIcon.",
        },
        code: `<Collapse
  expandIcon={({ isActive }) => <Icon name={isActive ? "minus-square" : "plus-square"} size={14} />}
  items={nestedItems}
/>`,
        render: () => {
          const { token } = useToken();
          const items: CollapseItemType[] = [
            {
              key: "outer-1",
              label: t("外层分组：主题系统", "Outer Group: Theme System"),
              children: (
                <Collapse
                  size="small"
                  defaultActiveKey={["inner-1"]}
                  items={[
                    {
                      key: "inner-1",
                      label: t("子项：颜色算法", "Child: Color Algorithms"),
                      children: <Text>{t("内置 defaultAlgorithm、darkAlgorithm 与 compactAlgorithm。", "Ships with default, dark, and compact algorithms.")}</Text>,
                    },
                    {
                      key: "inner-2",
                      label: t("子项：设计变量", "Child: Design Tokens"),
                      children: <Text>{t("支持在任意子树通过 ConfigProvider 动态覆盖。", "Override tokens per subtree via ConfigProvider.")}</Text>,
                    },
                  ]}
                />
              ),
            },
            {
              key: "outer-2",
              label: t("外层分组：动效参数", "Outer Group: Motion"),
              children: <Text>{t("所有弹层和展开态均采用平滑过渡曲线。", "Smooth easing curves across overlays and panels.")}</Text>,
            },
          ];
          return (
            <Collapse
              defaultActiveKey={["outer-1"]}
              expandIcon={({ isActive }) => (
                <Icon
                  name={isActive ? "minus-square" : "plus-square"}
                  size={14}
                  color={isActive ? token().colorPrimary : token().colorTextSecondary}
                />
              )}
              items={items}
            />
          );
        },
      },
    ],
    api: [
      { name: "items", description: { zh: "折叠面板配置数组", en: "Array of collapse panel definitions" }, type: "CollapseItemType[]" },
      { name: "activeKey", description: { zh: "当前激活面板的 key（受控）", en: "Controlled active panel keys" }, type: "string[] | string" },
      { name: "defaultActiveKey", description: { zh: "默认展开面板的 key", en: "Initial active panel keys" }, type: "string[] | string" },
      { name: "accordion", description: { zh: "手风琴模式，同时只展开一个", en: "Allow only one panel open at a time" }, type: "boolean", defaultValue: "false" },
      { name: "ghost", description: { zh: "使折叠面板背景透明且无边框", en: "Transparent borderless ghost styling" }, type: "boolean", defaultValue: "false" },
      { name: "bordered", description: { zh: "带边框风格的折叠面板", en: "Toggle outer border" }, type: "boolean", defaultValue: "true" },
      { name: "size", description: { zh: "面板尺寸", en: "Panel size" }, type: "'small' | 'middle' | 'large'", defaultValue: "'middle'" },
      { name: "collapsible", description: { zh: "可折叠触发区域", en: "Collapsible trigger area" }, type: "'header' | 'icon' | 'disabled'" },
      { name: "expandIconPlacement", description: { zh: "展开图标位置", en: "Expand icon position" }, type: "'start' | 'end'", defaultValue: "'start'" },
      { name: "onChange", description: { zh: "切换面板时的回调", en: "Callback when active keys change" }, type: "(keys: string[]) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Collapse root container" } },
      { name: "header", description: { zh: "面板头部触发区域", en: "Panel header row" } },
      { name: "title", description: { zh: "面板标题容器", en: "Panel header title wrapper" } },
      { name: "icon", description: { zh: "展开箭头图标容器", en: "Expand icon wrapper" } },
      { name: "body", description: { zh: "面板内容区", en: "Panel content area" } },
    ],
    tokens: [
      { name: "colorFillAlter", description: { zh: "面板标题背景色", en: "Header background color" }, type: "string", defaultValue: "rgba(0,0,0,0.02)" },
      { name: "colorBorder", description: { zh: "边框与分割线颜色", en: "Border and divider color" }, type: "string", defaultValue: "#d9d9d9" },
      { name: "borderRadiusLG", description: { zh: "折叠面板圆角", en: "Outer border radius" }, type: "number", defaultValue: "8" },
    ],
  },

  // 7. Descriptions
  {
    name: "descriptions",
    title: "Descriptions",
    subtitle: "描述列表",
    category: "data-display",
    description: {
      zh: "成组展示多个只读字段，常见于详情页与资源概览。",
      en: "Display multiple read-only key-value fields cleanly for detail views and summaries.",
    },
    whenToUse: {
      zh: [
        "展示订单、用户、服务器等实体的结构化属性。",
        "支持带边框表格布局、垂直堆叠以及跨列 span。",
      ],
      en: [
        "Present structured metadata for orders, users, or resources.",
        "Switch between bordered grid, vertical layout, and multi-column spans.",
      ],
    },
    badge: "Bordered / vertical / span",
    demos: [
      {
        id: "descriptions-interactive",
        title: { zh: "边框、布局与尺寸切换", en: "Bordered, Layout & Size" },
        description: {
          zh: "实时切换 bordered、horizontal / vertical 与 small / middle / default 尺寸。",
          en: "Toggle bordered grid, horizontal vs. vertical layout, and sizing.",
        },
        code: `const bordered = signal(true);
const layout = signal<"horizontal" | "vertical">("horizontal");
const size = signal<"small" | "middle" | "default">("middle");

<Descriptions
  title="Cloud Service"
  bordered={bordered()}
  layout={layout()}
  size={size()}
  column={2}
  items={items}
/>`,
        render: () => {
          const { token } = useToken();
          const bordered = signal(true);
          const layout = signal<"horizontal" | "vertical">("horizontal");
          const size = signal<"small" | "middle" | "default">("middle");
          const editing = signal(false);

          const items: DescriptionsItemType[] = [
            { key: "product", label: t("产品名称", "Product"), children: <Text>Cloud Database</Text> },
            { key: "billing", label: t("计费方式", "Billing"), children: <Text>Prepaid</Text> },
            { key: "time", label: t("创建时间", "Created"), children: <Text>2026-12-01 14:20</Text> },
            {
              key: "status",
              label: t("运行状态", "Status"),
              children: <Badge status="processing" text={t("运行中", "Running")} />,
            },
            {
              key: "config",
              label: t("规格配置", "Config Info"),
              span: 2,
              children: (
                <Text style={{ lineHeight: 20 }}>
                  {t(
                    "4 vCPU · 16 GB RAM · SSD 500 GB · 区域: ap-southeast-1",
                    "4 vCPU · 16 GB RAM · SSD 500 GB · Region: ap-southeast-1",
                  )}
                </Text>
              ),
            },
          ];

          return (
            <View style={{ gap: 14 }}>
              <Space wrap size={12} align="center">
                <Space size={6} align="center">
                  <Switch size="small" checked={bordered()} onChange={(v) => bordered.set(Boolean(v))} />
                  <Text style={{ fontSize: 13 }}>Bordered</Text>
                </Space>
                <Segmented
                  options={[
                    { label: t("水平", "Horizontal"), value: "horizontal" },
                    { label: t("垂直", "Vertical"), value: "vertical" },
                  ]}
                  value={layout()}
                  onChange={(v) => layout.set(v as "horizontal" | "vertical")}
                />
                <Segmented
                  options={[
                    { label: "small", value: "small" },
                    { label: "middle", value: "middle" },
                    { label: "default", value: "default" },
                  ]}
                  value={size()}
                  onChange={(v) => size.set(v as "small" | "middle" | "default")}
                />
              </Space>
              <Descriptions
                title={editing() ? t("实例详情（编辑中）", "Instance Detail (Editing)") : t("实例详情", "Instance Detail")}
                extra={
                  <Button
                    size="small"
                    type={editing() ? "default" : "primary"}
                    onPress={() => editing.update((v) => !v)}
                  >
                    {editing() ? t("完成", "Done") : t("编辑", "Edit")}
                  </Button>
                }
                bordered={bordered()}
                layout={layout()}
                size={size()}
                column={2}
                items={items}
                style={{ backgroundColor: token().colorBgContainer }}
              />
            </View>
          );
        },
      },
      {
        id: "descriptions-columns",
        title: { zh: "动态列数", en: "Responsive Columns" },
        description: {
          zh: "切换每行展示列数，末项自动填满剩余宽度。",
          en: "Adjust columns per row; the final item fills remaining space.",
        },
        code: `const cols = signal(3);
<Descriptions column={cols()} items={items} />`,
        render: () => {
          const cols = signal(3);
          const items: DescriptionsItemType[] = [
            { key: "1", label: t("用户名", "UserName"), children: <Text>Zhou Maomao</Text> },
            { key: "2", label: t("电话", "Phone"), children: <Text>18100000000</Text> },
            { key: "3", label: t("城市", "Live"), children: <Text>Hangzhou</Text> },
            { key: "4", label: t("备注", "Remark"), children: <Text>Enterprise</Text> },
            { key: "5", label: t("地址", "Address"), children: <Text>No. 18 Wantang Road, West Lake District</Text> },
          ];
          return (
            <View style={{ gap: 14 }}>
              <Segmented
                options={[
                  { label: "1 col", value: 1 },
                  { label: "2 cols", value: 2 },
                  { label: "3 cols", value: 3 },
                ]}
                value={cols()}
                onChange={(v) => cols.set(Number(v))}
              />
              <Descriptions column={cols()} items={items} />
            </View>
          );
        },
      },
      {
        id: "descriptions-span-colon",
        title: { zh: "自动填充 (span='filled') 与冒号", en: "Filled Span & Colon Toggle" },
        description: {
          zh: "使用 span: 'filled' 让某项自动填满所在行剩余列；无边框模式下可关闭冒号。",
          en: "Set span: 'filled' to absorb remaining row columns, and toggle label colons.",
        },
        code: `<Descriptions
  colon={showColon()}
  column={3}
  items={[
    { key: "1", label: "Order ID", children: "ORD-2026-09" },
    { key: "2", label: "Note", span: "filled", children: "Auto-fills remaining 2 columns" },
  ]}
/>`,
        render: () => {
          const showColon = signal(true);
          const items: DescriptionsItemType[] = [
            { key: "1", label: t("订单号", "Order ID"), children: <Text>ORD-2026-09</Text> },
            { key: "2", label: t("备注", "Note"), span: "filled", children: <Text>{t("自动占据本行剩余两列宽度。", "Automatically expands to fill the remaining two columns.")}</Text> },
            { key: "3", label: t("负责人", "Owner"), children: <Text>Lin</Text> },
            { key: "4", label: t("渠道", "Channel"), children: <Text>Web</Text> },
            { key: "5", label: t("金额", "Amount"), children: <Text>$1,280.00</Text> },
          ];
          return (
            <View style={{ gap: 12 }}>
              <Space size={8} align="center">
                <Switch size="small" checked={showColon()} onChange={(v) => showColon.set(Boolean(v))} />
                <Text style={{ fontSize: 13 }}>colon</Text>
              </Space>
              <Descriptions colon={showColon()} column={3} items={items} />
            </View>
          );
        },
      },
      {
        id: "descriptions-custom-render",
        title: { zh: "自定义渲染与样式", en: "Custom Render & Cell Styles" },
        description: {
          zh: "通过 labelRender / contentRender 和 labelStyle / contentStyle 统一格式化所有字段。",
          en: "Format every item consistently with labelRender, contentRender, and cell styles.",
        },
        code: `<Descriptions
  bordered
  column={2}
  labelRender={({ item }) => <Tag color="blue">{item.label}</Tag>}
  contentRender={({ value }) => <Text style={{ fontWeight: "600" }}>{value}</Text>}
  items={items}
/>`,
        render: () => {
          const { token } = useToken();
          const items: DescriptionsItemType[] = [
            { key: "env", label: "ENV", children: <Text>production</Text> },
            { key: "ver", label: "VERSION", children: <Text>v1.9.0</Text> },
            { key: "reg", label: "REGION", children: <Text>ap-east-1</Text> },
            { key: "sla", label: "SLA", children: <Text>99.99%</Text> },
          ];
          return (
            <Descriptions
              bordered
              size="small"
              column={2}
              labelStyle={{ backgroundColor: token().colorPrimaryBg }}
              labelRender={({ item }) => (
                <Text style={{ fontSize: 12, fontWeight: "600", color: token().colorPrimary }}>{item.label}</Text>
              )}
              contentRender={({ value }) => (
                <Text style={{ fontWeight: "600", color: token().colorTextHeading }}>{value}</Text>
              )}
              items={items}
            />
          );
        },
      },
    ],
    api: [
      { name: "items", description: { zh: "描述项配置列表", en: "Array of description items" }, type: "DescriptionsItemType[]" },
      { name: "title", description: { zh: "描述列表标题", en: "Title above descriptions" }, type: "JSX.Element" },
      { name: "extra", description: { zh: "操作区域", en: "Right-aligned header action area" }, type: "JSX.Element" },
      { name: "bordered", description: { zh: "是否展示边框", en: "Render bordered table-style cells" }, type: "boolean", defaultValue: "false" },
      { name: "column", description: { zh: "每行放置的字段数量", en: "Columns per row or responsive map" }, type: "number | Partial<Record<Breakpoint, number>>", defaultValue: "3" },
      { name: "layout", description: { zh: "描述布局方向", en: "Label/content arrangement" }, type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'" },
      { name: "size", description: { zh: "单元格内边距尺寸", en: "Cell density size" }, type: "'default' | 'middle' | 'small'", defaultValue: "'default'" },
      { name: "colon", description: { zh: "无边框模式下是否显示冒号", en: "Show colon after labels when unbordered" }, type: "boolean", defaultValue: "true" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root container" } },
      { name: "header", description: { zh: "顶部标题栏", en: "Header row" } },
      { name: "title", description: { zh: "标题元素", en: "Title wrapper" } },
      { name: "extra", description: { zh: "操作元素", en: "Extra action wrapper" } },
      { name: "label", description: { zh: "字段标签单元格", en: "Item label cell" } },
      { name: "content", description: { zh: "字段值单元格", en: "Item content cell" } },
    ],
    tokens: [
      { name: "colorFillAlter", description: { zh: "带边框标签单元格背景", en: "Bordered label cell background" }, type: "string", defaultValue: "rgba(0,0,0,0.02)" },
      { name: "colorBorderSecondary", description: { zh: "单元格分割线颜色", en: "Cell border color" }, type: "string", defaultValue: "#f0f0f0" },
      { name: "colorTextSecondary", description: { zh: "标签文本颜色", en: "Label text color" }, type: "string", defaultValue: "rgba(0,0,0,0.65)" },
    ],
  },

  // 8. Empty
  {
    name: "empty",
    title: "Empty",
    subtitle: "空状态",
    category: "data-display",
    description: {
      zh: "空状态时的展示占位图，内置默认插画与简洁插画，并自适应暗黑模式。",
      en: "Placeholder graphic for empty states with default and simple built-in theme-aware illustrations.",
    },
    whenToUse: {
      zh: [
        "当目前没有数据时，用于显式用户提示。",
        "初始化场景或搜索筛选无结果时的引导创建操作。",
      ],
      en: [
        "Indicate no data is available in tables, lists, or views.",
        "Guide users to create content or clear filters on empty search results.",
      ],
    },
    badge: "Default / simple / actions",
    demos: [
      {
        id: "empty-variants",
        title: { zh: "默认与简洁插画切换", en: "Default & Simple Illustrations" },
        description: {
          zh: "切换 PRESENTED_IMAGE_DEFAULT 与 PRESENTED_IMAGE_SIMPLE，或隐藏描述文案。",
          en: "Toggle between default and simple SVG illustrations or hide description.",
        },
        code: `const mode = signal<"default" | "simple" | "none">("default");

<Empty
  image={mode() === "simple" ? Empty.PRESENTED_IMAGE_SIMPLE : mode() === "none" ? false : Empty.PRESENTED_IMAGE_DEFAULT}
  description="No matching records"
/>`,
        render: () => {
          const mode = signal<"default" | "simple" | "custom">("default");
          const showDesc = signal(true);
          const created = signal(0);
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size={12} align="center">
                <Segmented
                  options={[
                    { label: t("默认", "Default"), value: "default" },
                    { label: t("简洁", "Simple"), value: "simple" },
                    { label: t("带操作", "With Action"), value: "custom" },
                  ]}
                  value={mode()}
                  onChange={(v) => mode.set(v as "default" | "simple" | "custom")}
                />
                <Space size={6} align="center">
                  <Switch size="small" checked={showDesc()} onChange={(v) => showDesc.set(Boolean(v))} />
                  <Text style={{ fontSize: 13 }}>{t("显示描述", "Description")}</Text>
                </Space>
              </Space>
              <If when={mode() === "default"}>
                <Empty
                  image={Empty.PRESENTED_IMAGE_DEFAULT}
                  description={showDesc() ? undefined : false}
                />
              </If>
              <If when={mode() === "simple"}>
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={showDesc() ? t("暂无筛选结果", "No matching results") : false}
                />
              </If>
              <If when={mode() === "custom"}>
                <Empty
                  image={Empty.PRESENTED_IMAGE_DEFAULT}
                  description={showDesc() ? t("还没有创建项目", "No projects yet") : false}
                >
                  <Button
                    type="primary"
                    icon={<Icon name="plus" size={14} />}
                    onPress={() => created.update((n) => n + 1)}
                  >
                    {created() > 0 ? t(`已创建 ${created()} 个项目`, `Created ${created()}`) : t("立即创建", "Create Now")}
                  </Button>
                </Empty>
              </If>
            </View>
          );
        },
      },
      {
        id: "empty-create-reset",
        title: { zh: "空状态与创建交互", en: "Interactive Empty Action" },
        description: {
          zh: "模拟从空状态点击创建数据并支持清空恢复空状态。",
          en: "Click to create an item from the empty state, then clear back to empty.",
        },
        code: `const items = signal<string[]>([]);
<If when={items().length === 0}>
  <Empty description="No items"><Button onPress={() => items.set(["Alpha"])}>Add</Button></Empty>
</If>`,
        render: () => {
          const items = signal<string[]>([]);
          return (
            <If
              when={items().length === 0}
              else={
                <View style={{ gap: 10 }}>
                  <Space wrap size={8}>
                    <Each of={items()}>
                      {(name) => <Tag color="blue">{name()}</Tag>}
                    </Each>
                  </Space>
                  <Button size="small" onPress={() => items.set([])}>
                    {t("清空数据", "Clear All")}
                  </Button>
                </View>
              }
            >
              <Empty description={t("列表为空，点击按钮添加示例数据", "List is empty; add sample items")}>
                <Button
                  type="primary"
                  size="small"
                  onPress={() => items.set(["Design", "Components", "Docs"])}
                >
                  {t("加载示例", "Load Sample")}
                </Button>
              </Empty>
            </If>
          );
        },
      },
      {
        id: "empty-custom-image",
        title: { zh: "自定义图标与纯文本模式", en: "Custom Image & No-Image Mode" },
        description: {
          zh: "可将 image 替换为自定义图标组件，或传入 false / null 仅保留描述文案。",
          en: "Pass a custom icon as image, or set image={false} for a text-only empty state.",
        },
        code: `<Empty
  image={<Icon name="inbox" size={48} color={token().colorPrimary} />}
  imageStyle={{ height: 56 }}
  description="Inbox zero!"
/>`,
        render: () => {
          const { token } = useToken();
          const style = signal<"icon" | "none">("icon");
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                options={[
                  { label: t("自定义图标", "Custom Icon"), value: "icon" },
                  { label: t("无图片", "No Image"), value: "none" },
                ]}
                value={style()}
                onChange={(v) => style.set(v as "icon" | "none")}
              />
              <If when={style() === "icon"}>
                <Empty
                  image={<Icon name="inbox" size={44} color={token().colorPrimary} />}
                  imageStyle={{ height: 52 }}
                  description={t("收件箱已清空，干得漂亮！", "Inbox zero! All caught up.")}
                />
              </If>
              <If when={style() === "none"}>
                <Empty
                  image={false}
                  description={t("暂无评论记录", "No comments yet")}
                />
              </If>
            </View>
          );
        },
      },
      {
        id: "empty-search-filter",
        title: { zh: "搜索无结果空状态", en: "Search Filter Empty State" },
        description: {
          zh: "在过滤列表无匹配项时展示简洁插画并提供一键清除关键词按钮。",
          en: "Display PRESENTED_IMAGE_SIMPLE when search yields no matches, with a reset action.",
        },
        code: `<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={\`No results for "\${keyword()}"\`}>
  <Button size="small" onPress={() => keyword.set("")}>Clear Filter</Button>
</Empty>`,
        render: () => {
          const keyword = signal("zzz");
          const all = ["Avatar", "Badge", "Card", "Collapse", "Empty", "Image"];
          const filtered = () => {
            const q = keyword().trim().toLowerCase();
            return q ? all.filter((x) => x.toLowerCase().includes(q)) : all;
          };
          return (
            <View style={{ gap: 12 }}>
              <Input
                value={keyword()}
                allowClear
                placeholder={t("搜索组件名称...", "Search components...")}
                onChange={(e) => keyword.set(e.value)}
              />
              <If
                when={filtered().length > 0}
                else={
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={t(`未找到与「${keyword()}」匹配的组件`, `No matches for "${keyword()}"`)}
                  >
                    <Button size="small" onPress={() => keyword.set("")}>
                      {t("清空搜索词", "Clear Filter")}
                    </Button>
                  </Empty>
                }
              >
                <Space wrap size={8}>
                  <Each of={filtered()}>
                    {(item) => <Tag color="blue">{item()}</Tag>}
                  </Each>
                </Space>
              </If>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "image", description: { zh: "设置显示图片（传 false 隐藏）", en: "Custom image element, URI, or false to hide" }, type: "JSX.Element", defaultValue: "Empty.PRESENTED_IMAGE_DEFAULT" },
      { name: "imageStyle", description: { zh: "图片样式", en: "Custom style for image container" }, type: "StyleProp<ViewStyle & ImageStyle>" },
      { name: "description", description: { zh: "自定义描述内容（传 false 隐藏）", en: "Custom description text/node or false to hide" }, type: "JSX.Element" },
      { name: "children", description: { zh: "底部附加操作区", en: "Footer action content" }, type: "JSX.Element" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root container" } },
      { name: "image", description: { zh: "插画容器", en: "Image wrapper" } },
      { name: "description", description: { zh: "描述文本容器", en: "Description wrapper" } },
      { name: "footer", description: { zh: "底部操作容器", en: "Footer wrapper" } },
    ],
    tokens: [
      { name: "colorTextDescription", description: { zh: "空状态描述文字颜色", en: "Description text color" }, type: "string", defaultValue: "rgba(0,0,0,0.45)" },
      { name: "marginXL", description: { zh: "默认上下留白间距", en: "Default vertical padding" }, type: "number", defaultValue: "32" },
    ],
  },

  // 9. Image
  {
    name: "image",
    title: "Image",
    subtitle: "图片",
    category: "data-display",
    description: {
      zh: "可预览的图片组件，支持全屏灯箱缩放、旋转、镜像翻转、容错回退与多图组浏览。",
      en: "Enhanced image with fullscreen lightbox preview, zoom/rotate/flip toolbar, error fallback, and group gallery.",
    },
    whenToUse: {
      zh: [
        "需要展示图片并支持点击放大、旋转、键盘左右切换。",
        "加载失败时自动回退至备用占位图。",
      ],
      en: [
        "Display media that users can inspect in a fullscreen lightbox.",
        "Provide graceful fallback graphics when image sources fail.",
      ],
    },
    badge: "Lightbox preview / group / fallback",
    demos: [
      {
        id: "image-preview",
        title: { zh: "单图灯箱预览", en: "Single Image Lightbox" },
        description: {
          zh: "点击图片打开全屏灯箱，支持放大缩小、左右旋转、水平/垂直翻转与键盘 Esc 关闭。",
          en: "Click the image to open the lightbox with zoom, rotate, flip, and Escape key support.",
        },
        code: `<Image width={220} height={120} src={artBlue} alt="Landscape" />`,
        render: () => {
          const { token } = useToken();
          const open = signal(false);
          return (
            <Space size={16} align="center" wrap>
              <Image
                width={220}
                height={120}
                src={SAMPLE_ART_BLUE}
                alt="Daybreak gradient artwork"
                style={{ borderRadius: token().borderRadiusLG, overflow: "hidden" }}
                preview={{
                  open: open(),
                  onOpenChange: (next) => open.set(next),
                }}
              />
              <View style={{ gap: 8 }}>
                <Button type="primary" size="small" icon={<Icon name="eye" size={14} />} onPress={() => open.set(true)}>
                  {t("打开灯箱预览", "Open Preview")}
                </Button>
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {t("支持 +/- 缩放、旋转与镜像翻转", "Supports +/- zoom, rotate, and flip")}
                </Text>
              </View>
            </Space>
          );
        },
      },
      {
        id: "image-group-fallback",
        title: { zh: "多图组预览与加载容错", en: "PreviewGroup & Fallback" },
        description: {
          zh: "点击任意缩略图即可在同一灯箱中左右切换全部图片；右侧演示加载失败回退。",
          en: "Click any thumbnail to browse the gallery in a shared lightbox; right shows error fallback.",
        },
        code: `<ImagePreviewGroup>
  <Space size={12}>
    <Image width={110} height={74} src={artBlue} />
    <Image width={110} height={74} src={artPurple} />
    <Image width={110} height={74} src={artEmerald} />
  </Space>
</ImagePreviewGroup>`,
        render: () => {
          const { token } = useToken();
          const broken = signal(true);
          return (
            <View style={{ gap: 16 }}>
              <ImagePreviewGroup>
                <Space wrap size={10}>
                  <Image
                    width={116}
                    height={74}
                    src={SAMPLE_ART_BLUE}
                    alt="Blue"
                    style={{ borderRadius: token().borderRadius, overflow: "hidden" }}
                  />
                  <Image
                    width={116}
                    height={74}
                    src={SAMPLE_ART_PURPLE}
                    alt="Purple"
                    style={{ borderRadius: token().borderRadius, overflow: "hidden" }}
                  />
                  <Image
                    width={116}
                    height={74}
                    src={SAMPLE_ART_EMERALD}
                    alt="Emerald"
                    style={{ borderRadius: token().borderRadius, overflow: "hidden" }}
                  />
                </Space>
              </ImagePreviewGroup>
              <Space size={12} align="center" wrap>
                <Image
                  width={120}
                  height={76}
                  src={broken() ? "data:image/png;base64,invalid" : SAMPLE_ART_EMERALD}
                  fallback={SAMPLE_FALLBACK}
                  preview={false}
                  style={{ borderRadius: token().borderRadius, overflow: "hidden" }}
                />
                <Button size="small" onPress={() => broken.update((v) => !v)}>
                  {broken() ? t("修复图片地址", "Restore Source") : t("模拟加载失败", "Simulate Error")}
                </Button>
              </Space>
            </View>
          );
        },
      },
      {
        id: "image-object-fit",
        title: { zh: "填充模式与自定义遮罩文案", en: "Object Fit & Custom Mask" },
        description: {
          zh: "切换 cover / contain / fill 填充模式，并通过 preview.mask 自定义悬停提示。",
          en: "Compare cover/contain/fill resize modes and customize the hover preview mask.",
        },
        code: `<Image
  width={160}
  height={140}
  objectFit={fit()}
  src={artBlue}
  preview={{ mask: <Text style={{ color: "#fff" }}>Zoom In</Text> }}
/>`,
        render: () => {
          const { token } = useToken();
          const fit = signal<"cover" | "contain" | "fill">("cover");
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                options={[
                  { label: "cover", value: "cover" },
                  { label: "contain", value: "contain" },
                  { label: "fill", value: "fill" },
                ]}
                value={fit()}
                onChange={(v) => fit.set(v as "cover" | "contain" | "fill")}
              />
              <View
                style={{
                  alignSelf: "flex-start",
                  borderRadius: token().borderRadiusLG,
                  borderWidth: 1,
                  borderColor: token().colorBorderSecondary,
                  backgroundColor: token().colorFillAlter,
                  overflow: "hidden",
                }}
              >
                <Image
                  width={180}
                  height={150}
                  objectFit={fit()}
                  src={SAMPLE_ART_PURPLE}
                  preview={{
                    mask: (
                      <Space size={6} align="center">
                        <Icon name="zoom-in" size={14} color="#ffffff" />
                        <Text style={{ color: "#ffffff", fontSize: 13 }}>{t("放大查看", "Zoom")}</Text>
                      </Space>
                    ),
                  }}
                />
              </View>
            </View>
          );
        },
      },
      {
        id: "image-custom-toolbar",
        title: { zh: "自定义预览工具栏与缩放范围", en: "Custom Toolbar & Scale Bounds" },
        description: {
          zh: "通过 preview.countRender 与 preview.actionsRender 定制灯箱计数及底部操作条，并设置 minScale / maxScale。",
          en: "Customize the lightbox counter and toolbar via countRender/actionsRender with custom scale limits.",
        },
        code: `<Image
  src={artEmerald}
  preview={{
    minScale: 0.5,
    maxScale: 3,
    countRender: (curr, total) => <Text>{\`\${curr} / \${total}\`}</Text>,
    actionsRender: (origin, { actions }) => <Space>{origin}<Button size="small" onPress={actions.onReset}>Reset</Button></Space>,
  }}
/>`,
        render: () => {
          const { token } = useToken();
          return (
            <Space size={14} align="center" wrap>
              <Image
                width={190}
                height={110}
                src={SAMPLE_ART_EMERALD}
                style={{ borderRadius: token().borderRadiusLG, overflow: "hidden" }}
                preview={{
                  minScale: 0.5,
                  maxScale: 3,
                  scaleStep: 0.5,
                  countRender: (curr, total) => (
                    <Tag color="blue">{`${t("图片", "Image")} ${curr} / ${total}`}</Tag>
                  ),
                  actionsRender: (origin, info) => (
                    <Space size={12} align="center">
                      {origin}
                      <Button size="small" onPress={() => info.actions.onReset()}>
                        {t("重置", "Reset")}
                      </Button>
                    </Space>
                  ),
                }}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {t("点击图片打开灯箱，查看底部「重置」扩展按钮与缩放步进。", "Click to open lightbox with the extra Reset control.")}
              </Text>
            </Space>
          );
        },
      },
    ],
    api: [
      { name: "src", description: { zh: "图片地址或资源对象", en: "Image URL or asset" }, type: "string | ImageAsset" },
      { name: "fallback", description: { zh: "加载失败容错地址", en: "Fallback image shown on error" }, type: "string | ImageAsset" },
      { name: "width", description: { zh: "图像宽度", en: "Image width" }, type: "number | string" },
      { name: "height", description: { zh: "图像高度", en: "Image height" }, type: "number | string" },
      { name: "objectFit", description: { zh: "填充裁剪方式", en: "Image resize mode" }, type: "'cover' | 'contain' | 'fill' | 'none' | 'scale-down'", defaultValue: "'cover'" },
      { name: "preview", description: { zh: "预览灯箱参数（传 false 关闭）", en: "Lightbox preview config or false" }, type: "boolean | PreviewConfig", defaultValue: "true" },
      { name: "items", description: { zh: "Image.PreviewGroup 图片列表", en: "Image array for PreviewGroup" }, type: "PreviewGroupItem[]" },
    ],
    semantic: [
      { name: "root", description: { zh: "图片外层容器", en: "Root wrapper element" } },
      { name: "image", description: { zh: "实际图像元素", en: "Underlying image node" } },
      { name: "cover", description: { zh: "悬停预览遮罩层", en: "Hover preview mask overlay" } },
    ],
    tokens: [
      { name: "zIndexPopup", description: { zh: "灯箱预览层层级", en: "Preview lightbox z-index" }, type: "number", defaultValue: "1080" },
      { name: "previewOperationColor", description: { zh: "预览工具栏图标颜色", en: "Preview toolbar icon color" }, type: "string", defaultValue: "rgba(255,255,255,0.65)" },
      { name: "previewOperationSize", description: { zh: "预览工具栏图标尺寸", en: "Preview toolbar icon size" }, type: "number", defaultValue: "18" },
      { name: "colorBgMask", description: { zh: "灯箱遮罩背景色", en: "Lightbox mask background" }, type: "string", defaultValue: "rgba(0,0,0,0.45)" },
    ],
  },

  // 10. Listy
  {
    name: "listy",
    title: "Listy",
    subtitle: "列表",
    category: "data-display",
    description: {
      zh: "通用高效列表组件，支持虚拟滚动、分组吸顶、网格布局、边框与分页。",
      en: "Flexible data list supporting virtualization, sticky groups, grid mode, borders, and pagination.",
    },
    whenToUse: {
      zh: [
        "展示连续结构化记录、动态消息或资源卡片。",
        "大数据量时传入固定 height 自动启用 NSH 虚拟滚动。",
      ],
      en: [
        "Render structured rows, feeds, or catalog cards.",
        "Enable native virtualized scrolling automatically by specifying a numeric height.",
      ],
    },
    badge: "Bordered / pagination / grid",
    demos: [
      {
        id: "listy-bordered-pagination",
        title: { zh: "带边框与分页列表", en: "Bordered List with Pagination" },
        description: {
          zh: "可实时切换边框、密度尺寸与加载状态，并支持翻页浏览全部条目。",
          en: "Toggle bordered style, density size, and loading overlay with built-in pagination.",
        },
        code: `<Listy
  bordered
  header="Component Updates"
  pagination={{ pageSize: 3 }}
  items={data}
  itemRender={(item) => <View>...</View>}
/>`,
        render: () => {
          const { token } = useToken();
          const bordered = signal(true);
          const loading = signal(false);
          const size = signal<"small" | "default" | "large">("default");

          const data = [
            { key: "1", title: "Avatar", tag: "v1.0", desc: t("支持字符缩放与溢出浮层。", "Auto font scaling and overflow group popover.") },
            { key: "2", title: "Badge", tag: "New", desc: t("支持状态点、脉冲与 Ribbon 缎带。", "Status dots, ping pulse, and ribbon corner tags.") },
            { key: "3", title: "BorderBeam", tag: "Canvas", desc: t("基于 NSH Canvas 的圆角流光描边。", "Smooth Canvas-rendered glowing border beam.") },
            { key: "4", title: "Card", tag: "Core", desc: t("支持封面、Meta、页签与网格。", "Supports cover, Meta, tabs, and inner Grid.") },
            { key: "5", title: "Carousel", tag: "Motion", desc: t("水平滑动与渐显切换走马灯。", "Scrollx and fade transitions with arrow controls.") },
            { key: "6", title: "Segmented", tag: "UI", desc: t("弹性滑块指示器的分段控制器。", "Segmented control with animated sliding thumb.") },
          ];

          return (
            <View style={{ gap: 14 }}>
              <Space wrap size={12} align="center">
                <Space size={6} align="center">
                  <Switch size="small" checked={bordered()} onChange={(v) => bordered.set(Boolean(v))} />
                  <Text style={{ fontSize: 13 }}>Bordered</Text>
                </Space>
                <Space size={6} align="center">
                  <Switch size="small" checked={loading()} onChange={(v) => loading.set(Boolean(v))} />
                  <Text style={{ fontSize: 13 }}>Loading</Text>
                </Space>
                <Segmented
                  options={[
                    { label: "small", value: "small" },
                    { label: "default", value: "default" },
                    { label: "large", value: "large" },
                  ]}
                  value={size()}
                  onChange={(v) => size.set(v as "small" | "default" | "large")}
                />
              </Space>

              <Listy
                bordered={bordered()}
                loading={loading()}
                size={size()}
                header={t("数据展示组件动态", "Data Display Updates")}
                footer={<Text style={{ fontSize: 12, color: token().colorTextDescription }}>{t("共 6 条记录", "6 items total")}</Text>}
                pagination={{ pageSize: 3, align: "end" }}
                items={data}
                itemRender={(item) => (
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1 }}>
                      <Avatar size={32} style={{ backgroundColor: token().colorPrimary }}>
                        {item.title.slice(0, 1)}
                      </Avatar>
                      <View style={{ gap: 2, flex: 1 }}>
                        <Text style={{ fontWeight: "600", color: token().colorTextHeading }}>{item.title}</Text>
                        <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>{item.desc}</Text>
                      </View>
                    </View>
                    <Tag color="blue">{item.tag}</Tag>
                  </View>
                )}
              />
            </View>
          );
        },
      },
      {
        id: "listy-grid",
        title: { zh: "网格模式", en: "Grid Layout" },
        description: {
          zh: "通过 grid 配置将列表渲染为多列卡片网格。",
          en: "Render items as a responsive multi-column card grid via the grid prop.",
        },
        code: `<Listy grid={{ gutter: 12, column: 2 }} items={cards} itemRender={(item) => <Card>...</Card>} />`,
        render: () => {
          const cols = signal(2);
          const cards = [
            { key: "a", title: "Alpha", desc: "Design Tokens" },
            { key: "b", title: "Beta", desc: "Theme Engine" },
            { key: "c", title: "Gamma", desc: "Locale Packs" },
            { key: "d", title: "Delta", desc: "Icon Library" },
          ];
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                options={[
                  { label: "2 cols", value: 2 },
                  { label: "4 cols", value: 4 },
                ]}
                value={cols()}
                onChange={(v) => cols.set(Number(v))}
              />
              <Listy
                grid={{ gutter: [10, 10], column: cols() }}
                items={cards}
                itemRender={(item) => (
                  <Card size="small" title={item.title}>
                    <Text style={{ fontSize: 12 }}>{item.desc}</Text>
                  </Card>
                )}
              />
            </View>
          );
        },
      },
      {
        id: "listy-virtual-scroll",
        title: { zh: "虚拟滚动与 scrollTo", en: "Virtual Scroll & scrollTo" },
        description: {
          zh: "指定固定 height 自动启用虚拟滚动，并通过 ListyRef.scrollTo 精准跳转至指定 key 或顶部。",
          en: "Set a fixed numeric height for native virtualization and jump with ref.scrollTo().",
        },
        code: `const ref = signal<ListyRef | null>(null);
<Button onPress={() => ref()?.scrollTo({ key: "row-120", align: "top" })}>Jump #120</Button>
<Listy ref={(api) => ref.set(api)} height={220} items={rows} itemRender={...} />`,
        render: () => {
          const { token } = useToken();
          const listRef = signal<ListyRef | null>(null);
          const rows = Array.from({ length: 200 }, (_, i) => ({
            key: `row-${i + 1}`,
            title: `${t("虚拟列表项", "Virtual Item")} #${i + 1}`,
            meta: `idx=${i}`,
          }));
          return (
            <View style={{ gap: 10 }}>
              <Space wrap size={8}>
                <Button size="small" onPress={() => listRef()?.scrollTo(0)}>
                  {t("回到顶部", "Top")}
                </Button>
                <Button size="small" type="primary" onPress={() => listRef()?.scrollTo({ key: "row-80", align: "top" })}>
                  {t("跳到 #80", "Jump #80")}
                </Button>
                <Button size="small" onPress={() => listRef()?.scrollTo({ key: "row-180", align: "top" })}>
                  {t("跳到 #180", "Jump #180")}
                </Button>
              </Space>
              <Listy
                ref={(api) => listRef.set(api)}
                bordered
                height={200}
                estimatedItemSize={44}
                items={rows}
                itemRender={(item) => (
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={{ color: token().colorText }}>{item.title}</Text>
                    <Tag>{item.meta}</Tag>
                  </View>
                )}
              />
            </View>
          );
        },
      },
      {
        id: "listy-grouped-empty",
        title: { zh: "分组列表与空态提示", en: "Grouped List & Empty State" },
        description: {
          zh: "通过 group 按字段自动分组渲染标题栏，并支持一键清空查看 emptyText。",
          en: "Group records automatically via the group prop, or clear to inspect emptyText.",
        },
        code: `<Listy
  bordered
  group={{ key: "group", title: (k, items) => <Text>{\`\${k} (\${items.length})\`}</Text> }}
  items={data}
  itemRender={(item) => <Text>{item.name}</Text>}
/>`,
        render: () => {
          const { token } = useToken();
          const showEmpty = signal(false);
          const records = [
            { key: "1", group: "General", name: "Button" },
            { key: "2", group: "General", name: "Icon" },
            { key: "3", group: "Layout", name: "Flex" },
            { key: "4", group: "Layout", name: "Splitter" },
            { key: "5", group: "Feedback", name: "Modal" },
            { key: "6", group: "Feedback", name: "Drawer" },
          ];
          return (
            <View style={{ gap: 10 }}>
              <Space size={8} align="center">
                <Switch size="small" checked={showEmpty()} onChange={(v) => showEmpty.set(Boolean(v))} />
                <Text style={{ fontSize: 13 }}>{t("模拟空数据", "Simulate Empty")}</Text>
              </Space>
              <Listy
                bordered
                size="small"
                items={showEmpty() ? [] : records}
                emptyText={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t("暂无分组数据", "No grouped items")} />}
                group={{
                  key: "group",
                  title: (gKey, list) => (
                    <Text style={{ fontWeight: "600", fontSize: 12, color: token().colorPrimary }}>
                      {`${gKey} (${list.length})`}
                    </Text>
                  ),
                }}
                itemRender={(item) => <Text style={{ color: token().colorText }}>{item.name}</Text>}
              />
            </View>
          );
        },
      },
    ],
    api: [
      { name: "items", description: { zh: "数据源数组（别名 dataSource）", en: "List data array (alias: dataSource)" }, type: "readonly T[]" },
      { name: "itemRender", description: { zh: "单项渲染函数（别名 renderItem）", en: "Item render function (alias: renderItem)" }, type: "(item: T, index: number) => JSX.Element" },
      { name: "bordered", description: { zh: "是否显示外边框", en: "Display outer border" }, type: "boolean", defaultValue: "false" },
      { name: "split", description: { zh: "是否展示分割线", en: "Show dividers between rows" }, type: "boolean", defaultValue: "true" },
      { name: "size", description: { zh: "列表尺寸密度", en: "Row padding density" }, type: "'small' | 'default' | 'large'", defaultValue: "'default'" },
      { name: "pagination", description: { zh: "分页配置（false 禁用）", en: "Pagination config or false" }, type: "false | ListyPaginationConfig" },
      { name: "grid", description: { zh: "网格列数与间距配置", en: "Multi-column grid configuration" }, type: "ListyGridConfig" },
      { name: "height", description: { zh: "固定数字高度时自动开启虚拟列表", en: "Fixed numeric height enables virtualization" }, type: "number | string" },
    ],
    semantic: [
      { name: "root", description: { zh: "列表根容器", en: "List root container" } },
      { name: "header", description: { zh: "头部容器", en: "Header wrapper" } },
      { name: "item", description: { zh: "单个列表项", en: "Individual list row" } },
      { name: "groupHeader", description: { zh: "分组吸顶标题", en: "Sticky group header" } },
      { name: "footer", description: { zh: "底部容器", en: "Footer wrapper" } },
      { name: "empty", description: { zh: "空态容器", en: "Empty state wrapper" } },
    ],
    tokens: [
      { name: "itemPaddingBlock / Inline", description: { zh: "默认行内边距（12 / 16）", en: "Default row padding (12 / 16)" }, type: "number", defaultValue: "12 / 16" },
      { name: "colorBgContainer", description: { zh: "列表背景色", en: "List background color" }, type: "string", defaultValue: "#ffffff" },
      { name: "colorSplit", description: { zh: "行分割线颜色", en: "Row divider color" }, type: "string", defaultValue: "rgba(5,5,5,0.06)" },
      { name: "controlItemBgHover", description: { zh: "行悬停背景色", en: "Row hover background color" }, type: "string", defaultValue: "rgba(0,0,0,0.04)" },
    ],
  },

  // 11. Segmented
  {
    name: "segmented",
    title: "Segmented",
    subtitle: "分段控制器",
    category: "data-display",
    description: {
      zh: "用于展示多个选项并允许用户选择其中单个选项，内置平滑滑动的选中高亮块。",
      en: "Control for switching among mutually exclusive options with a smooth sliding selection thumb.",
    },
    whenToUse: {
      zh: [
        "在 2-5 个视图、筛选条件或模式之间快速切换。",
        "作为轻量级单选器或局部 Tabs 替代方案。",
      ],
      en: [
        "Switch between 2–5 views, filters, or display modes.",
        "Serve as a compact radio toggle or lightweight tab bar.",
      ],
    },
    badge: "Sliding thumb / icons / block",
    demos: [
      {
        id: "segmented-basic-icons",
        title: { zh: "带图标与动态选项", en: "Icons & Round Shape" },
        description: {
          zh: "切换选项查看平滑滑块动画，同时支持圆形 pill 外观与禁用态。",
          en: "Click options to see the smooth sliding thumb, plus round pill shape and disabled options.",
        },
        code: `const view = signal("kanban");
<Segmented
  shape="round"
  value={view()}
  onChange={(v) => view.set(String(v))}
  options={[
    { label: "List", value: "list", icon: <Icon name="bars" /> },
    { label: "Kanban", value: "kanban", icon: <Icon name="appstore" /> },
    { label: "Chart", value: "chart", icon: <Icon name="bar-chart" /> },
  ]}
/>`,
        render: () => {
          const { token } = useToken();
          const view = signal<string>("kanban");
          const shape = signal<"default" | "round">("default");
          const options: SegmentedOptions<string> = [
            { label: t("列表", "List"), value: "list", icon: <Icon name="bars" size={14} /> },
            { label: t("看板", "Kanban"), value: "kanban", icon: <Icon name="appstore" size={14} /> },
            { label: t("图表", "Chart"), value: "chart", icon: <Icon name="bar-chart" size={14} /> },
            { label: t("导出", "Export"), value: "export", icon: <Icon name="download" size={14} />, disabled: true },
          ];
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size={12} align="center">
                <Segmented
                  shape={shape()}
                  options={options}
                  value={view()}
                  onChange={(v) => view.set(v)}
                />
                <Button
                  size="small"
                  onPress={() => shape.update((s) => (s === "default" ? "round" : "default"))}
                >
                  {shape() === "round" ? t("默认圆角", "Default") : t("胶囊圆角", "Round")}
                </Button>
              </Space>
              <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                {`${t("当前视图：", "Selected view: ")}${view()}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "segmented-block-vertical",
        title: { zh: "通栏块级与尺寸", en: "Block, Vertical & Sizes" },
        description: {
          zh: "block 属性使其撑满父级宽度，也支持 vertical 垂直排列与 small / middle / large 尺寸。",
          en: "Stretch full width with block, orient vertically, or switch small/middle/large sizes.",
        },
        code: `<Segmented block size="large" options={["Daily", "Weekly", "Monthly", "Yearly"]} />`,
        render: () => {
          const size = signal<"small" | "middle" | "large">("middle");
          const period = signal("Weekly");
          return (
            <View style={{ gap: 14 }}>
              <Segmented
                options={[
                  { label: "Small", value: "small" },
                  { label: "Middle", value: "middle" },
                  { label: "Large", value: "large" },
                ]}
                value={size()}
                onChange={(v) => size.set(v as "small" | "middle" | "large")}
              />
              <Segmented
                block
                size={size()}
                options={["Daily", "Weekly", "Monthly", "Yearly"]}
                value={period()}
                onChange={(v) => period.set(String(v))}
              />
              <Segmented
                vertical
                size={size()}
                options={[
                  { label: t("实时", "Realtime"), value: "realtime", icon: <Icon name="thunderbolt" size={13} /> },
                  { label: t("日报", "Daily"), value: "daily", icon: <Icon name="calendar" size={13} /> },
                  { label: t("归档", "Archive"), value: "archive", icon: <Icon name="inbox" size={13} /> },
                ]}
                defaultValue="realtime"
              />
            </View>
          );
        },
      },
      {
        id: "segmented-custom-render",
        title: { zh: "自定义节点渲染 (labelRender)", en: "Custom labelRender" },
        description: {
          zh: "通过 labelRender 组合头像与副标题，构建更丰富的分段选项卡。",
          en: "Compose avatars and subtitles inside options using labelRender.",
        },
        code: `<Segmented
  options={members}
  labelRender={(opt) => (
    <View style={{ alignItems: "center", gap: 4 }}>
      <Avatar size={28}>{String(opt.value)[0]}</Avatar>
      <Text>{opt.label}</Text>
    </View>
  )}
/>`,
        render: () => {
          const { token } = useToken();
          const selected = signal("alice");
          const members = [
            { value: "alice", label: "Alice", role: "Design" },
            { value: "bob", label: "Bob", role: "Core" },
            { value: "carol", label: "Carol", role: "QA" },
          ];
          return (
            <View style={{ gap: 10 }}>
              <Segmented
                value={selected()}
                onChange={(v) => selected.set(String(v))}
                options={members}
                labelRender={(opt) => {
                  const found = members.find((m) => m.value === opt.value);
                  return (
                    <View style={{ alignItems: "center", paddingVertical: 6, paddingHorizontal: 8, gap: 4 }}>
                      <Avatar size={28} style={{ backgroundColor: token().colorPrimary }}>
                        {String(opt.label).slice(0, 1)}
                      </Avatar>
                      <Text style={{ fontSize: 13, fontWeight: "500" }}>{opt.label}</Text>
                      <Text style={{ fontSize: 11, color: token().colorTextDescription }}>{found?.role ?? ""}</Text>
                    </View>
                  );
                }}
              />
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("当前负责人：", "Active owner: ")}${selected()}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "segmented-disabled-dynamic",
        title: { zh: "动态加载选项与整体禁用", en: "Dynamic Options & Disabled" },
        description: {
          zh: "动态追加分段选项，并支持通过 disabled 属性一键禁用整个控制器。",
          en: "Append options dynamically and toggle overall disabled state.",
        },
        code: `<Segmented disabled={disabled()} options={opts()} value={val()} onChange={(v) => val.set(String(v))} />`,
        render: () => {
          const disabled = signal(false);
          const opts = signal(["Daily", "Weekly", "Monthly"]);
          const val = signal("Daily");
          const addMore = () => {
            if (opts().length < 5) {
              opts.update((prev) => [...prev, prev.length === 3 ? "Quarterly" : "Yearly"]);
            }
          };
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size={10} align="center">
                <Button size="small" disabled={opts().length >= 5} onPress={addMore}>
                  {t("追加选项", "Add Option")}
                </Button>
                <Button size="small" onPress={() => { opts.set(["Daily", "Weekly", "Monthly"]); val.set("Daily"); }}>
                  {t("重置", "Reset")}
                </Button>
                <Switch size="small" checked={disabled()} onChange={(v) => disabled.set(Boolean(v))} />
                <Text style={{ fontSize: 12 }}>disabled</Text>
              </Space>
              <Segmented
                disabled={disabled()}
                options={opts()}
                value={val()}
                onChange={(v) => val.set(String(v))}
              />
            </View>
          );
        },
      },
    ],
    api: [
      { name: "options", description: { zh: "数据化配置选项内容", en: "Array of options (strings, numbers, or objects)" }, type: "SegmentedOptions<T>" },
      { name: "value", description: { zh: "当前选中的值（受控）", en: "Controlled selected value" }, type: "string | number" },
      { name: "defaultValue", description: { zh: "默认选中的值", en: "Initial selected value" }, type: "string | number" },
      { name: "block", description: { zh: "将宽度调整为父元素宽度", en: "Fit width to parent container" }, type: "boolean", defaultValue: "false" },
      { name: "vertical", description: { zh: "垂直排列选项", en: "Arrange options vertically" }, type: "boolean", defaultValue: "false" },
      { name: "shape", description: { zh: "形状外观", en: "Corner shape style" }, type: "'default' | 'round'", defaultValue: "'default'" },
      { name: "size", description: { zh: "控件尺寸", en: "Component size" }, type: "'small' | 'middle' | 'large'", defaultValue: "'middle'" },
      { name: "onChange", description: { zh: "选项变化时的回调函数", en: "Callback when selected value changes" }, type: "(value: T) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "轨道根容器", en: "Track root container" } },
      { name: "item", description: { zh: "单个选项按钮", en: "Individual option item" } },
      { name: "icon", description: { zh: "图标容器", en: "Option icon wrapper" } },
      { name: "label", description: { zh: "文字容器", en: "Option label wrapper" } },
    ],
    tokens: [
      { name: "colorFillSecondary", description: { zh: "轨道背景色", en: "Track background color" }, type: "string", defaultValue: "rgba(0,0,0,0.06)" },
      { name: "colorBgContainer", description: { zh: "选中滑块背景色", en: "Active thumb background" }, type: "string", defaultValue: "#ffffff" },
      { name: "boxShadowTertiary", description: { zh: "滑块阴影", en: "Active thumb shadow" }, type: "string", defaultValue: "0 1px 2px rgba(0,0,0,0.08)" },
    ],
  },
];
