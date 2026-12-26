import { cleanup, effect, signal, Text, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import { pad2 } from "../_utils/date";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";

export type StatisticValueType = number | string;
export type StatisticFormatter =
  | false
  | "number"
  | "countdown"
  | ((value: StatisticValueType, config?: FormatConfig) => JSX.Element);

export interface FormatConfig {
  formatter?: StatisticFormatter;
  decimalSeparator?: string;
  groupSeparator?: string;
  precision?: number;
}

export interface CountdownFormatConfig extends FormatConfig {
  format?: string;
}

export type TimerType = "countdown" | "countup";

export type StatisticSemanticName = "root" | "header" | "title" | "content" | "prefix" | "value" | "suffix";

export interface StatisticProps extends FormatConfig {
  value?: StatisticValueType;
  valueStyle?: StyleProp<TextStyle>;
  valueRender?: (node: JSX.Element) => JSX.Element;
  title?: JSX.Element;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  loading?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<StatisticProps, StatisticSemanticName>;
  styles?: SemanticStylesType<StatisticProps, StatisticSemanticName>;
}

export interface StatisticRef {
  nativeElement?: unknown;
}

export interface StatisticTimerProps extends Omit<StatisticProps, "value"> {
  type?: TimerType;
  value?: number | string | Date;
  format?: string;
  onFinish?: () => void;
  onChange?: (value: number) => void;
}

const TIME_UNITS: Array<[string, number]> = [
  ["Y", 1000 * 60 * 60 * 24 * 365],
  ["M", 1000 * 60 * 60 * 24 * 30],
  ["D", 1000 * 60 * 60 * 24],
  ["H", 1000 * 60 * 60],
  ["m", 1000 * 60],
  ["s", 1000],
  ["S", 1],
];

export function formatTimeStr(duration: number, format: string): string {
  let left = Math.max(0, duration);
  const escapeRegex = /\[[^\]]*]/g;
  const keepList: string[] = [];
  const templateText = format.replace(escapeRegex, (match) => {
    keepList.push(match.slice(1, -1));
    return "\u0001";
  });

  const replaced = TIME_UNITS.reduce((current, [name, unit]) => {
    if (current.includes(name)) {
      const val = Math.floor(left / unit);
      left -= val * unit;
      return current.replace(new RegExp(`${name}+`, "g"), (match) => {
        const len = match.length;
        if (name === "S") return String(val).padStart(len, "0").slice(0, len);
        return len >= 2 ? pad2(val) : String(val);
      });
    }
    return current;
  }, templateText);

  let idx = 0;
  return replaced.replace(/\u0001/g, () => keepList[idx++] ?? "");
}

function getTimestamp(val: number | string | Date | undefined): number {
  if (val === undefined) return Date.now();
  if (val instanceof Date) return val.getTime();
  if (typeof val === "number") return val;
  const parsed = Date.parse(val);
  return Number.isNaN(parsed) ? Date.now() : parsed;
}

export function formatCounter(
  value: number | string | Date,
  config: CountdownFormatConfig,
  down: boolean,
): string {
  const target = getTimestamp(value);
  const current = Date.now();
  const diff = down ? Math.max(target - current, 0) : Math.max(current - target, 0);
  return formatTimeStr(diff, config.format ?? "HH:mm:ss");
}

function formatNumericParts(
  value: StatisticValueType | undefined,
  precision?: number,
  groupSeparator = ",",
  decimalSeparator = ".",
): { intPart: string; decPart: string } | null {
  if (value === undefined || value === null || value === "") return null;
  const val = String(value);
  const match = val.match(/^(-?)(\d*)(\.(\d+))?$/);
  if (!match) return null;
  const neg = match[1];
  let intStr = match[2] || "0";
  let decStr = match[4] || "";

  if (groupSeparator) {
    intStr = intStr.replace(/\B(?=(\d{3})+(?!\d))/g, groupSeparator);
  }
  if (typeof precision === "number" && precision >= 0) {
    decStr = decStr.padEnd(precision, "0").slice(0, precision);
  }
  return {
    intPart: `${neg}${intStr}`,
    decPart: decStr ? `${decimalSeparator}${decStr}` : "",
  };
}

