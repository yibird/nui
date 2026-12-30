import { cleanup, computed, context, effect, signal, untracked, View, windowSize } from "nsh";
import type { JSX, ViewRef } from "nsh";
import { useMergedState } from "../_hooks";
import { motionDuration } from "../_internal";
import { genUid, isEmptyNode, renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles, parseSize } from "../_utils/style";
import { mixColors, useToken } from "../../theme";
import { useConfig } from "../config-provider";
import { Bars, Left, renderTintedNode, Right } from "../_icons";
import type { SiderBreakpoint, SiderTheme, LayoutContextValue, LayoutSiderContextValue, BasicLayoutProps, LayoutProps, LayoutSiderProps } from "./types";

export type { SiderBreakpoint, CollapseType, SiderTheme, SiderSemanticName, LayoutContextValue, LayoutSiderContextValue, BasicLayoutProps, LayoutProps, LayoutSiderSemanticClassNames, LayoutSiderSemanticStyles, LayoutSiderClassNamesType, LayoutSiderStylesType, LayoutSiderProps } from "./types";

const SIDER_BREAKPOINT_MAP: Record<SiderBreakpoint, number> = {
  xs: 480,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
  xxl: 1600,
  xxxl: 1920,
};

export const LayoutContext = context<LayoutContextValue>({
  siderHook: {
    addSider: () => {},
    removeSider: () => {},
  },
});

export const LayoutSiderContext = context<LayoutSiderContextValue>({
  siderCollapsed: () => false,
});

export function useLayoutSider(): LayoutSiderContextValue {
  return LayoutSiderContext();
}

function LayoutComponent(props: LayoutProps): JSX.Element {
  const { token } = useToken();
  const siders = signal<string[]>([]);

  const ctxValue: LayoutContextValue = {
    siderHook: {
      addSider(id: string) {
        siders.update((prev) => (prev.includes(id) ? prev : [...prev, id]));
      },
      removeSider(id: string) {
        siders.update((prev) => prev.filter((item) => item !== id));
      },
    },
  };

  const hasSider = computed<boolean>(() =>
    props.hasSider !== undefined ? props.hasSider : siders().length > 0,
  );

  return (
    <LayoutContext.Provider value={ctxValue}>
      <View
        class={cx(props.rootClass, props.class)}
        testID={props.testID}
        style={mergeStyles(
          {
            display: "flex",
            flexDirection: hasSider() ? "row" : "column",
            flex: "auto",
            minHeight: 0,
            backgroundColor: token().colorBgLayout,
          },
          props.style,
        )}
      >
        {renderNode(props.children, { color: token().colorText, fontSize: token().fontSize })}
      </View>
    </LayoutContext.Provider>
  );
}

export function LayoutHeader(props: BasicLayoutProps): JSX.Element {
  const { token } = useToken();
  return (
    <View
      class={cx(props.rootClass, props.class)}
      testID={props.testID}
      style={mergeStyles(
        {
          height: 64,
          paddingHorizontal: 50,
          backgroundColor: token().isDark ? "#141414" : "#001529",
          flexDirection: "row",
          alignItems: "center",
          flexShrink: 0,
        },
        props.style,
      )}
    >
      {renderNode(props.children, { color: token().isDark ? token().colorText : token().colorTextLightSolid, fontSize: token().fontSize })}
    </View>
  );
}

export function LayoutFooter(props: BasicLayoutProps): JSX.Element {
  const { token } = useToken();
  return (
    <View
      class={cx(props.rootClass, props.class)}
      testID={props.testID}
      style={mergeStyles(
        {
          paddingVertical: 24,
          paddingHorizontal: 50,
          backgroundColor: token().colorBgLayout,
          flexShrink: 0,
        },
        props.style,
      )}
    >
      {renderNode(props.children, { color: token().colorText, fontSize: token().fontSize })}
    </View>
  );
}

