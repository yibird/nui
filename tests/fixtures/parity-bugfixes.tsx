import { mount, signal, Text, View } from "nsh";
import {
  Avatar,
  Badge,
  Button,
  Checkbox,
  ConfigProvider,
  DatePicker,
  Drawer,
  enUS,
  Modal,
  Progress,
  Table,
  TimePicker,
  Transfer,
  Tree,
  Typography,
} from "nui";

function ParityBugfixesFixture() {
  const cbLog = signal("none");
  const drawerHasPure = Boolean((Drawer as { PurePanel?: unknown }).PurePanel);
  const transferTarget = signal<Array<string | number>>([]);
  const transferSel = signal<Array<string | number>>([]);
  const progPct = signal(30);
  const confirmOkCount = signal(0);
  const [modalApi, contextHolder] = Modal.useModal();
  const rangeDate = signal<[Date, Date] | null>([new Date(2026, 0, 10), new Date(2026, 0, 15)]);
  const rangeTime = signal<[Date, Date] | null>([new Date(2026, 0, 10, 9, 0, 0), new Date(2026, 0, 10, 17, 0, 0)]);
  const dpOpen = signal(false);
  const tpOpen = signal(false);
  const editableText = signal("Hello");

  const tableRows = [
    { key: "1", name: "Bob", score: 20 },
    { key: "2", name: "Alice", score: 10 },
  ];

  return (
    <ConfigProvider locale={enUS}>
      <View style={{ padding: 20, gap: 12, backgroundColor: "#ffffff" }}>
        {contextHolder}
        <Text testID="drawer-pure-check">{`DrawerPure:${drawerHasPure}`}</Text>

        {/* 1. Checkbox.Group uncontrolled onChange */}
        <Checkbox.Group>
          <Checkbox
            value="A"
            onChange={(e) => cbLog.set(`${e.value}:${e.checked}`)}
          >
            OptA
          </Checkbox>
        </Checkbox.Group>
        <Text testID="cb-log">{`CB:${cbLog()}`}</Text>

        {/* 2. Badge status with child and no count/dot hides empty circle */}
        <View testID="badge-status-wrap" style={{ width: 40, height: 40 }}>
          <Badge status="error">
            <Avatar size={40}>U</Avatar>
          </Badge>
        </View>

        {/* 3. Transfer row + checkbox single toggle */}
        <Transfer
          dataSource={[
            { key: "k1", title: "ItemOne" },
            { key: "k2", title: "ItemTwo" },
          ]}
          targetKeys={transferTarget()}
          selectedKeys={transferSel()}
          onSelectChange={(src, tgt) => transferSel.set([...src, ...tgt])}
          onChange={(next) => transferTarget.set(next)}
        />
        <Text testID="transfer-sel">{`TSel:${transferSel().join(",")}`}</Text>

        {/* 4. Progress reactive percent */}
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Progress percent={progPct()} style={{ width: 160 }} />
          <Button testID="prog-bump" onPress={() => progPct.set(85)}>BumpProg</Button>
        </View>

        {/* 5. Modal.confirm with render-function footer OkBtn */}
        <Button
          testID="open-confirm-fn-footer"
          onPress={() => {
            modalApi.confirm({
              title: "FnFooterConfirm",
              onOk: () => confirmOkCount.update((n) => n + 1),
              footer: ({ extra: { OkBtn, CancelBtn } }) => (
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <CancelBtn />
                  <OkBtn />
                </View>
              ),
            });
          }}
        >
          OpenFnConfirm
        </Button>
        <Text testID="confirm-ok-count">{`ConfirmOk:${confirmOkCount()}`}</Text>

        {/* 6. DateRangePicker / TimeRangePicker clear does not open popup */}
        <DatePicker.RangePicker
          value={rangeDate()}
          open={dpOpen()}
          onOpenChange={dpOpen.set}
          onChange={(v) => rangeDate.set(v)}
        />
        <Text testID="dp-state">{`DPOpen:${dpOpen()}:Has:${Boolean(rangeDate())}`}</Text>

        <TimePicker.RangePicker
          value={rangeTime()}
          open={tpOpen()}
          onOpenChange={tpOpen.set}
          onChange={(v) => rangeTime.set(v)}
        />
        <Text testID="tp-state">{`TPOpen:${tpOpen()}:Has:${Boolean(rangeTime())}`}</Text>

        {/* 7. Typography editable commit vs cancel */}
        <Typography.Text
          editable={{
            onChange: (v) => editableText.set(v),
          }}
        >
          {editableText()}
        </Typography.Text>
        <Text testID="typo-val">{`Typo:${editableText()}`}</Text>

        {/* 8. Table defaultSortOrder can be unsorted */}
        <Table
          pagination={false}
          dataSource={tableRows}
          columns={[
            { title: "Name", dataIndex: "name", key: "name" },
            {
              title: "Score",
              dataIndex: "score",
              key: "score",
              defaultSortOrder: "ascend",
              sorter: (a: { score: number }, b: { score: number }) => a.score - b.score,
            },
          ]}
        />

        {/* 9. Tree autoExpandParent + halfChecked */}
        <Tree
          checkable
          defaultCheckedKeys={["leaf1", "leaf2"]}
          defaultExpandedKeys={["leaf1"]}
          treeData={[
            {
              key: "root",
              title: "RootNode",
              children: [
                { key: "leaf1", title: "LeafOne" },
                { key: "leaf2", title: "LeafTwo" },
              ],
            },
          ]}
        />
      </View>
    </ConfigProvider>
  );
}

mount(ParityBugfixesFixture);
