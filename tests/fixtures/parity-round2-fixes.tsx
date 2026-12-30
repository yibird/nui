import { mount, Scroll, signal, Text, View } from "nsh";
import {
  App,
  Button,
  Calendar,
  Checkbox,
  ConfigProvider,
  DatePicker,
  Drawer,
  Dropdown,
  enUS,
  Form,
  Input,
  InputNumber,
  Listy,
  Mentions,
  Space,
  Table,
  Timeline,
  useApp,
  useForm,
} from "nui";

function Round2Inner() {
  const { notification } = useApp();
  const [form] = useForm<{ users: Array<{ first: string }> }>();

  const ddOpen = signal(false);
  const ddClicks = signal(0);
  const selAllArgs = signal("none");
  const drawerOpen = signal(false);
  const listPageSize = signal(2);
  const listPage = signal(1);
  const formValChanges = signal(0);
  const formSubmitted = signal("");
  const taEnterCount = signal(0);
  const numStr = signal<string | number | null>("1000000000000000.01");
  const fmtVal = signal<string | number | null>(null);
  const mentionVal = signal("");
  const quarterDate = signal<Date | null>(new Date(2026, 9, 15));
  const rangeVal = signal<[Date, Date] | null>([
    new Date(2026, 4, 1, 9, 0, 0),
    new Date(2026, 4, 5, 10, 0, 0),
  ]);
  const rangeOut = signal("init");

  const spaceItems = ["SpA", "SpB", "SpC"];
  const tableData = [
    { key: "r1", name: "Alice", age: 28, city: "SH" },
    { key: "r2", name: "Bob", age: 31, city: "BJ" },
  ];
  const listData = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, label: `Row${i + 1}` }));

  return (
    <Scroll style={{ flex: 1, backgroundColor: "#ffffff" }}>
      <View style={{ padding: 16, gap: 16 }}>
        {/* 1. Space with <Each> stays horizontal */}
        <Space size={12}>
          <Each of={spaceItems} key={(it) => it}>
            {(it) => (
              <View testID={`r2-sp-${it()}`} style={{ width: 60, height: 28, backgroundColor: "#e6f4ff" }}>
                <Text>{it()}</Text>
              </View>
            )}
          </Each>
        </Space>

        {/* 2. Dropdown.Button compact merged & click open */}
        <Dropdown.Button
          open={ddOpen()}
          trigger={["click"]}
          onOpenChange={(v) => ddOpen.set(v)}
          menu={{
            items: [{ key: "d1", label: "DDItemOne" }],
          }}
          onClick={() => ddClicks.update((n) => n + 1)}
        >
          <Text>DDMain</Text>
        </Dropdown.Button>
        <Text>{`dd:${ddClicks()}:${ddOpen()}`}</Text>

        {/* 3. Table ColumnGroup aligned header + selections.onSelect changeableRowKeys */}
        <Table
          dataSource={tableData}
          pagination={false}
          bordered
          rowSelection={{
            selections: [
              {
                key: "custom-sel",
                text: "PickChangeable",
                onSelect: (keys) => selAllArgs.set(keys.join(",")),
              },
            ],
          }}
          columns={[
            { title: "Name", dataIndex: "name", key: "name", width: 120 },
            {
              title: "Profile",
              key: "profile",
              children: [
                { title: "AgeCol", dataIndex: "age", key: "age", width: 100 },
                { title: "CityCol", dataIndex: "city", key: "city", width: 100 },
              ],
            },
          ]}
        />
        <Text>{`tblSel:${selAllArgs()}`}</Text>

        {/* 4. Calendar cellRender in card mode without duplicate originNode */}
        <View testID="r2-cal-card" style={{ width: 320 }}>
          <Calendar
            fullscreen={false}
            value={new Date(2026, 4, 15)}
            cellRender={(_, info) =>
              info.type === "date"
                ? (
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <Text>C</Text>
                      {info.originNode}
                    </View>
                  )
                : info.originNode
            }
          />
        </View>

        {/* 5. Timeline mode="end" with label places content on the right column */}
        <View testID="r2-tl" style={{ width: 360 }}>
          <Timeline
            mode="end"
            items={[
              { key: "t1", label: "TLDate1", content: "TLBody1" },
              { key: "t2", label: "TLDate2", content: "TLBody2" },
            ]}
          />
        </View>

        {/* 6. Notification duration: null stays persistent */}
        <Button
          testID="r2-notif-open"
          onPress={() =>
            notification.open({
              title: "PersistNotif",
              description: "Should not close",
              duration: null,
            })
          }
        >
          OpenPersistNotif
        </Button>

        {/* 7. Drawer styles={{ body: { padding: 0 } }} */}
        <Button testID="r2-drawer-open" onPress={() => drawerOpen.set(true)}>
          OpenPadDrawer
        </Button>
        <Drawer
          open={drawerOpen()}
          onClose={() => drawerOpen.set(false)}
          title="PadDrawer"
          styles={{ body: { padding: 0 } }}
        >
          <View testID="r2-drawer-child" style={{ width: 100, height: 40, backgroundColor: "#f0f0f0" }}>
            <Text>NoPadBody</Text>
          </View>
        </Drawer>

        {/* 8. Listy showSizeChanger updates pageSize */}
        <View testID="r2-listy">
          <Listy
            dataSource={listData}
            renderItem={(it) => <Text>{it.label}</Text>}
            pagination={{
              current: listPage(),
              pageSize: listPageSize(),
              pageSizeOptions: [2, 10],
              showSizeChanger: true,
              onChange: (p, ps) => {
                listPage.set(p);
                listPageSize.set(ps);
              },
            }}
          />
        </View>
        <Text>{`listPS:${listPageSize()}`}</Text>

        {/* 9. Form.List nested prefix + programmatic setFieldValue does NOT fire onValuesChange */}
        <Form
          form={form}
          initialValues={{ users: [{ first: "Alice" }] }}
          onValuesChange={() => formValChanges.update((n) => n + 1)}
          onFinish={(vals) =>
            formSubmitted.set((vals.users ?? []).map((u) => u.first).join(","))
          }
        >
          <Form.List name="users">
            {(fields) => (
              <Each of={fields} key={(f) => String(f.key)}>
                {(field) => (
                  <Form.Item name={[field().name, "first"]}>
                    <Input />
                  </Form.Item>
                )}
              </Each>
            )}
          </Form.List>
          <Button
            testID="r2-prog-set"
            onPress={() => form.setFieldValue(["users", 0, "first"], "Bob")}
          >
            ProgSet
          </Button>
          <Button testID="r2-form-submit" onPress={() => form.submit()}>
            SubmitR2Form
          </Button>
        </Form>
        <Text>{`formVC:${formValChanges()}|sub:${formSubmitted()}`}</Text>

        {/* 10. Input.TextArea fires onPressEnter */}
        <View testID="r2-ta">
          <Input.TextArea
            placeholder="Press enter"
            onPressEnter={() => taEnterCount.update((n) => n + 1)}
          />
        </View>
        <Text>{`taEnter:${taEnterCount()}`}</Text>

        {/* 11. InputNumber stringMode 15-digit precision & formatter trailing dot */}
        <View testID="r2-num-str">
          <InputNumber
            stringMode
            step="0.01"
            value={numStr()}
            onChange={(v) => numStr.set(v)}
          />
        </View>
        <Text>{`numStr:${String(numStr())}`}</Text>
        <View testID="r2-num-fmt">
          <InputNumber
            value={fmtVal()}
            formatter={(v, info) => (info.userTyping ? info.input : String(v ?? ""))}
            onChange={(v) => fmtVal.set(v)}
          />
        </View>
        <Text>{`numFmt:${String(fmtVal() ?? "")}`}</Text>

        {/* 12. Mentions keyboard navigation */}
        <View testID="r2-mentions">
          <Mentions
            value={mentionVal()}
            onChange={(v) => mentionVal.set(v)}
            options={[
              { value: "alice", label: "AliceM" },
              { value: "bob", label: "BobM" },
            ]}
          />
        </View>
        <Text>{`mVal:${mentionVal()}`}</Text>

        {/* 13. Checkbox indeterminate + checked */}
        <View testID="r2-cb-indet">
          <Checkbox checked indeterminate>
            IndetChecked
          </Checkbox>
        </View>

        {/* 14. DatePicker YYYY-[Q]Q & DateRangePicker showTime end time */}
        <DatePicker picker="quarter" format="YYYY-[Q]Q" value={quarterDate()} />
        <DatePicker.RangePicker
          showTime
          value={rangeVal()}
          onChange={(dates) => {
            if (dates) {
              rangeVal.set(dates);
              rangeOut.set(`${dates[0].getHours()}-${dates[1].getHours()}`);
            }
          }}
        />
        <Text>{`rngH:${rangeOut()}`}</Text>
      </View>
    </Scroll>
  );
}

function Round2Fixture() {
  return (
    <ConfigProvider locale={enUS}>
      <App>
        <Round2Inner />
      </App>
    </ConfigProvider>
  );
}

mount(Round2Fixture);
