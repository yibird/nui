import { computed, signal, View } from "nsh";
import type { JSX, Point, StyleProp, ViewRef, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { useMergedState } from "../_hooks";
import { PopupOverlay, TriggerActionContext, type AntdPlacement } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, type SizeType } from "../config-provider";
import { Icon } from "../icon";
import { Menu, MenuOverrideContext, type MenuInfo, type MenuProps } from "../menu";

export type DropdownPlacement =
  | "topLeft"
  | "topCenter"
  | "topRight"
  | "bottomLeft"
  | "bottomCenter"
  | "bottomRight"
  | "top"
  | "bottom"
  | "left"
  | "leftTop"
  | "leftBottom"
  | "right"
  | "rightTop"
  | "rightBottom";

export type DropdownTrigger = "click" | "hover" | "contextmenu" | "contextMenu";

export interface DropdownArrowOptions {
  pointAtCenter?: boolean;
}

export interface DropdownSemanticClassNames {
  root?: string;
  menu?: string;
  item?: string;
  itemTitle?: string;
  itemIcon?: string;
  itemContent?: string;
}

export interface DropdownSemanticStyles {
  root?: StyleProp<ViewStyle>;
  menu?: StyleProp<ViewStyle>;
  item?: StyleProp<ViewStyle>;
  itemTitle?: StyleProp<ViewStyle>;
  itemIcon?: StyleProp<ViewStyle>;
  itemContent?: StyleProp<ViewStyle>;
}

export type DropdownClassNamesType = SemanticClassNamesType<DropdownProps, keyof DropdownSemanticClassNames>;
export type DropdownStylesType = SemanticStylesType<DropdownProps, keyof DropdownSemanticStyles>;

export interface DropdownEmits {
  openChange: (open: boolean, info: { source: "trigger" | "menu" }) => void;
  menuClick: (info: MenuInfo) => void;
}

export interface DropdownEmitsProps {
  onOpenChange?: DropdownEmits["openChange"];
  onMenuClick?: DropdownEmits["menuClick"];
}

export interface DropdownProps extends DropdownEmitsProps {
  prefixCls?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: DropdownClassNamesType;
  styles?: DropdownStylesType;
  menu?: MenuProps;
  autoFocus?: boolean;
  arrow?: boolean | DropdownArrowOptions;
  trigger?: DropdownTrigger[];
  popupRender?: (node: JSX.Element) => JSX.Element;
  /** Alias of `popupRender` for convenience / antdv5 compatibility */
  dropdownRender?: (node: JSX.Element) => JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  destroyOnHidden?: boolean;
  placement?: DropdownPlacement;
  forceRender?: boolean;
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  openClassName?: string;
  autoAdjustOverflow?: boolean | { adjustX?: boolean | number; adjustY?: boolean | number };
  children?: JSX.Element;
}

export interface DropdownButtonProps extends DropdownProps {
  type?: "primary" | "default" | "dashed" | "text" | "link";
  size?: SizeType;
  danger?: boolean;
  loading?: boolean;
  icon?: JSX.Element;
  onClick?: () => void;
  onPress?: () => void;
  buttonsRender?: (buttons: [JSX.Element, JSX.Element]) => [JSX.Element, JSX.Element];
}

function mapDropdownPlacement(p?: DropdownPlacement): AntdPlacement {
  if (!p || p === "bottomLeft") return "bottomLeft";
  if (p === "bottomCenter") return "bottom";
  if (p === "topCenter") return "top";
  return p;
}

