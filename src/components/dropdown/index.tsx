import { computed, View } from "nsh";
import type { JSX } from "nsh";
import { useFloating } from "../_hooks";
import { PopupOverlay, TriggerActionContext, type AntdPlacement } from "../_internal";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { Button as NuiButton } from "../button";
import { Ellipsis } from "../_icons";
import { Menu, MenuOverrideContext } from "../menu";
import { SpaceCompact } from "../space";
import type { DropdownPlacement, DropdownTrigger, DropdownProps, DropdownButtonProps } from "./types";

export type { DropdownPlacement, DropdownTrigger, DropdownArrowOptions, DropdownSemanticClassNames, DropdownSemanticStyles, DropdownClassNamesType, DropdownStylesType, DropdownEmits, DropdownEmitsProps, DropdownProps, DropdownButtonProps } from "./types";

function mapDropdownPlacement(p?: DropdownPlacement): AntdPlacement {
  if (!p || p === "bottomLeft") return "bottomLeft";
  if (p === "bottomCenter") return "bottom";
  if (p === "topCenter") return "top";
  return p;
}

function DropdownComponent(props: DropdownProps): JSX.Element {
  const { token } = useToken();

  const floating = useFloating({
    open: () => props.open,
    defaultOpen: () => props.defaultOpen,
    placement: () => mapDropdownPlacement(props.placement),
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
            width: "fit-content",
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
        placement={mapDropdownPlacement(props.placement)}
        motion="slide"
        duration={200}
        arrow={hasArrow()}
        arrowColor={token().colorBgElevated}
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

export function DropdownButton(props: DropdownButtonProps): JSX.Element {
  const mainBtn = (
    <NuiButton
      type={props.type}
      size={props.size}
      danger={props.danger}
      loading={props.loading}
      disabled={props.disabled}
      onClick={() => {
        if (props.disabled || props.loading) return;
        props.onClick?.();
        props.onPress?.();
      }}
    >
      {props.children}
    </NuiButton>
  );

  const DropdownTriggerButton = () => (
    <NuiButton
      type={props.type}
      size={props.size}
      danger={props.danger}
      disabled={props.disabled}
      icon={props.icon !== undefined ? props.icon : <Ellipsis size={14} />}
      style={
        props.type === "primary" && !props.disabled
          ? { borderLeftWidth: 1, borderLeftColor: "rgba(255,255,255,0.28)" }
          : undefined
      }
    />
  );

  const triggerBtn = <DropdownTriggerButton />;

  const pair = computed<[JSX.Element, JSX.Element]>(() =>
    props.buttonsRender ? props.buttonsRender([mainBtn, triggerBtn]) : [mainBtn, triggerBtn],
  );

  return (
    <SpaceCompact
      size={props.size}
      class={cx(props.rootClass, props.class)}
      style={props.style}
    >
      {pair()[0]}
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
        {pair()[1]}
      </DropdownComponent>
    </SpaceCompact>
  );
}

export const Dropdown = Object.assign(DropdownComponent, {
  Button: DropdownButton,
});

export default Dropdown;
