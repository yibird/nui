import { View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { mergeStyles } from "../_utils/style";
import { Check } from "../_icons";
import { useToken } from "../../theme";
import { motionDuration } from "./controlStyle";

export interface MiniCheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}

export function MiniCheckbox(props: MiniCheckboxProps): JSX.Element {
  const { token } = useToken();
  const boxSize = () => token().controlInteractiveSize;
  const indetSize = () => Math.round(boxSize() * 0.5);
  return (
    <View
      role="checkbox"
      accessibilityState={{
        checked: props.indeterminate ? "mixed" : props.checked,
        disabled: props.disabled,
      }}
      disabled={props.disabled}
      onPress={props.disabled ? undefined : () => props.onPress?.()}
      hoverStyle={
        props.disabled
          ? undefined
          : props.checked
            ? { backgroundColor: token().colorPrimaryHover, borderColor: token().colorPrimaryHover }
            : { borderColor: token().colorPrimary }
      }
      style={mergeStyles(
        {
          width: boxSize(),
          height: boxSize(),
          borderRadius: token().borderRadiusSM,
          borderWidth: token().lineWidth,
          borderStyle: "solid",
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
          flexShrink: 0,
          cursor: props.disabled ? "not-allowed" : "pointer",
          transitionProperty: "background-color, border-color",
          transitionDuration: motionDuration(token(), 200),
        },
        props.style,
      )}
    >
      <If when={props.checked}>
        <Check
          size={Math.round(boxSize() * 0.68)}
          strokeWidth={2.5}
          color={props.disabled ? token().colorTextDisabled : token().colorTextLightSolid}
        />
      </If>
      <If when={!props.checked && props.indeterminate}>
        <View
          style={{
            width: indetSize(),
            height: indetSize(),
            borderRadius: 1,
            backgroundColor: props.disabled ? token().colorTextDisabled : token().colorPrimary,
          }}
        />
      </If>
    </View>
  );
}
