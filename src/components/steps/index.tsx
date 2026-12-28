import { Canvas, computed, signal, Text, View } from "nsh";
import type { JSX } from "nsh";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { CheckIcon, CloseIcon, RightIcon } from "../_icons";
import type { StepStatus, StepsDirection, StepsVariant, StepItem, ProgressDotRender, StepsProps } from "./types";

export type { StepStatus, StepsType, StepsDirection, StepsVariant, StepsSemanticClassNames, StepsSemanticStyles, StepsClassNamesType, StepsStylesType, StepItem, ProgressDotRender, IconRenderType, StepsEmits, StepsEmitsProps, BaseStepsProps, StepsProps } from "./types";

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
        top: -4,
        left: -4,
        width: props.size + 8,
        height: props.size + 8,
        pointerEvents: "none",
      }}
      draw={(cx, size) => {
        const w = size.width;
        const h = size.height;
        if (w <= 0 || h <= 0) return;
        const r = Math.min(w, h) / 2 - 1;
        const centerX = w / 2;
        const centerY = h / 2;
        const pct = Math.max(0, Math.min(100, props.percent));

        cx.lineWidth = 2;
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

function PanelChevron(props: { color: string; bgColor?: string }) {
  return (
    <Canvas
      style={{
        width: 14,
        alignSelf: "stretch",
        pointerEvents: "none",
        flexShrink: 0,
      }}
      draw={(cx, size) => {
        const w = size.width;
        const h = size.height;
        if (w <= 0 || h <= 0) return;
        if (props.bgColor && props.bgColor !== "transparent") {
          cx.fillStyle = props.bgColor;
          cx.beginPath();
          cx.moveTo(0, 0);
          cx.lineTo(w - 1, h / 2);
          cx.lineTo(0, h);
          cx.closePath();
          cx.fill();
        }
        cx.strokeStyle = props.color;
        cx.lineWidth = 2;
        cx.lineJoin = "miter";
        cx.beginPath();
        cx.moveTo(0, 0);
        cx.lineTo(w - 1, h / 2);
        cx.lineTo(0, h);
        cx.stroke();
      }}
    />
  );
}

export function Steps(props: StepsProps): JSX.Element {
  const { token } = useToken();

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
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

  const displaySteps = computed(() =>
    buildDisplaySteps(
      props.items ?? [],
      current(),
      globalStatus(),
      props.maxCount,
      props.ellipsis,
    ),
  );

  const dotRenderer = (): ProgressDotRender | undefined => {
    const pd = props.progressDot ?? props.dot;
    return typeof pd === "function" ? pd : undefined;
  };

  const renderStatusIcon = (getStep: () => DisplayStep, getHovered: () => boolean, getClickable: () => boolean) => {
    const t = () => token();
    const size = () => iconSize();
    const step = () => getStep();
    const status = () => step().status;
    const item = () => step().item;
    const originalIndex = () => step().originalIndex;
    const isActiveStep = () => !isNav() && originalIndex() === current();
    const isHoverActive = () => getHovered() && getClickable();

    if (isDot() || isInline()) {
      const dotSize = () => (isInline() ? 6 : originalIndex() === current() || status() === "process" ? 10 : 8);
      const v = () => variant();
      const dotColor = () => {
        const tk = t();
        const st = status();
        if (isHoverActive()) return st === "error" ? tk.colorErrorHover : tk.colorPrimaryHover;
        if (st === "error") return tk.colorError;
        if (st === "finish" || st === "process") return tk.colorPrimary;
        return tk.colorTextQuaternary;
      };
      const dotEl = (
        <View
          style={{
            width: dotSize(),
            height: dotSize(),
            borderRadius: dotSize() / 2,
            backgroundColor: v() === "outlined" && !isInline() ? t().colorBgContainer : dotColor(),
            borderWidth: v() === "outlined" && !isInline() ? 2 : 0,
            borderColor: dotColor(),
            transitionProperty: "all",
            transitionDuration: 300,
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
      const active = isActiveStep();
      const hov = isHoverActive();
      const label = step().isEllipsis ? "…" : String(initial() + originalIndex() + 1);

      if (it.icon !== undefined) {
        const fg =
          hov
            ? st === "error"
              ? tk.colorErrorHover
              : tk.colorPrimaryHover
            : st === "error"
              ? tk.colorError
              : st === "finish" || st === "process"
                ? tk.colorPrimary
                : tk.colorTextDescription;
        return {
          bg: "transparent",
          border: "transparent",
          inner: renderNode(it.icon, { color: fg, fontSize: sm ? 18 : 24 }),
        };
      }

      const contentNode =
        st === "finish"
          ? (fg: string) => <CheckIcon size={sm ? 12 : 14} color={fg} strokeWidth={2.2} />
          : st === "error"
            ? (fg: string) => <CloseIcon size={sm ? 12 : 14} color={fg} strokeWidth={2.2} />
            : (fg: string) => (
                <Text style={{ color: fg, fontSize: sm ? 12 : 14, fontWeight: 400 }}>
                  {label}
                </Text>
              );

      if (v === "outlined") {
        if (st === "error") {
          const fg = hov ? tk.colorErrorHover : tk.colorError;
          return {
            bg: active ? tk.colorErrorBg : tk.colorBgContainer,
            border: fg,
            inner: contentNode(fg),
          };
        }
        if (st === "process" || st === "finish") {
          const fg = hov ? tk.colorPrimaryHover : tk.colorPrimary;
          return {
            bg: active ? tk.colorPrimaryBg : tk.colorBgContainer,
            border: fg,
            inner: contentNode(fg),
          };
        }
        const fg = hov ? tk.colorPrimaryHover : tk.colorTextQuaternary;
        return {
          bg: active ? tk.colorFillTertiary : tk.colorBgContainer,
          border: fg,
          inner: contentNode(fg),
        };
      }

      // filled (default)
      if (st === "error") {
        if (active) {
          return {
            bg: tk.colorError,
            border: "transparent",
            inner: contentNode(tk.colorTextLightSolid),
          };
        }
        return {
          bg: hov ? tk.colorErrorBgFilledHover : tk.colorErrorBg,
          border: "transparent",
          inner: contentNode(tk.colorError),
        };
      }
      if (st === "process" || st === "finish") {
        if (active) {
          return {
            bg: tk.colorPrimary,
            border: "transparent",
            inner: contentNode(tk.colorTextLightSolid),
          };
        }
        return {
          bg: hov ? tk.colorPrimaryBgHover : tk.colorPrimaryBg,
          border: "transparent",
          inner: contentNode(tk.colorPrimary),
        };
      }
      if (active) {
        return {
          bg: tk.colorPrimary,
          border: "transparent",
          inner: contentNode(tk.colorTextLightSolid),
        };
      }
      return {
        bg: hov ? tk.colorPrimaryBgHover : tk.colorFillTertiary,
        border: "transparent",
        inner: contentNode(hov ? tk.colorPrimary : tk.colorTextLabel),
      };
    };

    const showRing = () =>
      props.percent !== undefined &&
      (status() === "process" || originalIndex() === current()) &&
      item().icon === undefined;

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
            transitionProperty: "all",
            transitionDuration: 300,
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
    const railColor = (st: StepStatus = status()) => {
      const tk = t();
      if (st === "error") return tk.colorError;
      if (st === "process" || st === "finish") return tk.colorPrimary;
      return tk.colorTextQuaternary;
    };

    const railSize = () => (isDot() ? 2 : 1);

    const titleColor = () => {
      const tk = t();
      const st = status();
      if (item().disabled) return tk.colorTextDisabled;
      if (hovered() && clickable()) return st === "error" ? tk.colorErrorHover : tk.colorPrimaryHover;
      if (isInline()) return st === "error" ? tk.colorError : tk.colorTextLabel;
      if (st === "error") return tk.colorError;
      if (st === "process" || st === "finish") return tk.colorText;
      return tk.colorTextDescription;
    };

    const contentColor = () => {
      const tk = t();
      const st = status();
      if (item().disabled) return tk.colorTextDisabled;
      if (st === "error") return tk.colorError;
      if (originalIndex() === current()) return tk.colorText;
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
      const active = () => originalIndex() === current();
      const filled = () => variant() === "filled";
      const isError = () => status() === "error";
      const panelBg = () => {
        const tk = t();
        if (active()) {
          if (isError()) return filled() ? tk.colorError : tk.colorErrorBg;
          return filled() ? tk.colorPrimary : tk.colorPrimaryBg;
        }
        if (hovered() && clickable()) return tk.colorFillQuaternary;
        return tk.colorBgContainer;
      };
      const panelTitleColor = () => {
        const tk = t();
        if (active() && filled()) return tk.colorTextLightSolid;
        if (active()) return isError() ? tk.colorError : tk.colorPrimary;
        return titleColor();
      };
      const panelDescColor = () => {
        const tk = t();
        if (active() && filled()) return "rgba(255,255,255,0.85)";
        return contentColor();
      };
      const dividerColor = () => {
        const tk = t();
        if (active()) return isError() ? tk.colorError : tk.colorPrimary;
        return tk.colorBorderSecondary;
      };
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
              alignItems: "stretch",
              backgroundColor: panelBg(),
              cursor: clickable() ? "pointer" : undefined,
              transitionProperty: "all",
              transitionDuration: 200,
            },
            semantic().styles.item,
            item().styles?.item,
            item().style,
          )}
        >
          <View
            style={{
              flex: 1,
              minWidth: 0,
              justifyContent: "center",
              padding: isSmall() ? 8 : 12,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {renderNode(item().title, {
                color: panelTitleColor(),
                fontSize: isSmall() ? t().fontSize : t().fontSizeLG,
                lineHeight: isSmall() ? 22 : 24,
                fontWeight: 400,
                transitionProperty: "all",
                transitionDuration: 300,
              })}
              <If when={item().subTitle !== undefined}>
                <View style={{ marginLeft: 8 }}>
                  {renderNode(item().subTitle, {
                    color: active() && filled() ? "rgba(255,255,255,0.75)" : t().colorTextDescription,
                    fontSize: t().fontSize,
                  })}
                </View>
              </If>
            </View>
            <If when={contentNode() !== undefined}>
              <View style={{ marginTop: 2 }}>
                {renderNode(contentNode(), {
                  color: panelDescColor(),
                  fontSize: t().fontSize,
                  lineHeight: 22,
                })}
              </View>
            </If>
          </View>
          <If when={!isLast()}>
            <View
              style={{
                width: 14,
                alignSelf: "stretch",
                backgroundColor:
                  idx() + 1 < getTotalCount() && displaySteps()[idx() + 1]?.originalIndex === current()
                    ? filled()
                      ? displaySteps()[idx() + 1]?.status === "error"
                        ? t().colorError
                        : t().colorPrimary
                      : displaySteps()[idx() + 1]?.status === "error"
                        ? t().colorErrorBg
                        : t().colorPrimaryBg
                    : t().colorBgContainer,
              }}
            >
              <PanelChevron color={dividerColor()} bgColor={panelBg()} />
            </View>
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
              gap: 8,
              cursor: clickable() ? "pointer" : undefined,
              transitionProperty: "all",
              transitionDuration: 300,
              transitionTimingFunction: "cubic-bezier(0.215, 0.61, 0.355, 1)",
            },
            semantic().styles.item,
            item().styles?.item,
            item().style,
          )}
        >
          {renderStatusIcon(getStep, hovered, clickable)}
          <View style={{ minWidth: 0 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {renderNode(item().title, {
                color: active() ? t().colorPrimary : titleColor(),
                fontSize: isSmall() ? t().fontSize : t().fontSizeLG,
                lineHeight: isSmall() ? 22 : 24,
                fontWeight: 400,
                transitionProperty: "all",
                transitionDuration: 300,
              })}
              <If when={item().subTitle !== undefined}>
                <View style={{ marginLeft: 8 }}>
                  {renderNode(item().subTitle, { color: t().colorTextDescription, fontSize: t().fontSize })}
                </View>
              </If>
            </View>
          </View>
          <If when={!isLast()}>
            <View style={{ marginLeft: "auto" }}>
              <RightIcon size={12} color={t().colorTextQuaternary} />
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
          onMouseEnter={() => hovered.set(true)}
          onMouseLeave={() => hovered.set(false)}
          class={cx(
            semantic().classes.item,
            item().classes?.item,
            item().class,
          )}
          style={mergeStyles(
            {
              alignItems: "center",
              paddingVertical: 4,
              paddingHorizontal: 4,
              marginHorizontal: 2,
              borderRadius: t().borderRadiusSM,
              backgroundColor: hovered() && clickable() ? t().colorFillTertiary : "transparent",
              gap: 4,
              cursor: clickable() ? "pointer" : undefined,
              transitionProperty: "all",
              transitionDuration: 200,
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
              {renderStatusIcon(getStep, hovered, clickable)}
            </View>
            <View
              class={semantic().classes.itemRail}
              style={mergeStyles(
                {
                  flex: 1,
                  height: isLast() ? 0 : 1,
                  backgroundColor: isLast() ? "transparent" : t().colorSplit,
                  transitionProperty: "all",
                  transitionDuration: 300,
                },
                semantic().styles.itemRail,
              )}
            />
          </View>
          <View style={{ paddingHorizontal: 4, flexDirection: "row", alignItems: "center" }}>
            {renderNode(item().title, {
              color: titleColor(),
              fontSize: t().fontSizeSM,
              lineHeight: 20,
              fontWeight: 400,
              transitionProperty: "all",
              transitionDuration: 300,
            })}
            <If when={item().subTitle !== undefined}>
              <View style={{ marginLeft: 4 }}>
                {renderNode(item().subTitle, {
                  color: t().colorTextQuaternary,
                  fontSize: t().fontSizeSM,
                  lineHeight: 20,
                })}
              </View>
            </If>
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
              gap: isDot() ? 12 : 16,
              minHeight: 48,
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
              {renderStatusIcon(getStep, hovered, clickable)}
            </View>
            <If when={!isLast()}>
              <View
                class={semantic().classes.itemRail}
                style={mergeStyles(
                  {
                    width: railSize(),
                    flex: 1,
                    minHeight: isSmall() ? 16 : 24,
                    marginVertical: 6,
                    backgroundColor: railColor(),
                    transitionProperty: "all",
                    transitionDuration: 300,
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
                paddingBottom: isLast() ? 0 : 12,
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
                  minHeight: isDot() ? 20 : iconSize(),
                },
                semantic().styles.itemHeader,
              )}
            >
              <View class={semantic().classes.itemTitle} style={semantic().styles.itemTitle}>
                {renderNode(item().title, {
                  color: titleColor(),
                  fontSize: isSmall() ? t().fontSize : t().fontSizeLG,
                  lineHeight: isSmall() ? 22 : 24,
                  fontWeight: 400,
                  transitionProperty: "all",
                  transitionDuration: 300,
                })}
              </View>
              <If when={item().subTitle !== undefined}>
                <View class={semantic().classes.itemSubtitle} style={mergeStyles({ marginLeft: 8 }, semantic().styles.itemSubtitle)}>
                  {renderNode(item().subTitle, {
                    color: t().colorTextDescription,
                    fontSize: t().fontSize,
                    lineHeight: 22,
                    transitionProperty: "all",
                    transitionDuration: 300,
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
                  lineHeight: 22,
                  transitionProperty: "all",
                  transitionDuration: 300,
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
                height: idx() === 0 ? 0 : railSize(),
                backgroundColor:
                  idx() > 0
                    ? railColor(displaySteps()[idx() - 1]?.status ?? "wait")
                    : "transparent",
                transitionProperty: "all",
                transitionDuration: 300,
              }}
            />
            <View style={{ paddingHorizontal: 8, alignItems: "center", justifyContent: "center" }}>
              {renderStatusIcon(getStep, hovered, clickable)}
            </View>
            <View
              class={semantic().classes.itemRail}
              style={mergeStyles(
                {
                  flex: 1,
                  height: isLast() ? 0 : railSize(),
                  backgroundColor: isLast() ? "transparent" : railColor(),
                  transitionProperty: "all",
                  transitionDuration: 300,
                },
                semantic().styles.itemRail,
              )}
            />
          </View>

          <View
            class={semantic().classes.itemSection}
            style={mergeStyles(
              { alignItems: "center", marginTop: isSmall() ? 8 : 12, paddingHorizontal: 8 },
              semantic().styles.itemSection,
            )}
          >
            <View style={{ alignItems: "center" }}>
              {renderNode(item().title, {
                color: titleColor(),
                fontSize: isSmall() ? t().fontSize : t().fontSizeLG,
                lineHeight: isSmall() ? 22 : 24,
                fontWeight: 400,
                textAlign: "center",
                transitionProperty: "all",
                transitionDuration: 300,
              })}
              <If when={item().subTitle !== undefined}>
                {renderNode(item().subTitle, {
                  color: t().colorTextDescription,
                  fontSize: t().fontSize,
                  lineHeight: 22,
                  textAlign: "center",
                })}
              </If>
            </View>
            <If when={contentNode() !== undefined}>
              <View style={{ marginTop: 2 }}>
                {renderNode(contentNode(), {
                  color: contentColor(),
                  fontSize: t().fontSize,
                  lineHeight: 22,
                  textAlign: "center",
                  transitionProperty: "all",
                  transitionDuration: 300,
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
        {renderStatusIcon(getStep, hovered, clickable)}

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
              },
              semantic().styles.itemHeader,
            )}
          >
            <View class={semantic().classes.itemTitle} style={semantic().styles.itemTitle}>
              {renderNode(item().title, {
                color: titleColor(),
                fontSize: isSmall() ? t().fontSize : t().fontSizeLG,
                lineHeight: isSmall() ? 22 : 24,
                fontWeight: 400,
                transitionProperty: "all",
                transitionDuration: 300,
              })}
            </View>
            <If when={item().subTitle !== undefined}>
              <View class={semantic().classes.itemSubtitle} style={mergeStyles({ marginLeft: 8 }, semantic().styles.itemSubtitle)}>
                {renderNode(item().subTitle, {
                  color: t().colorTextDescription,
                  fontSize: t().fontSize,
                  lineHeight: 22,
                  transitionProperty: "all",
                  transitionDuration: 300,
                })}
              </View>
            </If>
            <If when={!isLast()}>
              <View
                class={semantic().classes.itemRail}
                style={mergeStyles(
                  {
                    flex: 1,
                    height: railSize(),
                    minWidth: 16,
                    marginLeft: isSmall() ? 8 : 16,
                    backgroundColor: railColor(),
                    transitionProperty: "all",
                    transitionDuration: 300,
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
                lineHeight: 22,
                transitionProperty: "all",
                transitionDuration: 300,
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
              borderWidth: 2,
              borderColor: token().colorBorderSecondary,
              borderRadius: isSmall() ? token().borderRadiusSM : token().borderRadius,
              overflow: "hidden",
            }
          : isVertical()
            ? {
                flexDirection: "column",
              }
            : {
                flexDirection: "row",
                alignItems: "flex-start",
                gap: isNav() || isLabelVertical() || isInline() ? 0 : isSmall() ? 12 : 16,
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
