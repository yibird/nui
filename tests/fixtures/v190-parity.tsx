import { mount, Scroll, signal, Text, View } from "nsh";
import {
  App,
  Button,
  ConfigProvider,
  Drawer,
  enUS,
  Form,
  Input,
  Modal,
  notification,
  Popconfirm,
  Segmented,
  Slider,
  Tag,
  useForm,
  useFormItemInputContext,
  useInjectFormItemContext,
} from "nui";

function V190ParityFixture() {
  const [form] = useForm<{ username: string }>();
  const overrideBtnClicks = signal(0);
  const blockedBtnClicks = signal(0);
  const segVal = signal<string | number>("A");
  const modalOpen = signal(false);
  const modalAfterOpen = signal("idle");
  const drawerOpen = signal(false);
  const drawerAfterOpen = signal("idle");
  const sliderSingle = signal(30);
  const sliderRange = signal<[number, number]>([20, 50]);
  const sliderCompleted = signal("none");
  const ctxSame =
    useInjectFormItemContext === useFormItemInputContext &&
    Form.useInjectFormItemContext === useFormItemInputContext;

  return (
    <ConfigProvider
      locale={enUS}
      theme={{ token: { motion: false, zIndexPopupBase: 2000 } }}
      components={{
        tag: { closable: { accessibilityLabel: "TagCloseX" }, closeIcon: <Text>XMARK</Text> },
        modal: { closable: false },
        drawer: { closable: false },
      }}
    >
      <App>
        <Scroll style={{ flex: 1, backgroundColor: "#ffffff" }}>
          <View style={{ padding: 20, gap: 16 }}>
            {/* 1. componentDisabled override semantics */}
            <ConfigProvider componentDisabled={true}>
              <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                <Button
                  testID="v190-btn-blocked"
                  onPress={() => blockedBtnClicks.set(blockedBtnClicks() + 1)}
                >
                  BlockedBtn
                </Button>
                <Button
                  testID="v190-btn-override"
                  disabled={false}
                  onPress={() => overrideBtnClicks.set(overrideBtnClicks() + 1)}
                >
                  OverrideBtn
                </Button>
                <Segmented
                  disabled={false}
                  options={["A", "B"]}
                  value={segVal()}
                  onChange={(v) => segVal.set(v)}
                />
                <Text>{`blocked:${blockedBtnClicks()}`}</Text>
                <Text>{`override:${overrideBtnClicks()}`}</Text>
                <Text>{`seg:${segVal()}`}</Text>
              </View>
            </ConfigProvider>

            {/* 2. Tag inherits ConfigProvider.components.tag.closeIcon (#1417) */}
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Tag testID="v190-tag-inherit">InheritClose</Tag>
              <Tag testID="v190-tag-noclose" closable={false}>NoClose</Tag>
            </View>

            {/* 3. Popconfirm empty okText / cancelText fallback (#1439) */}
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Popconfirm title="Confirm action?" okText="" cancelText="">
                <Button testID="v190-popconfirm-trigger">OpenPopconfirm</Button>
              </Popconfirm>
            </View>

            {/* 4. Form.useInjectFormItemContext + setFieldValue clears stale validation (#1440/#1441) */}
            <View style={{ maxWidth: 360, gap: 8 }}>
              <Text>{`ctxSame:${ctxSame}`}</Text>
              <Form form={form}>
                <Form.Item name="username" label="Username" rules={[{ required: true, message: "Username required" }]}>
                  <Input placeholder="username" />
                </Form.Item>
              </Form>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Button testID="v190-form-submit" onPress={() => form.submit()}>
                  SubmitV190
                </Button>
                <Button testID="v190-form-set" onPress={() => form.setFieldValue("username", "alice")}>
                  SetUsername
                </Button>
              </View>
            </View>

            {/* 5. motion: false + global closable: false on Modal / Drawer (#1407) */}
            <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
              <Button testID="v190-modal-open" onPress={() => modalOpen.set(true)}>
                OpenModal
              </Button>
              <Button testID="v190-drawer-open" onPress={() => drawerOpen.set(true)}>
                OpenDrawer
              </Button>
              <Button
                testID="v190-notif-open"
                onPress={() => {
                  notification.config({ closable: false });
                  notification.info({ title: "NotifNullClosable", closable: null as unknown as boolean });
                }}
              >
                OpenNotif
              </Button>
              <Text>{`modalAfter:${modalAfterOpen()}`}</Text>
              <Text>{`drawerAfter:${drawerAfterOpen()}`}</Text>
            </View>

            <Modal
              open={modalOpen()}
              title="V190ModalTitle"
              closable={null as unknown as boolean}
              onCancel={() => modalOpen.set(false)}
              afterOpenChange={(next) => modalAfterOpen.set(String(next))}
            >
              <Button testID="v190-modal-close" onPress={() => modalOpen.set(false)}>
                HideModalBtn
              </Button>
            </Modal>

            <Drawer
              open={drawerOpen()}
              title="V190DrawerTitle"
              closable={null as unknown as boolean}
              onClose={() => drawerOpen.set(false)}
              afterOpenChange={(next) => drawerAfterOpen.set(String(next))}
            >
              <Button testID="v190-drawer-close" onPress={() => drawerOpen.set(false)}>
                HideDrawerBtn
              </Button>
            </Drawer>

            {/* 6. Slider handle drag inside Scroll */}
            <View style={{ width: 210, gap: 10 }}>
              <Slider
                testID="v190-slider-single"
                value={sliderSingle()}
                onChange={(v) => { if (typeof v === "number") sliderSingle.set(v); }}
                onChangeComplete={(v) => sliderCompleted.set(String(v))}
              />
              <Slider
                testID="v190-slider-range"
                range
                value={sliderRange()}
                onChange={(v) => { if (Array.isArray(v) && v.length >= 2) sliderRange.set([v[0]!, v[1]!]); }}
              />
              <Text>{`sliderSingle:${sliderSingle()}`}</Text>
              <Text>{`sliderRange:${sliderRange()[0]}-${sliderRange()[1]}`}</Text>
              <Text>{`sliderDone:${sliderCompleted()}`}</Text>
            </View>
          </View>
        </Scroll>
      </App>
    </ConfigProvider>
  );
}

mount(V190ParityFixture);