function DropdownComponent(props: DropdownProps): JSX.Element {
  const { token } = useToken();

  let anchorRef: ViewRef | null = null;
  let enterTimer: ReturnType<typeof setTimeout> | null = null;
  let leaveTimer: ReturnType<typeof setTimeout> | null = null;
  const contextPoint = signal<Point | null>(null);

  const [open, setOpen] = useMergedState<boolean>(false, {
    value: () => props.open,
    defaultValue: () => props.defaultOpen,
  });

  const triggers = (): DropdownTrigger[] => props.trigger ?? ["hover"];
  const hasHover = () => triggers().includes("hover");
  const hasClick = () => triggers().includes("click");
  const hasContextMenu = () =>
    triggers().includes("contextMenu") || triggers().includes("contextmenu");

  const clearTimers = () => {
    if (enterTimer !== null) {
      clearTimeout(enterTimer);
      enterTimer = null;
    }
    if (leaveTimer !== null) {
      clearTimeout(leaveTimer);
      leaveTimer = null;
    }
  };

  const emitOpen = (next: boolean, source: "trigger" | "menu") => {
    if (props.disabled && next) return;
    if (!next) contextPoint.set(null);
    const prev = open();
    setOpen(next);
    if (next !== prev) {
      props.onOpenChange?.(next, { source });
    }
  };

  const scheduleOpen = () => {
    clearTimers();
    const delayMs = Math.max(0, Math.round((props.mouseEnterDelay ?? 0.15) * 1000));
    if (delayMs === 0) {
      emitOpen(true, "trigger");
      return;
    }
    enterTimer = setTimeout(() => {
      emitOpen(true, "trigger");
    }, delayMs);
  };

  const scheduleClose = () => {
    clearTimers();
    const delayMs = Math.max(0, Math.round((props.mouseLeaveDelay ?? 0.1) * 1000));
    if (delayMs === 0) {
      emitOpen(false, "trigger");
      return;
    }
    leaveTimer = setTimeout(() => {
      emitOpen(false, "trigger");
    }, delayMs);
  };

  const semantic = () => resolveSemantic(props, props.classes, props.styles);

  const renderMenuContent = (): JSX.Element => {
    const menuProps = props.menu;
    if (!menuProps) return null;

    const menuNode = (
      <MenuOverrideContext.Provider
        value={{
          mode: "vertical",
          selectable: menuProps.selectable ?? false,
          onClick: () => {
            emitOpen(false, "menu");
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
              paddingVertical: 4,
              paddingHorizontal: 0,
            },
            semantic().styles.menu,
            menuProps.style,
          )}
          classes={{
            item: semantic().classes.item,
            itemTitle: semantic().classes.itemTitle,
            itemIcon: semantic().classes.itemIcon,
            itemContent: semantic().classes.itemContent,
          }}
          styles={{
            item: mergeStyles({ minHeight: 32, paddingVertical: 5 }, semantic().styles.item),
            itemTitle: semantic().styles.itemTitle,
            itemIcon: semantic().styles.itemIcon,
            itemContent: semantic().styles.itemContent,
            subMenu: { itemTitle: { minHeight: 32, paddingVertical: 5 } },
          }}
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

  const popupAnchor = (): ViewRef | Point | null => {
    return contextPoint() ?? anchorRef;
  };

  const parentTrigger = TriggerActionContext();
  let firedThisTurn = false;
  const fireClickTrigger = () => {
    if (!hasClick() || props.disabled) return;
    if (firedThisTurn) return;
    firedThisTurn = true;
    queueMicrotask(() => {
      firedThisTurn = false;
    });
    contextPoint.set(null);
    emitOpen(!open(), "trigger");
  };

  const hasArrow = () => Boolean(props.arrow);

  return (
    <>
      <View
        ref={(el) => {
          anchorRef = el;
        }}
        class={cx(
          open() && props.openClassName,
          props.rootClass,
          props.class,
        )}
        style={mergeStyles(
          {
            width: "fit-content",
            cursor: props.disabled ? "not-allowed" : hasClick() ? "pointer" : undefined,
          },
          props.style,
        )}
        onPress={hasClick() && !props.disabled ? fireClickTrigger : undefined}
        onContextMenu={
          hasContextMenu() && !props.disabled
            ? (e) => {
                contextPoint.set(e.pagePosition);
                emitOpen(true, "trigger");
              }
            : undefined
        }
        onMouseEnter={hasHover() && !props.disabled ? () => scheduleOpen() : undefined}
        onMouseLeave={hasHover() && !props.disabled ? () => scheduleClose() : undefined}
      >
        <TriggerActionContext.Provider
          value={{
            onTriggerPress: () => {
              if (hasClick() && !props.disabled) fireClickTrigger();
              parentTrigger.onTriggerPress?.();
            },
          }}
        >
          {props.children}
        </TriggerActionContext.Provider>
      </View>

      <PopupOverlay
        open={open() && !props.disabled}
        anchor={popupAnchor()}
        placement={mapDropdownPlacement(props.placement)}
        arrow={hasArrow()}
        arrowColor={token().colorBgElevated}
        offset={hasArrow() ? 8 : 4}
        onPressOutside={() => emitOpen(false, "trigger")}
        onCancel={() => emitOpen(false, "trigger")}
        onMouseEnter={hasHover() ? () => clearTimers() : undefined}
        onMouseLeave={hasHover() ? () => scheduleClose() : undefined}
        style={mergeStyles(
          {
            minWidth: 120,
            backgroundColor: token().colorBgElevated,
            borderRadius: token().borderRadiusLG,
            borderWidth: 1,
            borderColor: token().colorBorderSecondary,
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
  const { componentSize } = useConfig();
  const { token } = useToken();

  const size = () => normalizeSize(props.size ?? componentSize());
  const height = () =>
    size() === "small"
      ? token().controlHeightSM
      : size() === "large"
        ? token().controlHeightLG
        : token().controlHeight;
  const paddingH = () => (size() === "small" ? 8 : size() === "large" ? 18 : 14);
  const fontSize = () => (size() === "large" ? token().fontSizeLG : token().fontSize);

  const isPrimary = () => props.type === "primary";
  const isDashed = () => props.type === "dashed";
  const isTextOrLink = () => props.type === "text" || props.type === "link";

  const bgColor = () => {
    if (props.disabled) return isTextOrLink() ? "transparent" : token().colorBgContainerDisabled;
    if (isPrimary()) return props.danger ? token().colorError : token().colorPrimary;
    if (isTextOrLink()) return "transparent";
    return token().colorBgContainer;
  };

  const fgColor = () => {
    if (props.disabled) return token().colorTextDisabled;
    if (isPrimary()) return token().colorTextLightSolid;
    if (props.danger) return token().colorError;
    if (props.type === "link") return token().colorLink;
    return token().colorText;
  };

  const borderColor = () => {
    if (isTextOrLink()) return "transparent";
    if (props.disabled) return token().colorBorderDisabled;
    if (isPrimary()) return props.danger ? token().colorError : token().colorPrimary;
    if (props.danger) return token().colorError;
    return token().colorBorder;
  };

  const baseBtnStyle = (): ViewStyle => ({
    height: height(),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: bgColor(),
    borderColor: borderColor(),
    borderWidth: isTextOrLink() ? 0 : 1,
    borderStyle: isDashed() ? "dashed" : "solid",
    cursor: props.disabled ? "not-allowed" : "pointer",
  });

  const hoverBg = () => {
    if (props.disabled) return undefined;
    if (isPrimary()) return props.danger ? token().colorErrorHover : token().colorPrimaryHover;
    if (isTextOrLink()) return token().colorBgTextHover;
    return token().colorFillQuaternary;
  };

  const mainBtn = (
    <Button
      disabled={props.disabled}
      onPress={() => {
        if (props.disabled || props.loading) return;
        props.onClick?.();
        props.onPress?.();
      }}
      style={{
        ...baseBtnStyle(),
        paddingHorizontal: paddingH(),
        borderTopLeftRadius: token().borderRadius,
        borderBottomLeftRadius: token().borderRadius,
        gap: token().marginXXS,
      }}
      hoverStyle={hoverBg() ? { backgroundColor: hoverBg() } : undefined}
    >
      <If when={props.loading}>
        <Icon name="loading" spin size={14} color={fgColor()} />
      </If>
      {renderNode(props.children, { color: fgColor(), fontSize: fontSize() })}
    </Button>
  );

  const DropdownTriggerButton = () => {
    const triggerCtx = TriggerActionContext();
    return (
      <Button
        disabled={props.disabled}
        onPress={() => {
          if (props.disabled) return;
          triggerCtx.onTriggerPress?.();
        }}
        style={{
          ...baseBtnStyle(),
          width: height(),
          marginLeft: isTextOrLink() ? 0 : -1,
          borderTopRightRadius: token().borderRadius,
          borderBottomRightRadius: token().borderRadius,
          borderLeftColor: isPrimary() ? "rgba(255,255,255,0.28)" : borderColor(),
        }}
        hoverStyle={hoverBg() ? { backgroundColor: hoverBg() } : undefined}
      >
        {props.icon !== undefined
          ? renderNode(props.icon, { color: fgColor(), fontSize: fontSize() })
          : <Icon name="ellipsis" size={14} color={fgColor()} />}
      </Button>
    );
  };

  const triggerBtn = <DropdownTriggerButton />;

  const pair = computed<[JSX.Element, JSX.Element]>(() =>
    props.buttonsRender ? props.buttonsRender([mainBtn, triggerBtn]) : [mainBtn, triggerBtn],
  );

  return (
    <View
      class={cx(props.rootClass, props.class)}
      style={mergeStyles({ flexDirection: "row", alignItems: "center", width: "fit-content" }, props.style)}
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
    </View>
  );
}

export const Dropdown = Object.assign(DropdownComponent, {
  Button: DropdownButton,
});

export default Dropdown;
