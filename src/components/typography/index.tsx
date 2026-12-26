import { cleanup, Clipboard, computed, openUrl, signal, Text, View } from "nsh";
import type { JSX, PressEvent, StyleProp, TextStyle, ViewStyle } from "nsh";
import { Input as BaseInput } from "nsh/base";
import { useMergedState } from "../_hooks";
import { isEmptyNode, nodeToText, renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useLocale } from "../config-provider";
import { Icon } from "../icon";

export type BaseType = "secondary" | "success" | "warning" | "danger";
export type TypographySemanticName = "root" | "actions" | "action" | "textarea";

export interface CopyConfig {
  text?: string | (() => string | Promise<string>);
  onCopy?: (e?: PressEvent) => void;
  icon?: JSX.Element | [JSX.Element, JSX.Element];
  tooltips?: JSX.Element | [JSX.Element, JSX.Element] | false;
  format?: "text/plain" | "text/html";
}

export interface EditConfig {
  text?: string;
  editing?: boolean;
  icon?: JSX.Element;
  tooltip?: JSX.Element;
  onStart?: () => void;
  onChange?: (value: string) => void;
  onCancel?: () => void;
  onEnd?: () => void;
  maxLength?: number;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  triggerType?: Array<"icon" | "text">;
  enterIcon?: JSX.Element | null;
}

export interface EllipsisConfig {
  rows?: number;
  expandable?: boolean | "collapsible";
  suffix?: string;
  symbol?: JSX.Element | ((expanded: boolean) => JSX.Element);
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpand?: (e: PressEvent | undefined, info: { expanded: boolean }) => void;
  onEllipsis?: (ellipsis: boolean) => void;
  tooltip?: JSX.Element;
}

export interface ActionsConfig {
  placement?: "start" | "end";
}

export interface TypographyProps {
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  id?: string;
  testID?: string;
  children?: JSX.Element;
}

export interface TypographyBlockProps {
  title?: string;
  editable?: boolean | EditConfig;
  copyable?: boolean | CopyConfig;
  type?: BaseType;
  disabled?: boolean;
  ellipsis?: boolean | EllipsisConfig;
  actions?: ActionsConfig;
  code?: boolean;
  mark?: boolean;
  underline?: boolean;
  delete?: boolean;
  strong?: boolean;
  keyboard?: boolean;
  italic?: boolean;
  classes?: SemanticClassNamesType<TypographyBlockProps, TypographySemanticName>;
  styles?: SemanticStylesType<TypographyBlockProps, TypographySemanticName, ViewStyle | TextStyle>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<TextStyle>;
  id?: string;
  testID?: string;
  onClick?: (e?: PressEvent) => void;
  onPress?: (e?: PressEvent) => void;
  onCopy?: (e?: PressEvent) => void;
  onExpand?: (expanded: boolean, e?: PressEvent) => void;
  children?: JSX.Element;
}

export type TypographyTextProps = TypographyBlockProps;

export interface TypographyTitleProps extends Omit<TypographyBlockProps, "strong"> {
  level?: 1 | 2 | 3 | 4 | 5;
}

export type TypographyParagraphProps = TypographyBlockProps;

export interface TypographyLinkProps extends TypographyBlockProps {
  href?: string;
  target?: string;
  rel?: string;
}

