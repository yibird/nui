import { computed, Image, Text, View } from "nsh";
import type { JSX, StyleProp, ViewRef, ViewStyle } from "nsh";
import { ANTD_PRESET_COLOR_HEX, type AntdPresetColorKey } from "../_utils/color";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles, toNumber } from "../_utils/style";
import { darkenHex, useToken } from "../../theme";

export type BadgeStatus = "success" | "processing" | "default" | "error" | "warning";

export type BadgeSemanticName = "root" | "indicator";

export interface BadgeProps {
  count?: JSX.Element;
  showZero?: boolean;
  overflowCount?: number;
  dot?: boolean;
  scrollNumberPrefixCls?: string;
  status?: BadgeStatus;
  color?: AntdPresetColorKey | (string & {});
  text?: JSX.Element;
  size?: "default" | "small" | "middle" | "medium";
  offset?: [number | string, number | string];
  title?: string | null | false;
  classes?: SemanticClassNamesType<BadgeProps, BadgeSemanticName>;
  styles?: SemanticStylesType<BadgeProps, BadgeSemanticName>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface BadgeRef {
  nativeElement?: ViewRef;
}

export type RibbonPlacement = "start" | "end";
export type RibbonSemanticName = "root" | "content" | "indicator";

export interface BadgeRibbonProps {
  text?: JSX.Element;
  color?: AntdPresetColorKey | (string & {});
  placement?: RibbonPlacement;
  classes?: SemanticClassNamesType<BadgeRibbonProps, RibbonSemanticName>;
  styles?: SemanticStylesType<BadgeRibbonProps, RibbonSemanticName>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export type RibbonProps = BadgeRibbonProps;

export interface BadgeRibbonRef {
  nativeElement?: ViewRef;
}

function resolveBadgeColor(
  color: string | undefined,
  status: BadgeStatus | undefined,
  t: ReturnType<ReturnType<typeof useToken>["token"]>,
): string {
  if (color) {
    if (color in ANTD_PRESET_COLOR_HEX) {
      const dynamicColor = t[`${color}6`];
      if (typeof dynamicColor === "string") return dynamicColor;
      return ANTD_PRESET_COLOR_HEX[color as AntdPresetColorKey];
    }
    return color;
  }
  switch (status) {
    case "success":
      return t.colorSuccess;
    case "processing":
      return t.colorInfo;
    case "error":
      return t.colorError;
    case "warning":
      return t.colorWarning;
    case "default":
      return t.colorTextPlaceholder;
    default:
      return t.colorError;
  }
}

function isCustomCountNode(count: JSX.Element): boolean {
  if (count === null || count === undefined || typeof count === "boolean") return false;
  if (typeof count === "number" || typeof count === "string") return false;
  return true;
}

function BadgeBase(props: BadgeProps): JSX.Element {
  const { token } = useToken();

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const hasChildren = computed(
    () => props.children !== undefined && props.children !== null && props.children !== false,
  );
  const hasStatusOrColor = computed(() => Boolean(props.status || props.color));
  const isSmall = () => props.size === "small";
  const overflowCount = () => props.overflowCount ?? 99;

  const isZero = computed(() => {
    const c = props.count;
    return c === 0 || c === "0";
  });

  const isHidden = computed(() => {
    if (props.dot) return false;
    if (isCustomCountNode(props.count)) return false;
    if (props.count === undefined || props.count === null || props.count === "" || props.count === false) {
      return !hasStatusOrColor();
    }
    if (isZero() && !props.showZero) return true;
    return false;
  });

  const displayCount = computed(() => {
    const c = props.count;
    if (typeof c === "number") {
      return c > overflowCount() ? `${overflowCount()}+` : String(c);
    }
    if (typeof c === "string") {
      const n = Number(c);
      if (c.trim() !== "" && Number.isFinite(n) && n > overflowCount()) {
        return `${overflowCount()}+`;
      }
      return c;
    }
    return "";
  });

  const dotColor = computed(() => resolveBadgeColor(props.color, props.status, token()));

  const tooltipTitle = computed(() => {
    if (props.title === null || props.title === false) return undefined;
    if (typeof props.title === "string") return props.title;
    if (typeof props.count === "string" || typeof props.count === "number") {
      return String(props.count);
    }
    return undefined;
  });

  const badgeHeight = () => (props.dot ? 6 : isSmall() ? 14 : 20);
  const offsetX = () => toNumber(props.offset?.[0], 0);
  const offsetY = () => toNumber(props.offset?.[1], 0);

  // Standalone status dot + text mode (matches Ant Design)
  const isStandaloneStatus = computed(
    () => !hasChildren() && hasStatusOrColor() && props.count === undefined && !props.dot,
  );

  const renderIndicator = (): JSX.Element => {
    if (isCustomCountNode(props.count)) {
      return (
        <View
          class={sem().classes.indicator}
          tooltip={tooltipTitle()}
          style={mergeStyles(
            hasChildren()
              ? {
                  position: "absolute",
                  top: offsetY() - 8,
                  right: -offsetX() - 8,
                  zIndex: 1,
                }
              : undefined,
            sem().styles.indicator,
          )}
        >
          {props.count}
        </View>
      );
    }

    if (props.dot) {
      const d = 6;
      return (
        <View
          class={sem().classes.indicator}
          tooltip={tooltipTitle()}
          style={mergeStyles(
            {
              width: d,
              height: d,
              borderRadius: d / 2,
              backgroundColor: dotColor(),
              borderWidth: hasChildren() ? 1 : 0,
              borderColor: token().colorBgContainer,
              position: hasChildren() ? "absolute" : "relative",
              top: hasChildren() ? offsetY() - d / 2 : undefined,
              right: hasChildren() ? -offsetX() - d / 2 : undefined,
              zIndex: hasChildren() ? 1 : undefined,
            },
            sem().styles.indicator,
          )}
        >
          <If when={props.status === "processing"}>
            <View
              style={{
                position: "absolute",
                top: -1,
                left: -1,
                right: -1,
                bottom: -1,
                borderRadius: d,
                borderWidth: 1,
                borderColor: dotColor(),
                animationName: "ping",
                animationDuration: 1200,
                animationTimingFunction: "ease-in-out",
                animationIterationCount: "infinite",
                pointerEvents: "none",
              }}
            />
          </If>
        </View>
      );
    }

    const h = badgeHeight();
    const text = displayCount();
    const isSingle = text.length <= 1;

    return (
      <View
        class={sem().classes.indicator}
        tooltip={tooltipTitle()}
        style={mergeStyles(
          {
            minWidth: h,
            height: h,
            borderRadius: h / 2,
            paddingHorizontal: isSingle ? 0 : isSmall() ? 4 : 6,
            backgroundColor: dotColor(),
            alignItems: "center",
            justifyContent: "center",
            borderWidth: hasChildren() ? 1 : 0,
            borderColor: token().colorBgContainer,
            position: hasChildren() ? "absolute" : "relative",
            top: hasChildren() ? offsetY() - h / 2 : undefined,
            right: hasChildren() ? -offsetX() - (isSingle ? h / 2 : h * 0.65) : undefined,
            zIndex: hasChildren() ? 1 : undefined,
          },
          sem().styles.indicator,
        )}
      >
        <Text
          style={{
            fontSize: isSmall() ? 10 : 12,
            lineHeight: h - 2,
            color: token().colorTextLightSolid,
            fontWeight: "500",
            fontVariant: ["tabular-nums"],
            textAlign: "center",
            numberOfLines: 1,
          }}
        >
          {text}
        </Text>
      </View>
    );
  };

  return (
    <View
      class={cx(props.rootClass, props.class, sem().classes.root)}
      style={mergeStyles(
        {
          position: "relative",
          flexDirection: isStandaloneStatus() ? "row" : "column",
          alignItems: isStandaloneStatus() ? "center" : "flex-start",
          width: "fit-content",
        },
        sem().styles.root,
        props.style,
      )}
    >
      <If when={isStandaloneStatus()}>
        <View
          class={sem().classes.indicator}
          style={mergeStyles(
            {
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: dotColor(),
              position: "relative",
              flexShrink: 0,
            },
            sem().styles.indicator,
          )}
        >
          <If when={props.status === "processing"}>
            <View
              style={{
                position: "absolute",
                top: -1,
                left: -1,
                right: -1,
                bottom: -1,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: dotColor(),
                animationName: "ping",
                animationDuration: 1200,
                animationTimingFunction: "ease-in-out",
                animationIterationCount: "infinite",
                pointerEvents: "none",
              }}
            />
          </If>
        </View>
        <If when={props.text !== undefined && props.text !== null && props.text !== false}>
          <View style={{ marginLeft: 8 }}>
            {() =>
              renderNode(props.text, {
                fontSize: token().fontSize,
                color: token().colorText,
              })
            }
          </View>
        </If>
      </If>

      <If when={!isStandaloneStatus()}>
        {props.children}
        <If when={!isHidden()}>{renderIndicator}</If>
      </If>
    </View>
  );
}

function buildCornerSvg(color: string, isStart: boolean): string {
  const pts = isStart ? "0,0 8,0 8,8" : "0,0 8,0 0,8";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><polygon points="${pts}" fill="${color}"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function BadgeRibbon(props: BadgeRibbonProps): JSX.Element {
  const { token } = useToken();
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const placement = (): RibbonPlacement => props.placement ?? "end";
  const isStart = () => placement() === "start";

  const bgColor = computed(() => {
    const c = props.color;
    if (!c) return token().colorPrimary;
    if (c in ANTD_PRESET_COLOR_HEX) {
      return ANTD_PRESET_COLOR_HEX[c as AntdPresetColorKey];
    }
    return c;
  });

  const cornerColor = computed(() => {
    const bg = bgColor();
    return bg.startsWith("#") ? darkenHex(bg, 30) : "rgba(0,0,0,0.28)";
  });

  return (
    <View
      class={cx(props.rootClass, props.class, sem().classes.root)}
      style={mergeStyles({ position: "relative" }, sem().styles.root, props.style)}
    >
      {props.children}
      <View
        class={sem().classes.indicator}
        style={mergeStyles(
          {
            position: "absolute",
            top: 8,
            left: isStart() ? -8 : undefined,
            right: isStart() ? undefined : -8,
            zIndex: 2,
            alignItems: isStart() ? "flex-start" : "flex-end",
          },
          sem().styles.indicator,
        )}
      >
        <View
          class={sem().classes.content}
          style={mergeStyles(
            {
              height: 22,
              paddingHorizontal: 8,
              backgroundColor: bgColor(),
              borderTopLeftRadius: 4,
              borderTopRightRadius: 4,
              borderBottomRightRadius: isStart() ? 4 : 0,
              borderBottomLeftRadius: isStart() ? 0 : 4,
              justifyContent: "center",
              alignItems: "center",
            },
            sem().styles.content,
          )}
        >
          {() =>
            renderNode(props.text, {
              fontSize: token().fontSizeSM,
              lineHeight: 20,
              color: token().colorTextLightSolid,
              fontWeight: "500",
            })
          }
        </View>
        <Image
          src={buildCornerSvg(cornerColor(), isStart())}
          style={{
            width: 8,
            height: 8,
            objectFit: "fill",
          }}
        />
      </View>
    </View>
  );
}

export const Badge = Object.assign(BadgeBase, {
  Ribbon: BadgeRibbon,
});

export default Badge;
