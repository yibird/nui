import { Clipboard, computed, Scroll, signal, Text, View } from "nsh";
import type { ScrollRef } from "nsh";
import {
  ALL_ICON_NAMES,
  Button,
  createFromIconfontCN,
  FloatButton,
  Icon,
  Input,
  message,
  Segmented,
  Space,
  Switch,
  Tag,
  Typography,
  useToken,
  type ButtonColorType,
  type ButtonVariantType,
  type IconName,
  type SizeType,
} from "nui";
import { t } from "../state";
import type { ComponentDocSpec } from "../types";

const CustomIcon = createFromIconfontCN({
  symbols: {
    "nui-bolt": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#1677ff"><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/></svg>`,
    "nui-spark": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#722ed1"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z"/></svg>`,
    "nui-leaf": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#00b96b"><path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z"/></svg>`,
  },
});

const ICON_GROUPS: Array<{ id: string; zh: string; en: string; match: (n: string) => boolean }> = [
  { id: "all", zh: "全部", en: "All", match: () => true },
  {
    id: "direction",
    zh: "方向",
    en: "Direction",
    match: (n) =>
      /^(up|down|left|right|double-|caret-|arrow-|swap|vertical-align|menu-|fullscreen|rotate-|enter|undo|redo)/.test(n),
  },
  {
    id: "suggestion",
    zh: "提示",
    en: "Suggested",
    match: (n) =>
      /(check|close|info|exclamation|warning|question|plus|minus|loading|verified|safety)/.test(n),
  },
  {
    id: "data",
    zh: "编辑与数据",
    en: "Edit & Data",
    match: (n) =>
      /(edit|delete|copy|file|folder|picture|camera|video|chart|table|form|filter|sort|code|search|upload|download|cloud|inbox|zoom|clear|sliders|holder)/.test(n),
  },
];

