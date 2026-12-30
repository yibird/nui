import { cleanup, Clipboard, computed, effect, openUrl, signal, Text, View } from "nsh";
import type { JSX, PressEvent, StyleProp, TextStyle, ViewStyle } from "nsh";
import { Input as BaseInput } from "nsh/base";
import { useMergedState } from "../_hooks";
import { motionDuration } from "../_internal";
import { isEmptyNode, nodeToText, renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useLocale } from "../config-provider";
import { Check, Close, Copy, Edit, Enter, renderTintedNode } from "../_icons";
import { Tooltip, type TooltipProps } from "../tooltip";
import type { CopyConfig, EditConfig, EllipsisConfig, TypographyProps, TypographyBlockProps, TypographyTextProps, TypographyTitleProps, TypographyParagraphProps, TypographyLinkProps } from "./types";

export type { BaseType, TypographySemanticName, CopyConfig, EditConfig, EllipsisConfig, ActionsConfig, TypographyProps, TypographyBlockProps, TypographyTextProps, TypographyTitleProps, TypographyParagraphProps, TypographyLinkProps } from "./types";

function TypographyComponent(props: TypographyProps): JSX.Element {
  const { token } = useToken();
  return (
    <View
      testID={props.testID}
      class={cx(props.rootClass, props.class)}
      style={mergeStyles(
        {
          flexDirection: "column",
        },
        props.style,
      )}
    >
      {renderNode(props.children, { color: token().colorText, fontSize: token().fontSize })}
    </View>
  );
}

interface InternalBaseProps extends TypographyBlockProps {
  kind: "text" | "title" | "paragraph" | "link";
  level?: 1 | 2 | 3 | 4 | 5;
  href?: string;
  target?: string;
}

