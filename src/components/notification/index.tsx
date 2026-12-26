import { Animated, cleanup, createAnimatedValue, Easing, effect, Overlay, signal, View } from "nsh";
import type { JSX, Signal, StyleProp, TextStyle, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { appOverlayHooks } from "../app";
import { useLocale } from "../config-provider";
import { Icon, type IconName } from "../icon";

export const NotificationPlacements = [
  "top",
  "topLeft",
  "topRight",
  "bottom",
  "bottomLeft",
  "bottomRight",
] as const;

export type NotificationPlacement = (typeof NotificationPlacements)[number];
export type NotificationIconType = "success" | "info" | "error" | "warning";

export interface NotificationSemanticClassNames {
  list?: string;
  listContent?: string;
  wrapper?: string;
  root?: string;
  title?: string;
  description?: string;
  actions?: string;
  icon?: string;
  section?: string;
  close?: string;
  progress?: string;
}

export interface NotificationSemanticStyles {
  list?: StyleProp<ViewStyle>;
  listContent?: StyleProp<ViewStyle>;
  wrapper?: StyleProp<ViewStyle>;
  root?: StyleProp<ViewStyle>;
  title?: StyleProp<TextStyle>;
  description?: StyleProp<TextStyle>;
  actions?: StyleProp<ViewStyle>;
  icon?: StyleProp<ViewStyle>;
  section?: StyleProp<ViewStyle>;
  close?: StyleProp<ViewStyle>;
  progress?: StyleProp<ViewStyle>;
}

export type NotificationClassNamesType = SemanticClassNamesType<ArgsProps, keyof NotificationSemanticClassNames>;
export type NotificationStylesType = NotificationSemanticStyles | ((info: { props: ArgsProps }) => NotificationSemanticStyles);

export type NotificationClosableType =
  | boolean
  | {
      closeIcon?: JSX.Element;
      disabled?: boolean;
      "aria-label"?: string;
      onClose?: () => void;
    };

export interface ArgsProps {
  title?: JSX.Element;
  /** @deprecated please use `title` instead */
  message?: JSX.Element;
  description?: JSX.Element;
  actions?: JSX.Element;
  /** @deprecated please use `actions` instead */
  btn?: JSX.Element;
  key?: string | number;
  onClose?: () => void;
  duration?: number | false;
  showProgress?: boolean;
  pauseOnHover?: boolean;
  icon?: JSX.Element;
  placement?: NotificationPlacement;
  style?: StyleProp<ViewStyle>;
  class?: string;
  classes?: NotificationClassNamesType;
  styles?: NotificationStylesType;
  readonly type?: NotificationIconType;
  onClick?: () => void;
  closeIcon?: JSX.Element;
  closable?: NotificationClosableType;
  role?: "alert" | "status";
}

export interface NotificationConfig {
  top?: number;
  bottom?: number;
  prefixCls?: string;
  placement?: NotificationPlacement;
  maxCount?: number;
  rtl?: boolean;
  duration?: number | false;
  showProgress?: boolean;
  pauseOnHover?: boolean;
  closeIcon?: JSX.Element;
  closable?: NotificationClosableType;
  classes?: NotificationClassNamesType;
  styles?: NotificationStylesType;
}

export interface NotificationInstance {
  success: (args: ArgsProps) => void;
  error: (args: ArgsProps) => void;
  info: (args: ArgsProps) => void;
  warning: (args: ArgsProps) => void;
  open: (args: ArgsProps) => void;
  destroy: (key?: string | number) => void;
}

interface InternalNotificationItem extends ArgsProps {
  _key: string;
  _placement: NotificationPlacement;
  _closing?: boolean;
  _version: number;
}

interface NotificationStore {
  items: Signal<InternalNotificationItem[]>;
  config: Signal<NotificationConfig>;
  seed: number;
}

function createNotificationStore(initialConfig: NotificationConfig = {}): NotificationStore {
  return {
    items: signal<InternalNotificationItem[]>([]),
    config: signal<NotificationConfig>({
      top: 24,
      bottom: 24,
      placement: "topRight",
      duration: 4.5,
      pauseOnHover: true,
      ...initialConfig,
    }),
    seed: 0,
  };
}

const globalStore = createNotificationStore();

function createNotificationController(store: NotificationStore): NotificationInstance {
  const removeImmediate = (key: string) => {
    const list = store.items();
    const target = list.find((it) => it._key === key);
    if (!target) return;
    store.items.set(list.filter((it) => it._key !== key));
    target.onClose?.();
  };

  const closeItem = (key: string) => {
    const list = store.items();
    const target = list.find((it) => it._key === key);
    if (!target || target._closing) return;
    store.items.set(list.map((it) => (it._key === key ? { ...it, _closing: true } : it)));
    setTimeout(() => removeImmediate(key), 200);
  };

  const open = (args: ArgsProps) => {
    const cfg = store.config();
    const key = args.key !== undefined ? String(args.key) : `nui-notif-${++store.seed}`;
    const placement: NotificationPlacement = args.placement ?? cfg.placement ?? "topRight";
    const list = store.items();
    const existingIdx = list.findIndex((it) => it._key === key);

    const item: InternalNotificationItem = {
      ...args,
      _key: key,
      _placement: placement,
      _closing: false,
      _version: existingIdx >= 0 ? list[existingIdx]!._version + 1 : 1,
      duration: args.duration !== undefined ? args.duration : (cfg.duration ?? 4.5),
      showProgress: args.showProgress !== undefined ? args.showProgress : cfg.showProgress,
      pauseOnHover: args.pauseOnHover !== undefined ? args.pauseOnHover : (cfg.pauseOnHover ?? true),
      closeIcon: args.closeIcon !== undefined ? args.closeIcon : cfg.closeIcon,
      closable: args.closable !== undefined ? args.closable : cfg.closable,
    };

    if (existingIdx >= 0) {
      const next = list.slice();
      next[existingIdx] = item;
      store.items.set(next);
    } else {
      let next = [...list, item];
      if (cfg.maxCount && cfg.maxCount > 0 && next.length > cfg.maxCount) {
        const overflow = next.slice(0, next.length - cfg.maxCount);
        for (const old of overflow) old.onClose?.();
        next = next.slice(next.length - cfg.maxCount);
      }
      store.items.set(next);
    }
  };

  const destroy = (key?: string | number) => {
    if (key === undefined) {
      const all = store.items();
      store.items.set([]);
      for (const it of all) it.onClose?.();
      return;
    }
    closeItem(String(key));
  };

  return {
    open,
    success: (args) => open({ ...args, type: "success" }),
    error: (args) => open({ ...args, type: "error" }),
    info: (args) => open({ ...args, type: "info" }),
    warning: (args) => open({ ...args, type: "warning" }),
    destroy,
  };
}

function NotificationCard(props: {
  item: () => InternalNotificationItem;
  storeConfig: () => NotificationConfig;
  onClose: (key: string) => void;
}): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();

  const initOffsetX = () => {
    const p = props.item()._placement;
    if (p === "topLeft" || p === "bottomLeft") return -32;
    if (p === "topRight" || p === "bottomRight") return 32;
    return 0;
  };
  const initOffsetY = () => {
    const p = props.item()._placement;
    if (p === "top") return -24;
    if (p === "bottom") return 24;
    return 0;
  };

  const opacity = createAnimatedValue(0);
  const tx = createAnimatedValue(initOffsetX());
  const ty = createAnimatedValue(initOffsetY());
  const progressAnim = createAnimatedValue(1);

  Animated.parallel([
    Animated.timing(opacity, {
      toValue: 1,
      duration: 240,
      easing: Easing.bezier(0.215, 0.61, 0.355, 1),
    }),
    Animated.timing(tx, {
      toValue: 0,
      duration: 240,
      easing: Easing.bezier(0.215, 0.61, 0.355, 1),
    }),
    Animated.timing(ty, {
      toValue: 0,
      duration: 240,
      easing: Easing.bezier(0.215, 0.61, 0.355, 1),
    }),
  ]).start();

  let timer: number | undefined;
  let progressRunning: ReturnType<typeof Animated.timing> | undefined;
  let remainingMs = 0;
  let startTs = 0;
  let hovered = false;
  let trackedVersion = 0;

  const stopTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    progressRunning?.stop();
    progressRunning = undefined;
  };

  const startTimer = (ms: number) => {
    stopTimer();
    if (ms <= 0) return;
    startTs = performance.now();
    timer = setTimeout(() => {
      props.onClose(props.item()._key);
    }, ms);
    if (props.item().showProgress) {
      progressRunning = Animated.timing(progressAnim, {
        toValue: 0,
        duration: ms,
        easing: "linear",
      });
      progressRunning.start();
    }
  };

  cleanup(stopTimer);

  const iconMeta = (): { name: IconName; color: string } => {
    const t = token();
    switch (props.item().type) {
      case "success":
        return { name: "check-circle-filled", color: t.colorSuccess };
      case "warning":
        return { name: "exclamation-circle-filled", color: t.colorWarning };
      case "error":
        return { name: "close-circle-filled", color: t.colorError };
      case "info":
      default:
        return { name: "info-circle-filled", color: t.colorInfo };
    }
  };

  const hasDuration = signal(false);

  effect(() => {
    const it = props.item();
    if (it._closing) {
      stopTimer();
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 180, easing: "easeIn" }),
        Animated.timing(tx, { toValue: initOffsetX(), duration: 180, easing: "easeIn" }),
      ]).start();
      return;
    }
    if (it._version !== trackedVersion) {
      trackedVersion = it._version;
      const dur = it.duration === false || it.duration === 0 ? 0 : (it.duration ?? 4.5);
      remainingMs = dur > 0 ? dur * 1000 : 0;
      hasDuration.set(remainingMs > 0);
      progressAnim.set(1);
      if (remainingMs > 0 && !hovered) {
        startTimer(remainingMs);
      } else {
        stopTimer();
      }
    }
  });

  const sem = (): { classes: NotificationSemanticClassNames; styles: NotificationSemanticStyles } => {
    const it = props.item();
    const gCfg = props.storeConfig();
    const gClasses = resolveSemantic(it, gCfg.classes).classes;
    const gStyles = typeof gCfg.styles === "function" ? gCfg.styles({ props: it }) : (gCfg.styles ?? {});
    const lClasses = resolveSemantic(it, it.classes).classes;
    const lStyles = typeof it.styles === "function" ? it.styles({ props: it }) : (it.styles ?? {});
    return {
      classes: { ...gClasses, ...lClasses },
      styles: { ...gStyles, ...lStyles },
    };
  };

  const titleNode = () => (props.item().title !== undefined ? props.item().title : props.item().message);
  const actionsNode = () => (props.item().actions !== undefined ? props.item().actions : props.item().btn);
  const hasIcon = () => (props.item().icon !== undefined ? props.item().icon !== null : props.item().type !== undefined);
  const isClosable = () => props.item().closable !== false && props.item().closeIcon !== false;
  const closableCfg = () => {
    const c = props.item().closable;
    return c && typeof c === "object" ? c : undefined;
  };

  return (
    <View
      role={props.item().role === "status" ? undefined : "alert"}
      class={cx(props.item().class, sem().classes.root, sem().classes.wrapper)}
      onPress={() => props.item().onClick?.()}
      onMouseEnter={() => {
        const it = props.item();
        if (it.pauseOnHover !== false && remainingMs > 0 && timer !== undefined) {
          hovered = true;
          const elapsed = performance.now() - startTs;
          remainingMs = Math.max(200, remainingMs - elapsed);
          stopTimer();
        }
      }}
      onMouseLeave={() => {
        if (hovered) {
          hovered = false;
          if (!props.item()._closing && remainingMs > 0) startTimer(remainingMs);
        }
      }}
      style={mergeStyles(
        {
          width: 384,
          maxWidth: "100%",
          backgroundColor: token().colorBgElevated,
          borderRadius: token().borderRadiusLG,
          paddingVertical: 20,
          paddingHorizontal: 24,
          boxShadow: token().boxShadowSecondary,
          borderWidth: token().isDark ? token().lineWidth : 0,
          borderColor: token().colorBorderSecondary,
          position: "relative",
          overflow: "hidden",
          opacity,
          transform: [{ translateX: tx }, { translateY: ty }],
          pointerEvents: "auto",
        },
        sem().styles.wrapper,
        sem().styles.root,
        props.item().style,
      )}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: token().marginSM }}>
        <If when={hasIcon()}>
          <View
            class={sem().classes.icon}
            style={mergeStyles({ flexShrink: 0, marginTop: 1 }, sem().styles.icon)}
          >
            {props.item().icon !== undefined ? (
              renderNode(props.item().icon, { fontSize: 24, color: iconMeta().color })
            ) : (
              <Icon name={iconMeta().name} size={24} color={iconMeta().color} />
            )}
          </View>
        </If>

        <View
          class={sem().classes.section}
          style={mergeStyles({ flex: 1, minWidth: 0, gap: token().marginXS }, sem().styles.section)}
        >
          <If when={titleNode() !== undefined && titleNode() !== null && titleNode() !== false}>
            <View style={{ paddingRight: isClosable() ? 24 : 0 }}>
              {renderNode(
                titleNode(),
                mergeStyles(
                  {
                    color: token().colorTextHeading,
                    fontSize: token().fontSizeLG,
                    lineHeight: Math.round(token().fontSizeLG * token().lineHeightLG),
                    fontWeight: "600",
                  },
                  sem().styles.title as StyleProp<TextStyle>,
                ),
                sem().classes.title,
              )}
            </View>
          </If>

          <If when={props.item().description !== undefined && props.item().description !== null && props.item().description !== false}>
            {renderNode(
              props.item().description,
              mergeStyles(
                {
                  color: token().colorText,
                  fontSize: token().fontSize,
                  lineHeight: Math.round(token().fontSize * token().lineHeight),
                },
                sem().styles.description as StyleProp<TextStyle>,
              ),
              sem().classes.description,
            )}
          </If>

          <If when={actionsNode() !== undefined && actionsNode() !== null && actionsNode() !== false}>
            <View
              class={sem().classes.actions}
              style={mergeStyles(
                {
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  gap: token().marginXS,
                  marginTop: token().marginXS,
                },
                sem().styles.actions,
              )}
            >
              {renderNode(actionsNode(), { fontSize: token().fontSize, color: token().colorText })}
            </View>
          </If>
        </View>
      </View>

      <If when={isClosable()}>
        <Button
          disabled={closableCfg()?.disabled}
          accessibilityLabel={closableCfg()?.["aria-label"] ?? locale().global.close}
          onPress={() => {
            closableCfg()?.onClose?.();
            props.onClose(props.item()._key);
          }}
          hitSlop={6}
          class={sem().classes.close}
          hoverStyle={{ backgroundColor: token().colorBgTextHover }}
          style={mergeStyles(
            {
              position: "absolute",
              top: 18,
              right: 18,
              width: 22,
              height: 22,
              borderRadius: token().borderRadiusSM,
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            },
            sem().styles.close,
          )}
        >
          {props.item().closeIcon !== undefined ? (
            renderNode(props.item().closeIcon, { color: token().colorIcon, fontSize: token().fontSize })
          ) : closableCfg()?.closeIcon !== undefined ? (
            renderNode(closableCfg()?.closeIcon, { color: token().colorIcon, fontSize: token().fontSize })
          ) : (
            <Icon name="close" size={token().fontSizeIcon} color={token().colorIcon} />
          )}
        </Button>
      </If>

      <If when={Boolean(props.item().showProgress) && hasDuration()}>
        <View
          class={sem().classes.progress}
          style={mergeStyles(
            {
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 2,
              backgroundColor: token().colorFillSecondary,
              overflow: "hidden",
            },
            sem().styles.progress,
          )}
        >
          <View
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: props.item().type === "success"
                ? token().colorSuccess
                : props.item().type === "error"
                  ? token().colorError
                  : props.item().type === "warning"
                    ? token().colorWarning
                    : token().colorPrimary,
              transformOrigin: "left center",
              transform: [{ scaleX: progressAnim }],
            }}
          />
        </View>
      </If>
    </View>
  );
}