export const GENERAL_DOCS: ComponentDocSpec[] = [
  {
    name: "button",
    title: "Button",
    subtitle: "按钮",
    category: "general",
    badge: "Action trigger",
    description: {
      zh: "按钮用于开始一个即时操作，支持多种语义颜色、变体、尺寸、形状及加载状态。",
      en: "To trigger an operation with semantic colors, variants, sizes, shapes, and loading states.",
    },
    whenToUse: {
      zh: [
        "标记了一个（或封装一组）操作命令，响应用户点击行为，触发相应的业务逻辑。",
        "在表单提交、弹窗确认、工具栏操作等主次层级清晰的场景中使用。",
        "通过 primary、dashed、filled、text、link 等变体区分操作权重。",
      ],
      en: [
        "A button means an operation (or a series of operations). Clicking a button triggers corresponding business logic.",
        "Use across form submissions, dialog confirmations, and toolbars with clear visual hierarchy.",
        "Distinguish action emphasis with primary, dashed, filled, text, and link variants.",
      ],
    },
    demos: [
      {
        id: "button-variants-colors",
        title: { zh: "按钮类型、变体与语义色", en: "Types, Variants & Colors" },
        description: {
          zh: "主按钮、次按钮、虚线按钮、文本按钮与链接按钮，以及通过 color 与 variant 自由组合。",
          en: "Classic button types plus flexible combinations of semantic colors and variants.",
        },
        span: 2,
        code: `import { Button, Space } from "nui";

<Space wrap size="small">
  <Button type="primary">Primary</Button>
  <Button>Default</Button>
  <Button type="dashed">Dashed</Button>
  <Button type="text">Text</Button>
  <Button type="link">Link</Button>
</Space>
<Space wrap size="small">
  <Button color="primary" variant="solid">Solid</Button>
  <Button color="primary" variant="outlined">Outlined</Button>
  <Button color="primary" variant="filled">Filled</Button>
  <Button color="danger" variant="solid">Danger Solid</Button>
  <Button color="purple" variant="filled">Purple Filled</Button>
  <Button color="green" variant="outlined">Green Outlined</Button>
</Space>`,
        render: () => {
          const { token } = useToken();
          const selectedColor = signal<ButtonColorType>("primary");
          const colorOptions: Array<{ label: string; value: ButtonColorType }> = [
            { label: "default", value: "default" },
            { label: "primary", value: "primary" },
            { label: "danger", value: "danger" },
            { label: "purple", value: "purple" },
            { label: "green", value: "green" },
            { label: "orange", value: "orange" },
          ];
          const variants: ButtonVariantType[] = ["solid", "outlined", "dashed", "filled", "text", "link"];

          return (
            <View style={{ gap: 16 }}>
              <Space wrap size="small">
                <Button type="primary" onClick={() => message.info("Primary clicked")}>
                  {t("主按钮 Primary", "Primary")}
                </Button>
                <Button onClick={() => message.info("Default clicked")}>
                  {t("默认 Default", "Default")}
                </Button>
                <Button type="dashed">{t("虚线 Dashed", "Dashed")}</Button>
                <Button type="text">{t("文本 Text", "Text")}</Button>
                <Button type="link">{t("链接 Link", "Link")}</Button>
              </Space>

              <View
                style={{
                  gap: 10,
                  padding: 12,
                  borderRadius: token().borderRadius,
                  backgroundColor: token().colorFillQuaternary,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                    {t("切换语义色：", "Color:")}
                  </Text>
                  <Segmented
                    value={selectedColor()}
                    options={colorOptions}
                    onChange={(v) => selectedColor.set(v as ButtonColorType)}
                  />
                </View>
                <Space wrap size="small">
                  <Each of={variants} key={(v) => v}>
                    {(variant) => (
                      <Button color={selectedColor()} variant={variant()}>
                        {variant()}
                      </Button>
                    )}
                  </Each>
                </Space>
              </View>
            </View>
          );
        },
      },
      {
        id: "button-sizes-shapes",
        title: { zh: "按钮尺寸与形状", en: "Sizes & Shapes" },
        description: {
          zh: "提供 large、middle、small 三种尺寸以及 default、round、circle、square 形状。",
          en: "Supports large, middle, and small sizes with default, round, circle, and square shapes.",
        },
        code: `import { signal } from "nsh";
import { Button, Icon, Segmented, Space } from "nui";

const size = signal<SizeType>("middle");

<Segmented
  value={size()}
  options={["small", "middle", "large"]}
  onChange={(v) => size.set(v)}
/>
<Space wrap size="small">
  <Button type="primary" size={size()}>Default</Button>
  <Button type="primary" shape="round" size={size()}>Round</Button>
  <Button type="primary" shape="circle" size={size()} icon={<Icon name="search" />} />
  <Button shape="square" size={size()} icon={<Icon name="setting" />} />
</Space>`,
        render: () => {
          const size = signal<SizeType>("middle");
          return (
            <View style={{ gap: 14 }}>
              <Segmented
                value={size()}
                options={[
                  { label: "Small", value: "small" },
                  { label: "Middle", value: "middle" },
                  { label: "Large", value: "large" },
                ]}
                onChange={(v) => size.set(v as SizeType)}
              />
              <Space wrap size="small" align="center">
                <Button type="primary" size={size()}>
                  Default
                </Button>
                <Button type="primary" shape="round" size={size()}>
                  Round
                </Button>
                <Button
                  type="primary"
                  shape="circle"
                  size={size()}
                  accessibilityLabel="Search"
                  icon={<Icon name="search" size={14} />}
                />
                <Button
                  shape="square"
                  size={size()}
                  accessibilityLabel="Settings"
                  icon={<Icon name="setting" size={14} />}
                />
                <Button danger shape="round" size={size()}>
                  Danger
                </Button>
              </Space>
            </View>
          );
        },
      },
      {
        id: "button-loading-disabled",
        title: { zh: "加载中与禁用状态", en: "Loading & Disabled" },
        description: {
          zh: "添加 loading 属性即可让按钮处于加载状态，点击后自动触发异步模拟演示。",
          en: "Set loading to show a spinner and prevent duplicate clicks during async operations.",
        },
        code: `import { signal } from "nsh";
import { Button, Space, Switch } from "nui";

const loading = signal(false);
const disabled = signal(false);

<Space wrap size="small">
  <Button type="primary" loading={loading()} disabled={disabled()} onClick={triggerLoad}>
    Click to Load
  </Button>
  <Button loading shape="circle" />
  <Button disabled={disabled()}>Disabled</Button>
  <Button danger loading={loading()}>Danger</Button>
</Space>`,
        render: () => {
          const { token } = useToken();
          const loading = signal(false);
          const disabled = signal(false);

          const triggerLoad = () => {
            loading.set(true);
            setTimeout(() => {
              loading.set(false);
              message.success(t("操作完成", "Done!"));
            }, 1500);
          };

          return (
            <View style={{ gap: 14 }}>
              <Space wrap size="middle" align="center">
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Switch checked={loading()} onChange={(v) => loading.set(Boolean(v))} />
                  <Text style={{ fontSize: 13, color: token().colorText }}>loading</Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Switch checked={disabled()} onChange={(v) => disabled.set(Boolean(v))} />
                  <Text style={{ fontSize: 13, color: token().colorText }}>disabled</Text>
                </View>
              </Space>
              <Space wrap size="small">
                <Button type="primary" loading={loading()} disabled={disabled()} onClick={triggerLoad}>
                  {loading() ? t("提交中…", "Submitting…") : t("点击加载", "Click to Load")}
                </Button>
                <Button loading shape="circle" accessibilityLabel="Loading" />
                <Button type="dashed" loading={loading()} disabled={disabled()}>
                  Dashed
                </Button>
                <Button danger disabled={disabled()} loading={loading()}>
                  Danger
                </Button>
              </Space>
            </View>
          );
        },
      },
      {
        id: "button-icons-block",
        title: { zh: "图标按钮与通栏按钮", en: "Icons & Block Button" },
        description: {
          zh: "通过 icon 与 iconPlacement 控制图标位置，通过 block 使按钮宽度撑满父容器。",
          en: "Position icons with iconPlacement and stretch buttons to full width with block.",
        },
        code: `import { Button, Icon, Space } from "nui";

<Space wrap size="small">
  <Button type="primary" icon={<Icon name="download" size={14} />}>Download</Button>
  <Button icon={<Icon name="arrow-right" size={14} />} iconPlacement="end">Next Step</Button>
</Space>
<Button type="primary" block>Primary Block</Button>
<Button type="dashed" block>Dashed Block</Button>`,
        render: () => (
          <View style={{ gap: 12, width: "100%" }}>
            <Space wrap size="small">
              <Button type="primary" icon={<Icon name="download" size={14} />}>
                {t("下载", "Download")}
              </Button>
              <Button icon={<Icon name="upload" size={14} />}>
                {t("上传", "Upload")}
              </Button>
              <Button icon={<Icon name="arrow-right" size={14} />} iconPlacement="end">
                {t("下一步", "Next Step")}
              </Button>
            </Space>
            <View style={{ gap: 8, width: "100%" }}>
              <Button type="primary" block icon={<Icon name="rocket" size={14} />}>
                {t("立即创建（Block）", "Create Now (Block)")}
              </Button>
              <Button type="dashed" block>
                {t("添加新条目（Block）", "Add New Item (Block)")}
              </Button>
            </View>
          </View>
        ),
      },
    ],
    api: [
      {
        name: "type",
        description: { zh: "设置按钮类型", en: "Button visual type" },
        type: "'primary' | 'default' | 'dashed' | 'text' | 'link'",
        defaultValue: "'default'",
      },
      {
        name: "color",
        description: { zh: "设置按钮语义颜色", en: "Semantic color of the button" },
        type: "'default' | 'primary' | 'danger' | PresetColorKey",
        defaultValue: "-",
      },
      {
        name: "variant",
        description: { zh: "设置按钮变体形态", en: "Variant style of the button" },
        type: "'outlined' | 'dashed' | 'solid' | 'filled' | 'text' | 'link'",
        defaultValue: "-",
      },
      {
        name: "size",
        description: { zh: "设置按钮尺寸", en: "Size of the button" },
        type: "'large' | 'middle' | 'small'",
        defaultValue: "'middle'",
      },
      {
        name: "shape",
        description: { zh: "设置按钮形状", en: "Shape of the button" },
        type: "'default' | 'circle' | 'round' | 'square'",
        defaultValue: "'default'",
      },
      {
        name: "icon",
        description: { zh: "设置按钮的图标组件", en: "Icon element rendered in the button" },
        type: "JSX.Element",
        defaultValue: "-",
      },
      {
        name: "iconPlacement",
        description: { zh: "设置图标位置", en: "Placement of the icon" },
        type: "'start' | 'end'",
        defaultValue: "'start'",
      },
      {
        name: "loading",
        description: { zh: "设置按钮载入状态", en: "Loading state or config" },
        type: "boolean | { delay?: number; icon?: JSX.Element }",
        defaultValue: "false",
      },
      {
        name: "disabled",
        description: { zh: "禁用按钮交互", en: "Disabled state" },
        type: "boolean",
        defaultValue: "false",
      },
      {
        name: "block",
        description: { zh: "将按钮宽度调整为其父宽度", en: "Fit button width to its parent" },
        type: "boolean",
        defaultValue: "false",
      },
    ],
    events: [
      {
        name: "onClick",
        description: { zh: "点击按钮时的回调", en: "Callback fired on click" },
        type: "(e?: PressEvent) => void",
      },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器样式节点", en: "Root button container" } },
      { name: "icon", description: { zh: "图标包裹层节点", en: "Icon wrapper element" } },
      { name: "content", description: { zh: "文案内容节点", en: "Button text content element" } },
    ],
    tokens: [
      { name: "colorPrimary", description: { zh: "主按钮品牌背景色", en: "Primary button fill color" }, type: "string", defaultValue: "#1677ff" },
      { name: "controlHeight", description: { zh: "默认按钮高度", en: "Default button height" }, type: "number", defaultValue: "32" },
      { name: "borderRadius", description: { zh: "按钮圆角大小", en: "Button corner radius" }, type: "number", defaultValue: "6" },
    ],
  },
  {
    name: "float-button",
    title: "FloatButton",
    subtitle: "悬浮按钮",
    category: "general",
    badge: "Floating action",
    description: {
      zh: "悬浮于页面之上的按钮，常用于全局快捷操作、帮助入口和回到顶部。",
      en: "A button that floats above the page content for quick actions, help, and back-to-top.",
    },
    whenToUse: {
      zh: [
        "用于网站上的全局功能入口。",
        "无论浏览到何处都可以看见的快捷按钮，例如客服、反馈或回到顶部。",
        "需要收起一组相关操作时，使用 FloatButton.Group。",
      ],
      en: [
        "For global functionality that should stay accessible anywhere on the page.",
        "Ideal for support chat, feedback triggers, or BackTop navigation.",
        "Use FloatButton.Group to collapse multiple related quick actions.",
      ],
    },
    demos: [
      {
        id: "float-button-basic",
        title: { zh: "基础样式、形状与徽标", en: "Basic, Shape & Badge" },
        description: {
          zh: "支持 default/primary 风格、circle/square 形状、文字内容及右上角 badge 徽标（示例容器内相对定位展示）。",
          en: "Supports default/primary types, circle/square shapes, text content, and badges.",
        },
        code: `import { FloatButton, Icon } from "nui";

<FloatButton icon={<Icon name="question-circle" size={18} />} />
<FloatButton type="primary" shape="circle" icon={<Icon name="customer-service" size={18} />} />
<FloatButton shape="square" content="HELP" badge={{ count: 5 }} />
<FloatButton type="primary" shape="square" badge={{ dot: true }} icon={<Icon name="bell" size={18} />} />`,
        render: () => {
          const { token } = useToken();
          const hits = signal(0);
          const rel = { position: "relative" as const, right: 0, bottom: 0 };
          return (
            <View style={{ gap: 14 }}>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 20,
                  padding: 18,
                  borderRadius: token().borderRadiusLG,
                  backgroundColor: token().colorFillQuaternary,
                }}
              >
                <FloatButton
                  style={rel}
                  tooltip={t("查看帮助", "Help")}
                  icon={<Icon name="question-circle" size={18} color={token().colorText} />}
                  onClick={() => {
                    hits.update((n) => n + 1);
                    message.info(t("点击了默认悬浮按钮", "Clicked default FloatButton"));
                  }}
                />
                <FloatButton
                  style={rel}
                  type="primary"
                  tooltip={t("在线客服", "Support")}
                  icon={<Icon name="customer-service" size={18} color="#fff" />}
                  onClick={() => hits.update((n) => n + 1)}
                />
                <FloatButton
                  style={rel}
                  shape="square"
                  content="DOC"
                  badge={{ count: 5 }}
                  onClick={() => hits.update((n) => n + 1)}
                />
                <FloatButton
                  style={rel}
                  type="primary"
                  shape="square"
                  badge={{ dot: true }}
                  icon={<Icon name="bell" size={18} color="#fff" />}
                  onClick={() => hits.update((n) => n + 1)}
                />
              </View>
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("累计点击次数：", "Total clicks: ")}${hits()}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "float-button-group",
        title: { zh: "菜单按钮组", en: "FloatButton.Group" },
        description: {
          zh: "通过 trigger='click' 或 'hover' 展开一组快捷操作按钮，并可切换展开方向。",
          en: "Expand a menu of quick actions via click or hover triggers with configurable placement.",
        },
        code: `import { FloatButton, Icon } from "nui";

<FloatButton.Group
  trigger="click"
  type="primary"
  placement="right"
  icon={<Icon name="customer-service" size={18} />}
>
  <FloatButton icon={<Icon name="comment" size={18} />} />
  <FloatButton icon={<Icon name="star" size={18} />} />
  <FloatButton icon={<Icon name="share-alt" size={18} />} />
</FloatButton.Group>`,
        render: () => {
          const { token } = useToken();
          const open = signal(true);
          const trigger = signal<"click" | "hover">("click");
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                value={trigger()}
                options={[
                  { label: "click", value: "click" },
                  { label: "hover", value: "hover" },
                ]}
                onChange={(v) => trigger.set(v as "click" | "hover")}
              />
              <View
                style={{
                  minHeight: 168,
                  paddingHorizontal: 20,
                  paddingVertical: 16,
                  borderRadius: token().borderRadiusLG,
                  backgroundColor: token().colorFillQuaternary,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  gap: 40,
                  flexWrap: "wrap",
                }}
              >
                <View
                  style={{
                    width: 224,
                    height: 48,
                    justifyContent: "center",
                    alignItems: "flex-start",
                  }}
                >
                  <FloatButton.Group
                    trigger={trigger()}
                    open={open()}
                    onOpenChange={(next) => open.set(next)}
                    type="primary"
                    placement="right"
                    style={{ position: "relative", right: 0, bottom: 0 }}
                    icon={<Icon name="customer-service" size={18} color="#fff" />}
                  >
                    <FloatButton
                      icon={<Icon name="comment" size={18} color={token().colorText} />}
                      onClick={() => message.info(t("发起评论", "Open comments"))}
                    />
                    <FloatButton
                      icon={<Icon name="star" size={18} color={token().colorText} />}
                      onClick={() => message.success(t("已收藏", "Starred"))}
                    />
                    <FloatButton
                      icon={<Icon name="share-alt" size={18} color={token().colorText} />}
                      onClick={() => message.info(t("链接已复制", "Share link copied"))}
                    />
                  </FloatButton.Group>
                </View>

                <FloatButton.Group
                  shape="square"
                  style={{ position: "relative", right: 0, bottom: 0 }}
                >
                  <FloatButton
                    icon={<Icon name="file-text" size={18} color={token().colorText} />}
                    onClick={() => message.info(t("文档", "Docs"))}
                  />
                  <FloatButton
                    icon={<Icon name="setting" size={18} color={token().colorText} />}
                    onClick={() => message.info(t("设置", "Settings"))}
                  />
                  <FloatButton.BackTop visibilityHeight={0} />
                </FloatButton.Group>
              </View>
            </View>
          );
        },
      },
      {
        id: "float-button-backtop",
        title: { zh: "回到顶部 BackTop", en: "BackTop" },
        description: {
          zh: "结合滚动容器的 scrollTop 与 scrollRef，超过 visibilityHeight 后出现回到顶部按钮。",
          en: "Appears once scrollTop passes visibilityHeight and smoothly scrolls the bound ScrollRef to top.",
        },
        span: 2,
        code: `import { Scroll, signal } from "nsh";
import type { ScrollRef } from "nsh";
import { FloatButton } from "nui";

const scrollRef = signal<ScrollRef | null>(null);
const scrollTop = signal(0);

<Scroll ref={(el) => scrollRef.set(el)} onScroll={(e) => scrollTop.set(e.offset.y)}>
  {/* long content */}
</Scroll>
<FloatButton.BackTop
  scrollRef={() => scrollRef()}
  scrollTop={scrollTop()}
  visibilityHeight={80}
/>`,
        render: () => {
          const { token } = useToken();
          const scrollRef = signal<ScrollRef | null>(null);
          const scrollTop = signal(0);
          const rows = Array.from({ length: 12 }, (_, i) => i + 1);
          return (
            <View style={{ position: "relative", width: "100%" }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {t("向下滚动列表 > 80px 显示回到顶部按钮", "Scroll down > 80px to reveal BackTop")}
                </Text>
                <Tag color="blue">{`scrollTop: ${Math.round(scrollTop())}px`}</Tag>
              </View>
              <Scroll
                ref={(el) => scrollRef.set(el)}
                onScroll={(e) => scrollTop.set(e.offset.y)}
                style={{
                  height: 170,
                  borderWidth: token().lineWidth,
                  borderColor: token().colorBorderSecondary,
                  borderRadius: token().borderRadius,
                  padding: 12,
                }}
              >
                <View style={{ gap: 8 }}>
                  <Each of={rows} key={(r) => r}>
                    {(r) => (
                      <View
                        style={{
                          paddingVertical: 10,
                          paddingHorizontal: 12,
                          borderRadius: token().borderRadiusSM,
                          backgroundColor: token().colorFillQuaternary,
                        }}
                      >
                        <Text style={{ fontSize: 13, color: token().colorText }}>
                          {`${t("示例内容行", "Sample scrollable row")} #${r()}`}
                        </Text>
                      </View>
                    )}
                  </Each>
                </View>
              </Scroll>
              <View style={{ position: "absolute", right: 16, bottom: 16 }}>
                <FloatButton.BackTop
                  type="primary"
                  scrollRef={() => scrollRef()}
                  scrollTop={scrollTop()}
                  visibilityHeight={80}
                  style={{ position: "relative", right: 0, bottom: 0 }}
                />
              </View>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "icon", description: { zh: "自定义图标", en: "Custom icon element" }, type: "JSX.Element", defaultValue: "-" },
      { name: "content", description: { zh: "文字及其它内容", en: "Text or custom content" }, type: "JSX.Element", defaultValue: "-" },
      { name: "type", description: { zh: "设置按钮类型", en: "Visual type" }, type: "'default' | 'primary'", defaultValue: "'default'" },
      { name: "shape", description: { zh: "设置按钮形状", en: "Shape of button" }, type: "'circle' | 'square'", defaultValue: "'circle'" },
      { name: "badge", description: { zh: "带徽标数字的悬浮按钮", en: "Badge configuration" }, type: "{ count?: number; dot?: boolean; color?: string }", defaultValue: "-" },
      { name: "tooltip", description: { zh: "气泡卡片提示文案", en: "Tooltip text on hover" }, type: "JSX.Element", defaultValue: "-" },
      { name: "disabled", description: { zh: "禁用状态", en: "Whether button is disabled" }, type: "boolean", defaultValue: "false" },
      { name: "href", description: { zh: "点击跳转的地址", en: "Target link URL" }, type: "string", defaultValue: "-" },
    ],
    events: [
      { name: "onClick", description: { zh: "点击按钮时的回调", en: "Callback when clicked" }, type: "(e?: PressEvent) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "按钮根容器", en: "Root button element" } },
      { name: "icon", description: { zh: "图标容器", en: "Icon wrapper element" } },
      { name: "content", description: { zh: "文字内容区域", en: "Content label wrapper" } },
    ],
    tokens: [
      { name: "colorBgElevated", description: { zh: "默认悬浮按钮背景色", en: "Default elevated surface color" }, type: "string", defaultValue: "#ffffff" },
      { name: "colorPrimary", description: { zh: "主色悬浮按钮背景色", en: "Primary float button fill" }, type: "string", defaultValue: "#1677ff" },
      { name: "borderRadiusLG", description: { zh: "方形悬浮按钮圆角", en: "Square float button corner radius" }, type: "number", defaultValue: "8" },
    ],
  },
  {
    name: "icon",
    title: "Icon",
    subtitle: "图标",
    category: "general",
    badge: `${ALL_ICON_NAMES.length}+ icons`,
    description: {
      zh: "语义化的矢量图形图标集合，支持搜索复制、旋转动画以及 createFromIconfontCN 自定义 SVG。",
      en: "Semantic vector icons with searchable gallery, spin/rotate controls, and createFromIconfontCN support.",
    },
    whenToUse: {
      zh: [
        "在按钮、菜单、状态提示等界面元素中增强信息识别效率。",
        "通过 ALL_ICON_NAMES 直接检索和引用内置矢量图标。",
        "需要品牌定制图形时，使用 createFromIconfontCN 注入自定义 SVG。",
      ],
      en: [
        "Enhance scannability inside buttons, menus, and status feedback.",
        "Browse and reference built-in vector icons exported via ALL_ICON_NAMES.",
        "Register brand-specific SVG glyphs via createFromIconfontCN.",
      ],
    },
    demos: [
      {
        id: "icon-gallery",
        title: { zh: "图标库检索与一键复制", en: "Searchable Icon Gallery" },
        description: {
          zh: `内置 ${ALL_ICON_NAMES.length} 个常用 Ant Design 语义图标，支持关键词过滤、分类筛选，点击即可复制 JSX 标签。`,
          en: `Browse all ${ALL_ICON_NAMES.length} built-in Ant Design icons with keyword/category filtering and click-to-copy JSX.`,
        },
        span: 2,
        code: `import { Clipboard } from "nsh";
import { ALL_ICON_NAMES, Icon, Input, message } from "nui";

// Click any icon tile to copy <Icon name="..." />
const copyIcon = (name: IconName) => {
  void Clipboard.writeText(\`<Icon name="\${name}" />\`);
  message.success(\`Copied <Icon name="\${name}" />\`);
};`,
        render: () => {
          const { token } = useToken();
          const keyword = signal("");
          const group = signal("all");
          const copiedName = signal<string | null>(null);

          const filtered = computed<IconName[]>(() => {
            const q = keyword().trim().toLowerCase();
            const g = ICON_GROUPS.find((item) => item.id === group()) ?? ICON_GROUPS[0]!;
            return ALL_ICON_NAMES.filter((name) => g.match(name) && (!q || name.includes(q)));
          });

          const copyIcon = (name: IconName) => {
            const snippet = `<Icon name="${name}" />`;
            void Clipboard.writeText(snippet).catch(() => {});
            copiedName.set(name);
            message.success(`${t("已复制", "Copied")} ${snippet}`);
            setTimeout(() => {
              if (copiedName() === name) copiedName.set(null);
            }, 1500);
          };

          return (
            <View style={{ gap: 14, width: "100%" }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <Input
                    value={keyword()}
                    allowClear
                    prefix={<Icon name="search" size={14} color={token().colorTextTertiary} />}
                    placeholder={t("搜索图标名称，如 arrow / check / chart", "Search icons, e.g. arrow, check, chart")}
                    onChange={(e) => keyword.set(e.value)}
                  />
                </View>
                <Segmented
                  value={group()}
                  options={ICON_GROUPS.map((g) => ({ label: t(g.zh, g.en), value: g.id }))}
                  onChange={(v) => group.set(String(v))}
                />
              </View>

              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {t(
                  `共匹配 ${filtered().length} 个图标，点击图标复制 JSX`,
                  `${filtered().length} icons matched — click any tile to copy JSX`,
                )}
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 8,
                  maxHeight: 340,
                  overflow: "hidden",
                }}
              >
                <Scroll style={{ maxHeight: 340, width: "100%" }}>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                    <Each of={filtered()} key={(name) => name}>
                      {(name) => {
                        const isCopied = () => copiedName() === name();
                        return (
                          <View
                            role="button"
                            onPress={() => copyIcon(name())}
                            hoverStyle={{
                              backgroundColor: token().colorPrimaryBg,
                              borderColor: token().colorPrimaryBorder,
                            }}
                            style={{
                              width: 108,
                              paddingVertical: 12,
                              paddingHorizontal: 6,
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 6,
                              borderRadius: token().borderRadius,
                              borderWidth: token().lineWidth,
                              borderColor: isCopied()
                                ? token().colorSuccess
                                : token().colorBorderSecondary,
                              backgroundColor: isCopied()
                                ? token().colorSuccessBg
                                : token().colorBgContainer,
                              cursor: "pointer",
                            }}
                          >
                            <Icon
                              name={name()}
                              size={20}
                              color={isCopied() ? token().colorSuccess : token().colorTextHeading}
                            />
                            <Text
                              style={{
                                fontSize: 11,
                                color: isCopied() ? token().colorSuccess : token().colorTextSecondary,
                                textAlign: "center",
                                numberOfLines: 1,
                                textOverflow: "ellipsis",
                                maxWidth: "100%",
                              }}
                            >
                              {isCopied() ? t("已复制", "Copied") : name()}
                            </Text>
                          </View>
                        );
                      }}
                    </Each>
                  </View>
                </Scroll>
              </View>
            </View>
          );
        },
      },
      {
        id: "icon-spin-rotate",
        title: { zh: "旋转、颜色与尺寸", en: "Spin, Rotate, Color & Size" },
        description: {
          zh: "通过 spin、rotate、size 和 color 控制图标动画与视觉表现。",
          en: "Control icon animation, angle, size, and tint with spin, rotate, size, and color.",
        },
        code: `import { Icon, Space } from "nui";

<Space size="large" align="center">
  <Icon name="sync" spin size={22} color="#1677ff" />
  <Icon name="loading" spin size={22} color="#722ed1" />
  <Icon name="home" rotate={180} size={22} />
  <Icon name="smile" size={28} color="#00b96b" />
  <Icon name="heart-filled" size={28} color="#eb2f96" />
</Space>`,
        render: () => {
          const { token } = useToken();
          const spinning = signal(true);
          return (
            <View style={{ gap: 12 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Switch checked={spinning()} onChange={(v) => spinning.set(Boolean(v))} />
                <Text style={{ fontSize: 13, color: token().colorText }}>
                  {t("开启动画 spin", "Toggle spin animation")}
                </Text>
              </View>
              <Space wrap size="large" align="center">
                <Icon name="sync" spin={spinning()} size={22} color={token().colorPrimary} />
                <Icon name="loading" spin={spinning()} size={22} color="#722ed1" />
                <Icon name="home" rotate={180} size={22} color={token().colorText} />
                <Icon name="smile" size={28} color="#00b96b" />
                <Icon name="heart-filled" size={28} color="#eb2f96" />
                <Icon name="warning-filled" size={24} color="#faad14" />
              </Space>
            </View>
          );
        },
      },
      {
        id: "icon-custom-svg",
        title: { zh: "自定义 SVG 图标", en: "createFromIconfontCN" },
        description: {
          zh: "使用 createFromIconfontCN 注册业务自定义 SVG 符号字典。",
          en: "Register brand-specific SVG symbols with createFromIconfontCN.",
        },
        code: `import { createFromIconfontCN, Space } from "nui";

const CustomIcon = createFromIconfontCN({
  symbols: {
    "nui-bolt": "<svg ...>...</svg>",
    "nui-spark": "<svg ...>...</svg>",
    "nui-leaf": "<svg ...>...</svg>",
  },
});

<Space size="large">
  <CustomIcon type="nui-bolt" size={24} />
  <CustomIcon type="nui-spark" size={24} />
  <CustomIcon type="nui-leaf" size={24} />
</Space>`,
        render: () => (
          <Space size="large" align="center">
            <CustomIcon type="nui-bolt" size={28} />
            <CustomIcon type="nui-spark" size={28} />
            <CustomIcon type="nui-leaf" size={28} />
          </Space>
        ),
      },
    ],
    api: [
      { name: "name", description: { zh: "内置图标名称", en: "Built-in icon name" }, type: "IconName", defaultValue: "'info-circle'" },
      { name: "svg", description: { zh: "自定义原始 SVG 字符串", en: "Raw custom SVG string" }, type: "string", defaultValue: "-" },
      { name: "size", description: { zh: "图标宽高像素", en: "Icon size in pixels" }, type: "number", defaultValue: "16" },
      { name: "color", description: { zh: "图标着色", en: "Icon stroke/fill color" }, type: "string", defaultValue: "'rgba(0,0,0,0.88)'" },
      { name: "spin", description: { zh: "是否有旋转动画", en: "Rotate icon infinitely" }, type: "boolean", defaultValue: "false" },
      { name: "rotate", description: { zh: "旋转角度", en: "Rotation angle in degrees" }, type: "number", defaultValue: "-" },
      { name: "strokeWidth", description: { zh: "线性图标描边粗细", en: "Stroke width for outlined icons" }, type: "number", defaultValue: "1.8" },
    ],
    events: [
      { name: "onClick", description: { zh: "点击图标时触发", en: "Callback fired on click" }, type: "() => void" },
    ],
    tokens: [
      { name: "colorText", description: { zh: "默认图标颜色建议值", en: "Recommended default icon color" }, type: "string", defaultValue: "rgba(0,0,0,0.88)" },
    ],
  },
  {
    name: "typography",
    title: "Typography",
    subtitle: "排版",
    category: "general",
    badge: "Text & headings",
    description: {
      zh: "文本的基本格式，提供标题、段落、语义文本、链接以及可编辑、可复制和省略展开能力。",
      en: "Basic text writing, including headings, body text, links, inline editing, copying, and ellipsis.",
    },
    whenToUse: {
      zh: [
        "当需要展示标题、段落、列表内容等文章/区块/表格的文本内容时使用。",
        "需要对文本进行复制、就地编辑或长文案多行省略展开时使用。",
      ],
      en: [
        "When displaying headings, paragraphs, or structured text blocks.",
        "When text needs built-in copy, inline editing, or expandable ellipsis.",
      ],
    },
    demos: [
      {
        id: "typography-titles-types",
        title: { zh: "标题级别与文本语义", en: "Title Levels & Text Types" },
        description: {
          zh: "展示 h1–h5 五级标题，以及 secondary、success、warning、danger 等文本状态。",
          en: "Displays Title levels 1–5 alongside semantic text styles.",
        },
        code: `import { Typography } from "nui";

<Typography>
  <Typography.Title level={1}>h1. Ant Design</Typography.Title>
  <Typography.Title level={3}>h3. Ant Design</Typography.Title>
  <Typography.Title level={5}>h5. Ant Design</Typography.Title>
  <Typography.Text type="secondary">Secondary text</Typography.Text>
  <Typography.Text type="success">Success text</Typography.Text>
  <Typography.Text type="warning">Warning text</Typography.Text>
  <Typography.Text type="danger">Danger text</Typography.Text>
</Typography>`,
        render: () => (
          <Typography>
            <Typography.Title level={1}>h1. Ant Design</Typography.Title>
            <Typography.Title level={2}>h2. NUI Design System</Typography.Title>
            <Typography.Title level={3}>h3. Native Shell UI</Typography.Title>
            <Typography.Title level={4}>h4. Cross-Platform</Typography.Title>
            <Typography.Title level={5}>h5. Component Spec</Typography.Title>
            <Space wrap size="small">
              <Typography.Text>{t("默认文本", "Default")}</Typography.Text>
              <Typography.Text type="secondary">{t("次要", "Secondary")}</Typography.Text>
              <Typography.Text type="success">{t("成功", "Success")}</Typography.Text>
              <Typography.Text type="warning">{t("警告", "Warning")}</Typography.Text>
              <Typography.Text type="danger">{t("危险", "Danger")}</Typography.Text>
              <Typography.Text disabled>{t("禁用", "Disabled")}</Typography.Text>
            </Space>
          </Typography>
        ),
      },
      {
        id: "typography-interactive",
        title: { zh: "可编辑、可复制与省略展开", en: "Editable, Copyable & Ellipsis" },
        description: {
          zh: "提供与文本直接交互的常用操作能力，无需额外封装输入框或剪贴板逻辑。",
          en: "Built-in inline editing, clipboard copying, and expandable multi-line truncation.",
        },
        code: `import { signal } from "nsh";
import { Typography } from "nui";

const text = signal("Click the edit icon to modify this text.");

<Typography.Paragraph editable={{ onChange: (val) => text.set(val) }}>
  {text()}
</Typography.Paragraph>
<Typography.Paragraph copyable>
  This is a copyable text snippet.
</Typography.Paragraph>
<Typography.Paragraph ellipsis={{ rows: 2, expandable: "collapsible" }}>
  Ant Design, a design language for background applications...
</Typography.Paragraph>`,
        render: () => {
          const text = signal(
            t("点击右侧编辑图标可以直接修改这段文本。", "Click the edit icon to modify this text inline."),
          );
          return (
            <Typography>
              <Typography.Paragraph editable={{ onChange: (val) => text.set(val) }}>
                {text()}
              </Typography.Paragraph>
              <Typography.Paragraph
                copyable={{
                  onCopy: () => message.success(t("已复制到剪贴板", "Copied to clipboard")),
                }}
              >
                {t("这是一段可直接复制的文本示例。", "This is a copyable text snippet.")}
              </Typography.Paragraph>
              <Typography.Paragraph ellipsis={{ rows: 2, expandable: "collapsible" }}>
                {t(
                  "Ant Design 是一套面向企业级中后台应用的设计语言，提供一致的视觉规范、完整的组件体系与灵活的主题变量，在 NUI 中通过 Native Shell 渲染到桌面、移动端与 Web 平台，带来原生级流畅体验。",
                  "Ant Design is a design language for enterprise background applications, delivering consistent visual rules, rich component APIs, and flexible design tokens rendered natively across desktop, mobile, and web via NSH.",
                )}
              </Typography.Paragraph>
            </Typography>
          );
        },
      },
      {
        id: "typography-marks-link",
        title: { zh: "装饰样式与超链接", en: "Decorations & Link" },
        description: {
          zh: "支持 mark、code、keyboard、underline、delete、strong、italic 以及 Typography.Link。",
          en: "Inline text styling modifiers plus Typography.Link for navigation.",
        },
        code: `import { Space, Typography } from "nui";

<Space wrap size="small">
  <Typography.Text mark>Marked</Typography.Text>
  <Typography.Text code>const x = 1</Typography.Text>
  <Typography.Text keyboard>Cmd + K</Typography.Text>
  <Typography.Text underline>Underline</Typography.Text>
  <Typography.Text delete>Deleted</Typography.Text>
  <Typography.Text strong>Strong</Typography.Text>
  <Typography.Link href="https://www.antdv-next.com/">antdv-next</Typography.Link>
</Space>`,
        render: () => (
          <Space wrap size="small">
            <Typography.Text mark>{t("高亮 Mark", "Marked")}</Typography.Text>
            <Typography.Text code>const ui = "nui"</Typography.Text>
            <Typography.Text keyboard>Ctrl + K</Typography.Text>
            <Typography.Text underline>{t("下划线", "Underline")}</Typography.Text>
            <Typography.Text delete>{t("删除线", "Deleted")}</Typography.Text>
            <Typography.Text strong>{t("加粗", "Strong")}</Typography.Text>
            <Typography.Text italic>{t("斜体", "Italic")}</Typography.Text>
            <Typography.Link href="https://www.antdv-next.com/">
              antdv-next
            </Typography.Link>
          </Space>
        ),
      },
    ],
    api: [
      { name: "type", description: { zh: "文本语义类型", en: "Semantic text type" }, type: "'secondary' | 'success' | 'warning' | 'danger'", defaultValue: "-" },
      { name: "level", description: { zh: "Title 标题级别", en: "Heading level for Title" }, type: "1 | 2 | 3 | 4 | 5", defaultValue: "1" },
      { name: "editable", description: { zh: "是否可编辑及配置对象", en: "Inline edit toggle or config" }, type: "boolean | EditConfig", defaultValue: "false" },
      { name: "copyable", description: { zh: "是否可拷贝及配置对象", en: "Copy button toggle or config" }, type: "boolean | CopyConfig", defaultValue: "false" },
      { name: "ellipsis", description: { zh: "自动溢出省略与展开配置", en: "Ellipsis and expand config" }, type: "boolean | EllipsisConfig", defaultValue: "false" },
      { name: "code", description: { zh: "添加代码样式", en: "Code style" }, type: "boolean", defaultValue: "false" },
      { name: "mark", description: { zh: "添加标记背景样式", en: "Marked style" }, type: "boolean", defaultValue: "false" },
      { name: "strong", description: { zh: "是否加粗", en: "Bold style" }, type: "boolean", defaultValue: "false" },
      { name: "keyboard", description: { zh: "添加键盘按键样式", en: "Keyboard key style" }, type: "boolean", defaultValue: "false" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器节点", en: "Root typography container" } },
      { name: "actions", description: { zh: "编辑/复制操作区", en: "Actions group container" } },
      { name: "action", description: { zh: "单个操作按钮", en: "Individual action button" } },
      { name: "textarea", description: { zh: "编辑态输入区", en: "Editing input element" } },
    ],
    tokens: [
      { name: "colorTextHeading", description: { zh: "标题文字颜色", en: "Heading text color" }, type: "string", defaultValue: "rgba(0,0,0,0.88)" },
      { name: "fontFamilyCode", description: { zh: "代码字体族", en: "Monospace font family" }, type: "string", defaultValue: "monospace" },
      { name: "colorLink", description: { zh: "链接文字颜色", en: "Link text color" }, type: "string", defaultValue: "#1677ff" },
    ],
  },
];
