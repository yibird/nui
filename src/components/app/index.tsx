import { context, signal, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";

/**
 * Shared global portal registries populated by Feedback components (`message`, `notification`, `Modal`)
 * so `<App>` mounts them cleanly inside the current `<ConfigProvider>` theme context.
 */
export const appOverlayHooks = {
  messageRenderer: signal<(() => JSX.Element) | null>(null),
  notificationRenderer: signal<(() => JSX.Element) | null>(null),
  modalRenderer: signal<(() => JSX.Element) | null>(null),
  messageApi: null as unknown,
  notificationApi: null as unknown,
  modalApi: null as unknown,
};

export interface AppContextValue {
  message: unknown;
  notification: unknown;
  modal: unknown;
}

export const AppContext = context<AppContextValue>({
  get message() {
    return appOverlayHooks.messageApi;
  },
  get notification() {
    return appOverlayHooks.notificationApi;
  },
  get modal() {
    return appOverlayHooks.modalApi;
  },
});

export interface AppProps {
  component?: false | "div";
  class?: string;
  style?: StyleProp<ViewStyle>;
  message?: { maxCount?: number; duration?: number; top?: number };
  notification?: { maxCount?: number; placement?: string; top?: number; bottom?: number };
  children?: JSX.Element;
}

export interface AppRef {
  message: unknown;
  notification: unknown;
  modal: unknown;
}

export function App(props: AppProps): JSX.Element {
  const { token } = useToken();

  const ctxValue: AppContextValue = {
    get message() {
      return appOverlayHooks.messageApi;
    },
    get notification() {
      return appOverlayHooks.notificationApi;
    },
    get modal() {
      return appOverlayHooks.modalApi;
    },
  };

  return (
    <AppContext.Provider value={ctxValue}>
      <View
        class={props.class}
        style={mergeStyles(
          {
            flex: 1,
            backgroundColor: props.component === false ? undefined : token().colorBgContainer,
          },
          props.style,
        )}
      >
        {props.children}
        <If when={appOverlayHooks.messageRenderer()}>
          {(render) => render()()}
        </If>
        <If when={appOverlayHooks.notificationRenderer()}>
          {(render) => render()()}
        </If>
        <If when={appOverlayHooks.modalRenderer()}>
          {(render) => render()()}
        </If>
      </View>
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  return AppContext();
}

export default App;
