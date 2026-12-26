import { Animated, cleanup, createAnimatedValue, Easing, effect, Overlay, signal, View } from "nsh";
import type { JSX, Signal, StyleProp, TextStyle, ViewStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles, toNumber } from "../_utils/style";
import { useToken } from "../../theme";
import { appOverlayHooks } from "../app";
import { Icon, type IconName } from "../icon";

export type NoticeType = "info" | "success" | "error" | "warning" | "loading";

export interface MessageSemanticClassNames {
  list?: string;
  listContent?: string;
  root?: string;
  wrapper?: string;
  icon?: string;
  title?: string;
}

export interface MessageSemanticStyles {
  list?: StyleProp<ViewStyle>;
  listContent?: StyleProp<ViewStyle>;
  root?: StyleProp<ViewStyle>;
  wrapper?: StyleProp<ViewStyle>;
  icon?: StyleProp<ViewStyle>;
  title?: StyleProp<TextStyle>;
}

export type ArgsClassNamesType = SemanticClassNamesType<ArgsProps, keyof MessageSemanticClassNames>;
export type ArgsStylesType = MessageSemanticStyles | ((info: { props: ArgsProps }) => MessageSemanticStyles);

export interface ConfigOptions {
  top?: string | number;
  duration?: number;
  prefixCls?: string;
  maxCount?: number;
  rtl?: boolean;
  pauseOnHover?: boolean;
  classes?: ArgsClassNamesType;
  styles?: ArgsStylesType;
}

export interface ArgsProps {
  content: JSX.Element;
  duration?: number;
  type?: NoticeType;
  onClose?: () => void;
  icon?: JSX.Element;
  key?: string | number;
  style?: StyleProp<ViewStyle>;
  class?: string;
  classes?: ArgsClassNamesType;
  styles?: ArgsStylesType;
  onClick?: () => void;
  pauseOnHover?: boolean;
}

export type JointContent = ArgsProps | JSX.Element;

export interface MessageType extends PromiseLike<boolean> {
  (): void;
}

export type TypeOpen = (
  content: JointContent,
  duration?: number | (() => void),
  onClose?: () => void,
) => MessageType;

export interface MessageInstance {
  info: TypeOpen;
  success: TypeOpen;
  error: TypeOpen;
  warning: TypeOpen;
  loading: TypeOpen;
  open: (args: ArgsProps) => MessageType;
  destroy: (key?: string | number) => void;
}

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
    content !== null &&
    typeof content === "object" &&
    !Array.isArray(content) &&
    "content" in (content as unknown as Record<string, unknown>);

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

  if (typeof duration === "function") {
    args.onClose = args.onClose ?? duration;
  } else if (typeof duration === "number") {
    args.duration = duration;
  }
  if (onClose) {
    args.onClose = onClose;
  }
  return args;
}

function createMessageController(store: MessageStore): MessageInstance {
  const removeItemImmediate = (key: string) => {
    const list = store.items();
    const target = list.find((it) => it._key === key);
    if (!target) return;
    store.items.set(list.filter((it) => it._key !== key));
    target.onClose?.();
    target._resolve?.(true);
  };

  const closeItem = (key: string) => {
    const list = store.items();
    const target = list.find((it) => it._key === key);
    if (!target || target._closing) return;
    store.items.set(list.map((it) => (it._key === key ? { ...it, _closing: true } : it)));
    setTimeout(() => removeItemImmediate(key), 180);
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
      duration: args.duration !== undefined ? args.duration : (cfg.duration ?? 3),
      pauseOnHover: args.pauseOnHover !== undefined ? args.pauseOnHover : (cfg.pauseOnHover ?? true),
    };

    if (existingIdx >= 0) {
      const prev = list[existingIdx]!;
      prev._resolve?.(true);
      const next = list.slice();
      next[existingIdx] = item;
      store.items.set(next);
    } else {
      let next = [...list, item];
      if (cfg.maxCount && cfg.maxCount > 0 && next.length > cfg.maxCount) {
        const overflow = next.slice(0, next.length - cfg.maxCount);
        for (const old of overflow) {
          old.onClose?.();
          old._resolve?.(true);
        }
        next = next.slice(next.length - cfg.maxCount);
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

  const opacity = createAnimatedValue(0);
  const translateY = createAnimatedValue(-12);

  Animated.parallel([
    Animated.timing(opacity, {
      toValue: 1,
      duration: 200,
      easing: Easing.bezier(0.215, 0.61, 0.355, 1),
    }),
    Animated.timing(translateY, {
      toValue: 0,
      duration: 200,
      easing: Easing.bezier(0.215, 0.61, 0.355, 1),
    }),
  ]).start();

  let timer: number | undefined;
  let remainingMs = (props.item().duration ?? 3) * 1000;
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
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 160, easing: "easeIn" }),
        Animated.timing(translateY, { toValue: -10, duration: 160, easing: "easeIn" }),
      ]).start();
      return;
    }
    if (it._version !== trackedVersion) {
      trackedVersion = it._version;
      const durSec = it.duration ?? 3;
      remainingMs = durSec > 0 ? durSec * 1000 : 0;
      if (remainingMs > 0 && !hovered) {
        startTimer(remainingMs);
      } else {
        clearTimer();
      }
    }
  });

  cleanup(clearTimer);

  const iconMeta = (): { name: IconName; color: string; spin?: boolean } => {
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

  const sem = (): { classes: MessageSemanticClassNames; styles: MessageSemanticStyles } => {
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
          pointerEvents: "auto",
          backgroundColor: token().colorBgElevated,
          borderRadius: token().borderRadiusLG,
          paddingVertical: 9,
          paddingHorizontal: 12,
          boxShadow: token().boxShadowSecondary,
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
            renderNode(props.item().icon, { fontSize: token().fontSizeLG, color: iconMeta().color })
          ) : (
            <Icon name={iconMeta().name} size={token().fontSizeLG} color={iconMeta().color} spin={iconMeta().spin} />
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
      found._resolve?.(true);
    }, 180);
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
          zIndex: 1070,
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
            gap: 8,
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

export default message;
