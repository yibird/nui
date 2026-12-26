import { openUrl, signal, Text, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import { ANTD_PRESET_COLOR_HEX, type AntdPresetColorKey } from "../_utils/color";
import { useMergedState } from "../_hooks";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useConfig } from "../config-provider";
import { Icon, IconColorContext } from "../icon";
import { getAlphaColor, parseColorToRgb, useToken } from "../../theme";

export type TagStatusColor = "success" | "processing" | "error" | "warning" | "default";
export type TagColor = AntdPresetColorKey | `${AntdPresetColorKey}-inverse` | TagStatusColor | (string & {});
export type TagVariant = "filled" | "solid" | "outlined";

export type TagSemanticName = "root" | "icon" | "content" | "close";
export type TagSemanticClassNames = Partial<Record<TagSemanticName, string>>;
export type TagSemanticStyles = Partial<Record<TagSemanticName, StyleProp<ViewStyle>>>;

export interface TagCloseEvent {
  defaultPrevented: boolean;
  preventDefault: () => void;
  stopPropagation: () => void;
}

export interface TagClosableConfig {
  closeIcon?: JSX.Element;
  disabled?: boolean;
  onClose?: (ev: TagCloseEvent) => void;
  accessibilityLabel?: string;
}

export interface TagProps {
  color?: TagColor;
  closable?: boolean | TagClosableConfig;
  closeIcon?: JSX.Element;
  icon?: JSX.Element;
  onClick?: () => void;
  onClose?: (ev: TagCloseEvent) => void;
  href?: string;
  target?: string;
  disabled?: boolean;
  bordered?: boolean;
  variant?: TagVariant;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<TagProps, TagSemanticName>;
  styles?: SemanticStylesType<TagProps, TagSemanticName>;
  testID?: string;
  children?: JSX.Element;
}

export interface TagRef {
  nativeElement?: unknown;
}

const PRESET_SET = new Set<string>(Object.keys(ANTD_PRESET_COLOR_HEX));
const STATUS_SET = new Set<string>(["success", "processing", "error", "warning", "default"]);

function isDarkColor(color: string): boolean {
  const rgb = parseColorToRgb(color);
  const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return lum < 0.62;
}

