import { computed, View } from "nsh";
import type { JSX, PressEvent, StyleProp, ViewStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { cx, mergeStyles, parseSize } from "../_utils/style";
import { useToken } from "../../theme";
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

function resolveGap(gap: FlexProps["gap"], small: number, middle: number, large: number): number | `${number}%` | undefined {
  if (gap === undefined) return undefined;
  if (gap === "small") return small;
  if (gap === "middle" || gap === "medium") return middle;
  if (gap === "large") return large;
  return parseSize(gap);
}

export function Flex(props: FlexProps): JSX.Element {
  const { token } = useToken();

  const flexStyle = computed<ViewStyle>(() => {
    const t = token();
    const wrapVal: ViewStyle["flexWrap"] =
      props.wrap === true
        ? "wrap"
        : props.wrap === false
          ? "nowrap"
          : props.wrap;
    const gapVal = resolveGap(props.gap, t.paddingXS, t.padding, t.paddingLG);
    return {
      display: "flex",
      flexDirection: props.vertical ? "column" : "row",
      flexWrap: wrapVal,
      justifyContent: props.justify,
      alignItems: props.align,
      flex: props.flex,
      gap: gapVal,
    };
  });

  const hasPress = () => Boolean(props.onClick || props.onPress);

  return (
    <View
      class={cx(props.rootClass, props.class)}
      testID={props.testID}
      onPress={
        hasPress()
          ? (e) => {
              props.onClick?.(e);
              props.onPress?.(e);
            }
          : undefined
      }
      style={mergeStyles(flexStyle(), props.style)}
    >
      {renderNode(props.children, { color: token().colorText, fontSize: token().fontSize })}
    </View>
  );
}

export default Flex;
