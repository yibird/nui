import { App, Button, Space, useApp } from "nui";
import type { DemoItemSpec } from "../../types";

function MyPage() {
  const { message, modal, notification } = useApp();

  const showMessage = () => {
    message.success("Success!");
  };

  const showModal = () => {
    modal.warning({
      title: "This is a warning message",
      content: "some messages...some messages...",
    });
  };

  const showNotification = () => {
    notification.info({
      title: "Notification topLeft",
      description: "Hello, Antdv Next!!",
      placement: "topLeft",
    });
  };

  return (
    <Space wrap>
      <Button type="primary" onPress={showMessage}>
        Open message
      </Button>
      <Button type="primary" onPress={showModal}>
        Open modal
      </Button>
      <Button type="primary" onPress={showNotification}>
        Open notification
      </Button>
    </Space>
  );
}

function MyPage2() {
  const { message, notification } = useApp();

  const showMessage = () => {
    message.success("Success!");
  };

  const showNotification = () => {
    notification.info({
      title: "Notification",
      description: "Hello, Antdv Next!!",
    });
  };

  return (
    <Space wrap>
      <Button type="primary" onPress={showMessage}>
        Message for only one
      </Button>
      <Button type="primary" onPress={showNotification}>
        Notification for bottomLeft
      </Button>
    </Space>
  );
}

export const APP_DEMOS: DemoItemSpec[] = [
  {
    id: "app-demo-basic",
    title: { zh: "基本用法", en: "Basic" },
    description: {
      zh: "获取 `message`、`notification`、`modal` 实例。",
      en: "Get instance for `message`, `notification`, `modal`.",
    },
    code: `import { App, Button, Space, useApp } from "nui";

function MyPage() {
  const { message, modal, notification } = useApp();

  return (
    <Space wrap>
      <Button type="primary" onPress={() => message.success("Success!")}>
        Open message
      </Button>
      <Button
        type="primary"
        onPress={() =>
          modal.warning({
            title: "This is a warning message",
            content: "some messages...some messages...",
          })
        }
      >
        Open modal
      </Button>
      <Button
        type="primary"
        onPress={() =>
          notification.info({
            title: "Notification topLeft",
            description: "Hello, Antdv Next!!",
            placement: "topLeft",
          })
        }
      >
        Open notification
      </Button>
    </Space>
  );
}

<App style={{ flex: 0 }}>
  <MyPage />
</App>`,
    render: () => (
      <App style={{ flex: 0 }}>
        <MyPage />
      </App>
    ),
  },
  {
    id: "app-demo-config",
    title: { zh: "Hooks 配置", en: "Hooks config" },
    description: {
      zh: "对 `message`、`notification` 进行配置。。",
      en: "Config for `message`, `notification`.",
    },
    code: `import { App, Button, Space, useApp } from "nui";

function MyPage2() {
  const { message, notification } = useApp();

  return (
    <Space wrap>
      <Button type="primary" onPress={() => message.success("Success!")}>
        Message for only one
      </Button>
      <Button
        type="primary"
        onPress={() =>
          notification.info({
            title: "Notification",
            description: "Hello, Antdv Next!!",
          })
        }
      >
        Notification for bottomLeft
      </Button>
    </Space>
  );
}

<App
  style={{ flex: 0 }}
  message={{ maxCount: 1 }}
  notification={{ placement: "bottomLeft" }}
>
  <MyPage2 />
</App>`,
    render: () => (
      <App
        style={{ flex: 0 }}
        message={{ maxCount: 1 }}
        notification={{ placement: "bottomLeft" }}
      >
        <MyPage2 />
      </App>
    ),
  },
];
