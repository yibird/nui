import { mount, Scroll, signal, Text, View } from "nsh";
import {
  Button,
  Col,
  ConfigProvider,
  enUS,
  Form,
  Mentions,
  Pagination,
  Row,
  Steps,
  Tabs,
  Timeline,
} from "nui";

function ParityAuditFixesFixture() {
  const stepVal = signal(2);
  const mentionVal = signal("");
  const [form] = Form.useForm<{ note?: string }>();

  return (
    <ConfigProvider locale={enUS}>
      <Scroll style={{ flex: 1, padding: 16 }}>
        <View style={{ gap: 24 }}>
          {/* 1. Timeline titleSpan={76} */}
          <View testID="tl-wrap" style={{ width: 500 }}>
            <Timeline
              mode="left"
              titleSpan={76}
              items={[
                {
                  title: <Text testID="tl-title-1">2026-01</Text>,
                  content: <Text testID="tl-content-1">Launch event</Text>,
                },
                {
                  title: "2026-02",
                  content: "Scale event",
                },
              ]}
            />
          </View>

          {/* 2. Pagination total={0} */}
          <View testID="pg-empty">
            <Pagination total={0} />
          </View>

          {/* 3. Grid Col order */}
          <Row testID="grid-order-row" style={{ width: 600 }}>
            <Col span={6} order={2} testID="grid-ord-a">
              <Text>Order2</Text>
            </Col>
            <Col span={6} order={1} testID="grid-ord-b">
              <Text>Order1</Text>
            </Col>
          </Row>

          {/* 4. Steps initial={2} */}
          <View style={{ gap: 8 }}>
            <Steps
              initial={2}
              current={stepVal()}
              items={[
                { title: "StepA" },
                { title: "StepB" },
                { title: "StepC" },
              ]}
              onChange={(idx) => stepVal.set(idx)}
            />
            <Text>{`step:${stepVal()}`}</Text>
          </View>

          {/* 5. Tabs.TabPane children */}
          <Tabs defaultActiveKey="a">
            <Tabs.TabPane tab="Pane A" tabKey="a">
              <Text>PaneAContent</Text>
            </Tabs.TabPane>
            <Tabs.TabPane tab="Pane B" tabKey="b">
              <Text>PaneBContent</Text>
            </Tabs.TabPane>
          </Tabs>

          {/* 6. Mentions.Option children */}
          <View style={{ gap: 8 }}>
            <View testID="mentions-opt-wrap">
              <Mentions
                value={mentionVal()}
                placeholder="Type @..."
                onChange={(v) => mentionVal.set(v)}
              >
                <Mentions.Option value="alice">Alice</Mentions.Option>
                <Mentions.Option value="bob">Bob</Mentions.Option>
              </Mentions>
            </View>
            <Text>{`mention:${mentionVal()}`}</Text>
          </View>

          {/* 7. Reactive Form.Item render-prop */}
          <View style={{ gap: 8 }}>
            <Form form={form} initialValues={{ note: "Initial" }}>
              <Form.Item name="note">
                {(ctx) => <Text>{`note:${String(ctx.value ?? "")}`}</Text>}
              </Form.Item>
            </Form>
            <Button
              testID="btn-update-note"
              onClick={() => form.setFieldValue("note", "Updated")}
            >
              Update Note
            </Button>
          </View>

          {/* 8. Button shape="circle" & isTwoCNChar gated with icon */}
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <Button shape="circle" testID="btn-circle">
              A
            </Button>
            <Button testID="btn-cjk-plain">确定</Button>
            <Button
              testID="btn-cjk-icon"
              icon={<View style={{ width: 12, height: 12, backgroundColor: "#1677ff" }} />}
            >
              确定
            </Button>
          </View>
        </View>
      </Scroll>
    </ConfigProvider>
  );
}

mount(ParityAuditFixesFixture);
