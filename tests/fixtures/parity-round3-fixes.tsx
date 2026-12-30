import { mount, Scroll, signal, Text, View } from "nsh";
import {
  App,
  Button,
  Cascader,
  Checkbox,
  ConfigProvider,
  enUS,
  Form,
  Input,
  InputNumber,
  Listy,
  Modal,
  Pagination,
  Radio,
  Select,
  Table,
  Tabs,
  Tag,
  TreeSelect,
  Typography,
  useForm,
} from "nui";

function ModalCounterBody() {
  const count = signal(0);
  return (
    <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
      <Button testID="r3-modal-inc" onPress={() => count.update((n) => n + 1)}>
        IncModal
      </Button>
      <Text>{`mCnt:${count()}`}</Text>
    </View>
  );
}

function Round3Inner() {
  const [form] = useForm<{ email: string; items: string[] }>();

  // 1. Default solid button wave
  const defSolidClicks = signal(0);

  // 2. Typography editable Cancel does not commit
  const typoText = signal("InitTypo");
  const typoEvents = signal("");

  // 3. Pagination goButton blur & simple hide sizeChanger
  const pgPage = signal(1);

  // 4. InputNumber precision on blur/Enter
  const precVal = signal<number | string | null>(null);

  // 5. Radio.Button keyboard navigation
  const radioVal = signal("ra");

  // 6. Checkbox.Group disabled with enabled child
  const cbVals = signal<unknown[]>([]);

  // 7. Cascader multiple search checkbox single toggle
  const casVal = signal<(string | number)[][]>([]);

  // 8. TreeSelect multiple labelInValue tag removal
  const tsVal = signal<unknown>([
    { value: "k1", label: "NodeOne" },
    { value: "k2", label: "NodeTwo" },
  ]);
  const tsOut = signal("init");

  // 9. Select showSearch Enter selects once and closes
  const selVal = signal<string | undefined>(undefined);

  // 10. Form hasFeedback success & Form.List onValuesChange
  const formListVC = signal(0);

  // 11. Modal default keepAlive preserves child state
  const modalOpen = signal(false);

  // 12. CheckableTagGroup primitive options
  const tagVal = signal<string | null>("Alpha");

  // 13. Table custom filterDropdown preserves input focus across keystrokes
  const tblFilterOut = signal("none");

  // 14. Tabs uncontrolled active tab deletion falls back to first tab
  const tabItems = signal([
    { key: "t1", label: "TabOne", content: <Text>PanelOne</Text> },
    { key: "t2", label: "TabTwo", content: <Text>PanelTwo</Text> },
  ]);

  // 15. Listy non-virtualized height
  const listyRows = Array.from({ length: 6 }, (_, i) => ({ id: i + 1, title: `LR${i + 1}` }));

  return (
    <Scroll style={{ flex: 1, backgroundColor: "#ffffff" }}>
      <View style={{ padding: 16, gap: 14 }}>
        {/* 1. Button color="default" variant="solid" */}
        <Button
          testID="r3-def-solid"
          color="default"
          variant="solid"
          onPress={() => defSolidClicks.update((n) => n + 1)}
        >
          DefSolid
        </Button>
        <Text>{`defSolid:${defSolidClicks()}`}</Text>

        {/* 2. Typography editable Cancel */}
        <View testID="r3-typo">
          <Typography.Text
            editable={{
              onChange: (v) => {
                typoText.set(v);
                typoEvents.update((s) => `${s}C`);
              },
              onCancel: () => typoEvents.update((s) => `${s}X`),
              onEnd: () => typoEvents.update((s) => `${s}E`),
            }}
          >
            {typoText()}
          </Typography.Text>
        </View>
        <Text>{`typo:${typoText()}|${typoEvents()}`}</Text>

        {/* 3. Pagination simple (total > 50) omits SizeChanger by default */}
        <View testID="r3-pg-simple">
          <Pagination simple total={100} current={pgPage()} onChange={(p) => pgPage.set(p)} />
        </View>

        {/* 4. InputNumber precision rounds on Enter */}
        <View testID="r3-num-prec">
          <InputNumber precision={2} value={precVal()} onChange={(v) => precVal.set(v)} />
        </View>
        <Text>{`prec:${String(precVal() ?? "")}`}</Text>

        {/* 5. Radio.Group with JSX Radio.Button */}
        <View testID="r3-radio">
          <Radio.Group value={radioVal()} onChange={(v) => radioVal.set(String(v))}>
            <Radio.Button value="ra">OptRA</Radio.Button>
            <Radio.Button value="rb">OptRB</Radio.Button>
            <Radio.Button value="rc">OptRC</Radio.Button>
          </Radio.Group>
        </View>
        <Text>{`rad:${radioVal()}`}</Text>

        {/* 6. Checkbox.Group disabled with disabled={false} child */}
        <Checkbox.Group disabled value={cbVals()} onChange={(v) => cbVals.set(v)}>
          <Checkbox value="c1" disabled={false}>
            EnabledChild
          </Checkbox>
          <Checkbox value="c2">DisabledChild</Checkbox>
        </Checkbox.Group>
        <Text>{`cb:${cbVals().join(",")}`}</Text>

        {/* 7. Cascader multiple search checkbox */}
        <View testID="r3-cas">
          <Cascader
            multiple
            showSearch
            value={casVal()}
            onChange={(v) => casVal.set(v as (string | number)[][])}
            options={[
              {
                value: "zhejiang",
                label: "Zhejiang",
                children: [{ value: "hangzhou", label: "Hangzhou" }],
              },
            ]}
          />
        </View>
        <Text>{`cas:${casVal().map((p) => p.join("/")).join("|")}`}</Text>

        {/* 8. TreeSelect multiple + labelInValue tag removal */}
        <View testID="r3-ts">
          <TreeSelect
            multiple
            labelInValue
            value={tsVal() as never}
            onChange={(v) => {
              tsVal.set(v);
              const arr = Array.isArray(v) ? v : [];
              tsOut.set(
                arr
                  .map((it) =>
                    typeof it === "object" && it !== null && "value" in it
                      ? `obj:${(it as { value: string }).value}`
                      : `raw:${String(it)}`,
                  )
                  .join(","),
              );
            }}
            treeData={[
              { value: "k1", title: "NodeOne" },
              { value: "k2", title: "NodeTwo" },
            ]}
          />
        </View>
        <Text>{`ts:${tsOut()}`}</Text>

        {/* 9. Select showSearch Enter */}
        <View testID="r3-sel">
          <Select
            showSearch
            placeholder="PickSel"
            value={selVal()}
            onChange={(v) => selVal.set(String(v))}
            options={[
              { value: "apple", label: "AppleOpt" },
              { value: "banana", label: "BananaOpt" },
            ]}
          />
        </View>
        <Text>{`sel:${selVal() ?? ""}`}</Text>

        {/* 10. Form.List onValuesChange + hasFeedback success */}
        <Form
          form={form}
          initialValues={{ email: "ok@test.com", items: ["one"] }}
          onValuesChange={() => formListVC.update((n) => n + 1)}
        >
          <Form.Item name="email" hasFeedback rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.List name="items">
            {(fields, { add }) => (
              <View>
                <Button testID="r3-list-add" onPress={() => add("two")}>
                  AddRow
                </Button>
                <Text>{`listLen:${fields.length}`}</Text>
              </View>
            )}
          </Form.List>
        </Form>
        <Text>{`flvc:${formListVC()}`}</Text>

        {/* 11. Modal keepAlive by default */}
        <Button testID="r3-modal-open" onPress={() => modalOpen.set(true)}>
          OpenKeepModal
        </Button>
        <Modal
          open={modalOpen()}
          title="KeepModal"
          onOk={() => modalOpen.set(false)}
          onCancel={() => modalOpen.set(false)}
        >
          <ModalCounterBody />
        </Modal>

        {/* 12. CheckableTagGroup primitive options */}
        <View testID="r3-tags">
          <Tag.CheckableTagGroup
            options={["Alpha", "Beta"]}
            value={tagVal()}
            onChange={(v) => tagVal.set(Array.isArray(v) ? (v[0] ?? null) : v)}
          />
        </View>
        <Text>{`tag:${tagVal() ?? ""}`}</Text>

        {/* 13. Table custom filterDropdown */}
        <Table
          pagination={false}
          dataSource={[
            { key: "1", name: "Alice" },
            { key: "2", name: "Bob" },
          ]}
          columns={[
            {
              title: "User",
              dataIndex: "name",
              key: "name",
              filterDropdown: ({ selectedKeys, setSelectedKeys, confirm }) => (
                <View style={{ padding: 8, gap: 6 }}>
                  <View testID="r3-tbl-finput">
                    <Input
                      value={String(selectedKeys[0] ?? "")}
                      onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
                    />
                  </View>
                  <Button
                    testID="r3-tbl-fok"
                    onPress={() => {
                      tblFilterOut.set(String(selectedKeys[0] ?? ""));
                      confirm();
                    }}
                  >
                    ApplyF
                  </Button>
                </View>
              ),
              onFilter: (v, rec) => rec.name.toLowerCase().includes(String(v).toLowerCase()),
            },
          ]}
        />
        <Text>{`tf:${tblFilterOut()}`}</Text>

        {/* 14. Tabs uncontrolled active deletion fallback */}
        <Button
          testID="r3-del-tab2"
          onPress={() => tabItems.set([{ key: "t1", label: "TabOne", content: <Text>PanelOne</Text> }])}
        >
          RemoveTabTwo
        </Button>
        <Tabs defaultActiveKey="t2" items={tabItems()} />

        {/* 15. Listy non-virtualized height */}
        <Listy
          height={80}
          virtual={false}
          dataSource={listyRows}
          renderItem={(it) => <Text>{it.title}</Text>}
        />
      </View>
    </Scroll>
  );
}

function Round3Fixture() {
  return (
    <ConfigProvider locale={enUS}>
      <App>
        <Round3Inner />
      </App>
    </ConfigProvider>
  );
}

mount(Round3Fixture);
