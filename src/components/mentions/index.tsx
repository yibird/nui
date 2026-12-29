import { Input as BaseInput } from "nsh/base";
import { batch, Scroll, Text, View, cleanup, computed, signal } from "nsh";
import type { Bounds, InputRef, InputStyle, JSX, StyleProp, ViewRef } from "nsh";
import { useMergedState } from "../_hooks";
import { getControlFrameStyle, PopupOverlay, resolveControlFontSize, resolveControlHeight, resolveControlRadius, resolveControlStatus, resolveControlVariant } from "../_internal";
import { createLruCache } from "../_utils/lruCache";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, escapeRegExp, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, useLocale, type VariantType } from "../config-provider";
import { useFormItemInputContext, type ValidateStatus } from "../form/context";
import { CloseCircleFilled, Loading } from "../_icons";
import type { MentionsOptionProps, MentionsConfig, MentionsEntity, MentionsProps } from "./types";

export type { MentionsOptionProps, MentionsConfig, MentionsEntity, MentionSemanticName, MentionsProps } from "./types";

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

const MENTIONS_RE_CACHE = createLruCache<string, RegExp>(32);

export function getMentions(value: string, config?: MentionsConfig): MentionsEntity[] {
  const prefixes = getPrefixes(config?.prefix);
  const split = config?.split ?? " ";
  const result: MentionsEntity[] = [];
  if (!value) return result;
  const cacheKey = `${prefixes.join("\u0000")}|${split}`;
  const re = MENTIONS_RE_CACHE.getOrSet(cacheKey, () => {
    const escaped = prefixes.map(escapeRegExp).join("|");
    const splitEsc = split ? escapeRegExp(split) : "\\s";
    return new RegExp(`(?:^|\\s|${splitEsc})(${escaped})([^\\s${splitEsc}]+)`, "g");
  });
  re.lastIndex = 0;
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
  const mergedVariant = () => resolveControlVariant(props.variant, props.bordered, config.variant());
  const mergedStatus = (): ValidateStatus => resolveControlStatus(props.status, formCtx.status());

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
  let blurTimer: ReturnType<typeof setTimeout> | undefined;

  const clearBlurTimer = () => {
    if (blurTimer !== undefined) {
      clearTimeout(blurTimer);
      blurTimer = undefined;
    }
  };
  cleanup(clearBlurTimer);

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
      batch(() => {
        measuring.set(true);
        activePrefix.set(hit.prefix);
        activeQuery.set(hit.query);
        triggerStart.set(hit.startIndex);
      });
      props.onSearch?.(hit.query, hit.prefix);
    } else {
      batch(() => {
        measuring.set(false);
        activeQuery.set("");
        triggerStart.set(-1);
      });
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
    batch(() => {
      setMergedValue(next);
      measuring.set(false);
      activeQuery.set("");
      triggerStart.set(-1);
      cursorPos.set(nextCursor);
    });
    props.onChange?.(next);
    formCtx.onFieldChange?.(next);
    props.onSelect?.(opt, activePrefix());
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
  const maxRowsHeight = () => {
    if (typeof props.autoSize === "object" && props.autoSize.maxRows) {
      return Math.max(minHeight(), props.autoSize.maxRows * 22 + 10);
    }
    return undefined;
  };
  const minHeight = () => {
    const baseLine = resolveControlHeight(mergedSize(), token());
    return rows() > 1 ? Math.max(baseLine, rows() * 22 + 10) : baseLine;
  };
  const controlRadius = () => resolveControlRadius(mergedSize(), mergedVariant(), token());
  const fontSize = () => resolveControlFontSize(mergedSize(), token());

  const canClear = () => Boolean(props.allowClear && !mergedDisabled() && !props.readonly && mergedValue().length > 0);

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
            minWidth: 108,
            maxHeight: 258,
            padding: 4,
            backgroundColor: token().colorBgElevated,
            borderRadius: token().borderRadiusLG,
            boxShadow: token().boxShadowSecondary,
            overflow: "hidden",
          },
          semantic().styles.popup,
        )}
      >
        <If
          when={!props.loading}
          else={
            <View style={{ padding: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Loading size={14} color={token().colorPrimary} spin />
              <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>Loading...</Text>
            </View>
          }
        >
          <Scroll style={{ maxHeight: 250 }}>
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
                      minWidth: 100,
                      paddingHorizontal: 12,
                      paddingVertical: 5,
                      minHeight: token().controlHeight,
                      borderRadius: token().borderRadius,
                      justifyContent: "center",
                      cursor: opt().disabled ? "not-allowed" : "pointer",
                      transitionProperty: "background-color",
                      transitionDuration: 300,
                    }}
                  >
                    {props.labelRender
                      ? renderNode(props.labelRender({ option: opt(), index: idx() }), {
                          fontSize: token().fontSize,
                          lineHeight: 22,
                          color: opt().disabled ? token().colorTextDisabled : token().colorText,
                        })
                      : renderNode(opt().label ?? opt().content ?? opt().value, {
                          fontSize: token().fontSize,
                          lineHeight: 22,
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
          position: "relative",
          transitionProperty: "all",
          transitionDuration: 200,
        },
        getControlFrameStyle(token(), mergedVariant(), mergedStatus(), focused(), hovered(), mergedDisabled(), controlRadius()),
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
          clearBlurTimer();
          focused.set(true);
          props.onFocus?.();
        }}
        onBlur={() => {
          focused.set(false);
          props.onBlur?.();
          formCtx.onFieldBlur?.();
          clearBlurTimer();
          blurTimer = setTimeout(() => {
            blurTimer = undefined;
            measuring.set(false);
          }, 120);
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
            minHeight: minHeight() - 2,
            maxHeight: maxRowsHeight(),
            paddingHorizontal: mergedSize() === "small" ? 7 : 11,
            paddingVertical: rows() > 1 ? 6 : mergedSize() === "small" ? 0 : mergedSize() === "large" ? 7 : 4,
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
          accessibilityLabel="Clear"
          onPress={() => {
            setMergedValue("");
            props.onChange?.("");
            formCtx.onFieldChange?.("");
            props.onClear?.();
            measuring.set(false);
          }}
          style={mergeStyles(
            { paddingRight: mergedSize() === "small" ? 7 : 11, paddingTop: rows() > 1 ? 8 : 0, cursor: "pointer" },
            semantic().styles.suffix,
          )}
        >
          {(typeof props.allowClear === "object" && props.allowClear.clearIcon) || (
            <CloseCircleFilled size={12} color={token().colorTextQuaternary} />
          )}
        </View>
      </If>

      <PopupOverlay
        open={measuring()}
        anchor={popupAnchor()}
        placement={props.placement === "top" ? "topLeft" : "bottomLeft"}
        motion="slide"
        duration={200}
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
