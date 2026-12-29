import { computed, effect, signal, Text, untracked, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { shallowEqual } from "../_utils/shallowEqual";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, useLocale } from "../config-provider";
import { QuestionCircle } from "../_icons";
import { Tooltip } from "../tooltip";
import { FormItemInputContext, type ValidateStatus } from "./context";
import { ErrorList } from "./ErrorList";
import { FormFeedbackIcon } from "./FeedbackIcon";
import type {
  FormItemProps,
  FormItemRenderContext,
  FormLabelAlign,
  FormLayout,
  FormListFieldData,
  FormListOperation,
  FormListProps,
  InternalNamePath,
  Rule,
} from "./types";
import { FormContext } from "./useForm";
import { pathToKey, resolveColStyle, toNamePath } from "./utils";

export function FormItem(props: FormItemProps): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();
  const formCtx = FormContext();

  const namePath = computed<InternalNamePath>(() => (props.name !== undefined ? toNamePath(props.name) : []));
  const fieldKey = computed(() => (props.name !== undefined ? pathToKey(namePath()) : ""));
  let fieldRef: ViewRef | null = null;

  const effectiveRules = computed<Rule[]>(() => {
    const base = props.rules ? [...props.rules] : [];
    if (props.required && !base.some((r) => typeof r === "object" && r.required)) {
      base.unshift({ required: true });
    }
    return base;
  });

  effect(() => {
    const fc = formCtx;
    const key = fieldKey();
    if (!fc || !key) return;
    return fc.form.__registerField({
      key,
      namePath: namePath(),
      label: typeof props.label === "string" || typeof props.label === "number" ? String(props.label) : key,
      rules: effectiveRules,
      dependencies: () => props.dependencies ?? [],
      getRef: () => fieldRef,
      initialValue: () => props.initialValue,
    });
  });

  const isRequired = computed(() =>
    Boolean(
      props.required ||
        effectiveRules().some((r) => {
          const obj = typeof r === "function" ? (formCtx ? r(formCtx.form) : {}) : r;
          return Boolean(obj.required);
        }),
    ),
  );

  const subField = () => {
    const fc = formCtx;
    if (!fc || !fieldKey()) return 0;
    return fc.form.__subscribeField ? fc.form.__subscribeField(namePath()) : fc.form.__subscribeVersion();
  };

  const errors = computed<string[]>(
    () => {
      const fc = formCtx;
      if (!fc || !fieldKey()) return [];
      subField();
      return fc.form.getFieldError(namePath());
    },
    { equals: shallowEqual },
  );

  const warnings = computed<string[]>(
    () => {
      const fc = formCtx;
      if (!fc || !fieldKey()) return [];
      subField();
      return fc.form.getFieldWarning(namePath());
    },
    { equals: shallowEqual },
  );

  const validating = computed(() => {
    const fc = formCtx;
    if (!fc || !fieldKey()) return false;
    subField();
    return fc.form.isFieldValidating(namePath());
  });

  const status = computed<ValidateStatus>(() => {
    if (props.validateStatus) return props.validateStatus;
    if (validating()) return "validating";
    if (errors().length > 0) return "error";
    if (warnings().length > 0) return "warning";
    return "";
  });

  const fieldValue = computed(() => {
    const fc = formCtx;
    if (!fc || !fieldKey()) return undefined;
    subField();
    return fc.form.getFieldValue(namePath());
  });

  const triggers = (): string[] => {
    const t = props.validateTrigger ?? formCtx?.validateTrigger() ?? "onChange";
    if (t === false) return [];
    return Array.isArray(t) ? t : [t];
  };

  const handleFieldChange = (val: unknown) => {
    if (!formCtx || !fieldKey()) return;
    formCtx.form.setFieldValue(namePath(), val);
    if (triggers().includes("onChange") || triggers().includes("change")) {
      void formCtx.form.validateFields([namePath()]).catch(() => {});
    }
  };

  const handleFieldBlur = () => {
    if (!formCtx || !fieldKey()) return;
    if (triggers().includes("onBlur") || triggers().includes("blur")) {
      void formCtx.form.validateFields([namePath()]).catch(() => {});
    }
  };

  const hostsFeedback = signal(0);
  const registerFeedbackHost = () => {
    hostsFeedback.set(untracked(() => hostsFeedback()) + 1);
    return () => {
      hostsFeedback.set(Math.max(0, untracked(() => hostsFeedback()) - 1));
    };
  };

  const renderFeedbackIcon = (): JSX.Element => {
    if (!props.hasFeedback || status() === "") return null;
    return <FormFeedbackIcon status={status()} size={14} />;
  };

  const inputCtxValue = {
    id: () => fieldKey(),
    name: () => fieldKey(),
    value: () => fieldValue(),
    status,
    hasFeedback: () => Boolean(props.hasFeedback),
    isFormItemInput: () => true,
    feedbackIcon: renderFeedbackIcon,
    registerFeedbackHost,
    onFieldChange: handleFieldChange,
    onFieldBlur: handleFieldBlur,
  };

  const config = useConfig();
  const layout = (): FormLayout => props.layout ?? formCtx?.layout() ?? "horizontal";
  const labelAlign = (): FormLabelAlign => props.labelAlign ?? formCtx?.labelAlign() ?? "right";
  const labelWrap = () => props.labelWrap ?? formCtx?.labelWrap() ?? false;
  const showColon = () => (props.colon ?? formCtx?.colon() ?? true) && layout() === "horizontal";
  const reqMark = () => formCtx?.requiredMark() ?? true;
  const effectiveSize = () => normalizeSize(formCtx?.size() ?? config.componentSize());
  const labelHeight = () => {
    const s = effectiveSize();
    return s === "small" ? token().controlHeightSM : s === "large" ? token().controlHeightLG : token().controlHeight;
  };
  const hasHelp = () => props.help !== undefined || errors().length > 0 || warnings().length > 0;
  const lineH = () => Math.round(token().fontSize * token().lineHeight);

  const resolvedWrapperColStyle = () =>
    layout() === "horizontal" ? resolveColStyle(props.wrapperCol ?? formCtx?.wrapperCol()) : undefined;

  const renderCtx: FormItemRenderContext = {
    get id() {
      return fieldKey();
    },
    get value() {
      return fieldValue();
    },
    get status() {
      return status();
    },
    onChange: handleFieldChange,
    onBlur: handleFieldBlur,
  };

  const renderControl = () => {
    if (typeof props.children === "function") {
      return untracked(() => (props.children as (ctx: FormItemRenderContext) => JSX.Element)(renderCtx));
    }
    return props.children;
  };

  const tooltipTitle = () => {
    const tt = props.tooltip;
    if (!tt) return undefined;
    return typeof tt === "object" && "title" in tt ? tt.title : tt;
  };
  const tooltipIcon = () => {
    const tt = props.tooltip;
    if (tt && typeof tt === "object" && "icon" in tt && tt.icon !== undefined) {
      return tt.icon;
    }
    return <QuestionCircle size={14} color={token().colorTextDescription} />;
  };

  if (props.hidden) return null;

  if (props.noStyle) {
    return (
      <FormItemInputContext.Provider value={inputCtxValue}>
        {renderControl()}
      </FormItemInputContext.Provider>
    );
  }

  return (
    <View
      ref={(r) => {
        fieldRef = r;
      }}
      class={cx(props.rootClass, props.class)}
      style={mergeStyles(
        {
          flexDirection: layout() === "vertical" ? "column" : "row",
          alignItems: layout() === "vertical" ? "stretch" : "flex-start",
          marginBottom: layout() === "inline" ? 0 : hasHelp() ? 0 : token().marginLG,
        },
        props.style,
      )}
    >
      <If when={props.label !== undefined}>
        <View
          class={formCtx?.classes().label}
          style={mergeStyles(
            {
              flexDirection: "row",
              alignItems: "center",
              justifyContent:
                layout() === "vertical"
                  ? "flex-start"
                  : labelAlign() === "left" || labelAlign() === "start"
                    ? "flex-start"
                    : "flex-end",
              minHeight: layout() === "vertical" ? undefined : labelHeight(),
              paddingBottom: layout() === "vertical" ? 8 : 0,
              paddingRight: layout() !== "vertical" && !showColon() ? 8 : 0,
              flexShrink: 0,
            },
            layout() === "horizontal" ? resolveColStyle(props.labelCol ?? formCtx?.labelCol()) : undefined,
            formCtx?.styles().label as StyleProp<ViewStyle>,
          )}
        >
          <If when={reqMark() === true && isRequired()}>
            <Text style={{ fontSize: token().fontSize, lineHeight: token().fontSize, color: token().colorError, marginRight: 4 }}>*</Text>
          </If>
          {typeof reqMark() === "function"
            ? (reqMark() as (label: JSX.Element, info: { required: boolean }) => JSX.Element)(props.label, { required: isRequired() })
            : renderNode(props.label, {
                fontSize: token().fontSize,
                lineHeight: lineH(),
                color: token().colorText,
                numberOfLines: labelWrap() || layout() === "vertical" ? undefined : 1,
              } as TextStyle)}
          <If when={reqMark() === "optional" && !isRequired()}>
            <Text style={{ fontSize: token().fontSize, lineHeight: lineH(), color: token().colorTextDescription, marginLeft: 4 }}>
              {locale().Form.optional}
            </Text>
          </If>
          <If when={props.tooltip !== undefined}>
            <View style={{ marginLeft: 4, alignItems: "center", justifyContent: "center" }}>
              <Tooltip title={tooltipTitle()}>
                {tooltipIcon()}
              </Tooltip>
            </View>
          </If>
          <If when={showColon()}>
            <Text style={{ fontSize: token().fontSize, lineHeight: lineH(), color: token().colorText, marginLeft: 2, marginRight: 8 }}>:</Text>
          </If>
        </View>
      </If>

      <View
        class={formCtx?.classes().content}
        style={mergeStyles(
          {
            flex:
              layout() === "inline" ||
              resolvedWrapperColStyle()?.width !== undefined ||
              resolvedWrapperColStyle()?.flex !== undefined ||
              resolvedWrapperColStyle()?.flexBasis !== undefined
                ? undefined
                : 1,
            minWidth: 0,
          },
          resolvedWrapperColStyle(),
          formCtx?.styles().content as StyleProp<ViewStyle>,
        )}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <FormItemInputContext.Provider value={inputCtxValue}>
              {renderControl()}
            </FormItemInputContext.Provider>
          </View>
          <If when={props.hasFeedback && status() !== "" && hostsFeedback() === 0}>
            {renderFeedbackIcon}
          </If>
        </View>

        <ErrorList
          errors={errors()}
          warnings={warnings()}
          help={props.help}
          helpStatus={status()}
        />

        <If when={props.extra !== undefined}>
          <View
            class={formCtx?.classes().extra}
            style={mergeStyles({ minHeight: 24 }, formCtx?.styles().extra as StyleProp<ViewStyle>)}
          >
            {renderNode(props.extra, {
              fontSize: token().fontSize,
              lineHeight: lineH(),
              color: token().colorTextDescription,
            })}
          </View>
        </If>
      </View>
    </View>
  );
}

