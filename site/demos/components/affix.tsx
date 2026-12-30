import { Scroll, signal, Text, View } from "nsh";
import type { ScrollRef } from "nsh";
import { Affix, Button, Tag, useToken } from "nui";
import { t } from "../../state";
import type { DemoItemSpec } from "../../types";

const SAMPLE_ROWS = Array.from({ length: 12 }, (_, i) => i + 1);

export const AFFIX_DEMOS: DemoItemSpec[] = [
  {
    id: "affix-demo-basic",
    title: { zh: "基本", en: "Basic" },
    description: { zh: "最简单的用法。", en: "The simplest usage." },
    code: `import { Scroll, signal, Text, View } from "nsh";
import { Affix, Button } from "nui";

const top = signal(10);
const bottom = signal(10);

<Scroll style={{ height: 220 }}>
  <View style={{ padding: 12, gap: 12 }}>
    <Affix offsetTop={top()}>
      <Button type="primary" onPress={() => top.update((v) => v + 10)}>
        Affix top
      </Button>
    </Affix>
    {/* scrollable content */}
    <Affix offsetBottom={bottom()}>
      <Button type="primary" onPress={() => bottom.update((v) => v + 10)}>
        Affix bottom
      </Button>
    </Affix>
  </View>
</Scroll>`,
    render: () => {
      const { token } = useToken();
      // Bounded 220px scroll container keeps initial offsets compact so top & bottom pins do not overlap.
      const top = signal(10);
      const bottom = signal(10);

      return (
        <View style={{ gap: 8 }}>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
              {t("向下或向上滚动以测试顶部/底部固钉", "Scroll inside to test top and bottom pinning")}
            </Text>
            <Text style={{ fontSize: 12, color: token().colorTextTertiary }}>
              {`offsetTop=${top()}px · offsetBottom=${bottom()}px`}
            </Text>
          </View>
          <Scroll
            style={{
              height: 220,
              borderWidth: token().lineWidth,
              borderColor: token().colorBorderSecondary,
              borderRadius: token().borderRadius,
            }}
          >
            <View style={{ padding: 12, gap: 10 }}>
              <View style={{ height: 40, justifyContent: "center" }}>
                <Text style={{ fontSize: 12, color: token().colorTextTertiary }}>
                  {t("顶部缓冲区域", "Top spacer area")}
                </Text>
              </View>
              <Affix offsetTop={top()}>
                <Button type="primary" onPress={() => top.update((v) => v + 10)}>
                  Affix top
                </Button>
              </Affix>
              <Each of={SAMPLE_ROWS} key={(i) => i}>
                {(i) => (
                  <View
                    style={{
                      padding: 10,
                      borderRadius: token().borderRadiusSM,
                      backgroundColor: token().colorFillQuaternary,
                    }}
                  >
                    <Text style={{ fontSize: 12, color: token().colorText }}>
                      {`${t("滚动内容", "Scroll content")} #${i()}`}
                    </Text>
                  </View>
                )}
              </Each>
              <Affix offsetBottom={bottom()}>
                <Button type="primary" onPress={() => bottom.update((v) => v + 10)}>
                  Affix bottom
                </Button>
              </Affix>
              <View style={{ height: 60, justifyContent: "center" }}>
                <Text style={{ fontSize: 12, color: token().colorTextTertiary }}>
                  {t("底部缓冲区域", "Bottom spacer area")}
                </Text>
              </View>
            </View>
          </Scroll>
        </View>
      );
    },
  },
  {
    id: "affix-demo-on-change",
    title: { zh: "固定状态改变的回调", en: "Callback" },
    description: { zh: "可以获得是否固定的状态。", en: "Callback with affixed state." },
    code: `import { Scroll, signal, Text, View } from "nsh";
import { Affix, Button, Tag } from "nui";

const affixed = signal(false);

<Scroll style={{ height: 220 }}>
  <View style={{ padding: 12, gap: 12 }}>
    <View style={{ height: 150 }} />
    <Affix
      offsetTop={120}
      onChange={(next) => {
        affixed.set(next);
        console.log(next);
      }}
    >
      <Button>120px to affix top</Button>
    </Affix>
    <View style={{ height: 420 }} />
  </View>
</Scroll>`,
    render: () => {
      const { token } = useToken();
      const affixed = signal(false);

      return (
        <View style={{ gap: 8 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <Text style={{ fontSize: 12, color: token().colorTextSecondary }}>
              {t("向下滚动触发 onChange 回调", "Scroll down to trigger onChange")}
            </Text>
            <Tag color={affixed() ? "processing" : "default"}>
              {`affixed: ${String(affixed())}`}
            </Tag>
          </View>
          <Scroll
            style={{
              height: 220,
              borderWidth: token().lineWidth,
              borderColor: token().colorBorderSecondary,
              borderRadius: token().borderRadius,
            }}
          >
            <View style={{ padding: 12, gap: 10 }}>
              <View style={{ height: 150, justifyContent: "flex-start" }}>
                <Text style={{ fontSize: 12, color: token().colorTextTertiary }}>
                  {t("继续向下滚动使按钮到达距顶部 120px", "Scroll further so the button reaches 120px from top")}
                </Text>
              </View>
              <Affix
                offsetTop={120}
                onChange={(next) => {
                  affixed.set(next);
                  console.log(next);
                }}
              >
                <Button>120px to affix top</Button>
              </Affix>
              <View style={{ height: 420, paddingTop: 12, gap: 10 }}>
                <Each of={SAMPLE_ROWS.slice(0, 8)} key={(i) => i}>
                  {(i) => (
                    <View
                      style={{
                        padding: 10,
                        borderRadius: token().borderRadiusSM,
                        backgroundColor: token().colorFillQuaternary,
                      }}
                    >
                      <Text style={{ fontSize: 12, color: token().colorText }}>
                        {`${t("内容块", "Block")} #${i()}`}
                      </Text>
                    </View>
                  )}
                </Each>
              </View>
            </View>
          </Scroll>
        </View>
      );
    },
  },
  {
    id: "affix-demo-target",
    title: { zh: "滚动容器", en: "Container to scroll." },
    description: {
      zh: "用 `target` 设置 `Affix` 需要监听其滚动事件的元素，默认为 `window`。",
      en: "Set a `target` for 'Affix', which is listen to scroll event of target element (default is `window`).",
    },
    code: `import { Scroll, View } from "nsh";
import type { ScrollRef } from "nsh";
import { Affix, Button } from "nui";

let containerRef: ScrollRef | null = null;

<Scroll
  ref={(el) => { containerRef = el; }}
  style={{
    width: "100%",
    height: 180,
    borderWidth: 1,
    borderColor: "#1677ff",
  }}
>
  <View style={{ width: "100%", height: 1000, padding: 12 }}>
    <Affix target={() => containerRef} offsetTop={0}>
      <Button type="primary">Fixed at the top of container</Button>
    </Affix>
  </View>
</Scroll>`,
    render: () => {
      const { token } = useToken();
      let containerRef: ScrollRef | null = null;

      return (
        <Scroll
          ref={(el) => {
            containerRef = el;
          }}
          style={{
            width: "100%",
            height: 180,
            borderWidth: 1,
            borderColor: token().colorPrimary,
            borderRadius: token().borderRadius,
          }}
        >
          <View style={{ width: "100%", height: 1000, padding: 12, gap: 12 }}>
            <Affix target={() => containerRef} offsetTop={0}>
              <Button type="primary">Fixed at the top of container</Button>
            </Affix>
            <Each of={SAMPLE_ROWS} key={(i) => i}>
              {(i) => (
                <View
                  style={{
                    padding: 10,
                    borderRadius: token().borderRadiusSM,
                    backgroundColor: token().colorFillQuaternary,
                  }}
                >
                  <Text style={{ fontSize: 12, color: token().colorText }}>
                    {`${t("容器内容", "Container item")} #${i()}`}
                  </Text>
                </View>
              )}
            </Each>
          </View>
        </Scroll>
      );
    },
  },
];