function TypographyBase(props: InternalBaseProps): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();

  const copyConfig = computed<CopyConfig | null>(() => {
    if (!props.copyable) return null;
    return typeof props.copyable === "object" ? props.copyable : {};
  });

  const editConfig = computed<EditConfig | null>(() => {
    if (!props.editable) return null;
    return typeof props.editable === "object" ? props.editable : {};
  });

  const ellipsisConfig = computed<EllipsisConfig | null>(() => {
    if (!props.ellipsis) return null;
    return typeof props.ellipsis === "object" ? props.ellipsis : {};
  });

  const copied = signal(false);
  let copyTimer: ReturnType<typeof setTimeout> | undefined;
  cleanup(() => {
    if (copyTimer) clearTimeout(copyTimer);
  });

  const [editing, setEditing] = useMergedState<boolean>(false, {
    value: () => editConfig()?.editing,
  });

  const [expanded, setExpanded] = useMergedState<boolean>(false, {
    value: () => ellipsisConfig()?.expanded,
    defaultValue: () => ellipsisConfig()?.defaultExpanded,
  });

  const draft = signal("");
  let prevEditing = editing();
  let editClosed = false;
  let blurTimer: ReturnType<typeof setTimeout> | null = null;
  let resetClosedTimer: ReturnType<typeof setTimeout> | null = null;
  const clearBlurTimer = () => {
    if (blurTimer !== null) {
      clearTimeout(blurTimer);
      blurTimer = null;
    }
    if (resetClosedTimer !== null) {
      clearTimeout(resetClosedTimer);
      resetClosedTimer = null;
    }
  };
  cleanup(clearBlurTimer);

  const getPlainText = (): string => {
    const eCfg = editConfig();
    if (eCfg?.text !== undefined) return eCfg.text;
    return nodeToText(props.children);
  };

  effect(() => {
    const cur = editing();
    if (cur && !prevEditing) {
      editClosed = false;
      clearBlurTimer();
      draft.set(getPlainText());
    }
    prevEditing = cur;
  });

  const startEdit = () => {
    if (props.disabled) return;
    editClosed = false;
    clearBlurTimer();
    draft.set(getPlainText());
    setEditing(true);
    editConfig()?.onStart?.();
  };

  const commitEdit = () => {
    clearBlurTimer();
    if (editClosed || !editing()) return;
    editClosed = true;
    const val = draft();
    setEditing(false);
    editConfig()?.onChange?.(val);
    editConfig()?.onEnd?.();
    if (editConfig()?.editing !== undefined) {
      resetClosedTimer = setTimeout(() => {
        resetClosedTimer = null;
        editClosed = false;
      }, 60);
    }
  };

  const cancelEdit = () => {
    clearBlurTimer();
    if (editClosed || !editing()) return;
    editClosed = true;
    setEditing(false);
    editConfig()?.onCancel?.();
    if (editConfig()?.editing !== undefined) {
      resetClosedTimer = setTimeout(() => {
        resetClosedTimer = null;
        editClosed = false;
      }, 60);
    }
  };

  const scheduleBlurCommit = () => {
    clearBlurTimer();
    blurTimer = setTimeout(() => {
      blurTimer = null;
      commitEdit();
    }, 50);
  };

  const handleCopy = async (e?: PressEvent) => {
    if (props.disabled) return;
    const cCfg = copyConfig();
    if (!cCfg) return;
    let text = "";
    if (typeof cCfg.text === "function") {
      text = await cCfg.text();
    } else if (cCfg.text !== undefined) {
      text = cCfg.text;
    } else {
      text = nodeToText(props.children);
    }
    Clipboard.writeText(text).catch(() => {});
    copied.set(true);
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => copied.set(false), 3000);
    cCfg.onCopy?.(e);
    props.onCopy?.(e);
  };

  const handleExpandToggle = (e?: PressEvent) => {
    if (props.disabled) return;
    const next = !expanded();
    setExpanded(next);
    ellipsisConfig()?.onExpand?.(e, { expanded: next });
    props.onExpand?.(next, e);
  };

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const headingMetrics = computed<{ fontSize: number; lineHeight: number; marginBottom: number } | null>(() => {
    if (props.kind !== "title") return null;
    const t = token();
    switch (props.level ?? 1) {
      case 1: return { fontSize: t.fontSizeHeading1, lineHeight: Math.round(t.fontSizeHeading1 * t.lineHeightHeading1), marginBottom: Math.round(t.fontSizeHeading1 * 0.5) };
      case 2: return { fontSize: t.fontSizeHeading2, lineHeight: Math.round(t.fontSizeHeading2 * t.lineHeightHeading2), marginBottom: Math.round(t.fontSizeHeading2 * 0.5) };
      case 3: return { fontSize: t.fontSizeHeading3, lineHeight: Math.round(t.fontSizeHeading3 * t.lineHeightHeading3), marginBottom: Math.round(t.fontSizeHeading3 * 0.5) };
      case 4: return { fontSize: t.fontSizeHeading4, lineHeight: Math.round(t.fontSizeHeading4 * t.lineHeightHeading4), marginBottom: Math.round(t.fontSizeHeading4 * 0.5) };
      case 5: return { fontSize: t.fontSizeHeading5, lineHeight: Math.round(t.fontSizeHeading5 * t.lineHeightHeading5), marginBottom: Math.round(t.fontSizeHeading5 * 0.5) };
    }
  });

  const textStyle = computed<TextStyle>(() => {
    const t = token();
    let color = props.kind === "title" ? t.colorTextHeading : t.colorText;
    if (props.kind === "link") color = t.colorLink;
    if (props.type === "secondary") color = t.colorTextDescription;
    else if (props.type === "success") color = t.colorSuccess;
    else if (props.type === "warning") color = t.colorWarning;
    else if (props.type === "danger") color = t.colorError;
    if (props.disabled) color = t.colorTextDisabled;

    const decorations: string[] = [];
    if (props.underline) decorations.push("underline");
    if (props.delete) decorations.push("line-through");

    const h = headingMetrics();
    const isCode = Boolean(props.code);
    const isKbd = Boolean(props.keyboard);
    const isMark = Boolean(props.mark);

    const style: TextStyle = {
      color,
      fontSize: h ? h.fontSize : isKbd ? Math.max(12, Math.round(t.fontSize * 0.9)) : isCode ? Math.max(11, Math.round(t.fontSize * 0.85)) : t.fontSize,
      lineHeight: h ? h.lineHeight : Math.round(t.fontSize * t.lineHeight),
      fontWeight: h ? t.fontWeightStrong : props.strong ? t.fontWeightStrong : 400,
      fontStyle: props.italic ? "italic" : "normal",
      fontFamily: isCode || isKbd ? t.fontFamilyCode : undefined,
      textDecorationLine:
        decorations.length === 0
          ? "none"
          : (decorations.join(" ") as TextStyle["textDecorationLine"]),
      backgroundColor: isMark
        ? (t["gold-3"] ?? (t.isDark ? "#594214" : "#ffe58f"))
        : isKbd
          ? (t.isDark ? "rgba(255,255,255,0.06)" : "rgba(150,150,150,0.06)")
          : isCode
            ? (t.isDark ? "rgba(255,255,255,0.08)" : "rgba(150,150,150,0.1)")
            : undefined,
      borderWidth: isCode || isKbd ? t.lineWidth : 0,
      borderBottomWidth: isKbd ? t.lineWidth + 1 : isCode ? t.lineWidth : 0,
      borderColor: isCode || isKbd ? (t.isDark ? "rgba(255,255,255,0.16)" : "rgba(100,100,100,0.2)") : undefined,
      borderRadius: isCode || isKbd ? 3 : undefined,
      paddingHorizontal: isCode || isKbd ? 5 : undefined,
      paddingVertical: isCode || isKbd ? 1 : undefined,
      marginBottom: h ? h.marginBottom : props.kind === "paragraph" ? t.fontSize : undefined,
      cursor: props.kind === "link" && !props.disabled ? "pointer" : undefined,
      transitionProperty: props.kind === "link" ? "color" : undefined,
      transitionDuration: props.kind === "link" ? motionDuration(t, 300) : undefined,
    };

    const elCfg = ellipsisConfig();
    if (elCfg && !expanded()) {
      style.numberOfLines = elCfg.rows ?? 1;
      style.textOverflow = "ellipsis";
    }

    return style;
  });

  const hasInteractiveActions = computed(() => {
    const eCfg = editConfig();
    const elCfg = ellipsisConfig();
    const hasEditIcon = Boolean(eCfg && (!eCfg.triggerType || eCfg.triggerType.includes("icon")));
    const hasExpand = Boolean(elCfg?.expandable);
    return Boolean(copyConfig() || hasEditIcon || hasExpand);
  });

  const handleTextPress = (e: PressEvent) => {
    if (props.disabled) return;
    const eCfg = editConfig();
    if (eCfg && eCfg.triggerType?.includes("text")) {
      startEdit();
    }
    props.onClick?.(e);
    props.onPress?.(e);
    if (props.kind === "link" && props.href) {
      openUrl(props.href).catch(() => {});
    }
  };

  const linkHoverStyle = computed<TextStyle>(() => {
    if (props.kind !== "link" || props.disabled) return {};
    const t = token();
    const color =
      props.type === "danger"
        ? t.colorErrorHover
        : props.type === "warning"
          ? t.colorWarningHover
          : props.type === "success"
            ? t.colorSuccessHover
            : t.colorLinkHover;
    const hoverDeco = ((t as Record<string, unknown>).linkHoverDecoration as TextStyle["textDecorationLine"] | undefined) ?? "none";
    return {
      color,
      textDecorationLine: hoverDeco,
    };
  });

  const actionFocusStyle = () => ({
    outlineWidth: 2,
    outlineOffset: 1,
    outlineColor: token().colorPrimaryBorder,
    outlineStyle: "solid" as const,
  });

  const renderActions = () => {
    const t = token();
    const cCfg = copyConfig();
    const eCfg = editConfig();
    const elCfg = ellipsisConfig();
    const loc = locale().Text;
    const actionNodes: JSX.Element[] = [];
    const dis = Boolean(props.disabled);
    const actionColor = () => (dis ? t.colorTextDisabled : t.colorLink);

    if (elCfg?.expandable) {
      const canCollapse = elCfg.expandable === "collapsible";
      if (!expanded() || canCollapse) {
        const sym = elCfg.symbol;
        const label =
          typeof sym === "function"
            ? sym(expanded())
            : !isEmptyNode(sym)
              ? sym
              : expanded()
                ? loc.collapse
                : loc.expand;
        actionNodes.push(
          <View
            role="button"
            focusable={!dis}
            focusVisibleStyle={actionFocusStyle()}
            accessibilityLabel={typeof label === "string" ? label : expanded() ? loc.collapse : loc.expand}
            accessibilityState={{ disabled: dis }}
            class={sem().classes.action}
            onPress={handleExpandToggle}
            onKeyDown={dis ? undefined : (e) => { if (e.key === "Enter" || e.key === " ") handleExpandToggle(); }}
            style={mergeStyles(
              { cursor: dis ? "not-allowed" : "pointer", opacity: dis ? 0.45 : 1, borderRadius: t.borderRadiusXS },
              sem().styles.action as StyleProp<ViewStyle>,
            )}
          >
            {renderTintedNode(label, actionColor, { color: actionColor(), fontSize: t.fontSize })}
          </View>,
        );
      }
    }

    if (eCfg && (!eCfg.triggerType || eCfg.triggerType.includes("icon"))) {
      actionNodes.push(
        <View
          role="button"
          focusable={!dis}
          focusVisibleStyle={actionFocusStyle()}
          accessibilityLabel={typeof eCfg.tooltip === "string" ? eCfg.tooltip : loc.edit}
          accessibilityState={{ disabled: dis }}
          class={sem().classes.action}
          tooltip={eCfg.tooltip === false ? undefined : (eCfg.tooltip ?? loc.edit)}
          onPress={startEdit}
          onKeyDown={dis ? undefined : (e) => { if (e.key === "Enter" || e.key === " ") startEdit(); }}
          style={mergeStyles(
            { cursor: dis ? "not-allowed" : "pointer", opacity: dis ? 0.45 : 1, padding: 2, borderRadius: t.borderRadiusXS },
            sem().styles.action as StyleProp<ViewStyle>,
          )}
        >
          {!isEmptyNode(eCfg.icon)
            ? renderTintedNode(eCfg.icon, actionColor, { color: actionColor(), fontSize: 14 })
            : <Edit size={14} color={actionColor()} />}
        </View>,
      );
    }

    if (cCfg) {
      const isCopied = copied();
      const customIcons = Array.isArray(cCfg.icon) ? cCfg.icon : cCfg.icon ? [cCfg.icon, undefined] : undefined;
      const customTooltips =
        cCfg.tooltips === false
          ? [undefined, undefined]
          : Array.isArray(cCfg.tooltips)
            ? cCfg.tooltips
            : cCfg.tooltips !== undefined
              ? [cCfg.tooltips, loc.copied]
              : [loc.copy, loc.copied];
      const copyIconColor = () => (dis ? t.colorTextDisabled : isCopied ? t.colorSuccess : t.colorLink);
      const copyLabel = isCopied ? customTooltips[1] : customTooltips[0];
      actionNodes.push(
        <View
          role="button"
          focusable={!dis}
          focusVisibleStyle={actionFocusStyle()}
          accessibilityLabel={typeof copyLabel === "string" ? copyLabel : isCopied ? loc.copied : loc.copy}
          accessibilityState={{ disabled: dis }}
          class={sem().classes.action}
          tooltip={copyLabel}
          onPress={handleCopy}
          onKeyDown={dis ? undefined : (e) => { if (e.key === "Enter" || e.key === " ") void handleCopy(); }}
          style={mergeStyles(
            { cursor: dis ? "not-allowed" : "pointer", opacity: dis ? 0.45 : 1, padding: 2, borderRadius: t.borderRadiusXS },
            sem().styles.action as StyleProp<ViewStyle>,
          )}
        >
          {isCopied
            ? !isEmptyNode(customIcons?.[1])
              ? renderTintedNode(customIcons![1], copyIconColor, { color: copyIconColor(), fontSize: 14 })
              : <Check size={14} color={copyIconColor()} />
            : !isEmptyNode(customIcons?.[0])
              ? renderTintedNode(customIcons![0], copyIconColor, { color: copyIconColor(), fontSize: 14 })
              : <Copy size={14} color={copyIconColor()} />}
        </View>,
      );
    }

    if (actionNodes.length === 0) return null;
    return (
      <View
        class={sem().classes.actions}
        style={mergeStyles(
          { flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 0 },
          sem().styles.actions as StyleProp<ViewStyle>,
        )}
      >
        {actionNodes}
      </View>
    );
  };

  return (
    <If
      when={!editing()}
      else={
        <View
          testID={props.testID}
          class={cx(props.rootClass, props.class, sem().classes.root)}
          style={{ flexDirection: "row", alignItems: "center", gap: 6, width: "100%" }}
        >
          <BaseInput
            autoFocus
            value={draft()}
            multiline={Boolean(editConfig()?.autoSize)}
            maxLength={editConfig()?.maxLength}
            onChange={(e) => {
              draft.set(e.value);
            }}
            onKeyPress={(e) => {
              if (e.key === "Escape") cancelEdit();
            }}
            onBlur={scheduleBlurCommit}
            onSubmit={commitEdit}
            style={mergeStyles(
              {
                flex: 1,
                minHeight: token().controlHeightSM,
                paddingHorizontal: 8,
                paddingVertical: 4,
                fontSize: token().fontSize,
                color: token().colorText,
                backgroundColor: token().colorBgContainer,
                borderWidth: token().lineWidth,
                borderColor: token().colorPrimary,
                borderRadius: token().borderRadiusSM,
              },
              sem().styles.textarea as StyleProp<TextStyle>,
            )}
          />
          <If when={editConfig()?.enterIcon !== null}>
            <View
              role="button"
              focusable
              focusVisibleStyle={actionFocusStyle()}
              accessibilityLabel="Confirm edit"
              onPress={commitEdit}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") commitEdit(); }}
              style={{ padding: 4, cursor: "pointer", borderRadius: token().borderRadiusXS }}
            >
              {!isEmptyNode(editConfig()?.enterIcon)
                ? renderTintedNode(editConfig()?.enterIcon, () => token().colorPrimary, { color: token().colorPrimary, fontSize: 14 })
                : <Enter size={14} color={token().colorPrimary} />}
            </View>
          </If>
          <View
            role="button"
            focusable
            focusVisibleStyle={actionFocusStyle()}
            accessibilityLabel="Cancel edit"
            onPressDown={() => cancelEdit()}
            onPress={cancelEdit}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") cancelEdit(); }}
            style={{ padding: 4, cursor: "pointer", borderRadius: token().borderRadiusXS }}
          >
            <Close size={14} color={token().colorTextSecondary} />
          </View>
        </View>
      }
    >
      {() => (
        <If
          when={hasInteractiveActions()}
          else={(() => {
            const clickable =
              props.kind === "link" ||
              Boolean(props.onClick || props.onPress) ||
              Boolean(editConfig()?.triggerType?.includes("text"));
            const node = (
              <Text
                class={cx(props.rootClass, props.class, sem().classes.root)}
                testID={props.testID}
                role={props.kind === "title" ? "header" : props.kind === "link" ? "link" : undefined}
                accessibilityLevel={props.kind === "title" ? (props.level ?? 1) : undefined}
                disabled={props.disabled}
                focusable={clickable && !props.disabled ? true : undefined}
                focusVisibleStyle={clickable && !props.disabled ? actionFocusStyle() : undefined}
                hoverStyle={linkHoverStyle()}
                onKeyDown={
                  !props.disabled && editConfig()?.triggerType?.includes("text")
                    ? (e) => { if (e.key === "Enter" || e.key === " ") startEdit(); }
                    : undefined
                }
                onPress={clickable ? handleTextPress : undefined}
                style={mergeStyles(textStyle(), sem().styles.root as StyleProp<TextStyle>, props.style)}
              >
                {props.children}
                <If when={ellipsisConfig()?.suffix}>{ellipsisConfig()?.suffix}</If>
              </Text>
            );
            const renderEllipsisTooltip = () => {
              const tt = ellipsisConfig()?.tooltip;
              if (!tt) return node;
              if (tt === true) {
                return <Tooltip title={nodeToText(props.children)}>{node}</Tooltip>;
              }
              if (typeof tt === "object" && tt !== null && !Array.isArray(tt) && "title" in tt) {
                return <Tooltip {...(tt as TooltipProps)}>{node}</Tooltip>;
              }
              return <Tooltip title={tt as JSX.Element}>{node}</Tooltip>;
            };
            return (
              <If when={Boolean(ellipsisConfig()?.tooltip && !expanded())} else={node}>
                {renderEllipsisTooltip}
              </If>
            );
          })()}
        >
          {() => {
            const clickable =
              props.kind === "link" ||
              Boolean(props.onClick || props.onPress) ||
              Boolean(editConfig()?.triggerType?.includes("text"));
            const textNode = (
              <Text
                role={props.kind === "title" ? "header" : props.kind === "link" ? "link" : undefined}
                accessibilityLevel={props.kind === "title" ? (props.level ?? 1) : undefined}
                disabled={props.disabled}
                focusable={clickable && !props.disabled ? true : undefined}
                focusVisibleStyle={clickable && !props.disabled ? actionFocusStyle() : undefined}
                hoverStyle={linkHoverStyle()}
                onKeyDown={
                  !props.disabled && editConfig()?.triggerType?.includes("text")
                    ? (e) => { if (e.key === "Enter" || e.key === " ") startEdit(); }
                    : undefined
                }
                onPress={clickable ? handleTextPress : undefined}
                style={mergeStyles(
                  textStyle(),
                  { marginBottom: 0, flexShrink: 1 },
                  sem().styles.root as StyleProp<TextStyle>,
                  props.style,
                )}
              >
                {props.children}
                <If when={ellipsisConfig()?.suffix}>{ellipsisConfig()?.suffix}</If>
              </Text>
            );
            const renderEllipsisTooltip = () => {
              const tt = ellipsisConfig()?.tooltip;
              if (!tt) return textNode;
              if (tt === true) {
                return <Tooltip title={nodeToText(props.children)}>{textNode}</Tooltip>;
              }
              if (typeof tt === "object" && tt !== null && !Array.isArray(tt) && "title" in tt) {
                return <Tooltip {...(tt as TooltipProps)}>{textNode}</Tooltip>;
              }
              return <Tooltip title={tt as JSX.Element}>{textNode}</Tooltip>;
            };
            return (
              <View
                class={cx(props.rootClass, props.class, sem().classes.root)}
                testID={props.testID}
                style={{
                  flexDirection: props.actions?.placement === "start" ? "row-reverse" : "row",
                  alignItems: props.kind === "paragraph" && !expanded() ? "flex-end" : "center",
                  gap: 4,
                  maxWidth: "100%",
                  marginBottom: headingMetrics()?.marginBottom ?? (props.kind === "paragraph" ? token().fontSize : undefined),
                }}
              >
                <If when={Boolean(ellipsisConfig()?.tooltip && !expanded())} else={textNode}>
                  {renderEllipsisTooltip}
                </If>
                {renderActions()}
              </View>
            );
          }}
        </If>
      )}
    </If>
  );
}

export function TypographyText(props: TypographyTextProps): JSX.Element {
  return <TypographyBase {...props} kind="text" />;
}

export function TypographyTitle(props: TypographyTitleProps): JSX.Element {
  return <TypographyBase {...props} kind="title" />;
}

export function TypographyParagraph(props: TypographyParagraphProps): JSX.Element {
  return <TypographyBase {...props} kind="paragraph" />;
}

export function TypographyLink(props: TypographyLinkProps): JSX.Element {
  return <TypographyBase {...props} kind="link" href={props.href} target={props.target} />;
}

export const Typography = Object.assign(TypographyComponent, {
  Text: TypographyText,
  Title: TypographyTitle,
  Paragraph: TypographyParagraph,
  Link: TypographyLink,
});

export default Typography;