function resolveTagColors(
  color: string | undefined,
  variant: TagVariant,
  bordered: boolean,
  token: Record<string, unknown>,
  isDark: boolean,
): { bg: string; fg: string; borderColor: string; borderWidth: number } {
  const colorBorder = String(token.colorBorder ?? "#d9d9d9");
  const colorText = String(token.colorText ?? "rgba(0,0,0,0.88)");
  const colorFillTertiary = String(token.colorFillTertiary ?? "rgba(0,0,0,0.04)");

  if (!color || color === "default") {
    if (variant === "solid") {
      return {
        bg: isDark ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.65)",
        fg: "#ffffff",
        borderColor: "transparent",
        borderWidth: 0,
      };
    }
    return {
      bg: variant === "filled" ? colorFillTertiary : String(token.colorFillQuaternary ?? "rgba(0,0,0,0.02)"),
      fg: colorText,
      borderColor: bordered && variant === "outlined" ? colorBorder : "transparent",
      borderWidth: bordered && variant === "outlined" ? 1 : 0,
    };
  }

  // Preset inverse colors (e.g. "red-inverse")
  if (color.endsWith("-inverse")) {
    const baseKey = color.slice(0, -8);
    if (PRESET_SET.has(baseKey)) {
      const hex = String(token[`${baseKey}6`] ?? ANTD_PRESET_COLOR_HEX[baseKey as AntdPresetColorKey]);
      return {
        bg: hex,
        fg: isDarkColor(hex) ? "#ffffff" : "rgba(0,0,0,0.88)",
        borderColor: "transparent",
        borderWidth: 0,
      };
    }
  }

  // Status colors
  if (STATUS_SET.has(color)) {
    const map: Record<string, [string, string, string]> = {
      success: [
        String(token.colorSuccessBg ?? "#f6ffed"),
        String(token.colorSuccessText ?? token.colorSuccess ?? "#52c41a"),
        String(token.colorSuccessBorder ?? "#b7eb8f"),
      ],
      processing: [
        String(token.colorInfoBg ?? token.colorPrimaryBg ?? "#e6f4ff"),
        String(token.colorInfoText ?? token.colorPrimary ?? "#1677ff"),
        String(token.colorInfoBorder ?? token.colorPrimaryBorder ?? "#91caff"),
      ],
      error: [
        String(token.colorErrorBg ?? "#fff2f0"),
        String(token.colorErrorText ?? token.colorError ?? "#ff4d4f"),
        String(token.colorErrorBorder ?? "#ffccc7"),
      ],
      warning: [
        String(token.colorWarningBg ?? "#fffbe6"),
        String(token.colorWarningText ?? token.colorWarning ?? "#faad14"),
        String(token.colorWarningBorder ?? "#ffe58f"),
      ],
    };
    const solidMap: Record<string, string> = {
      success: String(token.colorSuccess ?? "#52c41a"),
      processing: String(token.colorInfo ?? token.colorPrimary ?? "#1677ff"),
      error: String(token.colorError ?? "#ff4d4f"),
      warning: String(token.colorWarning ?? "#faad14"),
    };
    if (variant === "solid") {
      const hex = solidMap[color];
      return {
        bg: hex,
        fg: isDarkColor(hex) ? "#ffffff" : "rgba(0,0,0,0.88)",
        borderColor: "transparent",
        borderWidth: 0,
      };
    }
    const [bg, fg, border] = map[color];
    return {
      bg,
      fg,
      borderColor: bordered && variant === "outlined" ? border : "transparent",
      borderWidth: bordered && variant === "outlined" ? 1 : 0,
    };
  }

  // 13 preset colors
  if (PRESET_SET.has(color)) {
    const baseHex = String(token[`${color}6`] ?? ANTD_PRESET_COLOR_HEX[color as AntdPresetColorKey]);
    if (variant === "solid") {
      return {
        bg: baseHex,
        fg: isDarkColor(baseHex) ? "#ffffff" : "rgba(0,0,0,0.88)",
        borderColor: "transparent",
        borderWidth: 0,
      };
    }
    const bg = String(token[`${color}1`] ?? getAlphaColor(baseHex, isDark ? 0.18 : 0.1));
    const fg = String(token[`${color}${isDark ? 6 : 7}`] ?? baseHex);
    const border = String(token[`${color}3`] ?? getAlphaColor(baseHex, 0.35));
    return {
      bg,
      fg,
      borderColor: bordered && variant === "outlined" ? border : "transparent",
      borderWidth: bordered && variant === "outlined" ? 1 : 0,
    };
  }

  // Custom color string (hex / rgb / named)
  if (variant === "outlined") {
    return {
      bg: getAlphaColor(color, 0.08),
      fg: color,
      borderColor: bordered ? getAlphaColor(color, 0.45) : "transparent",
      borderWidth: bordered ? 1 : 0,
    };
  }
  if (variant === "filled") {
    return {
      bg: getAlphaColor(color, 0.14),
      fg: color,
      borderColor: "transparent",
      borderWidth: 0,
    };
  }
  return {
    bg: color,
    fg: isDarkColor(color) ? "#ffffff" : "rgba(0,0,0,0.88)",
    borderColor: "transparent",
    borderWidth: 0,
  };
}

