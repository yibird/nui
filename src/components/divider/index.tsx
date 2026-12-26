import { computed, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import { isEmptyNode, renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles, parseSize } from "../_utils/style";
import { useToken } from "../../theme";
import type { SizeType } from "../config-provider";

export type DividerOrientation = "horizontal" | "vertical";
export type DividerVariant = "dashed" | "dotted" | "solid";
export type TitlePlacement = "left" | "right" | "center" | "start" | "end";
export type DividerSemanticName = "root" | "rail" | "content";

export interface DividerSemanticClassNames {
  root?: string;
  rail?: string;
  content?: string;
}

export interface DividerSemanticStyles {
  root?: StyleProp<ViewStyle>;
  rail?: StyleProp<ViewStyle>;
  content?: StyleProp<TextStyle | ViewStyle>;
}

export type DividerClassNamesType = SemanticClassNamesType<DividerProps, DividerSemanticName>;
export type DividerStylesType = SemanticStylesType<DividerProps, DividerSemanticName, ViewStyle | TextStyle>;

export interface DividerProps {
  /** @deprecated Please use `orientation` */
  type?: DividerOrientation;
  orientation?: DividerOrientation;
  vertical?: boolean;
  titlePlacement?: TitlePlacement;
  /** @deprecated Please use `styles.content` */
  orientationMargin?: string | number;
  dashed?: boolean;
  variant?: DividerVariant;
  size?: SizeType;
  plain?: boolean;
  classes?: DividerClassNamesType;
  styles?: DividerStylesType;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
}

export function Divider(props: DividerProps): JSX.Element {
  const { token } = useToken();

  const isVertical = computed<boolean>(() => {
    if (props.vertical) return true;
    return (props.orientation ?? props.type) === "vertical";
  });

  const variant = computed<DividerVariant>(() => {
    if (props.variant) return props.variant;
    if (props.dashed) return "dashed";
    return "solid";
  });

  const placement = computed<TitlePlacement>(() => props.titlePlacement ?? "center");
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const hasText = computed(() => !isEmptyNode(props.children));

  const verticalMargin = computed<number>(() => {
    const t = token();
    if (props.size === "small") return t.marginXS;
    if (props.size === "large") return t.marginLG;
    if (props.size === "middle" || hasText()) return t.margin;
    return t.marginLG;
  });

  return (
    <If
      when={!isVertical()}
      else={
        <View
          class={cx(props.rootClass, props.class, sem().classes.root, sem().classes.rail)}
          testID={props.testID}
          style={mergeStyles(
            {
              width: 0,
              minHeight: 14,
              alignSelf: "center",
              marginHorizontal: token().marginXS,
              borderLeftWidth: token().lineWidth,
              borderColor: token().colorSplit,
              borderStyle: variant(),
            },
            sem().styles.root as StyleProp<ViewStyle>,
            sem().styles.rail as StyleProp<ViewStyle>,
            props.style,
          )}
        />
      }
    >
      {() => (
        <If
          when={hasText()}
          else={
            <View
              class={cx(props.rootClass, props.class, sem().classes.root, sem().classes.rail)}
              testID={props.testID}
              style={mergeStyles(
                {
                  width: "100%",
                  height: 0,
                  marginVertical: verticalMargin(),
                  borderTopWidth: token().lineWidth,
                  borderColor: token().colorSplit,
                  borderStyle: variant(),
                },
                sem().styles.root as StyleProp<ViewStyle>,
                sem().styles.rail as StyleProp<ViewStyle>,
                props.style,
              )}
            />
          }
        >
          {() => {
            const leftIsShort = () => placement() === "left" || placement() === "start";
            const rightIsShort = () => placement() === "right" || placement() === "end";
            const customMargin = () =>
              props.orientationMargin !== undefined ? parseSize(props.orientationMargin) : undefined;

            const leftRailStyle = (): ViewStyle => {
              const base: ViewStyle = {
                height: 0,
                borderTopWidth: token().lineWidth,
                borderColor: token().colorSplit,
                borderStyle: variant(),
              };
              if (leftIsShort()) {
                const cm = customMargin();
                if (cm !== undefined) {
                  return { ...base, width: cm === 0 ? 0 : cm, flexGrow: 0, flexShrink: 0 };
                }
                return { ...base, width: "5%", flexGrow: 0, flexShrink: 0 };
              }
              return { ...base, flex: 1 };
            };

            const rightRailStyle = (): ViewStyle => {
              const base: ViewStyle = {
                height: 0,
                borderTopWidth: token().lineWidth,
                borderColor: token().colorSplit,
                borderStyle: variant(),
              };
              if (rightIsShort()) {
                const cm = customMargin();
                if (cm !== undefined) {
                  return { ...base, width: cm === 0 ? 0 : cm, flexGrow: 0, flexShrink: 0 };
                }
                return { ...base, width: "5%", flexGrow: 0, flexShrink: 0 };
              }
              return { ...base, flex: 1 };
            };

            const textStyle = (): TextStyle => {
              const t = token();
              return {
                color: t.colorTextHeading,
                fontSize: props.plain ? t.fontSize : t.fontSizeLG,
                fontWeight: props.plain ? 400 : 500,
              };
            };

            return (
              <View
                class={cx(props.rootClass, props.class, sem().classes.root)}
                testID={props.testID}
                style={mergeStyles(
                  {
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    width: "100%",
                    marginVertical: verticalMargin(),
                  },
                  sem().styles.root as StyleProp<ViewStyle>,
                  props.style,
                )}
              >
                <View
                  class={sem().classes.rail}
                  style={mergeStyles(leftRailStyle(), sem().styles.rail as StyleProp<ViewStyle>)}
                />
                <View
                  class={sem().classes.content}
                  style={mergeStyles(
                    {
                      paddingLeft: leftIsShort() && customMargin() === 0 ? 0 : token().padding,
                      paddingRight: rightIsShort() && customMargin() === 0 ? 0 : token().padding,
                      flexShrink: 0,
                    },
                    sem().styles.content as StyleProp<ViewStyle>,
                  )}
                >
                  {renderNode(props.children, mergeStyles(textStyle(), sem().styles.content as StyleProp<TextStyle>))}
                </View>
                <View
                  class={sem().classes.rail}
                  style={mergeStyles(rightRailStyle(), sem().styles.rail as StyleProp<ViewStyle>)}
                />
              </View>
            );
          }}
        </If>
      )}
    </If>
  );
}

export default Divider;
