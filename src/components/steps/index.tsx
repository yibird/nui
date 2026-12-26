import { Canvas, signal, Text, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { Icon } from "../icon";

export type StepStatus = "wait" | "process" | "finish" | "error";
export type StepsType = "default" | "navigation" | "inline" | "panel" | "dot";
export type StepsDirection = "horizontal" | "vertical";
export type StepsVariant = "filled" | "outlined";

export interface StepsSemanticClassNames {
  root?: string;
  item?: string;
  itemWrapper?: string;
  itemIcon?: string;
  itemSection?: string;
  itemHeader?: string;
  itemTitle?: string;
  itemSubtitle?: string;
  itemContent?: string;
  itemRail?: string;
}

export interface StepsSemanticStyles {
  root?: StyleProp<ViewStyle>;
  item?: StyleProp<ViewStyle>;
  itemWrapper?: StyleProp<ViewStyle>;
  itemIcon?: StyleProp<ViewStyle>;
  itemSection?: StyleProp<ViewStyle>;
  itemHeader?: StyleProp<ViewStyle>;
  itemTitle?: StyleProp<ViewStyle>;
  itemSubtitle?: StyleProp<ViewStyle>;
  itemContent?: StyleProp<ViewStyle>;
  itemRail?: StyleProp<ViewStyle>;
}

export type StepsClassNamesType = SemanticClassNamesType<StepsProps, keyof StepsSemanticClassNames>;
export type StepsStylesType = SemanticStylesType<StepsProps, keyof StepsSemanticStyles>;

export interface StepItem {
  key?: string | number;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: Partial<StepsSemanticClassNames>;
  styles?: Partial<StepsSemanticStyles>;
  /** @deprecated Please use `content` instead */
  description?: JSX.Element;
  content?: JSX.Element;
  icon?: JSX.Element;
  onClick?: () => void;
  onPress?: () => void;
  status?: StepStatus;
  disabled?: boolean;
  title?: JSX.Element;
  subTitle?: JSX.Element;
}

export type ProgressDotRender = (params: {
  iconDot: JSX.Element;
  info: {
    index: number;
    status: StepStatus;
    title: JSX.Element;
    description: JSX.Element;
    content: JSX.Element;
  };
}) => JSX.Element;

export type IconRenderType = (params: {
  oriNode: JSX.Element;
  info: {
    index: number;
    active: boolean;
    item: StepItem;
    status: StepStatus;
  };
}) => JSX.Element;

export interface StepsEmits {
  change: (current: number) => void;
}

export interface StepsEmitsProps {
  onChange?: StepsEmits["change"];
}

export interface BaseStepsProps {
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: StepsClassNamesType;
  styles?: StepsStylesType;
  variant?: StepsVariant;
  size?: "small" | "medium" | "middle" | "default";
  type?: StepsType;
  /** @deprecated Please use `orientation` instead */
  direction?: StepsDirection;
  orientation?: StepsDirection;
  /** @deprecated Please use `titlePlacement` instead */
  labelPlacement?: StepsDirection;
  titlePlacement?: StepsDirection;
  /** @deprecated Please use `type="dot"` and `iconRender` instead */
  progressDot?: boolean | ProgressDotRender;
  /** Convenience alias for `progressDot` / `type="dot"` */
  dot?: boolean | ProgressDotRender;
  responsive?: boolean;
  ellipsis?: boolean;
  maxCount?: number;
  offset?: number;
  current?: number;
  initial?: number;
  items?: StepItem[];
  percent?: number;
  status?: StepStatus;
  iconRender?: IconRenderType;
}

export interface StepsProps extends BaseStepsProps, StepsEmitsProps {
  prefixCls?: string;
}

interface DisplayStep {
  item: StepItem;
  originalIndex: number;
  status: StepStatus;
  isEllipsis?: boolean;
}

function buildDisplaySteps(
  items: StepItem[],
  current: number,
  globalStatus: StepStatus,
  maxCount?: number,
  ellipsis?: boolean,
): DisplayStep[] {
  const mapped: DisplayStep[] = items.map((item, idx) => {
    let status: StepStatus;
    if (item.status) status = item.status;
    else if (idx < current) status = "finish";
    else if (idx === current) status = globalStatus;
    else status = "wait";
    return { item, originalIndex: idx, status };
  });

  if (!maxCount || maxCount < 3 || mapped.length <= maxCount || ellipsis === false) {
    return mapped;
  }

  const keepEnd = Math.max(1, Math.floor((maxCount - 2) / 2));
  const keepStart = maxCount - 1 - keepEnd;
  const start = mapped.slice(0, keepStart);
  const end = mapped.slice(mapped.length - keepEnd);
  return [
    ...start,
    {
      item: { title: "…", disabled: true },
      originalIndex: -1,
      status: current >= keepStart && current < mapped.length - keepEnd ? "process" : current >= mapped.length - keepEnd ? "finish" : "wait",
      isEllipsis: true,
    },
    ...end,
  ];
}

function ProgressRing(props: {
  size: number;
  percent: number;
  trackColor: string;
  strokeColor: string;
}) {
  return (
    <Canvas
      style={{
        position: "absolute",
        top: -3,
        left: -3,
        width: props.size + 6,
        height: props.size + 6,
        pointerEvents: "none",
      }}
      draw={(cx, size) => {
        const w = size.width;
        const h = size.height;
        if (w <= 0 || h <= 0) return;
        const r = Math.min(w, h) / 2 - 2;
        const centerX = w / 2;
        const centerY = h / 2;
        const pct = Math.max(0, Math.min(100, props.percent));

        cx.lineWidth = 2.5;
        cx.strokeStyle = props.trackColor;
        cx.beginPath();
        cx.arc(centerX, centerY, r, 0, Math.PI * 2);
        cx.stroke();

        if (pct > 0) {
          cx.strokeStyle = props.strokeColor;
          cx.lineCap = "round";
          cx.beginPath();
          cx.arc(centerX, centerY, r, -Math.PI / 2, -Math.PI / 2 + (pct / 100) * Math.PI * 2);
          cx.stroke();
        }
      }}
    />
  );
}

export function Steps(props: StepsProps): JSX.Element {
  const { token } = useToken();

  const semantic = () => resolveSemantic(props, props.classes, props.styles);
  const isSmall = () => props.size === "small";
  const direction = (): StepsDirection => props.orientation ?? props.direction ?? "horizontal";
  const isVertical = () => direction() === "vertical";
  const titlePlacement = (): StepsDirection =>
    props.titlePlacement ?? props.labelPlacement ?? (isDot() ? "vertical" : "horizontal");
  const isLabelVertical = () => !isVertical() && titlePlacement() === "vertical";
  const isDot = () => Boolean(props.type === "dot" || props.progressDot || props.dot);
  const isNav = () => props.type === "navigation";
  const isInline = () => props.type === "inline";
  const isPanel = () => props.type === "panel";
  const variant = (): StepsVariant => props.variant ?? "filled";
  const iconSize = () => (isSmall() ? 24 : 32);

  const current = () => props.current ?? 0;
  const initial = () => props.initial ?? 0;
  const globalStatus = (): StepStatus => props.status ?? "process";

  const displaySteps = () =>
    buildDisplaySteps(
      props.items ?? [],
      current(),
      globalStatus(),
      props.maxCount,
      props.ellipsis,
    );

  const dotRenderer = (): ProgressDotRender | undefined => {
    const pd = props.progressDot ?? props.dot;
    return typeof pd === "function" ? pd : undefined;
  };

  const renderStatusIcon = (getStep: () => DisplayStep) => {
    const t = () => token();
    const size = () => iconSize();
    const step = () => getStep();
    const status = () => step().status;
    const item = () => step().item;
    const originalIndex = () => step().originalIndex;

    if (isDot() || isInline()) {
      const dotSize = () => (isInline() ? 6 : status() === "process" ? 10 : 8);
      const dotColor = () =>
        status() === "error"
          ? t().colorError
          : status() === "finish" || status() === "process"
            ? t().colorPrimary
            : t().colorTextQuaternary;
      const dotEl = (
        <View
          style={{
            width: dotSize(),
            height: dotSize(),
            borderRadius: dotSize() / 2,
            backgroundColor: dotColor(),
          }}
        />
      );
      const customDot = dotRenderer();
      if (customDot) {
        return () =>
          customDot({
            iconDot: dotEl,
            info: {
              index: originalIndex(),
              status: status(),
              title: item().title,
              description: item().content ?? item().description,
              content: item().content ?? item().description,
            },
          });
      }
      return dotEl;
    }

    const visuals = () => {
      const tk = t();
      const st = status();
      const it = item();
      const v = variant();
      const sm = isSmall();
      const label = step().isEllipsis ? "…" : String(initial() + originalIndex() + 1);

      if (it.icon !== undefined) {
        const fg =
          st === "error"
            ? tk.colorError
            : st === "finish" || st === "process"
              ? tk.colorPrimary
              : tk.colorTextDescription;
        return {
          bg: "transparent",
          border: "transparent",
          inner: renderNode(it.icon, { color: fg, fontSize: sm ? 18 : 22 }),
        };
      }
      if (st === "finish") {
        const fg = tk.colorPrimary;
        return {
          bg: v === "outlined" ? "transparent" : tk.colorPrimaryBg,
          border: v === "outlined" ? tk.colorPrimary : "transparent",
          inner: <Icon name="check" size={sm ? 12 : 14} color={fg} strokeWidth={2.2} />,
        };
      }
      if (st === "error") {
        const fg = v === "outlined" ? tk.colorError : tk.colorTextLightSolid;
        return {
          bg: v === "outlined" ? "transparent" : tk.colorError,
          border: tk.colorError,
          inner: <Icon name="close" size={sm ? 12 : 14} color={fg} strokeWidth={2.2} />,
        };
      }
      if (st === "process") {
        const fg = v === "outlined" ? tk.colorPrimary : tk.colorTextLightSolid;
        return {
          bg: v === "outlined" ? "transparent" : tk.colorPrimary,
          border: tk.colorPrimary,
          inner: (
            <Text style={{ color: fg, fontSize: sm ? 12 : 14, fontWeight: 500 }}>
              {label}
            </Text>
          ),
        };
      }
      return {
        bg: v === "outlined" ? "transparent" : tk.colorFillTertiary,
        border: v === "outlined" ? tk.colorBorder : "transparent",
        inner: (
          <Text style={{ color: tk.colorTextDescription, fontSize: sm ? 12 : 14, fontWeight: 400 }}>
            {label}
          </Text>
        ),
      };
    };

    const showRing = () => props.percent !== undefined && status() === "process" && item().icon === undefined;

    const oriNode = (
      <View
        class={cx(semantic().classes.itemIcon, item().classes?.itemIcon)}
        style={mergeStyles(
          {
            position: "relative",
            width: size(),
            height: size(),
            borderRadius: size() / 2,
            backgroundColor: visuals().bg,
            borderWidth: visuals().border === "transparent" ? 0 : 1,
            borderColor: visuals().border,
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          },
          semantic().styles.itemIcon,
          item().styles?.itemIcon,
        )}
      >
        {() => visuals().inner}
        <If when={showRing()}>
          <ProgressRing
            size={size()}
            percent={props.percent ?? 0}
            trackColor={t().colorSplit}
            strokeColor={t().colorPrimary}
          />
        </If>
      </View>
    );

    return props.iconRender
      ? () =>
          props.iconRender!({
            oriNode,
            info: {
              index: originalIndex(),
              active: originalIndex() === current(),
              item: item(),
              status: status(),
            },
          })
      : oriNode;
  };

  const renderStep = (getStep: () => DisplayStep, getIdx: () => number, getTotalCount: () => number) => {
    const hovered = signal(false);
    const t = () => token();
    const step = () => getStep();
    const item = () => step().item;
    const status = () => step().status;
    const originalIndex = () => step().originalIndex;
    const idx = () => getIdx();
    const isLast = () => idx() === getTotalCount() - 1;
    const clickable = () => Boolean(props.onChange && !item().disabled && !step().isEllipsis);
    const contentNode = () => item().content ?? item().description;
    const railColor = () => (status() === "finish" ? t().colorPrimary : t().colorSplit);

    const titleColor = () => {
      const tk = t();
      const st = status();
      if (item().disabled) return tk.colorTextDisabled;
      if (hovered() && clickable()) return tk.colorPrimary;
      if (st === "error") return tk.colorError;
      if (st === "process" || st === "finish") return tk.colorText;
      return tk.colorTextDescription;
    };

    const contentColor = () => {
      const tk = t();
      const st = status();
      if (item().disabled) return tk.colorTextDisabled;
      if (st === "error") return tk.colorError;
      if (st === "process") return tk.colorText;
      return tk.colorTextDescription;
    };

    const handlePress = () => {
      if (item().disabled || step().isEllipsis) return;
      item().onClick?.();
      item().onPress?.();
      if (clickable()) {
        props.onChange?.(originalIndex());
      }
    };

    if (isPanel()) {
      const active = () => status() === "process";
      return (
        <View
          role={clickable() ? "button" : undefined}
          onPress={handlePress}
          onMouseEnter={() => hovered.set(true)}
          onMouseLeave={() => hovered.set(false)}
          class={cx(
            semantic().classes.item,
            item().classes?.item,
            item().class,
          )}
          style={mergeStyles(
            {
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: isSmall() ? 12 : 16,
              paddingVertical: isSmall() ? 8 : 12,
              backgroundColor: active() ? t().colorPrimaryBg : t().colorBgContainer,
              borderRightWidth: isLast() ? 0 : 1,
              borderColor: t().colorBorderSecondary,
              gap: token().marginXS,
              cursor: clickable() ? "pointer" : undefined,
            },
            semantic().styles.item,
            item().styles?.item,
            item().style,
          )}
        >
          {renderStatusIcon(getStep)}
          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              {renderNode(item().title, {
                color: active() ? t().colorPrimary : titleColor(),
                fontSize: isSmall() ? t().fontSizeSM : t().fontSize,
                fontWeight: active() ? 600 : 400,
              })}
              <If when={item().subTitle !== undefined}>
                {renderNode(item().subTitle, { color: t().colorTextDescription, fontSize: t().fontSizeSM })}
              </If>
            </View>
            <If when={contentNode() !== undefined}>
              {renderNode(contentNode(), { color: contentColor(), fontSize: t().fontSizeSM })}
            </If>
          </View>
          <If when={!isLast()}>
            <Icon name="right" size={14} color={t().colorTextQuaternary} />
          </If>
        </View>
      );
    }

    if (isNav()) {
      const active = () => originalIndex() === current();
      return (
        <View
          role={clickable() ? "button" : undefined}
          onPress={handlePress}
          onMouseEnter={() => hovered.set(true)}
          onMouseLeave={() => hovered.set(false)}
          class={cx(
            semantic().classes.item,
            item().classes?.item,
            item().class,
          )}
          style={mergeStyles(
            {
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 12,
              paddingVertical: isSmall() ? 8 : 12,
              borderBottomWidth: 2,
              borderColor: active() ? t().colorPrimary : "transparent",
              gap: token().marginXS,
              cursor: clickable() ? "pointer" : undefined,
            },
            semantic().styles.item,
            item().styles?.item,
            item().style,
          )}
        >
          {renderStatusIcon(getStep)}
          <View style={{ minWidth: 0 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              {renderNode(item().title, {
                color: active() ? t().colorPrimary : titleColor(),
                fontSize: isSmall() ? t().fontSizeSM : t().fontSize,
                fontWeight: active() ? 500 : 400,
              })}
              <If when={item().subTitle !== undefined}>
                {renderNode(item().subTitle, { color: t().colorTextDescription, fontSize: t().fontSizeSM })}
              </If>
            </View>
          </View>
          <If when={!isLast()}>
            <View style={{ marginLeft: "auto" }}>
              <Icon name="right" size={12} color={t().colorTextQuaternary} />
            </View>
          </If>
        </View>
      );
    }

    if (isInline()) {
      return (
        <View
          role={clickable() ? "button" : undefined}
          onPress={handlePress}
          style={mergeStyles(
            {
              alignItems: "center",
              paddingVertical: 4,
              gap: 4,
              cursor: clickable() ? "pointer" : undefined,
            },
            semantic().styles.item,
            item().styles?.item,
            item().style,
          )}
        >
          <View style={{ flexDirection: "row", alignItems: "center", width: "100%" }}>
            <View
              style={{
                flex: 1,
                height: idx() === 0 ? 0 : 1,
                backgroundColor: idx() === 0 ? "transparent" : t().colorSplit,
              }}
            />
            <View style={{ paddingHorizontal: 4, alignItems: "center", justifyContent: "center" }}>
              {renderStatusIcon(getStep)}
            </View>
            <View
              class={semantic().classes.itemRail}
              style={mergeStyles(
                {
                  flex: 1,
                  height: isLast() ? 0 : 1,
                  backgroundColor: isLast() ? "transparent" : t().colorSplit,
                },
                semantic().styles.itemRail,
              )}
            />
          </View>
          <View style={{ paddingHorizontal: 8 }}>
            {renderNode(item().title, { color: titleColor(), fontSize: t().fontSizeSM })}
          </View>
        </View>
      );
    }

    if (isVertical()) {
      return (
        <View
          role={clickable() ? "button" : undefined}
          onPress={handlePress}
          onMouseEnter={() => hovered.set(true)}
          onMouseLeave={() => hovered.set(false)}
          class={cx(
            semantic().classes.item,
            item().classes?.item,
            item().class,
          )}
          style={mergeStyles(
            {
              flexDirection: "row",
              alignItems: "stretch",
              gap: isDot() ? 10 : 12,
              cursor: clickable() ? "pointer" : undefined,
            },
            semantic().styles.item,
            item().styles?.item,
            item().style,
          )}
        >
          <View
            class={semantic().classes.itemWrapper}
            style={mergeStyles(
              { alignItems: "center", width: isDot() ? 14 : iconSize() },
              semantic().styles.itemWrapper,
            )}
          >
            <View style={{ paddingVertical: isDot() ? 6 : 0, alignItems: "center", justifyContent: "center" }}>
              {renderStatusIcon(getStep)}
            </View>
            <If when={!isLast()}>
              <View
                class={semantic().classes.itemRail}
                style={mergeStyles(
                  {
                    width: 1,
                    flex: 1,
                    minHeight: isSmall() ? 16 : 24,
                    marginVertical: 4,
                    backgroundColor: railColor(),
                  },
                  semantic().styles.itemRail,
                )}
              />
            </If>
          </View>

          <View
            class={semantic().classes.itemSection}
            style={mergeStyles(
              {
                flex: 1,
                paddingBottom: isLast() ? 0 : (isSmall() ? 16 : 24),
                minWidth: 0,
              },
              semantic().styles.itemSection,
            )}
          >
            <View
              class={semantic().classes.itemHeader}
              style={mergeStyles(
                {
                  flexDirection: "row",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 8,
                  minHeight: isDot() ? 20 : iconSize(),
                },
                semantic().styles.itemHeader,
              )}
            >
              <View class={semantic().classes.itemTitle} style={semantic().styles.itemTitle}>
                {renderNode(item().title, {
                  color: titleColor(),
                  fontSize: isSmall() ? t().fontSize : t().fontSizeLG,
                  fontWeight: status() === "process" ? 500 : 400,
                })}
              </View>
              <If when={item().subTitle !== undefined}>
                <View class={semantic().classes.itemSubtitle} style={semantic().styles.itemSubtitle}>
                  {renderNode(item().subTitle, {
                    color: t().colorTextDescription,
                    fontSize: isSmall() ? t().fontSizeSM : t().fontSize,
                  })}
                </View>
              </If>
            </View>
            <If when={contentNode() !== undefined}>
              <View
                class={semantic().classes.itemContent}
                style={mergeStyles({ marginTop: 2 }, semantic().styles.itemContent)}
              >
                {renderNode(contentNode(), {
                  color: contentColor(),
                  fontSize: t().fontSize,
                  lineHeight: Math.round(t().fontSize * t().lineHeight),
                })}
              </View>
            </If>
          </View>
        </View>
      );
    }

    if (isLabelVertical()) {
      return (
        <View
          role={clickable() ? "button" : undefined}
          onPress={handlePress}
          onMouseEnter={() => hovered.set(true)}
          onMouseLeave={() => hovered.set(false)}
          class={cx(
            semantic().classes.item,
            item().classes?.item,
            item().class,
          )}
          style={mergeStyles(
            {
              flex: 1,
              alignItems: "center",
              cursor: clickable() ? "pointer" : undefined,
            },
            semantic().styles.item,
            item().styles?.item,
            item().style,
          )}
        >
          <View style={{ flexDirection: "row", alignItems: "center", width: "100%" }}>
            <View
              style={{
                flex: 1,
                height: idx() === 0 ? 0 : 1,
                backgroundColor:
                  idx() > 0
                    ? displaySteps()[idx() - 1]?.status === "finish"
                      ? t().colorPrimary
                      : t().colorSplit
                    : "transparent",
              }}
            />
            <View style={{ paddingHorizontal: 8, alignItems: "center", justifyContent: "center" }}>
              {renderStatusIcon(getStep)}
            </View>
            <View
              class={semantic().classes.itemRail}
              style={mergeStyles(
                {
                  flex: 1,
                  height: isLast() ? 0 : 1,
                  backgroundColor: isLast() ? "transparent" : railColor(),
                },
                semantic().styles.itemRail,
              )}
            />
          </View>

          <View
            class={semantic().classes.itemSection}
            style={mergeStyles(
              { alignItems: "center", marginTop: 8, paddingHorizontal: 8 },
              semantic().styles.itemSection,
            )}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              {renderNode(item().title, {
                color: titleColor(),
                fontSize: isSmall() ? t().fontSize : t().fontSizeLG,
                fontWeight: status() === "process" ? 500 : 400,
                textAlign: "center",
              })}
              <If when={item().subTitle !== undefined}>
                {renderNode(item().subTitle, { color: t().colorTextDescription, fontSize: t().fontSizeSM })}
              </If>
            </View>
            <If when={contentNode() !== undefined}>
              <View style={{ marginTop: 2 }}>
                {renderNode(contentNode(), {
                  color: contentColor(),
                  fontSize: t().fontSize,
                  textAlign: "center",
                })}
              </View>
            </If>
          </View>
        </View>
      );
    }

    // Default horizontal layout
    return (
      <View
        role={clickable() ? "button" : undefined}
        onPress={handlePress}
        onMouseEnter={() => hovered.set(true)}
        onMouseLeave={() => hovered.set(false)}
        class={cx(
          semantic().classes.item,
          item().classes?.item,
          item().class,
        )}
        style={mergeStyles(
          {
            flex: isLast() ? undefined : 1,
            flexDirection: "row",
            alignItems: "flex-start",
            gap: 8,
            cursor: clickable() ? "pointer" : undefined,
          },
          semantic().styles.item,
          item().styles?.item,
          item().style,
        )}
      >
        {renderStatusIcon(getStep)}

        <View
          class={semantic().classes.itemSection}
          style={mergeStyles(
            {
              flex: isLast() ? undefined : 1,
              minWidth: 0,
            },
            semantic().styles.itemSection,
          )}
        >
          <View
            class={semantic().classes.itemHeader}
            style={mergeStyles(
              {
                flexDirection: "row",
                alignItems: "center",
                minHeight: iconSize(),
                gap: 8,
              },
              semantic().styles.itemHeader,
            )}
          >
            <View class={semantic().classes.itemTitle} style={semantic().styles.itemTitle}>
              {renderNode(item().title, {
                color: titleColor(),
                fontSize: isSmall() ? t().fontSize : t().fontSizeLG,
                fontWeight: status() === "process" ? 500 : 400,
              })}
            </View>
            <If when={item().subTitle !== undefined}>
              <View class={semantic().classes.itemSubtitle} style={semantic().styles.itemSubtitle}>
                {renderNode(item().subTitle, {
                  color: t().colorTextDescription,
                  fontSize: isSmall() ? t().fontSizeSM : t().fontSize,
                })}
              </View>
            </If>
            <If when={!isLast()}>
              <View
                class={semantic().classes.itemRail}
                style={mergeStyles(
                  {
                    flex: 1,
                    height: 1,
                    minWidth: 16,
                    marginHorizontal: 8,
                    backgroundColor: railColor(),
                  },
                  semantic().styles.itemRail,
                )}
              />
            </If>
          </View>
          <If when={contentNode() !== undefined}>
            <View
              class={semantic().classes.itemContent}
              style={mergeStyles({ marginTop: 2, paddingRight: isLast() ? 0 : 16 }, semantic().styles.itemContent)}
            >
              {renderNode(contentNode(), {
                color: contentColor(),
                fontSize: t().fontSize,
                lineHeight: Math.round(t().fontSize * t().lineHeight),
              })}
            </View>
          </If>
        </View>
      </View>
    );
  };

  return (
    <View
      class={cx(
        props.rootClass,
        props.class,
        semantic().classes.root,
      )}
      style={mergeStyles(
        isPanel()
          ? {
              flexDirection: "row",
              borderWidth: 1,
              borderColor: token().colorBorderSecondary,
              borderRadius: token().borderRadiusLG,
              overflow: "hidden",
            }
          : isVertical()
            ? {
                flexDirection: "column",
              }
            : {
                flexDirection: "row",
                alignItems: isLabelVertical() ? "flex-start" : "flex-start",
                gap: isNav() || isLabelVertical() || isInline() ? 0 : 8,
                ...(isNav() ? { borderBottomWidth: 1, borderColor: token().colorSplit } : undefined),
              },
        semantic().styles.root,
        props.style,
      )}
    >
      <Each of={displaySteps()} key={(s, i) => String(s.item.key ?? `${s.isEllipsis ? "ellipsis" : i}`)}>
        {(step, idx) => renderStep(step, idx, () => displaySteps().length)}
      </Each>
    </View>
  );
}

export default Steps;
