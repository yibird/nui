import { context, View } from "nsh";
import type { JSX } from "nsh";
import { mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { message, MessageContainer, useMessage } from "../message";
import { notification, NotificationContainer, useNotification } from "../notification";
import type { NotificationConfig } from "../notification/types";
import { Modal, ModalConfirmContainer, useModal } from "../modal";
import type { ModalHookAPI } from "../modal/types";
import { appOverlayHooks } from "./overlayHooks";
import type { AppContextValue, AppProps } from "./types";

export { appOverlayHooks };
export type { AppContextValue, AppProps, AppRef } from "./types";

const defaultModalApi: ModalHookAPI & { destroyAll: () => void } = {
  info: (config) => Modal.info(config),
  success: (config) => Modal.success(config),
  error: (config) => Modal.error(config),
  warning: (config) => Modal.warning(config),
  warn: (config) => Modal.warn(config),
  confirm: (config) => Modal.confirm(config),
  destroyAll: () => Modal.destroyAll(),
};

export const AppContext = context<AppContextValue>({
  get message() {
    return appOverlayHooks.messageApi ?? message;
  },
  get notification() {
    return appOverlayHooks.notificationApi ?? notification;
  },
  get modal() {
    return appOverlayHooks.modalApi ?? defaultModalApi;
  },
});

const AppHostContext = context<boolean>(false);

export function App(props: AppProps): JSX.Element {
  const { token } = useToken();
  const hasRootHost = AppHostContext();
  const isRootHost = !hasRootHost;
  const scopedMessage =
    props.message || !isRootHost
      ? appOverlayHooks.createScopedMessage
        ? appOverlayHooks.createScopedMessage(props.message ?? {})
        : useMessage(props.message)
      : null;
  const scopedNotification =
    props.notification || !isRootHost
      ? appOverlayHooks.createScopedNotification
        ? appOverlayHooks.createScopedNotification(props.notification ?? {})
        : useNotification(props.notification as NotificationConfig | undefined)
      : null;
  const scopedModal = !isRootHost ? useModal() : null;

  const ctxValue: AppContextValue = {
    get message() {
      return scopedMessage ? scopedMessage[0] : (appOverlayHooks.messageApi ?? message);
    },
    get notification() {
      return scopedNotification ? scopedNotification[0] : (appOverlayHooks.notificationApi ?? notification);
    },
    get modal() {
      return scopedModal
        ? { ...scopedModal[0], destroyAll: () => Modal.destroyAll() }
        : (appOverlayHooks.modalApi ?? defaultModalApi);
    },
  };

  const renderPortals = () => (
    <>
      {scopedMessage ? scopedMessage[1]() : null}
      {scopedNotification ? scopedNotification[1]() : null}
      {scopedModal ? scopedModal[1]() : null}
      <If when={isRootHost}>
        <>
          <If when={appOverlayHooks.messageRenderer()} else={<MessageContainer />}>
            {(render) => render()()}
          </If>
          <If when={appOverlayHooks.notificationRenderer()} else={<NotificationContainer />}>
            {(render) => render()()}
          </If>
          <If when={appOverlayHooks.modalRenderer()} else={<ModalConfirmContainer />}>
            {(render) => render()()}
          </If>
        </>
      </If>
    </>
  );

  return (
    <AppHostContext.Provider value={true}>
      <AppContext.Provider value={ctxValue}>
        <If
          when={props.component !== false}
          else={
            <>
              {props.children}
              {renderPortals()}
            </>
          }
        >
          <View
            class={props.class}
            style={mergeStyles(
              {
                flex: 1,
                backgroundColor: token().colorBgContainer,
              },
              props.style,
            )}
          >
            {props.children}
            {renderPortals()}
          </View>
        </If>
      </AppContext.Provider>
    </AppHostContext.Provider>
  );
}

export function useApp(): AppContextValue {
  return AppContext();
}

export default App;