export function LayoutContent(props: BasicLayoutProps): JSX.Element {
  const { token } = useToken();
  return (
    <View
      class={cx(props.rootClass, props.class)}
      testID={props.testID}
      style={mergeStyles(
        {
          flex: "auto",
          minHeight: 0,
          minWidth: 0,
        },
        props.style,
      )}
    >
      {renderNode(props.children, { color: token().colorText, fontSize: token().fontSize })}
    </View>
  );
}

export function LayoutSider(props: LayoutSiderProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const isRtl = () => cfg.direction() === "rtl";
  const layoutCtx = LayoutContext();
  const siderId = genUid("sider");
  let siderRef: ViewRef | null = null;

  layoutCtx.siderHook.addSider(siderId);
  cleanup(() => layoutCtx.siderHook.removeSider(siderId));

  const [collapsed, setCollapsed] = useMergedState<boolean>(false, {
    value: () => props.collapsed,
    defaultValue: () => props.defaultCollapsed,
  });

  const scheduleLayoutAnim = () => {
    if (token().motion === false) return;
    siderRef?.animateLayout({
      type: "bezier",
      bezier: [0.2, 0, 0, 1],
      duration: 200,
    });
  };

  const broken = signal(false);
  let prevBelow: boolean | undefined;
  effect(() => {
    const bp = props.breakpoint;
    if (!bp) {
      broken.set(false);
      return;
    }
    const minW = SIDER_BREAKPOINT_MAP[bp];
    const isBelow = windowSize().width < minW;
    if (prevBelow === undefined || isBelow !== prevBelow) {
      const isInitial = prevBelow === undefined;
      prevBelow = isBelow;
      broken.set(isBelow);
      props.onBreakpoint?.(isBelow);
      if (isInitial) {
        if (isBelow && !untracked(collapsed)) {
          setCollapsed(true);
          props.onCollapse?.(true, "responsive");
        }
      } else if (untracked(collapsed) !== isBelow) {
        setCollapsed(isBelow);
        props.onCollapse?.(isBelow, "responsive");
      }
    }
  });

  const handleToggle = () => {
    const next = !collapsed();
    setCollapsed(next);
    props.onCollapse?.(next, "clickTrigger");
  };

  const siderTheme = computed<SiderTheme>(() => props.theme ?? "dark");
  const isLight = () => siderTheme() === "light";

  const widthValue = computed<number | `${number}%`>(() => {
    if (collapsed()) {
      const cw = props.collapsedWidth ?? 80;
      return parseSize(cw, 80) ?? 80;
    }
    const w = props.width ?? 200;
    return parseSize(w, 200) ?? 200;
  });

  let prevWidth: number | `${number}%` | undefined;
  effect(() => {
    const w = widthValue();
    if (prevWidth !== undefined && w !== prevWidth) {
      scheduleLayoutAnim();
    }
    prevWidth = w;
  });

  const hasZeroCollapsedWidth = computed(
    () => parseFloat(String(parseSize(props.collapsedWidth ?? 80, 80) ?? 80)) === 0,
  );
  const showBottomTrigger = computed(
    () => Boolean(props.collapsible) && props.trigger !== null && !hasZeroCollapsedWidth(),
  );
  const showZeroTrigger = computed(
    () => hasZeroCollapsedWidth() && props.trigger !== null && (Boolean(props.collapsible) || broken() || collapsed()),
  );

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const bgColor = () => (isLight() ? token().colorBgContainer : "#001529");
  const triggerBg = () => (isLight() ? token().colorBgContainer : "#002140");
  const fgColor = () => (isLight() ? token().colorText : "#ffffff");

  const renderDefaultTriggerIcon = () => {
    const baseLeft = collapsed() ? Boolean(props.reverseArrow) : !props.reverseArrow;
    const isLeft = isRtl() ? !baseLeft : baseLeft;
    return isLeft
      ? <Left size={14} color={fgColor()} />
      : <Right size={14} color={fgColor()} />;
  };

  const ctxValue: LayoutSiderContextValue = {
    siderCollapsed: collapsed,
    inSider: true,
  };

  return (
    <LayoutSiderContext.Provider value={ctxValue}>
      <View
        ref={(el) => {
          siderRef = el;
        }}
        class={cx(props.rootClass, props.class, sem().classes.root)}
        testID={props.testID}
        style={mergeStyles(
          {
            position: "relative",
            width: widthValue(),
            minWidth: widthValue(),
            maxWidth: widthValue(),
            backgroundColor: bgColor(),
            flexDirection: "column",
            flexShrink: 0,
            zIndex: showZeroTrigger() ? 10 : undefined,
            transitionProperty: "all",
            transitionDuration: motionDuration(token(), 200),
            transitionTimingFunction: "cubic-bezier(0.2, 0, 0, 1)",
          },
          sem().styles.root,
          props.style,
        )}
      >
        <View
          class={sem().classes.body}
          style={mergeStyles(
            {
              flex: 1,
              minHeight: 0,
              overflow: "hidden",
            },
            sem().styles.body,
          )}
        >
          {renderNode(props.children, { color: fgColor(), fontSize: token().fontSize })}
        </View>
        <If when={showBottomTrigger()}>
          <View
            role="button"
            focusable
            accessibilityLabel={collapsed() ? "Expand sider" : "Collapse sider"}
            focusVisibleStyle={{
              outlineWidth: 2,
              outlineOffset: -2,
              outlineColor: token().colorPrimaryBorder,
              outlineStyle: "solid",
            }}
            onPress={handleToggle}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleToggle();
            }}
            style={{
              height: 48,
              backgroundColor: triggerBg(),
              borderTopWidth: isLight() ? token().lineWidth : 0,
              borderTopColor: isLight() ? token().colorBorderSecondary : "transparent",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
            }}
            hoverStyle={{
              backgroundColor: isLight()
                ? mixColors(token().colorBgContainer, token().isDark ? "#ffffff" : "#000000", token().isDark ? 8 : 4)
                : "#002c52",
            }}
          >
            {!isEmptyNode(props.trigger) ? renderTintedNode(props.trigger, fgColor, { color: fgColor() }) : renderDefaultTriggerIcon()}
          </View>
        </If>
        <If when={showZeroTrigger()}>
          <View
            role="button"
            focusable
            accessibilityLabel={collapsed() ? "Expand sider" : "Collapse sider"}
            focusVisibleStyle={{
              outlineWidth: 2,
              outlineOffset: 1,
              outlineColor: token().colorPrimaryBorder,
              outlineStyle: "solid",
            }}
            onPress={handleToggle}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleToggle();
            }}
            style={mergeStyles(
              {
                position: "absolute",
                top: 64,
                end: -40,
                width: 40,
                height: 40,
                backgroundColor: bgColor(),
                borderTopWidth: isLight() ? token().lineWidth : 0,
                borderBottomWidth: isLight() ? token().lineWidth : 0,
                borderEndWidth: isLight() ? token().lineWidth : 0,
                borderColor: isLight() ? token().colorBorderSecondary : "transparent",
                borderTopEndRadius: token().borderRadiusLG,
                borderBottomEndRadius: token().borderRadiusLG,
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                zIndex: 10,
                transitionProperty: "background-color",
                transitionDuration: motionDuration(token(), 300),
              },
              props.zeroWidthTriggerStyle,
            )}
            hoverStyle={{
              backgroundColor: isLight()
                ? mixColors(token().colorBgContainer, token().isDark ? "#ffffff" : "#000000", token().isDark ? 8 : 4)
                : "#002140",
            }}
          >
            {!isEmptyNode(props.trigger)
              ? renderTintedNode(props.trigger, fgColor, { color: fgColor() })
              : <Bars size={18} color={fgColor()} />}
          </View>
        </If>
      </View>
    </LayoutSiderContext.Provider>
  );
}

export const Layout = Object.assign(LayoutComponent, {
  Header: LayoutHeader,
  Footer: LayoutFooter,
  Content: LayoutContent,
  Sider: LayoutSider,
});

export default Layout;
