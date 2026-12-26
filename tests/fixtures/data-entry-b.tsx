import { mount, Scroll, signal, Text, View } from "nsh";
import {
  App,
  Button,
  Cascader,
  CascaderPanel,
  ColorPicker,
  ConfigProvider,
  DatePicker,
  DateRangePicker,
  enUS,
  Flex,
  Form,
  FormItem,
  Input,
  Mentions,
  TimePicker,
  Transfer,
  TreeSelect,
  Upload,
  useForm,
} from "nui";
import type { CascaderOption, CascaderValue, TransferKey, TreeSelectDataNode, UploadFile } from "nui";

const CASCADER_OPTS: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [{ value: "west-lake", label: "West Lake" }],
      },
    ],
  },
  {
    value: "jiangsu",
    label: "Jiangsu",
    children: [
      {
        value: "nanjing",
        label: "Nanjing",
        children: [{ value: "zhonghua", label: "Zhonghua" }],
      },
    ],
  },
];

const PANEL_OPTS: CascaderOption[] = [
  {
    value: "fruit",
    label: "PanelFruit",
    children: [
      { value: "citrus", label: "PanelCitrus" },
      { value: "berry", label: "PanelBerry" },
    ],
  },
];

const TREE_DATA: TreeSelectDataNode[] = [
  {
    value: "eng",
    title: "EngineeringRoot",
    children: [
      { value: "fe", title: "FrontendNode" },
      { value: "be", title: "BackendNode" },
    ],
  },
];

