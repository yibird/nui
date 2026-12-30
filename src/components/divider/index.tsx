import { computed, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import { isEmptyNode, renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles, parseSize } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig } from "../config-provider";
import type { DividerVariant, TitlePlacement, DividerProps } from "./types";

export type { DividerOrientation, DividerVariant, TitlePlacement, DividerSemanticName, DividerSemanticClassNames, DividerSemanticStyles, DividerClassNamesType, DividerStylesType, DividerProps } from "./types";

export function Divider(props: DividerProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();

  const isVertical = computed<boolean>(() => {
    if (props.vertical) return true;
    return (props.orientation ?? props.type) === "vertical";
  });

  const variant = computed<DividerVariant>(() => {
    if (props.variant) return props.variant;
    if (props.dashed) return "dashed";
    return "solid";
  });

  const placement = computed<TitlePlacement>(() => {
    if (props.titlePlacement) return props.titlePlacement;
    const o = props.orientation as string | undefined;
    if (o === "left" || o === "right" || o === "center" || o === "start" || o === "end") {
      return o;
    }
    return "center";
  });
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
              minHeight: 13,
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
            const isRtl = () => cfg.direction() === "rtl";
            const leftIsShort = () => {
              const p = placement();
              return p === "start" || (isRtl() ? p === "right" : p === "left");
            };
            const rightIsShort = () => {
              const p = placement();
              return p === "end" || (isRtl() ? p === "left" : p === "right");
            };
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
                  return { ...base, width: 0, borderTopWidth: 0, flexGrow: 0, flexShrink: 0 };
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
                  return { ...base, width: 0, borderTopWidth: 0, flexGrow: 0, flexShrink: 0 };
                }
                return { ...base, width: "5%", flexGrow: 0, flexShrink: 0 };
              }
              return { ...base, flex: 1 };
            };

            const extractTextStyle = (raw: StyleProp<TextStyle> | undefined): TextStyle | undefined => {
              if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
              const src = raw as TextStyle;
              const out: TextStyle = {};
              if (src.color !== undefined) out.color = src.color;
              if (src.fontSize !== undefined) out.fontSize = src.fontSize;
              if (src.fontWeight !== undefined) out.fontWeight = src.fontWeight;
              if (src.fontStyle !== undefined) out.fontStyle = src.fontStyle;
              if (src.letterSpacing !== undefined) out.letterSpacing = src.letterSpacing;
              if (src.lineHeight !== undefined) out.lineHeight = src.lineHeight;
              return out;
            };

            const textStyle = (): TextStyle => {
              const t = token();
              return {
                color: props.plain ? t.colorText : t.colorTextHeading,
                fontSize: props.plain ? t.fontSize : t.fontSizeLG,
                fontWeight: props.plain ? 400 : 500,
              };
            };

            const padVal = () => (props.plain ? token().fontSize : token().fontSizeLG);
            const startPad = () => {
              if (leftIsShort()) {
                const cm = customMargin();
                return cm !== undefined ? cm : padVal();
              }
              return padVal();
            };
            const endPad = () => {
              if (rightIsShort()) {
                const cm = customMargin();
                return cm !== undefined ? cm : padVal();
              }
              return padVal();
            };
            const contentPadLeft = () => (isRtl() ? endPad() : startPad());
            const contentPadRight = () => (isRtl() ? startPad() : endPad());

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
                      paddingLeft: contentPadLeft(),
                      paddingRight: contentPadRight(),
                      flexShrink: 0,
                    },
                    sem().styles.content as StyleProp<ViewStyle>,
                  )}
                >
                  {renderNode(props.children, mergeStyles(textStyle(), extractTextStyle(sem().styles.content as StyleProp<TextStyle>)))}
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
