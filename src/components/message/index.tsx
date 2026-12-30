import { Animated, cleanup, computed, createAnimatedValue, effect, Overlay, signal, View } from "nsh";
import type { JSX, Signal, StyleProp, TextStyle } from "nsh";
import { EASE_IN_OUT } from "../_constant/motion";
import { isFunc, isNumber, isPlainObject } from "../_utils/is";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles, toNumber } from "../_utils/style";
import { useToken } from "../../theme";
import { appOverlayHooks } from "../app/overlayHooks";
import { CheckCircleFilled, CloseCircleFilled, ExclamationCircleFilled, InfoCircleFilled, Loading, renderTintedNode } from "../_icons";
import type { NoticeType, MessageSemanticClassNames, MessageSemanticStyles, ConfigOptions, ArgsProps, JointContent, MessageType, TypeOpen, MessageInstance } from "./types";

export type { NoticeType, MessageSemanticClassNames, MessageSemanticStyles, ArgsClassNamesType, ArgsStylesType, ConfigOptions, ArgsProps, JointContent, MessageType, TypeOpen, MessageInstance } from "./types";

interface InternalMessageItem extends ArgsProps {
  _key: string;
  _closing?: boolean;
  _resolve?: (value: boolean) => void;
  _version: number;
}

interface MessageStore {
  items: Signal<InternalMessageItem[]>;
  config: Signal<ConfigOptions>;
  seed: number;
  getMotion?: () => boolean;
}

function createMessageStore(initialConfig: ConfigOptions = {}): MessageStore {
  return {
    items: signal<InternalMessageItem[]>([]),
    config: signal<ConfigOptions>({
      top: 8,
      duration: 3,
      pauseOnHover: true,
      ...initialConfig,
    }),
    seed: 0,
  };
}

const globalStore = createMessageStore();

function normalizeArgs(
  type: NoticeType | undefined,
  content: JointContent,
  duration?: number | (() => void),
  onClose?: () => void,
): ArgsProps {
  const isArgsObj =
    isPlainObject(content) &&
    "content" in content;

  let args: ArgsProps;
  if (isArgsObj) {
    args = { ...(content as ArgsProps) };
    if (type && !args.type) args.type = type;
  } else {
    args = {
      content: content as JSX.Element,
      type,
    };
  }

  if (isFunc(duration)) {
    args.onClose = args.onClose ?? duration;
  } else if (isNumber(duration)) {
    args.duration = duration;
  }
  if (onClose) {
    args.onClose = onClose;
  }
  return args;
}

function createMessageController(store: MessageStore): MessageInstance {
  const removeItemImmediate = (key: string, expectedVersion?: number) => {
    const list = store.items();
    const target = list.find((it) => it._key === key);
    if (!target) return;
    if (expectedVersion !== undefined && (target._version !== expectedVersion || !target._closing)) return;
    store.items.set(list.filter((it) => it._key !== key));
    target.onClose?.();
    target._resolve?.(true);
  };

  const closeItem = (key: string) => {
    const list = store.items();
    const target = list.find((it) => it._key === key);
    if (!target || target._closing) return;
    if (store.getMotion && !store.getMotion()) {
      removeItemImmediate(key);
      return;
    }
    const version = target._version;
    store.items.set(list.map((it) => (it._key === key ? { ...it, _closing: true } : it)));
    setTimeout(() => removeItemImmediate(key, version), 200);
  };

  const open = (args: ArgsProps): MessageType => {
    const cfg = store.config();
    const key =
      args.key !== undefined ? String(args.key) : `nui-msg-${++store.seed}`;

    let resolveFn: (v: boolean) => void = () => {};
    const promise = new Promise<boolean>((resolve) => {
      resolveFn = resolve;
    });

    const list = store.items();
    const existingIdx = list.findIndex((it) => it._key === key);

    const item: InternalMessageItem = {
      ...args,
      _key: key,
      _closing: false,
      _resolve: resolveFn,
      _version: existingIdx >= 0 ? list[existingIdx]!._version + 1 : 1,
      duration: args.duration !== undefined ? args.duration : (cfg.duration !== undefined ? cfg.duration : 3),
      pauseOnHover: args.pauseOnHover !== undefined ? args.pauseOnHover : (cfg.pauseOnHover ?? true),
    };

    if (existingIdx >= 0) {
      const prev = list[existingIdx]!;
      const prevResolve = prev._resolve;
      item._resolve = (v: boolean) => {
        prevResolve?.(v);
        resolveFn(v);
      };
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
          for (const old of evicted) {
            old.onClose?.();
            old._resolve?.(true);
          }
          next = next.filter((it) => !evictedKeys.has(it._key));
        }
      }
      store.items.set(next);
    }

    const cancel: MessageType = Object.assign(() => closeItem(key), {
      then: promise.then.bind(promise),
    });
    return cancel;
  };

  const destroy = (key?: string | number) => {
    if (key === undefined) {
      const all = store.items();
      store.items.set([]);
      for (const it of all) {
        it.onClose?.();
        it._resolve?.(true);
      }
      return;
    }
    closeItem(String(key));
  };

  const makeTypeFn = (type: NoticeType): TypeOpen => {
    return (content, duration, onClose) => open(normalizeArgs(type, content, duration, onClose));
  };

  return {
    open,
    info: makeTypeFn("info"),
    success: makeTypeFn("success"),
    warning: makeTypeFn("warning"),
    error: makeTypeFn("error"),
    loading: makeTypeFn("loading"),
    destroy,
  };
}