function DataEntryBFixture() {
  const cascaderVal = signal<CascaderValue>([]);
  const panelVal = signal<CascaderValue>([]);
  const treeVal = signal<TreeSelectDataNode["value"][]>([]);

  const dateStr = signal("2026-05-15");
  const rangeStr = signal("2026-05-01~2026-05-05");
  const timeStr = signal("09:30");

  const colorHex = signal("#1677FF");
  const colorFormat = signal("hex");

  const mentionsVal = signal("");
  const targetKeys = signal<TransferKey[]>([]);
  const uploadedNames = signal<string[]>([]);

  const [form] = useForm<{ username: string; email: string }>();
  const formState = signal("idle");

  return (
    <ConfigProvider locale={enUS}>
      <App>
        <Scroll testID="deb-scroll" style={{ flex: 1, backgroundColor: "#ffffff" }}>
          <View style={{ padding: 16, gap: 18, paddingBottom: 140 }}>
            {/* 1. Cascader & CascaderPanel */}
            <View testID="section-cascader" style={{ gap: 8 }}>
              <Text style={{ fontWeight: 600 }}>Cascader Section</Text>
              <View testID="cascader-wrap" style={{ width: 280 }}>
                <Cascader
                  placeholder="Pick region"
                  options={CASCADER_OPTS}
                  value={cascaderVal()}
                  onChange={(v) => cascaderVal.set(v)}
                />
              </View>
              <View testID="cascader-panel-wrap">
                <CascaderPanel
                  options={PANEL_OPTS}
                  value={panelVal()}
                  onChange={(v) => panelVal.set(v)}
                />
              </View>
              <Text testID="cascader-readout">
                {`cascader:${(cascaderVal() as string[]).join("/")}|panel:${(panelVal() as string[]).join("/")}`}
              </Text>
            </View>

            {/* 2. TreeSelect (checkable) */}
            <View testID="section-treeselect" style={{ gap: 6, width: 300 }}>
              <Text style={{ fontWeight: 600 }}>TreeSelect Section</Text>
              <View testID="treeselect-wrap">
                <TreeSelect
                  treeData={TREE_DATA}
                  treeCheckable
                  treeDefaultExpandAll
                  placeholder="Select teams"
                  value={treeVal() as string[]}
                  onChange={(v) => treeVal.set(Array.isArray(v) ? (v as string[]) : [])}
                />
              </View>
              <Text testID="treeselect-readout">{`tree:${treeVal().join(",")}`}</Text>
            </View>

            {/* 3. DatePicker / DateRangePicker */}
            <View testID="section-datepicker" style={{ gap: 8 }}>
              <Text style={{ fontWeight: 600 }}>DatePicker Section</Text>
              <Flex gap={12} align="center" wrap>
                <View testID="datepicker-wrap" style={{ width: 220 }}>
                  <DatePicker
                    defaultValue={new Date(2026, 4, 15)}
                    onChange={(_d, s) => dateStr.set(s)}
                  />
                </View>
                <View testID="daterange-wrap" style={{ width: 280 }}>
                  <DateRangePicker
                    defaultValue={[new Date(2026, 4, 1), new Date(2026, 4, 5)]}
                    presets={[
                      {
                        label: "Preset May Span",
                        value: [new Date(2026, 4, 10), new Date(2026, 4, 20)],
                      },
                    ]}
                    onChange={(_d, strs) => rangeStr.set(`${strs[0]}~${strs[1]}`)}
                  />
                </View>
              </Flex>
              <Text testID="date-readout">{`date:${dateStr()}|range:${rangeStr()}`}</Text>
            </View>

            {/* 4. TimePicker */}
            <View testID="section-timepicker" style={{ gap: 6, width: 200 }}>
              <Text style={{ fontWeight: 600 }}>TimePicker Section</Text>
              <View testID="timepicker-wrap">
                <TimePicker
                  format="HH:mm"
                  minuteStep={15}
                  defaultValue={new Date(2026, 4, 15, 9, 30, 0)}
                  onChange={(_d, s) => timeStr.set(s)}
                />
              </View>
              <Text testID="time-readout">{`time:${timeStr()}`}</Text>
            </View>

            {/* 5. ColorPicker */}
            <View testID="section-colorpicker" style={{ gap: 6 }}>
              <Text style={{ fontWeight: 600 }}>ColorPicker Section</Text>
              <Flex gap={12} align="center">
                <View testID="colorpicker-wrap">
                  <ColorPicker
                    showText
                    defaultValue="#1677ff"
                    onFormatChange={(f) => colorFormat.set(f)}
                    onChange={(c) => colorHex.set(c.toHexString().toUpperCase())}
                    presets={[
                      {
                        label: "Brand Swatches",
                        colors: ["#52c41a", "#fa541c"],
                      },
                    ]}
                  />
                </View>
                <Text testID="color-readout">{`color:${colorHex()}:${colorFormat()}`}</Text>
              </Flex>
            </View>

            {/* 6. Mentions */}
            <View testID="section-mentions" style={{ gap: 6, width: 320 }}>
              <Text style={{ fontWeight: 600 }}>Mentions Section</Text>
              <View testID="mentions-wrap">
                <Mentions
                  placeholder="Mention someone with @"
                  value={mentionsVal()}
                  onChange={(v) => mentionsVal.set(v)}
                  options={[
                    { value: "alice", label: "AliceDev" },
                    { value: "bob", label: "BobPM" },
                  ]}
                />
              </View>
              <Text testID="mentions-readout">{`mentions:${mentionsVal()}`}</Text>
            </View>

            {/* 7. Transfer */}
            <View testID="section-transfer" style={{ gap: 6 }}>
              <Text style={{ fontWeight: 600 }}>Transfer Section</Text>
              <View testID="transfer-wrap">
                <Transfer
                  dataSource={[
                    { key: "k1", title: "MoveAlpha" },
                    { key: "k2", title: "MoveBeta" },
                    { key: "k3", title: "MoveGamma" },
                  ]}
                  targetKeys={targetKeys()}
                  operations={["MoveRight", "MoveLeft"]}
                  onChange={(nextKeys) => targetKeys.set(nextKeys)}
                />
              </View>
              <Text testID="transfer-readout">{`transfer:${targetKeys().join(",")}`}</Text>
            </View>

            {/* 8. Upload */}
            <View testID="section-upload" style={{ gap: 6 }}>
              <Text style={{ fontWeight: 600 }}>Upload Section</Text>
              <View testID="upload-wrap">
                <Upload
                  accept=".txt,.md"
                  onChange={(info) => {
                    uploadedNames.set(info.fileList.map((f: UploadFile) => f.name));
                  }}
                >
                  <View
                    testID="upload-trigger"
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 6,
                      borderWidth: 1,
                      borderColor: "#d9d9d9",
                      borderRadius: 6,
                      backgroundColor: "#ffffff",
                    }}
                  >
                    <Text>Upload Doc</Text>
                  </View>
                </Upload>
              </View>
              <Text testID="upload-readout">{`upload:${uploadedNames().join(",")}`}</Text>
            </View>

            {/* 9. Form */}
            <View testID="section-form" style={{ gap: 6, maxWidth: 420 }}>
              <Text style={{ fontWeight: 600 }}>Form Section</Text>
              <Form
                form={form}
                layout="vertical"
                onFinish={(vals) => formState.set(`submitted:${vals.username}:${vals.email}`)}
                onFinishFailed={(err) => {
                  const msgs = err.errorFields.flatMap((f) => f.errors).join(";");
                  formState.set(`failed:${err.errorFields.length}:${msgs}`);
                }}
              >
                <FormItem
                  name="username"
                  label="Username"
                  rules={[
                    { required: true, message: "Username is required" },
                    { min: 3, message: "Username min 3 chars" },
                  ]}
                >
                  {(ctx) => (
                    <View testID="form-username">
                      <Input
                        placeholder="Enter username"
                        value={typeof ctx.value === "string" ? ctx.value : ""}
                        status={ctx.status === "error" || ctx.status === "warning" ? ctx.status : ""}
                        onChange={(e) => ctx.onChange(e.value)}
                        onBlur={ctx.onBlur}
                      />
                    </View>
                  )}
                </FormItem>
                <FormItem
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: "Email is required" },
                    { type: "email", message: "Invalid email format" },
                  ]}
                >
                  {(ctx) => (
                    <View testID="form-email">
                      <Input
                        placeholder="Enter email"
                        value={typeof ctx.value === "string" ? ctx.value : ""}
                        status={ctx.status === "error" || ctx.status === "warning" ? ctx.status : ""}
                        onChange={(e) => ctx.onChange(e.value)}
                        onBlur={ctx.onBlur}
                      />
                    </View>
                  )}
                </FormItem>
                <Button testID="form-submit" type="primary" onClick={() => form.submit()}>
                  Submit Form
                </Button>
              </Form>
              <Text testID="form-readout">{`form:${formState()}`}</Text>
            </View>
          </View>
        </Scroll>
      </App>
    </ConfigProvider>
  );
}

mount(DataEntryBFixture);
