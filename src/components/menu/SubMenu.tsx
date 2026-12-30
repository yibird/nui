import { Animated, cleanup, computed, createAnimatedValue, effect, signal, View } from "nsh";
import type { JSX, ViewRef } from "nsh";
import { motionDuration, PopupOverlay, type AntdPlacement } from "../_internal";
import { EASE_IN_OUT } from "../_constant/motion";
import { isFunc } from "../_utils/is";
import { renderNode } from "../_utils/render";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig } from "../config-provider";
import { Left, IconColorContext, renderTintedNode, Right } from "../_icons";
import { getPopupClassName, getPopupStyle, makeAutoKey, MenuContext, MenuInlineMotion, renderMenuIcon, resolveMenuColors } from "./context";
import type { MenuContextProps, SubMenuProps } from "./types";

interface SubMenuInternalProps extends SubMenuProps {
  descendantKeys?: string[];
}

export function SubMenu(props: SubMenuInternalProps): JSX.Element {
  const ctx = MenuContext();
  const { token } = useToken();
  const cfg = useConfig();
  const isRtl = () => cfg.direction() === "rtl";
  const hovered = signal(false);
  const popupOpenLocal = signal(false);
  const jsxDescendantKeys = signal<string[]>([]);
  let anchorRef: ViewRef | null = null;
  let openTimer: ReturnType<typeof setTimeout> | null = null;
  let leaveTimer: ReturnType<typeof setTimeout> | null = null;

  const subKey = String(props.eventKey ?? props.key ?? makeAutoKey("submenu"));
  const mode = () => ctx?.mode() ?? "vertical";
  const theme = () => props.theme ?? ctx?.theme() ?? "light";
  const isDropdown = Boolean(ctx?.isDropdown);
  const ownColors =
    props.theme !== undefined
      ? computed(() => resolveMenuColors(theme(), token(), isDropdown))
      : undefined;
  const colors = () => ownColors ? ownColors() : (ctx?.colors ? ctx.colors() : resolveMenuColors(theme(), token(), isDropdown));
  const level = ctx?.level ?? 1;
  const inPopup = ctx?.inPopup ?? false;
  const isInline = () => mode() === "inline" && !ctx?.inlineCollapsed() && !inPopup;
  const isHorizontalTop = () => mode() === "horizontal" && !inPopup;
  const isCollapsedTop = () => Boolean(ctx?.inlineCollapsed() && level === 1 && !inPopup);
  const useClick = () => isInline() || (ctx?.triggerSubMenuAction() ?? "hover") === "click";
  const isKeyOpen = () =>
    ctx?.openKeySet ? ctx.openKeySet().has(subKey) : Boolean(ctx?.openKeys().includes(subKey));

  const isControlledTop = () => Boolean(ctx?.isControlledOpen?.() && !inPopup && !isCollapsedTop());

  const isOpen = () => {
    if (isInline() || isControlledTop()) return isKeyOpen();
    return popupOpenLocal() || (isKeyOpen() && !inPopup && !isCollapsedTop());
  };

  effect(() => {
    const keyOpen = isKeyOpen();
    const inline = isInline();
    if (inline || (!keyOpen && !inPopup && !isCollapsedTop())) {
      popupOpenLocal.set(false);
    }
  });

  const arrowSize = () => (token().fontSize / 7) * 5;
  const arrowOffset = () => arrowSize() * 0.25;
  const arrowBarW = () => arrowSize() * 0.6;
  const arrowBarH = () => arrowSize() * 0.15;
  const arrowShiftY = () => arrowOffset() * Math.SQRT1_2;

  const arrowProgress = createAnimatedValue(isOpen() ? 1 : 0);
  let activeArrowAnim: { stop: () => void } | null = null;
  cleanup(() => {
    activeArrowAnim?.stop();
    activeArrowAnim = null;
  });

  let prevInline = isInline();
  effect(() => {
    const open = isOpen();
    const inline = isInline();
    if (!inline) {
      prevInline = false;
      return;
    }
    const modeChanged = !prevInline;
    prevInline = true;
    activeArrowAnim?.stop();
    if (modeChanged || token().motion === false) {
      activeArrowAnim = null;
      arrowProgress.set(open ? 1 : 0);
      return;
    }
    const anim = Animated.timing(arrowProgress, {
      toValue: open ? 1 : 0,
      duration: motionDuration(token(), 300),
      easing: EASE_IN_OUT,
    });
    activeArrowAnim = anim;
    anim.start();
  });

  const hasSelectedChild = () => {
    if (props.descendantKeys && props.descendantKeys.length > 0) {
      if (ctx?.subMenuSelectedKeys(props.descendantKeys)) return true;
    }
    const jsxKeys = jsxDescendantKeys();
    if (jsxKeys.length > 0) {
      return Boolean(ctx?.subMenuSelectedKeys(jsxKeys));
    }
    return false;
  };

  const clearTimers = () => {
    if (openTimer !== null) {
      clearTimeout(openTimer);
      openTimer = null;
    }
    if (leaveTimer !== null) {
      clearTimeout(leaveTimer);
      leaveTimer = null;
    }
  };
  cleanup(clearTimers);

  const openPopup = () => {
    clearTimers();
    if (!isControlledTop()) {
      popupOpenLocal.set(true);
    }
    if (!isKeyOpen()) {
      ctx?.onSubMenuToggle(subKey, true);
    }
  };

  const scheduleOpen = () => {
    clearTimers();
    const delayMs = Math.max(0, Math.round((ctx?.subMenuOpenDelay() ?? 0) * 1000));
    if (delayMs === 0) {
      openPopup();
      return;
    }
    openTimer = setTimeout(openPopup, delayMs);
  };

  const closePopup = () => {
    clearTimers();
    popupOpenLocal.set(false);
    if (isKeyOpen()) {
      ctx?.onSubMenuToggle(subKey, false);
    }
  };

  const scheduleClose = () => {
    clearTimers();
    const delayMs = Math.max(0, Math.round((ctx?.subMenuCloseDelay() ?? 0.1) * 1000));
    if (delayMs === 0) {
      closePopup();
      return;
    }
    leaveTimer = setTimeout(() => {
      closePopup();
    }, delayMs);
  };

  const handleTitlePress = () => {
    if (props.disabled) return;
    props.onTitleClick?.({ key: subKey });
    if (isInline()) {
      ctx?.onSubMenuToggle(subKey, !isKeyOpen());
    } else if (useClick()) {
      if (isOpen()) closePopup();
      else openPopup();
    }
  };

  const titleColor = () => {
    const c = colors();
    if (props.disabled) return c.disabledText;
    if (isHorizontalTop() && theme() === "light" && (hasSelectedChild() || isOpen() || hovered())) {
      return token().colorPrimary;
    }
    if (hasSelectedChild() || (isHorizontalTop() && isOpen())) return theme() === "dark" ? "#ffffff" : token().colorPrimary;
    if (hovered()) return c.textActive;
    return c.text;
  };

  const paddingLeft = () => {
    if (isHorizontalTop()) return token().padding;
    if (isCollapsedTop()) return 0;
    if (isDropdown) return 12;
    if (isInline()) return level * (ctx?.inlineIndent() ?? 24) - 8;
    return token().padding;
  };

  const iconSize = () => (isCollapsedTop() ? 16 : isDropdown ? 12 : 14);
  const placement = (): AntdPlacement =>
    isHorizontalTop() ? (isRtl() ? "bottomRight" : "bottomLeft") : (isRtl() ? "leftTop" : "rightTop");

  const renderExpandIcon = () => {
    if (isCollapsedTop() || isHorizontalTop()) return null;
    const custom = ctx?.expandIcon();
    if (custom !== undefined) {
      return isFunc(custom)
        ? custom({ isOpen: isOpen(), isSubMenu: true, disabled: props.disabled })
        : custom;
    }
    if (isInline()) {
      const sz = arrowSize();
      const off = arrowOffset();
      const barW = arrowBarW();
      const barH = arrowBarH();
      const shiftY = arrowShiftY();
      const barBaseTop = (sz - barH) / 2;
      const barBaseLeft = (sz - barW) / 2;
      return (
        <View
          style={{
            position: "relative",
            width: sz,
            height: sz,
            flexShrink: 0,
            transform: [
              {
                translateY: arrowProgress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [shiftY, -shiftY],
                }),
              },
            ],
          }}
        >
          <View
            style={{
              position: "absolute",
              top: barBaseTop,
              left: barBaseLeft,
              width: barW,
              height: barH,
              borderRadius: token().borderRadius,
              backgroundColor: titleColor(),
              transitionProperty: "background-color",
              transitionDuration: motionDuration(token(), 300),
              transitionTimingFunction: "cubic-bezier(0.645, 0.045, 0.355, 1)",
              transform: [
                {
                  rotate: arrowProgress.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["-45deg", "45deg"],
                  }),
                },
                { translateX: off },
              ],
            }}
          />
          <View
            style={{
              position: "absolute",
              top: barBaseTop,
              left: barBaseLeft,
              width: barW,
              height: barH,
              borderRadius: token().borderRadius,
              backgroundColor: titleColor(),
              transitionProperty: "background-color",
              transitionDuration: motionDuration(token(), 300),
              transitionTimingFunction: "cubic-bezier(0.645, 0.045, 0.355, 1)",
              transform: [
                {
                  rotate: arrowProgress.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["45deg", "-45deg"],
                  }),
                },
                { translateX: -off },
              ],
            }}
          />
        </View>
      );
    }
    const arrowCol = props.disabled
      ? colors().disabledText
      : isDropdown && theme() !== "dark"
        ? token().colorIcon
        : titleColor();
    return isRtl() ? <Left size={11} color={arrowCol} /> : <Right size={11} color={arrowCol} />;
  };

  const registerDescendantKey = (key: string) => {
    jsxDescendantKeys.update((prev) => (prev.includes(key) ? prev : [...prev, key]));
    const parentUnreg = ctx?.registerSubMenuChildKey?.(key);
    return () => {
      jsxDescendantKeys.update((prev) => prev.filter((k) => k !== key));
      parentUnreg?.();
    };
  };

  const childCtx: MenuContextProps | undefined = ctx
    ? {
        ...ctx,
        theme,
        colors: ownColors ?? ctx.colors,
        level: isInline() ? level + 1 : 1,
        keyPath: [subKey, ...ctx.keyPath],
        inPopup: !isInline(),
        inGroup: false,
        registerSubMenuChildKey: registerDescendantKey,
        onItemClick: (info) => {
          if (!isInline()) {
            closePopup();
          }
          ctx.onItemClick(info);
        },
        closeAllPopups: () => {
          closePopup();
          ctx.closeAllPopups();
        },
        cancelParentClose: () => {
          clearTimers();
          ctx.cancelParentClose?.();
        },
        scheduleParentClose: () => {
          scheduleClose();
          ctx.scheduleParentClose?.();
        },
      }
    : undefined;

  const popupBody = () => {
    const inner = (
      <View class={cx(ctx ? getPopupClassName(ctx.classes()) : undefined, props.popupClass)}>
        {props.children}
      </View>
    );
    return ctx?.popupRender ? ctx.popupRender(inner) : inner;
  };

  return (
    <View
      class={cx(ctx?.classes().subMenu?.item, props.class)}
      style={props.style}
      onMouseEnter={() => {
        if (props.disabled) return;
        hovered.set(true);
        if (!isInline() && !useClick()) scheduleOpen();
      }}
      onMouseLeave={() => {
        hovered.set(false);
        if (!isInline() && !useClick()) scheduleClose();
      }}
    >
      <View
        ref={(el) => {
          anchorRef = el;
        }}
        role="menuitem"
        disabled={props.disabled}
        focusable={!props.disabled}
        focusVisibleStyle={{
          outlineWidth: 2,
          outlineOffset: -2,
          outlineColor: token().colorPrimaryBorder,
          outlineStyle: "solid",
        }}
        accessibilityState={{ expanded: isOpen(), disabled: props.disabled }}
        onPress={handleTitlePress}
        onKeyDown={
          props.disabled
            ? undefined
            : (e) => {
                if (e.key === "Enter" || e.key === " ") handleTitlePress();
              }
        }
        class={ctx?.classes().subMenu?.itemTitle}
        style={mergeStyles(
          isHorizontalTop()
            ? {
                position: "relative",
                flexDirection: "row",
                alignItems: "center",
                height: 46,
                paddingHorizontal: token().padding,
                gap: 10,
                marginBottom: theme() === "dark" ? 0 : -1,
                backgroundColor:
                  theme() === "dark"
                    ? hasSelectedChild()
                      ? token().colorPrimary
                      : "transparent"
                    : "transparent",
                cursor: props.disabled ? "not-allowed" : "pointer",
                transitionProperty: "background-color, color",
                transitionDuration: motionDuration(token(), 200),
                transitionTimingFunction: "cubic-bezier(0.645, 0.045, 0.355, 1)",
              }
            : {
                flexDirection: "row",
                alignItems: "center",
                justifyContent: isCollapsedTop() ? "center" : "flex-start",
                minHeight: isDropdown ? token().controlHeight : token().controlHeightLG,
                height: isDropdown ? undefined : token().controlHeightLG,
                marginHorizontal: isDropdown ? 0 : 4,
                marginBottom: isDropdown ? 0 : 4,
                paddingLeft: isRtl() ? (isCollapsedTop() ? 0 : isDropdown ? 8 : token().padding) : paddingLeft(),
                paddingRight: isRtl() ? paddingLeft() : (isCollapsedTop() ? 0 : isDropdown ? 8 : token().padding),
                paddingVertical: isDropdown ? 5 : 0,
                borderRadius: isDropdown ? token().borderRadiusSM : token().borderRadiusLG,
                gap: isCollapsedTop() ? 0 : isDropdown ? 8 : 10,
                backgroundColor:
                  isCollapsedTop() && hasSelectedChild()
                    ? colors().selectedBg
                    : hovered() && !props.disabled
                      ? colors().hoverBg
                      : "transparent",
                cursor: props.disabled ? "not-allowed" : "pointer",
                transitionProperty: "background-color, color",
                transitionDuration: motionDuration(token(), isDropdown ? 200 : 300),
                transitionTimingFunction: "cubic-bezier(0.645, 0.045, 0.355, 1)",
              },
          ctx?.styles().subMenu?.itemTitle,
        )}
      >
        <If when={props.icon !== undefined}>
          <IconColorContext.Provider value={() => titleColor()}>
            <View
              class={ctx?.classes().subMenu?.itemIcon}
              style={mergeStyles({ flexShrink: 0, minWidth: isDropdown ? 14 : undefined, alignItems: "center", justifyContent: "center" }, ctx?.styles().subMenu?.itemIcon)}
            >
              {() => renderMenuIcon(props.icon, titleColor, iconSize)}
            </View>
          </IconColorContext.Provider>
        </If>

        <If when={!isCollapsedTop()}>
          <IconColorContext.Provider value={() => titleColor()}>
            <View
              class={ctx?.classes().subMenu?.itemContent}
              style={mergeStyles(
                { flex: isHorizontalTop() ? undefined : 1, minWidth: 0 },
                ctx?.styles().subMenu?.itemContent,
              )}
            >
              {renderTintedNode(props.title, titleColor, {
                color: titleColor(),
                fontSize: token().fontSize,
                lineHeight: Math.round(token().fontSize * token().lineHeight),
                fontWeight: 400,
                numberOfLines: 1,
              })}
            </View>
          </IconColorContext.Provider>
        </If>

        <If when={!isCollapsedTop() && ctx?.itemIcon}>
          {() => ctx!.itemIcon!({ isSelected: hasSelectedChild(), isOpen: isOpen(), isSubMenu: true, disabled: props.disabled })}
        </If>

        {renderExpandIcon()}

        <If when={isHorizontalTop() && theme() === "light"}>
          <View
            style={{
              position: "absolute",
              left: 16,
              right: 16,
              bottom: 0,
              height: 2,
              pointerEvents: "none",
              backgroundColor: !props.disabled && (hasSelectedChild() || isOpen() || hovered())
                ? token().colorPrimary
                : "transparent",
              transitionProperty: "background-color",
              transitionDuration: motionDuration(token(), 300),
              transitionTimingFunction: "cubic-bezier(0.645, 0.045, 0.355, 1)",
            }}
          />
        </If>
      </View>

      <MenuContext.Provider value={childCtx}>
        <MenuInlineMotion
          open={isInline() && isOpen()}
          onLayoutAnimate={(dur) => ctx?.animateInlineLayout?.(dur)}
          class={ctx?.classes().subMenu?.list}
          style={mergeStyles(
            {
              backgroundColor: colors().subBg,
              paddingVertical: 2,
            },
            ctx?.styles().subMenu?.list,
          )}
        >
          {props.children}
        </MenuInlineMotion>
      </MenuContext.Provider>

      <If when={!isInline()}>
        <PopupOverlay
          open={isOpen()}
          anchor={anchorRef}
          placement={placement()}
          motion="zoom"
          duration={200}
          offset={props.popupOffset ? (isHorizontalTop() ? props.popupOffset[1] : props.popupOffset[0]) : 4}
          onPressOutside={closePopup}
          onCancel={closePopup}
          onMouseEnter={() => {
            if (!useClick()) {
              clearTimers();
              ctx?.cancelParentClose?.();
            }
          }}
          onMouseLeave={() => {
            if (!useClick()) {
              scheduleClose();
              ctx?.scheduleParentClose?.();
            }
          }}
          style={mergeStyles(
            {
              minWidth: isDropdown ? 120 : 160,
              backgroundColor: colors().popupBg,
              borderRadius: token().borderRadiusLG,
              padding: isDropdown ? 4 : 0,
              paddingTop: 4,
              paddingBottom: isDropdown ? 4 : 0,
              boxShadow: token().boxShadowSecondary,
              ...(isHorizontalTop() && props.popupOffset?.[0] ? { marginLeft: props.popupOffset[0] } : {}),
              ...(!isHorizontalTop() && props.popupOffset?.[1] ? { marginTop: props.popupOffset[1] } : {}),
            },
            ctx ? getPopupStyle(ctx.styles()) : undefined,
            props.popupStyle,
          )}
        >
          <MenuContext.Provider value={childCtx}>
            {popupBody}
          </MenuContext.Provider>
        </PopupOverlay>
      </If>
    </View>
  );
}
