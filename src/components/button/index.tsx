import { cleanup, computed, effect, openUrl, signal, Text, View } from "nsh";
import type { JSX, MouseEvent as NshMouseEvent, PressEvent, StyleProp, TextStyle, ViewStyle } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { genUid, isEmptyNode, renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken, type GlobalToken, type PresetColorKey } from "../../theme";
import { TriggerActionContext } from "../_internal/TriggerContext";
import { normalizeSize, useConfig, type SizeType } from "../config-provider";
import { FormActionsContext } from "../form/context";
import { Icon, IconColorContext } from "../icon";
import { SpaceCompactContext, type SpaceCompactPosition } from "../space/context";

export type ButtonType = "default" | "primary" | "dashed" | "link" | "text";
export type LegacyButtonType = ButtonType | "danger";
export type ButtonShape = "default" | "circle" | "round" | "square";
export type ButtonHTMLType = "submit" | "button" | "reset";
export type ButtonVariantType = "outlined" | "dashed" | "solid" | "filled" | "text" | "link";
export type ButtonColorType = "default" | "primary" | "danger" | PresetColorKey;

export type ButtonSemanticName = "root" | "icon" | "content";

export interface ButtonSemanticClassNames {
  root?: string;
  icon?: string;
  content?: string;
}

export interface ButtonSemanticStyles {
  root?: StyleProp<ViewStyle>;
  icon?: StyleProp<ViewStyle>;
  content?: StyleProp<TextStyle>;
}

export type ButtonClassNamesType = SemanticClassNamesType<BaseButtonProps, ButtonSemanticName>;
export type ButtonStylesType = SemanticStylesType<BaseButtonProps, ButtonSemanticName, ViewStyle | TextStyle>;

export interface ButtonLoadingConfig {
  delay?: number;
  icon?: JSX.Element | (() => JSX.Element);
}

export interface BaseButtonProps {
  type?: ButtonType;
  color?: ButtonColorType;
  variant?: ButtonVariantType;
  icon?: JSX.Element;
  iconPlacement?: "start" | "end";
  /** @deprecated Alias for `iconPlacement` */
  iconPosition?: "start" | "end";
  shape?: ButtonShape;
  size?: SizeType;
  disabled?: boolean;
  loading?: boolean | ButtonLoadingConfig;
  ghost?: boolean;
  danger?: boolean;
  block?: boolean;
  autoFocus?: boolean;
  classes?: ButtonClassNamesType;
  styles?: ButtonStylesType;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
  tooltip?: JSX.Element;
  children?: JSX.Element;
}

