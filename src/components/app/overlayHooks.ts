import { signal } from "nsh";
import type { JSX } from "nsh";
import type { MessageInstance } from "../message/types";
import type { NotificationInstance } from "../notification/types";
import type { ModalHookAPI } from "../modal/types";

/**
 * Shared global portal registries populated by Feedback components (`message`, `notification`, `Modal`)
 * so `<App>` mounts them cleanly inside the current `<ConfigProvider>` theme context without circular imports.
 */
export const appOverlayHooks = {
  messageRenderer: signal<(() => JSX.Element) | null>(null),
  notificationRenderer: signal<(() => JSX.Element) | null>(null),
  modalRenderer: signal<(() => JSX.Element) | null>(null),
  messageApi: null as unknown as MessageInstance,
  notificationApi: null as unknown as NotificationInstance,
  modalApi: null as unknown as ModalHookAPI & { destroyAll: () => void },
  createScopedMessage: null as ((config: unknown) => readonly [MessageInstance, () => JSX.Element]) | null,
  createScopedNotification: null as ((config: unknown) => readonly [NotificationInstance, () => JSX.Element]) | null,
};
