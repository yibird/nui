import { mount, signal, Text, View } from "nsh";
import {
  App,
  Button,
  ConfigProvider,
  Dropdown,
  enUS,
  Form,
  FormItem,
  Image,
  Input,
  Popconfirm,
  Popover,
  Rate,
  Tooltip,
  Tree,
  TypographyText,
  Upload,
  useForm,
} from "nui";

function RegressionsFixture() {
  const popconfirmState = signal("idle");
  const dropdownPicked = signal("none");
  const uploaded = signal<string[]>([]);
  const rateVal = signal(2);
  const formStatus = signal("idle");
  const editVal = signal("Editable Hello");
  const imgBroken = signal(false);
  const [form] = useForm<{ directName: string }>();

  const validImg = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 40"><rect width="80" height="40" fill="#1677ff"/></svg>`)}`;
  const fallbackImg = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 40"><rect width="80" height="40" fill="#ff4d4f"/></svg>`)}`;

  return (
    <ConfigProvider locale={enUS}>
      <App>
        <View style={{ padding: 20, gap: 16 }}>
          {/* 1-5: nui <Button> nested inside all 5 trigger components */}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            <Popconfirm
              title="Confirm nested delete?"
              okText="Yes Delete"
              cancelText="No Keep"
              onConfirm={() => popconfirmState.set("confirmed")}
              onCancel={() => popconfirmState.set("cancelled")}
            >
              <Button testID="nested-popconfirm-btn" danger>
                Nested Popconfirm
              </Button>
            </Popconfirm>

            <Popover trigger="click" title="Nested Popover Title" content="Nested Popover Content">
              <Button testID="nested-popover-btn">Nested Popover</Button>
            </Popover>

            <Tooltip trigger="click" title="Nested Tooltip Title">
              <Button testID="nested-tooltip-btn">Nested Tooltip</Button>
            </Tooltip>

            <Dropdown
              trigger={["click"]}
              onMenuClick={(info) => dropdownPicked.set(info.key)}
              menu={{
                items: [
                  { key: "copy", label: "Copy Item" },
                  { key: "share", label: "Share Item" },
                ],
              }}
            >
              <Button testID="nested-dropdown-btn">Nested Dropdown</Button>
            </Dropdown>

            <Upload
              accept=".txt"
              onChange={(info) => uploaded.set(info.fileList.map((f) => f.name))}
            >
              <Button testID="nested-upload-btn" type="primary">
                Nested Upload
              </Button>
            </Upload>
          </View>

          <Text testID="reg-popconfirm">{`popconfirm:${popconfirmState()}`}</Text>
          <Text testID="reg-dropdown">{`dropdown:${dropdownPicked()}`}</Text>
          <Text testID="reg-upload">{`upload:${uploaded().join(",")}`}</Text>

          {/* 6: Direct JSX <FormItem name="..."><Input /></FormItem> binding */}
          <View style={{ maxWidth: 360, gap: 8 }}>
            <Form
              form={form}
              layout="vertical"
              onFinish={(vals) => formStatus.set(`submitted:${vals.directName}`)}
              onFinishFailed={(err) =>
                formStatus.set(`failed:${err.errorFields.flatMap((f) => f.errors).join(";")}`)
              }
            >
              <FormItem
                name="directName"
                label="Direct Name"
                rules={[{ required: true, message: "Direct name required" }]}
              >
                <View testID="direct-name-input">
                  <Input placeholder="Direct name" />
                </View>
              </FormItem>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Button testID="direct-form-submit" type="primary" htmlType="submit">
                  Submit Direct Form
                </Button>
                <Button
                  testID="direct-form-reset"
                  htmlType="reset"
                  onClick={() => formStatus.set("reset")}
                >
                  Reset Direct Form
                </Button>
              </View>
            </Form>
            <Text testID="reg-form">{`form:${formStatus()}`}</Text>
          </View>

          {/* 7: Rate accessibility labels */}
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <Rate testID="reg-rate" value={rateVal()} onChange={(v) => rateVal.set(v)} />
            <Text testID="reg-rate-val">{`rate:${rateVal()}`}</Text>
          </View>

          {/* 8: Typography editable preserves testID */}
          <TypographyText
            testID="typo-direct-edit"
            editable={{
              tooltip: "Edit inline",
              onChange: (next) => editVal.set(next),
            }}
          >
            {editVal()}
          </TypographyText>

          {/* 9: 3-level Tree root half-checked state */}
          <View testID="reg-tree">
            <Tree
              checkable
              defaultExpandAll
              defaultCheckedKeys={["leaf-1"]}
              treeData={[
                {
                  key: "root",
                  title: "RootGroup",
                  children: [
                    {
                      key: "sub",
                      title: "SubGroup",
                      children: [
                        { key: "leaf-1", title: "Leaf1" },
                        { key: "leaf-2", title: "Leaf2" },
                      ],
                    },
                  ],
                },
              ]}
            />
          </View>

          {/* 10: Image recovers from broken src back to valid src */}
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <View testID="reg-image-wrap">
              <Image
                width={80}
                height={40}
                preview={false}
                src={imgBroken() ? "data:image/png;base64,invalid" : validImg}
                fallback={fallbackImg}
                onError={() => {}}
              />
            </View>
            <Button testID="reg-img-break" onClick={() => imgBroken.set(true)}>
              BreakImg
            </Button>
            <Button testID="reg-img-restore" onClick={() => imgBroken.set(false)}>
              RestoreImg
            </Button>
          </View>
        </View>
      </App>
    </ConfigProvider>
  );
}

mount(RegressionsFixture);
