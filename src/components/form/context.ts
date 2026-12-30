import { context } from "nsh";
import type { JSX } from "nsh";

export type ValidateStatus = "" | "success" | "warning" | "error" | "validating";

export interface FormItemInputContextValue {
  id?: () => string;
  name?: () => string;
  value?: () => unknown;
  status: () => ValidateStatus;
  hasFeedback: () => boolean;
  isFormItemInput: () => boolean;
  feedbackIcon?: () => JSX.Element;
  registerFeedbackHost?: () => () => void;
  registerInputRef?: (el: { focus?: () => void } | null) => void;
  onFieldChange?: (value: unknown) => void;
  onFieldBlur?: () => void;
}

export const FormItemInputContext = context<FormItemInputContextValue>({
  status: () => "",
  hasFeedback: () => false,
  isFormItemInput: () => false,
});

export function useFormItemInputContext(): FormItemInputContextValue {
  return FormItemInputContext();
}

export interface FormActionsContextValue {
  submit: () => void;
  resetFields: () => void;
}

export const FormActionsContext = context<FormActionsContextValue | null>(null);

export function useFormActions(): FormActionsContextValue | null {
  return FormActionsContext();
}