function TagComponent(props: TagProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const closed = signal(false);

  const semantic = () => resolveSemantic(props, props.classes, props.styles);
  const closableCfg = (): TagClosableConfig | null => {
    if (!props.closable) return null;
    return typeof props.closable === "object" ? props.closable : {};
  };

  const resolvedVariant = (): TagVariant => {
    if (props.variant) return props.variant;
    if (props.bordered === false) return "filled";
    const c = props.color;
    if (c && (c.endsWith("-inverse") || (!PRESET_SET.has(c) && !STATUS_SET.has(c)))) {
      return "solid";
    }
    return "outlined";
  };

  const palette = () => {
    const t = token();
    return resolveTagColors(
      props.color,
      resolvedVariant(),
      props.bordered !== false,
      t as unknown as Record<string, unknown>,
      Boolean(t.isDark),
    );
  };

  const isDisabled = () => Boolean(props.disabled);
  const isCloseDisabled = () => isDisabled() || Boolean(closableCfg()?.disabled);

  const handleClose = () => {
    if (isCloseDisabled()) return;
    let prevented = false;
    const ev: TagCloseEvent = {
      get defaultPrevented() {
        return prevented;
      },
      preventDefault() {
        prevented = true;
      },
      stopPropagation() {},
    };
    closableCfg()?.onClose?.(ev);
    props.onClose?.(ev);
    if (!prevented) closed.set(true);
  };

  const handlePress = () => {
    if (isDisabled()) return;
    props.onClick?.();
    if (props.href) {
      openUrl(props.href).catch(() => {});
    }
  };

  const textStyle = (): TextStyle => ({
    fontSize: token().fontSizeSM,
    lineHeight: Math.round(token().fontSizeSM * token().lineHeightSM),
    color: isDisabled() ? token().colorTextDisabled : palette().fg,
  });

  const interactive = () => Boolean(!isDisabled() && (props.onClick || props.href));

  return (
    <If when={!closed()}>
      <View
        testID={props.testID}
        class={cx(props.rootClass, props.class, semantic().classes.root)}
        disabled={isDisabled()}
        onPress={interactive() ? handlePress : undefined}
        style={mergeStyles(
          {
            flexDirection: "row",
            alignItems: "center",
            width: "fit-content",
            gap: 4,
            paddingHorizontal: 7,
            paddingVertical: 1,
            borderRadius: token().borderRadiusSM,
            backgroundColor: isDisabled() ? token().colorBgContainerDisabled : palette().bg,
            borderColor: isDisabled() ? token().colorBorderDisabled : palette().borderColor,
            borderWidth: palette().borderWidth,
            opacity: isDisabled() ? 0.65 : 1,
            cursor: interactive() ? "pointer" : undefined,
          },
          semantic().styles.root,
          props.style,
        )}
      >
        <IconColorContext.Provider value={() => (isDisabled() ? token().colorTextDisabled : palette().fg)}>
          <If when={props.icon !== undefined && props.icon !== null && props.icon !== false}>
            <View
              class={semantic().classes.icon}
              style={mergeStyles(
                { flexDirection: "row", alignItems: "center", justifyContent: "center" },
                semantic().styles.icon,
              )}
            >
              {renderNode(props.icon, textStyle())}
            </View>
          </If>

          <View
            class={semantic().classes.content}
            style={mergeStyles({ flexDirection: "row", alignItems: "center" }, semantic().styles.content)}
          >
            {renderNode(props.children, textStyle())}
          </View>
        </IconColorContext.Provider>

        <If when={Boolean(closableCfg())}>
          <View
            class={semantic().classes.close}
            accessibilityLabel={closableCfg()?.accessibilityLabel ?? cfg.locale().global.close}
            onPress={isCloseDisabled() ? undefined : handleClose}
            style={mergeStyles(
              {
                marginLeft: 2,
                alignItems: "center",
                justifyContent: "center",
                opacity: isCloseDisabled() ? 0.45 : 0.72,
                cursor: isCloseDisabled() ? undefined : "pointer",
              },
              semantic().styles.close,
            )}
          >
            <If
              when={props.closeIcon !== undefined || closableCfg()?.closeIcon !== undefined}
              else={<Icon name="close" size={10} color={isDisabled() ? token().colorTextDisabled : palette().fg} />}
            >
              {renderNode(closableCfg()?.closeIcon ?? props.closeIcon, textStyle())}
            </If>
          </View>
        </If>
      </View>
    </If>
  );
}

export interface CheckableTagProps {
  checked?: boolean;
  icon?: JSX.Element;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  onClick?: () => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
}

