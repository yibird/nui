import { signal, View } from "nsh";
import type { JSX } from "nsh";
import { renderNode } from "../_utils/render";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { IconColorContext } from "../_icons";
import { Tooltip } from "../tooltip";
import { makeAutoKey, MenuContext, renderMenuIcon, resolveMenuColors } from "./context";
import type { MenuContextProps, MenuDividerProps, MenuInfo, MenuItemGroupProps, MenuItemProps } from "./types";

export function MenuDivider(props: MenuDividerProps): JSX.Element {
  const ctx = MenuContext();
  const { token } = useToken();
  const isDropdown = Boolean(ctx?.isDropdown);
  const colors = () => (ctx?.colors ? ctx.colors() : resolveMenuColors(ctx?.theme() ?? "light", token(), isDropdown));

  return (
    <View
      class={props.class}
      style={mergeStyles(
        {
          height: 0,
          borderTopWidth: 1,
          borderStyle: props.dashed ? "dashed" : "solid",
          borderColor: colors().divider,
          marginVertical: isDropdown ? 4 : 1,
        },
        props.style,
      )}
    />
  );
}

export function MenuItemGroup(props: MenuItemGroupProps): JSX.Element {
  const ctx = MenuContext();
  const { token } = useToken();
  const isDropdown = Boolean(ctx?.isDropdown);
  const colors = () => (ctx?.colors ? ctx.colors() : resolveMenuColors(ctx?.theme() ?? "light", token(), isDropdown));
  const collapsedTop = () => Boolean(ctx && ctx.inlineCollapsed() && ctx.level === 1 && !ctx.inPopup);
  const childCtx: MenuContextProps | undefined = ctx ? { ...ctx, inGroup: true } : undefined;

  return (
    <View class={props.class} style={props.style}>
      <If when={!collapsedTop() && props.title !== undefined}>
        <View
          style={{
            paddingVertical: isDropdown ? 5 : token().paddingXS,
            paddingLeft: isDropdown
              ? 12
              : ctx?.mode() === "inline" && !ctx.inPopup
                ? (ctx?.level ?? 1) * (ctx?.inlineIndent() ?? 24) - 8
                : token().padding,
            paddingRight: isDropdown ? 12 : token().padding,
          }}
        >
          {renderNode(props.title, {
            color: colors().groupText,
            fontSize: token().fontSize,
            lineHeight: Math.round(token().fontSize * token().lineHeight),
          })}
        </View>
      </If>
      <MenuContext.Provider value={childCtx}>
        <View>{props.children}</View>
      </MenuContext.Provider>
    </View>
  );
}