export interface ButtonProps extends BaseButtonProps {
  href?: string;
  htmlType?: ButtonHTMLType;
  target?: "_self" | "_blank" | "_parent" | "_top" | string;
  autoInsertSpace?: boolean;
  onClick?: (e?: PressEvent) => void;
  onPress?: (e?: PressEvent) => void;
  onMouseEnter?: (e: NshMouseEvent) => void;
  onMouseLeave?: (e: NshMouseEvent) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

const CJK_TWO_CHAR_RE = /^[\u4e00-\u9fa5]{2}$/;

export function isTwoCNChar(str: string): boolean {
  return CJK_TWO_CHAR_RE.test(str);
}

export function isUnBorderedButtonVariant(type?: ButtonVariantType): type is "link" | "text" {
  return type === "link" || type === "text";
}

export function convertLegacyProps(type?: LegacyButtonType): Pick<BaseButtonProps, "danger" | "type"> {
  if (type === "danger") {
    return { danger: true };
  }
  return { type };
}

interface ColorPaletteSet {
  base: string;
  hover: string;
  active: string;
  bg: string;
  bgHover: string;
  bgActive: string;
  border: string;
  borderHover: string;
  text: string;
  textHover: string;
  textActive: string;
}

function getColorSet(color: ButtonColorType, t: GlobalToken): ColorPaletteSet {
  if (color === "primary") {
    return {
      base: t.colorPrimary,
      hover: t.colorPrimaryHover,
      active: t.colorPrimaryActive,
      bg: t.colorPrimaryBg,
      bgHover: t.colorPrimaryBgHover,
      bgActive: t.colorPrimaryBorder,
      border: t.colorPrimary,
      borderHover: t.colorPrimaryHover,
      text: t.colorPrimary,
      textHover: t.colorPrimaryHover,
      textActive: t.colorPrimaryActive,
    };
  }
  if (color === "danger") {
    return {
      base: t.colorError,
      hover: t.colorErrorHover,
      active: t.colorErrorActive,
      bg: t.colorErrorBg,
      bgHover: t.colorErrorBgFilledHover || t.colorErrorBgHover,
      bgActive: t.colorErrorBgActive,
      border: t.colorError,
      borderHover: t.colorErrorHover,
      text: t.colorError,
      textHover: t.colorErrorHover,
      textActive: t.colorErrorActive,
    };
  }
  if (color === "default") {
    return {
      base: t.colorBgSolid,
      hover: t.colorBgSolidHover,
      active: t.colorBgSolidActive,
      bg: t.colorFillTertiary,
      bgHover: t.colorFillSecondary,
      bgActive: t.colorFill,
      border: t.colorBorder,
      borderHover: t.colorPrimaryHover,
      text: t.colorText,
      textHover: t.colorPrimaryHover,
      textActive: t.colorPrimaryActive,
    };
  }
  const base = t[`${color}-6`] ?? t[color] ?? t.colorPrimary;
  const hover = t[`${color}Hover`] ?? t[`${color}-5`] ?? base;
  const active = t[`${color}Active`] ?? t[`${color}-7`] ?? base;
  const bg = t[`${color}-1`] ?? t.colorFillTertiary;
  const bgHover = t[`${color}-2`] ?? t.colorFillSecondary;
  const bgActive = t[`${color}-3`] ?? t.colorFill;
  return {
    base,
    hover,
    active,
    bg,
    bgHover,
    bgActive,
    border: base,
    borderHover: hover,
    text: base,
    textHover: hover,
    textActive: active,
  };
}

interface ResolvedButtonVisual {
  bg: string;
  bgHover: string;
  bgActive: string;
  border: string;
  borderHover: string;
  borderActive: string;
  borderStyle: "solid" | "dashed" | "none";
  borderWidth: number;
  text: string;
  textHover: string;
  textActive: string;
  shadow: string | undefined;
}

function resolveVisual(
  color: ButtonColorType,
  variant: ButtonVariantType,
  ghost: boolean,
  disabled: boolean,
  t: GlobalToken,
): ResolvedButtonVisual {
  const c = getColorSet(color, t);
  const unbordered = isUnBorderedButtonVariant(variant);
  const isDefault = color === "default";

  if (disabled) {
    if (unbordered) {
      return {
        bg: "transparent",
        bgHover: "transparent",
        bgActive: "transparent",
        border: "transparent",
        borderHover: "transparent",
        borderActive: "transparent",
        borderStyle: "none",
        borderWidth: 0,
        text: t.colorTextDisabled,
        textHover: t.colorTextDisabled,
        textActive: t.colorTextDisabled,
        shadow: undefined,
      };
    }
    if (ghost) {
      return {
        bg: "transparent",
        bgHover: "transparent",
        bgActive: "transparent",
        border: t.colorBorderDisabled,
        borderHover: t.colorBorderDisabled,
        borderActive: t.colorBorderDisabled,
        borderStyle: variant === "dashed" ? "dashed" : "solid",
        borderWidth: t.lineWidth,
        text: t.colorTextDisabled,
        textHover: t.colorTextDisabled,
        textActive: t.colorTextDisabled,
        shadow: undefined,
      };
    }
    return {
      bg: t.colorBgContainerDisabled,
      bgHover: t.colorBgContainerDisabled,
      bgActive: t.colorBgContainerDisabled,
      border: t.colorBorderDisabled,
      borderHover: t.colorBorderDisabled,
      borderActive: t.colorBorderDisabled,
      borderStyle: variant === "dashed" ? "dashed" : "solid",
      borderWidth: t.lineWidth,
      text: t.colorTextDisabled,
      textHover: t.colorTextDisabled,
      textActive: t.colorTextDisabled,
      shadow: undefined,
    };
  }

  if (variant === "solid") {
    if (ghost) {
      const ghostText = isDefault ? t.colorWhite : c.base;
      const ghostBorder = isDefault ? t.colorWhite : c.border;
      return {
        bg: "transparent",
        bgHover: "transparent",
        bgActive: "transparent",
        border: ghostBorder,
        borderHover: isDefault ? t.colorWhite : c.hover,
        borderActive: isDefault ? t.colorWhite : c.active,
        borderStyle: "solid",
        borderWidth: t.lineWidth,
        text: ghostText,
        textHover: isDefault ? t.colorWhite : c.hover,
        textActive: isDefault ? t.colorWhite : c.active,
        shadow: undefined,
      };
    }
    const solidText = isDefault ? t.colorBgContainer : t.colorTextLightSolid;
    return {
      bg: c.base,
      bgHover: c.hover,
      bgActive: c.active,
      border: "transparent",
      borderHover: "transparent",
      borderActive: "transparent",
      borderStyle: "solid",
      borderWidth: 0,
      text: solidText,
      textHover: solidText,
      textActive: solidText,
      shadow: color === "primary"
        ? (t.isDark ? "0 2px 0 rgba(0, 60, 180, 0.2)" : "0 2px 0 rgba(5, 145, 255, 0.1)")
        : color === "danger"
          ? "0 2px 0 rgba(255, 38, 5, 0.06)"
          : "0 2px 0 rgba(0, 0, 0, 0.04)",
    };
  }

  if (variant === "outlined" || variant === "dashed") {
    const borderStyle = variant === "dashed" ? "dashed" : "solid";
    if (ghost) {
      const ghostColor = isDefault ? t.colorWhite : c.base;
      return {
        bg: "transparent",
        bgHover: "transparent",
        bgActive: "transparent",
        border: ghostColor,
        borderHover: isDefault ? t.colorPrimaryHover : c.hover,
        borderActive: isDefault ? t.colorPrimaryActive : c.active,
        borderStyle,
        borderWidth: t.lineWidth,
        text: ghostColor,
        textHover: isDefault ? t.colorPrimaryHover : c.hover,
        textActive: isDefault ? t.colorPrimaryActive : c.active,
        shadow: undefined,
      };
    }
    return {
      bg: t.colorBgContainer,
      bgHover: t.colorBgContainer,
      bgActive: t.colorBgContainer,
      border: isDefault ? t.colorBorder : c.border,
      borderHover: isDefault ? t.colorPrimaryHover : c.hover,
      borderActive: isDefault ? t.colorPrimaryActive : c.active,
      borderStyle,
      borderWidth: t.lineWidth,
      text: isDefault ? t.colorText : c.text,
      textHover: isDefault ? t.colorPrimaryHover : c.textHover,
      textActive: isDefault ? t.colorPrimaryActive : c.textActive,
      shadow: t.isDark ? undefined : "0 2px 0 rgba(0, 0, 0, 0.02)",
    };
  }

  if (variant === "filled") {
    return {
      bg: c.bg,
      bgHover: c.bgHover,
      bgActive: c.bgActive,
      border: "transparent",
      borderHover: "transparent",
      borderActive: "transparent",
      borderStyle: "none",
      borderWidth: 0,
      text: isDefault ? t.colorText : c.text,
      textHover: isDefault ? t.colorText : c.textHover,
      textActive: isDefault ? t.colorText : c.textActive,
      shadow: undefined,
    };
  }

  if (variant === "text") {
    return {
      bg: "transparent",
      bgHover: isDefault ? t.colorBgTextHover : c.bg,
      bgActive: isDefault ? t.colorBgTextActive : c.bgHover,
      border: "transparent",
      borderHover: "transparent",
      borderActive: "transparent",
      borderStyle: "none",
      borderWidth: 0,
      text: isDefault ? t.colorText : c.text,
      textHover: isDefault ? t.colorText : c.textHover,
      textActive: isDefault ? t.colorText : c.textActive,
      shadow: undefined,
    };
  }

  // link
  return {
    bg: "transparent",
    bgHover: "transparent",
    bgActive: "transparent",
    border: "transparent",
    borderHover: "transparent",
    borderActive: "transparent",
    borderStyle: "none",
    borderWidth: 0,
    text: color === "primary" ? t.colorLink : isDefault ? t.colorLink : c.text,
    textHover: color === "primary" ? t.colorLinkHover : isDefault ? t.colorLinkHover : c.textHover,
    textActive: color === "primary" ? t.colorLinkActive : isDefault ? t.colorLinkActive : c.textActive,
    shadow: undefined,
  };
}

export function Button(props: ButtonProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const compact = SpaceCompactContext();
  const compactId = genUid("btn");
  const triggerCtx = TriggerActionContext();
  const formActions = FormActionsContext();

  if (compact?.register) {
    const unregister = compact.register(compactId);
    cleanup(unregister);
  }

  const compactPos = computed<SpaceCompactPosition | null>(() => {
    if (!compact) return null;
    if (compact.getPosition) return compact.getPosition(compactId);
    return {
      index: compact.isFirstItem() ? 0 : 1,
      total: compact.isFirstItem() && compact.isLastItem() ? 1 : 2,
      isFirst: compact.isFirstItem(),
      isLast: compact.isLastItem(),
    };
  });

  const hovered = signal(false);
  const pressed = signal(false);

  const loadingDelay = computed<number>(() => {
    const l = props.loading;
    if (typeof l === "object" && l !== null && typeof l.delay === "number" && l.delay > 0) {
      return l.delay;
    }
    return 0;
  });

  const innerLoading = signal<boolean>(Boolean(props.loading) && loadingDelay() <= 0);

  effect(() => {
    const raw = props.loading;
    if (!raw) {
      innerLoading.set(false);
      return;
    }
    const delay = typeof raw === "object" && typeof raw.delay === "number" ? raw.delay : 0;
    if (delay <= 0) {
      innerLoading.set(true);
      return;
    }
    const timer = setTimeout(() => {
      innerLoading.set(true);
    }, delay);
    cleanup(() => clearTimeout(timer));
  });

  const isDisabled = computed(() => Boolean(props.disabled) || cfg.componentDisabled());
  const isBlockedPress = computed(() => isDisabled() || innerLoading());

  const resolvedVariant = computed<ButtonVariantType>(() => {
    if (props.variant) return props.variant;
    if (props.type === "primary") return "solid";
    if (props.type === "dashed") return "dashed";
    if (props.type === "link") return "link";
    if (props.type === "text") return "text";
    return "outlined";
  });

  const resolvedColor = computed<ButtonColorType>(() => {
    if (props.color) return props.color;
    if (props.danger) return "danger";
    if (props.type === "primary" || props.type === "link") return "primary";
    return "default";
  });

  const mergedSize = computed(() =>
    normalizeSize(props.size ?? compact?.compactSize() ?? cfg.componentSize()),
  );

  const shape = computed<ButtonShape>(() => props.shape ?? "default");
  const iconPlacement = computed<"start" | "end">(
    () => props.iconPlacement ?? props.iconPosition ?? "start",
  );

  const hasContent = computed(() => !isEmptyNode(props.children));
  const isIconOnly = computed(() => !hasContent() && (!isEmptyNode(props.icon) || innerLoading()));

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const visual = computed(() =>
    resolveVisual(resolvedColor(), resolvedVariant(), Boolean(props.ghost), isDisabled(), token()),
  );

  const metrics = computed(() => {
    const t = token();
    const s = mergedSize();
    if (s === "small") {
      return {
        height: t.controlHeightSM,
        paddingHorizontal: resolvedVariant() === "link" || resolvedVariant() === "text" ? 4 : 7,
        fontSize: t.fontSize,
        borderRadius: t.borderRadiusSM,
        iconSize: 14,
        gap: 6,
      };
    }
    if (s === "large") {
      return {
        height: t.controlHeightLG,
        paddingHorizontal: resolvedVariant() === "link" || resolvedVariant() === "text" ? 8 : 15,
        fontSize: t.fontSizeLG,
        borderRadius: t.borderRadiusLG,
        iconSize: 16,
        gap: 8,
      };
    }
    return {
      height: t.controlHeight,
      paddingHorizontal: resolvedVariant() === "link" || resolvedVariant() === "text" ? 6 : 15,
      fontSize: t.fontSize,
      borderRadius: t.borderRadius,
      iconSize: 14,
      gap: 8,
    };
  });

  const radiusStyle = computed<ViewStyle>(() => {
    const m = metrics();
    const sh = shape();
    const baseRadius = sh === "circle" || sh === "round" ? m.height / 2 : m.borderRadius;
    const p = compactPos();
    if (!p) return { borderRadius: baseRadius };
    const isVert = compact?.compactDirection() === "vertical";
    if (isVert) {
      return {
        borderTopLeftRadius: p.isFirst ? baseRadius : 0,
        borderTopRightRadius: p.isFirst ? baseRadius : 0,
        borderBottomLeftRadius: p.isLast ? baseRadius : 0,
        borderBottomRightRadius: p.isLast ? baseRadius : 0,
        marginTop: p.isFirst ? 0 : -visual().borderWidth,
      };
    }
    return {
      borderTopLeftRadius: p.isFirst ? baseRadius : 0,
      borderBottomLeftRadius: p.isFirst ? baseRadius : 0,
      borderTopRightRadius: p.isLast ? baseRadius : 0,
      borderBottomRightRadius: p.isLast ? baseRadius : 0,
      marginLeft: p.isFirst ? 0 : -visual().borderWidth,
    };
  });

  const activeTextColor = computed(() => {
    const v = visual();
    if (isDisabled()) return v.text;
    if (pressed()) return v.textActive;
    if (hovered()) return v.textHover;
    return v.text;
  });

  const shouldInsertSpace = computed(() => {
    if (props.autoInsertSpace !== undefined) return props.autoInsertSpace;
    const globalBtn = cfg.components().button;
    return globalBtn?.autoInsertSpace !== false;
  });

  const renderedChildren = () => {
    const ch = props.children;
    if (isEmptyNode(ch)) return null;
    const textStyle = mergeStyles<TextStyle>(
      {
        fontSize: metrics().fontSize,
        color: activeTextColor(),
        fontWeight: 400,
        lineHeight: Math.round(metrics().fontSize * 1.35),
      },
      sem().styles.content as StyleProp<TextStyle>,
    );
    if (typeof ch === "string" && shouldInsertSpace() && isTwoCNChar(ch) && !isIconOnly()) {
      return (
        <Text class={sem().classes.content} style={textStyle}>
          {`${ch[0]} ${ch[1]}`}
        </Text>
      );
    }
    return renderNode(ch, textStyle, sem().classes.content);
  };

  const renderedIcon = () => {
    const l = props.loading;
    if (innerLoading()) {
      if (typeof l === "object" && l?.icon !== undefined) {
        return (
          <View class={sem().classes.icon} style={mergeStyles({ alignItems: "center", justifyContent: "center" }, sem().styles.icon as StyleProp<ViewStyle>)}>
            {typeof l.icon === "function" ? l.icon() : l.icon}
          </View>
        );
      }
      return (
        <View class={sem().classes.icon} style={mergeStyles({ alignItems: "center", justifyContent: "center" }, sem().styles.icon as StyleProp<ViewStyle>)}>
          <Icon name="loading" spin size={metrics().iconSize} color={activeTextColor()} />
        </View>
      );
    }
    if (!isEmptyNode(props.icon)) {
      return (
        <View class={sem().classes.icon} style={mergeStyles({ alignItems: "center", justifyContent: "center" }, sem().styles.icon as StyleProp<ViewStyle>)}>
          {renderNode(props.icon, { fontSize: metrics().iconSize, color: activeTextColor() })}
        </View>
      );
    }
    return null;
  };

  const handlePress = (e?: PressEvent) => {
    if (isBlockedPress()) return;
    if (props.href) {
      openUrl(props.href).catch(() => {});
    }
    props.onClick?.(e);
    props.onPress?.(e);
    triggerCtx.onTriggerPress?.();
    if (props.htmlType === "submit") {
      formActions?.submit();
    } else if (props.htmlType === "reset") {
      formActions?.resetFields();
    }
  };

  const rootStyle = computed<ViewStyle>(() => {
    const m = metrics();
    const v = visual();
    const sh = shape();
    const iconOnly = isIconOnly();
    const isCircleOrSquare = sh === "circle" || sh === "square";
    const isFixedSquare = iconOnly || sh === "square";
    const p = compactPos();
    const elevatedZ = p && (hovered() || pressed()) ? 2 : undefined;
    return {
      display: "flex",
      flexDirection: iconPlacement() === "end" ? "row-reverse" : "row",
      alignItems: "center",
      justifyContent: "center",
      gap: iconOnly ? 0 : m.gap,
      height: m.height,
      width: props.block ? "100%" : isFixedSquare ? m.height : undefined,
      minWidth: iconOnly || isCircleOrSquare ? m.height : undefined,
      paddingHorizontal: isFixedSquare ? 0 : sh === "circle" ? Math.round(m.height / 4) : m.paddingHorizontal,
      backgroundColor: v.bg,
      borderWidth: v.borderWidth,
      borderColor: v.border,
      borderStyle: v.borderStyle === "none" ? "solid" : v.borderStyle,
      boxShadow: v.shadow,
      opacity: innerLoading() ? token().opacityLoading : 1,
      cursor: isDisabled() ? "not-allowed" : innerLoading() ? "default" : "pointer",
      flexShrink: props.block ? 1 : 0,
      zIndex: elevatedZ,
      transitionProperty: "all",
      transitionDuration: 150,
      transitionTimingFunction: "ease-out",
      ...radiusStyle(),
    };
  });

  const hoverStyle = computed<ViewStyle>(() => {
    if (isBlockedPress()) return {};
    const v = visual();
    return {
      backgroundColor: v.bgHover,
      borderColor: v.borderHover,
    };
  });

  const activeStyle = computed<ViewStyle>(() => {
    if (isBlockedPress()) return {};
    const v = visual();
    return {
      backgroundColor: v.bgActive,
      borderColor: v.borderActive,
    };
  });

  return (
    <BaseButton
      disabled={isDisabled()}
      busy={innerLoading()}
      role={props.href ? "link" : "button"}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityHint={props.accessibilityHint}
      testID={props.testID}
      tooltip={props.tooltip}
      class={cx(props.rootClass, props.class, sem().classes.root)}
      style={mergeStyles(rootStyle(), sem().styles.root as StyleProp<ViewStyle>, props.style)}
      hoverStyle={hoverStyle()}
      activeStyle={activeStyle()}
      focusVisibleStyle={{
        outlineWidth: 2,
        outlineOffset: 1,
        outlineColor: token().colorPrimaryBorder,
        outlineStyle: "solid",
      }}
      disabledStyle={{
        cursor: "not-allowed",
      }}
      onPress={handlePress}
      onPressDown={() => pressed.set(true)}
      onPressUp={() => pressed.set(false)}
      onMouseEnter={(e) => {
        hovered.set(true);
        props.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        hovered.set(false);
        pressed.set(false);
        props.onMouseLeave?.(e);
      }}
    >
      <IconColorContext.Provider value={() => activeTextColor()}>
        {renderedIcon()}
        {renderedChildren()}
      </IconColorContext.Provider>
    </BaseButton>
  );
}

export default Button;
