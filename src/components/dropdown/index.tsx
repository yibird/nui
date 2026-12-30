import { computed, View } from "nsh";
import type { JSX } from "nsh";
import { useFloating } from "../_hooks";
import { PopupOverlay, TriggerActionContext, type AntdPlacement } from "../_internal";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig } from "../config-provider";
import { Button as NuiButton } from "../button";
import { Ellipsis } from "../_icons";
import { Menu, MenuOverrideContext } from "../menu";
import { SpaceCompact, SpaceCompactContext } from "../space";
import type { DropdownPlacement, DropdownTrigger, DropdownProps, DropdownButtonProps } from "./types";

export type { DropdownPlacement, DropdownTrigger, DropdownArrowOptions, DropdownSemanticClassNames, DropdownSemanticStyles, DropdownClassNamesType, DropdownStylesType, DropdownEmits, DropdownEmitsProps, DropdownProps, DropdownButtonProps } from "./types";

function mapDropdownPlacement(p?: DropdownPlacement, isRtl = false): AntdPlacement {
  if (!p) return isRtl ? "bottomRight" : "bottomLeft";
  if (p === "bottomCenter") return "bottom";
  if (p === "topCenter") return "top";
  return p;
}

function DropdownComponent(props: DropdownProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const isRtl = () => cfg.direction() === "rtl";
  const inCompact = SpaceCompactContext() !== null;

  const floating = useFloating({
    open: () => props.open,
    defaultOpen: () => props.defaultOpen,
    placement: () => mapDropdownPlacement(props.placement, isRtl()),
    trigger: () => props.trigger ?? ["hover"],
    disabled: () => Boolean(props.disabled),
    mouseEnterDelay: () => props.mouseEnterDelay ?? 0.15,
    mouseLeaveDelay: () => props.mouseLeaveDelay ?? 0.1,
    onOpenChange: (next, source) => {
      props.onOpenChange?.(next, { source: source === "api" ? "menu" : "trigger" });
    },
  });

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));

  const renderMenuContent = (): JSX.Element => {
    const menuProps = props.menu;
    if (!menuProps) return null;

    const menuNode = (
      <MenuOverrideContext.Provider
        value={{
          mode: "vertical",
          selectable: menuProps.selectable ?? false,
          popupMode: "dropdown",
          onClick: () => {
            if (floating.open()) floating.setOpen(false, "api");
          },
        }}
      >
        <Menu
          {...menuProps}
          mode="vertical"
          selectable={menuProps.selectable ?? false}
          class={cx(semantic().classes.menu, menuProps.class)}
          style={mergeStyles(
            {
              backgroundColor: "transparent",
              paddingVertical: 0,
              paddingHorizontal: 0,
            },
            semantic().styles.menu,
            menuProps.style,
          )}
          classes={
            typeof menuProps.classes === "function"
              ? menuProps.classes
              : {
                  ...menuProps.classes,
                  item: cx(menuProps.classes?.item, semantic().classes.item),
                  itemTitle: cx(menuProps.classes?.itemTitle, semantic().classes.itemTitle),
                  itemIcon: cx(menuProps.classes?.itemIcon, semantic().classes.itemIcon),
                  itemContent: cx(menuProps.classes?.itemContent, semantic().classes.itemContent),
                }
          }
          styles={
            typeof menuProps.styles === "function"
              ? menuProps.styles
              : {
                  ...menuProps.styles,
                  item: mergeStyles(menuProps.styles?.item, semantic().styles.item),
                  itemTitle: mergeStyles(menuProps.styles?.itemTitle, semantic().styles.itemTitle),
                  itemIcon: mergeStyles(menuProps.styles?.itemIcon, semantic().styles.itemIcon),
                  itemContent: mergeStyles(menuProps.styles?.itemContent, semantic().styles.itemContent),
                }
          }
          onClick={(info) => {
            menuProps.onClick?.(info);
            props.onMenuClick?.(info);
          }}
        />
      </MenuOverrideContext.Provider>
    );

    const renderer = props.popupRender ?? props.dropdownRender;
    return renderer ? renderer(menuNode) : menuNode;
  };

  const hasArrow = () => Boolean(props.arrow);

  return (
    <>
      <View
        ref={floating.setAnchorRef}
        class={cx(
          floating.open() && props.openClassName,
          props.rootClass,
          props.class,
        )}
        style={mergeStyles(
          {
            width: inCompact ? undefined : "fit-content",
            cursor: props.disabled ? "not-allowed" : floating.hasTrigger("click") ? "pointer" : undefined,
          },
          props.style,
        )}
        {...floating.referenceHandlers}
      >
        <TriggerActionContext.Provider value={{ onTriggerPress: floating.forwardTriggerPress }}>
          {props.children}
        </TriggerActionContext.Provider>
      </View>

      <PopupOverlay
        open={floating.open() && !props.disabled}
        anchor={floating.anchor()}
        placement={mapDropdownPlacement(props.placement, isRtl())}
        destroyOnHidden={props.destroyOnHidden}
        motion="slide"
        duration={200}
        arrow={hasArrow()}
        arrowColor={token().colorBgElevated}
        arrowPointAtCenter={typeof props.arrow === "object" ? props.arrow.pointAtCenter : undefined}
        offset={hasArrow() ? 10 : 4}
        onPressOutside={() => floating.setOpen(false, "outside")}
        onCancel={floating.floatingHandlers.onCancel}
        onMouseEnter={floating.floatingHandlers.onMouseEnter}
        onMouseLeave={floating.floatingHandlers.onMouseLeave}
        style={mergeStyles(
          {
            minWidth: 120,
            padding: 4,
            backgroundColor: token().colorBgElevated,
            borderRadius: token().borderRadiusLG,
            boxShadow: token().boxShadowSecondary,
          },
          semantic().styles.root,
        )}
      >
        <View class={semantic().classes.root}>
          {renderMenuContent()}
        </View>
      </PopupOverlay>
    </>
  );
}

