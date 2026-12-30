import { Animated, batch, cleanup, computed, createAnimatedValue, effect, Overlay, signal, View } from "nsh";
import type { JSX, Signal, StyleProp, TextStyle, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { EASE_IN_OUT } from "../_constant/motion";
import { isFunc, isObject } from "../_utils/is";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { appOverlayHooks } from "../app/overlayHooks";
import { useConfig, useLocale } from "../config-provider";
import { CheckCircleFilled, CloseCircleFilled, Close, ExclamationCircleFilled, InfoCircleFilled, renderTintedNode } from "../_icons";
import type { ArgsProps, NotificationConfig, NotificationInstance, NotificationPlacement, NotificationSemanticClassNames, NotificationSemanticStyles } from "./types";

export type { NotificationPlacement, NotificationIconType, NotificationSemanticClassNames, NotificationSemanticStyles, NotificationClassNamesType, NotificationStylesType, NotificationClosableType, ArgsProps, NotificationConfig, NotificationInstance } from "./types";

export const NotificationPlacements = [
  "top",
  "topLeft",
  "topRight",
  "bottom",
  "bottomLeft",
  "bottomRight",
] as const;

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
  getMotion?: () => boolean;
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
  const removeImmediate = (key: string, expectedVersion?: number) => {
    const list = store.items();
    const target = list.find((it) => it._key === key);
    if (!target) return;
    if (expectedVersion !== undefined && (target._version !== expectedVersion || !target._closing)) return;
    store.items.set(list.filter((it) => it._key !== key));
    target.onClose?.();
  };

  const closeItem = (key: string) => {
    const list = store.items();
    const target = list.find((it) => it._key === key);
    if (!target || target._closing) return;
    if (store.getMotion && !store.getMotion()) {
      removeImmediate(key);
      return;
    }
    const version = target._version;
    store.items.set(list.map((it) => (it._key === key ? { ...it, _closing: true } : it)));
    setTimeout(() => removeImmediate(key, version), 200);
  };

  const open = (args: ArgsProps) => {
    const cfg = store.config();
    const key = args.key !== undefined ? String(args.key) : `nui-notif-${++store.seed}`;
    const isRtl = Boolean(cfg.rtl);
    const placement: NotificationPlacement = args.placement ?? cfg.placement ?? (isRtl ? "topLeft" : "topRight");
    const list = store.items();
    const existingIdx = list.findIndex((it) => it._key === key);

    const item: InternalNotificationItem = {
      ...args,
      _key: key,
      _placement: placement,
      _closing: false,
      _version: existingIdx >= 0 ? list[existingIdx]!._version + 1 : 1,
      duration: args.duration !== undefined ? args.duration : (cfg.duration !== undefined ? cfg.duration : 4.5),
      showProgress: args.showProgress !== undefined ? args.showProgress : cfg.showProgress,
      pauseOnHover: args.pauseOnHover !== undefined ? args.pauseOnHover : (cfg.pauseOnHover ?? true),
      closeIcon: args.closeIcon !== undefined ? args.closeIcon : cfg.closeIcon,
      closable: args.closable !== undefined && args.closable !== null ? args.closable : cfg.closable,
    };

    if (existingIdx >= 0) {
      const next = list.slice();
      next[existingIdx] = item;
      store.items.set(next);
    } else {
      let next = [...list, item];
      if (cfg.maxCount && cfg.maxCount > 0) {
        const activeItems = next.filter((it) => !it._closing);
        const excess = activeItems.length - cfg.maxCount;
        if (excess > 0) {
          const evicted = activeItems.slice(0, excess);
          const evictedKeys = new Set(evicted.map((it) => it._key));
          for (const old of evicted) old.onClose?.();
          next = next.filter((it) => !evictedKeys.has(it._key));
        }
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
  const cfg = useConfig();
  const locale = useLocale();
  const isRtl = () => Boolean(props.storeConfig().rtl ?? (cfg.direction() === "rtl"));
  let closePressHandled = false;

  const initOffsetX = () => {
    const p = props.item()._placement;
    if (p === "topLeft" || p === "bottomLeft") return -64;
    if (p === "topRight" || p === "bottomRight") return 64;
    return 0;
  };
  const initOffsetY = () => {
    const p = props.item()._placement;
    if (p === "top") return -64;
    if (p === "bottom") return 64;
    return 0;
  };

  const useMotion = token().motion !== false;
  const initX = initOffsetX();
  const initY = initOffsetY();
  const opacity = createAnimatedValue(useMotion ? 0 : 1);
  const tx = createAnimatedValue(useMotion ? initX : 0);
  const ty = createAnimatedValue(useMotion ? initY : 0);
  const progressAnim = createAnimatedValue(1);

  const enterAnim = useMotion
    ? (() => {
        const enterAnims = [Animated.timing(opacity, { toValue: 1, duration: 200, easing: EASE_IN_OUT })];
        if (initX !== 0) enterAnims.push(Animated.timing(tx, { toValue: 0, duration: 200, easing: EASE_IN_OUT }));
        if (initY !== 0) enterAnims.push(Animated.timing(ty, { toValue: 0, duration: 200, easing: EASE_IN_OUT }));
        return enterAnims.length === 1 ? enterAnims[0] : Animated.parallel(enterAnims);
      })()
    : null;
  let exitAnim: { stop: () => void } | null = null;
  enterAnim?.start();
  cleanup(() => {
    enterAnim?.stop();
    exitAnim?.stop();
    exitAnim = null;
  });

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

  const iconMeta = (): { name: "check-circle-filled" | "exclamation-circle-filled" | "close-circle-filled" | "info-circle-filled"; color: string } => {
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
      enterAnim?.stop();
      exitAnim?.stop();
      const exitX = initOffsetX();
      const exitY = initOffsetY();
      if (token().motion === false) {
        batch(() => {
          opacity.set(0);
          tx.set(exitX);
          ty.set(exitY);
        });
        return;
      }
      const exitAnims = [Animated.timing(opacity, { toValue: 0, duration: 200, easing: EASE_IN_OUT })];
      if (exitX !== 0) exitAnims.push(Animated.timing(tx, { toValue: exitX, duration: 200, easing: EASE_IN_OUT }));
      if (exitY !== 0) exitAnims.push(Animated.timing(ty, { toValue: exitY, duration: 200, easing: EASE_IN_OUT }));
      const anim = exitAnims.length === 1 ? exitAnims[0] : Animated.parallel(exitAnims);
      exitAnim = anim;
      anim.start();
      return;
    }
    if (it._version !== trackedVersion) {
      const wasClosing = exitAnim !== null;
      trackedVersion = it._version;
      if (wasClosing) {
        exitAnim?.stop();
        exitAnim = null;
        if (token().motion === false) {
          batch(() => {
            opacity.set(1);
            tx.set(0);
            ty.set(0);
          });
        } else {
          const anim = Animated.parallel([
            Animated.timing(opacity, { toValue: 1, duration: 200, easing: EASE_IN_OUT }),
            Animated.timing(tx, { toValue: 0, duration: 200, easing: EASE_IN_OUT }),
            Animated.timing(ty, { toValue: 0, duration: 200, easing: EASE_IN_OUT }),
          ]);
          anim.start();
        }
      }
      const dur = it.duration === null || it.duration === false || it.duration === 0 ? 0 : (it.duration ?? 4.5);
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

  const sem = computed((): { classes: NotificationSemanticClassNames; styles: NotificationSemanticStyles } => {
    const it = props.item();
    const gCfg = props.storeConfig();
    const gClasses = resolveSemantic(it, gCfg.classes).classes;
    const gStyles = isFunc(gCfg.styles) ? gCfg.styles({ props: it }) : (gCfg.styles ?? {});
    const lClasses = resolveSemantic(it, it.classes).classes;
    const lStyles = isFunc(it.styles) ? it.styles({ props: it }) : (it.styles ?? {});
    return {
      classes: { ...gClasses, ...lClasses },
      styles: { ...gStyles, ...lStyles },
    };
  });

  const titleNode = () => (props.item().title !== undefined ? props.item().title : props.item().message);
  const actionsNode = () => (props.item().actions !== undefined ? props.item().actions : props.item().btn);
  const hasIcon = () => (props.item().icon !== undefined ? props.item().icon !== null : props.item().type !== undefined);
  const isClosable = () => props.item().closable !== false && props.item().closeIcon !== false && props.item().closeIcon !== null;
  const closableCfg = () => {
    const c = props.item().closable;
    return isObject(c) ? c : undefined;
  };

  return (
    <View
      role={props.item().role === "status" ? undefined : "alert"}
      class={cx(props.item().class, sem().classes.root, sem().classes.wrapper)}
      onPress={() => {
        if (closePressHandled) {
          closePressHandled = false;
          return;
        }
        props.item().onClick?.();
      }}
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
          boxShadow: token().boxShadow,
          borderWidth: token().isDark ? token().lineWidth : 0,
          borderColor: token().colorBorderSecondary,
          position: "relative",
          overflow: "hidden",
          opacity,
          transform: [{ translateX: tx }, { translateY: ty }],
          pointerEvents: props.item()._closing ? "none" : "auto",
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
              renderTintedNode(props.item().icon, () => iconMeta().color, { fontSize: 24, color: iconMeta().color })
            ) : (
              (() => {
                const m = iconMeta();
                switch (m.name) {
                  case "check-circle-filled": return <CheckCircleFilled size={24} color={m.color} />;
                  case "exclamation-circle-filled": return <ExclamationCircleFilled size={24} color={m.color} />;
                  case "close-circle-filled": return <CloseCircleFilled size={24} color={m.color} />;
                  default: return <InfoCircleFilled size={24} color={m.color} />;
                }
              })()
            )}
          </View>
        </If>

        <View
          class={sem().classes.section}
          style={mergeStyles({ flex: 1, minWidth: 0, gap: token().marginXS }, sem().styles.section)}
        >
          <If when={titleNode() !== undefined && titleNode() !== null && titleNode() !== false}>
            <View style={isRtl() ? { paddingLeft: isClosable() ? 24 : 0 } : { paddingRight: isClosable() ? 24 : 0 }}>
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
            <View
              style={
                !(titleNode() !== undefined && titleNode() !== null && titleNode() !== false) && isClosable()
                  ? (isRtl() ? { paddingLeft: 24 } : { paddingRight: 24 })
                  : undefined
              }
            >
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
            </View>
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
                  marginTop: token().marginSM,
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
            closePressHandled = true;
            queueMicrotask(() => {
              closePressHandled = false;
            });
            closableCfg()?.onClose?.();
            props.onClose(props.item()._key);
          }}
          hitSlop={6}
          class={sem().classes.close}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineOffset: 1,
            outlineColor: token().colorPrimaryBorder,
            outlineStyle: "solid",
          }}
          hoverStyle={{ backgroundColor: token().colorBgTextHover }}
          style={mergeStyles(
            {
              position: "absolute",
              top: 20,
              ...(isRtl() ? { left: 24 } : { right: 24 }),
              width: 22,
              height: 22,
              borderRadius: token().borderRadiusSM,
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transitionProperty: "background-color",
              transitionDuration: token().motion === false ? 0 : 200,
            },
            sem().styles.close,
          )}
        >
          {props.item().closeIcon !== undefined ? (
            renderTintedNode(props.item().closeIcon, () => token().colorIcon, { color: token().colorIcon, fontSize: token().fontSize })
          ) : closableCfg()?.closeIcon !== undefined ? (
            renderTintedNode(closableCfg()?.closeIcon, () => token().colorIcon, { color: token().colorIcon, fontSize: token().fontSize })
          ) : (
            <Close size={token().fontSizeIcon} color={token().colorIcon} />
          )}
        </Button>
      </If>

      <If when={Boolean(props.item().showProgress) && hasDuration()}>
        <View
          class={sem().classes.progress}
          style={mergeStyles(
            {
              position: "absolute",
              left: 8,
              right: 8,
              bottom: 0,
              height: 2,
              borderRadius: token().borderRadiusLG,
              backgroundColor: token().colorFillTertiary,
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
  const { token } = useToken();
  props.store.getMotion = () => token().motion !== false;
  const closeByKey = (key: string) => {
    const list = props.store.items();
    const target = list.find((it) => it._key === key);
    if (!target || target._closing) return;
    const version = target._version;
    if (token().motion === false) {
      props.store.items.set(list.filter((it) => it._key !== key));
      target.onClose?.();
      return;
    }
    props.store.items.set(list.map((it) => (it._key === key ? { ...it, _closing: true } : it)));
    setTimeout(() => {
      const cur = props.store.items();
      const found = cur.find((it) => it._key === key);
      if (!found || found._version !== version || !found._closing) return;
      props.store.items.set(cur.filter((it) => it._key !== key));
      found.onClose?.();
    }, 200);
  };

  const itemsByPlacement = computed<Record<NotificationPlacement, InternalNotificationItem[]>>(() => {
    const grouped: Record<NotificationPlacement, InternalNotificationItem[]> = {
      top: [],
      topLeft: [],
      topRight: [],
      bottom: [],
      bottomLeft: [],
      bottomRight: [],
    };
    const list = props.store.items();
    for (let i = 0; i < list.length; i += 1) {
      const it = list[i]!;
      grouped[it._placement].push(it);
    }
    return grouped;
  });
  const itemsFor = (placement: NotificationPlacement) => itemsByPlacement()[placement];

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
          zIndex: token().zIndexPopupBase + 1050,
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
appOverlayHooks.createScopedNotification = (config) => useNotification(config as NotificationConfig);

export default notification;