function TypographyComponent(props: TypographyProps): JSX.Element {
  const { token } = useToken();
  return (
    <View
      testID={props.testID}
      class={cx(props.rootClass, props.class)}
      style={mergeStyles(
        {
          flexDirection: "column",
          gap: 4,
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

  const getPlainText = (): string => {
    const eCfg = editConfig();
    if (eCfg?.text !== undefined) return eCfg.text;
    return nodeToText(props.children);
  };

  const startEdit = () => {
    if (props.disabled) return;
    draft.set(getPlainText());
    setEditing(true);
    editConfig()?.onStart?.();
  };

  const commitEdit = () => {
    const val = draft();
    setEditing(false);
    editConfig()?.onChange?.(val);
    editConfig()?.onEnd?.();
  };

  const cancelEdit = () => {
    setEditing(false);
    editConfig()?.onCancel?.();
  };

  const handleCopy = async (e?: PressEvent) => {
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
      case 1: return { fontSize: t.fontSizeHeading1, lineHeight: Math.round(t.fontSizeHeading1 * t.lineHeightHeading1), marginBottom: 19 };
      case 2: return { fontSize: t.fontSizeHeading2, lineHeight: Math.round(t.fontSizeHeading2 * t.lineHeightHeading2), marginBottom: 15 };
      case 3: return { fontSize: t.fontSizeHeading3, lineHeight: Math.round(t.fontSizeHeading3 * t.lineHeightHeading3), marginBottom: 12 };
      case 4: return { fontSize: t.fontSizeHeading4, lineHeight: Math.round(t.fontSizeHeading4 * t.lineHeightHeading4), marginBottom: 10 };
      case 5: return { fontSize: t.fontSizeHeading5, lineHeight: Math.round(t.fontSizeHeading5 * t.lineHeightHeading5), marginBottom: 8 };
    }
  });

  const textStyle = computed<TextStyle>(() => {
    const t = token();
    let color = t.colorText;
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
      fontSize: h ? h.fontSize : isCode || isKbd ? Math.max(11, Math.round(t.fontSize * 0.85)) : t.fontSize,
      lineHeight: h ? h.lineHeight : Math.round(t.fontSize * t.lineHeight),
      fontWeight: h ? t.fontWeightStrong : props.strong ? t.fontWeightStrong : 400,
      fontStyle: props.italic ? "italic" : "normal",
      fontFamily: isCode || isKbd ? t.fontFamilyCode : undefined,
      textDecorationLine:
        decorations.length === 0
          ? "none"
          : (decorations.join(" ") as TextStyle["textDecorationLine"]),
      backgroundColor: isMark
        ? (t.isDark ? "#876800" : "#ffe58f")
        : isCode || isKbd
          ? (t.isDark ? "rgba(255,255,255,0.08)" : "rgba(150,150,150,0.1)")
          : undefined,
      borderWidth: isCode || isKbd ? t.lineWidth : 0,
      borderBottomWidth: isKbd ? t.lineWidth + 1 : isCode ? t.lineWidth : 0,
      borderColor: isCode || isKbd ? (t.isDark ? "rgba(255,255,255,0.16)" : "rgba(100,100,100,0.2)") : undefined,
      borderRadius: isCode || isKbd ? t.borderRadiusSM : undefined,
      paddingHorizontal: isCode || isKbd ? 5 : undefined,
      paddingVertical: isCode || isKbd ? 1 : undefined,
      marginBottom: h ? h.marginBottom : props.kind === "paragraph" ? t.margin : undefined,
      cursor: props.kind === "link" && !props.disabled ? "pointer" : undefined,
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
    if (props.kind === "link" && props.href) {
      openUrl(props.href).catch(() => {});
    }
    const eCfg = editConfig();
    if (eCfg && eCfg.triggerType?.includes("text")) {
      startEdit();
    }
    props.onClick?.(e);
    props.onPress?.(e);
  };

  const linkHoverStyle = computed<TextStyle>(() => {
    if (props.kind !== "link" || props.disabled) return {};
    return {
      color: token().colorLinkHover,
      textDecorationLine: "underline",
    };
  });

  const renderActions = () => {
    const t = token();
    const cCfg = copyConfig();
    const eCfg = editConfig();
    const elCfg = ellipsisConfig();
    const loc = locale().Text;
    const actionNodes: JSX.Element[] = [];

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
            class={sem().classes.action}
            onPress={handleExpandToggle}
            style={mergeStyles({ cursor: "pointer" }, sem().styles.action as StyleProp<ViewStyle>)}
          >
            {renderNode(label, { color: t.colorLink, fontSize: t.fontSize })}
          </View>,
        );
      }
    }

    if (eCfg && (!eCfg.triggerType || eCfg.triggerType.includes("icon"))) {
      actionNodes.push(
        <View
          role="button"
          accessibilityLabel={typeof eCfg.tooltip === "string" ? eCfg.tooltip : loc.edit}
          class={sem().classes.action}
          tooltip={eCfg.tooltip ?? loc.edit}
          onPress={startEdit}
          style={mergeStyles({ cursor: "pointer", padding: 2 }, sem().styles.action as StyleProp<ViewStyle>)}
        >
          {!isEmptyNode(eCfg.icon)
            ? renderNode(eCfg.icon, { color: t.colorLink, fontSize: 14 })
            : <Icon name="edit" size={14} color={t.colorLink} />}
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
      actionNodes.push(
        <View
          role="button"
          class={sem().classes.action}
          tooltip={isCopied ? customTooltips[1] : customTooltips[0]}
          onPress={handleCopy}
          style={mergeStyles({ cursor: "pointer", padding: 2 }, sem().styles.action as StyleProp<ViewStyle>)}
        >
          {isCopied
            ? !isEmptyNode(customIcons?.[1])
              ? renderNode(customIcons![1], { color: t.colorSuccess, fontSize: 14 })
              : <Icon name="check" size={14} color={t.colorSuccess} />
            : !isEmptyNode(customIcons?.[0])
              ? renderNode(customIcons![0], { color: t.colorLink, fontSize: 14 })
              : <Icon name="copy" size={14} color={t.colorLink} />}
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
              editConfig()?.onChange?.(e.value);
            }}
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
              onPress={commitEdit}
              style={{ padding: 4, cursor: "pointer" }}
            >
              {!isEmptyNode(editConfig()?.enterIcon)
                ? renderNode(editConfig()?.enterIcon, { color: token().colorPrimary, fontSize: 14 })
                : <Icon name="enter" size={14} color={token().colorPrimary} />}
            </View>
          </If>
          <View role="button" onPress={cancelEdit} style={{ padding: 4, cursor: "pointer" }}>
            <Icon name="close" size={14} color={token().colorTextSecondary} />
          </View>
        </View>
      }
    >
      {() => (
        <If
          when={hasInteractiveActions()}
          else={
            <Text
              class={cx(props.rootClass, props.class, sem().classes.root)}
              testID={props.testID}
              role={props.kind === "title" ? "header" : props.kind === "link" ? "link" : undefined}
              accessibilityLevel={props.kind === "title" ? (props.level ?? 1) : undefined}
              disabled={props.disabled}
              hoverStyle={linkHoverStyle()}
              onPress={
                props.kind === "link" || props.onClick || props.onPress || Boolean(editConfig()?.triggerType?.includes("text"))
                  ? handleTextPress
                  : undefined
              }
              style={mergeStyles(textStyle(), sem().styles.root as StyleProp<TextStyle>, props.style)}
            >
              {props.children}
              <If when={ellipsisConfig()?.suffix}>{ellipsisConfig()?.suffix}</If>
            </Text>
          }
        >
          {() => (
            <View
              class={cx(props.rootClass, props.class, sem().classes.root)}
              testID={props.testID}
              style={{
                flexDirection: props.actions?.placement === "start" ? "row-reverse" : "row",
                alignItems: props.kind === "paragraph" && !expanded() ? "flex-end" : "center",
                gap: 4,
                maxWidth: "100%",
                marginBottom: headingMetrics()?.marginBottom ?? (props.kind === "paragraph" ? token().margin : undefined),
              }}
            >
              <Text
                role={props.kind === "title" ? "header" : props.kind === "link" ? "link" : undefined}
                accessibilityLevel={props.kind === "title" ? (props.level ?? 1) : undefined}
                disabled={props.disabled}
                hoverStyle={linkHoverStyle()}
                onPress={
                  props.kind === "link" || props.onClick || props.onPress || Boolean(editConfig()?.triggerType?.includes("text"))
                    ? handleTextPress
                    : undefined
                }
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
              {renderActions()}
            </View>
          )}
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
