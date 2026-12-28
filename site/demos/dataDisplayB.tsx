import { signal, Text, View, type ViewRef } from "nsh";
import {
  Badge,
  Button,
  Calendar,
  Card,
  CheckableTag,
  CheckableTagGroup,
  Icon,
  Input,
  Popover,
  QRCode,
  Segmented,
  Space,
  Statistic,
  StatisticTimer,
  Switch,
  Tabs,
  Tag,
  Timeline,
  Tooltip,
  Tour,
  Tree,
  DirectoryTree,
  useToken,
  type CalendarMode,
  type Tab,
  type TimelineItemType,
  type TreeDataNode,
  type TreeKey,
} from "nui";
import { t } from "../state";
import type { ComponentDocSpec } from "../types";
import { TABLE_DOC } from "./tableDoc";

const QR_LOGO_URI = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
    `<rect width="64" height="64" rx="14" fill="#1677ff"/>` +
    `<path d="M18 46 V18 H26 L38 35 V18 H46 V46 H38 L26 29 V46 Z" fill="#ffffff"/>` +
    `</svg>`,
)}`;

export const DATA_DISPLAY_B_DOCS: ComponentDocSpec[] = [
  // 1. Calendar
  {
    name: "calendar",
    title: "Calendar",
    subtitle: "日历",
    category: "data-display",
    description: {
      zh: "按照日历形式展示数据的容器，支持卡片模式、年月面板切换与自定义单元格渲染。",
      en: "Container displaying dates and schedules in calendar format with card mode, month/year switch, and custom cells.",
    },
    whenToUse: {
      zh: [
        "在紧凑卡片或全屏看板中展示日程、排班或事件分布。",
        "需要按月或按年快速切换和选择日期。",
      ],
      en: [
        "Visualize schedules, shifts, or event badges across days and months.",
        "Pick dates in a compact card or full-width dashboard calendar.",
      ],
    },
    badge: "Card / month-year / cellRender",
    demos: [
      {
        id: "calendar-card-mode",
        title: { zh: "卡片日历与年月切换", en: "Card Calendar & Mode Switch" },
        description: {
          zh: "切换 month / year 视图并点击日期实时更新选中状态。",
          en: "Switch between month/year panels and select dates live.",
        },
        code: `const selected = signal(new Date(2026, 11, 25));
const mode = signal<CalendarMode>("month");

<Calendar
  fullscreen={false}
  value={selected()}
  mode={mode()}
  onSelect={(d) => selected.set(d)}
  onPanelChange={(d, m) => { selected.set(d); mode.set(m); }}