function ScopedNotificationContainer(props: { store: NotificationStore }): JSX.Element {
  const closeByKey = (key: string) => {
    const list = props.store.items();
    const target = list.find((it) => it._key === key);
    if (!target || target._closing) return;
    props.store.items.set(list.map((it) => (it._key === key ? { ...it, _closing: true } : it)));
    setTimeout(() => {
      const cur = props.store.items();
      const found = cur.find((it) => it._key === key);
      if (!found) return;
      props.store.items.set(cur.filter((it) => it._key !== key));
      found.onClose?.();
    }, 200);
  };

  const itemsFor = (placement: NotificationPlacement) =>
    props.store.items().filter((it) => it._placement === placement);

  const placementContainerStyle = (placement: NotificationPlacement): ViewStyle => {
    const top = props.store.config().top ?? 24;
    const bottom = props.store.config().bottom ?? 24;
    const base: ViewStyle = {
      position: "absolute",
      gap: 16,
      pointerEvents: "box-none",
      maxWidth: "100%",
      paddingHorizontal: 24,
    };
    switch (placement) {
      case "top":
        return { ...base, top, left: 0, right: 0, alignItems: "center" };
      case "topLeft":
        return { ...base, top, left: 0, alignItems: "flex-start" };
      case "topRight":
        return { ...base, top, right: 0, alignItems: "flex-end" };
      case "bottom":
        return { ...base, bottom, left: 0, right: 0, alignItems: "center", flexDirection: "column-reverse" };
      case "bottomLeft":
        return { ...base, bottom, left: 0, alignItems: "flex-start", flexDirection: "column-reverse" };
      case "bottomRight":
        return { ...base, bottom, right: 0, alignItems: "flex-end", flexDirection: "column-reverse" };
    }
  };

  return (
    <If when={props.store.items().length > 0}>
      <Overlay
        style={{
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 1060,
          pointerEvents: "box-none",
        }}
      >
        <View style={{ flex: 1, width: "100%", height: "100%", position: "relative", pointerEvents: "box-none" }}>
          <Each of={NotificationPlacements} key={(p) => p}>
            {(placement) => (
              <If when={itemsFor(placement()).length > 0}>
                <View
                  style={placementContainerStyle(placement())}
                >
                  <Each of={itemsFor(placement())} key={(it) => it._key}>
                    {(item) => (
                      <NotificationCard
                        item={item}
                        storeConfig={props.store.config}
                        onClose={closeByKey}
                      />
                    )}
                  </Each>
                </View>
              </If>
            )}
          </Each>
        </View>
      </Overlay>
    </If>
  );
}

/** Standalone notification portal container rendered automatically by `<App>` */
export function NotificationContainer(): JSX.Element {
  return <ScopedNotificationContainer store={globalStore} />;
}

export function useNotification(config?: NotificationConfig): readonly [NotificationInstance, () => JSX.Element] {
  const store = createNotificationStore(config);
  const api = createNotificationController(store);
  const contextHolder = () => <ScopedNotificationContainer store={store} />;
  return [api, contextHolder] as const;
}

const globalApi = createNotificationController(globalStore);

export const notification: NotificationInstance & {
  config: (options: NotificationConfig) => void;
  useNotification: typeof useNotification;
} = {
  ...globalApi,
  config(options: NotificationConfig) {
    globalStore.config.update((prev) => ({ ...prev, ...options }));
  },
  useNotification,
};

// Register global renderer/API on App overlay hooks so `<App>` mounts inside current theme.
appOverlayHooks.notificationRenderer.set(() => <NotificationContainer />);
appOverlayHooks.notificationApi = notification;

export default notification;