function MessageToastItem(props: {
  item: () => InternalMessageItem;
  storeConfig: () => ConfigOptions;
  onClose: (key: string) => void;
}): JSX.Element {
  const { token } = useToken();

  const useMotion = token().motion !== false;
  const opacity = createAnimatedValue(useMotion ? 0 : 1);
  const translateY = createAnimatedValue(useMotion ? -64 : 0);

  const enterAnim = useMotion
    ? Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          easing: EASE_IN_OUT,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 200,
          easing: EASE_IN_OUT,
        }),
      ])
    : null;
  enterAnim?.start();
  let exitAnim: { stop: () => void } | null = null;
  cleanup(() => {
    enterAnim?.stop();
    exitAnim?.stop();
    exitAnim = null;
  });

  let timer: number | undefined;
  const initDur = props.item().duration;
  let remainingMs = (initDur === null || initDur === false || initDur === 0 ? 0 : (initDur ?? 3)) * 1000;
  let startTs = 0;
  let hovered = false;
  let trackedVersion = 0;

  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  const startTimer = (ms: number) => {
    clearTimer();
    if (ms <= 0) return;
    startTs = performance.now();
    timer = setTimeout(() => {
      props.onClose(props.item()._key);
    }, ms);
  };

  effect(() => {
    const it = props.item();
    if (it._closing) {
      clearTimer();
      enterAnim?.stop();
      exitAnim?.stop();
      if (token().motion === false) {
        opacity.set(0);
        translateY.set(-64);
        return;
      }
      const anim = Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 200, easing: EASE_IN_OUT }),
        Animated.timing(translateY, { toValue: -64, duration: 200, easing: EASE_IN_OUT }),
      ]);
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
          opacity.set(1);
          translateY.set(0);
        } else {
          const anim = Animated.parallel([
            Animated.timing(opacity, { toValue: 1, duration: 200, easing: EASE_IN_OUT }),
            Animated.timing(translateY, { toValue: 0, duration: 200, easing: EASE_IN_OUT }),
          ]);
          anim.start();
        }
      }
      const durSec = it.duration === null || it.duration === false || it.duration === 0 ? 0 : (it.duration ?? 3);
      remainingMs = durSec > 0 ? durSec * 1000 : 0;
      if (remainingMs > 0 && !hovered) {
        startTimer(remainingMs);
      } else {
        clearTimer();
      }
    }
  });

  cleanup(clearTimer);

  const iconMeta = (): { name: "check-circle-filled" | "exclamation-circle-filled" | "close-circle-filled" | "loading" | "info-circle-filled"; color: string; spin?: boolean } => {
    const t = token();
    switch (props.item().type) {
      case "success":
        return { name: "check-circle-filled", color: t.colorSuccess };
      case "warning":
        return { name: "exclamation-circle-filled", color: t.colorWarning };
      case "error":
        return { name: "close-circle-filled", color: t.colorError };
      case "loading":
        return { name: "loading", color: t.colorPrimary, spin: true };
      case "info":
      default:
        return { name: "info-circle-filled", color: t.colorInfo };
    }
  };

  const sem = computed((): { classes: MessageSemanticClassNames; styles: MessageSemanticStyles } => {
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

  return (
    <View
      class={cx(props.item().class, sem().classes.root)}
      onPress={() => props.item().onClick?.()}
      onMouseEnter={() => {
        const it = props.item();
        if (it.pauseOnHover !== false && remainingMs > 0 && timer !== undefined) {
          hovered = true;
          const elapsed = performance.now() - startTs;
          remainingMs = Math.max(200, remainingMs - elapsed);
          clearTimer();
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
          opacity,
          transform: [{ translateY }],
          pointerEvents: props.item()._closing ? "none" : "auto",
          backgroundColor: token().colorBgElevated,
          borderRadius: token().borderRadiusLG,
          paddingVertical: 9,
          paddingHorizontal: 12,
          boxShadow: token().boxShadow,
          borderWidth: token().isDark ? token().lineWidth : 0,
          borderColor: token().colorBorderSecondary,
          flexDirection: "row",
          alignItems: "center",
          gap: token().marginXS,
          maxWidth: 520,
        },
        sem().styles.root,
        sem().styles.wrapper,
        props.item().style,
      )}
    >
      <If when={props.item().icon !== null && (props.item().icon !== undefined || props.item().type !== undefined)}>
        <View
          class={sem().classes.icon}
          style={mergeStyles({ flexShrink: 0, alignItems: "center", justifyContent: "center" }, sem().styles.icon)}
        >
          {props.item().icon !== undefined ? (
            renderTintedNode(props.item().icon, () => iconMeta().color, { fontSize: token().fontSizeLG, color: iconMeta().color })
          ) : (
            (() => {
              const m = iconMeta();
              const sz = token().fontSizeLG;
              switch (m.name) {
                case "check-circle-filled": return <CheckCircleFilled size={sz} color={m.color} />;
                case "exclamation-circle-filled": return <ExclamationCircleFilled size={sz} color={m.color} />;
                case "close-circle-filled": return <CloseCircleFilled size={sz} color={m.color} />;
                case "loading": return <Loading size={sz} color={m.color} spin={m.spin} />;
                default: return <InfoCircleFilled size={sz} color={m.color} />;
              }
            })()
          )}
        </View>
      </If>

      <View
        class={sem().classes.title}
        style={{ flexShrink: 1, minWidth: 0 }}
      >
        {renderNode(
          props.item().content,
          mergeStyles(
            {
              color: token().colorText,
              fontSize: token().fontSize,
              lineHeight: Math.round(token().fontSize * token().lineHeight),
            },
            sem().styles.title as StyleProp<TextStyle>,
          ),
        )}
      </View>
    </View>
  );
}

function ScopedMessageContainer(props: { store: MessageStore }): JSX.Element {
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
      target._resolve?.(true);
      return;
    }
    props.store.items.set(list.map((it) => (it._key === key ? { ...it, _closing: true } : it)));
    setTimeout(() => {
      const cur = props.store.items();
      const found = cur.find((it) => it._key === key);
      if (!found || found._version !== version || !found._closing) return;
      props.store.items.set(cur.filter((it) => it._key !== key));
      found.onClose?.();
      found._resolve?.(true);
    }, 200);
  };

  const topOffset = () => toNumber(props.store.config().top, 8);

  return (
    <If when={props.store.items().length > 0}>
      <Overlay
        style={{
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: token().zIndexPopupBase + 1010,
          pointerEvents: "box-none",
        }}
      >
        <View
          style={{
            flex: 1,
            width: "100%",
            alignItems: "center",
            paddingTop: topOffset(),
            paddingHorizontal: 16,
            gap: token().marginXS,
            pointerEvents: "box-none",
          }}
        >
          <Each of={props.store.items()} key={(it) => it._key}>
            {(item) => (
              <MessageToastItem
                item={item}
                storeConfig={props.store.config}
                onClose={closeByKey}
              />
            )}
          </Each>
        </View>
      </Overlay>
    </If>
  );
}

/** Standalone message portal container rendered automatically by `<App>` */
export function MessageContainer(): JSX.Element {
  return <ScopedMessageContainer store={globalStore} />;
}

export function useMessage(config?: ConfigOptions): readonly [MessageInstance, () => JSX.Element] {
  const store = createMessageStore(config);
  const api = createMessageController(store);
  const contextHolder = () => <ScopedMessageContainer store={store} />;
  return [api, contextHolder] as const;
}

const globalApi = createMessageController(globalStore);

export const message: MessageInstance & {
  config: (options: ConfigOptions) => void;
  useMessage: typeof useMessage;
} = {
  ...globalApi,
  config(options: ConfigOptions) {
    globalStore.config.update((prev) => ({ ...prev, ...options }));
  },
  useMessage,
};

// Register global renderer/API on App overlay hooks so `<App>` mounts inside current theme.
appOverlayHooks.messageRenderer.set(() => <MessageContainer />);
appOverlayHooks.messageApi = message;
appOverlayHooks.createScopedMessage = (config) => useMessage(config as ConfigOptions);

export default message;
