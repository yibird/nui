import { mount, Scroll, signal, Text, View } from "nsh";
import {
  Alert,
  Badge,
  Button,
  Calendar,
  Col,
  ConfigProvider,
  Descriptions,
  Divider,
  enUS,
  Form,
  Input,
  Modal,
  Pagination,
  Popconfirm,
  Result,
  Row,
  Switch,
  Tabs,
  Tree,
  type DataNode,
} from "nui";

const TREE_DATA: DataNode[] = [
  {
    key: "p1",
    title: "Parent1",
    icon: <Text>HIDDEN_NODE_ICON</Text>,
    children: [
      { key: "c1", title: "Child1" },
      { key: "c2", title: "Child2" },
    ],
  },
];

const DIR_TREE_DATA: DataNode[] = [
  {
    key: "folder1",
    title: "FolderOne",
    children: [{ key: "file1", title: "FileOne", isLeaf: true }],
  },
];

function ParityRound4Fixture() {
  // 1. RTL Switch
  const rtlSwChecked = signal(false);
  const rtlSwClicks = signal(0);

  // 2. Tree checkStrictly halfChecked preservation
  const strictChecked = signal<{ checked: (string | number)[]; halfChecked: (string | number)[] }>({
    checked: ["c1"],
    halfChecked: ["p1"],
  });
  const strictLog = signal("init");

  // 3. DirectoryTree doubleClick keeps selection
  const dirSel = signal<string[]>([]);

  // 4. Form validated reset + Form.List initialValue seeding
  const [form] = Form.useForm<{ username?: string; items?: string[] }>();
  const formLog = signal("init");

  // 5. Input.Password under componentDisabled
  const pwVisibleChanges = signal(0);

  // 6. Modal closeIcon={null}
  const modalOpen = signal(false);

  return (
    <ConfigProvider locale={enUS} theme={{ token: { motion: false } }}>
      <Scroll style={{ flex: 1, padding: 16 }}>
        <View style={{ gap: 12 }}>
          {/* 1. Grid.Col numeric string flex */}
          <Row testID="r4-row" style={{ width: 300 }}>
            <Col flex="2" testID="r4-col2"><Text>ColFlex2</Text></Col>
            <Col flex="1" testID="r4-col1"><Text>ColFlex1</Text></Col>
          </Row>

          {/* 2. Divider legacy orientation */}
          <Divider orientation="left">LegacyLeftTitle</Divider>

          {/* 3. Badge dot count={0} vs showZero */}
          <View style={{ flexDirection: "row", gap: 16 }}>
            <View testID="r4-badge-zero-hide">
              <Badge dot count={0}><Text>ZeroHide</Text></Badge>
            </View>
            <View testID="r4-badge-zero-show">
              <Badge dot count={0} showZero><Text>ZeroShow</Text></Badge>
            </View>
          </View>

          {/* 4. Tabs skipping disabled first tab */}
          <View testID="r4-tabs">
            <Tabs
              items={[
                { key: "t1", label: "DisabledTab", disabled: true, children: <Text>DisabledTabBody</Text> },
                { key: "t2", label: "EnabledTab", children: <Text>EnabledTabBody</Text> },
              ]}
            />
          </View>

          {/* 5. Descriptions bordered horizontal without label */}
          <Descriptions
            bordered
            items={[
              { key: "1", children: "NoLabelContentOnly" },
              { key: "2", label: "WithLabel", children: "WithLabelContent" },
            ]}
          />

          {/* 6. Switch in RTL: autoFocus + ArrowLeft turns ON, ArrowRight turns OFF without firing onClick */}
          <ConfigProvider direction="rtl">
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Switch
                testID="r4-rtl-switch"
                autoFocus
                checked={rtlSwChecked()}
                onChange={(v) => rtlSwChecked.set(Boolean(v))}
                onClick={() => rtlSwClicks.update((n) => n + 1)}
              />
              <Text>{`rtlSw:${String(rtlSwChecked())}|clicks:${rtlSwClicks()}`}</Text>
            </View>
          </ConfigProvider>

          {/* 7. Tree defaultCheckedKeys parent promotion & showIcon={false} hiding data.icon */}
          <View testID="r4-tree-cascade">
            <Tree
              checkable
              defaultExpandAll
              defaultCheckedKeys={["c1", "c2"]}
              treeData={TREE_DATA}
            />
          </View>

          {/* 8. Tree checkStrictly preserving halfChecked */}
          <View testID="r4-tree-strict">
            <Tree
              checkable
              checkStrictly
              defaultExpandAll
              checkedKeys={strictChecked()}
              onCheck={(val) => {
                if (!Array.isArray(val)) {
                  strictChecked.set(val);
                  strictLog.set(`chk:${val.checked.join(",")}|half:${val.halfChecked.join(",")}`);
                }
              }}
              treeData={TREE_DATA}
            />
            <Text>{strictLog()}</Text>
          </View>

          {/* 9. DirectoryTree doubleClick keeps selection */}
          <View testID="r4-dir-tree">
            <Tree.DirectoryTree
              expandAction="doubleClick"
              treeData={DIR_TREE_DATA}
              onSelect={(keys) => dirSel.set(keys.map(String))}
            />
            <Text>{`dirSel:${dirSel().join(",")}`}</Text>
          </View>

          {/* 10. Form validated cleared on setFieldValue + Form.List initialValue seeded */}
          <Form form={form}>
            <Form.Item name="username" label="User" hasFeedback rules={[{ required: true }]}>
              <Input placeholder="r4-form-user" />
            </Form.Item>
            <Form.List name="items" initialValue={["alpha", "beta"]}>
              {(fields) => <Text>{`flInit:${fields.length}`}</Text>}
            </Form.List>
          </Form>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button
              testID="r4-form-check"
              onPress={async () => {
                const listVal = form.getFieldValue("items");
                const seededLen = Array.isArray(listVal) ? listVal.length : -1;
                form.setFieldValue("username", "ok");
                await form.validateFields(["username"]);
                const before = form.__isFieldValidated?.("username") ?? false;
                form.setFieldValue("username", "");
                const after = form.__isFieldValidated?.("username") ?? false;
                formLog.set(`seed:${seededLen}|val:${before}->${after}`);
              }}
            >
              CheckForm
            </Button>
            <Text>{formLog()}</Text>
          </View>

          {/* 11. Input.Password disabled via ConfigProvider componentDisabled */}
          <ConfigProvider componentDisabled>
            <View testID="r4-pw-disabled">
              <Input.Password
                defaultValue="secret"
                visibilityToggle={{ onVisibleChange: () => pwVisibleChanges.update((n) => n + 1) }}
              />
              <Text>{`pwToggle:${pwVisibleChanges()}`}</Text>
            </View>
          </ConfigProvider>

          {/* 12. Pagination custom pageSize in SizeChanger */}
          <View testID="r4-pg-custom">
            <Pagination total={100} pageSize={15} showSizeChanger />
          </View>

          {/* 13. Alert closable={{ closeIcon: null }}, Popconfirm icon={false}, Result icon={false}, Modal closeIcon={null} */}
          <View testID="r4-alert-noclose">
            <Alert title="AlertNoClose" closable={{ closeIcon: null }} />
          </View>
          <Popconfirm title="ConfirmNoIcon" icon={false} open={false}>
            <Button>PopBtn</Button>
          </Popconfirm>
          <View testID="r4-result-noicon">
            <Result status="info" title="ResultNoIcon" icon={false} />
          </View>
          <Button testID="r4-modal-open" onPress={() => modalOpen.set(true)}>
            OpenNoCloseModal
          </Button>
          <Modal
            open={modalOpen()}
            title="NoCloseModalTitle"
            closeIcon={null}
            okType="danger"
            onOk={() => modalOpen.set(false)}
            onCancel={() => modalOpen.set(false)}
          >
            <Text>ModalBodyR4</Text>
          </Modal>

          {/* 14. Calendar fullscreen cellRender preserves date numbers */}
          <View testID="r4-cal">
            <Calendar
              defaultValue={new Date(2026, 0, 15)}
              cellRender={(d, info) =>
                info.type === "date" && d.getDate() === 15 ? <Text>EventOn15</Text> : info.originNode
              }
            />
          </View>
        </View>
      </Scroll>
    </ConfigProvider>
  );
}

mount(() => <ParityRound4Fixture />);
