import { cleanup, computed, signal, View } from "nsh";
import type { JSX, TextStyle, ViewStyle } from "nsh";
import { isFunc } from "../_utils/is";
import { genUid, isEmptyNode, renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, type SizeType } from "../config-provider";
import { renderTintedNode } from "../_icons";
import { getCompactRadiusStyle, SpaceCompactContext, useCompactItem, type SpaceCompactItemContextValue, type SpaceCompactPosition } from "./context";
import type { SpaceSize, SpaceOrientation, SpaceAlign, SpaceProps, SpaceCompactProps, SpaceAddonProps } from "./types";

export type { SpaceSize, SpaceOrientation, SpaceAlign, SpaceSemanticName, SpaceSemanticClassNames, SpaceSemanticStyles, SpaceClassNamesType, SpaceStylesType, SpaceProps, SpaceCompactProps, SpaceAddonProps } from "./types";

function resolveSpaceSize(
  size: SpaceSize | undefined,
  fallback: number,
  t: { paddingXS: number; padding: number; paddingLG: number },
): number {
  if (typeof size === "number" && Number.isFinite(size)) return size;
  if (size === "small") return t.paddingXS;
  if (size === "middle" || size === "medium") return t.padding;
  if (size === "large") return t.paddingLG;
  return fallback;
}

function mapAlign(align: SpaceAlign | undefined, isVertical: boolean): ViewStyle["alignItems"] {
  if (!align) return isVertical ? "stretch" : "center";
  switch (align) {
    case "start": return "flex-start";
    case "end": return "flex-end";
    case "center": return "center";
    case "baseline": return "baseline";
    case "stretch": return "stretch";
  }
}

export function SpaceCompact(props: SpaceCompactProps): JSX.Element {
  const cfg = useConfig();
  const ids = signal<string[]>([]);

  const direction = computed<SpaceOrientation>(() => {
    if (props.vertical) return "vertical";
    return props.orientation ?? props.direction ?? "horizontal";
  });

  const compactSize = computed<SizeType>(() => props.size ?? cfg.componentSize());

  const register = (id: string): (() => void) => {
    ids.update((prev) => (prev.includes(id) ? prev : [...prev, id]));
    return () => {
      ids.update((prev) => prev.filter((item) => item !== id));
    };
  };

  const getPosition = (id: string): SpaceCompactPosition => {
    const list = ids();
    const index = list.indexOf(id);
    const total = list.length;
    if (index === -1) {
      return { index: 0, total: 1, isFirst: true, isLast: true };
    }
    return {
      index,
      total,
      isFirst: index === 0,
      isLast: index === total - 1,
    };
  };

  const ctxValue: SpaceCompactItemContextValue = {
    compactSize,
    compactDirection: direction,
    isFirstItem: () => true,
    isLastItem: () => true,
    register,
    getPosition,
  };

  return (
    <SpaceCompactContext.Provider value={ctxValue}>
      <View
        class={cx(props.rootClass, props.class)}
        testID={props.testID}
        style={mergeStyles(
          {
            display: "flex",
            flexDirection: direction() === "vertical" ? "column" : "row",
            alignItems: direction() === "vertical" ? "stretch" : "center",
            width: props.block ? "100%" : undefined,
          },
          props.style,
        )}
      >
        {props.children}
      </View>
    </SpaceCompactContext.Provider>
  );
}

export function NoCompactStyle(props: { children?: JSX.Element }): JSX.Element {
  return (
    <SpaceCompactContext.Provider value={null}>
      {props.children}
    </SpaceCompactContext.Provider>
  );
}

