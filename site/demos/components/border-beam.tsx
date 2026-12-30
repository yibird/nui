import { computed, signal, Text, View } from "nsh";
import {
  BorderBeam,
  Button,
  Card,
  ConfigProvider,
  Flex,
  Segmented,
  Tag,
  Typography,
  useToken,
  type BorderBeamGradient,
  type BorderBeamItem,
} from "nui";
import type { DemoItemSpec } from "../../types";

interface GradientPreset {
  key: string;
  name: string;
  usage: string;
  description: string;
  color: BorderBeamGradient;
}

const GRADIENT_PRESETS: GradientPreset[] = [
  {
    key: "ocean",
    name: "Ocean",
    usage: "Dashboard",
    description: "A calm blue-green accent that works well for data views and cloud tooling.",
    color: [
      { color: "#1677ff", percent: 0 },
      { color: "#36cfc9", percent: 52 },
      { color: "#95de64", percent: 100 },
    ],
  },
  {
    key: "sunset",
    name: "Sunset",
    usage: "Upgrade",
    description: "A warm highlight for upgrade prompts, featured cards, and marketing blocks.",
    color: [
      { color: "#ff7a45", percent: 0 },
      { color: "#ff4d4f", percent: 49 },
      { color: "#ff85c0", percent: 100 },
    ],
  },
  {
    key: "aurora",
    name: "Aurora",
    usage: "AI",
    description: "A vivid cool-toned beam suited for AI assistants, copilots, and automation panels.",
    color: [
      { color: "#7c3aed", percent: 0 },
      { color: "#06b6d4", percent: 57 },
      { color: "#67e8f9", percent: 100 },
    ],
  },
  {
    key: "forest",
    name: "Forest",
    usage: "Recommendation",
    description: "A bright natural palette that feels good on recommendation and growth-oriented cards.",
    color: [
      { color: "#22c55e", percent: 0 },
      { color: "#a3e635", percent: 54 },
      { color: "#facc15", percent: 100 },
    ],
  },
  {
    key: "ember",
    name: "Ember",
    usage: "Alert",
    description: "A high-energy warm gradient for important alerts, launch cards, and hot paths.",
    color: [
      { color: "#fa541c", percent: 0 },
      { color: "#ff7875", percent: 46 },
      { color: "#ffd666", percent: 100 },
    ],
  },
  {
    key: "nebula",
    name: "Nebula",
    usage: "Labs",
    description: "A cool purple-pink mix that fits experimental modules and product lab surfaces.",
    color: [
      { color: "#2f54eb", percent: 0 },
      { color: "#722ed1", percent: 44 },
      { color: "#ff85c0", percent: 100 },
    ],
  },
];

const BEAM_ITEMS: BorderBeamItem[] = [
  { color: "#1677ff", size: 48 },
  { color: "#52c41a", size: 72 },
];

const DURATIONS = [
  {
    name: "Fast",
    seconds: 3,
    description: "A quick loop for temporary highlights and active modules.",
  },
  {
    name: "Default",
    seconds: 6,
    description: "The original pacing for most emphasized containers.",
  },
  {
    name: "Slow",
    seconds: 12,
    description: "A calmer loop for persistent panels and ambient surfaces.",
  },
];

const BEAM_SIZES: Array<{
  name: string;
  size?: number;
  bodyMinHeight: number;
  description: string;
  spanFull?: boolean;
}> = [
  {
    name: "Default",
    bodyMinHeight: 112,
    description: "Uses the default 100px visible beam segment.",
  },
  {
    name: "Compact",
    size: 56,
    bodyMinHeight: 112,
    description: "Keeps the highlight shorter for dense card groups.",
  },
  {
    name: "Extended",
    size: 160,
    bodyMinHeight: 192,
    description: "Creates a longer highlight for wider feature panels.",
    spanFull: true,
  },
];

