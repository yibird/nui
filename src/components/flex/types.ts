import type { JSX, PressEvent, StyleProp, ViewStyle } from "nsh";
import type { SizeType } from "../config-provider";

export interface FlexProps {
  vertical?: boolean;
  wrap?: boolean | ViewStyle["flexWrap"];
  justify?: ViewStyle["justifyContent"];
  align?: ViewStyle["alignItems"];
  flex?: ViewStyle["flex"];
  gap?: SizeType | number | string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  onClick?: (e?: PressEvent) => void;
  onPress?: (e?: PressEvent) => void;
  children?: JSX.Element;
}
