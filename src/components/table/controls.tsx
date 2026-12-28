import { View } from "nsh";
import type { ViewStyle } from "nsh";
import { CheckIcon } from "../_icons";
import { useToken } from "../../theme";

export function TableCheckbox(props: {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  onPress?: () => void;
  pointerEvents?: ViewStyle["pointerEvents"];
}) {
  const { token } = useToken();
  return (
    <View
      role="checkbox"
      accessibilityLabel={props.accessibilityLabel}
      disabled={props.disabled}
      accessibilityState={{
        checked: props.indeterminate ? "mixed" : props.checked,
        disabled: props.disabled,
      }}
      onPress={props.disabled || props.pointerEvents === "none" ? undefined : props.onPress}
      style={{
        width: 16,
        height: 16,
        borderRadius: Math.max(2, token().borderRadiusSM - 2),
        borderWidth: 1,
        borderColor: props.disabled
          ? token().colorBorderDisabled
          : props.checked || props.indeterminate
            ? token().colorPrimary
            : token().colorBorder,
        backgroundColor: props.disabled
          ? token().colorBgContainerDisabled
          : props.checked
            ? token().colorPrimary
            : token().colorBgContainer,
        alignItems: "center",
        justifyContent: "center",
        cursor: props.disabled ? undefined : "pointer",
        pointerEvents: props.pointerEvents,
        flexShrink: 0,
      }}
    >
      <If when={props.checked}>
        <CheckIcon size={11} color={props.disabled ? token().colorTextDisabled : "#ffffff"} strokeWidth={2.5} />
      </If>
      <If when={!props.checked && Boolean(props.indeterminate)}>
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 1,
            backgroundColor: props.disabled ? token().colorTextDisabled : token().colorPrimary,
          }}
        />
      </If>
    </View>
  );
}

export function TableRadio(props: {
  checked: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  onPress?: () => void;
  pointerEvents?: ViewStyle["pointerEvents"];
}) {
  const { token } = useToken();
  return (
    <View
      role="radio"
      accessibilityLabel={props.accessibilityLabel}
      disabled={props.disabled}
      accessibilityState={{ checked: props.checked, disabled: props.disabled }}
      onPress={props.disabled || props.pointerEvents === "none" ? undefined : props.onPress}
      style={{
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: props.disabled
          ? token().colorBorderDisabled
          : props.checked
            ? token().colorPrimary
            : token().colorBorder,
        backgroundColor: props.disabled
          ? token().colorBgContainerDisabled
          : token().colorBgContainer,
        alignItems: "center",
        justifyContent: "center",
        cursor: props.disabled ? undefined : "pointer",
        pointerEvents: props.pointerEvents,
        flexShrink: 0,
      }}
    >
      <If when={props.checked}>
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: props.disabled ? token().colorTextDisabled : token().colorPrimary,
          }}
        />
      </If>
    </View>
  );
}