export const BORDER_BEAM_DEMOS: DemoItemSpec[] = [
  {
    id: "border-beam-demo-basic",
    title: {
      zh: "基础用法",
      en: "Basic",
    },
    description: {
      zh: "基础用法。使用 `BorderBeam` 修饰任意容器即可为边框添加持续流动的装饰性高亮效果。",
      en: "Basic usage. Wrap any container with `BorderBeam` to add a continuous decorative beam effect along its border.",
    },
    code: `import { View } from "nsh";
import { BorderBeam, Card } from "nui";

<View style={{ width: 360 }}>
  <BorderBeam>
    <Card title="Workspace overview">
      Review task status, deployment health, and recent automation activity in one panel.
    </Card>
  </BorderBeam>
</View>`,
    render: () => (
      <View style={{ width: "100%", maxWidth: 360 }}>
        <BorderBeam>
          <Card title="Workspace overview">
            Review task status, deployment health, and recent automation activity in one panel.
          </Card>
        </BorderBeam>
      </View>
    ),
  },
  {
    id: "border-beam-demo-hover",
    title: {
      zh: "鼠标悬浮时显示",
      en: "Show on hover",
    },
    description: {
      zh: "默认隐藏边框流光，在鼠标 hover 到容器上时显示。",
      en: "Hide the border beam by default, and reveal it when hovering over the container.",
    },
    code: `import { signal, View } from "nsh";
import { BorderBeam, Card } from "nui";

const hovered = signal(false);

<View
  onMouseEnter={() => hovered.set(true)}
  onMouseLeave={() => hovered.set(false)}
  style={{ position: "relative", width: 360 }}
>
  <Card title="Hover over the card">
    The border beam appears when the pointer moves over this card.
  </Card>
  <View
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      opacity: hovered() ? 1 : 0,
      transitionProperty: "opacity",
      transitionDuration: 200,
      pointerEvents: "none",
    }}
  >
    <BorderBeam style={{ width: "100%", height: "100%" }} />
  </View>
</View>`,
    render: () => {
      const hovered = signal(false);
      return (
        <View
          onMouseEnter={() => hovered.set(true)}
          onMouseLeave={() => hovered.set(false)}
          style={{ position: "relative", width: "100%", maxWidth: 360 }}
        >
          <Card title="Hover over the card">
            The border beam appears when the pointer moves over this card.
          </Card>
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              opacity: hovered() ? 1 : 0,
              transitionProperty: "opacity",
              transitionDuration: 200,
              pointerEvents: "none",
            }}
          >
            <BorderBeam style={{ width: "100%", height: "100%" }} />
          </View>
        </View>
      );
    },
  },
  {
    id: "border-beam-demo-count",
    title: {
      zh: "多条流光",
      en: "Multiple beams",
    },
    description: {
      zh: "通过 `count` 设置流光数量，`count` 应为正整数，多条流光会均匀分布在容器边框上。通过 `items` 分别设置每条流光的 `color`、`lineWidth`、`outset` 和 `size`，流光数量由数组长度决定。`count` 与 `items` 同时传入时，以 `items` 为准。数组项未设置的属性会继承组件的同名属性。",
      en: "Use `count` to set the number of beams. `count` should be a positive integer, and multiple beams are evenly distributed around the container border. Use `items` to configure each beam's `color`, `lineWidth`, `outset`, and `size`; the array length determines the number of beams. When both `count` and `items` are provided, `items` takes precedence. Omitted item properties inherit the corresponding component props.",
    },
    code: `import { BorderBeam, Card, Flex } from "nui";

const beamItems = [
  { color: "#1677ff", size: 48 },
  { color: "#52c41a", size: 72 },
];

<Flex vertical gap={16}>
  <BorderBeam count={3}>
    <Card title="Multiple beams">
      Set count to distribute multiple beams evenly around the container border.
    </Card>
  </BorderBeam>
  <BorderBeam items={beamItems}>
    <Card title="Configured beams">
      Use items to customize the color and size of each beam.
    </Card>
  </BorderBeam>
</Flex>`,
    render: () => (
      <Flex vertical gap={16}>
        <BorderBeam count={3}>
          <Card title="Multiple beams">
            Set count to distribute multiple beams evenly around the container border.
          </Card>
        </BorderBeam>
        <BorderBeam items={BEAM_ITEMS}>
          <Card title="Configured beams">
            Use items to customize the color and size of each beam.
          </Card>
        </BorderBeam>
      </Flex>
    ),
  },
  {
    id: "border-beam-demo-custom-container",
    title: {
      zh: "自定义容器",
      en: "Custom Container",
    },
    description: {
      zh: "自定义容器也可以作为 `BorderBeam` 的宿主。由于流光层会被插入到子节点内部，并通过 `position: absolute` 贴合容器边缘，因此宿主元素需要提供定位上下文，通常设置 `position: relative` 即可。",
      en: "A custom container can also host `BorderBeam`. The beam layer is inserted into the child node and positioned with `position: absolute` along the container edge, so the host element needs to provide a positioning context. In most cases, set `position: relative`.",
    },
    code: `import { Text, View } from "nsh";
import { BorderBeam } from "nui";

<BorderBeam>
  <View
    style={{
      position: "relative",
      width: 420,
      backgroundColor: "#fff",
      borderWidth: 1,
      borderColor: "#f0f0f0",
      borderRadius: 8,
    }}
  >
    <View style={{ minHeight: 160, padding: 24 }}>
      <Text style={{ fontSize: 14, lineHeight: 22 }}>
        Review task status, deployment health, and recent automation activity in one custom container.
      </Text>
    </View>
  </View>
</BorderBeam>`,
    render: () => {
      const { token } = useToken();
      return (
        <View style={{ width: "100%", maxWidth: 420 }}>
          <BorderBeam>
            <View
              style={{
                position: "relative",
                backgroundColor: token().colorBgContainer,
                borderWidth: 1,
                borderColor: token().colorBorderSecondary,
                borderRadius: 8,
              }}
            >
              <View style={{ minHeight: 160, padding: 24 }}>
                <Text
                  style={{
                    fontSize: token().fontSize,
                    color: token().colorText,
                    lineHeight: 22,
                  }}
                >
                  Review task status, deployment health, and recent automation activity in one custom
                  container.
                </Text>
              </View>
            </View>
          </BorderBeam>
        </View>
      );
    },
  },
  {
    id: "border-beam-demo-customized-color",
    title: {
      zh: "渐变色",
      en: "Gradients",
    },
    description: {
      zh: "通过 `color` 配置单色字符串或渐变停靠点数组，可以为流光指定主题。`percent` 使用 `0 ~ 100` 的输入区间，组件内部会自动为尾部透明过渡预留空间。",
      en: "Use the `color` prop to feed BorderBeam a solid color string or an array of gradient stops. `percent` accepts values from `0` to `100`; BorderBeam reserves tail space for the transparent fade automatically.",
    },
    span: 2,
    code: `import { computed, signal } from "nsh";
import { BorderBeam, Card, Flex, Segmented, Tag, Typography } from "nui";

const currentKey = signal(GRADIENT_PRESETS[0].key);
const currentPreset = computed(() =>
  GRADIENT_PRESETS.find((item) => item.key === currentKey()) ?? GRADIENT_PRESETS[0]
);

<Flex vertical gap={16} style={{ maxWidth: 480 }}>
  <Segmented
    value={currentKey()}
    onChange={(v) => currentKey.set(String(v))}
    block
    options={GRADIENT_PRESETS.map((p) => ({ label: p.name, value: p.key }))}
  />
  <BorderBeam color={currentPreset().color}>
    <Card
      title={currentPreset().name}
      extra={<Tag variant="filled">{currentPreset().usage}</Tag>}
      styles={{ body: { gap: 16 } }}
    >
      <Typography.Text type="secondary">{currentPreset().description}</Typography.Text>
      <Flex gap={8} wrap>
        {currentPreset().color.map((stop) => (
          <Tag color={stop.color} variant="filled">
            {stop.color} · {stop.percent}%
          </Tag>
        ))}
      </Flex>
      <Typography.Text type="secondary">
        Stop positions use the public 0-100 input range.
      </Typography.Text>
    </Card>
  </BorderBeam>
</Flex>`,
    render: () => {
      const currentKey = signal(GRADIENT_PRESETS[0]!.key);
      const currentPreset = computed(
        () => GRADIENT_PRESETS.find((item) => item.key === currentKey()) ?? GRADIENT_PRESETS[0]!,
      );
      const segmentOptions = GRADIENT_PRESETS.map((preset) => ({
        label: preset.name,
        value: preset.key,
      }));

      return (
        <Flex vertical gap={16} style={{ width: "100%", maxWidth: 480 }}>
          <Segmented
            value={currentKey()}
            onChange={(val) => currentKey.set(String(val))}
            block
            options={segmentOptions}
          />
          <BorderBeam color={currentPreset().color}>
            <Card
              title={currentPreset().name}
              extra={<Tag variant="filled">{currentPreset().usage}</Tag>}
              styles={{ body: { gap: 16 } }}
            >
              <Typography.Text type="secondary">{currentPreset().description}</Typography.Text>
              <Flex gap={8} wrap>
                <Each of={currentPreset().color} key={(stop) => `${stop.color}-${stop.percent}`}>
                  {(stop) => (
                    <Tag color={stop().color} variant="filled">
                      {`${stop().color} · ${stop().percent}%`}
                    </Tag>
                  )}
                </Each>
              </Flex>
              <Typography.Text type="secondary">
                Stop positions use the public 0-100 input range.
              </Typography.Text>
            </Card>
          </BorderBeam>
        </Flex>
      );
    },
  },
  {
    id: "border-beam-demo-duration",
    title: {
      zh: "动画时长",
      en: "Duration",
    },
    description: {
      zh: "通过 `duration` 控制流光完成一圈所需时间，单位为秒，默认值为 6 秒。",
      en: "Use `duration` to control how many seconds the beam takes to complete one loop. The default is 6 seconds.",
    },
    span: 2,
    code: `import { View } from "nsh";
import { BorderBeam, Card, Flex, Tag, Typography } from "nui";

<Flex gap={16} wrap>
  {DURATIONS.map((d) => (
    <View style={{ width: 220 }}>
      <BorderBeam duration={d.seconds}>
        <Card title={d.name} extra={<Tag variant="filled">{d.seconds}s</Tag>}>
          <Typography.Text>{d.description}</Typography.Text>
        </Card>
      </BorderBeam>
    </View>
  ))}
</Flex>`,
    render: () => (
      <Flex gap={16} wrap>
        <Each of={DURATIONS} key={(d) => String(d.seconds)}>
          {(item) => (
            <View style={{ width: 220 }}>
              <BorderBeam duration={item().seconds}>
                <Card
                  title={item().name}
                  extra={<Tag variant="filled">{`${item().seconds}s`}</Tag>}
                >
                  <Typography.Text>{item().description}</Typography.Text>
                </Card>
              </BorderBeam>
            </View>
          )}
        </Each>
      </Flex>
    ),
  },
  {
    id: "border-beam-demo-size",
    title: {
      zh: "尺寸",
      en: "Size",
    },
    description: {
      zh: "通过 `size` 控制流光可见段的尺寸，默认值为 `100px`，数字类型按像素处理。",
      en: "Use `size` to control the size of the visible beam segment. The default is `100px`, and numbers are treated as pixels.",
    },
    span: 2,
    code: `import { View } from "nsh";
import { BorderBeam, Card, Flex, Tag, Typography } from "nui";

<Flex vertical gap={24} style={{ maxWidth: 960 }}>
  <Flex gap={24} wrap>
    <View style={{ flex: 1, minWidth: 240 }}>
      <BorderBeam>
        <Card title="Default" extra={<Tag variant="filled">100px</Tag>}>
          <Typography.Text type="secondary">Uses the default 100px visible beam segment.</Typography.Text>
        </Card>
      </BorderBeam>
    </View>
    <View style={{ flex: 1, minWidth: 240 }}>
      <BorderBeam size={56}>
        <Card title="Compact" extra={<Tag variant="filled">56px</Tag>}>
          <Typography.Text type="secondary">Keeps the highlight shorter for dense card groups.</Typography.Text>
        </Card>
      </BorderBeam>
    </View>
  </Flex>
  <BorderBeam size={160}>
    <Card title="Extended" extra={<Tag variant="filled">160px</Tag>}>
      <Typography.Text type="secondary">Creates a longer highlight for wider feature panels.</Typography.Text>
    </Card>
  </BorderBeam>
</Flex>`,
    render: () => {
      const topRow = BEAM_SIZES.slice(0, 2);
      const extended = BEAM_SIZES[2]!;
      return (
        <Flex vertical gap={24} style={{ width: "100%", maxWidth: 960 }}>
          <Flex gap={24} wrap>
            <Each of={topRow} key={(s) => s.name}>
              {(item) => (
                <View style={{ flex: 1, minWidth: 240 }}>
                  <BorderBeam size={item().size}>
                    <Card
                      title={item().name}
                      style={{ minHeight: item().bodyMinHeight }}
                      extra={<Tag variant="filled">{`${item().size ?? 100}px`}</Tag>}
                      styles={{
                        body: {
                          minHeight: item().bodyMinHeight,
                          justifyContent: "center",
                        },
                      }}
                    >
                      <Typography.Text type="secondary">{item().description}</Typography.Text>
                    </Card>
                  </BorderBeam>
                </View>
              )}
            </Each>
          </Flex>
          <BorderBeam size={extended.size}>
            <Card
              title={extended.name}
              style={{ minHeight: extended.bodyMinHeight }}
              extra={<Tag variant="filled">{`${extended.size ?? 100}px`}</Tag>}
              styles={{
                body: {
                  minHeight: extended.bodyMinHeight,
                  justifyContent: "center",
                },
              }}
            >
              <Typography.Text type="secondary">{extended.description}</Typography.Text>
            </Card>
          </BorderBeam>
        </Flex>
      );
    },
  },
  {
    id: "border-beam-demo-line-width",
    title: {
      zh: "线宽",
      en: "Line Width",
    },
    description: {
      zh: "通过 `lineWidth` 调整单个 BorderBeam 的流光线宽，默认值为 `1px`，数字类型按像素处理。",
      en: "Use `lineWidth` to adjust the beam width of an individual BorderBeam. The default value is `1px`, and numbers are treated as pixels.",
    },
    code: `import { View } from "nsh";
import { BorderBeam, Card } from "nui";

<View style={{ width: 360 }}>
  <BorderBeam lineWidth={2}>
    <Card title="Custom line width" style={{ borderWidth: 2 }}>
      Set lineWidth to match the border width of this container.
    </Card>
  </BorderBeam>
</View>`,
    render: () => (
      <View style={{ width: "100%", maxWidth: 360 }}>
        <BorderBeam lineWidth={2}>
          <Card title="Custom line width" style={{ borderWidth: 2 }}>
            Set lineWidth to match the border width of this container.
          </Card>
        </BorderBeam>
      </View>
    ),
  },
  {
    id: "border-beam-demo-non-uniform-radius",
    title: {
      zh: "不规则圆角",
      en: "Non-uniform radius",
    },
    description: {
      zh: "对于裁剪容器或非规则圆角，可以通过 `outset` 控制流光层的外扩距离。设为 `0` 时，流光层完全贴合容器边界。",
      en: "For clipped containers or non-uniform radii, the `outset` prop controls how far the beam sits outside the container edge. Set it to `0` to align the beam exactly with the container border.",
    },
    code: `import { View } from "nsh";
import { BorderBeam, Button, Card, Flex, Typography } from "nui";

<View style={{ width: 360 }}>
  <BorderBeam outset={0}>
    <Card
      title="Activity stream"
      style={{
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
        overflow: "hidden",
      }}
      styles={{ body: { gap: 16 } }}
    >
      <Typography.Text type="secondary">
        Use non-uniform border radii like 20px 20px 0 0 to keep the beam aligned with container corners.
      </Typography.Text>
      <Flex align="center" justify="space-between">
        <Typography.Text strong>12 running jobs</Typography.Text>
        <Button type="primary">View queue</Button>
      </Flex>
    </Card>
  </BorderBeam>
</View>`,
    render: () => (
      <View style={{ width: "100%", maxWidth: 360 }}>
        <BorderBeam outset={0} borderRadius={20}>
          <Card
            title="Activity stream"
            style={{
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              borderBottomLeftRadius: 0,
              borderBottomRightRadius: 0,
              overflow: "hidden",
            }}
            styles={{ body: { gap: 16 } }}
          >
            <Typography.Text type="secondary">
              Use a multi-value{" "}
              <Typography.Text code>border-radius</Typography.Text> like{" "}
              <Typography.Text code>20px 20px 0 0</Typography.Text> to keep the beam aligned with
              non-uniform corners.
            </Typography.Text>
            <Flex align="center" justify="space-between">
              <Typography.Text strong>12 running jobs</Typography.Text>
              <Button type="primary">View queue</Button>
            </Flex>
          </Card>
        </BorderBeam>
      </View>
    ),
  },
  {
    id: "border-beam-demo-component-token",
    title: {
      zh: "组件 Token",
      en: "Component Token",
    },
    description: {
      zh: "通过 `ConfigProvider` 的 theme.components 可以覆盖 BorderBeam 的 `lineWidth` token，从而调整流光的线宽。",
      en: "Override the BorderBeam `lineWidth` token via `ConfigProvider` theme.components to adjust the beam thickness.",
    },
    span: 2,
    code: `import { View } from "nsh";
import { BorderBeam, Card, ConfigProvider, Flex, Typography } from "nui";

const customTheme = {
  components: {
    BorderBeam: { lineWidth: 3 },
  },
};

<Flex gap={24} wrap>
  <View style={{ width: 320 }}>
    <BorderBeam>
      <Card title="Default line width">
        <Typography.Text type="secondary">
          Uses the default global lineWidth token from the current theme.
        </Typography.Text>
      </Card>
    </BorderBeam>
  </View>
  <ConfigProvider theme={customTheme}>
    <View style={{ width: 320 }}>
      <BorderBeam>
        <Card title="Custom line width">
          <Typography.Text type="secondary">
            Override lineWidth from theme.token.
          </Typography.Text>
        </Card>
      </BorderBeam>
    </View>
  </ConfigProvider>
</Flex>`,
    render: () => {
      const customTheme = {
        components: {
          BorderBeam: { lineWidth: 3 },
        },
      };
      return (
        <Flex gap={24} wrap>
          <View style={{ width: "100%", maxWidth: 320 }}>
            <BorderBeam>
              <Card title="Default line width">
                <Typography.Text type="secondary">
                  Uses the default global lineWidth token from the current theme.
                </Typography.Text>
              </Card>
            </BorderBeam>
          </View>
          <ConfigProvider theme={customTheme}>
            <View style={{ width: "100%", maxWidth: 320 }}>
              <BorderBeam>
                <Card title="Custom line width">
                  <Typography.Text type="secondary">
                    Override lineWidth from theme.token.
                  </Typography.Text>
                </Card>
              </BorderBeam>
            </View>
          </ConfigProvider>
        </Flex>
      );
    },
  },
];
