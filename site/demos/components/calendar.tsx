import { computed, signal, Text, View } from "nsh";
import type { JSX } from "nsh";
import {
  Alert,
  Badge,
  Calendar,
  Col,
  Flex,
  formatDate,
  RadioButton,
  RadioGroup,
  Row,
  Select,
  TypographyTitle,
  useToken,
  type BadgeProps,
  type CalendarMode,
  type CalendarProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

/* ── Self-contained 1970–2050 ICU-verified Chinese lunar helper ── */
const LUNAR_BASE_YEAR = 1970;
const CNY_OFFSETS: readonly number[] = [
  36, 391, 775, 1129, 1483, 1867, 2221, 2605, 2959, 3314,
  3698, 4053, 4407, 4791, 5145, 5529, 5883, 6237, 6621, 6976,
  7331, 7715, 8069, 8423, 8806, 9161, 9545, 9899, 10254, 10638,
  10992, 11346, 11730, 12084, 12439, 12823, 13177, 13562, 13916, 14270,
  14654, 15008, 15362, 15746, 16101, 16485, 16839, 17194, 17578, 17932,
  18286, 18670, 19024, 19379, 19763, 20117, 20501, 20856, 21209, 21593,
  21947, 22302, 22686, 23041, 23425, 23779, 24133, 24517, 24871, 25225,
  25609, 25964, 26319, 26703, 27057, 27441, 27795, 28149, 28533, 28887,
  29242,
];
const LUNAR_INFO: readonly number[] = [
  0xb69, 0x2b752, 0xb52, 0xb25, 0x2964b, 0xa4b, 0x314ab, 0x2ad, 0x56d, 0x2cb69,
  0xda9, 0xd92, 0x29d25, 0xd25, 0x35a4d, 0xa56, 0x2b6, 0x2e5b5, 0x6d5, 0xea9,
  0x2be92, 0xe92, 0xd26, 0x26a56, 0xa57, 0x314d6, 0x35a, 0x6d5, 0x2aec9, 0x749,
  0x693, 0x2952b, 0x52b, 0xa5b, 0x2555a, 0x56a, 0x2fb55, 0xba4, 0xb49, 0x2ba93,
  0xa95, 0x52d, 0x28a6d, 0xab5, 0x335aa, 0x5d2, 0xda5, 0x2dd4a, 0xe4a, 0xc95,
  0x2952e, 0x556, 0xab5, 0x255b2, 0x6d2, 0x2cea5, 0xf25, 0x64a, 0x2ac97, 0x4ab,
  0x55b, 0x26ad6, 0xb69, 0x37752, 0xb52, 0xb25, 0x2da4b, 0xa4b, 0x4ab, 0x2a55b,
  0x5ad, 0xb6a, 0x25b52, 0xd92, 0x2fd25, 0xd25, 0xa55, 0x2b4ad, 0x4b6, 0x5b5,
  0x26daa,
];

const CN_DIGIT = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
const GAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const ZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const ZODIAC = ["鼠", "牛", "虎", "兔", "龙", "蛇", "马", "羊", "猴", "鸡", "狗", "猪"];
const LUNAR_MONTHS = ["正", "二", "三", "四", "五", "六", "七", "八", "九", "十", "冬", "腊"];
const LUNAR_DAYS = [
  "", "初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十",
  "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十",
  "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十",
];
const SOLAR_TERMS = [
  "小寒", "大寒", "立春", "雨水", "惊蛰", "春分", "清明", "谷雨",
  "立夏", "小满", "芒种", "夏至", "小暑", "大暑", "立秋", "处暑",
  "白露", "秋分", "寒露", "霜降", "立冬", "小雪", "大雪", "冬至",
];
const TERM_C_2000 = [
  5.4055, 20.12, 3.87, 18.73, 5.63, 20.646, 4.81, 20.1,
  5.52, 21.04, 5.678, 21.37, 7.108, 22.83, 7.5, 23.13,
  7.646, 23.042, 8.318, 23.438, 7.438, 22.36, 7.18, 21.94,
];
const TERM_C_1900 = [
  6.11, 20.84, 4.6295, 19.4599, 6.3826, 21.4155, 5.59, 20.888,
  6.318, 21.86, 6.5, 22.2, 7.928, 23.65, 8.35, 23.95,
  8.44, 23.822, 9.098, 24.218, 8.218, 23.08, 7.9, 22.6,
];
const SOLAR_HOLIDAYS: Record<string, string> = {
  "1-1": "元旦",
  "5-1": "劳动节",
  "10-1": "国庆节",
};
const LUNAR_HOLIDAYS: Record<string, string> = {
  "1-1": "春节",
  "1-15": "元宵",
  "5-5": "端午",
  "7-7": "七夕",
  "8-15": "中秋",
  "9-9": "重阳",
  "12-8": "腊八",
};

function utcDayNumber(year: number, month: number, day: number): number {
  return Math.floor(Date.UTC(year, month, day) / 86400000);
}

function getYearMonthLengths(yearIdx: number): { leap: number; days: number[] } {
  const info = LUNAR_INFO[yearIdx];
  const hasLeap = Boolean(info & (1 << 17));
  const leap = hasLeap ? (info >> 13) & 0xf : 0;
  const count = hasLeap ? 13 : 12;
  const days: number[] = [];
  for (let i = 0; i < count; i += 1) {
    days.push(info & (1 << i) ? 30 : 29);
  }
  return { leap, days };
}

function solarToLunar(date: Date): {
  year: number;
  month: number;
  day: number;
  isLeap: boolean;
  isNewYearEve: boolean;
} {
  const dayNum = utcDayNumber(date.getFullYear(), date.getMonth(), date.getDate());
  let yearIdx = date.getFullYear() - LUNAR_BASE_YEAR;
  if (yearIdx < 0) yearIdx = 0;
  if (yearIdx >= CNY_OFFSETS.length) yearIdx = CNY_OFFSETS.length - 1;
  while (yearIdx > 0 && dayNum < CNY_OFFSETS[yearIdx]) yearIdx -= 1;
  while (yearIdx < CNY_OFFSETS.length - 1 && dayNum >= CNY_OFFSETS[yearIdx + 1]) yearIdx += 1;

  let offset = dayNum - CNY_OFFSETS[yearIdx];
  const { leap, days } = getYearMonthLengths(yearIdx);
  let month = 1;
  let isLeap = false;
  for (let i = 0; i < days.length; i += 1) {
    const len = days[i];
    if (offset < len) {
      if (leap > 0 && i === leap) {
        isLeap = true;
        month = leap;
      } else {
        month = leap > 0 && i > leap ? i : i + 1;
      }
      const isNewYearEve = i === days.length - 1 && offset === len - 1;
      return { year: LUNAR_BASE_YEAR + yearIdx, month, day: offset + 1, isLeap, isNewYearEve };
    }
    offset -= len;
  }
  return { year: LUNAR_BASE_YEAR + yearIdx, month: 12, day: 29, isLeap: false, isNewYearEve: false };
}

function getSolarTerm(date: Date): string | undefined {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const y = year % 100;
  const table = year >= 2000 ? TERM_C_2000 : TERM_C_1900;
  for (let sub = 0; sub < 2; sub += 1) {
    const idx = month * 2 + sub;
    const leapAdj = y === 0 ? 0 : Math.floor((y - (idx < 2 ? 1 : 0)) / 4);
    const termDay = Math.floor(y * 0.2422 + table[idx]) - leapAdj;
    if (day === termDay) return SOLAR_TERMS[idx];
  }
  return undefined;
}

function getLunarYearLabel(year: number): string {
  const yearStr = String(year)
    .split("")
    .map((ch) => CN_DIGIT[Number(ch)] ?? ch)
    .join("");
  const ganZhi = `${GAN[(year - 4) % 10]}${ZHI[(year - 4) % 12]}`;
  const zodiac = ZODIAC[(year - 4) % 12];
  return `${yearStr}年（${ganZhi}${zodiac}年）`;
}

function getLunarMonthName(year: number, month: number): string {
  const l = solarToLunar(new Date(year, month, 15));
  return `${l.isLeap ? "闰" : ""}${LUNAR_MONTHS[(l.month - 1 + 12) % 12]}`;
}

function getNoticeListData(date: Date): Array<{ type: BadgeProps["status"]; content: string }> {
  switch (date.getDate()) {
    case 8:
      return [
        { type: "warning", content: "This is warning event." },
        { type: "success", content: "This is usual event." },
      ];
    case 10:
      return [
        { type: "warning", content: "This is warning event." },
        { type: "success", content: "This is usual event." },
        { type: "error", content: "This is error event." },
      ];
    case 15:
      return [
        { type: "warning", content: "This is warning event" },
        { type: "success", content: "This is very long usual event......" },
        { type: "error", content: "This is error event 1." },
        { type: "error", content: "This is error event 2." },
        { type: "error", content: "This is error event 3." },
        { type: "error", content: "This is error event 4." },
      ];
    default:
      return [];
  }
}

function getNoticeMonthData(date: Date): number | undefined {
  if (date.getMonth() === 8) return 1394;
  return undefined;
}

function withYear(date: Date, year: number): Date {
  const maxDay = new Date(year, date.getMonth() + 1, 0).getDate();
  return new Date(year, date.getMonth(), Math.min(date.getDate(), maxDay));
}

function withMonth(date: Date, month: number): Date {
  const maxDay = new Date(date.getFullYear(), month + 1, 0).getDate();
  return new Date(date.getFullYear(), month, Math.min(date.getDate(), maxDay));
}

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export const CALENDAR_DEMOS: DemoItemSpec[] = [
  {
    id: "calendar-demo-basic",
    title: { zh: "基本", en: "Basic" },
    description: { zh: "一个通用的日历面板，支持年/月切换。", en: "A basic calendar component with Year/Month switch." },
    span: 2,
    code: `import { signal } from "nsh";
import { Calendar } from "nui";

const value = signal<Date | undefined>(undefined);

<Calendar value={value()} onChange={(next) => value.set(next)} />`,
    render: () => {
      const value = signal<Date | undefined>(undefined);
      return <Calendar value={value()} onChange={(next) => value.set(next)} />;
    },
  },
  {
    id: "calendar-demo-notice-calendar",
    title: { zh: "通知事项日历", en: "Notice Calendar" },
    description: {
      zh: "一个复杂的应用示例，用 `dateCellRender` 和 `monthCellRender` 函数来自定义需要渲染的数据。",
      en: "This component can be rendered by using `dateCellRender` and `monthCellRender` with the data you need.",
    },
    span: 2,
    code: `import { Text, View } from "nsh";
import { Badge, Calendar, type BadgeProps } from "nui";

<Calendar
  cellRender={(date, info) => {
    if (info.type === "date") {
      const list = getListData(date);
      return (
        <View style={{ gap: 2 }}>
          <Each of={list} key={(item) => item.content}>
            {(item) => <Badge status={item().type} text={item().content} />}
          </Each>
        </View>
      );
    }
    if (info.type === "month") {
      const num = getMonthData(date);
      if (!num) return null;
      return (
        <View style={{ alignItems: "center" }}>
          <Text style={{ fontSize: 28 }}>{String(num)}</Text>
          <Text>Backlog number</Text>
        </View>
      );
    }
    return info.originNode;
  }}
/>`,
    render: () => {
      const { token } = useToken();
      return (
        <Calendar
          cellRender={(date, info) => {
            if (info.type === "date") {
              const list = getNoticeListData(date);
              return (
                <View style={{ gap: 2 }}>
                  <View style={{ alignSelf: "flex-end", height: 24, justifyContent: "center" }}>
                    {info.originNode}
                  </View>
                  <Each of={list} key={(item) => item.content}>
                    {(item) => (
                      <View style={{ width: "100%", overflow: "hidden" }}>
                        <Badge status={item().type} text={item().content} />
                      </View>
                    )}
                  </Each>
                </View>
              );
            }
            if (info.type === "month") {
              const num = getNoticeMonthData(date);
              return (
                <View style={{ width: "100%" }}>
                  <View style={{ alignSelf: "flex-end", height: 24, justifyContent: "center" }}>
                    {info.originNode}
                  </View>
                  <If when={Boolean(num)}>
                    <View style={{ alignItems: "center", paddingTop: 4 }}>
                      <Text style={{ fontSize: 28, color: token().colorText, lineHeight: 34 }}>
                        {String(num)}
                      </Text>
                      <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextDescription }}>
                        Backlog number
                      </Text>
                    </View>
                  </If>
                </View>
              );
            }
            return info.originNode;
          }}
        />
      );
    },
  },
  {
    id: "calendar-demo-card",
    title: { zh: "卡片模式", en: "Card" },
    description: {
      zh: "用于嵌套在空间有限的容器中。",
      en: "Nested inside a container element for rendering in limited space.",
    },
    code: `import { View } from "nsh";
import { Calendar, useToken, type CalendarMode } from "nui";

const { token } = useToken();

<View
  style={{
    width: 300,
    borderWidth: 1,
    borderColor: token().colorBorder,
    borderRadius: 8,
    overflow: "hidden",
  }}
>
  <Calendar
    fullscreen={false}
    onPanelChange={(value: Date, mode: CalendarMode) => {
      console.log(value, mode);
    }}
  />
</View>`,
    render: () => {
      const { token } = useToken();
      return (
        <View
          style={{
            width: 300,
            maxWidth: "100%",
            borderWidth: 1,
            borderColor: token().colorBorder,
            borderRadius: 8,
            overflow: "hidden",
          }}
        >
          <Calendar
            fullscreen={false}
            onPanelChange={(value: Date, mode: CalendarMode) => {
              console.log(formatDate(value, "YYYY-MM-DD"), mode);
            }}
          />
        </View>
      );
    },
  },
  {
    id: "calendar-demo-select",
    title: { zh: "选择功能", en: "Selectable Calendar" },
    description: {
      zh: "一个通用的日历面板，支持年/月切换。",
      en: "A basic calendar component with Year/Month switch.",
    },
    span: 2,
    code: `import { signal, View } from "nsh";
import { Alert, Calendar, formatDate } from "nui";

const date = signal(new Date(2017, 0, 25));
const selectedValue = signal(new Date(2017, 0, 25));

<View style={{ gap: 12 }}>
  <Alert title={\`You selected date: \${formatDate(selectedValue(), "YYYY-MM-DD")}\`} />
  <Calendar
    value={date()}
    onChange={(next) => date.set(next)}
    onSelect={(next) => {
      date.set(next);
      selectedValue.set(next);
    }}
  />
</View>`,
    render: () => {
      const date = signal(new Date(2017, 0, 25));
      const selectedValue = signal(new Date(2017, 0, 25));
      return (
        <View style={{ gap: 12 }}>
          <Alert title={() => `You selected date: ${formatDate(selectedValue(), "YYYY-MM-DD")}`} />
          <Calendar
            value={date()}
            onChange={(next) => date.set(next)}
            onSelect={(next) => {
              date.set(next);
              selectedValue.set(next);
            }}
          />
        </View>
      );
    },
  },
  {
    id: "calendar-demo-lunar",
    title: { zh: "农历日历", en: "Lunar Calendar" },
    description: {
      zh: "展示农历、节气等信息。",
      en: "Display lunar calendar, solar terms and other information.",
    },
    span: 2,
    code: `import { signal, Text, View } from "nsh";
import { Calendar, Col, RadioButton, RadioGroup, Row, Select, useToken, type CalendarMode } from "nui";

// Self-contained Chinese lunar calendar helper powers day text, solar terms, and festivals.
<View style={{ width: 450, borderWidth: 1, borderColor: token().colorBorder, borderRadius: 4, padding: 5 }}>
  <Calendar
    fullscreen={false}
    value={panelDate()}
    onSelect={(d) => selectDate.set(d)}
    onPanelChange={(d) => panelDate.set(d)}
    fullCellRender={(date, info) => ...}
    headerRender={({ value, type, onChange, onTypeChange }) => (
      <Row justify="end" gutter={8} style={{ padding: 8 }}>
        <Col><Select size="small" ... /></Col>
        <Col><Select size="small" ... /></Col>
        <Col>
          <RadioGroup size="small" optionType="button" value={type} onChange={(v) => onTypeChange(v as CalendarMode)}>
            <RadioButton value="month">月</RadioButton>
            <RadioButton value="year">年</RadioButton>
          </RadioGroup>
        </Col>
      </Row>
    )}
  />
</View>`,
    render: () => {
      const { token } = useToken();
      const today = new Date();
      const selectDate = signal(today);
      const panelDate = signal(today);

      const getCellDate = (date: Date) => {
        const l = solarToLunar(date);
        const solarKey = `${date.getMonth() + 1}-${date.getDate()}`;
        const lunarKey = `${l.month}-${l.day}`;
        const displayHoliday =
          SOLAR_HOLIDAYS[solarKey] ??
          (l.isNewYearEve ? "除夕" : LUNAR_HOLIDAYS[lunarKey]);
        const solarTerm = getSolarTerm(date);
        const lunar = l.day === 1 ? `${l.isLeap ? "闰" : ""}${LUNAR_MONTHS[l.month - 1]}月` : LUNAR_DAYS[l.day];
        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
        return { label: displayHoliday ?? solarTerm ?? lunar, isWeekend };
      };

      return (
        <View
          style={{
            width: 450,
            maxWidth: "100%",
            borderWidth: 1,
            borderColor: token().colorBorder,
            borderRadius: 4,
            padding: 5,
            backgroundColor: token().colorBgContainer,
          }}
        >
          <Calendar
            fullscreen={false}
            value={panelDate()}
            onPanelChange={(value, mode) => {
              console.log(formatDate(value, "YYYY-MM-DD"), mode);
              panelDate.set(value);
            }}
            onSelect={(value) => {
              selectDate.set(value);
              if (!isSameMonth(value, panelDate())) {
                panelDate.set(value);
              }
            }}
            fullCellRender={(date, info) => {
              if (info.type === "date") {
                const cell = getCellDate(date);
                const isCurrent = computed(() => isSameDay(selectDate(), date));
                const isToday = isSameDay(date, today);
                const inMonth = computed(() => isSameMonth(panelDate(), date));
                return (
                  <View
                    hoverStyle={isCurrent() ? { opacity: 0.85 } : { backgroundColor: token().controlItemBgHover }}
                    style={{
                      width: 44,
                      height: 40,
                      borderRadius: 4,
                      borderWidth: 1,
                      borderColor: isToday ? token().colorPrimary : "transparent",
                      backgroundColor: isCurrent() ? token().colorPrimary : "transparent",
                      alignItems: "center",
                      justifyContent: "center",
                      transitionProperty: "background-color",
                      transitionDuration: 300,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        lineHeight: 16,
                        color: isCurrent()
                          ? token().colorTextLightSolid
                          : cell.isWeekend
                            ? token().colorError
                            : inMonth()
                              ? token().colorText
                              : token().colorTextDisabled,
                        opacity: !isCurrent() && !inMonth() && cell.isWeekend ? 0.4 : 1,
                      }}
                    >
                      {String(date.getDate())}
                    </Text>
                    <Text
                      style={{
                        fontSize: 10,
                        lineHeight: 13,
                        color: isCurrent() ? token().colorTextLightSolid : token().colorTextDescription,
                      }}
                    >
                      {cell.label}
                    </Text>
                  </View>
                );
              }
              const isCurrentMonth = computed(() => isSameMonth(selectDate(), date));
              return (
                <View
                  hoverStyle={isCurrentMonth() ? { opacity: 0.85 } : { backgroundColor: token().controlItemBgHover }}
                  style={{
                    width: 120,
                    borderRadius: 4,
                    paddingVertical: 5,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: isCurrentMonth() ? token().colorPrimary : "transparent",
                  }}
                >
                  <Text
                    style={{
                      fontSize: token().fontSizeSM,
                      color: isCurrentMonth() ? token().colorTextLightSolid : token().colorText,
                    }}
                  >
                    {`${date.getMonth() + 1}月（${getLunarMonthName(date.getFullYear(), date.getMonth())}月）`}
                  </Text>
                </View>
              );
            }}
            headerRender={({ value, type, onChange, onTypeChange }) => {
              const year = value.getFullYear();
              const yearOptions = Array.from({ length: 20 }, (_, i) => {
                const y = Math.min(2050, Math.max(1970, year - 10 + i));
                return { label: getLunarYearLabel(y), value: y };
              }).filter((opt, idx, arr) => arr.findIndex((x) => x.value === opt.value) === idx);
              const monthOptions = Array.from({ length: 12 }, (_, m) => ({
                label: `${m + 1}月（${getLunarMonthName(year, m)}月）`,
                value: m,
              }));
              return (
                <Row justify="end" gutter={8} style={{ padding: 8 }}>
                  <Col>
                    <Select
                      size="small"
                      popupMatchSelectWidth={false}
                      options={yearOptions}
                      value={year}
                      onChange={(newYear) => {
                        const next = withYear(value, Number(newYear));
                        panelDate.set(next);
                        onChange(next);
                      }}
                    />
                  </Col>
                  <Col>
                    <Select
                      size="small"
                      popupMatchSelectWidth={false}
                      options={monthOptions}
                      value={value.getMonth()}
                      onChange={(newMonth) => {
                        const next = withMonth(value, Number(newMonth));
                        panelDate.set(next);
                        onChange(next);
                      }}
                    />
                  </Col>
                  <Col>
                    <RadioGroup
                      size="small"
                      optionType="button"
                      value={type}
                      onChange={(val) => onTypeChange(val as CalendarMode)}
                    >
                      <RadioButton value="month">月</RadioButton>
                      <RadioButton value="year">年</RadioButton>
                    </RadioGroup>
                  </Col>
                </Row>
              );
            }}
          />
        </View>
      );
    },
  },
  {
    id: "calendar-demo-week",
    title: { zh: "周数", en: "Show Week" },
    description: {
      zh: "通过将 `showWeek` 属性设置为 `true`，在全屏日历中显示周数。",
      en: "Show week number in fullscreen calendar by setting `showWeek` prop to `true`.",
    },
    span: 2,
    code: `import { View } from "nsh";
import { Calendar } from "nui";

<View style={{ gap: 24 }}>
  <Calendar fullscreen showWeek />
  <Calendar fullscreen={false} showWeek />
</View>`,
    render: () => (
      <View style={{ gap: 24 }}>
        <Calendar fullscreen showWeek />
        <Calendar fullscreen={false} showWeek />
      </View>
    ),
  },
  {
    id: "calendar-demo-customize-header",
    title: { zh: "自定义头部", en: "Customize Header" },
    description: {
      zh: "自定义日历头部内容。",
      en: "Customize Calendar header content.",
    },
    code: `import { View } from "nsh";
import { Calendar, Flex, RadioButton, RadioGroup, Select, TypographyTitle, useToken, type CalendarMode } from "nui";

const { token } = useToken();

<View style={{ width: 300, borderWidth: 1, borderColor: token().colorBorder, borderRadius: 8, overflow: "hidden" }}>
  <Calendar
    fullscreen={false}
    headerRender={({ value, type, onChange, onTypeChange }) => (
      <View style={{ padding: 8, gap: 8 }}>
        <TypographyTitle level={4} style={{ margin: 0 }}>Custom header</TypographyTitle>
        <Flex gap={8} align="center" wrap>
          <RadioGroup size="small" optionType="button" value={type} onChange={(val) => onTypeChange(val as CalendarMode)}>
            <RadioButton value="month">Month</RadioButton>
            <RadioButton value="year">Year</RadioButton>
          </RadioGroup>
          <Select size="small" popupMatchSelectWidth={false} value={value.getFullYear()} options={yearOptions} onChange={(y) => onChange(withYear(value, Number(y)))} />
          <Select size="small" popupMatchSelectWidth={false} value={value.getMonth()} options={monthOptions} onChange={(m) => onChange(withMonth(value, Number(m)))} />
        </Flex>
      </View>
    )}
  />
</View>`,
    render: () => {
      const { token } = useToken();
      return (
        <View
          style={{
            width: 300,
            maxWidth: "100%",
            borderWidth: 1,
            borderColor: token().colorBorder,
            borderRadius: 8,
            overflow: "hidden",
          }}
        >
          <Calendar
            fullscreen={false}
            headerRender={({ value, type, onChange, onTypeChange }) => {
              const year = value.getFullYear();
              const yearOptions = Array.from({ length: 20 }, (_, i) => {
                const y = year - 10 + i;
                return { label: String(y), value: y };
              });
              const monthOptions = SHORT_MONTHS.map((label, index) => ({
                label,
                value: index,
              }));
              return (
                <View style={{ padding: 8, gap: 8 }}>
                  <TypographyTitle level={4}>Custom header</TypographyTitle>
                  <Flex gap={8} align="center" wrap>
                    <RadioGroup
                      size="small"
                      optionType="button"
                      value={type}
                      onChange={(val) => onTypeChange(val as CalendarMode)}
                    >
                      <RadioButton value="month">Month</RadioButton>
                      <RadioButton value="year">Year</RadioButton>
                    </RadioGroup>
                    <Select
                      size="small"
                      popupMatchSelectWidth={false}
                      value={year}
                      options={yearOptions}
                      onChange={(newYear) => onChange(withYear(value, Number(newYear)))}
                    />
                    <Select
                      size="small"
                      popupMatchSelectWidth={false}
                      value={value.getMonth()}
                      options={monthOptions}
                      onChange={(newMonth) => onChange(withMonth(value, Number(newMonth)))}
                    />
                  </Flex>
                </View>
              );
            }}
          />
        </View>
      );
    },
  },
  {
    id: "calendar-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Calendar 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Calendar by passing objects/functions through `classes` and `styles`.",
    },
    span: 2,
    code: `import { Calendar, Flex, type CalendarProps } from "nui";

const classes: CalendarProps["classes"] = {
  root: "custom-calendar-root",
};

const stylesObject: CalendarProps["styles"] = {
  root: {
    padding: 10,
    backgroundColor: "#e6f4ff",
    borderRadius: 8,
    width: 600,
    maxWidth: "100%",
  },
};

const stylesFunction: CalendarProps["styles"] = (info) => {
  if (info.props.fullscreen) {
    return {
      root: {
        padding: 10,
        borderWidth: 2,
        borderColor: "#BDE3C3",
        borderRadius: 10,
        backgroundColor: "rgba(189,227,195, 0.3)",
      },
    };
  }
  return {};
};

<Flex vertical gap={16}>
  <Calendar fullscreen={false} classes={classes} styles={stylesObject} />
  <Calendar classes={classes} styles={stylesFunction} />
</Flex>`,
    render: (): JSX.Element => {
      const classes: CalendarProps["classes"] = {
        root: "custom-calendar-root",
      };
      const stylesObject: CalendarProps["styles"] = {
        root: {
          padding: 10,
          backgroundColor: "#e6f4ff",
          borderRadius: 8,
          width: 600,
          maxWidth: "100%",
        },
      };
      const stylesFunction: CalendarProps["styles"] = (info) => {
        if (info.props.fullscreen) {
          return {
            root: {
              padding: 10,
              borderWidth: 2,
              borderColor: "#BDE3C3",
              borderRadius: 10,
              backgroundColor: "rgba(189,227,195, 0.3)",
            },
          };
        }
        return {};
      };
      return (
        <Flex vertical gap={16}>
          <Calendar fullscreen={false} classes={classes} styles={stylesObject} />
          <Calendar classes={classes} styles={stylesFunction} />
        </Flex>
      );
    },
  },
];
