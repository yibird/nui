import { Animated, cleanup, context, createAnimatedValue, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { EASE_IN_OUT } from "../_constant/motion";
import { isArray, isFunc, isNumber, isPlainObject, isString } from "../_utils/is";
import { renderNode } from "../_utils/render";
import { mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { bindIconColor } from "../_icons";
import type {
  ItemType,
  MenuClassNamesSchema,
  MenuContextProps,
  MenuPopupSemanticStyles,
  MenuStylesSchema,
  MenuTheme,
  OverrideContextProps,
} from "./types";

export const MenuOverrideContext = context<OverrideContextProps | null>(null);

export function useOverrideContext(): OverrideContextProps | null {
  return MenuOverrideContext();
}

export const MenuContext = context<MenuContextProps | undefined>(undefined);

export function useMenuContext(): MenuContextProps | undefined {
  return MenuContext();
}

export function getPopupClassName(classes: MenuClassNamesSchema): string | undefined {
  const p = classes.popup;
  if (!p) return undefined;
  return isString(p) ? p : p.root;
}

export function getPopupStyle(styles: MenuStylesSchema): StyleProp<ViewStyle> | undefined {
  const p = styles.popup;
  if (!p) return undefined;
  if (isPlainObject(p) && "root" in p) {
    return (p as MenuPopupSemanticStyles).root;
  }
  return p as StyleProp<ViewStyle>;
}

export function collectDescendantKeys(items?: ItemType[]): string[] {
  const out: string[] = [];
  if (!items) return out;
  for (const item of items) {
    if (!item) continue;
    if ("children" in item && isArray(item.children)) {
      if (item.key !== undefined) out.push(String(item.key));
      out.push(...collectDescendantKeys(item.children as ItemType[]));
    } else if (item.key !== undefined && item.type !== "divider") {
      out.push(String(item.key));
    }
  }
  return out;
}

export function resolveMenuColors(theme: MenuTheme, token: ReturnType<ReturnType<typeof useToken>["token"]>, isDropdown = false) {
  if (theme === "dark") {
    return {
      bg: "#001529",
      subBg: "#000c17",
      popupBg: "#001529",
      text: "rgba(255, 255, 255, 0.65)",
      textActive: "#ffffff",
      textSelected: "#ffffff",
      selectedBg: token.colorPrimary,
      selectedHoverBg: token.colorPrimary,
      hoverBg: "transparent",
      groupText: "rgba(255, 255, 255, 0.65)",
      divider: "rgba(255, 255, 255, 0.12)",
      disabledText: "rgba(255, 255, 255, 0.25)",
      dangerText: token.colorError,
      dangerHoverText: isDropdown ? "#ffffff" : token.colorErrorHover,
      dangerHoverBg: isDropdown ? token.colorError : "transparent",
      dangerSelectedBg: token.colorError,
      dangerSelectedText: "#ffffff",
    };
  }
  return {
    bg: token.colorBgContainer,
    subBg: token.colorFillQuaternary,
    popupBg: token.colorBgElevated,
    text: token.colorText,
    textActive: token.colorText,
    textSelected: token.colorPrimary,
    selectedBg: token.controlItemBgActive,
    selectedHoverBg: token.controlItemBgActiveHover,
    hoverBg: isDropdown ? token.controlItemBgHover : token.colorFillSecondary,
    groupText: token.colorTextDescription,
    divider: token.colorSplit,
    disabledText: token.colorTextDisabled,
    dangerText: token.colorError,
    dangerHoverText: isDropdown ? token.colorTextLightSolid : token.colorError,
    dangerHoverBg: isDropdown ? token.colorError : token.colorErrorBg,
    dangerSelectedBg: token.colorErrorBg,
    dangerSelectedText: token.colorError,
  };
}

export function MenuInlineMotion(props: { children: JSX.Element; class?: string; style?: StyleProp<ViewStyle> }): JSX.Element {
  const { token } = useToken();
  const useMotion = token().motion !== false;
  const opacity = createAnimatedValue(useMotion ? 0 : 1);
  const ty = createAnimatedValue(useMotion ? -6 : 0);

  if (useMotion) {
    const anim = Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 200, easing: EASE_IN_OUT }),
      Animated.timing(ty, { toValue: 0, duration: 200, easing: EASE_IN_OUT }),
    ]);
    anim.start();
    cleanup(() => anim.stop());
  }

  return (
    <View
      class={props.class}
      style={mergeStyles(
        {
          overflow: "hidden",
          opacity,
          transform: [{ translateY: ty }],
        },
        props.style,
      )}
    >
      {props.children}
    </View>
  );
}

let autoKeySeq = 0;
export function makeAutoKey(prefix: string): string {
  autoKeySeq += 1;
  return `${prefix}-${autoKeySeq}`;
}

export function renderMenuIcon(
  iconNode: JSX.Element | undefined,
  getColor: () => string,
  getSize: () => number,
): JSX.Element {
  let resolved: unknown = iconNode;
  for (let i = 0; i < 8 && isFunc(resolved); i++) {
    resolved = (resolved as () => unknown)();
  }
  if (isString(resolved) || isNumber(resolved)) {
    return renderNode(resolved, { color: getColor(), fontSize: getSize() });
  }
  bindIconColor(resolved, getColor);
  if (isArray(resolved)) {
    return renderNode(resolved as JSX.Element, { color: getColor(), fontSize: getSize() });
  }
  return renderNode(resolved as JSX.Element);
}