export function SpaceAddon(props: SpaceAddonProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const { compact, compactPos: pos } = useCompactItem("space-addon");

  const mergedSize = computed(() =>
    normalizeSize(props.size ?? compact?.compactSize() ?? cfg.componentSize()),
  );

  const height = () => {
    const t = token();
    const s = mergedSize();
    if (s === "small") return t.controlHeightSM;
    if (s === "large") return t.controlHeightLG;
    return t.controlHeight;
  };

  const radius = () => {
    const t = token();
    const s = mergedSize();
    if (s === "small") return t.borderRadiusSM;
    if (s === "large") return t.borderRadiusLG;
    return t.borderRadius;
  };

  const fontSize = () => {
    const t = token();
    return mergedSize() === "large" ? t.fontSizeLG : t.fontSize;
  };

  const paddingHorizontal = () => {
    const t = token();
    const s = mergedSize();
    if (s === "small") return t.paddingXS - 1;
    return t.controlPaddingHorizontal - 1;
  };

  const addonStyle = computed<ViewStyle>(() => {
    const t = token();
    const variant = props.variant ?? "outlined";
    const isDisabled = Boolean(props.disabled);
    const r = radius();
    const p = pos();
    const isVert = compact?.compactDirection() === "vertical";

    let bg: string | undefined = t.colorFillAlter;
    let borderColor: string | undefined = t.colorBorder;
    let borderWidth = t.lineWidth;

    if (props.status === "error") {
      borderColor = t.colorError;
    } else if (props.status === "warning") {
      borderColor = t.colorWarning;
    }

    if (variant === "filled") {
      bg = t.colorFillTertiary;
      borderColor = props.status === "error"
        ? t.colorError
        : props.status === "warning"
          ? t.colorWarning
          : "transparent";
    } else if (variant === "borderless") {
      bg = "transparent";
      borderColor = "transparent";
      borderWidth = 0;
    } else if (variant === "underlined") {
      bg = "transparent";
      borderWidth = 0;
    }

    if (isDisabled) {
      if (variant !== "underlined" && variant !== "borderless") {
        bg = t.colorBgContainerDisabled;
      }
      if (variant === "outlined" || variant === "underlined") {
        borderColor = t.colorBorderDisabled;
      }
    }

    const radiusStyle = getCompactRadiusStyle(r, p, isVert, borderWidth, cfg.direction() === "rtl");

    return {
      height: height(),
      paddingHorizontal: paddingHorizontal(),
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: bg,
      borderWidth: variant === "underlined" ? 0 : borderWidth,
      borderBottomWidth: variant === "underlined" ? t.lineWidth : borderWidth,
      borderColor,
      borderStyle: "solid",
      flexShrink: 0,
      ...radiusStyle,
    };
  });

  const textStyle = computed<TextStyle>(() => {
    const t = token();
    let color = t.colorText;
    if (props.disabled) color = t.colorTextDisabled;
    else if (props.status === "error") color = t.colorErrorText;
    else if (props.status === "warning") color = t.colorWarningText;
    return {
      fontSize: fontSize(),
      color,
    };
  });

  return (
    <View
      class={props.class}
      testID={props.testID}
      style={mergeStyles(addonStyle(), props.style)}
    >
      {renderTintedNode(
        props.children,
        () => (typeof textStyle().color === "string" ? (textStyle().color as string) : undefined),
        textStyle(),
      )}
    </View>
  );
}

function SpaceComponent(props: SpaceProps): JSX.Element {
  const { token } = useToken();

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const isVertical = computed<boolean>(() => {
    if (props.vertical) return true;
    return (props.orientation ?? props.direction) === "vertical";
  });

  const gaps = computed<[number, number]>(() => {
    const t = token();
    const sz = props.size ?? "small";
    if (Array.isArray(sz)) {
      return [
        resolveSpaceSize(sz[0], t.sizeXS, t),
        resolveSpaceSize(sz[1], t.sizeXS, t),
      ];
    }
    const g = resolveSpaceSize(sz, t.sizeXS, t);
    return [g, g];
  });

  const separatorNode = () => props.separator ?? props.split;

  return (
    <If
      when={!props.compact}
      else={
        <SpaceCompact
          direction={isVertical() ? "vertical" : "horizontal"}
          size={typeof props.size === "string" ? props.size : undefined}
          class={cx(props.rootClass, props.class)}
          style={props.style}
          testID={props.testID}
        >
          {props.children}
        </SpaceCompact>
      }
    >
      {() => {
        const flattenValidChildren = (node: JSX.Element): JSX.Element[] => {
          if (Array.isArray(node)) {
            const out: JSX.Element[] = [];
            for (const item of node) {
              out.push(...flattenValidChildren(item));
            }
            return out;
          }
          return isEmptyNode(node) ? [] : [node];
        };

        const renderContent = (): JSX.Element => {
          const sep = separatorNode();
          const hasItemSlot = Boolean(sem().classes.item || sem().styles.item);
          if (isEmptyNode(sep) && !hasItemSlot) {
            return renderNode(props.children, { color: token().colorText, fontSize: token().fontSize });
          }
          const valid = flattenValidChildren(props.children);
          if (valid.length === 0) return null;
          const out: JSX.Element[] = [];
          valid.forEach((child, idx) => {
            if (isFunc(child)) {
              out.push(renderNode(child, { color: token().colorText, fontSize: token().fontSize }));
            } else {
              out.push(
                <View class={sem().classes.item} style={sem().styles.item}>
                  {renderNode(child, { color: token().colorText, fontSize: token().fontSize })}
                </View>,
              );
            }
            if (!isEmptyNode(sep) && idx < valid.length - 1) {
              out.push(
                <View
                  class={sem().classes.separator}
                  style={mergeStyles(
                    { alignItems: "center", justifyContent: "center" },
                    sem().styles.separator,
                  )}
                >
                  {renderNode(sep, { color: token().colorTextQuaternary, fontSize: token().fontSize })}
                </View>,
              );
            }
          });
          return out;
        };

        return (
          <View
            class={cx(props.rootClass, props.class, sem().classes.root)}
            testID={props.testID}
            style={mergeStyles(
              {
                display: "flex",
                flexDirection: isVertical() ? "column" : "row",
                flexWrap: props.wrap ? "wrap" : "nowrap",
                alignItems: mapAlign(props.align, isVertical()),
                columnGap: gaps()[0],
                rowGap: gaps()[1],
              },
              sem().styles.root,
              props.style,
            )}
          >
            {renderContent()}
          </View>
        );
      }}
    </If>
  );
}

export const Space = Object.assign(SpaceComponent, {
  Compact: SpaceCompact,
  Addon: SpaceAddon,
});

export { SpaceCompactContext, type SpaceCompactItemContextValue, type SpaceCompactPosition };
export default Space;
