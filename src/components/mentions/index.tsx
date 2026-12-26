import { Input as BaseInput } from "nsh/base";
import { Scroll, Text, View, computed, signal } from "nsh";
import type { Bounds, InputRef, InputStyle, JSX, StyleProp, ViewRef, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { PopupOverlay } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, useLocale, type SizeType, type VariantType } from "../config-provider";
import { useFormItemInputContext, type ValidateStatus } from "../form/context";
import { Icon } from "../icon";

export interface MentionsOptionProps {
  value: string;
  label?: JSX.Element;
  content?: JSX.Element;
  disabled?: boolean;
  key?: string | number;
  [k: string]: unknown;
}

export interface MentionsConfig {
  prefix?: string | string[];
  split?: string;
}

export interface MentionsEntity {
  prefix: string;
  value: string;
}

export type MentionSemanticName = "root" | "textarea" | "popup" | "suffix";

export interface MentionsProps {
  options?: MentionsOptionProps[];
  prefix?: string | string[];
  split?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  rows?: number;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  allowClear?: boolean | { clearIcon?: JSX.Element };
  disabled?: boolean;
  readonly?: boolean;
  loading?: boolean;
  size?: SizeType;
  variant?: VariantType;
  /** @deprecated Use `variant` instead. */
  bordered?: boolean;
  status?: "" | "error" | "warning" | ValidateStatus;
  placement?: "top" | "bottom";
  notFoundContent?: JSX.Element;
  filterOption?: false | ((input: string, option: MentionsOptionProps) => boolean);
  labelRender?: (ctx: { option: MentionsOptionProps; index: number }) => JSX.Element;
  popupRender?: (menu: JSX.Element) => JSX.Element;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<MentionsProps, MentionSemanticName>;
  styles?: SemanticStylesType<MentionsProps, MentionSemanticName, ViewStyle>;
  onChange?: (value: string) => void;
  onSelect?: (option: MentionsOptionProps, prefix: string) => void;
  onSearch?: (text: string, prefix: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onClear?: () => void;
  children?: JSX.Element;
}

function getPrefixes(prefix?: string | string[]): string[] {
  if (!prefix) return ["@"];
  return Array.isArray(prefix) ? prefix : [prefix];
}

function detectMentionTrigger(
  text: string,
  cursor: number,
  prefixes: string[],
  split: string,
): { prefix: string; query: string; startIndex: number } | null {
  const before = text.slice(0, cursor);
  let best: { prefix: string; query: string; startIndex: number } | null = null;

  for (const p of prefixes) {
    const idx = before.lastIndexOf(p);
    if (idx === -1) continue;
    // Must be at start of text or preceded by whitespace / split char
    const prevChar = idx > 0 ? before[idx - 1] : "";
    const validBoundary = idx === 0 || /\s/.test(prevChar) || (split.length > 0 && before.slice(Math.max(0, idx - split.length), idx) === split);
    if (!validBoundary) continue;
    const query = before.slice(idx + p.length);
    if (/\s/.test(query) || (split.length > 0 && query.includes(split))) continue;
    if (!best || idx > best.startIndex) {
      best = { prefix: p, query, startIndex: idx };
    }
  }
  return best;
}

export function getMentions(value: string, config?: MentionsConfig): MentionsEntity[] {
  const prefixes = getPrefixes(config?.prefix);
  const split = config?.split ?? " ";
  const result: MentionsEntity[] = [];
  if (!value) return result;
  const escaped = prefixes.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const splitEsc = split ? split.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : "\\s";
  const re = new RegExp(`(?:^|\\s|${splitEsc})(${escaped})([^\\s${splitEsc}]+)`, "g");
  let match: RegExpExecArray | null;
  while ((match = re.exec(value)) !== null) {
    result.push({ prefix: match[1], value: match[2] });
  }
  return result;
}

/** Declarative option placeholder for API parity with `<Mentions.Option>`. */
export function MentionsOption(_props: MentionsOptionProps): JSX.Element {
  return null;
}

function MentionsComponent(props: MentionsProps): JSX.Element {
  const { token } = useToken();
  const config = useConfig();
  const locale = useLocale();
  const formCtx = useFormItemInputContext();

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const prefixes = computed(() => getPrefixes(props.prefix));
  const split = () => props.split ?? " ";
  const mergedSize = () => normalizeSize(props.size ?? config.componentSize());
  const mergedDisabled = () => Boolean(props.disabled ?? config.componentDisabled());
  const mergedVariant = (): VariantType => {
    if (props.variant) return props.variant;
    if (props.bordered === false) return "borderless";
    return config.variant() ?? "outlined";
  };
  const mergedStatus = (): ValidateStatus => (props.status ? props.status : formCtx.status());

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [mergedValue, setMergedValue] = useMergedState<string>("", {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return fv === undefined || fv === null ? "" : String(fv);
      }
      return undefined;
    },
    defaultValue: () => props.defaultValue,
  });

  const cursorPos = signal(0);
  const caretBounds = signal<Bounds | null>(null);
  const focused = signal(false);
  const hovered = signal(false);
  const measuring = signal(false);
  const activePrefix = signal("@");
  const activeQuery = signal("");
  const triggerStart = signal(-1);
  let containerRef: ViewRef | null = null;
  let inputRef: InputRef | null = null;

  const filteredOptions = computed<MentionsOptionProps[]>(() => {
    const list = props.options ?? [];
    const q = activeQuery().toLowerCase();
    if (!q || props.filterOption === false) return list;
    return list.filter((opt) => {
      if (typeof props.filterOption === "function") {
        return props.filterOption(activeQuery(), opt);
      }
      const lbl = typeof opt.label === "string" ? opt.label : opt.value;
      return lbl.toLowerCase().includes(q) || opt.value.toLowerCase().includes(q);
    });
  });

  const evaluateTrigger = (text: string, cursor: number) => {
    const hit = detectMentionTrigger(text, cursor, prefixes(), split());
    if (hit) {
      measuring.set(true);
      activePrefix.set(hit.prefix);
      activeQuery.set(hit.query);
      triggerStart.set(hit.startIndex);
      props.onSearch?.(hit.query, hit.prefix);
    } else {
      measuring.set(false);
      activeQuery.set("");
      triggerStart.set(-1);
    }
  };

  const handleSelectOption = (opt: MentionsOptionProps) => {
    if (opt.disabled) return;
    const text = mergedValue();
    const start = triggerStart();
    const cur = cursorPos();
    if (start < 0) return;
    const inserted = `${activePrefix()}${opt.value}${split()}`;
    const next = text.slice(0, start) + inserted + text.slice(cur);
    const nextCursor = start + inserted.length;
    setMergedValue(next);
    props.onChange?.(next);
    formCtx.onFieldChange?.(next);
    props.onSelect?.(opt, activePrefix());
    measuring.set(false);
    activeQuery.set("");
    triggerStart.set(-1);
    cursorPos.set(nextCursor);
    queueMicrotask(() => {
      inputRef?.focus();
      inputRef?.setSelection(nextCursor, nextCursor);
    });
  };

  const rows = () => {
    if (props.rows) return Math.max(1, props.rows);
    if (typeof props.autoSize === "object" && props.autoSize.minRows) return props.autoSize.minRows;
    return 1;
  };
  const minHeight = () => {
    const baseLine = mergedSize() === "small" ? 24 : mergedSize() === "large" ? 40 : 32;
    return Math.max(baseLine, rows() * 22 + 10);
  };
  const fontSize = () => (mergedSize() === "large" ? token().fontSizeLG : token().fontSize);

  const canClear = () => Boolean(props.allowClear && !mergedDisabled() && mergedValue().length > 0);

  const borderColor = () => {
    const st = mergedStatus();
    if (mergedVariant() === "borderless") return "transparent";
    if (st === "error") return token().colorError;
    if (st === "warning") return token().colorWarning;
    if (focused()) return token().colorPrimary;
    if (hovered() && !mergedDisabled()) return token().colorPrimaryHover;
    if (mergedVariant() === "filled") return "transparent";
    return token().colorBorder;
  };

  const bgColor = () => {
    if (mergedDisabled()) return token().colorBgContainerDisabled;
    if (mergedVariant() === "filled") return hovered() ? token().colorFillSecondary : token().colorFillTertiary;
    if (mergedVariant() === "borderless" || mergedVariant() === "underlined") return "transparent";
    return token().colorBgContainer;
  };

  const popupAnchor = () => {
    const cb = caretBounds();
    if (cb && cb.size.width >= 0 && (cb.origin.x > 0 || cb.origin.y > 0)) {
      return { x: cb.origin.x, y: cb.origin.y + cb.size.height };
    }
    return containerRef;
  };

  const renderMenu = () => {
    const menu = (
      <View
        class={semantic().classes.popup}
        style={mergeStyles(
          {
            minWidth: 160,
            maxHeight: 216,
            backgroundColor: token().colorBgElevated,
            borderRadius: token().borderRadiusLG,
            boxShadow: token().boxShadowSecondary,
            borderWidth: 1,
            borderStyle: "solid",
            borderColor: token().colorBorderSecondary,
            overflow: "hidden",
          },
          semantic().styles.popup,
        )}
      >
        <If
          when={!props.loading}
          else={
            <View style={{ padding: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Icon name="loading" size={14} color={token().colorPrimary} spin />
              <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>Loading...</Text>
            </View>
          }
        >
          <Scroll style={{ maxHeight: 216, paddingVertical: 4 }}>
            <If
              when={filteredOptions().length > 0}
              else={
                <View style={{ padding: 12, alignItems: "center" }}>
                  {props.notFoundContent !== undefined
                    ? renderNode(props.notFoundContent, { fontSize: token().fontSizeSM, color: token().colorTextDescription })
                    : (
                      <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextDescription }}>
                        {locale().Empty.description}
                      </Text>
                    )}
                </View>
              }
            >
              <Each of={filteredOptions()} key={(opt) => String(opt.key ?? opt.value)}>
                {(opt, idx) => (
                  <View
                    onPress={() => handleSelectOption(opt())}
                    hoverStyle={opt().disabled ? undefined : { backgroundColor: token().controlItemBgHover }}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      minHeight: 32,
                      justifyContent: "center",
                      opacity: opt().disabled ? 0.5 : 1,
                      cursor: opt().disabled ? "not-allowed" : "pointer",
                    }}
                  >
                    {props.labelRender
                      ? renderNode(props.labelRender({ option: opt(), index: idx() }), { fontSize: token().fontSize, color: token().colorText })
                      : renderNode(opt().label ?? opt().content ?? opt().value, {
                          fontSize: token().fontSize,
                          color: opt().disabled ? token().colorTextDisabled : token().colorText,
                        })}
                  </View>
                )}
              </Each>
            </If>
          </Scroll>
        </If>
      </View>
    );
    return props.popupRender ? props.popupRender(menu) : menu;
  };

  return (
    <View
      ref={(r) => {
        containerRef = r;
      }}
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: rows() > 1 ? "flex-start" : "center",
          minHeight: minHeight(),
          borderRadius: mergedVariant() === "underlined" ? 0 : token().borderRadius,
          backgroundColor: bgColor(),
          borderWidth: mergedVariant() === "underlined" ? 0 : 1,
          borderBottomWidth: mergedVariant() === "borderless" ? 0 : 1,
          borderStyle: "solid",
          borderColor: borderColor(),
          position: "relative",
        },
        props.style,
        semantic().styles.root,
      )}
    >
      <BaseInput
        ref={(r) => {
          inputRef = r;
        }}
        class={semantic().classes.textarea}
        value={mergedValue()}
        placeholder={props.placeholder}
        multiline={rows() > 1 || Boolean(props.autoSize)}
        disabled={mergedDisabled()}
        readonly={props.readonly}
        onFocus={() => {
          focused.set(true);
          props.onFocus?.();
        }}
        onBlur={() => {
          focused.set(false);
          props.onBlur?.();
          formCtx.onFieldBlur?.();
          setTimeout(() => measuring.set(false), 120);
        }}
        onSelectionChange={(e) => {
          cursorPos.set(e.end);
          evaluateTrigger(mergedValue(), e.end);
        }}
        onCaretMove={(e) => {
          caretBounds.set(e.pageBounds);
        }}
        onChange={(e) => {
          const val = e.value;
          const prevLen = mergedValue().length;
          const nextCursor = Math.min(val.length, Math.max(0, cursorPos() + (val.length - prevLen)));
          setMergedValue(val);
          props.onChange?.(val);
          formCtx.onFieldChange?.(val);
          cursorPos.set(nextCursor);
          evaluateTrigger(val, nextCursor === 0 && val.length > 0 ? val.length : nextCursor);
        }}
        style={mergeStyles(
          {
            flex: 1,
            minHeight: minHeight(),
            paddingHorizontal: 11,
            paddingVertical: rows() > 1 ? 6 : 4,
            fontSize: fontSize(),
            color: mergedDisabled() ? token().colorTextDisabled : token().colorText,
            backgroundColor: "transparent",
          } as InputStyle,
          semantic().styles.textarea as StyleProp<InputStyle>,
        )}
      />

      <If when={canClear()}>
        <View
          class={semantic().classes.suffix}
          onPress={() => {
            setMergedValue("");
            props.onChange?.("");
            formCtx.onFieldChange?.("");
            props.onClear?.();
            measuring.set(false);
          }}
          style={mergeStyles(
            { paddingRight: 8, paddingTop: rows() > 1 ? 8 : 0, cursor: "pointer" },
            semantic().styles.suffix,
          )}
        >
          {(typeof props.allowClear === "object" && props.allowClear.clearIcon) || (
            <Icon name="close-circle-filled" size={14} color={token().colorTextQuaternary} />
          )}
        </View>
      </If>

      <PopupOverlay
        open={measuring()}
        anchor={popupAnchor()}
        placement={props.placement === "top" ? "topLeft" : "bottomLeft"}
        onPressOutside={() => measuring.set(false)}
        onCancel={() => measuring.set(false)}
      >
        {renderMenu()}
      </PopupOverlay>
    </View>
  );
}

export const Mentions = Object.assign(MentionsComponent, {
  Option: MentionsOption,
  getMentions,
});

export default Mentions;