function DropdownButtonInner(props: DropdownButtonProps): JSX.Element {
  if (props.buttonsRender) {
    const mainBtn = (
      <NuiButton
        type={props.type}
        size={props.size}
        danger={props.danger}
        ghost={props.ghost}
        htmlType={props.htmlType}
        href={props.href}
        loading={props.loading}
        disabled={props.disabled}
        onClick={() => {
          if (props.disabled) return;
          props.onClick?.();
          props.onPress?.();
        }}
      >
        {props.children}
      </NuiButton>
    );
    const triggerBtn = (
      <NuiButton
        type={props.type}
        size={props.size}
        danger={props.danger}
        ghost={props.ghost}
        disabled={props.disabled}
        accessibilityLabel="Open menu"
        icon={props.icon !== undefined ? props.icon : <Ellipsis size={14} />}
      />
    );
    const pair = props.buttonsRender([mainBtn, triggerBtn]);
    return (
      <>
        {pair[0]}
        <DropdownComponent
          menu={props.menu}
          trigger={props.trigger}
          placement={props.placement ?? "bottomRight"}
          arrow={props.arrow}
          disabled={props.disabled}
          open={props.open}
          defaultOpen={props.defaultOpen}
          onOpenChange={props.onOpenChange}
          onMenuClick={props.onMenuClick}
          popupRender={props.popupRender}
          dropdownRender={props.dropdownRender}
          autoAdjustOverflow={props.autoAdjustOverflow}
          destroyOnHidden={props.destroyOnHidden}
          classes={props.classes}
          styles={props.styles}
        >
          {pair[1]}
        </DropdownComponent>
      </>
    );
  }

  return (
    <>
      <NuiButton
        type={props.type}
        size={props.size}
        danger={props.danger}
        ghost={props.ghost}
        htmlType={props.htmlType}
        href={props.href}
        loading={props.loading}
        disabled={props.disabled}
        onClick={() => {
          if (props.disabled) return;
          props.onClick?.();
          props.onPress?.();
        }}
      >
        {props.children}
      </NuiButton>
      <DropdownComponent
        menu={props.menu}
        trigger={props.trigger}
        placement={props.placement ?? "bottomRight"}
        arrow={props.arrow}
        disabled={props.disabled}
        open={props.open}
        defaultOpen={props.defaultOpen}
        onOpenChange={props.onOpenChange}
        onMenuClick={props.onMenuClick}
        popupRender={props.popupRender}
        dropdownRender={props.dropdownRender}
        autoAdjustOverflow={props.autoAdjustOverflow}
        destroyOnHidden={props.destroyOnHidden}
        classes={props.classes}
        styles={props.styles}
      >
        <NuiButton
          type={props.type}
          size={props.size}
          danger={props.danger}
          ghost={props.ghost}
          disabled={props.disabled}
          accessibilityLabel="Open menu"
          icon={props.icon !== undefined ? props.icon : <Ellipsis size={14} />}
        />
      </DropdownComponent>
    </>
  );
}

export function DropdownButton(props: DropdownButtonProps): JSX.Element {
  return (
    <SpaceCompact
      size={props.size}
      class={cx(props.rootClass, props.class)}
      style={props.style}
    >
      <DropdownButtonInner {...props} />
    </SpaceCompact>
  );
}

export const Dropdown = Object.assign(DropdownComponent, {
  Button: DropdownButton,
});

export default Dropdown;
