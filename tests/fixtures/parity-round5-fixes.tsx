import { mount, Scroll, signal, Text, View } from "nsh";
import {
  Breadcrumb,
  Button,
  Carousel,
  Cascader,
  Checkbox,
  ConfigProvider,
  enUS,
  Form,
  formatTimeStr,
  Input,
  Menu,
  Modal,
  Progress,
  Radio,
  Select,
  Skeleton,
  Table,
  Timeline,
  Upload,
} from "nui";

function ParityRound5Fixture() {
  // 1. Breadcrumb params + declarative
  const bcClicked = signal("");

  // 2. Menu reactive items
  const menuVersion = signal(1);

  // 3. Checkbox Space single-toggle + Radio.Group optionType="button" with <Radio> children
  const cbChecked = signal(false);
  const radioVal = signal("a");
  const showRadio = signal(false);

  // 4. Input.OTP formatter call count
  const otpFormatterCalls = signal(0);
  const otpVal = signal("");

  // 5. Select static maxTagPlaceholder + disabled pre-selected tag
  const selVal = signal<string[]>(["fixed", "removable"]);

  // 6. Cascader multiple with disabled sibling
  const cascVal = signal<Array<Array<string | number>>>([]);

  // 7. Form useWatch([]) + validateFirst
  const [form] = Form.useForm();
  const watchedAll = Form.useWatch([], form);
  const formErrors = signal("");

  // 8. Carousel infinite autoplay progression
  const carouselOn = signal(false);
  const carouselSlide = signal(0);

  // 9. Table summary pagedRows + Select All uncheck infoType
  const tableSelectInfo = signal("");

  // 10. Modal.useModal thenable
  const [modal, contextHolder] = Modal.useModal();
  const modalResult = signal("pending");

  return (
    <ConfigProvider locale={enUS} theme={{ token: { motion: false } }}>
      <Scroll style={{ flex: 1 }}>
        <View style={{ padding: 12, gap: 10 }}>
          {contextHolder()}

        {/* 1. Breadcrumb */}
        <View testID="r5-bc-params">
          <Breadcrumb
            params={{ org: "nui", id: "42" }}
            onClickItem={(item) => bcClicked.set(`${item.path}|${String(item.title)}`)}
            items={[
              { path: "/:org", title: "Org :org" },
              { path: "/:id", title: "Issue #:id" },
            ]}
          />
          <Text>{`bcClick:${bcClicked()}`}</Text>
        </View>
        <View testID="r5-bc-decl">
          <Breadcrumb separator=">">
            <Breadcrumb.Item>HomeDecl</Breadcrumb.Item>
            <Breadcrumb.Item>LeafDecl</Breadcrumb.Item>
          </Breadcrumb>
        </View>

        {/* 2. Menu reactive items */}
        <View testID="r5-menu">
          <Button testID="r5-menu-upd" onPress={() => menuVersion.set(2)}>
            UpdateMenu
          </Button>
          <Menu
            mode="horizontal"
            items={[
              {
                key: "m1",
                label: menuVersion() === 1 ? "MenuLabelV1" : "MenuLabelV2",
                disabled: menuVersion() === 2,
              },
            ]}
          />
        </View>

        {/* 3. Checkbox keyboard Space single-toggle & Radio.Group button children */}
        <View testID="r5-cb-wrap">
          <Checkbox
            autoFocus
            checked={cbChecked()}
            onChange={(e) => cbChecked.set(e.checked)}
          >
            CheckR5
          </Checkbox>
          <Text>{`cb:${String(cbChecked())}`}</Text>
        </View>
        <View testID="r5-radio-wrap">
          <Button testID="r5-mount-radio" onPress={() => showRadio.set(true)}>MountRadio</Button>
          <If when={showRadio()}>
            <Radio.Group
              optionType="button"
              value={radioVal()}
              onChange={(v) => radioVal.set(String(v))}
            >
              <Radio value="a" autoFocus>OptA</Radio>
              <Radio value="b">OptB</Radio>
              <Radio value="c">OptC</Radio>
            </Radio.Group>
          </If>
          <Text>{`rad:${radioVal()}`}</Text>
        </View>

        {/* 4. Input.OTP */}
        <View testID="r5-otp-wrap">
          <Input.OTP
            length={3}
            value={otpVal()}
            formatter={(s) => {
              otpFormatterCalls.set(otpFormatterCalls() + 1);
              return s.toUpperCase();
            }}
            onChange={(v) => otpVal.set(v)}
          />
          <Text>{`otp:${otpVal()}|calls:${otpFormatterCalls()}`}</Text>
        </View>

        {/* 5. Select static maxTagPlaceholder + disabled pre-selected tag */}
        <View testID="r5-sel-wrap">
          <Select
            mode="multiple"
            value={selVal()}
            onChange={(v) => selVal.set(Array.isArray(v) ? (v as string[]) : [])}
            maxTagCount={1}
            maxTagPlaceholder={<Text>STATIC_MORE</Text>}
            options={[
              { value: "fixed", label: "FixedTag", disabled: true },
              { value: "removable", label: "RemovableTag" },
              { value: "extra", label: "ExtraTag" },
            ]}
          />
        </View>

        {/* 6. Cascader multiple disabled sibling */}
        <View testID="r5-casc-wrap">
          <Cascader
            multiple
            value={cascVal()}
            onChange={(v) => cascVal.set(v as Array<Array<string | number>>)}
            options={[
              {
                value: "p1",
                label: "ParentOne",
                children: [
                  { value: "c1", label: "EnabledLeaf" },
                  { value: "c2", label: "DisabledLeaf", disabled: true },
                ],
              },
            ]}
          />
          <Text>{`casc:${JSON.stringify(cascVal())}`}</Text>
        </View>

        {/* 7. Upload showUploadList={false} + maxCount={1} keeps trigger; children={null} hides trigger */}
        <View testID="r5-up-show">
          <Upload
            listType="picture-card"
            showUploadList={false}
            maxCount={1}
            defaultFileList={[{ uid: "1", name: "a.png", status: "done" }]}
          >
            <Text>KeepTrigger</Text>
          </Upload>
        </View>
        <View testID="r5-up-null">
          <Upload listType="picture-card">{null}</Upload>
        </View>

        {/* 8. Form useWatch([]) + validateFirst */}
        <View testID="r5-form-wrap">
          <Form form={form} initialValues={{ title: "init" }}>
            <Form.Item
              name="title"
              validateFirst
              rules={[
                { min: 5, message: "ERR_MIN" },
                { pattern: /^[A-Z]+$/, message: "ERR_UPPER" },
              ]}
            >
              <Input />
            </Form.Item>
          </Form>
          <Button
            testID="r5-form-btn"
            onPress={async () => {
              form.setFieldValue("title", "abc");
              try {
                await form.validateFields();
              } catch (e: unknown) {
                const err = e as { errorFields?: Array<{ errors: string[] }> };
                formErrors.set((err.errorFields?.[0]?.errors ?? []).join(","));
              }
            }}
          >
            RunFormR5
          </Button>
          <Text>{`watch:${JSON.stringify(watchedAll())}|errs:${formErrors()}`}</Text>
        </View>

        {/* 9. Carousel infinite autoplay */}
        <View testID="r5-carousel-wrap" style={{ width: 200 }}>
          <Button testID="r5-car-toggle" onPress={() => carouselOn.set(!carouselOn())}>
            ToggleCarousel
          </Button>
          <Carousel
            autoplay={carouselOn()}
            autoplaySpeed={60}
            infinite
            afterChange={(idx) => carouselSlide.set(idx)}
          >
            <View style={{ height: 40 }}><Text>Slide0</Text></View>
            <View style={{ height: 40 }}><Text>Slide1</Text></View>
            <View style={{ height: 40 }}><Text>Slide2</Text></View>
          </Carousel>
          <Text>{`carIdx:${carouselSlide()}`}</Text>
        </View>

        {/* 10. Table summary pagedRows + Select All uncheck info.type === "all" */}
        <View testID="r5-table-wrap" style={{ width: 420 }}>
          <Table
            rowKey="key"
            pagination={{ pageSize: 2 }}
            dataSource={[
              { key: "1", name: "Row1" },
              { key: "2", name: "Row2" },
              { key: "3", name: "Row3" },
              { key: "4", name: "Row4" },
            ]}
            columns={[{ title: "Name", dataIndex: "name" }]}
            rowSelection={{
              onChange: (keys, _rows, info) => {
                tableSelectInfo.set(`${keys.length}:${info.type}`);
              },
            }}
            summary={(pageData) => (
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={2}>
                  {`sumCount:${pageData.length}`}
                </Table.Summary.Cell>
              </Table.Summary.Row>
            )}
          />
          <Text>{`tblSel:${tableSelectInfo()}`}</Text>
        </View>

        {/* 11. Timeline item with explicit position="right" under default mode="start" */}
        <View testID="r5-tl-wrap" style={{ width: 320 }}>
          <Timeline
            items={[
              { children: "TL_DefaultLeft" },
              { position: "right", children: "TL_ExplicitRight" },
            ]}
          />
        </View>

        {/* 12. Progress steps with size={[20, 10]} */}
        <View testID="r5-prog-wrap" style={{ width: 320 }}>
          <Progress steps={5} percent={60} size={[20, 10]} />
        </View>

        {/* 13. Statistic formatTimeStr SS */}
        <Text>{`msFmt:${formatTimeStr(50, "ss.SS")}`}</Text>

        {/* 14. Modal.useModal thenable */}
        <View testID="r5-modal-wrap">
          <Button
            testID="r5-modal-ok"
            onPress={async () => {
              const res = await modal.confirm({ title: "ConfirmR5OK", content: "BodyR5" });
              modalResult.set(`ok:${String(res)}`);
            }}
          >
            OpenConfirmOK
          </Button>
          <Button
            testID="r5-modal-cancel"
            onPress={async () => {
              const res = await modal.confirm({ title: "ConfirmR5Cancel", content: "BodyR5C" });
              modalResult.set(`cancel:${String(res)}`);
            }}
          >
            OpenConfirmCancel
          </Button>
          <Text>{`modalRes:${modalResult()}`}</Text>
        </View>

        {/* 15. Skeleton rows={2} keeps last row at 100% */}
        <View testID="r5-skel-wrap" style={{ width: 300 }}>
          <Skeleton title={false} paragraph={{ rows: 2 }} />
        </View>
      </View>
      </Scroll>
    </ConfigProvider>
  );
}

mount(ParityRound5Fixture);