export function CheckableTag(props: CheckableTagProps): JSX.Element {
  const { token } = useToken();
  const hovered = signal(false);

  const isDisabled = () => Boolean(props.disabled);
  const isChecked = () => Boolean(props.checked);

  const handlePress = () => {
    if (isDisabled()) return;
    props.onClick?.();
    props.onChange?.(!isChecked());
  };

  const fg = () => {
    if (isDisabled()) return token().colorTextDisabled;
    if (isChecked()) return token().colorTextLightSolid;
    return hovered() ? token().colorPrimary : token().colorText;
  };

  const textStyle = (): TextStyle => ({
    fontSize: token().fontSizeSM,
    lineHeight: Math.round(token().fontSizeSM * token().lineHeightSM),
    color: fg(),
  });

  return (
    <View
      testID={props.testID}
      role="checkbox"
      disabled={isDisabled()}
      accessibilityState={{ checked: isChecked(), disabled: isDisabled() }}
      class={cx(props.rootClass, props.class)}
      onPress={isDisabled() ? undefined : handlePress}
      onMouseEnter={() => {
        if (!isDisabled()) hovered.set(true);
      }}
      onMouseLeave={() => hovered.set(false)}
      hoverStyle={
        isDisabled()
          ? undefined
          : {
              backgroundColor: isChecked() ? token().colorPrimaryHover : "transparent",
            }
      }
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "center",
          width: "fit-content",
          gap: 4,
          paddingHorizontal: 8,
          paddingVertical: 2,
          borderRadius: token().borderRadiusSM,
          backgroundColor: isDisabled()
            ? isChecked()
              ? token().colorFillSecondary
              : "transparent"
            : isChecked()
              ? token().colorPrimary
              : "transparent",
          cursor: isDisabled() ? undefined : "pointer",
        },
        props.style,
      )}
    >
      <If when={props.icon !== undefined && props.icon !== null && props.icon !== false}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>{renderNode(props.icon, textStyle())}</View>
      </If>
      {renderNode(props.children, textStyle())}
    </View>
  );
}

export type CheckableTagValue = string | number;

export interface CheckableTagOption<V extends CheckableTagValue = CheckableTagValue> {
  value: V;
  label: JSX.Element;
  disabled?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
}

export type CheckableTagGroupSemanticName = "root" | "item";

export interface CheckableTagGroupProps<V extends CheckableTagValue = CheckableTagValue> {
  options?: Array<CheckableTagOption<V> | V>;
  value?: V | V[] | null;
  defaultValue?: V | V[] | null;
  multiple?: boolean;
  disabled?: boolean;
  onChange?: (value: V | V[] | null) => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: Partial<Record<CheckableTagGroupSemanticName, string>>;
  styles?: Partial<Record<CheckableTagGroupSemanticName, StyleProp<ViewStyle>>>;
}

export interface CheckableTagGroupRef {
  nativeElement?: unknown;
}

export function CheckableTagGroup<V extends CheckableTagValue = CheckableTagValue>(
  props: CheckableTagGroupProps<V>,
): JSX.Element {
  const [mergedValue, setMergedValue] = useMergedState<V | V[] | null>(
    () => (props.multiple ? ([] as V[]) : null),
    {
      value: () => props.value,
      defaultValue: () => props.defaultValue,
      onChange: (next) => props.onChange?.(next),
    },
  );

  const normalizedOptions = (): CheckableTagOption<V>[] =>
    (props.options ?? []).map((opt) =>
      typeof opt === "object" && opt !== null && "value" in opt
        ? (opt as CheckableTagOption<V>)
        : { value: opt as V, label: <Text>{String(opt)}</Text> },
    );

  const isSelected = (val: V): boolean => {
    const cur = mergedValue();
    if (props.multiple) return Array.isArray(cur) && cur.includes(val);
    return cur === val;
  };

  const toggle = (val: V, checked: boolean) => {
    if (props.multiple) {
      const prev = Array.isArray(mergedValue()) ? (mergedValue() as V[]) : [];
      const next = checked ? (prev.includes(val) ? prev : [...prev, val]) : prev.filter((item) => item !== val);
      setMergedValue(next);
    } else {
      setMergedValue(checked ? val : null);
    }
  };

  return (
    <View
      class={cx(props.rootClass, props.class, props.classes?.root)}
      style={mergeStyles(
        {
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 8,
        },
        props.styles?.root,
        props.style,
      )}
    >
      <Each of={normalizedOptions()} key={(opt) => opt.value}>
        {(opt) => (
          <CheckableTag
            checked={isSelected(opt().value)}
            disabled={Boolean(props.disabled || opt().disabled)}
            class={cx(props.classes?.item, opt().class)}
            style={mergeStyles(props.styles?.item, opt().style)}
            onChange={(nextChecked) => toggle(opt().value, nextChecked)}
          >
            {opt().label}
          </CheckableTag>
        )}
      </Each>
    </View>
  );
}

export const Tag = Object.assign(TagComponent, {
  CheckableTag,
  CheckableTagGroup,
});

export default Tag;