/>`,
        render: () => {
          const { token } = useToken();
          const selected = signal(new Date(2026, 11, 25));
          const mode = signal<CalendarMode>("month");
          const fmt = (d: Date) =>
            `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

          return (
            <View style={{ gap: 12 }}>
              <Space wrap size={10} align="center">
                <Tag color="blue">{`${t("已选日期", "Selected")}: ${fmt(selected())}`}</Tag>
                <Segmented
                  options={[
                    { label: t("月视图", "Month"), value: "month" },
                    { label: t("年视图", "Year"), value: "year" },
                  ]}
                  value={mode()}
                  onChange={(v) => mode.set(v as CalendarMode)}
                />
              </Space>
              <View style={{ maxWidth: 340 }}>
                <Calendar
                  fullscreen={false}
                  value={selected()}
                  mode={mode()}
                  onSelect={(d) => selected.set(d)}
                  onPanelChange={(d, m) => {
                    selected.set(d);
                    mode.set(m);
                  }}
                  style={{ borderColor: token().colorBorderSecondary }}
                />
              </View>
            </View>
          );
        },
      },
      {
        id: "calendar-events",
        title: { zh: "通知事项日历", en: "Calendar with Event Badges" },
        description: {
          zh: "使用 cellRender 在指定日期渲染任务状态徽标。",
          en: "Attach colored event badges to specific dates using cellRender.",
        },
        code: `<Calendar
  cellRender={(date, info) => {
    if (info.type !== "date") return info.originNode;
    const events = eventMap[date.getDate()];
    return <View>{info.originNode}...</View>;
  }}
/>`,
        render: () => {
          const { token } = useToken();
          const lastNote = signal(t("点击任意日期查看日程", "Select a date to view events"));
          const eventMap: Record<number, { color: "success" | "warning" | "error"; label: string }> = {
            8: { color: "warning", label: "Review" },
            15: { color: "success", label: "Release" },
            25: { color: "error", label: "Deadline" },
          };
          return (
            <View style={{ gap: 10 }}>
              <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>{lastNote()}</Text>
              <Calendar
                fullscreen={false}
                defaultValue={new Date(2026, 11, 15)}
                onSelect={(d) => {
                  const ev = eventMap[d.getDate()];
                  lastNote.set(
                    ev
                      ? `${d.getMonth() + 1}/${d.getDate()}: ${ev.label}`
                      : `${d.getMonth() + 1}/${d.getDate()}: ${t("无待办", "No events")}`,
                  );
                }}
                cellRender={(date, info) => {
                  if (info.type !== "date") return info.originNode;
                  const ev = eventMap[date.getDate()];
                  return (
                    <View style={{ alignItems: "center" }}>
                      {info.originNode}
                      <If when={Boolean(ev)}>
                        <View
                          style={{
                            width: 5,
                            height: 5,
                            borderRadius: 3,
                            marginTop: -2,
                            backgroundColor:
                              ev?.color === "error"
                                ? token().colorError
                                : ev?.color === "warning"
                                  ? token().colorWarning
                                  : token().colorSuccess,
                          }}
                        />
                      </If>
                    </View>
                  );
                }}
              />
            </View>
          );
        },
      },
      {
        id: "calendar-fullscreen-week",
        title: { zh: "全屏看板与周数显示", en: "Fullscreen & Week Numbers" },
        description: {
          zh: "切换 fullscreen 全屏/卡片模式，并开启 showWeek 在行首显示周编号。",
          en: "Toggle fullscreen board vs. compact card mode and show ISO week numbers via showWeek.",
        },
        span: 2,
        code: `<Calendar fullscreen={fullscreen()} showWeek={showWeek()} defaultValue={new Date(2026, 11, 15)} />`,
        render: () => {
          const fullscreen = signal(true);
          const showWeek = signal(true);
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size={12} align="center">
                <Space size={6} align="center">
                  <Switch size="small" checked={fullscreen()} onChange={(v) => fullscreen.set(Boolean(v))} />
                  <Text style={{ fontSize: 13 }}>fullscreen</Text>
                </Space>
                <Space size={6} align="center">
                  <Switch size="small" checked={showWeek()} onChange={(v) => showWeek.set(Boolean(v))} />
                  <Text style={{ fontSize: 13 }}>showWeek</Text>
                </Space>
              </Space>
              <View style={{ maxWidth: fullscreen() ? undefined : 340 }}>
                <Calendar fullscreen={fullscreen()} showWeek={showWeek()} defaultValue={new Date(2026, 11, 15)} />
              </View>
            </View>
          );
        },
      },
      {
        id: "calendar-disabled-header",
        title: { zh: "禁用日期与自定义头部", en: "Disabled Dates & Custom Header" },
        description: {
          zh: "通过 disabledDate 禁用周末，并通过 headerRender 自定义上/下月翻页与模式切换栏。",
          en: "Disable weekends with disabledDate and build a custom header via headerRender.",
        },
        code: `<Calendar
  fullscreen={false}
  disabledDate={(d) => d.getDay() === 0 || d.getDay() === 6}
  headerRender={({ value, type, onChange, onTypeChange }) => ...}
/>`,
        render: () => {
          const { token } = useToken();
          const picked = signal(new Date(2026, 11, 16));
          return (
            <View style={{ gap: 10, maxWidth: 360 }}>
              <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                {`${t("工作日可选（周末已禁用）：", "Weekdays only: ")}${picked().getFullYear()}-${picked().getMonth() + 1}-${picked().getDate()}`}
              </Text>
              <Calendar
                fullscreen={false}
                value={picked()}
                onSelect={(d) => picked.set(d)}
                disabledDate={(d) => d.getDay() === 0 || d.getDay() === 6}
                headerRender={({ value, type, onChange, onTypeChange }) => (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      borderBottomWidth: 1,
                      borderBottomColor: token().colorSplit,
                    }}
                  >
                    <Space size={6} align="center">
                      <Button
                        size="small"
                        icon={<Icon name="left" size={12} />}
                        onPress={() => onChange(new Date(value.getFullYear(), value.getMonth() - 1, value.getDate()))}
                      />
                      <Text style={{ fontWeight: "600", color: token().colorTextHeading }}>
                        {`${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}`}
                      </Text>
                      <Button
                        size="small"
                        icon={<Icon name="right" size={12} />}
                        onPress={() => onChange(new Date(value.getFullYear(), value.getMonth() + 1, value.getDate()))}
                      />
                    </Space>
                    <Segmented
                      size="small"
                      value={type}
                      options={[
                        { label: t("月", "M"), value: "month" },
                        { label: t("年", "Y"), value: "year" },
                      ]}
                      onChange={(v) => onTypeChange(v as CalendarMode)}
                    />
                  </View>
                )}
              />
            </View>
          );
        },
      },
    ],
    api: [
      { name: "value", description: { zh: "当前展示日期（受控）", en: "Controlled current date" }, type: "DateInput" },
      { name: "defaultValue", description: { zh: "默认展示日期", en: "Initial date" }, type: "DateInput" },
      { name: "mode", description: { zh: "初始模式（月 / 年）", en: "Panel view mode" }, type: "'month' | 'year'", defaultValue: "'month'" },
      { name: "fullscreen", description: { zh: "是否全屏显示", en: "Display full-width vs compact card" }, type: "boolean", defaultValue: "true" },
      { name: "validRange", description: { zh: "设置可以显示的日期范围", en: "Selectable date range tuple" }, type: "[DateInput, DateInput]" },
      { name: "disabledDate", description: { zh: "不可选择的日期判断函数", en: "Predicate returning disabled dates" }, type: "(date: Date) => boolean" },
      { name: "cellRender", description: { zh: "自定义单元格内容", en: "Custom cell renderer" }, type: "(date: Date, info: CellRenderInfo) => JSX.Element" },
      { name: "onSelect", description: { zh: "选择日期回调", en: "Callback when a date is selected" }, type: "(date: Date, info: SelectInfo) => void" },
      { name: "onPanelChange", description: { zh: "日期面板变化回调", en: "Callback when panel month/year/mode changes" }, type: "(date: Date, mode: CalendarMode) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "日历根容器", en: "Calendar root container" } },
      { name: "header", description: { zh: "顶部年月与模式切换栏", en: "Header controls bar" } },
      { name: "body", description: { zh: "主体网格区域", en: "Calendar body wrapper" } },
      { name: "item", description: { zh: "单个日期/月份单元格", en: "Individual date/month cell" } },
    ],
    tokens: [
      { name: "colorBgContainer", description: { zh: "日历背景色", en: "Calendar background color" }, type: "string", defaultValue: "#ffffff" },
      { name: "colorPrimaryBg", description: { zh: "选中日期背景色", en: "Selected cell background" }, type: "string", defaultValue: "#e6f4ff" },
      { name: "colorSplit", description: { zh: "全屏模式单元格顶边线", en: "Fullscreen cell top divider" }, type: "string", defaultValue: "rgba(5,5,5,0.06)" },
      { name: "borderRadiusLG", description: { zh: "卡片模式圆角", en: "Card mode border radius" }, type: "number", defaultValue: "8" },
    ],
  },

  // 2. Popover
  {
    name: "popover",
    title: "Popover",
    subtitle: "气泡卡片",
    category: "data-display",
    description: {
      zh: "点击或移入元素时弹出的气泡卡片浮层，可承载标题、说明与交互操作。",
      en: "Floating card overlay triggered by hover, click, or focus for richer content and actions.",
    },
    whenToUse: {
      zh: [
        "目标元素包含比 Tooltip 更丰富的图文或操作按钮。",
        "需要在不跳转页面的前提下展示轻量详情。",
      ],
      en: [
        "Provide richer title, description, or interactive controls than Tooltip.",
        "Show contextual details without navigating away.",
      ],
    },
    badge: "Placements / triggers / colors",
    demos: [
      {
        id: "popover-placements",
        title: { zh: "触发方式、十二方向与预设色彩", en: "Triggers, 12 Placements & Colors" },
        description: {
          zh: "切换 hover / click / focus 触发方式，弹出使用 ant-zoom-big（0.2s cubic-bezier(0.08, 0.82, 0.17, 1)）缩放动效。",
          en: "Switch trigger modes across placements with ant-zoom-big (0.2s easeOutCirc) motion.",
        },
        code: `const trigger = signal<"hover" | "click">("click");
<Popover trigger={trigger()} placement="topLeft" title="Title" content="Details">
  <Button>topLeft</Button>
</Popover>`,
        render: () => {
          const { token } = useToken();
          const trigger = signal<"hover" | "click" | "focus">("click");
          const color = signal<string | undefined>(undefined);
          const placements = ["topLeft", "top", "topRight", "left", "right", "bottomLeft", "bottom", "bottomRight"] as const;
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size={12} align="center">
                <Segmented
                  options={[
                    { label: "click", value: "click" },
                    { label: "hover", value: "hover" },
                    { label: "focus", value: "focus" },
                  ]}
                  value={trigger()}
                  onChange={(v) => trigger.set(v as "hover" | "click" | "focus")}
                />
                <Segmented
                  options={[
                    { label: t("默认", "Default"), value: "default" },
                    { label: "Blue", value: "blue" },
                    { label: "Purple", value: "purple" },
                  ]}
                  value={color() ?? "default"}
                  onChange={(v) => color.set(v === "default" ? undefined : String(v))}
                />
              </Space>
              <Space wrap size={8}>
                <Each of={placements}>
                  {(p) => (
                    <Popover
                      trigger={trigger()}
                      placement={p()}
                      color={color()}
                      title={t("气泡标题", "Popover Title")}
                      content={`${t("方向：", "Placement: ")}${p()}`}
                    >
                      <Button size="small" style={{ minWidth: 90, borderColor: token().colorBorder }}>
                        {p()}
                      </Button>
                    </Popover>
                  )}
                </Each>
              </Space>
            </View>
          );
        },
      },
      {
        id: "popover-arrow",
        title: { zh: "箭头展示", en: "Arrow Options" },
        description: {
          zh: "通过 arrow 控制隐藏箭头或显示 16×8 圆角指向箭头。",
          en: "Toggle between hidden arrow, standard edge arrow, or center-aligned arrow.",
        },
        code: `<Space>
  <Popover arrow={false} title="No arrow" content="Content"><Button>Hide arrow</Button></Popover>
  <Popover arrow={{ pointAtCenter: true }} title="Centered" content="Content"><Button>Show arrow</Button></Popover>
</Space>`,
        render: () => {
          const arrowMode = signal<"show" | "hide">("show");
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                value={arrowMode()}
                options={[
                  { label: "show", value: "show" },
                  { label: "hide", value: "hide" },
                ]}
                onChange={(v) => arrowMode.set(v as "show" | "hide")}
              />
              <Popover
                trigger="click"
                arrow={arrowMode() === "show"}
                placement="topLeft"
                title={t("提示标题", "Prompt Title")}
                content={t("箭头与弹层使用相同的圆角阴影风格。", "Arrow follows antdv-next rounded pointer geometry.")}
              >
                <Button>{t("点击预览箭头", "Preview Arrow")}</Button>
              </Popover>
            </View>
          );
        },
      },
      {
        id: "popover-controlled",
        title: { zh: "受控浮层内关闭", en: "Controlled Close Inside Popover" },
        description: {
          zh: "通过 open 与 onOpenChange 从卡片内部按钮主动关闭气泡。",
          en: "Control open state externally so an internal button can dismiss the card.",
        },
        code: `const open = signal(false);
<Popover
  trigger="click"
  open={open()}
  onOpenChange={(v) => open.set(v)}
  content={<Button size="small" onPress={() => open.set(false)}>Close</Button>}
>
  <Button type="primary">Open</Button>
</Popover>`,
        render: () => {
          const { token } = useToken();
          const open = signal(false);
          return (
            <Popover
              trigger="click"
              open={open()}
              onOpenChange={(v) => open.set(v)}
              title={t("快捷操作", "Quick Action")}
              content={
                <View style={{ gap: 10, maxWidth: 200 }}>
                  <Text style={{ fontSize: 13, color: token().colorText }}>
                    {t("这是一个受控气泡卡片，点击下方按钮关闭。", "This is a controlled popover. Press close below.")}
                  </Text>
                  <Button size="small" type="primary" onPress={() => open.set(false)}>
                    {t("关闭", "Close")}
                  </Button>
                </View>
              }
            >
              <Button type="primary">{open() ? t("已打开", "Popover Open") : t("点击打开", "Click Me")}</Button>
            </Popover>
          );
        },
      },
    ],
    api: [
      { name: "title", description: { zh: "卡片标题（minWidth 177px）", en: "Popover header title (minWidth 177px)" }, type: "JSX.Element" },
      { name: "content", description: { zh: "卡片内容", en: "Popover body content" }, type: "JSX.Element" },
      { name: "placement", description: { zh: "气泡弹出位置", en: "Popup placement relative to trigger" }, type: "AntdPlacement", defaultValue: "'top'" },
      { name: "trigger", description: { zh: "触发行为", en: "Trigger event mode" }, type: "'hover' | 'click' | 'focus' | 'contextMenu'", defaultValue: "'hover'" },
      { name: "color", description: { zh: "预设或自定义背景色", en: "Preset or custom background color" }, type: "AntdPresetColorKey | string" },
      { name: "arrow", description: { zh: "是否显示箭头", en: "Show directional arrow" }, type: "boolean | { pointAtCenter?: boolean }", defaultValue: "true" },
      { name: "mouseEnterDelay / mouseLeaveDelay", description: { zh: "移入移出延迟（秒）", en: "Hover enter/leave delay in seconds" }, type: "number", defaultValue: "0.1 / 0.1" },
      { name: "open", description: { zh: "控制浮层显隐（受控）", en: "Controlled visibility" }, type: "boolean" },
      { name: "zIndex", description: { zh: "浮层层级", en: "Overlay z-index" }, type: "number", defaultValue: "1030" },
      { name: "onOpenChange", description: { zh: "显隐变化回调", en: "Visibility change callback" }, type: "(open: boolean) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "浮层根容器", en: "Overlay root element" } },
      { name: "container", description: { zh: "卡片内容盒容器", en: "Popover card surface" } },
      { name: "title", description: { zh: "标题容器", en: "Title wrapper" } },
      { name: "content", description: { zh: "内容容器", en: "Content wrapper" } },
      { name: "arrow", description: { zh: "箭头指示器", en: "Arrow element" } },
    ],
    tokens: [
      { name: "colorBgElevated", description: { zh: "浮层卡片背景色", en: "Elevated surface background" }, type: "string", defaultValue: "#ffffff" },
      { name: "boxShadowSecondary", description: { zh: "浮层投影", en: "Elevated popup shadow" }, type: "string", defaultValue: "0 6px 16px rgba(0,0,0,0.08)" },
      { name: "borderRadiusLG", description: { zh: "卡片圆角", en: "Card corner radius" }, type: "number", defaultValue: "8" },
    ],
  },

  // 3. Tooltip
  {
    name: "tooltip",
    title: "Tooltip",
    subtitle: "文字提示",
    category: "data-display",
    description: {
      zh: "简单的文字提示气泡框，鼠标移入、聚焦或点击时显示解释性文案。",
      en: "Lightweight text tooltip shown on hover, focus, or click to explain controls.",
    },
    whenToUse: {
      zh: [
        "对图标按钮、截断文本或禁用项提供简短说明。",
        "避免放置复杂表单或操作按钮（请使用 Popover）。",
      ],
      en: [
        "Clarify icon-only buttons, truncated labels, or subtle controls.",
        "Keep content concise; use Popover for rich interactive content.",
      ],
    },
    badge: "Placements / colors / unique",
    demos: [
      {
        id: "tooltip-colors",
        title: { zh: "预设色彩与多方向", en: "Preset Colors & Placements" },
        description: {
          zh: "悬停或点击按钮查看不同配色及位置的文字提示，使用 ant-zoom-big-fast（0.1s easeOutCirc）动效。",
          en: "Hover or click buttons to preview preset colors and placements with ant-zoom-big-fast (0.1s easeOutCirc) motion.",
        },
        code: `<Tooltip title="prompt text" color="blue" placement="top">
  <Button>blue</Button>
</Tooltip>`,
        render: () => {
          const trigger = signal<"hover" | "click">("hover");
          const presets = ["blue", "cyan", "green", "orange", "purple", "magenta", "gold"];
          return (
            <View style={{ gap: 14 }}>
              <Segmented
                options={[
                  { label: t("悬停触发", "Hover"), value: "hover" },
                  { label: t("点击触发", "Click"), value: "click" },
                ]}
                value={trigger()}
                onChange={(v) => trigger.set(v as "hover" | "click")}
              />
              <Space wrap size={8}>
                <Tooltip title={t("默认深色提示", "Default dark tooltip")} trigger={trigger()} placement="top">
                  <Button size="small">{t("默认", "Default")}</Button>
                </Tooltip>
                <Each of={presets}>
                  {(c) => (
                    <Tooltip
                      color={c()}
                      trigger={trigger()}
                      placement="top"
                      title={`${c()} tooltip`}
                    >
                      <Button size="small">{c()}</Button>
                    </Tooltip>
                  )}
                </Each>
              </Space>
            </View>
          );
        },
      },
      {
        id: "tooltip-arrow-unique",
        title: { zh: "隐藏箭头与互斥组 (UniqueProvider)", en: "Arrow Toggle & Unique Group" },
        description: {
          zh: "切换箭头显隐，并在 UniqueProvider 内保证同一时间只打开一个提示。",
          en: "Toggle arrow visibility inside UniqueProvider so only one tooltip opens at once.",
        },
        code: `<Tooltip.UniqueProvider>
  <Space>
    <Tooltip arrow={showArrow()} title="First"><Button>One</Button></Tooltip>
    <Tooltip arrow={showArrow()} title="Second"><Button>Two</Button></Tooltip>
  </Space>
</Tooltip.UniqueProvider>`,
        render: () => {
          const showArrow = signal(true);
          return (
            <View style={{ gap: 18 }}>
              <Tooltip.UniqueProvider>
                <Space wrap size={10}>
                  <Tooltip title={t("顶部提示", "Top tip")} placement="top" arrow={showArrow()}>
                    <Button size="small">Top</Button>
                  </Tooltip>
                  <Tooltip title={t("左侧提示", "Left tip")} placement="left" arrow={showArrow()}>
                    <Button size="small">Left</Button>
                  </Tooltip>
                  <Tooltip title={t("右侧提示", "Right tip")} placement="right" arrow={showArrow()}>
                    <Button size="small">Right</Button>
                  </Tooltip>
                  <Tooltip title={t("底部提示", "Bottom tip")} placement="bottom" arrow={showArrow()}>
                    <Button size="small">Bottom</Button>
                  </Tooltip>
                </Space>
              </Tooltip.UniqueProvider>
              <Space size={8} align="center">
                <Switch size="small" checked={showArrow()} onChange={(v) => showArrow.set(Boolean(v))} />
                <Text style={{ fontSize: 13 }}>{t("显示箭头", "Show Arrow")}</Text>
              </Space>
            </View>
          );
        },
      },
      {
        id: "tooltip-placements",
        title: { zh: "十二个弹出方向", en: "12 Placements" },
        description: {
          zh: "支持 top / left / right / bottom 及其首尾对齐共 12 个方向。",
          en: "Preview all 12 directional tooltip placements.",
        },
        code: `<Tooltip placement="topLeft" title="topLeft"><Button>TL</Button></Tooltip>`,
        render: () => {
          const allPlacements = [
            "topLeft", "top", "topRight",
            "leftTop", "left", "leftBottom",
            "rightTop", "right", "rightBottom",
            "bottomLeft", "bottom", "bottomRight",
          ] as const;
          return (
            <Space wrap size={8}>
              <Each of={allPlacements}>
                {(p) => (
                  <Tooltip trigger="click" placement={p()} title={`${t("方向：", "Placement: ")}${p()}`}>
                    <Button size="small" style={{ minWidth: 96 }}>{p()}</Button>
                  </Tooltip>
                )}
              </Each>
            </Space>
          );
        },
      },
      {
        id: "tooltip-controlled-disabled",
        title: { zh: "受控显隐、禁用与延迟", en: "Controlled, Disabled & Delay" },
        description: {
          zh: "支持通过 open 手动开关浮层、disabled 暂时屏蔽提示，或配置 mouseEnterDelay 延迟弹出。",
          en: "Control open state manually, disable tooltips conditionally, or set hover delay.",
        },
        code: `<Tooltip open={open()} onOpenChange={(v) => open.set(v)} color="#2db7f5" title="Controlled">
  <Button>Target</Button>
</Tooltip>`,
        render: () => {
          const open = signal(false);
          const disabled = signal(false);
          return (
            <Space wrap size={12} align="center">
              <Tooltip
                open={disabled() ? false : open()}
                onOpenChange={(v) => open.set(v)}
                color="#2db7f5"
                title={t("受控文字提示", "Controlled tooltip")}
              >
                <Button type="primary" onPress={() => open.update((v) => !v)}>
                  {open() ? t("点击隐藏", "Hide Tip") : t("点击显示", "Show Tip")}
                </Button>
              </Tooltip>
              <Tooltip disabled={disabled()} mouseEnterDelay={0.5} color="#f50" title={t("延迟 0.5s 弹出", "Shown after 0.5s delay")}>
                <Button>{disabled() ? t("提示已禁用", "Disabled") : t("悬停 0.5s", "Hover 0.5s")}</Button>
              </Tooltip>
              <Switch size="small" checked={disabled()} onChange={(v) => disabled.set(Boolean(v))} />
              <Text style={{ fontSize: 12 }}>disabled</Text>
            </Space>
          );
        },
      },
    ],
    api: [
      { name: "title", description: { zh: "提示文字或节点", en: "Tooltip content" }, type: "JSX.Element" },
      { name: "placement", description: { zh: "气泡位置", en: "Popup placement" }, type: "TooltipPlacement", defaultValue: "'top'" },
      { name: "trigger", description: { zh: "触发方式", en: "Trigger event mode" }, type: "'hover' | 'click' | 'focus' | 'contextMenu'", defaultValue: "'hover'" },
      { name: "color", description: { zh: "背景颜色", en: "Tooltip background color" }, type: "AntdPresetColorKey | string" },
      { name: "arrow", description: { zh: "是否显示箭头", en: "Show arrow pointer" }, type: "boolean | { pointAtCenter?: boolean }", defaultValue: "true" },
      { name: "open", description: { zh: "手动控制浮层显隐", en: "Controlled visibility" }, type: "boolean" },
      { name: "mouseEnterDelay", description: { zh: "移入延迟（秒）", en: "Show delay in seconds" }, type: "number", defaultValue: "0.1" },
      { name: "onOpenChange", description: { zh: "显隐变化回调", en: "Visibility change callback" }, type: "(open: boolean) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "浮层根元素", en: "Tooltip overlay root" } },
      { name: "container", description: { zh: "气泡内容盒", en: "Bubble container" } },
      { name: "arrow", description: { zh: "箭头元素", en: "Pointer arrow" } },
    ],
    tokens: [
      { name: "colorBgSpotlight", description: { zh: "默认提示框背景色", en: "Default tooltip background" }, type: "string", defaultValue: "rgba(0,0,0,0.85)" },
      { name: "borderRadius", description: { zh: "气泡圆角", en: "Tooltip border radius" }, type: "number", defaultValue: "6" },
      { name: "controlHeight", description: { zh: "气泡最小高度", en: "Minimum tooltip height" }, type: "number", defaultValue: "32" },
    ],
  },

  // 4. QRCode
  {
    name: "qrcode",
    title: "QRCode",
    subtitle: "二维码",
    category: "data-display",
    description: {
      zh: "将文本或 URL 实时编码为二维码，支持 Canvas/SVG 渲染、中心 Logo、容错率与状态遮罩。",
      en: "Encode text or URLs into scannable QR codes with Canvas/SVG output, center icon, error levels, and status masks.",
    },
    whenToUse: {
      zh: [
        "扫码登录、移动端页面分享或支付凭证展示。",
        "需要在过期/加载/已扫描状态之间给出清晰反馈。",
      ],
      en: [
        "Share links, mobile previews, or scan-to-login codes.",
        "Communicate expired, loading, or scanned states with interactive refresh.",
      ],
    },
    badge: "Live input / status / icon",
    demos: [
      {
        id: "qrcode-live-input",
        title: { zh: "实时输入与中心图标", en: "Live Input & Brand Icon" },
        description: {
          zh: "修改输入框文本实时重绘二维码，支持切换渲染模式与配色。",
          en: "Type any URL or text to regenerate the QR matrix live, with icon and color controls.",
        },
        code: `const text = signal("https://www.antdv-next.com/");
<QRCode value={text()} icon={logoUri} color={color()} />
<Input value={text()} onChange={(e) => text.set(e.value)} />`,
        render: () => {
          const text = signal("https://www.antdv-next.com/");
          const type = signal<"canvas" | "svg">("canvas");
          const showIcon = signal(true);
          const color = signal<string | undefined>(undefined);
          return (
            <Space size={20} align="center" wrap>
              <QRCode
                value={text() || "nui"}
                type={type()}
                size={148}
                color={color()}
                icon={showIcon() ? QR_LOGO_URI : undefined}
                iconSize={32}
              />
              <View style={{ gap: 10, minWidth: 220, flex: 1 }}>
                <Input
                  value={text()}
                  placeholder={t("输入链接或文本", "Enter URL or text")}
                  allowClear
                  onChange={(e) => text.set(e.value)}
                />
                <Space wrap size={8} align="center">
                  <Segmented
                    options={[
                      { label: "Canvas", value: "canvas" },
                      { label: "SVG", value: "svg" },
                    ]}
                    value={type()}
                    onChange={(v) => type.set(v as "canvas" | "svg")}
                  />
                  <Switch size="small" checked={showIcon()} onChange={(v) => showIcon.set(Boolean(v))} />
                  <Text style={{ fontSize: 12 }}>Logo</Text>
                </Space>
                <Space wrap size={6}>
                  <Button size="small" onPress={() => color.set(undefined)}>{t("默认", "Auto")}</Button>
                  <Button size="small" onPress={() => color.set("#1677ff")}>Blue</Button>
                  <Button size="small" onPress={() => color.set("#00b96b")}>Green</Button>
                  <Button size="small" onPress={() => color.set("#722ed1")}>Purple</Button>
                </Space>
              </View>
            </Space>
          );
        },
      },
      {
        id: "qrcode-status",
        title: { zh: "状态遮罩与刷新", en: "Status Overlay & Refresh" },
        description: {
          zh: "切换 active / expired / loading / scanned 状态；过期态点击刷新自动恢复。",
          en: "Preview active, expired, loading, and scanned overlays; click refresh to recover.",
        },
        code: `const status = signal<"active" | "expired" | "loading" | "scanned">("expired");
<QRCode value="https://nsh.dev" status={status()} onRefresh={() => status.set("active")} />`,
        render: () => {
          const status = signal<"active" | "expired" | "loading" | "scanned">("expired");
          const refreshes = signal(0);
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                options={[
                  { label: "active", value: "active" },
                  { label: "expired", value: "expired" },
                  { label: "loading", value: "loading" },
                  { label: "scanned", value: "scanned" },
                ]}
                value={status()}
                onChange={(v) => status.set(v as "active" | "expired" | "loading" | "scanned")}
              />
              <Space size={16} align="center" wrap>
                <QRCode
                  value={`https://nsh.dev/login?r=${refreshes()}`}
                  size={140}
                  status={status()}
                  onRefresh={() => {
                    refreshes.update((n) => n + 1);
                    status.set("active");
                  }}
                />
                <Tag>{`${t("已刷新次数", "Refreshes")}: ${refreshes()}`}</Tag>
              </Space>
            </View>
          );
        },
      },
      {
        id: "qrcode-border-error",
        title: { zh: "纠错等级、无边框与背景色", en: "Error Level, Borderless & BgColor" },
        description: {
          zh: "调节 L / M / Q / H 纠错级别，或切换 bordered={false} 与自定义背景色。",
          en: "Adjust L/M/Q/H error correction, toggle bordered outline, and customize bgColor.",
        },
        code: `<QRCode value="https://nsh.dev" errorLevel={level()} bordered={bordered()} bgColor="#f6ffed" color="#237804" />`,
        render: () => {
          const { token } = useToken();
          const level = signal<"L" | "M" | "Q" | "H">("M");
          const bordered = signal(false);
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size={12} align="center">
                <Segmented
                  options={["L", "M", "Q", "H"]}
                  value={level()}
                  onChange={(v) => level.set(v as "L" | "M" | "Q" | "H")}
                />
                <Switch size="small" checked={bordered()} onChange={(v) => bordered.set(Boolean(v))} />
                <Text style={{ fontSize: 12 }}>bordered</Text>
              </Space>
              <Space wrap size={16} align="center">
                <QRCode
                  value="https://www.antdv-next.com/components/qrcode-cn"
                  size={132}
                  errorLevel={level()}
                  bordered={bordered()}
                  marginSize={2}
                  bgColor={token().colorSuccessBg}
                  color={token().colorSuccess}
                />
                <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
                  {`${t("当前纠错等级：", "Error level: ")}${level()} · bordered=${String(bordered())}`}
                </Text>
              </Space>
            </View>
          );
        },
      },
      {
        id: "qrcode-status-render",
        title: { zh: "自定义状态遮罩 (statusRender)", en: "Custom statusRender" },
        description: {
          zh: "通过 statusRender 完全自定义过期、加载中与已扫描时的遮罩 UI。",
          en: "Replace default status overlays with custom UI via statusRender.",
        },
        code: `<QRCode
  status={status()}
  onRefresh={() => status.set("active")}
  statusRender={({ status, onRefresh }) => ...}
/>`,
        render: () => {
          const { token } = useToken();
          const status = signal<"expired" | "loading" | "scanned" | "active">("expired");
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                options={["expired", "loading", "scanned", "active"]}
                value={status()}
                onChange={(v) => status.set(v as "expired" | "loading" | "scanned" | "active")}
              />
              <QRCode
                value="https://nsh.dev/custom-status"
                size={140}
                status={status()}
                onRefresh={() => status.set("active")}
                statusRender={(info) => {
                  if (info.status === "expired") {
                    return (
                      <View style={{ alignItems: "center", gap: 6 }}>
                        <Icon name="close-circle" size={20} color={token().colorError} />
                        <Text style={{ fontSize: 12, color: token().colorError }}>{t("已失效", "Expired")}</Text>
                        <Button size="small" type="primary" onPress={() => info.onRefresh?.()}>
                          {t("刷新", "Reload")}
                        </Button>
                      </View>
                    );
                  }
                  if (info.status === "scanned") {
                    return (
                      <View style={{ alignItems: "center", gap: 4 }}>
                        <Icon name="check-circle" size={22} color={token().colorSuccess} />
                        <Text style={{ fontSize: 12, color: token().colorSuccess }}>{t("已扫码", "Scanned")}</Text>
                      </View>
                    );
                  }
                  return (
                    <View style={{ alignItems: "center", gap: 6 }}>
                      <Icon name="sync" size={20} color={token().colorPrimary} spin />
                      <Text style={{ fontSize: 12 }}>{t("加载中...", "Loading...")}</Text>
                    </View>
                  );
                }}
              />
            </View>
          );
        },
      },
    ],
    api: [
      { name: "value", description: { zh: "扫描后的文本", en: "Text/URL encoded in QR code" }, type: "string" },
      { name: "type", description: { zh: "渲染类型", en: "Render backend" }, type: "'canvas' | 'svg'", defaultValue: "'canvas'" },
      { name: "size", description: { zh: "二维码尺寸（像素）", en: "Square QR code dimension in px" }, type: "number", defaultValue: "160" },
      { name: "icon", description: { zh: "中心图片地址", en: "Center logo image URI" }, type: "string" },
      { name: "iconSize", description: { zh: "中心图片大小", en: "Center logo dimensions" }, type: "number | { width: number; height: number }", defaultValue: "40" },
      { name: "color", description: { zh: "二维码前景色", en: "QR module foreground color" }, type: "string", defaultValue: "'#000000'" },
      { name: "errorLevel", description: { zh: "二维码纠错等级", en: "Error correction level" }, type: "'L' | 'M' | 'Q' | 'H'", defaultValue: "'M'" },
      { name: "status", description: { zh: "二维码状态", en: "QR status overlay" }, type: "'active' | 'expired' | 'loading' | 'scanned'", defaultValue: "'active'" },
      { name: "onRefresh", description: { zh: "点击刷新回调", en: "Callback when refresh button pressed" }, type: "() => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "二维码根容器", en: "QRCode root box" } },
      { name: "cover", description: { zh: "状态遮罩层", en: "Status overlay layer" } },
    ],
    tokens: [
      { name: "colorBgContainer", description: { zh: "二维码背景色", en: "Container background color" }, type: "string", defaultValue: "#ffffff" },
      { name: "colorSplit", description: { zh: "默认外边框颜色", en: "Default outer border color" }, type: "string", defaultValue: "rgba(5,5,5,0.06)" },
      { name: "borderRadiusLG", description: { zh: "外容器圆角", en: "Outer border radius" }, type: "number", defaultValue: "8" },
    ],
  },

  // 5. Statistic
  {
    name: "statistic",
    title: "Statistic",
    subtitle: "统计数值",
    category: "data-display",
    description: {
      zh: "突出展示某个或某组关键指标数字，并内置实时倒计时/正计时 Timer 组件。",
      en: "Highlight KPI metrics with numeric formatting, prefixes/suffixes, loading states, and live countdown/countup timers.",
    },
    whenToUse: {
      zh: [
        "仪表盘核心指标展示（营收、增长率、活跃用户）。",
        "活动倒计时或任务运行时长正计时。",
      ],
      en: [
        "Feature key numbers like revenue, growth, or active users.",
        "Show live countdown deadlines or elapsed timers.",
      ],
    },
    badge: "KPI / precision / Timer",
    demos: [
      {
        id: "statistic-kpi",
        title: { zh: "指标卡片与加载态", en: "KPI Cards & Loading" },
        description: {
          zh: "展示千分位、精度控制、前后缀图标及骨架加载态切换。",
          en: "Formatted numbers with precision, prefix/suffix icons, and loading toggle.",
        },
        code: `<Statistic title="Active Users" value={112893} loading={loading()} />
<Statistic title="Growth" value={11.28} precision={2} valueStyle={{ color: "#3f8600" }} prefix={<Icon name="arrow-up" />} suffix="%" />`,
        render: () => {
          const { token } = useToken();
          const loading = signal(false);
          const users = signal(112893);
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size={12} align="center">
                <Switch size="small" checked={loading()} onChange={(v) => loading.set(Boolean(v))} />
                <Text style={{ fontSize: 13 }}>{t("加载态", "Loading")}</Text>
                <Button size="small" onPress={() => users.update((n) => n + 125)}>
                  +125
                </Button>
              </Space>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14 }}>
                <Card size="small" style={{ flex: 1, minWidth: 160 }}>
                  <Statistic title={t("活跃用户", "Active Users")} value={users()} loading={loading()} />
                </Card>
                <Card size="small" style={{ flex: 1, minWidth: 160 }}>
                  <Statistic
                    title={t("月度增长", "Growth")}
                    value={11.28}
                    precision={2}
                    loading={loading()}
                    valueStyle={{ color: token().colorSuccess }}
                    prefix={<Icon name="arrow-up" size={18} color={token().colorSuccess} />}
                    suffix="%"
                  />
                </Card>
                <Card size="small" style={{ flex: 1, minWidth: 160 }}>
                  <Statistic
                    title={t("错误率", "Error Rate")}
                    value={0.42}
                    precision={2}
                    loading={loading()}
                    valueStyle={{ color: token().colorError }}
                    prefix={<Icon name="arrow-down" size={18} color={token().colorError} />}
                    suffix="%"
                  />
                </Card>
              </View>
            </View>
          );
        },
      },
      {
        id: "statistic-timer",
        title: { zh: "实时倒计时与正计时", en: "Live Countdown & Countup Timer" },
        description: {
          zh: "Statistic.Timer 每秒实时刷新，点击重置重新开始倒计时。",
          en: "Live ticking Statistic.Timer supporting countdown and countup with reset.",
        },
        code: `const deadline = signal(Date.now() + 1000 * 60 * 60 * 2);
<StatisticTimer type="countdown" title="Countdown" value={deadline()} format="HH:mm:ss" />
<StatisticTimer type="countup" title="Elapsed" value={startedAt} format="mm:ss" />`,
        render: () => {
          const deadline = signal(Date.now() + 1000 * 60 * 60 * 2 + 1000 * 35);
          const startedAt = signal(Date.now() - 1000 * 18);
          return (
            <View style={{ gap: 14 }}>
              <Space size={28} wrap align="start">
                <StatisticTimer
                  type="countdown"
                  title={t("距活动结束", "Countdown")}
                  value={deadline()}
                  format="HH:mm:ss"
                />
                <StatisticTimer
                  type="countup"
                  title={t("已运行时长", "Uptime")}
                  value={startedAt()}
                  format="mm:ss"
                />
              </Space>
              <Space size={10}>
                <Button
                  size="small"
                  icon={<Icon name="reload" size={13} />}
                  onPress={() => {
                    deadline.set(Date.now() + 1000 * 60 * 60 * 2 + 1000 * 35);
                    startedAt.set(Date.now());
                  }}
                >
                  {t("重置计时器", "Reset Timers")}
                </Button>
              </Space>
            </View>
          );
        },
      },
      {
        id: "statistic-formatters",
        title: { zh: "分隔符与自定义 valueRender", en: "Separators & valueRender" },
        description: {
          zh: "自定义千分位/小数分隔符，或使用 valueRender 包装主数值节点。",
          en: "Customize group/decimal separators or wrap the rendered value node via valueRender.",
        },
        code: `<Statistic
  title="Revenue"
  value={987654.32}
  precision={2}
  groupSeparator=" "
  decimalSeparator=","
  prefix="€"
/>`,
        render: () => {
          const { token } = useToken();
          return (
            <Space wrap size={24} align="start">
              <Statistic
                title={t("欧洲格式", "EU Formatting")}
                value={987654.32}
                precision={2}
                groupSeparator=" "
                decimalSeparator=","
                prefix="€"
              />
              <Statistic
                title={t("原始值 (无格式化)", "Raw (formatter={false})")}
                value={1234567}
                formatter={false}
              />
              <Statistic
                title={t("高亮包裹", "Custom valueRender")}
                value={99.8}
                precision={1}
                suffix="%"
                valueRender={(node) => (
                  <View
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 2,
                      borderRadius: token().borderRadius,
                      backgroundColor: token().colorSuccessBg,
                    }}
                  >
                    {node}
                  </View>
                )}
              />
            </Space>
          );
        },
      },
      {
        id: "statistic-timer-finish",
        title: { zh: "倒计时结束回调 (onFinish)", en: "Timer onFinish Callback" },
        description: {
          zh: "设置短倒计时并在归零时触发 onFinish 回调更新完成状态。",
          en: "Run a short 8s countdown and react to completion with onFinish.",
        },
        code: `<StatisticTimer
  type="countdown"
  title="Flash Sale"
  value={target()}
  format="mm:ss"
  onFinish={() => finished.set(true)}
/>`,
        render: () => {
          const target = signal(Date.now() + 8000);
          const finished = signal(false);
          return (
            <Space wrap size={20} align="center">
              <StatisticTimer
                type="countdown"
                title={t("秒杀倒计时 (8s)", "Countdown (8s)")}
                value={target()}
                format="mm:ss"
                onFinish={() => finished.set(true)}
              />
              <Tag color={finished() ? "success" : "processing"}>
                {finished() ? t("已结束", "Finished") : t("计时中", "Running")}
              </Tag>
              <Button
                size="small"
                onPress={() => {
                  finished.set(false);
                  target.set(Date.now() + 8000);
                }}
              >
                {t("重新倒计时", "Restart 8s")}
              </Button>
            </Space>
          );
        },
      },
    ],
    api: [
      { name: "title", description: { zh: "数值标题", en: "Display title" }, type: "JSX.Element" },
      { name: "value", description: { zh: "数值内容", en: "Numeric or string value" }, type: "number | string" },
      { name: "precision", description: { zh: "数值小数精度", en: "Decimal precision" }, type: "number" },
      { name: "prefix", description: { zh: "设置数值的前缀", en: "Prefix element before value" }, type: "JSX.Element" },
      { name: "suffix", description: { zh: "设置数值的后缀", en: "Suffix element after value" }, type: "JSX.Element" },
      { name: "loading", description: { zh: "是否显示骨架占位", en: "Show loading placeholder" }, type: "boolean", defaultValue: "false" },
      { name: "valueStyle", description: { zh: "数值文本样式", en: "Custom style for value text" }, type: "StyleProp<TextStyle>" },
      { name: "type", description: { zh: "Statistic.Timer 计时方向", en: "Timer mode (countdown/countup)" }, type: "'countdown' | 'countup'", defaultValue: "'countdown'" },
      { name: "format", description: { zh: "Statistic.Timer 格式化模板", en: "Time display format template" }, type: "string", defaultValue: "'HH:mm:ss'" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Root container" } },
      { name: "title", description: { zh: "标题区域", en: "Title container" } },
      { name: "content", description: { zh: "数值行容器", en: "Value row wrapper" } },
      { name: "prefix", description: { zh: "前缀区域", en: "Prefix slot" } },
      { name: "value", description: { zh: "主数值区域", en: "Formatted value node" } },
      { name: "suffix", description: { zh: "后缀区域", en: "Suffix slot" } },
    ],
    tokens: [
      { name: "fontSizeHeading3", description: { zh: "主数值字号", en: "Value font size" }, type: "number", defaultValue: "24" },
      { name: "colorTextHeading", description: { zh: "主数值颜色", en: "Value text color" }, type: "string", defaultValue: "rgba(0,0,0,0.88)" },
      { name: "colorTextDescription", description: { zh: "标题文字颜色", en: "Title text color" }, type: "string", defaultValue: "rgba(0,0,0,0.45)" },
    ],
  },

  // 6. Table
  TABLE_DOC,

  // 7. Tabs
  {
    name: "tabs",
    title: "Tabs",
    subtitle: "标签页",
    category: "data-display",
    description: {
      zh: "选项卡切换组件，支持线条型（带平滑滑块）、卡片型与可增删编辑卡片型。",
      en: "Tabbed navigation supporting animated line ink bar, card style, and editable add/remove tabs.",
    },
    whenToUse: {
      zh: [
        "提供平级的区域将大块内容进行收纳和展现。",
        "需要在工作台/编辑器中动态新增或关闭页签。",
      ],
      en: [
        "Organize sibling views without leaving the current page.",
        "Support dynamic workspace tabs that users can add or close.",
      ],
    },
    badge: "Line / card / editable-card",
    demos: [
      {
        id: "tabs-types-positions",
        title: { zh: "线条型、卡片型与位置切换", en: "Line / Card & Placement" },
        description: {
          zh: "切换 line / card 类型与上/下/左/右标签位置。",
          en: "Toggle between line and card styles and switch top/bottom/left/right placement.",
        },
        code: `const type = signal<"line" | "card">("line");
const pos = signal<"top" | "left">("top");
<Tabs type={type()} tabPlacement={pos()} items={items} />`,
        render: () => {
          const type = signal<"line" | "card">("line");
          const pos = signal<"top" | "bottom" | "left" | "right">("top");
          const items: Tab[] = [
            {
              key: "1",
              label: t("概览", "Overview"),
              icon: <Icon name="dashboard" size={14} />,
              children: <Text>{t("展示关键指标与实时趋势。", "Displays key metrics and realtime trends.")}</Text>,
            },
            {
              key: "2",
              label: t("分析", "Analytics"),
              icon: <Icon name="line-chart" size={14} />,
              children: <Text>{t("多维分析漏斗与用户留存。", "Multi-dimensional funnels and retention cohorts.")}</Text>,
            },
            {
              key: "3",
              label: t("设置", "Settings"),
              icon: <Icon name="setting" size={14} />,
              children: <Text>{t("管理通知、权限与集成密钥。", "Manage notifications, access, and API keys.")}</Text>,
            },
          ];
          return (
            <View style={{ gap: 14 }}>
              <Space wrap size={12}>
                <Segmented
                  options={[
                    { label: "line", value: "line" },
                    { label: "card", value: "card" },
                  ]}
                  value={type()}
                  onChange={(v) => type.set(v as "line" | "card")}
                />
                <Segmented
                  options={[
                    { label: "top", value: "top" },
                    { label: "bottom", value: "bottom" },
                    { label: "left", value: "left" },
                    { label: "right", value: "right" },
                  ]}
                  value={pos()}
                  onChange={(v) => pos.set(v as "top" | "bottom" | "left" | "right")}
                />
              </Space>
              <Tabs type={type()} tabPlacement={pos()} items={items} />
            </View>
          );
        },
      },
      {
        id: "tabs-editable",
        title: { zh: "动态新增与关闭页签", en: "Editable Add / Close Tabs" },
        description: {
          zh: "使用 type='editable-card' 和 onEdit 实现可编辑页签栏。",
          en: "Add new tabs with + and close existing ones via type='editable-card'.",
        },
        code: `<Tabs
  type="editable-card"
  activeKey={active()}
  onChange={(k) => active.set(k)}
  onEdit={(key, action) => ...}
  items={panes()}
/>`,
        render: () => {
          let seq = 3;
          const panes = signal<Tab[]>([
            { key: "t1", label: "Tab 1", closable: false, children: <Text>{t("默认固定页签（不可关闭）", "Pinned default tab (not closable).")}</Text> },
            { key: "t2", label: "Tab 2", children: <Text>{t("可关闭的动态页签内容 2", "Dynamic closable tab content 2.")}</Text> },
          ]);
          const active = signal("t1");

          const handleEdit = (targetKey: string | "add", action: "add" | "remove") => {
            if (action === "add") {
              const key = `t${seq++}`;
              panes.update((list) => [
                ...list,
                {
                  key,
                  label: `Tab ${seq - 1}`,
                  children: <Text>{`${t("新建页签内容", "Created tab content")} ${seq - 1}`}</Text>,
                },
              ]);
              active.set(key);
            } else {
              const list = panes();
              const next = list.filter((item) => item.key !== targetKey);
              panes.set(next);
              if (active() === targetKey && next.length > 0) {
                active.set(next[next.length - 1].key);
              }
            }
          };

          return (
            <Tabs
              type="editable-card"
              activeKey={active()}
              onChange={(k) => active.set(k)}
              onEdit={handleEdit}
              items={panes()}
            />
          );
        },
      },
      {
        id: "tabs-size-extra",
        title: { zh: "尺寸、居中与附加内容", en: "Size, Centered & Extra Content" },
        description: {
          zh: "切换 small / middle / large 尺寸与居中模式，并在标签栏左右放置额外操作。",
          en: "Switch small/middle/large sizing, center tabs, and attach left/right extra content.",
        },
        code: `<Tabs
  size={size()}
  centered={centered()}
  tabBarExtraContent={{ left: <Tag>BETA</Tag>, right: <Button size="small">Action</Button> }}
  items={items}
/>`,
        render: () => {
          const size = signal<"small" | "middle" | "large">("middle");
          const centered = signal(false);
          const items: Tab[] = [
            { key: "a", label: t("全部", "All"), children: <Text>{t("展示全部记录。", "All items.")}</Text> },
            { key: "b", label: t("待处理", "Pending"), children: <Text>{t("展示待处理项。", "Pending items.")}</Text> },
            { key: "c", label: t("已完成", "Done"), children: <Text>{t("展示已完成项。", "Completed items.")}</Text> },
          ];
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size={12} align="center">
                <Segmented
                  options={["small", "middle", "large"]}
                  value={size()}
                  onChange={(v) => size.set(v as "small" | "middle" | "large")}
                />
                <Switch size="small" checked={centered()} onChange={(v) => centered.set(Boolean(v))} />
                <Text style={{ fontSize: 12 }}>centered</Text>
              </Space>
              <Tabs
                size={size()}
                centered={centered()}
                tabBarExtraContent={{
                  left: <Tag color="blue" style={{ marginRight: 12 }}>BETA</Tag>,
                  right: <Button size="small">{t("导出", "Export")}</Button>,
                }}
                items={items}
              />
            </View>
          );
        },
      },
      {
        id: "tabs-indicator",
        title: { zh: "自定义指示条 (indicator)", en: "Custom Indicator" },
        description: {
          zh: "通过 indicator.size 与 indicator.align 定制线性滑块宽度及对齐方式。",
          en: "Control the line ink bar width and alignment using the indicator prop.",
        },
        code: `<Tabs
  indicator={{ size: (origin) => origin - 16, align: align() }}
  destroyOnHidden
  items={items}
/>`,
        render: () => {
          const align = signal<"start" | "center" | "end">("center");
          const items: Tab[] = [
            { key: "1", label: t("基础信息", "Basic Info"), children: <Text>{t("切换后隐藏面板会被销毁（destroyOnHidden）。", "Hidden panes unmount with destroyOnHidden.")}</Text> },
            { key: "2", label: t("安全策略", "Security"), children: <Text>{t("配置访问令牌与 IP 白名单。", "Configure access tokens and IP allowlists.")}</Text> },
            { key: "3", label: t("审计日志", "Audit Logs"), children: <Text>{t("查看最近 30 天的操作记录。", "Inspect operations from the last 30 days.")}</Text> },
          ];
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                options={["start", "center", "end"]}
                value={align()}
                onChange={(v) => align.set(v as "start" | "center" | "end")}
              />
              <Tabs
                destroyOnHidden
                indicator={{ size: 24, align: align() }}
                items={items}
              />
            </View>
          );
        },
      },
    ],
    api: [
      { name: "items", description: { zh: "选项卡配置数组", en: "Tab items configuration" }, type: "Tab[]" },
      { name: "activeKey", description: { zh: "当前激活 tab 面板 key", en: "Controlled active tab key" }, type: "string" },
      { name: "defaultActiveKey", description: { zh: "初始化选中面板 key", en: "Initial active tab key" }, type: "string" },
      { name: "type", description: { zh: "页签基本样式", en: "Tab visual style" }, type: "'line' | 'card' | 'editable-card'", defaultValue: "'line'" },
      { name: "tabPlacement", description: { zh: "页签位置", en: "Tab bar placement" }, type: "'top' | 'bottom' | 'left' | 'right'", defaultValue: "'top'" },
      { name: "size", description: { zh: "尺寸大小", en: "Tab size" }, type: "'small' | 'middle' | 'large'", defaultValue: "'middle'" },
      { name: "centered", description: { zh: "标签居中展示", en: "Center tab headers" }, type: "boolean", defaultValue: "false" },
      { name: "onChange", description: { zh: "切换面板回调", en: "Callback on tab change" }, type: "(activeKey: string) => void" },
      { name: "onEdit", description: { zh: "新增/删除页签回调", en: "Callback for add/remove actions" }, type: "(key: string | 'add', action: 'add' | 'remove') => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "根容器", en: "Tabs root wrapper" } },
      { name: "header", description: { zh: "标签栏容器", en: "Tab bar header" } },
      { name: "item", description: { zh: "单个标签项", en: "Individual tab button" } },
      { name: "indicator", description: { zh: "滑动指示条", en: "Animated ink bar indicator" } },
      { name: "body", description: { zh: "内容区外框", en: "Content panel container" } },
      { name: "remove", description: { zh: "关闭按钮", en: "Close icon button" } },
    ],
    tokens: [
      { name: "colorPrimary", description: { zh: "激活标签与指示条颜色", en: "Active tab text and ink bar color" }, type: "string", defaultValue: "#1677ff" },
      { name: "colorBorderSecondary", description: { zh: "底线与卡片边框色", en: "Bar divider and card border color" }, type: "string", defaultValue: "#f0f0f0" },
      { name: "colorFillAlter", description: { zh: "未激活卡片标签背景", en: "Inactive card tab background" }, type: "string", defaultValue: "rgba(0,0,0,0.02)" },
      { name: "horizontalItemGutter", description: { zh: "线性标签间距", en: "Line tab horizontal gutter" }, type: "number", defaultValue: "32" },
    ],
  },

  // 8. Tag
  {
    name: "tag",
    title: "Tag",
    subtitle: "标签",
    category: "data-display",
    description: {
      zh: "用于标记与分类的小标签，支持 13 种预设色、多种变体、动态关闭与 CheckableTagGroup。",
      en: "Compact labels for categorization and filtering, with preset colors, variants, closable tags, and CheckableTagGroup.",
    },
    whenToUse: {
      zh: [
        "标记事物的属性、维度或运行状态。",
        "提供轻量级单选/多选筛选标签组。",
      ],
      en: [
        "Annotate items with attributes, categories, or statuses.",
        "Offer compact single- or multi-select filter chips via CheckableTagGroup.",
      ],
    },
    badge: "Presets / closable / CheckableGroup",
    demos: [
      {
        id: "tag-presets-variants",
        title: { zh: "预设色板与变体", en: "Preset Colors & Variants" },
        description: {
          zh: "切换 outlined / filled / solid 三种风格，展示预设色与状态色标签。",
          en: "Switch between outlined, filled, and solid tag styles across preset and status colors.",
        },
        code: `const variant = signal<"outlined" | "filled" | "solid">("outlined");
<Tag variant={variant()} color="blue">blue</Tag>`,
        render: () => {
          const variant = signal<"outlined" | "filled" | "solid">("outlined");
          const presets = ["magenta", "red", "volcano", "orange", "gold", "lime", "green", "cyan", "blue", "geekblue", "purple"];
          return (
            <View style={{ gap: 12 }}>
              <Segmented
                options={[
                  { label: "outlined", value: "outlined" },
                  { label: "filled", value: "filled" },
                  { label: "solid", value: "solid" },
                ]}
                value={variant()}
                onChange={(v) => variant.set(v as "outlined" | "filled" | "solid")}
              />
              <Space wrap size={6}>
                <Each of={presets}>
                  {(c) => (
                    <Tag variant={variant()} color={c()}>
                      {c()}
                    </Tag>
                  )}
                </Each>
              </Space>
              <Space wrap size={6}>
                <Tag variant={variant()} color="success" icon={<Icon name="check-circle" size={12} />}>success</Tag>
                <Tag variant={variant()} color="processing" icon={<Icon name="sync" size={12} spin />}>processing</Tag>
                <Tag variant={variant()} color="warning" icon={<Icon name="warning" size={12} />}>warning</Tag>
                <Tag variant={variant()} color="error" icon={<Icon name="close-circle" size={12} />}>error</Tag>
              </Space>
            </View>
          );
        },
      },
      {
        id: "tag-closable-checkable",
        title: { zh: "动态增删与 CheckableTagGroup", en: "Closable & CheckableTagGroup" },
        description: {
          zh: "支持点击关闭/新增标签，以及通过 CheckableTagGroup 进行多选分类。",
          en: "Add/remove tags dynamically and toggle multi-select categories via CheckableTagGroup.",
        },
        code: `<CheckableTagGroup
  multiple
  value={picked()}
  onChange={(v) => picked.set(Array.isArray(v) ? v : [])}
  options={["Movies", "Books", "Music", "Sports"]}
/>`,
        render: () => {
          const { token } = useToken();
          const tags = signal(["React", "Vue", "NSH", "TypeScript"]);
          const draft = signal("");
          const picked = signal<Array<string | number>>(["Movies", "Music"]);
          const single = signal(true);

          const addTag = () => {
            const val = draft().trim();
            if (val && !tags().includes(val)) {
              tags.update((list) => [...list, val]);
            }
            draft.set("");
          };

          return (
            <View style={{ gap: 14 }}>
              <Space wrap size={8} align="center">
                <Each of={tags()} key={(s) => s}>
                  {(label) => (
                    <Tag
                      closable
                      color="blue"
                      onClose={() => tags.update((list) => list.filter((x) => x !== label()))}
                    >
                      {label()}
                    </Tag>
                  )}
                </Each>
                <Input
                  size="small"
                  value={draft()}
                  placeholder={t("新增标签", "New tag")}
                  style={{ width: 110 }}
                  onChange={(e) => draft.set(e.value)}
                  onPressEnter={addTag}
                />
                <Button size="small" icon={<Icon name="plus" size={12} />} onPress={addTag} />
              </Space>

              <View style={{ gap: 8 }}>
                <Space size={8} align="center">
                  <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                    {t("多选分类：", "Categories:")}
                  </Text>
                  <CheckableTag checked={single()} onChange={(v) => single.set(v)}>
                    {t("精选", "Featured")}
                  </CheckableTag>
                </Space>
                <CheckableTagGroup
                  multiple
                  value={picked()}
                  onChange={(v) => picked.set(Array.isArray(v) ? v : v !== null ? [v] : [])}
                  options={["Movies", "Books", "Music", "Sports", "Tech"]}
                />
                <Text style={{ fontSize: 12, color: token().colorTextDescription }}>
                  {`${t("已选：", "Selected: ")}${picked().join(", ") || "-"}`}
                </Text>
              </View>
            </View>
          );
        },
      },
      {
        id: "tag-prevent-close-disabled",
        title: { zh: "禁用态与拦截关闭", en: "Disabled & Prevent Close" },
        description: {
          zh: "通过 closable.closeIcon 定制关闭图标，调用 ev.preventDefault() 阻止关闭并弹出反馈。",
          en: "Customize the close icon, disable tags, or block removal via ev.preventDefault().",
        },
        code: `<Tag closable={{ closeIcon: <Icon name="close-circle" size={12} /> }} onClose={(e) => e.preventDefault()}>
  Protected
</Tag>`,
        render: () => {
          const { token } = useToken();
          const notice = signal("");
          return (
            <View style={{ gap: 10 }}>
              <Space wrap size={8} align="center">
                <Tag disabled>{t("禁用标签", "Disabled")}</Tag>
                <Tag
                  color="purple"
                  closable={{ closeIcon: <Icon name="close-circle" size={12} /> }}
                  onClose={(ev) => {
                    ev.preventDefault();
                    notice.set(t("已通过 ev.preventDefault() 拦截关闭", "Close prevented via ev.preventDefault()"));
                  }}
                >
                  {t("受保护标签", "Protected Tag")}
                </Tag>
                <Tag color="#108ee9" variant="solid">
                  #108ee9
                </Tag>
              </Space>
              <If when={notice().length > 0}>
                <Text style={{ fontSize: 12, color: token().colorWarning }}>{notice()}</Text>
              </If>
            </View>
          );
        },
      },
      {
        id: "tag-single-select-group",
        title: { zh: "单选标签组与禁用选项", en: "Single-Select CheckableTagGroup" },
        description: {
          zh: "multiple={false} 时作为单选筛选器使用，并支持单独禁用某个选项。",
          en: "Use CheckableTagGroup in single-select mode with per-option disabled state.",
        },
        code: `<CheckableTagGroup
  value={val()}
  onChange={(v) => val.set(v as string | null)}
  options={[{ value: "all", label: "All" }, { value: "open", label: "Open" }, { value: "archived", label: "Archived", disabled: true }]}
/>`,
        render: () => {
          const { token } = useToken();
          const val = signal<string | number | null>("open");
          return (
            <View style={{ gap: 10 }}>
              <CheckableTagGroup
                value={val()}
                onChange={(v) => val.set(Array.isArray(v) ? (v[0] ?? null) : v)}
                options={[
                  { value: "all", label: t("全部", "All") },
                  { value: "open", label: t("进行中", "Open") },
                  { value: "closed", label: t("已关闭", "Closed") },
                  { value: "archived", label: t("已归档", "Archived"), disabled: true },
                ]}
              />
              <Text style={{ fontSize: 12, color: token().colorTextDescription }}>
                {`${t("当前筛选：", "Active filter: ")}${val() ?? "none"}`}
              </Text>
            </View>
          );
        },
      },
    ],
    api: [
      { name: "color", description: { zh: "标签色（预设、状态色或自定义色值）", en: "Tag color (preset, status, or hex/rgb)" }, type: "TagColor" },
      { name: "variant", description: { zh: "标签风格变体", en: "Tag style variant" }, type: "'outlined' | 'filled' | 'solid'", defaultValue: "'outlined'" },
      { name: "closable", description: { zh: "是否可关闭", en: "Allow closing tag" }, type: "boolean | TagClosableConfig", defaultValue: "false" },
      { name: "icon", description: { zh: "图标节点", en: "Leading icon element" }, type: "JSX.Element" },
      { name: "onClose", description: { zh: "关闭回调", en: "Close event callback" }, type: "(ev: TagCloseEvent) => void" },
      { name: "multiple", description: { zh: "CheckableTagGroup 是否多选", en: "Enable multi-select on CheckableTagGroup" }, type: "boolean", defaultValue: "false" },
      { name: "options", description: { zh: "CheckableTagGroup 选项列表", en: "Options list for CheckableTagGroup" }, type: "Array<CheckableTagOption | string | number>" },
    ],
    semantic: [
      { name: "root", description: { zh: "标签根容器", en: "Tag root container" } },
      { name: "icon", description: { zh: "图标容器", en: "Icon slot wrapper" } },
      { name: "content", description: { zh: "文字内容容器", en: "Content wrapper" } },
      { name: "close", description: { zh: "关闭按钮容器", en: "Close button wrapper" } },
    ],
    tokens: [
      { name: "colorFillTertiary", description: { zh: "filled 默认标签背景", en: "Default filled tag background" }, type: "string", defaultValue: "rgba(0,0,0,0.04)" },
      { name: "borderRadiusSM", description: { zh: "标签圆角", en: "Tag border radius" }, type: "number", defaultValue: "4" },
      { name: "fontSizeSM", description: { zh: "标签字号", en: "Tag font size" }, type: "number", defaultValue: "12" },
    ],
  },

  // 9. Timeline
  {
    name: "timeline",
    title: "Timeline",
    subtitle: "时间轴",
    category: "data-display",
    description: {
      zh: "垂直或水平展示的时间流信息，支持交替排布、待处理幽灵节点、反转排序与自定义图标。",
      en: "Vertical or horizontal chronological event feed supporting alternate layout, pending nodes, reverse order, and custom icons.",
    },
    whenToUse: {
      zh: [
        "按时间先后展示日志、审批流、物流轨迹或版本里程碑。",
        "需要在尾部追加加载中的待处理节点。",
      ],
      en: [
        "Display chronological logs, audit trails, or product milestones.",
        "Show an ongoing activity at the end using the pending prop.",
      ],
    },
    badge: "Alternate / pending / reverse",
    demos: [
      {
        id: "timeline-controls",
        title: { zh: "交替、待处理与反转", en: "Alternate, Pending & Reverse" },
        description: {
          zh: "实时切换排列模式、filled/outlined 圆点风格、pending 状态与 reverse 反转。",
          en: "Toggle mode, dot variant, pending spinner, and reverse ordering live.",
        },
        code: `const mode = signal<"start" | "alternate" | "end">("alternate");
const reverse = signal(false);
const pending = signal(true);

<Timeline mode={mode()} reverse={reverse()} pending={pending() ? "Deploying..." : false} items={items} />`,
        render: () => {
          const mode = signal<"start" | "alternate" | "end">("alternate");
          const variant = signal<"outlined" | "filled">("outlined");
          const reverse = signal(false);
          const pending = signal(true);

          const items: TimelineItemType[] = [
            { key: "1", color: "green", title: "2026-10-01", content: t("立项并完成架构评审", "Project kickoff & architecture review") },
            { key: "2", color: "blue", title: "2026-11-12", content: t("完成 71 个核心组件编码", "Implemented 71 core components") },
            {
              key: "3",
              color: "orange",
              icon: <Icon name="clock-circle" size={14} color="#faad14" />,
              title: "2026-12-08",
              content: t("全量文档站与交互演示验收", "Docs site & interactive demo QA"),
            },
            { key: "4", color: "red", title: "2026-12-20", content: t("修复暗黑模式对比度问题", "Fixed dark-mode contrast issues") },
          ];

          return (
            <View style={{ gap: 16 }}>
              <Space wrap size={12} align="center">
                <Segmented
                  options={[
                    { label: "start", value: "start" },
                    { label: "alternate", value: "alternate" },
                    { label: "end", value: "end" },
                  ]}
                  value={mode()}
                  onChange={(v) => mode.set(v as "start" | "alternate" | "end")}
                />
                <Segmented
                  options={[
                    { label: "outlined", value: "outlined" },
                    { label: "filled", value: "filled" },
                  ]}
                  value={variant()}
                  onChange={(v) => variant.set(v as "outlined" | "filled")}
                />
                <Space size={6} align="center">
                  <Switch size="small" checked={pending()} onChange={(v) => pending.set(Boolean(v))} />
                  <Text style={{ fontSize: 13 }}>Pending</Text>
                </Space>
                <Space size={6} align="center">
                  <Switch size="small" checked={reverse()} onChange={(v) => reverse.set(Boolean(v))} />
                  <Text style={{ fontSize: 13 }}>Reverse</Text>
                </Space>
              </Space>
              <Timeline
                mode={mode()}
                variant={variant()}
                reverse={reverse()}
                pending={pending() ? t("正在发布生产环境...", "Deploying to production...") : false}
                items={items}
              />
            </View>
          );
        },
      },
      {
        id: "timeline-horizontal",
        title: { zh: "水平时间轴", en: "Horizontal Timeline" },
        description: {
          zh: "设置 orientation='horizontal' 用于展示阶段进度里程碑。",
          en: "Set orientation='horizontal' to display project milestones in a row.",
        },
        code: `<Timeline orientation="horizontal" items={milestones} />`,
        render: () => {
          const items: TimelineItemType[] = [
            { key: "h1", color: "green", title: "Q1", content: t("设计系统", "Tokens") },
            { key: "h2", color: "blue", title: "Q2", content: t("基础组件", "Core UI") },
            { key: "h3", color: "blue", title: "Q3", content: t("数据组件", "Data Grid") },
            { key: "h4", color: "gray", title: "Q4", content: t("文档发布", "Docs v1") },
          ];
          return <Timeline orientation="horizontal" variant="filled" items={items} />;
        },
      },
      {
        id: "timeline-custom-renderers",
        title: { zh: "自定义节点与标签列宽", en: "Custom Renderers & titleSpan" },
        description: {
          zh: "使用 labelRender / contentRender / dotRender 统一装饰时间轴节点，并通过 titleSpan 调整标签列宽。",
          en: "Customize every row using labelRender, contentRender, dotRender, and titleSpan.",
        },
        code: `<Timeline
  titleSpan={88}
  labelRender={({ item }) => <Tag color="blue">{item.title}</Tag>}
  contentRender={({ item }) => <Card size="small">{item.content}</Card>}
  items={items}
/>`,
        render: () => {
          const items: TimelineItemType[] = [
            { key: "r1", color: "green", title: "10:00", content: t("拉取最新代码并安装依赖", "Pulled latest code and dependencies") },
            { key: "r2", color: "blue", title: "10:15", content: t("执行全量单元测试（65/65 通过）", "Ran test suite (65/65 passed)") },
            { key: "r3", color: "purple", title: "10:22", content: t("完成站点构建并发布预览环境", "Built docs bundle and deployed preview") },
          ];
          return (
            <Timeline
              titleSpan={76}
              labelRender={({ item }) => <Tag color="blue">{item.title}</Tag>}
              contentRender={({ item }) => (
                <Text style={{ fontWeight: "500" }}>{item.content}</Text>
              )}
              items={items}
            />
          );
        },
      },
      {
        id: "timeline-pending-dot",
        title: { zh: "自定义待处理图标与加载节点", en: "Custom pendingDot & Loading" },
        description: {
          zh: "通过 pendingDot 替换默认虚线等待图标，也支持给单项设置 loading: true。",
          en: "Replace the pending icon via pendingDot or mark an active item with loading.",
        },
        code: `<Timeline
  pending="Awaiting review..."
  pendingDot={<Icon name="sync" size={14} spin />}
  items={items}
/>`,
        render: () => {
          const { token } = useToken();
          const items: TimelineItemType[] = [
            { key: "p1", color: "green", content: t("创建分支 feature/docs", "Created branch feature/docs") },
            { key: "p2", color: "blue", content: t("提交 26 个组件示例补齐", "Committed 26 expanded doc demos") },
            { key: "p3", loading: true, content: t("正在运行 CI 校验...", "Running CI checks...") },
          ];
          return (
            <Timeline
              pending={t("等待合并至主分支", "Awaiting merge to main")}
              pendingDot={<Icon name="sync" size={14} color={token().colorPrimary} spin />}
              items={items}
            />
          );
        },
      },
    ],
    api: [
      { name: "items", description: { zh: "时间轴节点配置列表", en: "Array of timeline item objects" }, type: "TimelineItemType[]" },
      { name: "mode", description: { zh: "节点与内容排布模式", en: "Layout mode" }, type: "'start' | 'alternate' | 'end'", defaultValue: "'start'" },
      { name: "orientation", description: { zh: "时间轴方向", en: "Timeline axis direction" }, type: "'vertical' | 'horizontal'", defaultValue: "'vertical'" },
      { name: "variant", description: { zh: "圆点风格", en: "Dot visual variant" }, type: "'outlined' | 'filled'", defaultValue: "'outlined'" },
      { name: "pending", description: { zh: "尾部幽灵节点内容", en: "Trailing pending/loading item" }, type: "JSX.Element" },
      { name: "reverse", description: { zh: "节点倒序排列", en: "Reverse item order" }, type: "boolean", defaultValue: "false" },
      { name: "titleSpan", description: { zh: "标签列宽比例", en: "Flex ratio for title column" }, type: "number | string" },
    ],
    semantic: [
      { name: "root", description: { zh: "时间轴根容器", en: "Timeline root wrapper" } },
      { name: "item", description: { zh: "单个节点行", en: "Timeline item row" } },
      { name: "itemIcon", description: { zh: "节点圆点/图标", en: "Dot/icon node" } },
      { name: "itemRail", description: { zh: "连接轴线", en: "Connecting rail line" } },
      { name: "itemTitle", description: { zh: "时间标签区域", en: "Title/label wrapper" } },
      { name: "itemContent", description: { zh: "事件正文区域", en: "Content wrapper" } },
    ],
    tokens: [
      { name: "colorPrimary", description: { zh: "默认节点圆点色", en: "Default dot color" }, type: "string", defaultValue: "#1677ff" },
      { name: "colorSplit", description: { zh: "轴线颜色", en: "Rail divider color" }, type: "string", defaultValue: "rgba(5,5,5,0.06)" },
    ],
  },

  // 10. Tour
  {
    name: "tour",
    title: "Tour",
    subtitle: "漫游式引导",
    category: "data-display",
    description: {
      zh: "用于分步引导用户了解产品功能的聚光灯组件，直接通过 NSH ViewRef 测量真实坐标。",
      en: "Step-by-step spotlight onboarding guide measuring real NSH ViewRef coordinates.",
    },
    whenToUse: {
      zh: [
        "新用户首次进入产品时的核心功能分步讲解。",
        "版本更新后高亮展示新增按钮或导航入口。",
      ],
      en: [
        "Walk new users through primary actions with spotlight highlights.",
        "Call out newly shipped controls after a feature release.",
      ],
    },
    badge: "Real ViewRef spotlight",
    demos: [
      {
        id: "tour-spotlight",
        title: { zh: "真实目标聚光灯引导", en: "Real Target Ref Spotlight" },
        description: {
          zh: "点击「开始引导」依次高亮下方三个真实按钮，可切换 default 与 primary 主题卡片。",
          en: "Click Start Tour to spotlight three real target buttons below; toggle default/primary card style.",
        },
        code: `const ref1 = signal<ViewRef | null>(null);
const ref2 = signal<ViewRef | null>(null);
const open = signal(false);

<View ref={(el) => ref1.set(el)}><Button>Upload</Button></View>
<Tour
  open={open()}
  onClose={() => open.set(false)}
  steps={[
    { title: "Step 1", description: "Upload files here", target: () => ref1() },
    { title: "Step 2", description: "Save changes", target: () => ref2() },
  ]}
/>`,
        render: () => {
          const open = signal(false);
          const tourType = signal<"default" | "primary">("default");
          const current = signal(0);
          const ref1 = signal<ViewRef | null>(null);
          const ref2 = signal<ViewRef | null>(null);
          const ref3 = signal<ViewRef | null>(null);

          return (
            <View style={{ gap: 14 }}>
              <Space wrap size={12} align="center">
                <Button
                  type="primary"
                  icon={<Icon name="compass" size={14} />}
                  onPress={() => {
                    current.set(0);
                    open.set(true);
                  }}
                >
                  {t("开始引导", "Start Tour")}
                </Button>
                <Segmented
                  options={[
                    { label: "default", value: "default" },
                    { label: "primary", value: "primary" },
                  ]}
                  value={tourType()}
                  onChange={(v) => tourType.set(v as "default" | "primary")}
                />
              </Space>

              <Space wrap size={12}>
                <View ref={(el) => ref1.set(el)}>
                  <Button icon={<Icon name="upload" size={14} />}>{t("上传文件", "Upload")}</Button>
                </View>
                <View ref={(el) => ref2.set(el)}>
                  <Button type="primary" icon={<Icon name="check" size={14} />}>{t("保存配置", "Save")}</Button>
                </View>
                <View ref={(el) => ref3.set(el)}>
                  <Button icon={<Icon name="ellipsis" size={14} />}>{t("更多操作", "More")}</Button>
                </View>
              </Space>

              <Tour
                open={open()}
                type={tourType()}
                current={current()}
                onChange={(idx) => current.set(idx)}
                onClose={() => open.set(false)}
                onFinish={() => open.set(false)}
                steps={[
                  {
                    target: () => ref1(),
                    title: t("第一步：上传资源", "Step 1: Upload Files"),
                    description: t("点击这里选择本地文件或资源包。", "Click here to pick local files or assets."),
                    placement: "bottomLeft",
                  },
                  {
                    target: () => ref2(),
                    title: t("第二步：保存变更", "Step 2: Save Changes"),
                    description: t("确认参数后点击保存同步到云端。", "Review settings and save to sync."),
                    placement: "bottom",
                  },
                  {
                    target: () => ref3(),
                    title: t("第三步：更多操作", "Step 3: More Actions"),
                    description: t("导出报表、查看历史版本或分享链接。", "Export reports, view history, or share links."),
                    placement: "bottomRight",
                  },
                ]}
              />
            </View>
          );
        },
      },
      {
        id: "tour-centered-modal",
        title: { zh: "无目标居中引导卡", en: "Centered Step Without Target" },
        description: {
          zh: "不传入 target 时自动居中展示欢迎卡片，适合版本公告。",
          en: "Omitting target centers the step card for welcome or release announcements.",
        },
        code: `<Tour open={open()} steps={[{ title: "Welcome", description: "Explore NUI docs" }]} />`,
        render: () => {
          const open = signal(false);
          return (
            <View>
              <Button onPress={() => open.set(true)}>{t("打开居中欢迎引导", "Open Welcome Tour")}</Button>
              <Tour
                open={open()}
                onClose={() => open.set(false)}
                onFinish={() => open.set(false)}
                steps={[
                  {
                    title: t("欢迎体验 NUI 1.0", "Welcome to NUI 1.0"),
                    description: t(
                      "左侧导航可浏览全部 71 个组件，右上角支持亮暗色与主题色实时切换。",
                      "Browse all 71 components on the left and switch theme tokens live from the top bar.",
                    ),
                    type: "primary",
                  },
                ]}
              />
            </View>
          );
        },
      },
      {
        id: "tour-custom-indicators",
        title: { zh: "自定义指示器与无蒙层模式", en: "Custom Indicators & Non-modal" },
        description: {
          zh: "通过 indicatorsRender 定制步骤进度文案，支持 mask={false} 非模态引导与自定义 gap 边距。",
          en: "Render custom step progress via indicatorsRender, toggle mask={false}, and tune spotlight gap.",
        },
        code: `<Tour
  open={open()}
  mask={showMask()}
  gap={{ offset: 8, radius: 10 }}
  indicatorsRender={(current, total) => <Tag color="blue">{\`\${current + 1} / \${total}\`}</Tag>}
  steps={steps}
/>`,
        render: () => {
          const open = signal(false);
          const showMask = signal(false);
          const refA = signal<ViewRef | null>(null);
          const refB = signal<ViewRef | null>(null);
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size={12} align="center">
                <Button type="primary" size="small" onPress={() => open.set(true)}>
                  {t("开启无蒙层引导", "Launch Custom Tour")}
                </Button>
                <Switch size="small" checked={showMask()} onChange={(v) => showMask.set(Boolean(v))} />
                <Text style={{ fontSize: 12 }}>mask</Text>
              </Space>
              <Space wrap size={10}>
                <View ref={(el) => refA.set(el)}>
                  <Button size="small">{t("目标 A", "Target A")}</Button>
                </View>
                <View ref={(el) => refB.set(el)}>
                  <Button size="small">{t("目标 B", "Target B")}</Button>
                </View>
              </Space>
              <Tour
                open={open()}
                mask={showMask()}
                gap={{ offset: 8, radius: 10 }}
                indicatorsRender={(curr, total) => (
                  <Tag color="blue">{`${curr + 1} / ${total}`}</Tag>
                )}
                onClose={() => open.set(false)}
                onFinish={() => open.set(false)}
                steps={[
                  { target: () => refA(), title: t("非模态引导 A", "Non-modal A"), description: t("mask={false} 时页面其余区域仍可交互。", "Users can keep interacting with the page.") },
                  { target: () => refB(), title: t("非模态引导 B", "Non-modal B"), description: t("顶部已使用 indicatorsRender 渲染步骤计数。", "Step count is rendered with indicatorsRender.") },
                ]}
              />
            </View>
          );
        },
      },
      {
        id: "tour-cover-placement",
        title: { zh: "带封面图与箭头方向", en: "Cover Banner & Placement" },
        description: {
          zh: "为引导步骤添加 cover 装饰区域，并自由切换相对目标元素的 placement 与 arrow。",
          en: "Attach a cover banner to a step and choose placement and arrow visibility.",
        },
        code: `<Tour
  open={open()}
  placement={placement()}
  arrow={showArrow()}
  steps={[{ title: "Feature", cover: <View>...</View>, target: () => ref() }]}
/>`,
        render: () => {
          const { token } = useToken();
          const open = signal(false);
          const placement = signal<"top" | "bottom" | "left" | "right">("top");
          const showArrow = signal(true);
          const targetRef = signal<ViewRef | null>(null);
          return (
            <View style={{ gap: 12 }}>
              <Space wrap size={12} align="center">
                <Segmented
                  options={["top", "bottom", "left", "right"]}
                  value={placement()}
                  onChange={(v) => placement.set(v as "top" | "bottom" | "left" | "right")}
                />
                <Switch size="small" checked={showArrow()} onChange={(v) => showArrow.set(Boolean(v))} />
                <Text style={{ fontSize: 12 }}>arrow</Text>
              </Space>
              <View style={{ alignSelf: "flex-start" }} ref={(el) => targetRef.set(el)}>
                <Button onPress={() => open.set(true)}>{t("预览带封面引导", "Preview Cover Step")}</Button>
              </View>
              <Tour
                open={open()}
                placement={placement()}
                arrow={showArrow()}
                onClose={() => open.set(false)}
                onFinish={() => open.set(false)}
                steps={[
                  {
                    target: () => targetRef(),
                    title: t("全新主题引擎", "New Theme Engine"),
                    description: t("实时响应 Light / Dark / Compact 令牌变化。", "Reacts live to Light, Dark, and Compact tokens."),
                    cover: (
                      <View
                        style={{
                          height: 76,
                          borderRadius: token().borderRadius,
                          backgroundColor: token().colorPrimaryBg,
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 4,
                        }}
                      >
                        <Icon name="bulb" size={24} color={token().colorPrimary} />
                        <Text style={{ fontSize: 12, color: token().colorPrimary, fontWeight: "600" }}>
                          NUI Design Tokens
                        </Text>
                      </View>
                    ),
                  },
                ]}
              />
            </View>
          );
        },
      },
    ],
    api: [
      { name: "open", description: { zh: "打开引导", en: "Show tour overlay" }, type: "boolean", defaultValue: "false" },
      { name: "current", description: { zh: "当前处于哪一步（受控）", en: "Controlled active step index" }, type: "number" },
      { name: "steps", description: { zh: "引导步骤列表", en: "Array of tour step configurations" }, type: "TourStepItem[]" },
      { name: "type", description: { zh: "弹窗卡片样式类型", en: "Card visual theme" }, type: "'default' | 'primary'", defaultValue: "'default'" },
      { name: "placement", description: { zh: "相对目标元素的默认位置", en: "Default step placement" }, type: "AntdPlacement", defaultValue: "'bottom'" },
      { name: "mask", description: { zh: "是否启用蒙层遮罩", en: "Show spotlight mask overlay" }, type: "boolean | { color?: string }", defaultValue: "true" },
      { name: "gap", description: { zh: "聚光灯镂空区域边距与圆角", en: "Spotlight cutout offset and radius" }, type: "{ offset?: number | [number, number]; radius?: number }" },
      { name: "onChange", description: { zh: "步骤改变时的回调", en: "Callback when step index changes" }, type: "(current: number) => void" },
      { name: "onFinish", description: { zh: "完成最后一步时的回调", en: "Callback on finishing the tour" }, type: "() => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "引导根容器", en: "Tour card root" } },
      { name: "mask", description: { zh: "聚光灯遮罩", en: "Spotlight mask panels" } },
      { name: "section", description: { zh: "卡片主体", en: "Step card body" } },
      { name: "title", description: { zh: "步骤标题", en: "Step title wrapper" } },
      { name: "description", description: { zh: "步骤说明", en: "Step description wrapper" } },
      { name: "actions", description: { zh: "上一步/下一步按钮组", en: "Action button group" } },
    ],
    tokens: [
      { name: "closeBtnSize", description: { zh: "关闭按钮尺寸", en: "Close button size" }, type: "number", defaultValue: "22" },
      { name: "colorBgElevated", description: { zh: "default 类型卡片背景", en: "Default step card background" }, type: "string", defaultValue: "#ffffff" },
      { name: "colorPrimary", description: { zh: "primary 类型卡片背景与默认指示点激活色", en: "Primary card bg and active indicator" }, type: "string", defaultValue: "#1677ff" },
      { name: "colorFill", description: { zh: "default 指示点未激活色", en: "Default inactive indicator color" }, type: "string", defaultValue: "rgba(0,0,0,0.15)" },
      { name: "borderRadiusLG", description: { zh: "default 卡片圆角（primary 为 6）", en: "Default card radius (primary: 6)" }, type: "number", defaultValue: "8" },
    ],
  },

  // 11. Tree
  {
    name: "tree",
    title: "Tree",
    subtitle: "树形控件",
    category: "data-display",
    description: {
      zh: "多层次的结构列表，支持复选框级联勾选、半选态、连接线与 DirectoryTree 目录树。",
      en: "Hierarchical tree structure with cascading checkboxes, indeterminate states, guide lines, and DirectoryTree.",
    },
    whenToUse: {
      zh: [
        "展示文件夹、组织架构、权限树等多级层级数据。",
        "需要父子节点联动勾选或展开/收起目录。",
      ],
      en: [
        "Visualize nested folders, org charts, or RBAC permission trees.",
        "Support cascading parent/child check selection and expandable directories.",
      ],
    },
    badge: "Checkable cascade / DirectoryTree",
    demos: [
      {
        id: "tree-checkable",
        title: { zh: "级联勾选与连接线", en: "Checkable Cascade & Guide Lines" },
        description: {
          zh: "勾选任意节点自动联动父子状态，可切换 checkStrictly 与 showLine。",
          en: "Check nodes to cascade parent/child states; toggle checkStrictly and guide lines.",
        },
        code: `<Tree
  checkable
  showLine={showLine()}
  checkStrictly={strict()}
  defaultExpandAll
  checkedKeys={checked()}
  onCheck={(keys) => ...}
  treeData={treeData}
/>`,
        render: () => {
          const { token } = useToken();
          const showLine = signal(true);
          const strict = signal(false);
          const checked = signal<TreeKey[]>(["fe-nui", "be-api"]);

          const treeData: TreeDataNode[] = [
            {
              key: "root",
              title: t("研发平台", "Platform"),
              children: [
                {
                  key: "fe",
                  title: t("前端团队", "Frontend"),
                  children: [
                    { key: "fe-nui", title: "nui-components" },
                    { key: "fe-docs", title: "docs-site" },
                    { key: "fe-cli", title: "nsh-cli", disabled: true },
                  ],
                },
                {
                  key: "be",
                  title: t("后端团队", "Backend"),
                  children: [
                    { key: "be-api", title: "gateway-api" },
                    { key: "be-auth", title: "auth-service" },
                  ],
                },
              ],
            },
          ];

          return (
            <View style={{ gap: 12 }}>
              <Space wrap size={12} align="center">
                <Space size={6} align="center">
                  <Switch size="small" checked={showLine()} onChange={(v) => showLine.set(Boolean(v))} />
                  <Text style={{ fontSize: 13 }}>showLine</Text>
                </Space>
                <Space size={6} align="center">
                  <Switch size="small" checked={strict()} onChange={(v) => strict.set(Boolean(v))} />
                  <Text style={{ fontSize: 13 }}>checkStrictly</Text>
                </Space>
              </Space>
              <Tree
                checkable
                showLine={showLine()}
                checkStrictly={strict()}
                defaultExpandAll
                treeData={treeData}
                checkedKeys={checked()}
                onCheck={(next) => {
                  checked.set(Array.isArray(next) ? next : next.checked);
                }}
              />
              <Text style={{ fontSize: 12, color: token().colorTextDescription }}>
                {`${t("已勾选节点：", "Checked keys: ")}${checked().join(", ") || "-"}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "tree-directory",
        title: { zh: "目录树 (DirectoryTree)", en: "DirectoryTree" },
        description: {
          zh: "自带文件夹/文件图标与整行高亮选中，点击目录自动展开或收起。",
          en: "Built-in folder/file icons with block selection; click directories to expand or collapse.",
        },
        code: `<DirectoryTree defaultExpandAll treeData={files} onSelect={(keys) => selected.set(keys)} />`,
        render: () => {
          const { token } = useToken();
          const selected = signal<TreeKey[]>(["App.tsx"]);
          const files: TreeDataNode[] = [
            {
              key: "src",
              title: "src",
              children: [
                {
                  key: "components",
                  title: "components",
                  children: [
                    { key: "avatar.tsx", title: "avatar/index.tsx", isLeaf: true },
                    { key: "table.tsx", title: "table/index.tsx", isLeaf: true },
                  ],
                },
                { key: "index.ts", title: "index.ts", isLeaf: true },
              ],
            },
            {
              key: "site",
              title: "site",
              children: [
                { key: "App.tsx", title: "App.tsx", isLeaf: true },
                { key: "state.ts", title: "state.ts", isLeaf: true },
              ],
            },
          ];

          return (
            <View style={{ gap: 10 }}>
              <DirectoryTree
                defaultExpandAll
                treeData={files}
                selectedKeys={selected()}
                onSelect={(keys) => selected.set(keys)}
              />
              <Text style={{ fontSize: 12, color: token().colorTextDescription }}>
                {`${t("当前文件：", "Selected file: ")}${selected().join(", ") || "-"}`}
              </Text>
            </View>
          );
        },
      },
      {
        id: "tree-block-custom-title",
        title: { zh: "整行节点与自定义图标/标题", en: "Block Node, Custom Icon & Title" },
        description: {
          zh: "开启 blockNode 与 showIcon，并通过 titleRender 为每个节点追加状态标签。",
          en: "Enable blockNode and showIcon, and enrich node labels with titleRender.",
        },
        code: `<Tree
  blockNode
  showIcon
  defaultExpandAll
  icon={({ isLeaf }) => <Icon name={isLeaf ? "file" : "folder"} size={14} />}
  titleRender={(node) => <Space>{node.title}<Tag>new</Tag></Space>}
  treeData={data}
/>`,
        render: () => {
          const { token } = useToken();
          const data: TreeDataNode[] = [
            {
              key: "g1",
              title: t("组件库", "Components"),
              children: [
                { key: "g1-1", title: "Button", isLeaf: true },
                { key: "g1-2", title: "Input", isLeaf: true },
                { key: "g1-3", title: "Table", isLeaf: true },
              ],
            },
            {
              key: "g2",
              title: t("文档站", "Site"),
              children: [
                { key: "g2-1", title: "Overview", isLeaf: true },
                { key: "g2-2", title: "Tokens", isLeaf: true },
              ],
            },
          ];
          return (
            <Tree
              blockNode
              showIcon
              defaultExpandAll
              treeData={data}
              icon={({ isLeaf, expanded }) => (
                <Icon
                  name={isLeaf ? "file-text" : expanded ? "folder-open" : "folder"}
                  size={14}
                  color={isLeaf ? token().colorTextSecondary : token().colorPrimary}
                />
              )}
              titleRender={(node) => (
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", flex: 1 }}>
                  <Text style={{ color: token().colorText }}>{String(node.title)}</Text>
                  <If when={node.key === "g1-3"}>
                    <Tag color="green">PRO</Tag>
                  </If>
                </View>
              )}
            />
          );
        },
      },
      {
        id: "tree-async-expand",
        title: { zh: "受控展开与异步懒加载", en: "Controlled Expand & Async loadData" },
        description: {
          zh: "展开节点时通过 loadData 动态追加子节点，并提供一键全部展开/收起按钮。",
          en: "Load child nodes lazily on expand with loadData and control expandedKeys externally.",
        },
        code: `<Tree
  expandedKeys={expanded()}
  onExpand={(keys) => expanded.set(keys)}
  loadData={onLoadData}
  treeData={treeData()}
/>`,
        render: () => {
          const initData: TreeDataNode[] = [
            { key: "async-1", title: t("远程目录 A", "Remote Folder A") },
            { key: "async-2", title: t("远程目录 B", "Remote Folder B") },
            { key: "async-3", title: t("静态叶子节点", "Static Leaf"), isLeaf: true },
          ];
          const treeData = signal<TreeDataNode[]>(initData);
          const expanded = signal<TreeKey[]>([]);
          const loaded = signal<TreeKey[]>([]);

          const updateNode = (list: TreeDataNode[], key: TreeKey, children: TreeDataNode[]): TreeDataNode[] =>
            list.map((node) =>
              node.key === key
                ? { ...node, children }
                : node.children
                  ? { ...node, children: updateNode(node.children, key, children) }
                  : node,
            );

          const onLoadData = (node: TreeDataNode & { key: TreeKey }) =>
            new Promise<void>((resolve) => {
              if (node.children) {
                resolve();
                return;
              }
              setTimeout(() => {
                treeData.update((prev) =>
                  updateNode(prev, node.key, [
                    { key: `${String(node.key)}-0`, title: `${String(node.title)} / child-1`, isLeaf: true },
                    { key: `${String(node.key)}-1`, title: `${String(node.title)} / child-2`, isLeaf: true },
                  ]),
                );
                loaded.update((keys) => [...keys, node.key]);
                resolve();
              }, 450);
            });

          return (
            <View style={{ gap: 10 }}>
              <Space wrap size={8}>
                <Button size="small" onPress={() => expanded.set(["async-1", "async-2"])}>
                  {t("展开全部目录", "Expand All")}
                </Button>
                <Button size="small" onPress={() => expanded.set([])}>
                  {t("全部收起", "Collapse All")}
                </Button>
              </Space>
              <Tree
                treeData={treeData()}
                expandedKeys={expanded()}
                loadedKeys={loaded()}
                onExpand={(keys) => expanded.set(keys)}
                loadData={onLoadData}
              />
            </View>
          );
        },
      },
    ],
    api: [
      { name: "treeData", description: { zh: "树节点数据源", en: "Tree data nodes array" }, type: "TreeDataNode[]" },
      { name: "checkable", description: { zh: "节点前添加复选框", en: "Show checkboxes for nodes" }, type: "boolean", defaultValue: "false" },
      { name: "checkStrictly", description: { zh: "父子节点勾选不再关联", en: "Decouple parent and child check state" }, type: "boolean", defaultValue: "false" },
      { name: "checkedKeys", description: { zh: "选中复选框的节点（受控）", en: "Controlled checked node keys" }, type: "TreeKey[] | { checked; halfChecked }" },
      { name: "selectedKeys", description: { zh: "选中的节点（受控）", en: "Controlled selected node keys" }, type: "TreeKey[]" },
      { name: "defaultExpandAll", description: { zh: "默认展开所有树节点", en: "Expand all nodes initially" }, type: "boolean", defaultValue: "false" },
      { name: "showLine", description: { zh: "是否展示连接线", en: "Show tree indent guide lines" }, type: "boolean | { showLeafIcon?: boolean }", defaultValue: "false" },
      { name: "blockNode", description: { zh: "节点是否占据一行", en: "Expand node hit target to full width" }, type: "boolean", defaultValue: "false" },
      { name: "onCheck", description: { zh: "点击复选框回调", en: "Callback when checkbox toggled" }, type: "(checked, info) => void" },
    ],
    semantic: [
      { name: "root", description: { zh: "树根容器", en: "Tree root container" } },
      { name: "item", description: { zh: "单个节点行", en: "Tree node row" } },
      { name: "itemSwitcher", description: { zh: "展开/收起切换图标", en: "Expand/collapse switcher" } },
      { name: "itemIcon", description: { zh: "节点前置图标", en: "Leading node icon" } },
      { name: "itemTitle", description: { zh: "节点文本标题", en: "Node title wrapper" } },
    ],
    tokens: [
      { name: "titleHeight / switcherSize / indentSize", description: { zh: "行高、展开器与缩进尺寸", en: "Title, switcher, and indent size" }, type: "number", defaultValue: "24" },
      { name: "controlItemBgActive", description: { zh: "选中节点背景色", en: "Selected node background" }, type: "string", defaultValue: "#e6f4ff" },
      { name: "controlItemBgHover", description: { zh: "悬停节点背景色", en: "Hovered node background" }, type: "string", defaultValue: "rgba(0,0,0,0.04)" },
      { name: "colorPrimary", description: { zh: "DirectoryTree 选中底色", en: "DirectoryTree active row background" }, type: "string", defaultValue: "#1677ff" },
    ],
  },
];
