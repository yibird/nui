import { cleanup, computed, context, effect, signal, View, windowSize } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { genUid, isEmptyNode, renderNode } from "../_utils/render";
import { BREAKPOINT_MAP, type Breakpoint } from "../_utils/responsive";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles, parseSize } from "../_utils/style";
import { useToken } from "../../theme";
import { Icon } from "../icon";

export type CollapseType = "clickTrigger" | "responsive";
export type SiderTheme = "light" | "dark";
export type SiderSemanticName = "root" | "body";

export interface LayoutContextValue {
  siderHook: {
    addSider: (id: string) => void;
    removeSider: (id: string) => void;
  };
}

export const LayoutContext = context<LayoutContextValue>({
  siderHook: {
    addSider: () => {},
    removeSider: () => {},
  },
});

export interface LayoutSiderContextValue {
  siderCollapsed: () => boolean;
}

export const LayoutSiderContext = context<LayoutSiderContextValue>({
  siderCollapsed: () => false,
});

export function useLayoutSider(): LayoutSiderContextValue {
  return LayoutSiderContext();
}

export interface BasicLayoutProps {
  hasSider?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
}

export type LayoutProps = BasicLayoutProps;

export interface LayoutSiderSemanticClassNames {
  root?: string;
  body?: string;
}

export interface LayoutSiderSemanticStyles {
  root?: StyleProp<ViewStyle>;
  body?: StyleProp<ViewStyle>;
}

export type LayoutSiderClassNamesType = SemanticClassNamesType<LayoutSiderProps, SiderSemanticName>;
export type LayoutSiderStylesType = SemanticStylesType<LayoutSiderProps, SiderSemanticName, ViewStyle>;

export interface LayoutSiderProps {
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapse?: (collapsed: boolean, type: CollapseType) => void;
  reverseArrow?: boolean;
  zeroWidthTriggerStyle?: StyleProp<ViewStyle>;
  trigger?: JSX.Element | null;
  width?: number | string;
  collapsedWidth?: number | string;
  breakpoint?: Breakpoint;
  onBreakpoint?: (broken: boolean) => void;
  theme?: SiderTheme;
  classes?: LayoutSiderClassNamesType;
  styles?: LayoutSiderStylesType;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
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
      {renderNode(props.children, { color: "#ffffff", fontSize: token().fontSize })}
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
  const layoutCtx = LayoutContext();
  const siderId = genUid("sider");

  layoutCtx.siderHook.addSider(siderId);
  cleanup(() => layoutCtx.siderHook.removeSider(siderId));

  const [collapsed, setCollapsed] = useMergedState<boolean>(false, {
    value: () => props.collapsed,
    defaultValue: () => props.defaultCollapsed,
  });

  let prevBelow: boolean | undefined;
  effect(() => {
    const bp = props.breakpoint;
    if (!bp) return;
    const minW = BREAKPOINT_MAP[bp];
    const isBelow = windowSize().width < minW;
    if (prevBelow === undefined || isBelow !== prevBelow) {
      prevBelow = isBelow;
      props.onBreakpoint?.(isBelow);
      if (collapsed() !== isBelow) {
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

  const isZeroWidth = computed(() => collapsed() && Number(props.collapsedWidth ?? 80) === 0);
  const showTrigger = computed(() => Boolean(props.collapsible) && props.trigger !== null);

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const bgColor = () => (isLight() ? token().colorBgContainer : "#001529");
  const triggerBg = () => (isLight() ? token().colorBgContainer : "#002140");
  const fgColor = () => (isLight() ? token().colorText : "#ffffff");

  const renderDefaultTriggerIcon = () => {
    const isLeft = collapsed() ? Boolean(props.reverseArrow) : !props.reverseArrow;
    return <Icon name={isLeft ? "left" : "right"} size={14} color={fgColor()} />;
  };

  const ctxValue: LayoutSiderContextValue = {
    siderCollapsed: collapsed,
  };

  return (
    <LayoutSiderContext.Provider value={ctxValue}>
      <View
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
            transitionProperty: "all",
            transitionDuration: 200,
            transitionTimingFunction: "ease-in-out",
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
        <If when={showTrigger() && !isZeroWidth()}>
          <View
            role="button"
            onPress={handleToggle}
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
              backgroundColor: isLight() ? token().colorFillTertiary : "#002c52",
            }}
          >
            {!isEmptyNode(props.trigger) ? renderNode(props.trigger, { color: fgColor() }) : renderDefaultTriggerIcon()}
          </View>
        </If>
        <If when={showTrigger() && isZeroWidth()}>
          <View
            role="button"
            onPress={handleToggle}
            style={mergeStyles(
              {
                position: "absolute",
                top: 64,
                right: -36,
                width: 36,
                height: 42,
                backgroundColor: bgColor(),
                borderTopRightRadius: token().borderRadius,
                borderBottomRightRadius: token().borderRadius,
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                zIndex: 10,
              },
              props.zeroWidthTriggerStyle,
            )}
          >
            {!isEmptyNode(props.trigger)
              ? renderNode(props.trigger, { color: fgColor() })
              : <Icon name="bars" size={16} color={fgColor()} />}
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
