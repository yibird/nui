import { Animated, cleanup, context, createAnimatedValue, effect, signal, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { EASE_IN_OUT } from "../_constant/motion";
import { motionDuration } from "../_internal";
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

export function MenuInlineMotion(props: {
  open: boolean;
  children: JSX.Element;
  class?: string;
  style?: StyleProp<ViewStyle>;
  onLayoutAnimate?: (duration: number) => void;
}): JSX.Element {
  const { token } = useToken();
  const mounted = signal<boolean>(Boolean(props.open));
  const collapsing = signal<boolean>(false);
  const opacity = createAnimatedValue(props.open ? 1 : 0);
  const ty = createAnimatedValue(props.open ? 0 : -6);
  let animGen = 0;
  let activeAnim: { stop: () => void } | null = null;
  let wasOpen = Boolean(props.open);

  cleanup(() => {
    animGen += 1;
    activeAnim?.stop();
    activeAnim = null;
  });

  effect(() => {
    const isOpen = Boolean(props.open);
    const useMotion = token().motion !== false;
    const dur = motionDuration(token(), 200);
    if (isOpen) {
      const openingFresh = !mounted();
      const reversingCollapse = collapsing();
      if (openingFresh || !wasOpen || reversingCollapse) {
        animGen += 1;
        activeAnim?.stop();
        activeAnim = null;
        if (useMotion) {
          props.onLayoutAnimate?.(dur);
        }
        collapsing.set(false);
        mounted.set(true);
        if (!useMotion) {
          opacity.set(1);
          ty.set(0);
        } else {
          if (openingFresh) {
            opacity.set(0);
            ty.set(-6);
          }
          const anim = Animated.parallel([
            Animated.timing(opacity, { toValue: 1, duration: dur, easing: EASE_IN_OUT }),
            Animated.timing(ty, { toValue: 0, duration: dur, easing: EASE_IN_OUT }),
          ]);
          activeAnim = anim;
          anim.start();
        }
      }
      wasOpen = true;
    } else if (wasOpen || mounted()) {
      wasOpen = false;
      animGen += 1;
      const gen = animGen;
      activeAnim?.stop();
      activeAnim = null;
      if (!useMotion) {
        opacity.set(0);
        ty.set(-6);
        collapsing.set(false);
        mounted.set(false);
        return;
      }
      props.onLayoutAnimate?.(dur);
      collapsing.set(true);
      const anim = Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: dur, easing: EASE_IN_OUT }),
        Animated.timing(ty, { toValue: -6, duration: dur, easing: EASE_IN_OUT }),
      ]);
      activeAnim = anim;
      anim.start(({ finished }) => {
        if (finished && gen === animGen && !props.open) {
          activeAnim = null;
          collapsing.set(false);
          mounted.set(false);
        }
      });
    }
  });

  return (
    <If when={mounted()}>
      <View
        class={props.class}
        style={mergeStyles(
          {
            overflow: "hidden",
            opacity,
            pointerEvents: props.open ? "auto" : "none",
            transform: [{ translateY: ty }],
          },
          props.style,
          collapsing()
            ? {
                height: 0,
                paddingVertical: 0,
                paddingTop: 0,
                paddingBottom: 0,
                marginVertical: 0,
                marginTop: 0,
                marginBottom: 0,
                overflow: "hidden",
              }
            : undefined,
        )}
      >
        {props.children}
      </View>
    </If>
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
