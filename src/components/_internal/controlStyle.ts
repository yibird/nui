import type { ViewStyle } from "nsh";
import type { VariantType } from "../config-provider";
import type { ValidateStatus } from "../form/context";
import type { useToken } from "../../theme";

type Token = ReturnType<ReturnType<typeof useToken>["token"]>;
export type ControlStatus = "" | "error" | "warning";

export function resolveControlVariant(
  explicit: VariantType | undefined,
  bordered: boolean | undefined,
  cfgVariant: VariantType | undefined,
): VariantType {
  if (explicit) return explicit;
  if (bordered === false) return "borderless";
  return cfgVariant ?? "outlined";
}

export function resolveControlStatus(
  explicit: ValidateStatus | string | undefined,
  formStatus: string,
): ControlStatus {
  if (explicit === "error" || explicit === "warning") return explicit;
  if (formStatus === "error" || formStatus === "warning") return formStatus;
  return "";
}

export function resolveControlHeight(size: "small" | "middle" | "large", t: Token): number {
  if (size === "small") return t.controlHeightSM;
  if (size === "large") return t.controlHeightLG;
  return t.controlHeight;
}

export function resolveControlFontSize(size: "small" | "middle" | "large", t: Token): number {
  return size === "large" ? t.fontSizeLG : t.fontSize;
}

export function resolveControlRadius(size: "small" | "middle" | "large", variant: VariantType, t: Token): number {
  if (variant === "underlined") return 0;
  if (size === "small") return t.borderRadiusSM;
  if (size === "large") return t.borderRadiusLG;
  return t.borderRadius;
}

/**
 * Shared control container surface/border/shadow styles for Cascader, DatePicker,
 * DateRangePicker, TimePicker, TreeSelect, and Mentions.
 */
export function getControlFrameStyle(
  t: Token,
  variant: VariantType,
  status: ValidateStatus,
  active: boolean,
  hovered: boolean,
  disabled: boolean,
  borderRadius: number,
): ViewStyle {
  if (variant === "borderless") {
    return {
      borderRadius: 0,
      backgroundColor: disabled ? t.colorBgContainerDisabled : "transparent",
      borderWidth: 0,
      borderColor: "transparent",
    };
  }

  let borderColor: string;
  if (disabled) {
    borderColor = variant === "filled" ? "transparent" : t.colorBorderDisabled;
  } else if (status === "error") {
    borderColor = hovered && !active ? t.colorErrorBorderHover : t.colorError;
  } else if (status === "warning") {
    borderColor = hovered && !active ? t.colorWarningBorderHover : t.colorWarning;
  } else if (active) {
    borderColor = t.colorPrimary;
  } else if (hovered) {
    borderColor = t.colorPrimaryHover;
  } else if (variant === "filled") {
    borderColor = "transparent";
  } else {
    borderColor = t.colorBorder;
  }

  let backgroundColor: string;
  if (disabled) {
    backgroundColor = t.colorBgContainerDisabled;
  } else if (variant === "filled") {
    if (active) backgroundColor = t.colorBgContainer;
    else if (status === "error") backgroundColor = hovered ? t.colorErrorBgHover : t.colorErrorBg;
    else if (status === "warning") backgroundColor = hovered ? t.colorWarningBgHover : t.colorWarningBg;
    else backgroundColor = hovered ? t.colorFillSecondary : t.colorFillTertiary;
  } else if (variant === "underlined") {
    backgroundColor = "transparent";
  } else {
    backgroundColor = t.colorBgContainer;
  }

  let boxShadow: string | undefined;
  if (active && !disabled && t.focusOutline && variant !== "underlined") {
    const w = t.controlOutlineWidth;
    if (status === "error") boxShadow = `0 0 0 ${w}px ${t.colorErrorOutline}`;
    else if (status === "warning") boxShadow = `0 0 0 ${w}px ${t.colorWarningOutline}`;
    else boxShadow = `0 0 0 ${w}px ${t.controlOutline}`;
  }

  return {
    borderRadius,
    backgroundColor,
    borderWidth: variant === "underlined" ? 0 : 1,
    borderBottomWidth: 1,
    borderStyle: "solid",
    borderColor,
    boxShadow,
  };
}

/**
 * Shared field box style for Input, TextArea, InputOTP, InputNumber, and Select.
 */
export function getFieldBoxStyle(
  variant: VariantType,
  status: ControlStatus,
  active: boolean,
  hovered: boolean,
  disabled: boolean,
  radius: number,
  t: Token,
  opts?: { simple?: boolean; primaryOutline?: string },
): ViewStyle {
  const simple = opts?.simple === true;
  const statusBorder = status === "error" ? t.colorError : status === "warning" ? t.colorWarning : undefined;
  const statusHoverBorder = simple
    ? statusBorder
    : status === "error"
      ? t.colorErrorBorderHover
      : status === "warning"
        ? t.colorWarningBorderHover
        : undefined;
  const statusBg = status === "error" ? t.colorErrorBg : status === "warning" ? t.colorWarningBg : undefined;
  const statusOutline =
    status === "error"
      ? t.colorErrorOutline
      : status === "warning"
        ? t.colorWarningOutline
        : (opts?.primaryOutline ?? t.controlOutline);

  if (variant === "borderless") {
    return { backgroundColor: "transparent", borderWidth: 0, borderRadius: 0 };
  }

  if (variant === "underlined") {
    return {
      backgroundColor: disabled ? (simple ? t.colorBgContainerDisabled : "transparent") : t.colorBgContainer,
      borderWidth: 0,
      borderBottomWidth: t.lineWidth,
      borderBottomColor: disabled
        ? t.colorBorderDisabled
        : active
          ? (statusBorder ?? t.colorPrimary)
          : hovered
            ? (statusHoverBorder ?? t.colorPrimaryHover)
            : (statusBorder ?? t.colorBorder),
      borderRadius: 0,
    };
  }

  if (variant === "filled") {
    const hoverBg = simple
      ? t.colorFillSecondary
      : status === "error"
        ? t.colorErrorBgFilledHover
        : status === "warning"
          ? t.colorWarningBgHover
          : t.colorFillSecondary;
    return {
      backgroundColor: disabled
        ? t.colorBgContainerDisabled
        : active
          ? t.colorBgContainer
          : hovered
            ? hoverBg
            : (statusBg ?? t.colorFillTertiary),
      borderWidth: t.lineWidth,
      borderColor: active ? (statusBorder ?? t.colorPrimary) : disabled && !simple ? t.colorBorderDisabled : "transparent",
      borderRadius: radius,
    };
  }

  return {
    backgroundColor: disabled ? t.colorBgContainerDisabled : t.colorBgContainer,
    borderWidth: t.lineWidth,
    borderColor: disabled
      ? t.colorBorderDisabled
      : active
        ? (statusBorder ?? t.colorPrimary)
        : hovered
          ? (statusHoverBorder ?? t.colorPrimaryHover)
          : (statusBorder ?? t.colorBorder),
    borderRadius: radius,
    boxShadow: active && !disabled && t.focusOutline ? `0 0 0 ${t.controlOutlineWidth}px ${statusOutline}` : undefined,
  };
}