function StatisticComponent(props: StatisticProps): JSX.Element {
  const { token } = useToken();

  const semantic = () => resolveSemantic(props, props.classes, props.styles);

  const titleStyle = (): TextStyle => ({
    fontSize: token().fontSize,
    lineHeight: Math.round(token().fontSize * token().lineHeight),
    color: token().colorTextDescription,
  });

  const valueTextStyle = (): TextStyle => ({
    fontSize: token().fontSizeHeading3,
    lineHeight: Math.round(token().fontSizeHeading3 * token().lineHeightHeading3),
    color: token().colorTextHeading,
    fontVariant: ["tabular-nums"],
  });

  const renderValueContent = (): JSX.Element => {
    const val = props.value ?? 0;
    const fmt = props.formatter;
    if (typeof fmt === "function") {
      return renderNode(
        fmt(val, {
          decimalSeparator: props.decimalSeparator,
          groupSeparator: props.groupSeparator,
          precision: props.precision,
        }),
        mergeStyles(valueTextStyle(), props.valueStyle),
      );
    }
    if (fmt === false) {
      return (
        <Text
          class={semantic().classes.value}
          style={mergeStyles(valueTextStyle(), props.valueStyle)}
        >
          {String(val)}
        </Text>
      );
    }
    const parts = formatNumericParts(
      val,
      props.precision,
      props.groupSeparator ?? ",",
      props.decimalSeparator ?? ".",
    );
    if (!parts) {
      return (
        <Text
          class={semantic().classes.value}
          style={mergeStyles(valueTextStyle(), props.valueStyle)}
        >
          {String(val)}
        </Text>
      );
    }
    return (
      <Text
        class={semantic().classes.value}
        style={mergeStyles(valueTextStyle(), props.valueStyle)}
      >
        {parts.intPart}
        {parts.decPart ? (
          <Text
            style={mergeStyles(
              valueTextStyle(),
              { fontSize: Math.max(12, Math.round(token().fontSizeHeading3 * 0.72)) },
              props.valueStyle,
            )}
          >
            {parts.decPart}
          </Text>
        ) : null}
      </Text>
    );
  };

  return (
    <View
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      onMouseEnter={() => props.onMouseEnter?.()}
      onMouseLeave={() => props.onMouseLeave?.()}
      style={mergeStyles({ flexDirection: "column" }, semantic().styles.root, props.style)}
    >
      <If when={props.title !== undefined && props.title !== null && props.title !== false}>
        <View
          class={semantic().classes.header}
          style={mergeStyles({ marginBottom: 4 }, semantic().styles.header)}
        >
          <View class={semantic().classes.title} style={semantic().styles.title}>
            {renderNode(props.title, titleStyle())}
          </View>
        </View>
      </If>

      <If
        when={!props.loading}
        else={
          <View
            style={{
              height: 28,
              width: 100,
              borderRadius: token().borderRadiusSM,
              backgroundColor: token().colorFillTertiary,
              marginTop: 2,
            }}
          />
        }
      >
        <View
          class={semantic().classes.content}
          style={mergeStyles(
            {
              flexDirection: "row",
              alignItems: "baseline",
              gap: 4,
            },
            semantic().styles.content,
          )}
        >
          <If when={props.prefix !== undefined && props.prefix !== null && props.prefix !== false}>
            <View
              class={semantic().classes.prefix}
              style={mergeStyles({ flexDirection: "row", alignItems: "center" }, semantic().styles.prefix)}
            >
              {renderNode(props.prefix, mergeStyles(valueTextStyle(), props.valueStyle))}
            </View>
          </If>

          <View style={semantic().styles.value}>
            {props.valueRender ? renderNode(props.valueRender(renderValueContent())) : renderValueContent()}
          </View>

          <If when={props.suffix !== undefined && props.suffix !== null && props.suffix !== false}>
            <View
              class={semantic().classes.suffix}
              style={mergeStyles({ flexDirection: "row", alignItems: "center" }, semantic().styles.suffix)}
            >
              {renderNode(props.suffix, mergeStyles(valueTextStyle(), { fontSize: token().fontSizeLG }, props.valueStyle))}
            </View>
          </If>
        </View>
      </If>
    </View>
  );
}

export function StatisticTimer(props: StatisticTimerProps): JSX.Element {
  const nowTick = signal(Date.now());
  let finishedForTarget: number | null = null;

  const isDown = () => (props.type ?? "countdown") === "countdown";
  const fmtStr = () => props.format ?? "HH:mm:ss";
  const targetMs = () => getTimestamp(props.value);

  effect(() => {
    const down = isDown();
    const target = targetMs();
    const hasMs = fmtStr().includes("S");
    const intervalMs = hasMs ? 33 : 1000;

    const tick = () => {
      const cur = Date.now();
      nowTick.set(cur);
      const diff = down ? Math.max(target - cur, 0) : Math.max(cur - target, 0);
      props.onChange?.(diff);
      if (down && diff <= 0 && finishedForTarget !== target) {
        finishedForTarget = target;
        clearInterval(timer);
        props.onFinish?.();
      }
    };

    const timer = setInterval(tick, intervalMs);
    cleanup(() => clearInterval(timer));
  });

  const displayText = () => {
    const cur = nowTick();
    const target = targetMs();
    const diff = isDown() ? Math.max(target - cur, 0) : Math.max(cur - target, 0);
    return formatTimeStr(diff, fmtStr());
  };

  return (
    <StatisticComponent
      title={props.title}
      prefix={props.prefix}
      suffix={props.suffix}
      loading={props.loading}
      valueStyle={props.valueStyle}
      valueRender={props.valueRender}
      class={props.class}
      rootClass={props.rootClass}
      style={props.style}
      classes={props.classes}
      styles={props.styles}
      value={displayText()}
      formatter={false}
    />
  );
}

function StatisticCountdown(props: Omit<StatisticTimerProps, "type">): JSX.Element {
  return <StatisticTimer {...props} type="countdown" />;
}

export const Statistic = Object.assign(StatisticComponent, {
  Timer: StatisticTimer,
  Countdown: StatisticCountdown,
});

export default Statistic;
