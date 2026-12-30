import { cleanup, context, signal, Text, View } from "nsh";
import type { JSX } from "nsh";
import {
  Button,
  Flex,
  Icon,
  Modal,
  Space,
  useResponsive,
  useToken,
  type ModalProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const ReachableContext = context<string | null>(null);
const UnreachableContext = context<string | null>(null);

function ReachableConsumer(): JSX.Element {
  const { token } = useToken();
  const value = ReachableContext();
  return (
    <Text style={{ color: token().colorText }}>
      Reachable: {String(value)}!
    </Text>
  );
}

function UnreachableConsumer(): JSX.Element {
  const { token } = useToken();
  const value = UnreachableContext();
  return (
    <Text style={{ color: token().colorText }}>
      Unreachable: {String(value)}!
    </Text>
  );
}

const STYLE_CLASS_LINES = [
  "Following the Ant Design specification, we developed a React UI library antd that contains a set of high quality components and demos for building rich, interactive user interfaces.",
  "Enterprise-class UI designed for web applications.",
  "A set of high-quality React components out of the box.",
  "Written in TypeScript with predictable static types.",
  "Whole package of design resources and development tools.",
  "Internationalization support for dozens of languages.",
  "Powerful theme customization in every detail.",
];

export const MODAL_DEMOS: DemoItemSpec[] = [
  {
    id: "modal-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "基础弹框。",
      en: "Basic modal.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Flex, Modal } from "nui";

const open = signal(false);

<View>
  <Flex gap="small">
    <Button type="primary" onClick={() => open.set(true)}>
      Open Modal
    </Button>
  </Flex>
  <Modal
    open={open()}
    title="Basic Modal"
    closable={{ "aria-label": "Custom Close Button" }}
    onOk={() => open.set(false)}
    onCancel={() => open.set(false)}
  >
    <View style={{ gap: 8 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Modal>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      return (
        <View>
          <Flex gap="small">
            <Button type="primary" onClick={() => open.set(true)}>
              Open Modal
            </Button>
          </Flex>
          <Modal
            open={open()}
            title="Basic Modal"
            closable={{ "aria-label": "Custom Close Button" }}
            onOk={() => open.set(false)}
            onCancel={() => open.set(false)}
          >
            <View style={{ gap: 8 }}>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
            </View>
          </Modal>
        </View>
      );
    },
  },
  {
    id: "modal-demo-async",
    title: {
      zh: "异步关闭",
      en: "Asynchronously close",
    },
    description: {
      zh: "点击确定后异步关闭对话框，例如提交表单。",
      en: "Asynchronously close a modal dialog when the OK button is pressed. For example, you can use this pattern when you submit a form.",
    },
    code: `import { cleanup, signal, Text, View } from "nsh";
import { Button, Modal } from "nui";

const open = signal(false);
const confirmLoading = signal(false);
const modalText = signal("Content of the modal");
let timer: ReturnType<typeof setTimeout> | null = null;
cleanup(() => {
  if (timer !== null) clearTimeout(timer);
});

const handleOk = () => {
  modalText.set("The modal will be closed after two seconds");
  confirmLoading.set(true);
  timer = setTimeout(() => {
    timer = null;
    open.set(false);
    confirmLoading.set(false);
  }, 2000);
};

<View>
  <Button type="primary" onClick={() => open.set(true)}>
    Open Modal with async logic
  </Button>
  <Modal
    open={open()}
    title="Title"
    confirmLoading={confirmLoading()}
    onOk={handleOk}
    onCancel={() => {
      console.log("Clicked cancel button");
      open.set(false);
    }}
  >
    <Text>{modalText()}</Text>
  </Modal>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      const confirmLoading = signal(false);
      const modalText = signal("Content of the modal");
      let timer: ReturnType<typeof setTimeout> | null = null;
      cleanup(() => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
      });

      const handleOk = () => {
        if (timer !== null) clearTimeout(timer);
        modalText.set("The modal will be closed after two seconds");
        confirmLoading.set(true);
        timer = setTimeout(() => {
          timer = null;
          open.set(false);
          confirmLoading.set(false);
        }, 2000);
      };

      const handleCancel = () => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        confirmLoading.set(false);
        console.log("Clicked cancel button");
        open.set(false);
      };

      return (
        <View style={{ alignItems: "flex-start" }}>
          <Button type="primary" onClick={() => open.set(true)}>
            Open Modal with async logic
          </Button>
          <Modal
            open={open()}
            title="Title"
            confirmLoading={confirmLoading()}
            onOk={handleOk}
            onCancel={handleCancel}
          >
            <Text style={{ color: token().colorText }}>{modalText()}</Text>
          </Modal>
        </View>
      );
    },
  },
  {
    id: "modal-demo-footer",
    title: {
      zh: "自定义页脚",
      en: "Customized Footer",
    },
    description: {
      zh: "更复杂的例子，自定义了页脚的按钮，点击提交后进入 loading 状态，完成后关闭。 不需要默认确定取消按钮时，你可以把 `footer` 设为 `null`。",
      en: "A more complex example which define a customized footer button bar. The dialog will change to loading state after clicking the submit button, and when the loading is done, the modal dialog will be closed. You could set `footer` to `null` if you don't need default footer buttons.",
    },
    code: `import { cleanup, signal, Text, View } from "nsh";
import { Button, Modal } from "nui";

const loading = signal(false);
const open = signal(false);
let timer: ReturnType<typeof setTimeout> | null = null;
cleanup(() => {
  if (timer !== null) clearTimeout(timer);
});

const handleOk = () => {
  loading.set(true);
  timer = setTimeout(() => {
    timer = null;
    loading.set(false);
    open.set(false);
  }, 3000);
};

<View>
  <Button type="primary" onClick={() => open.set(true)}>
    Open Modal with customized footer
  </Button>
  <Modal
    open={open()}
    title="Title"
    onOk={handleOk}
    onCancel={() => open.set(false)}
    footer={
      <>
        <Button onClick={() => open.set(false)}>Return</Button>
        <Button type="primary" loading={loading()} onClick={handleOk}>Submit</Button>
        <Button href="https://google.com" target="_blank" type="primary" loading={loading()} onClick={handleOk}>
          Search on Google
        </Button>
      </>
    }
  >
    <View style={{ gap: 8 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Modal>
</View>`,
    render: () => {
      const { token } = useToken();
      const loading = signal(false);
      const open = signal(false);
      let timer: ReturnType<typeof setTimeout> | null = null;
      cleanup(() => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
      });

      const handleOk = () => {
        if (timer !== null) clearTimeout(timer);
        loading.set(true);
        timer = setTimeout(() => {
          timer = null;
          loading.set(false);
          open.set(false);
        }, 3000);
      };

      const handleCancel = () => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        loading.set(false);
        open.set(false);
      };

      return (
        <View style={{ alignItems: "flex-start" }}>
          <Button type="primary" onClick={() => open.set(true)}>
            Open Modal with customized footer
          </Button>
          <Modal
            open={open()}
            title="Title"
            onOk={handleOk}
            onCancel={handleCancel}
            footer={
              <>
                <Button onClick={handleCancel}>Return</Button>
                <Button type="primary" loading={loading()} onClick={handleOk}>
                  Submit
                </Button>
                <Button
                  href="https://google.com"
                  target="_blank"
                  type="primary"
                  loading={loading()}
                  onClick={handleOk}
                >
                  Search on Google
                </Button>
              </>
            }
          >
            <View style={{ gap: 8 }}>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
            </View>
          </Modal>
        </View>
      );
    },
  },
  {
    id: "modal-demo-mask",
    title: {
      zh: "遮罩",
      en: "mask",
    },
    description: {
      zh: "遮罩效果。",
      en: "mask effect.",
    },
    code: `import { View } from "nsh";
import { Button, Modal, Space } from "nui";

const [modal, ContextHolder] = Modal.useModal();
const modalConfig = { title: "Title", content: "Some contents..." };

<View>
  <Space wrap>
    <Button onClick={() => modal.confirm({ ...modalConfig, mask: { blur: true } })}>
      blur
    </Button>
    <Button onClick={() => modal.confirm({ ...modalConfig, mask: { blur: false } })}>
      Dimmed mask
    </Button>
    <Button onClick={() => modal.confirm({ ...modalConfig, mask: false })}>
      No mask
    </Button>
  </Space>
  <ContextHolder />
</View>`,
    render: () => {
      const [modal, ContextHolder] = Modal.useModal();
      const modalConfig = {
        title: "Title",
        content: "Some contents...",
      };
      return (
        <View style={{ alignItems: "flex-start" }}>
          <Space wrap>
            <Button onClick={() => modal.confirm({ ...modalConfig, mask: { blur: true } })}>
              blur
            </Button>
            <Button onClick={() => modal.confirm({ ...modalConfig, mask: { blur: false } })}>
              Dimmed mask
            </Button>
            <Button onClick={() => modal.confirm({ ...modalConfig, mask: false })}>
              No mask
            </Button>
          </Space>
          <ContextHolder />
        </View>
      );
    },
  },
  {
    id: "modal-demo-loading",
    title: {
      zh: "加载中",
      en: "Loading",
    },
    description: {
      zh: "设置对话框加载状态。",
      en: "Set the loading status of Modal.",
    },
    code: `import { cleanup, signal, Text, View } from "nsh";
import { Button, Modal } from "nui";

const open = signal(false);
const loading = signal(true);
let timer: ReturnType<typeof setTimeout> | null = null;
cleanup(() => {
  if (timer !== null) clearTimeout(timer);
});

const showLoading = () => {
  if (timer !== null) clearTimeout(timer);
  open.set(true);
  loading.set(true);
  timer = setTimeout(() => {
    timer = null;
    loading.set(false);
  }, 2000);
};

<View>
  <Button type="primary" onClick={showLoading}>Open Modal</Button>
  <Modal
    open={open()}
    loading={loading()}
    title={<Text>Loading Modal</Text>}
    footer={<Button type="primary" onClick={showLoading}>Reload</Button>}
    onCancel={() => open.set(false)}
  >
    <View style={{ gap: 8 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Modal>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      const loading = signal(true);
      let timer: ReturnType<typeof setTimeout> | null = null;
      cleanup(() => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
      });

      const showLoading = () => {
        if (timer !== null) clearTimeout(timer);
        open.set(true);
        loading.set(true);
        timer = setTimeout(() => {
          timer = null;
          loading.set(false);
        }, 2000);
      };

      return (
        <View style={{ alignItems: "flex-start" }}>
          <Button type="primary" onClick={showLoading}>
            Open Modal
          </Button>
          <Modal
            open={open()}
            loading={loading()}
            title={
              <Text style={{ color: token().colorTextHeading, fontSize: token().fontSizeLG, fontWeight: "600" }}>
                Loading Modal
              </Text>
            }
            footer={
              <Button type="primary" onClick={showLoading}>
                Reload
              </Button>
            }
            onCancel={() => open.set(false)}
          >
            <View style={{ gap: 8 }}>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
            </View>
          </Modal>
        </View>
      );
    },
  },
  {
    id: "modal-demo-footer-render",
    title: {
      zh: "自定义页脚渲染函数",
      en: "Customized Footer render function",
    },
    description: {
      zh: "自定义页脚渲染函数，支持在原有基础上进行扩展。",
      en: "Customize the footer rendering function to support extensions on top of the original.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Modal, Space } from "nui";

const open = signal(false);

const handleConfirm = () => {
  Modal.confirm({
    title: "Confirm",
    content: "Bla bla ...",
    footer: ({ extra }) => (
      <>
        <Button>Custom Button</Button>
        {extra.OkBtn()}
        {extra.CancelBtn()}
      </>
    ),
  });
};

<View>
  <Space wrap>
    <Button type="primary" onClick={() => open.set(true)}>Open Modal</Button>
    <Button type="primary" onClick={handleConfirm}>Open Modal Confirm</Button>
  </Space>
  <Modal
    open={open()}
    title="Title"
    onOk={() => open.set(false)}
    onCancel={() => open.set(false)}
    footer={({ extra }) => (
      <>
        <Button>Custom Button</Button>
        {extra.CancelBtn()}
        {extra.OkBtn()}
      </>
    )}
  >
    <View style={{ gap: 8 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Modal>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);

      const handleConfirm = () => {
        Modal.confirm({
          title: "Confirm",
          content: "Bla bla ...",
          footer: ({ extra }) => (
            <>
              <Button>Custom Button</Button>
              {extra.OkBtn()}
              {extra.CancelBtn()}
            </>
          ),
        });
      };

      return (
        <View style={{ alignItems: "flex-start" }}>
          <Space wrap>
            <Button type="primary" onClick={() => open.set(true)}>
              Open Modal
            </Button>
            <Button type="primary" onClick={handleConfirm}>
              Open Modal Confirm
            </Button>
          </Space>
          <Modal
            open={open()}
            title="Title"
            onOk={() => open.set(false)}
            onCancel={() => open.set(false)}
            footer={({ extra }) => (
              <>
                <Button>Custom Button</Button>
                {extra.CancelBtn()}
                {extra.OkBtn()}
              </>
            )}
          >
            <View style={{ gap: 8 }}>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
            </View>
          </Modal>
        </View>
      );
    },
  },
  {
    id: "modal-demo-hooks",
    title: {
      zh: "使用 hooks 获得上下文",
      en: "Use hooks to get context",
    },
    description: {
      zh: "通过 `Modal.useModal` 创建支持读取 context 的 `contextHolder`。其中仅有 hooks 方法支持 Promise `await` 操作。",
      en: "Use `Modal.useModal` to get `contextHolder` with context accessible issue. Only hooks method support Promise `await` operation.",
    },
    code: `import { context, Text, View } from "nsh";
import { Button, Modal, Space } from "nui";

const ReachableContext = context<string | null>(null);
const UnreachableContext = context<string | null>(null);

const [modal, ContextHolder] = Modal.useModal();
const config = {
  title: "Use Hook!",
  content: (
    <View>
      <Text>Reachable: {String(ReachableContext())}!</Text>
      <Text>Unreachable: {String(UnreachableContext())}!</Text>
    </View>
  ),
};

<ReachableContext.Provider value="Light">
  <Space wrap>
    <Button
      onClick={() =>
        modal.confirm({
          ...config,
          onOk: () => console.log("Confirmed: true"),
          onCancel: () => console.log("Confirmed: false"),
        })
      }
    >
      Confirm
    </Button>
    <Button onClick={() => modal.warning(config)}>Warning</Button>
    <Button onClick={() => modal.info(config)}>Info</Button>
    <Button onClick={() => modal.error(config)}>Error</Button>
  </Space>
  <ContextHolder />
  <UnreachableContext.Provider value="Bamboo" />
</ReachableContext.Provider>`,
    render: () => {
      const [modal, ContextHolder] = Modal.useModal();
      const config = {
        title: "Use Hook!",
        content: (
          <View style={{ gap: 4 }}>
            <ReachableConsumer />
            <UnreachableConsumer />
          </View>
        ),
      };

      return (
        <ReachableContext.Provider value="Light">
          <Space wrap>
            <Button
              onClick={() => {
                modal.confirm({
                  ...config,
                  onOk: () => console.log("Confirmed: ", true),
                  onCancel: () => console.log("Confirmed: ", false),
                });
              }}
            >
              Confirm
            </Button>
            <Button onClick={() => modal.warning(config)}>Warning</Button>
            <Button onClick={() => modal.info(config)}>Info</Button>
            <Button onClick={() => modal.error(config)}>Error</Button>
          </Space>
          <ContextHolder />
          <UnreachableContext.Provider value="Bamboo" />
        </ReachableContext.Provider>
      );
    },
  },
  {
    id: "modal-demo-locale",
    title: {
      zh: "国际化",
      en: "Internationalization",
    },
    description: {
      zh: "设置 `okText` 与 `cancelText` 以自定义按钮文字。",
      en: "To customize the text of the buttons, you need to set `okText` and `cancelText` props.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Modal } from "nui";

const open = signal(false);

<View>
  <Button type="primary" onClick={() => open.set(true)}>Modal</Button>
  <Modal
    open={open()}
    title="Modal"
    okText="确定"
    cancelText="取消"
    onOk={() => open.set(false)}
    onCancel={() => open.set(false)}
  >
    <View style={{ gap: 8 }}>
      <Text>Bla bla ...</Text>
      <Text>Bla bla ...</Text>
      <Text>Bla bla ...</Text>
    </View>
  </Modal>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      return (
        <View style={{ alignItems: "flex-start" }}>
          <Button type="primary" onClick={() => open.set(true)}>
            Modal
          </Button>
          <Modal
            open={open()}
            title="Modal"
            okText="确定"
            cancelText="取消"
            onOk={() => open.set(false)}
            onCancel={() => open.set(false)}
          >
            <View style={{ gap: 8 }}>
              <Text style={{ color: token().colorText }}>Bla bla ...</Text>
              <Text style={{ color: token().colorText }}>Bla bla ...</Text>
              <Text style={{ color: token().colorText }}>Bla bla ...</Text>
            </View>
          </Modal>
        </View>
      );
    },
  },
  {
    id: "modal-demo-manual",
    title: {
      zh: "手动更新和移除",
      en: "Manual to update destroy",
    },
    description: {
      zh: "通过返回的 instance 手动更新和关闭对话框。",
      en: "Manually updating and destroying a modal through instance.",
    },
    code: `import { cleanup, View } from "nsh";
import { Button, Modal } from "nui";

const [modal, ContextHolder] = Modal.useModal();

const countDown = () => {
  let secondsToGo = 5;
  const instance = modal.success({
    title: "This is a notification message",
    content: \`This modal will be destroyed after \${secondsToGo} second.\`,
  });
  const timer = setInterval(() => {
    secondsToGo -= 1;
    instance.update({
      content: \`This modal will be destroyed after \${secondsToGo} second.\`,
    });
  }, 1000);
  setTimeout(() => {
    clearInterval(timer);
    instance.destroy();
  }, 5000);
};

<View>
  <Button onClick={countDown}>Open modal to close in 5s</Button>
  <ContextHolder />
</View>`,
    render: () => {
      const [modal, ContextHolder] = Modal.useModal();
      const intervals = new Set<ReturnType<typeof setInterval>>();
      const timeouts = new Set<ReturnType<typeof setTimeout>>();

      cleanup(() => {
        for (const id of intervals) clearInterval(id);
        for (const id of timeouts) clearTimeout(id);
        intervals.clear();
        timeouts.clear();
      });

      const countDown = () => {
        let secondsToGo = 5;
        const instance = modal.success({
          title: "This is a notification message",
          content: `This modal will be destroyed after ${secondsToGo} second.`,
        });

        const timer = setInterval(() => {
          secondsToGo -= 1;
          instance.update({
            content: `This modal will be destroyed after ${secondsToGo} second.`,
          });
        }, 1000);
        intervals.add(timer);

        const closer = setTimeout(() => {
          clearInterval(timer);
          intervals.delete(timer);
          timeouts.delete(closer);
          instance.destroy();
        }, secondsToGo * 1000);
        timeouts.add(closer);
      };

      return (
        <View style={{ alignItems: "flex-start" }}>
          <Button onClick={countDown}>Open modal to close in 5s</Button>
          <ContextHolder />
        </View>
      );
    },
  },
  {
    id: "modal-demo-position",
    title: {
      zh: "自定义位置",
      en: "To customize the position of modal",
    },
    description: {
      zh: "使用 `centered` 或类似 `style.top` 的样式来设置对话框位置。",
      en: "You can use `centered`, `style.top` or other styles to set position of modal dialog.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Modal, Space } from "nui";

const modalTopOpen = signal(false);
const modalCenterOpen = signal(false);

<Space orientation="vertical" size={24}>
  <Button type="primary" onClick={() => modalTopOpen.set(true)}>
    Display a modal dialog at 20px to Top
  </Button>
  <Modal
    open={modalTopOpen()}
    title="20px to Top"
    styles={{ wrapper: { paddingTop: 20 } }}
    onOk={() => modalTopOpen.set(false)}
    onCancel={() => modalTopOpen.set(false)}
  >
    <View style={{ gap: 8 }}>
      <Text>some contents...</Text>
      <Text>some contents...</Text>
      <Text>some contents...</Text>
    </View>
  </Modal>

  <Button type="primary" onClick={() => modalCenterOpen.set(true)}>
    Vertically centered modal dialog
  </Button>
  <Modal
    open={modalCenterOpen()}
    title="Vertically centered modal dialog"
    centered
    onOk={() => modalCenterOpen.set(false)}
    onCancel={() => modalCenterOpen.set(false)}
  >
    <View style={{ gap: 8 }}>
      <Text>some contents...</Text>
      <Text>some contents...</Text>
      <Text>some contents...</Text>
    </View>
  </Modal>
</Space>`,
    render: () => {
      const { token } = useToken();
      const modalTopOpen = signal(false);
      const modalCenterOpen = signal(false);
      return (
        <Space orientation="vertical" size={24} style={{ alignItems: "flex-start" }}>
          <Button type="primary" onClick={() => modalTopOpen.set(true)}>
            Display a modal dialog at 20px to Top
          </Button>
          <Modal
            open={modalTopOpen()}
            title="20px to Top"
            styles={{ wrapper: { paddingTop: 20 } }}
            onOk={() => modalTopOpen.set(false)}
            onCancel={() => modalTopOpen.set(false)}
          >
            <View style={{ gap: 8 }}>
              <Text style={{ color: token().colorText }}>some contents...</Text>
              <Text style={{ color: token().colorText }}>some contents...</Text>
              <Text style={{ color: token().colorText }}>some contents...</Text>
            </View>
          </Modal>

          <Button type="primary" onClick={() => modalCenterOpen.set(true)}>
            Vertically centered modal dialog
          </Button>
          <Modal
            open={modalCenterOpen()}
            title="Vertically centered modal dialog"
            centered
            onOk={() => modalCenterOpen.set(false)}
            onCancel={() => modalCenterOpen.set(false)}
          >
            <View style={{ gap: 8 }}>
              <Text style={{ color: token().colorText }}>some contents...</Text>
              <Text style={{ color: token().colorText }}>some contents...</Text>
              <Text style={{ color: token().colorText }}>some contents...</Text>
            </View>
          </Modal>
        </Space>
      );
    },
  },
  {
    id: "modal-demo-button-props",
    title: {
      zh: "自定义页脚按钮属性",
      en: "Customize footer buttons props",
    },
    description: {
      zh: "传入 `okButtonProps` 和 `cancelButtonProps` 可分别自定义确定按钮和取消按钮的 props。",
      en: "Passing `okButtonProps` and `cancelButtonProps` will customize the OK button and cancel button props.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Modal } from "nui";

const open = signal(false);

<View>
  <Button type="primary" onClick={() => open.set(true)}>
    Open Modal with customized button props
  </Button>
  <Modal
    open={open()}
    title="Basic Modal"
    okButtonProps={{ disabled: true }}
    cancelButtonProps={{ disabled: true }}
    onOk={() => open.set(false)}
    onCancel={() => open.set(false)}
  >
    <View style={{ gap: 8 }}>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
      <Text>Some contents...</Text>
    </View>
  </Modal>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      return (
        <View style={{ alignItems: "flex-start" }}>
          <Button type="primary" onClick={() => open.set(true)}>
            Open Modal with customized button props
          </Button>
          <Modal
            open={open()}
            title="Basic Modal"
            okButtonProps={{ disabled: true }}
            cancelButtonProps={{ disabled: true }}
            onOk={() => open.set(false)}
            onCancel={() => open.set(false)}
          >
            <View style={{ gap: 8 }}>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
              <Text style={{ color: token().colorText }}>Some contents...</Text>
            </View>
          </Modal>
        </View>
      );
    },
  },
  {
    id: "modal-demo-modal-render",
    title: {
      zh: "自定义渲染对话框",
      en: "Custom modal content render",
    },
    description: {
      zh: "自定义渲染对话框内容，可通过第三方库实现拖拽等能力。",
      en: "Custom modal content render. You can integrate drag libraries if needed.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Modal } from "nui";

const open = signal(false);

<View>
  <Button type="primary" onClick={() => open.set(true)}>
    Open Custom Render Modal
  </Button>
  <Modal
    open={open()}
    title="Custom Render Modal"
    modalRender={(node) => (
      <View
        style={{
          padding: 8,
          backgroundColor: "rgba(245, 245, 245, 0.7)",
          borderRadius: 8,
        }}
      >
        {node}
      </View>
    )}
    onOk={() => open.set(false)}
    onCancel={() => open.set(false)}
  >
    <View style={{ gap: 16 }}>
      <Text>
        Just don't learn physics at school and your life will be full of magic and miracles.
      </Text>
      <Text>
        Day before yesterday I saw a rabbit, and yesterday a deer, and today, you.
      </Text>
    </View>
  </Modal>
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      return (
        <View style={{ alignItems: "flex-start" }}>
          <Button type="primary" onClick={() => open.set(true)}>
            Open Custom Render Modal
          </Button>
          <Modal
            open={open()}
            title="Custom Render Modal"
            modalRender={(node) => (
              <View
                style={{
                  padding: 8,
                  backgroundColor: "rgba(245, 245, 245, 0.7)",
                  borderRadius: 8,
                }}
              >
                {node}
              </View>
            )}
            onOk={() => open.set(false)}
            onCancel={() => open.set(false)}
          >
            <View style={{ gap: 16 }}>
              <Text style={{ color: token().colorText }}>
                Just don&apos;t learn physics at school and your life will be full of magic and miracles.
              </Text>
              <Text style={{ color: token().colorText }}>
                Day before yesterday I saw a rabbit, and yesterday a deer, and today, you.
              </Text>
            </View>
          </Modal>
        </View>
      );
    },
  },
  {
    id: "modal-demo-width",
    title: {
      zh: "自定义模态的宽度",
      en: "To customize the width of modal",
    },
    description: {
      zh: "使用 `width` 来设置模态对话框的宽度。",
      en: "Use `width` to set the width of the modal dialog.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Flex, Modal, useResponsive } from "nui";

const open = signal(false);
const openResponsive = signal(false);
const screens = useResponsive();

const responsiveWidth = () => {
  const s = screens();
  if (s.xxl) return "40%";
  if (s.xl) return "50%";
  if (s.lg) return "60%";
  if (s.md) return "70%";
  if (s.sm) return "80%";
  return "90%";
};

<Flex vertical gap="medium" align="flex-start">
  <Button type="primary" onClick={() => open.set(true)}>
    Open Modal of 1000px width
  </Button>
  <Modal open={open()} title="Modal 1000px width" centered width={1000} onOk={() => open.set(false)} onCancel={() => open.set(false)}>
    <View style={{ gap: 8 }}>
      <Text>some contents...</Text>
      <Text>some contents...</Text>
      <Text>some contents...</Text>
    </View>
  </Modal>

  <Button type="primary" onClick={() => openResponsive.set(true)}>
    Open Modal of responsive width
  </Button>
  <Modal open={openResponsive()} title="Modal responsive width" centered width={responsiveWidth()} onOk={() => openResponsive.set(false)} onCancel={() => openResponsive.set(false)}>
    <View style={{ gap: 8 }}>
      <Text>some contents...</Text>
      <Text>some contents...</Text>
      <Text>some contents...</Text>
    </View>
  </Modal>
</Flex>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      const openResponsive = signal(false);
      const screens = useResponsive();

      const responsiveWidth = (): string => {
        const s = screens();
        if (s.xxl) return "40%";
        if (s.xl) return "50%";
        if (s.lg) return "60%";
        if (s.md) return "70%";
        if (s.sm) return "80%";
        return "90%";
      };

      return (
        <Flex vertical gap="medium" align="flex-start">
          <Button type="primary" onClick={() => open.set(true)}>
            Open Modal of 1000px width
          </Button>
          <Modal
            open={open()}
            title="Modal 1000px width"
            centered
            width={1000}
            onOk={() => open.set(false)}
            onCancel={() => open.set(false)}
          >
            <View style={{ gap: 8 }}>
              <Text style={{ color: token().colorText }}>some contents...</Text>
              <Text style={{ color: token().colorText }}>some contents...</Text>
              <Text style={{ color: token().colorText }}>some contents...</Text>
            </View>
          </Modal>

          <Button type="primary" onClick={() => openResponsive.set(true)}>
            Open Modal of responsive width
          </Button>
          <Modal
            open={openResponsive()}
            title="Modal responsive width"
            centered
            width={responsiveWidth()}
            onOk={() => openResponsive.set(false)}
            onCancel={() => openResponsive.set(false)}
          >
            <View style={{ gap: 8 }}>
              <Text style={{ color: token().colorText }}>some contents...</Text>
              <Text style={{ color: token().colorText }}>some contents...</Text>
              <Text style={{ color: token().colorText }}>some contents...</Text>
            </View>
          </Modal>
        </Flex>
      );
    },
  },
  {
    id: "modal-demo-static-info",
    title: {
      zh: "静态方法",
      en: "Static Method",
    },
    description: {
      zh: "静态方法无法消费 Context，不能动态响应 ConfigProvider 提供的各项配置，启用 `layer` 时还可能导致样式异常。请优先使用 hooks 版本或者 App 组件提供的 modal 实例。",
      en: "Static methods cannot consume Context provided by ConfigProvider. When enable `layer`, they may also cause style errors. Please use hooks version or `App` provided instance first.",
    },
    code: `import { Text, View } from "nsh";
import { Button, Modal, Space } from "nui";

<Space wrap>
  <Button
    onClick={() =>
      Modal.info({
        title: "This is a notification message",
        content: (
          <View style={{ gap: 4 }}>
            <Text>some messages...some messages...</Text>
            <Text>some messages...some messages...</Text>
          </View>
        ),
        onOk() {},
      })
    }
  >
    Info
  </Button>
  <Button onClick={() => Modal.success({ content: "some messages...some messages..." })}>
    Success
  </Button>
  <Button onClick={() => Modal.error({ title: "This is an error message", content: "some messages...some messages..." })}>
    Error
  </Button>
  <Button onClick={() => Modal.warning({ title: "This is a warning message", content: "some messages...some messages..." })}>
    Warning
  </Button>
</Space>`,
    render: () => {
      const { token } = useToken();
      return (
        <Space wrap>
          <Button
            onClick={() =>
              Modal.info({
                title: "This is a notification message",
                content: (
                  <View style={{ gap: 4 }}>
                    <Text style={{ color: token().colorText }}>
                      some messages...some messages...
                    </Text>
                    <Text style={{ color: token().colorText }}>
                      some messages...some messages...
                    </Text>
                  </View>
                ),
                onOk() {},
              })
            }
          >
            Info
          </Button>
          <Button
            onClick={() =>
              Modal.success({
                content: "some messages...some messages...",
              })
            }
          >
            Success
          </Button>
          <Button
            onClick={() =>
              Modal.error({
                title: "This is an error message",
                content: "some messages...some messages...",
              })
            }
          >
            Error
          </Button>
          <Button
            onClick={() =>
              Modal.warning({
                title: "This is a warning message",
                content: "some messages...some messages...",
              })
            }
          >
            Warning
          </Button>
        </Space>
      );
    },
  },
  {
    id: "modal-demo-confirm",
    title: {
      zh: "静态确认对话框",
      en: "Static confirmation",
    },
    description: {
      zh: "使用 `confirm()` 可以快捷地弹出确认框。onCancel/onOk 返回 promise 可以延迟关闭。",
      en: "Use `confirm()` to show a confirmation modal dialog. Let onCancel/onOk function return a promise object to delay closing the dialog.",
    },
    code: `import { Button, Icon, Modal, Space } from "nui";

<Space wrap>
  <Button
    onClick={() =>
      Modal.confirm({
        title: "Do you want to delete these items?",
        icon: <Icon name="exclamation-circle-filled" size={22} />,
        content: "Some descriptions",
        onOk() { console.log("OK"); },
        onCancel() { console.log("Cancel"); },
      })
    }
  >
    Confirm
  </Button>
  <Button
    onClick={() =>
      Modal.confirm({
        title: "Do you want to delete these items?",
        icon: <Icon name="exclamation-circle-filled" size={22} />,
        content: "When clicked the OK button, this dialog will be closed after 1 second",
        onOk() {
          return new Promise((resolve, reject) => {
            setTimeout(Math.random() > 0.5 ? resolve : reject, 1000);
          }).catch(() => console.log("Oops errors!"));
        },
        onCancel() {},
      })
    }
  >
    With Confirm
  </Button>
  <Button
    type="dashed"
    onClick={() =>
      Modal.confirm({
        title: "Are you sure delete this task?",
        icon: <Icon name="exclamation-circle-filled" size={22} />,
        content: "Some descriptions",
        okText: "Yes",
        okType: "danger",
        cancelText: "No",
        onOk() { console.log("OK"); },
        onCancel() { console.log("Cancel"); },
      })
    }
  >
    Delete
  </Button>
  <Button
    type="dashed"
    onClick={() =>
      Modal.confirm({
        title: "Are you sure delete this task?",
        icon: <Icon name="exclamation-circle-filled" size={22} />,
        content: "Some descriptions",
        okText: "Yes",
        okType: "danger",
        okButtonProps: { disabled: true },
        cancelText: "No",
        onOk() { console.log("OK"); },
        onCancel() { console.log("Cancel"); },
      })
    }
  >
    With extra props
  </Button>
</Space>`,
    render: () => {
      const { token } = useToken();
      const warnIcon = () => (
        <Icon name="exclamation-circle-filled" size={22} color={token().colorWarning} />
      );
      return (
        <Space wrap>
          <Button
            onClick={() =>
              Modal.confirm({
                title: "Do you want to delete these items?",
                icon: warnIcon(),
                content: "Some descriptions",
                onOk() {
                  console.log("OK");
                },
                onCancel() {
                  console.log("Cancel");
                },
              })
            }
          >
            Confirm
          </Button>
          <Button
            onClick={() =>
              Modal.confirm({
                title: "Do you want to delete these items?",
                icon: warnIcon(),
                content:
                  "When clicked the OK button, this dialog will be closed after 1 second",
                onOk() {
                  return new Promise((resolve, reject) => {
                    setTimeout(Math.random() > 0.5 ? resolve : reject, 1000);
                  }).catch(() => console.log("Oops errors!"));
                },
                onCancel() {},
              })
            }
          >
            With Confirm
          </Button>
          <Button
            type="dashed"
            onClick={() =>
              Modal.confirm({
                title: "Are you sure delete this task?",
                icon: warnIcon(),
                content: "Some descriptions",
                okText: "Yes",
                okType: "danger",
                cancelText: "No",
                onOk() {
                  console.log("OK");
                },
                onCancel() {
                  console.log("Cancel");
                },
              })
            }
          >
            Delete
          </Button>
          <Button
            type="dashed"
            onClick={() =>
              Modal.confirm({
                title: "Are you sure delete this task?",
                icon: warnIcon(),
                content: "Some descriptions",
                okText: "Yes",
                okType: "danger",
                okButtonProps: {
                  disabled: true,
                },
                cancelText: "No",
                onOk() {
                  console.log("OK");
                },
                onCancel() {
                  console.log("Cancel");
                },
              })
            }
          >
            With extra props
          </Button>
        </Space>
      );
    },
  },
  {
    id: "modal-demo-confirm-router",
    title: {
      zh: "销毁确认对话框",
      en: "destroy confirmation modal dialog",
    },
    description: {
      zh: "使用 `Modal.destroyAll()` 可以销毁弹出的确认窗。通常用于路由监听当中，处理路由前进、后退不能销毁确认对话框的问题。",
      en: "`Modal.destroyAll()` will destroy all confirmation modal dialogs. Usually, you can use it in router change event to destroy confirm modal dialog automatically.",
    },
    code: `import { cleanup } from "nsh";
import { Button, Icon, Modal } from "nui";

const timers = new Set<ReturnType<typeof setTimeout>>();
cleanup(() => {
  for (const id of timers) clearTimeout(id);
});

const showConfirm = () => {
  for (let i = 0; i < 3; i += 1) {
    const id = setTimeout(() => {
      timers.delete(id);
      Modal.confirm({
        icon: <Icon name="exclamation-circle" size={22} />,
        content: (
          <Button onClick={() => Modal.destroyAll()}>
            Click to destroy All
          </Button>
        ),
        onOk() { console.log("OK"); },
        onCancel() { console.log("Cancel"); },
      });
    }, i * 500);
    timers.add(id);
  }
};

<Button onClick={showConfirm}>Confirm</Button>`,
    render: () => {
      const { token } = useToken();
      const timers = new Set<ReturnType<typeof setTimeout>>();
      cleanup(() => {
        for (const id of timers) clearTimeout(id);
        timers.clear();
      });

      const showConfirm = () => {
        for (let i = 0; i < 3; i += 1) {
          const id = setTimeout(() => {
            timers.delete(id);
            Modal.confirm({
              icon: <Icon name="exclamation-circle" size={22} color={token().colorWarning} />,
              content: (
                <Button onClick={() => Modal.destroyAll()}>
                  Click to destroy All
                </Button>
              ),
              onOk() {
                console.log("OK");
              },
              onCancel() {
                console.log("Cancel");
              },
            });
          }, i * 500);
          timers.add(id);
        }
      };

      return (
        <View style={{ alignItems: "flex-start" }}>
          <Button onClick={showConfirm}>Confirm</Button>
        </View>
      );
    },
  },
  {
    id: "modal-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象或者函数可以自定义 Modal 组件的 [语义化结构](#semantic-dom) 样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Modal by passing objects or functions through `classes` and `styles`.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Flex, Modal, type ModalProps } from "nui";

const modalOpen = signal(false);
const modalFnOpen = signal(false);

const classes: ModalProps["classes"] = {
  container: "custom-modal-container",
};

const styles: ModalProps["styles"] = {
  mask: { backgroundColor: "rgba(24, 24, 27, 0.72)" },
  container: { borderRadius: 10, padding: 10 },
};

const stylesFn: ModalProps["styles"] = {
  container: {
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#ccc",
    padding: 0,
    overflow: "hidden",
  },
  header: { padding: 16 },
  body: { padding: 16 },
  footer: { paddingVertical: 16, paddingHorizontal: 10, backgroundColor: "#fafafa" },
};

<Flex gap="medium" wrap>
  <Button onClick={() => modalOpen.set(true)}>Open Style Modal</Button>
  <Button type="primary" onClick={() => modalFnOpen.set(true)}>Open Function Modal</Button>
  <Modal centered classes={classes} open={modalOpen()} footer={null} title="Custom Style Modal" styles={styles} onCancel={() => modalOpen.set(false)}>
    <Text>Custom style modal contents...</Text>
  </Modal>
  <Modal
    centered
    classes={classes}
    open={modalFnOpen()}
    title="Custom Function Modal"
    styles={stylesFn}
    mask={{ enabled: true, blur: true }}
    onCancel={() => modalFnOpen.set(false)}
    footer={
      <>
        <Button style={{ borderColor: "#ccc", backgroundColor: "#fff" }} onClick={() => modalFnOpen.set(false)}>
          Cancel
        </Button>
        <Button type="primary" style={{ backgroundColor: "#171717" }} onClick={() => modalOpen.set(true)}>
          Submit
        </Button>
      </>
    }
  >
    <Text>Custom function modal contents...</Text>
  </Modal>
</Flex>`,
    render: () => {
      const { token } = useToken();
      const modalOpen = signal(false);
      const modalFnOpen = signal(false);

      const classes: ModalProps["classes"] = {
        container: "custom-modal-container",
      };

      const styles: ModalProps["styles"] = {
        mask: {
          backgroundColor: "rgba(24, 24, 27, 0.72)",
        },
        container: {
          borderRadius: 10,
          padding: 10,
        },
      };

      const stylesFn: ModalProps["styles"] = {
        container: {
          borderRadius: 14,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: "#ccc",
          paddingVertical: 0,
          paddingHorizontal: 0,
          overflow: "hidden",
        },
        header: {
          padding: 16,
          marginBottom: 0,
        },
        body: {
          padding: 16,
        },
        footer: {
          paddingVertical: 16,
          paddingHorizontal: 10,
          marginTop: 0,
          backgroundColor: "#fafafa",
        },
      };

      return (
        <Flex gap="medium" wrap>
          <Button onClick={() => modalOpen.set(true)}>Open Style Modal</Button>
          <Button type="primary" onClick={() => modalFnOpen.set(true)}>
            Open Function Modal
          </Button>

          <Modal
            centered
            classes={classes}
            open={modalOpen()}
            footer={null}
            title="Custom Style Modal"
            styles={styles}
            onCancel={() => modalOpen.set(false)}
          >
            <View style={{ gap: 2 }}>
              <Each of={STYLE_CLASS_LINES} key={(line) => line}>
                {(line) => (
                  <Text style={{ lineHeight: 28, color: token().colorText }}>
                    {line()}
                  </Text>
                )}
              </Each>
            </View>
          </Modal>

          <Modal
            centered
            classes={classes}
            open={modalFnOpen()}
            title="Custom Function Modal"
            styles={stylesFn}
            mask={{ enabled: true, blur: true }}
            onCancel={() => modalFnOpen.set(false)}
            footer={
              <>
                <Button
                  style={{ borderColor: "#ccc", backgroundColor: "#fff" }}
                  styles={{ content: { color: "#171717" } }}
                  onClick={() => modalFnOpen.set(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="primary"
                  style={{ backgroundColor: "#171717", borderColor: "#171717" }}
                  onClick={() => modalOpen.set(true)}
                >
                  Submit
                </Button>
              </>
            }
          >
            <View style={{ gap: 2 }}>
              <Each of={STYLE_CLASS_LINES} key={(line) => line}>
                {(line) => (
                  <Text style={{ lineHeight: 28, color: token().colorText }}>
                    {line()}
                  </Text>
                )}
              </Each>
            </View>
          </Modal>
        </Flex>
      );
    },
  },
];
