import { View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { mergeStyles } from "../_utils/style";
import { CheckIcon } from "../_icons";
import { useToken } from "../../theme";

export interface MiniCheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}

export function MiniCheckbox(props: MiniCheckboxProps): JSX.Element {
  const { token } = useToken();
  return (
    <Button
      disabled={props.disabled}
      onPress={() => props.onPress?.()}
      style={mergeStyles(
        {
          width: 16,
          height: 16,
          borderRadius: token().borderRadiusSM,
          borderWidth: 1,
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
        },
        props.style,
      )}
    >
      <If when={props.checked}>
        <CheckIcon size={11} strokeWidth={2.5} color={props.disabled ? token().colorTextDisabled : "#ffffff"} />
      </If>
      <If when={!props.checked && props.indeterminate}>
        <View
          style={{
            width: 8,
            height: 2,
            borderRadius: 1,
            backgroundColor: props.disabled ? token().colorTextDisabled : token().colorPrimary,
          }}
        />
      </If>
    </Button>
  );
}
