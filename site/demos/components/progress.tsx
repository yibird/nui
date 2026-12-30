import { signal, Text, View } from "nsh";
import {
  Button,
  Flex,
  Icon,
  Progress,
  Segmented,
  Slider,
  SpaceCompact,
  Tooltip,
  TypographyTitle,
  type GapPlacement,
  type ProgressProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

export const PROGRESS_DEMOS: DemoItemSpec[] = [
  {
    id: "progress-demo-line",
    title: {
      zh: "进度条",
      en: "Progress bar",
    },
    description: {
      zh: "标准的进度条。",
      en: "A standard progress bar.",
    },
    code: `import { Flex, Progress } from "nui";

<Flex gap="small" vertical>
  <Progress percent={30} />
  <Progress percent={50} status="active" />
  <Progress percent={70} status="exception" />
  <Progress percent={100} />
  <Progress percent={50} showInfo={false} />
</Flex>`,
    render: () => (
      <Flex gap="small" vertical>
        <Progress percent={30} />
        <Progress percent={50} status="active" />
        <Progress percent={70} status="exception" />
        <Progress percent={100} />
        <Progress percent={50} showInfo={false} />
      </Flex>
    ),
  },
  {
    id: "progress-demo-circle",
    title: {
      zh: "进度圈",
      en: "Circular progress bar",
    },
    description: {
      zh: "圈形的进度。",
      en: "A circular progress bar.",
    },
    code: `import { Flex, Progress } from "nui";

<Flex gap="small" wrap>
  <Progress type="circle" percent={75} />
  <Progress type="circle" percent={70} status="exception" />
  <Progress type="circle" percent={100} />
</Flex>`,
    render: () => (
      <Flex gap="small" wrap>
        <Progress type="circle" percent={75} />
        <Progress type="circle" percent={70} status="exception" />
        <Progress type="circle" percent={100} />
      </Flex>
    ),
  },
  {
    id: "progress-demo-line-mini",
    title: {
      zh: "小型进度条",
      en: "Mini size progress bar",
    },
    description: {
      zh: "适合放在较狭窄的区域内。",
      en: "Appropriate for a narrow area.",
    },
    code: `import { Flex, Progress } from "nui";

<Flex vertical gap="small" style={{ width: 180 }}>
  <Progress percent={30} size="small" />
  <Progress percent={50} size="small" status="active" />
  <Progress percent={70} size="small" status="exception" />
  <Progress percent={100} size="small" />
</Flex>`,
    render: () => (
      <Flex vertical gap="small" style={{ width: 180 }}>
        <Progress percent={30} size="small" />
        <Progress percent={50} size="small" status="active" />
        <Progress percent={70} size="small" status="exception" />
        <Progress percent={100} size="small" />
      </Flex>
    ),
  },
  {
    id: "progress-demo-circle-micro",
    title: {
      zh: "响应式进度圈",
      en: "Responsive circular progress bar",
    },
    description: {
      zh: "响应式的圈形进度，当 `size` 小于等于 20 的时候，进度信息将不会显示在进度圈里面，而是以 Tooltip 的形式显示。",
      en: "Responsive circular progress bar. When `size` is smaller than 20, progress information will be displayed in Tooltip.",
    },
    code: `import { Text } from "nsh";
import { Flex, Progress, Tooltip } from "nui";

<Flex align="center" gap="small">
  <Tooltip title="In progress, 60% complete">
    <Progress
      type="circle"
      railColor="#e6f4ff"
      percent={60}
      strokeWidth={20}
      size={14}
      showInfo={false}
    />
  </Tooltip>
  <Text>Code release</Text>
</Flex>`,
    render: () => (
      <Flex align="center" gap="small">
        <Tooltip title="In progress, 60% complete">
          <Progress
            type="circle"
            railColor="#e6f4ff"
            percent={60}
            strokeWidth={20}
            size={14}
            showInfo={false}
          />
        </Tooltip>
        <Text>Code release</Text>
      </Flex>
    ),
  },
  {
    id: "progress-demo-circle-mini",
    title: {
      zh: "小型进度圈",
      en: "Mini size circular progress bar",
    },
    description: {
      zh: "小一号的圈形进度。",
      en: "A smaller circular progress bar.",
    },
    code: `import { Flex, Progress } from "nui";

<Flex wrap gap="small">
  <Progress type="circle" percent={30} size={80} />
  <Progress type="circle" percent={70} status="exception" size={80} />
  <Progress type="circle" percent={100} size={80} />
</Flex>`,
    render: () => (
      <Flex wrap gap="small">
        <Progress type="circle" percent={30} size={80} />
        <Progress type="circle" percent={70} status="exception" size={80} />
        <Progress type="circle" percent={100} size={80} />
      </Flex>
    ),
  },
  {
    id: "progress-demo-dynamic",
    title: {
      zh: "动态展示",
      en: "Dynamic",
    },
    description: {
      zh: "会动的进度条才是好进度条。",
      en: "A dynamic progress bar is better.",
    },
    code: `import { signal } from "nsh";
import { Button, Flex, Icon, Progress, SpaceCompact } from "nui";

const percent = signal(0);
const increase = () => percent.set(Math.min(100, percent() + 10));
const decline = () => percent.set(Math.max(0, percent() - 10));

<Flex vertical gap="small">
  <Flex vertical gap="small">
    <Progress percent={percent()} type="line" />
    <Progress percent={percent()} type="circle" />
  </Flex>
  <SpaceCompact>
    <Button icon={<Icon name="minus" size={14} />} onPress={decline} />
    <Button icon={<Icon name="plus" size={14} />} onPress={increase} />
  </SpaceCompact>
</Flex>`,
    render: () => {
      const percent = signal(0);

      const increase = () => {
        percent.set(Math.min(100, percent() + 10));
      };

      const decline = () => {
        percent.set(Math.max(0, percent() - 10));
      };

      return (
        <Flex vertical gap="small">
          <Flex vertical gap="small">
            <Progress percent={percent()} type="line" />
            <Progress percent={percent()} type="circle" />
          </Flex>
          <SpaceCompact>
            <Button icon={<Icon name="minus" size={14} />} onPress={decline} />
            <Button icon={<Icon name="plus" size={14} />} onPress={increase} />
          </SpaceCompact>
        </Flex>
      );
    },
  },
  {
    id: "progress-demo-format",
    title: {
      zh: "自定义文字格式",
      en: "Custom text format",
    },
    description: {
      zh: "`format` 属性指定格式。",
      en: "You can set a custom text by setting the `format` prop.",
    },
    code: `import { Flex, Progress } from "nui";

<Flex gap="small" wrap>
  <Progress type="circle" percent={75} format={(percent) => \`\${percent} Days\`} />
  <Progress type="circle" percent={100} format={() => "Done"} />
</Flex>`,
    render: () => (
      <Flex gap="small" wrap>
        <Progress type="circle" percent={75} format={(percent) => `${percent} Days`} />
        <Progress type="circle" percent={100} format={() => "Done"} />
      </Flex>
    ),
  },
  {
    id: "progress-demo-dashboard",
    title: {
      zh: "仪表盘",
      en: "Dashboard",
    },
    description: {
      zh: "通过设置 `type=\"dashboard\"`，可以很方便地实现仪表盘样式的进度条。",
      en: "By setting `type=\"dashboard\"`, you can get a dashboard style of progress easily.",
    },
    code: `import { signal, Text } from "nsh";
import { Flex, Progress, Segmented, type GapPlacement } from "nui";

const gapPlacement = signal<GapPlacement>("bottom");
const gapDegree = signal<number>(50);

<Flex vertical gap="large">
  <Flex align="center" gap="small" wrap>
    <Text>gapDegree:</Text>
    <Segmented
      value={gapDegree()}
      onChange={(v) => gapDegree.set(Number(v))}
      options={[
        { label: "50", value: 50 },
        { label: "100", value: 100 },
      ]}
    />
  </Flex>
  <Flex align="center" gap="small" wrap>
    <Text>gapPlacement:</Text>
    <Segmented
      value={gapPlacement()}
      onChange={(v) => gapPlacement.set(v as GapPlacement)}
      options={[
        { label: "start", value: "start" },
        { label: "end", value: "end" },
        { label: "top", value: "top" },
        { label: "bottom", value: "bottom" },
      ]}
    />
  </Flex>
  <Progress type="dashboard" gapDegree={gapDegree()} percent={30} gapPlacement={gapPlacement()} />
</Flex>`,
    render: () => {
      const gapPlacement = signal<GapPlacement>("bottom");
      const gapDegree = signal<number>(50);

      return (
        <Flex vertical gap="large">
          <Flex align="center" gap="small" wrap>
            <Text>gapDegree:</Text>
            <Segmented
              value={gapDegree()}
              onChange={(value) => gapDegree.set(Number(value))}
              options={[
                { label: "50", value: 50 },
                { label: "100", value: 100 },
              ]}
            />
          </Flex>
          <Flex align="center" gap="small" wrap>
            <Text>gapPlacement:</Text>
            <Segmented
              value={gapPlacement()}
              onChange={(value) => gapPlacement.set(value as GapPlacement)}
              options={[
                { label: "start", value: "start" },
                { label: "end", value: "end" },
                { label: "top", value: "top" },
                { label: "bottom", value: "bottom" },
              ]}
            />
          </Flex>
          <Progress
            type="dashboard"
            gapDegree={gapDegree()}
            percent={30}
            gapPlacement={gapPlacement()}
          />
        </Flex>
      );
    },
  },
  {
    id: "progress-demo-segment",
    title: {
      zh: "分段进度条",
      en: "Progress bar with success segment",
    },
    description: {
      zh: "分段展示进度，可以用于细化进度语义。",
      en: "Show several parts of progress with different status.",
    },
    code: `import { Flex, Progress, Tooltip } from "nui";

<Flex gap="small" vertical>
  <Tooltip title="3 done / 3 in progress / 4 to do">
    <Progress percent={60} success={{ percent: 30 }} />
  </Tooltip>
  <Flex gap="small" wrap>
    <Tooltip title="3 done / 3 in progress / 4 to do">
      <Progress type="circle" percent={60} success={{ percent: 30 }} />
    </Tooltip>
    <Tooltip title="3 done / 3 in progress / 4 to do">
      <Progress type="dashboard" percent={60} success={{ percent: 30 }} />
    </Tooltip>
  </Flex>
</Flex>`,
    render: () => (
      <Flex gap="small" vertical>
        <Tooltip title="3 done / 3 in progress / 4 to do">
          <Progress percent={60} success={{ percent: 30 }} />
        </Tooltip>
        <Flex gap="small" wrap>
          <Tooltip title="3 done / 3 in progress / 4 to do">
            <Progress type="circle" percent={60} success={{ percent: 30 }} />
          </Tooltip>
          <Tooltip title="3 done / 3 in progress / 4 to do">
            <Progress type="dashboard" percent={60} success={{ percent: 30 }} />
          </Tooltip>
        </Flex>
      </Flex>
    ),
  },
  {
    id: "progress-demo-linecap",
    title: {
      zh: "边缘形状",
      en: "Stroke Linecap",
    },
    description: {
      zh: "通过设定 `strokeLinecap=\"butt\"` 可以将进度条边缘的形状从闭合的圆形的圆弧调整为断口，详见 [stroke-linecap](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-linecap)。",
      en: "By setting `strokeLinecap=\"butt\"`, you can change the linecaps from `round` to `butt`, see [stroke-linecap](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-linecap) for more information.",
    },
    code: `import { Flex, Progress } from "nui";

<Flex vertical gap="small">
  <Progress strokeLinecap="butt" percent={75} />
  <Flex wrap gap="small">
    <Progress strokeLinecap="butt" type="circle" percent={75} />
    <Progress strokeLinecap="butt" type="dashboard" percent={75} />
  </Flex>
</Flex>`,
    render: () => (
      <Flex vertical gap="small">
        <Progress strokeLinecap="butt" percent={75} />
        <Flex wrap gap="small">
          <Progress strokeLinecap="butt" type="circle" percent={75} />
          <Progress strokeLinecap="butt" type="dashboard" percent={75} />
        </Flex>
      </Flex>
    ),
  },
  {
    id: "progress-demo-gradient-line",
    title: {
      zh: "自定义进度条渐变色",
      en: "Custom line gradient",
    },
    description: {
      zh: "渐变色封装，`circle` 与 `dashboard` 设置渐变时 `strokeLinecap` 会被忽略。",
      en: "Gradient encapsulation, `circle` and `dashboard` will ignore `strokeLinecap` when setting gradient.",
    },
    code: `import { Flex, Progress } from "nui";

const twoColors = { "0%": "#108ee9", "100%": "#87d068" };
const conicColors = { "0%": "#87d068", "50%": "#ffe58f", "100%": "#ffccc7" };

<Flex vertical gap="medium">
  <Progress percent={99.9} strokeColor={twoColors} />
  <Progress percent={50} status="active" strokeColor={{ from: "#108ee9", to: "#87d068" }} />
  <Flex gap="small" wrap>
    <Progress type="circle" percent={90} strokeColor={twoColors} />
    <Progress type="circle" percent={100} strokeColor={twoColors} />
    <Progress type="circle" percent={93} strokeColor={conicColors} />
  </Flex>
  <Flex gap="small" wrap>
    <Progress type="dashboard" percent={90} strokeColor={twoColors} />
    <Progress type="dashboard" percent={100} strokeColor={twoColors} />
    <Progress type="dashboard" percent={93} strokeColor={conicColors} />
  </Flex>
</Flex>`,
    render: () => {
      const twoColors = {
        "0%": "#108ee9",
        "100%": "#87d068",
      };

      const conicColors = {
        "0%": "#87d068",
        "50%": "#ffe58f",
        "100%": "#ffccc7",
      };

      return (
        <Flex vertical gap="medium">
          <Progress percent={99.9} strokeColor={twoColors} />
          <Progress percent={50} status="active" strokeColor={{ from: "#108ee9", to: "#87d068" }} />
          <Flex gap="small" wrap>
            <Progress type="circle" percent={90} strokeColor={twoColors} />
            <Progress type="circle" percent={100} strokeColor={twoColors} />
            <Progress type="circle" percent={93} strokeColor={conicColors} />
          </Flex>
          <Flex gap="small" wrap>
            <Progress type="dashboard" percent={90} strokeColor={twoColors} />
            <Progress type="dashboard" percent={100} strokeColor={twoColors} />
            <Progress type="dashboard" percent={93} strokeColor={conicColors} />
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "progress-demo-steps",
    title: {
      zh: "步骤进度条",
      en: "Progress bar with steps",
    },
    description: {
      zh: "带步骤的进度条。",
      en: "A progress bar with steps.",
    },
    code: `import { Flex, Progress } from "nui";

const green6 = "#52c41a";
const red5 = "#ff4d4f";

<Flex gap="small" vertical>
  <Progress percent={50} steps={3} />
  <Progress percent={30} steps={5} />
  <Progress percent={100} steps={5} size="small" strokeColor={green6} />
  <Progress percent={60} steps={5} strokeColor={[green6, green6, red5]} />
</Flex>`,
    render: () => {
      const green6 = "#52c41a";
      const red5 = "#ff4d4f";
      return (
        <Flex gap="small" vertical>
          <Progress percent={50} steps={3} />
          <Progress percent={30} steps={5} />
          <Progress percent={100} steps={5} size="small" strokeColor={green6} />
          <Progress percent={60} steps={5} strokeColor={[green6, green6, red5]} />
        </Flex>
      );
    },
  },
  {
    id: "progress-demo-circle-steps",
    title: {
      zh: "步骤进度圈",
      en: "Circular progress bar with steps",
    },
    description: {
      zh: "步骤进度圈，支持颜色分段展示，默认间隔为 2px。",
      en: "A circular progress bar that supports steps and color segments, default gap is 2px.",
    },
    code: `import { signal, View } from "nsh";
import { Flex, Progress, Slider, TypographyTitle } from "nui";

const stepsCount = signal(5);
const stepsGap = signal(7);

<View>
  <TypographyTitle level={5}>Custom count:</TypographyTitle>
  <Slider value={stepsCount()} min={2} max={10} onChange={(v) => { if (typeof v === "number") stepsCount.set(v); }} />
  <TypographyTitle level={5}>Custom gap:</TypographyTitle>
  <Slider value={stepsGap()} step={4} min={0} max={40} onChange={(v) => { if (typeof v === "number") stepsGap.set(v); }} />
  <Flex wrap gap="medium" style={{ marginTop: 16 }}>
    <Progress type="dashboard" steps={8} percent={50} railColor="rgba(0, 0, 0, 0.06)" strokeWidth={20} />
    <Progress type="circle" percent={100} steps={{ count: stepsCount(), gap: stepsGap() }} railColor="rgba(0, 0, 0, 0.06)" strokeWidth={20} />
  </Flex>
</View>`,
    render: () => {
      const stepsCount = signal(5);
      const stepsGap = signal(7);

      return (
        <View>
          <TypographyTitle level={5}>Custom count:</TypographyTitle>
          <Slider
            value={stepsCount()}
            min={2}
            max={10}
            onChange={(value) => {
              if (typeof value === "number") stepsCount.set(value);
            }}
          />
          <TypographyTitle level={5}>Custom gap:</TypographyTitle>
          <Slider
            value={stepsGap()}
            step={4}
            min={0}
            max={40}
            onChange={(value) => {
              if (typeof value === "number") stepsGap.set(value);
            }}
          />
          <Flex wrap gap="medium" style={{ marginTop: 16 }}>
            <Progress
              type="dashboard"
              steps={8}
              percent={50}
              railColor="rgba(0, 0, 0, 0.06)"
              strokeWidth={20}
            />
            <Progress
              type="circle"
              percent={100}
              steps={{ count: stepsCount(), gap: stepsGap() }}
              railColor="rgba(0, 0, 0, 0.06)"
              strokeWidth={20}
            />
          </Flex>
        </View>
      );
    },
  },
  {
    id: "progress-demo-size",
    title: {
      zh: "尺寸",
      en: "Progress size",
    },
    description: {
      zh: "进度条尺寸。",
      en: "The size of progress.",
    },
    code: `import { Flex, Progress } from "nui";

<Flex vertical gap="medium">
  <Flex vertical gap="small" style={{ width: 300 }}>
    <Progress percent={50} />
    <Progress percent={50} size="small" />
    <Progress percent={50} size={[300, 20]} />
  </Flex>
  <Flex align="center" wrap gap={30}>
    <Progress type="circle" percent={50} />
    <Progress type="circle" percent={50} size="small" />
    <Progress type="circle" percent={50} size={20} showInfo={false} />
  </Flex>
  <Flex align="center" wrap gap={30}>
    <Progress type="dashboard" percent={50} />
    <Progress type="dashboard" percent={50} size="small" />
    <Progress type="dashboard" percent={50} size={20} showInfo={false} />
  </Flex>
  <Flex align="center" wrap gap={30}>
    <Progress steps={3} percent={50} />
    <Progress steps={3} percent={50} size="small" />
    <Progress steps={3} percent={50} size={20} />
    <Progress steps={3} percent={50} size={[20, 30]} />
  </Flex>
</Flex>`,
    render: () => (
      <Flex vertical gap="medium">
        <Flex vertical gap="small" style={{ width: 300, maxWidth: "100%" }}>
          <Progress percent={50} />
          <Progress percent={50} size="small" />
          <Progress percent={50} size={[300, 20]} />
        </Flex>
        <Flex align="center" wrap gap={30}>
          <Progress type="circle" percent={50} />
          <Progress type="circle" percent={50} size="small" />
          <Tooltip title="50%">
            <Progress type="circle" percent={50} size={20} showInfo={false} />
          </Tooltip>
        </Flex>
        <Flex align="center" wrap gap={30}>
          <Progress type="dashboard" percent={50} />
          <Progress type="dashboard" percent={50} size="small" />
          <Tooltip title="50%">
            <Progress type="dashboard" percent={50} size={20} showInfo={false} />
          </Tooltip>
        </Flex>
        <Flex align="center" wrap gap={30}>
          <Progress steps={3} percent={50} />
          <Progress steps={3} percent={50} size="small" />
          <Progress steps={3} percent={50} size={20} />
          <Progress steps={3} percent={50} size={[20, 30]} />
        </Flex>
      </Flex>
    ),
  },
  {
    id: "progress-demo-info-position",
    title: {
      zh: "改变进度数值位置",
      en: "Change progress value position",
    },
    description: {
      zh: "改变进度数值位置，可使用 `percentPosition` 调整，使进度条数值在进度条内部、外部或底部。",
      en: "Change the position of the progress value, you can use `percentPosition` to adjust it so that the progress bar value is inside, outside or at the bottom of the progress bar.",
    },
    code: `import { Flex, Progress } from "nui";

<Flex gap="small" vertical>
  <Progress percent={0} percentPosition={{ align: "center", type: "inner" }} size={[200, 20]} strokeColor="#E6F4FF" />
  <Progress percent={10} percentPosition={{ align: "center", type: "inner" }} size={[300, 20]} />
  <Progress percent={50} percentPosition={{ align: "start", type: "inner" }} size={[300, 20]} strokeColor="#B7EB8F" />
  <Progress percent={60} percentPosition={{ align: "end", type: "inner" }} size={[300, 20]} strokeColor="#001342" />
  <Progress percent={100} percentPosition={{ align: "center", type: "inner" }} size={[400, 20]} />
  <Progress percent={60} percentPosition={{ align: "start", type: "outer" }} />
  <Progress percent={100} percentPosition={{ align: "start", type: "outer" }} />
  <Progress percent={60} percentPosition={{ align: "center", type: "outer" }} size="small" />
  <Progress percent={100} percentPosition={{ align: "center", type: "outer" }} />
</Flex>`,
    render: () => (
      <Flex gap="small" vertical>
        <Progress
          percent={0}
          percentPosition={{ align: "center", type: "inner" }}
          size={[200, 20]}
          strokeColor="#E6F4FF"
        />
        <Progress
          percent={10}
          percentPosition={{ align: "center", type: "inner" }}
          size={[300, 20]}
        />
        <Progress
          percent={50}
          percentPosition={{ align: "start", type: "inner" }}
          size={[300, 20]}
          strokeColor="#B7EB8F"
        />
        <Progress
          percent={60}
          percentPosition={{ align: "end", type: "inner" }}
          size={[300, 20]}
          strokeColor="#001342"
        />
        <Progress
          percent={100}
          percentPosition={{ align: "center", type: "inner" }}
          size={[400, 20]}
        />
        <Progress percent={60} percentPosition={{ align: "start", type: "outer" }} />
        <Progress percent={100} percentPosition={{ align: "start", type: "outer" }} />
        <Progress percent={60} percentPosition={{ align: "center", type: "outer" }} size="small" />
        <Progress percent={100} percentPosition={{ align: "center", type: "outer" }} />
      </Flex>
    ),
  },
  {
    id: "progress-demo-style-class",
    title: {
      zh: "自定义语义结构样式",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象或者函数可以自定义 Progress 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Progress by passing objects or functions through `classes` and `styles`.",
    },
    code: `import { Flex, Progress, type ProgressProps } from "nui";

const classes: ProgressProps["classes"] = {
  root: "demo-progress-root",
  rail: "demo-progress-rail",
  track: "demo-progress-track",
};

const stylesFn: ProgressProps["styles"] = (info) => {
  const percent = info?.props?.percent ?? 0;
  const hue = 200 - (200 * percent) / 100;
  return {
    track: {
      backgroundColor: \`hsl(\${hue}, 80%, 55%)\`,
      borderRadius: 8,
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.12)",
      transitionProperty: "background-color",
      transitionDuration: 300,
    },
    rail: {
      backgroundColor: "rgba(0, 0, 0, 0.1)",
      borderRadius: 8,
    },
  };
};

<Flex vertical gap="large">
  <Progress classes={classes} styles={stylesFn} percent={10} />
  <Progress classes={classes} styles={stylesFn} percent={20} />
  <Progress classes={classes} styles={stylesFn} percent={40} />
  <Progress classes={classes} styles={stylesFn} percent={60} />
  <Progress classes={classes} styles={stylesFn} percent={80} />
  <Progress classes={classes} styles={stylesFn} percent={99} />
</Flex>`,
    render: () => {
      const classes: ProgressProps["classes"] = {
        root: "demo-progress-root",
        rail: "demo-progress-rail",
        track: "demo-progress-track",
      };

      const stylesFn: ProgressProps["styles"] = (info) => {
        const percent = info?.props?.percent ?? 0;
        const hue = 200 - (200 * percent) / 100;
        return {
          track: {
            backgroundColor: `hsl(${hue}, 80%, 55%)`,
            borderRadius: 8,
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.12)",
            transitionProperty: "background-color",
            transitionDuration: 300,
          },
          rail: {
            backgroundColor: "rgba(0, 0, 0, 0.1)",
            borderRadius: 8,
          },
        };
      };

      return (
        <Flex vertical gap="large">
          <Progress classes={classes} styles={stylesFn} percent={10} />
          <Progress classes={classes} styles={stylesFn} percent={20} />
          <Progress classes={classes} styles={stylesFn} percent={40} />
          <Progress classes={classes} styles={stylesFn} percent={60} />
          <Progress classes={classes} styles={stylesFn} percent={80} />
          <Progress classes={classes} styles={stylesFn} percent={99} />
        </Flex>
      );
    },
  },
];
