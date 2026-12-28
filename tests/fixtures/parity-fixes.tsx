import { mount, Scroll, signal, Text, View } from "nsh";
import {
  App,
  Button,
  ConfigProvider,
  Dropdown,
  enUS,
  Form,
  Input,
  Menu,
  Select,
  Splitter,
  useForm,
} from "nui";

function ParityFixesFixture() {
  const [form] = useForm<{ pwd: string; confirm: string; email: string }>();
  const validateOnlyState = signal("idle");
  const collapsed = signal(false);
  const dropdownPicked = signal("none");
  const dropdownFooterClicks = signal(0);
  const splitterCollapsed = signal("none");
  const selSingle = signal<string | undefined>("apple");
  const selMax = signal<string[]>(["a"]);
  const selTags = signal<string[]>([]);

  return (
    <ConfigProvider locale={enUS}>
      <App>
        <Scroll style={{ flex: 1, backgroundColor: "#ffffff" }}>
          <View style={{ padding: 20, gap: 24 }}>
            {/* 1. Form: validateMessages, dependencies, validateOnly, inline hasFeedback, optional mark */}
            <View testID="pf-form-wrap" style={{ maxWidth: 420, gap: 8 }}>
              <Form form={form} layout="horizontal" requiredMark="optional">
                <Form.Item name="email" label="Email" hasFeedback rules={[{ required: true }, { type: "email" }]}>
                  <View testID="pf-email">
                    <Input placeholder="email" />
                  </View>
                </Form.Item>
                <Form.Item name="nickname" label="Nickname">
                  <View testID="pf-nickname">
                    <Input placeholder="nickname" />
                  </View>
                </Form.Item>
                <Form.Item name="pwd" label="Password" hasFeedback rules={[{ required: true }, { min: 4 }]}>
                  <View testID="pf-pwd">
                    <Input placeholder="pwd" />
                  </View>
                </Form.Item>
                <Form.Item
                  name="confirm"
                  label="Confirm"
                  layout="vertical"
                  dependencies={["pwd"]}
                  hasFeedback
                  rules={[
                    { required: true },
                    (inst) => ({
                      validator: (_r, val) =>
                        !val || inst.getFieldValue("pwd") === val
                          ? Promise.resolve()
                          : Promise.reject(new Error("Password mismatch")),
                    }),
                  ]}
                >
                  <View testID="pf-confirm">
                    <Input placeholder="confirm" />
                  </View>
                </Form.Item>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <Button
                    testID="pf-validate-only"
                    onClick={() => {
                      form
                        .validateFields(undefined, { validateOnly: true })
                        .then(() => validateOnlyState.set("valid"))
                        .catch(() => validateOnlyState.set("invalid"));
                    }}
                  >
                    ValidateOnly
                  </Button>
                  <Button testID="pf-form-submit" type="primary" htmlType="submit">
                    SubmitParity
                  </Button>
                </View>
              </Form>
              <Text>{`pf-vo:${validateOnlyState()}`}</Text>
            </View>

            {/* 2. Menu: inlineCollapsed -> 80px */}
            <View style={{ gap: 8, alignItems: "flex-start" }}>
              <Button testID="pf-menu-toggle" onClick={() => collapsed.update((v) => !v)}>
                ToggleMenu
              </Button>
              <View testID="pf-menu-wrap">
                <Menu
                  mode="inline"
                  inlineCollapsed={collapsed()}
                  items={[
                    { key: "k1", label: "MenuHome" },
                    { key: "k2", label: "MenuDocs" },
                  ]}
                />
              </View>
            </View>

            {/* 3. Dropdown: arrow + popupRender + Dropdown.Button */}
            <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
              <Dropdown
                trigger={["click"]}
                arrow
                onMenuClick={(info) => dropdownPicked.set(info.key)}
                menu={{
                  selectable: true,
                  items: [
                    { key: "opt1", label: "DropOptOne" },
                    { key: "opt2", label: "DropOptTwo", danger: true },
                  ],
                }}
                popupRender={(node) => (
                  <View>
                    {node}
                    <Button testID="pf-drop-footer" size="small" onClick={() => dropdownFooterClicks.update((n) => n + 1)}>
                      DropFooterBtn
                    </Button>
                  </View>
                )}
              >
                <Button testID="pf-drop-trigger">OpenDropParity</Button>
              </Dropdown>
              <Text>{`pf-drop:${dropdownPicked()}:${dropdownFooterClicks()}`}</Text>
            </View>

            {/* 4. Splitter: orientation precedence + collapsible always-visible */}
            <View testID="pf-splitter-wrap" style={{ width: 400, height: 120 }}>
              <Splitter
                orientation="horizontal"
                vertical
                collapsible={{ motion: false }}
                onCollapse={(flags) => splitterCollapsed.set(flags.join(","))}
              >
                <Splitter.Panel testID="pf-sp-left" defaultSize="50%" collapsible={{ start: true, end: true, showCollapsibleIcon: true }}>
                  <View style={{ flex: 1 }}>
                    <Text>SplitLeft</Text>
                  </View>
                </Splitter.Panel>
                <Splitter.Panel testID="pf-sp-right" collapsible={{ start: true, end: true, showCollapsibleIcon: true }}>
                  <View style={{ flex: 1 }}>
                    <Text>SplitRight</Text>
                  </View>
                </Splitter.Panel>
              </Splitter>
            </View>
            <Text>{`pf-split:${splitterCollapsed()}`}</Text>

            {/* 5. Select: sizes, allowClear without opening, maxCount, tokenSeparators, empty state */}
            <View style={{ gap: 10, width: 260 }}>
              <View testID="pf-sel-sm">
                <Select size="small" value="a" options={[{ value: "a", label: "SM" }]} />
              </View>
              <View testID="pf-sel-mid">
                <Select size="middle" value="a" options={[{ value: "a", label: "MD" }]} />
              </View>
              <View testID="pf-sel-lg">
                <Select size="large" value="a" options={[{ value: "a", label: "LG" }]} />
              </View>
              <View testID="pf-sel-clear">
                <Select
                  allowClear
                  value={selSingle()}
                  placeholder="ClearedSelect"
                  options={[
                    { value: "apple", label: "AppleItem" },
                    { value: "orange", label: "OrangeItem" },
                  ]}
                  onChange={(v) => selSingle.set(typeof v === "string" ? v : undefined)}
                />
              </View>
              <View testID="pf-sel-max">
                <Select
                  mode="multiple"
                  maxCount={2}
                  value={selMax()}
                  options={[
                    { value: "a", label: "MaxOptA" },
                    { value: "b", label: "MaxOptB" },
                    { value: "c", label: "MaxOptC" },
                  ]}
                  onChange={(v) => selMax.set(Array.isArray(v) ? v.map(String) : [])}
                />
              </View>
              <View testID="pf-sel-tags">
                <Select
                  mode="tags"
                  tokenSeparators={[","]}
                  placeholder="TagInput"
                  value={selTags()}
                  options={[{ value: "preset", label: "PresetTag" }]}
                  onChange={(v) => selTags.set(Array.isArray(v) ? v.map(String) : [])}
                />
              </View>
              <View testID="pf-sel-empty">
                <Select
                  showSearch
                  placeholder="EmptySearchSel"
                  options={[{ value: "only", label: "OnlyMatch" }]}
                />
              </View>
              <Text>{`pf-sel:${selSingle() ?? "none"}|${selMax().join(",")}|${selTags().join(",")}`}</Text>
            </View>
          </View>
        </Scroll>
      </App>
    </ConfigProvider>
  );
}

mount(ParityFixesFixture);