let listUidCounter = 0;

export function FormList(props: FormListProps): JSX.Element {
  const formCtx = FormContext();

  const getListValue = (): unknown[] => {
    if (!formCtx) return props.initialValue ?? [];
    if (formCtx.form.__subscribeField) formCtx.form.__subscribeField(props.name);
    else formCtx.form.__subscribeVersion();
    const raw = formCtx.form.getFieldValue(props.name);
    if (Array.isArray(raw)) return raw;
    return props.initialValue ?? [];
  };

  const initialLen = untracked(() => getListValue().length);
  const keyMap = signal<number[]>(Array.from({ length: initialLen }, () => ++listUidCounter));

  effect(() => {
    const len = getListValue().length;
    const cur = untracked(() => keyMap());
    if (cur.length !== len) {
      const next = [...cur];
      while (next.length < len) next.push(++listUidCounter);
      keyMap.set(next.slice(0, len));
    }
  });

  const fields = (): FormListFieldData[] =>
    keyMap().map((k, i) => ({ key: k, name: i }));

  const operation: FormListOperation = {
    add: (defaultValue, insertIndex) => {
      if (!formCtx) return;
      const cur = [...getListValue()];
      const km = [...keyMap()];
      const idx = insertIndex !== undefined ? Math.max(0, Math.min(cur.length, insertIndex)) : cur.length;
      cur.splice(idx, 0, defaultValue);
      km.splice(idx, 0, ++listUidCounter);
      keyMap.set(km);
      formCtx.form.setFieldValue(props.name, cur);
    },
    remove: (index) => {
      if (!formCtx) return;
      const removeSet = new Set(Array.isArray(index) ? index : [index]);
      const cur = getListValue().filter((_, i) => !removeSet.has(i));
      const km = keyMap().filter((_, i) => !removeSet.has(i));
      keyMap.set(km);
      formCtx.form.setFieldValue(props.name, cur);
    },
    move: (from, to) => {
      if (!formCtx) return;
      const cur = [...getListValue()];
      const km = [...keyMap()];
      if (from < 0 || from >= cur.length || to < 0 || to >= cur.length) return;
      const [item] = cur.splice(from, 1);
      cur.splice(to, 0, item);
      const [k] = km.splice(from, 1);
      km.splice(to, 0, k);
      keyMap.set(km);
      formCtx.form.setFieldValue(props.name, cur);
    },
  };

  return <View>{props.children(fields(), operation)}</View>;
}
