import { mount, Scroll, signal, Text, View } from "nsh";
import {
  Anchor,
  App,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  ColorPicker,
  ConfigProvider,
  Descriptions,
  Drawer,
  Empty,
  enUS,
  FloatButton,
  Input,
  message,
  Modal,
  notification,
  Progress,
  Radio,
  Rate,
  Result,
  Segmented,
  Skeleton,
  Spin,
  Statistic,
  Switch,
  Tag,
  Timeline,
} from "nui";

function Inner() {
  const modalOpen = signal(false);
  const drawerOpen = signal(false);
  const seg = signal("Daily");
  const checked = signal(false);
  const radioVal = signal("a");
  const sw = signal(false);

  return (
    <Scroll style={{ flex: 1, backgroundColor: "#ffffff" }}>
      <View style={{ padding: 20, gap: 16 }}>
        {/* Wave 6: Modal, Drawer, Message, Notification, Progress */}
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Button testID="w6-modal-btn" onPress={() => modalOpen.set(true)}>OpenW6Modal</Button>
          <Button testID="w6-drawer-btn" onPress={() => drawerOpen.set(true)}>OpenW6Drawer</Button>
          <Button testID="w6-msg-btn" onPress={() => message.success("W6MsgOk")}>ShowW6Msg</Button>
          <Button testID="w6-notif-btn" onPress={() => notification.info({ title: "W6NotifTitle", description: "W6NotifDesc", showProgress: true })}>ShowW6Notif</Button>
          <View testID="w6-prog" style={{ width: 160 }}>
            <Progress percent={60} />
          </View>
        </View>
        <Modal open={modalOpen()} title="W6ModalTitle" onCancel={() => modalOpen.set(false)} onOk={() => modalOpen.set(false)}>
          <Text>W6ModalBody</Text>
        </Modal>
        <Drawer open={drawerOpen()} title="W6DrawerTitle" onClose={() => drawerOpen.set(false)}>
          <Text>W6DrawerBody</Text>
        </Drawer>

        {/* Wave 7: Input.Search icon-only 32x32, Checkbox, Radio, Switch, Rate */}
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <View testID="w7-search" style={{ width: 180 }}>
            <Input.Search enterButton placeholder="SearchHint" />
          </View>
          <View testID="w7-cb">
            <Checkbox checked={checked()} onChange={(e) => checked.set(e.checked)}>W7Cb</Checkbox>
          </View>
          <View testID="w7-radio">
            <Radio.Group value={radioVal()} onChange={(v) => radioVal.set(String(v))} options={[{ label: "RA", value: "a" }, { label: "RB", value: "b" }]} />
          </View>
          <View testID="w7-sw">
            <Switch checked={sw()} onChange={(v) => sw.set(Boolean(v))} />
          </View>
          <View testID="w7-sw-sm">
            <Switch size="small" />
          </View>
          <View testID="w7-rate">
            <Rate defaultValue={3} />
          </View>
        </View>

        {/* Wave 8: Button, Breadcrumb, Anchor, Segmented 24/32/40, Card */}
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <View testID="w8-btn-sm"><Button size="small">BSm</Button></View>
          <View testID="w8-btn-md"><Button>BMd</Button></View>
          <View testID="w8-btn-lg"><Button size="large">BLg</Button></View>
          <View testID="w8-bc">
            <Breadcrumb items={[{ title: "Home" }, { title: "Docs" }]} />
          </View>
          <View testID="w8-seg-sm"><Segmented size="small" options={["A", "B"]} value="A" /></View>
          <View testID="w8-seg-md"><Segmented options={["Daily", "Weekly"]} value={seg()} onChange={(v) => seg.set(String(v))} /></View>
          <View testID="w8-seg-lg"><Segmented size="large" options={["X", "Y"]} value="X" /></View>
        </View>
        <View style={{ flexDirection: "row", gap: 16 }}>
          <Anchor affix={false} items={[{ key: "1", href: "#p1", title: "PartOne" }, { key: "2", href: "#p2", title: "PartTwo" }]} />
          <View testID="w8-card-sm" style={{ width: 220 }}>
            <Card size="small" title="CardSmHdr"><Text>CardSmBody</Text></Card>
          </View>
          <View testID="w8-card-md" style={{ width: 220 }}>
            <Card title="CardMdHdr"><Text>CardMdBody</Text></Card>
          </View>
        </View>

        {/* Wave 9: Tag 22px, Timeline, Descriptions, Statistic, Skeleton */}
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <View testID="w9-tag"><Tag>DefaultTag</Tag></View>
          <View testID="w9-ctag"><Tag.CheckableTag checked>CheckedTag</Tag.CheckableTag></View>
          <Timeline items={[{ key: "1", content: "TLItem1" }, { key: "2", content: "TLItem2" }]} />
          <Statistic title="Users" value={1234} />
        </View>
        <Descriptions bordered size="small" items={[{ key: "1", label: "Plan", children: "Pro" }]} />
        <Skeleton active paragraph={{ rows: 2 }} />

        {/* Wave 10: Spin, Result, Empty, ColorPicker 24/32/40, FloatButton */}
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          <Spin size="small" />
          <View testID="w10-cp-sm"><ColorPicker size="small" /></View>
          <View testID="w10-cp-md"><ColorPicker /></View>
          <View testID="w10-cp-lg"><ColorPicker size="large" /></View>
          <View testID="w10-empty-simple"><Empty image={Empty.PRESENTED_IMAGE_SIMPLE} /></View>
        </View>
        <Result status="success" title="W10Done" subTitle="All aligned" />
        <FloatButton testID="w10-fb" accessibilityLabel="W10Float" />
      </View>
    </Scroll>
  );
}

function ParityWave6To10Fixture() {
  return (
    <ConfigProvider locale={enUS}>
      <App>
        <Inner />
      </App>
    </ConfigProvider>
  );
}

mount(ParityWave6To10Fixture);