export function MenuItem(props: MenuItemProps): JSX.Element {
  const ctx = MenuContext();
  const { token } = useToken();
  const hovered = signal(false);
  const itemKey = String(props.eventKey ?? props.key ?? makeAutoKey("menu-item"));

  const mode = () => ctx?.mode() ?? "vertical";
  const theme = () => ctx?.theme() ?? "light";
  const isDropdown = Boolean(ctx?.isDropdown);
  const colors = () => (ctx?.colors ? ctx.colors() : resolveMenuColors(theme(), token(), isDropdown));
  const level = ctx?.level ?? 1;
  const inPopup = ctx?.inPopup ?? false;
  const inGroup = ctx?.inGroup ?? false;
  const isHorizontalTop = () => mode() === "horizontal" && !inPopup;
  const isCollapsedTop = () => Boolean(ctx?.inlineCollapsed() && level === 1 && !inPopup);
  const isSelected = () =>
    ctx?.selectedKeySet ? ctx.selectedKeySet().has(itemKey) : Boolean(ctx?.selectedKeys().includes(itemKey));

  const keyPath = () => [itemKey, ...(ctx?.keyPath ?? [])];

  const handlePress = () => {
    if (props.disabled) return;
    const info: MenuInfo = { key: itemKey, keyPath: keyPath() };
    props.onClick?.(info);
    props.onPress?.(info);
    ctx?.onItemClick(info);
  };

  const textColor = () => {
    const c = colors();
    if (props.disabled) return c.disabledText;
    if (props.danger) {
      if (isHorizontalTop() && theme() === "dark" && isSelected()) return "#ffffff";
      if (isSelected()) return c.dangerSelectedText;
      if (hovered()) return c.dangerHoverText;
      return c.dangerText;
    }
    if (isHorizontalTop() && theme() === "light" && (isSelected() || hovered())) {
      return token().colorPrimary;
    }
    if (isSelected()) return c.textSelected;
    if (hovered()) return c.textActive;
    return c.text;
  };

  const bgColor = () => {
    const c = colors();
    if (isHorizontalTop()) {
      if (props.disabled) return "transparent";
      if (theme() === "dark") {
        if (isSelected()) return props.danger ? token().colorError : token().colorPrimary;
        return "transparent";
      }
      return "transparent";
    }
    if (props.disabled) return "transparent";
    if (isSelected()) {
      if (props.danger) return hovered() && isDropdown ? c.dangerHoverBg : c.dangerSelectedBg;
      return hovered() && isDropdown ? c.selectedHoverBg : c.selectedBg;
    }
    if (hovered()) {
      return props.danger ? c.dangerHoverBg : c.hoverBg;
    }
    return "transparent";
  };

  const paddingLeft = () => {
    if (isHorizontalTop()) return token().padding;
    if (isCollapsedTop()) return 0;
    if (isDropdown) return inGroup ? 24 : 12;
    if (mode() === "inline" && !inPopup) return level * (ctx?.inlineIndent() ?? 24) - 8;
    return inGroup ? 28 : token().padding;
  };

  const iconSize = () => (isCollapsedTop() ? 16 : isDropdown ? 12 : 14);
  const labelContent = () => props.children ?? props.title;

  const rowEl = (
    <View
      role={props.role ?? "menuitem"}
      disabled={props.disabled}
      accessibilityState={{ selected: isSelected(), disabled: props.disabled }}
      onPress={handlePress}
      onMouseEnter={() => {
        if (props.disabled) return;
        hovered.set(true);
        props.onMouseEnter?.({ key: itemKey });
      }}
      onMouseLeave={() => {
        hovered.set(false);
        props.onMouseLeave?.({ key: itemKey });
      }}
      class={cx(ctx?.classes().item, props.class)}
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
              backgroundColor: bgColor(),
              cursor: props.disabled ? "not-allowed" : "pointer",
              transitionProperty: "background-color, color",
              transitionDuration: 200,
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
              paddingLeft: paddingLeft(),
              paddingRight: isCollapsedTop() ? 0 : isDropdown ? 12 : token().padding,
              paddingVertical: isDropdown ? 5 : 0,
              borderRadius: isDropdown || inPopup ? token().borderRadiusSM : token().borderRadiusLG,
              gap: isCollapsedTop() ? 0 : isDropdown ? 8 : 10,
              backgroundColor: bgColor(),
              cursor: props.disabled ? "not-allowed" : "pointer",
              transitionProperty: "background-color, border-color, color",
              transitionDuration: isDropdown ? 200 : 300,
              transitionTimingFunction: "cubic-bezier(0.645, 0.045, 0.355, 1)",
            },
        ctx?.styles().item,
        props.style,
      )}
    >
      <If when={props.icon !== undefined}>
        <IconColorContext.Provider value={() => textColor()}>
          <View
            class={ctx?.classes().itemIcon}
            style={mergeStyles({ flexShrink: 0, minWidth: isDropdown ? 14 : undefined, alignItems: "center", justifyContent: "center" }, ctx?.styles().itemIcon)}
          >
            {() => renderMenuIcon(props.icon, textColor, iconSize)}
          </View>
        </IconColorContext.Provider>
      </If>

      <If when={!isCollapsedTop()}>
        <IconColorContext.Provider value={() => textColor()}>
          <View
            class={ctx?.classes().itemContent}
            style={mergeStyles(
              {
                flex: isHorizontalTop() ? undefined : 1,
                minWidth: 0,
              },
              ctx?.styles().itemContent,
            )}
          >
            {renderNode(labelContent(), {
              color: textColor(),
              fontSize: token().fontSize,
              lineHeight: Math.round(token().fontSize * token().lineHeight),
              fontWeight: 400,
              numberOfLines: 1,
            })}
          </View>
        </IconColorContext.Provider>
      </If>

      <If when={!isCollapsedTop() && props.extra !== undefined}>
        <View style={{ flexShrink: 0, marginLeft: "auto", paddingLeft: isDropdown ? 16 : token().marginXS }}>
          {renderNode(props.extra, {
            color: props.danger && hovered() && isDropdown ? "#ffffff" : colors().groupText,
            fontSize: token().fontSizeSM,
          })}
        </View>
      </If>

      <If when={!isCollapsedTop() && ctx?.itemIcon}>
        {() => ctx!.itemIcon!({ isSelected: isSelected(), isSubMenu: false, disabled: props.disabled })}
      </If>

      <If when={isHorizontalTop() && theme() === "light"}>
        <View
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            bottom: 0,
            height: 2,
            pointerEvents: "none",
            backgroundColor: !props.disabled && (isSelected() || hovered())
              ? (props.danger ? token().colorError : token().colorPrimary)
              : "transparent",
            transitionProperty: "background-color",
            transitionDuration: 300,
            transitionTimingFunction: "cubic-bezier(0.645, 0.045, 0.355, 1)",
          }}
        />
      </If>
    </View>
  );

  return (
    <If when={isCollapsedTop() && props.tooltip !== false} else={rowEl}>
      {() => {
        const ttProps = typeof props.tooltip === "object" && props.tooltip ? props.tooltip : {};
        return (
          <Tooltip placement="right" title={labelContent()} {...ttProps}>
            {rowEl}
          </Tooltip>
        );
      }}
    </If>
  );
}
