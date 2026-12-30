import { computed, effect, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { ConfigProvider, useConfig, useLocale } from "../config-provider";
import { FormActionsContext, FormItemInputContext, useFormActions, useFormItemInputContext, type FormActionsContextValue, type ValidateStatus } from "./context";
import { ErrorList } from "./ErrorList";
import { FormFeedbackIcon } from "./FeedbackIcon";
import { FormItem, FormList } from "./FormItem";
import type { FormInstance, FormProps, FormProviderProps } from "./types";
import { FormContext, FormProviderContext, useForm, useFormInstance, useWatch, type FormContextValue, type FormProviderContextValue } from "./useForm";
import { mergeDeep } from "./utils";

export type { InternalNamePath, NamePath, FormLayout, FormLabelAlign, RequiredMark, RuleType, RuleObject, Rule, FieldError, FieldData, ValidateErrorEntity, ColLayoutSpec, ValidateFieldsOptions, FormInstance, FormSemanticName, FormProps, FormItemRenderContext, FormItemTooltip, FormItemProps, FormListFieldData, FormListOperation, FormListProps, ErrorListProps, FormProviderProps } from "./types";

export {
  ErrorList,
  FormActionsContext,
  FormFeedbackIcon,
  FormItem,
  FormItemInputContext,
  FormList,
  useForm,
  useFormActions,
  useFormInstance,
  useFormItemInputContext,
  useFormItemInputContext as useInjectFormItemContext,
  useWatch,
  type FormActionsContextValue,
  type ValidateStatus,
};

export function FormProvider(props: FormProviderProps): JSX.Element {
  const forms: Record<string, FormInstance> = {};
  const ctx: FormProviderContextValue = {
    registerForm: (name, form) => {
      forms[name] = form;
      return () => {
        delete forms[name];
      };
    },
    notifyChange: (name, changedFields) => {
      props.onFormChange?.(name, { changedFields, forms: { ...forms } });
    },
    notifyFinish: (name, values) => {
      props.onFormFinish?.(name, { values, forms: { ...forms } });
    },
  };
  return <FormProviderContext.Provider value={ctx}>{props.children}</FormProviderContext.Provider>;
}

function FormComponent<Values = Record<string, unknown>>(props: FormProps<Values>): JSX.Element {
  const config = useConfig();
  const locale = useLocale();
  const providerCtx = FormProviderContext();
  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));

  const [formInstance] = useForm<Values>(props.form);

  if (props.initialValues) {
    formInstance.__setInitialValues(props.initialValues as Record<string, unknown>);
  }

  effect(() => {
    formInstance.__setCallbacks({
      onValuesChange: (changed, all) => {
        props.onValuesChange?.(changed, all);
        if (props.name) providerCtx?.notifyChange(props.name, changed);
      },
      onFinish: (values) => {
        props.onFinish?.(values);
        if (props.name) providerCtx?.notifyFinish(props.name, values as Record<string, unknown>);
      },
      onFinishFailed: (errInfo) => {
        props.onFinishFailed?.(errInfo);
        if (props.scrollToFirstError && errInfo.errorFields[0]) {
          const opts = typeof props.scrollToFirstError === "object" ? props.scrollToFirstError : undefined;
          formInstance.scrollToField(errInfo.errorFields[0].name, opts);
        }
      },
      onValidate: props.onValidate,
    });
  });

  effect(() => {
    const defaults = (locale().Form.defaultValidateMessages ?? {}) as Record<string, unknown>;
    const custom = props.validateMessages;
    formInstance.__setValidateMessages(custom ? mergeDeep(defaults, custom) : defaults);
  });

  effect(() => {
    if (!providerCtx || !props.name) return;
    return providerCtx.registerForm(props.name, formInstance as FormInstance);
  });

  const ctxValue: FormContextValue = {
    form: formInstance as FormInstance,
    name: () => props.name,
    layout: () => props.layout ?? "horizontal",
    labelAlign: () => props.labelAlign ?? "right",
    labelCol: () => props.labelCol,
    wrapperCol: () => props.wrapperCol,
    labelWrap: () => Boolean(props.labelWrap),
    colon: () => props.colon ?? true,
    requiredMark: () => props.requiredMark ?? true,
    preserve: () => props.preserve ?? true,
    disabled: () => Boolean(props.disabled ?? config.componentDisabled()),
    size: () => props.size ?? config.componentSize(),
    variant: () => props.variant ?? config.variant(),
    validateTrigger: () => props.validateTrigger ?? "onChange",
    classes: () => semantic().classes,
    styles: () => semantic().styles,
  };

  const actionsCtxValue: FormActionsContextValue = {
    submit: () => formInstance.submit(),
    resetFields: () => formInstance.resetFields(),
  };

  const layoutStyle = (): ViewStyle => ({
    flexDirection: props.layout === "inline" ? "row" : "column",
    flexWrap: props.layout === "inline" ? "wrap" : "nowrap",
    columnGap: props.layout === "inline" ? 16 : 0,
    rowGap: props.layout === "inline" ? 12 : 0,
    alignItems: props.layout === "inline" ? "flex-start" : "stretch",
  });

  return (
    <ConfigProvider
      componentDisabled={props.disabled}
      componentSize={props.size}
      variant={props.variant}
    >
      <FormActionsContext.Provider value={actionsCtxValue}>
        <FormContext.Provider value={ctxValue}>
          <View
            class={cx(props.rootClass, props.class, semantic().classes.root)}
            style={mergeStyles(
              layoutStyle(),
              props.style,
              semantic().styles.root as StyleProp<ViewStyle>,
            )}
          >
            {props.children}
          </View>
        </FormContext.Provider>
      </FormActionsContext.Provider>
    </ConfigProvider>
  );
}

export const Form = Object.assign(FormComponent, {
  Item: FormItem,
  List: FormList,
  ErrorList,
  Provider: FormProvider,
  useForm,
  useFormInstance,
  useInjectFormItemContext: useFormItemInputContext,
  useWatch,
});

export default Form;
