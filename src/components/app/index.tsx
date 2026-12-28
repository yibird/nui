import { context, signal, View } from "nsh";
import type { JSX } from "nsh";
import { mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import type { MessageInstance } from "../message/types";
import type { NotificationInstance } from "../notification/types";
import type { ModalHookAPI } from "../modal/types";
import type { AppContextValue, AppProps } from "./types";

export type { AppContextValue, AppProps, AppRef } from "./types";

/**
 * Shared global portal registries populated by Feedback components (`message`, `notification`, `Modal`)
 * so `<App>` mounts them cleanly inside the current `<ConfigProvider>` theme context.
 */
export const appOverlayHooks = {
  messageRenderer: signal<(() => JSX.Element) | null>(null),
  notificationRenderer: signal<(() => JSX.Element) | null>(null),
  modalRenderer: signal<(() => JSX.Element) | null>(null),
  messageApi: null as unknown as MessageInstance,
  notificationApi: null as unknown as NotificationInstance,
  modalApi: null as unknown as ModalHookAPI & { destroyAll: () => void },
};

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
