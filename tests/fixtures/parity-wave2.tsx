import { mount, Scroll, signal, Text, View } from "nsh";
import {
  Alert,
  App,
  Button,
  ConfigProvider,
  enUS,
  Pagination,
  Popconfirm,
  Popover,
  Steps,
} from "nui";

function ParityWave2Fixture() {
  const popOpen = signal(false);
  const pcStatus = signal("idle");
  const alertAfterClose = signal(false);
  const stepCur = signal(1);
  const panelCur = signal(0);
  const page = signal(1);
  const pageSize = signal(10);

  return (
    <ConfigProvider locale={enUS}>
      <App>
        <Scroll style={{ flex: 1, backgroundColor: "#ffffff" }}>
          <View style={{ padding: 20, gap: 20 }}>
            {/* 1. Popover: controlled open + minWidth title + arrow toggle */}
            <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
              <Popover
                open={popOpen()}
                onOpenChange={(v) => popOpen.set(v)}
                trigger="click"
                title={<View testID="w2-pop-title"><Text>PopTitle</Text></View>}
                content={<Text>PopBodyContent</Text>}
              >
                <Button testID="w2-pop-btn">OpenPopover</Button>
              </Popover>
              <Popover
                trigger="click"
                arrow={false}
                title="NoArrowTitle"
                content="NoArrowBody"
              >
                <Button testID="w2-pop-noarrow">OpenNoArrow</Button>
              </Popover>
              <Text>{`w2-pop:${popOpen() ? "open" : "closed"}`}</Text>
            </View>

            {/* 2. Popconfirm: small NuiButton + async confirm + showCancel={false} */}
            <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
              <Popconfirm
                title="DeleteItem?"
                description="Cannot be undone"
                okText="ConfirmAsync"
                cancelText="CancelAsync"
                onConfirm={() =>
                  new Promise<void>((resolve) => {
                    pcStatus.set("loading");
                    setTimeout(() => {
                      pcStatus.set("loading->done");
                      resolve();
                    }, 80);
                  })
                }
              >
                <Button testID="w2-pc-async">OpenAsyncPc</Button>
              </Popconfirm>
              <Popconfirm
                title="OnlyOkTitle"
                showCancel={false}
                okText="GotIt"
                cancelText="HiddenCancel"
              >
                <Button testID="w2-pc-nocancel">OpenNoCancelPc</Button>
              </Popconfirm>
              <Text>{`w2-pc:${pcStatus()}`}</Text>
            </View>

            {/* 3. Alert: filled vs outlined equal height + smooth close afterClose */}
            <View style={{ gap: 8, maxWidth: 420 }}>
              <View testID="w2-alert-outlined">
                <Alert type="info" variant="outlined" showIcon title="EqualHeightAlert" />
              </View>
              <View testID="w2-alert-filled">
                <Alert type="info" variant="filled" showIcon title="EqualHeightAlert" />
              </View>
              <Alert
                type="success"
                showIcon
                closable
                title="ClosableWithDesc"
                description="Closing animates smoothly"
                afterClose={() => alertAfterClose.set(true)}
              />
              <Text>{`w2-alert-after:${alertAfterClose() ? "yes" : "no"}`}</Text>
            </View>

            {/* 4. Steps: filled/outlined, panel, navigation, inline, dot, percent */}
            <View style={{ gap: 14, maxWidth: 680 }}>
              <Steps
                variant="filled"
                current={stepCur()}
                percent={60}
                onChange={(next) => stepCur.set(next)}
                items={[
                  { title: "StepOne", content: "First" },
                  { title: "StepTwo", content: "Second" },
                  { title: "StepThree", content: "Third" },
                ]}
              />
              <Steps
                variant="outlined"
                current={stepCur()}
                status="error"
                items={[
                  { title: "OutOne" },
                  { title: "OutErr" },
                  { title: "OutWait" },
                ]}
              />
              <Steps
                type="panel"
                current={panelCur()}
                onChange={(next) => panelCur.set(next)}
                items={[
                  { title: "PanelA", content: "Desc A" },
                  { title: "PanelB", content: "Desc B" },
                  { title: "PanelC", content: "Desc C" },
                ]}
              />
              <Steps
                type="navigation"
                current={panelCur()}
                onChange={(next) => panelCur.set(next)}
                items={[
                  { title: "NavOne" },
                  { title: "NavTwo" },
                ]}
              />
              <Steps
                type="inline"
                current={1}
                items={[
                  { title: "InOne" },
                  { title: "InTwo" },
                  { title: "InThree" },
                ]}
              />
              <Steps
                type="dot"
                variant="outlined"
                current={1}
                items={[
                  { title: "DotOne" },
                  { title: "DotTwo" },
                  { title: "DotThree" },
                ]}
              />
              <Text>{`w2-steps:${stepCur()}:${panelCur()}`}</Text>
            </View>

            {/* 5. Pagination: exact heights, align, simple readOnly, itemRender, Select size changer */}
            <View style={{ gap: 10, maxWidth: 680 }}>
              <View testID="w2-pg-sm">
                <Pagination size="small" total={50} />
              </View>
              <View testID="w2-pg-md">
                <Pagination size="middle" total={50} />
              </View>
              <View testID="w2-pg-lg">
                <Pagination size="large" total={50} />
              </View>
              <View testID="w2-pg-ro">
                <Pagination simple={{ readOnly: true }} defaultCurrent={2} total={50} />
              </View>
              <View testID="w2-pg-align">
                <Pagination align="end" defaultCurrent={1} total={30} />
              </View>
              <View testID="w2-pg-custom">
                <Pagination
                  total={50}
                  itemRender={(_, type, el) => {
                    if (type === "prev") return <Text>PrevTxt</Text>;
                    if (type === "next") return <Text>NextTxt</Text>;
                    return el;
                  }}
                />
              </View>
              <View testID="w2-pg-changer">
                <Pagination
                  current={page()}
                  pageSize={pageSize()}
                  total={120}
                  showSizeChanger
                  showQuickJumper
                  onChange={(p, ps) => {
                    page.set(p);
                    pageSize.set(ps);
                  }}
                />
              </View>
              <Text>{`w2-pg:${page()}:${pageSize()}`}</Text>
            </View>
          </View>
        </Scroll>
      </App>
    </ConfigProvider>
  );
}

mount(ParityWave2Fixture);
