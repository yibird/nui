import { computed, signal, Text } from "nsh";
import type { JSX } from "nsh";
import {
  Button,
  Flex,
  RadioButton,
  RadioGroup,
  Space,
  Splitter,
  Switch,
  TypographyTitle,
  useToken,
  type SplitterProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

function PanelLabel(props: { text: string; color?: string }): JSX.Element {
  return (
    <Flex justify="center" align="center" style={{ height: "100%" }}>
      <TypographyTitle
        type="secondary"
        level={5}
        style={props.color ? { color: props.color, margin: 0 } : { margin: 0 }}
      >
        {props.text}
      </TypographyTitle>
    </Flex>
  );
}

const SHADOW_STYLE = {
  boxShadow: "0 0 10px rgba(0, 0, 0, 0.1)",
};

const SHADOW_SECONDARY_STYLE = {
  boxShadow:
    "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
};

interface SizeBucket {
  defaultSize?: number | string;
  min: number | string;
  max?: number | string;
}

const SIZE_BUCKETS_1: SizeBucket[] = [
  { defaultSize: 100, min: 100, max: 200 },
  { min: 100, max: 200 },
  { min: "20%" },
];

const SIZE_BUCKETS_2: SizeBucket[] = [
  { min: 300 },
  { min: 100, max: 200 },
  { min: 600 },
];

export const SPLITTER_DEMOS: DemoItemSpec[] = [
  {
    id: "splitter-demo-size",
    title: { zh: "基础用法", en: "Basic" },
    description: {
      zh: "通过 `defaultSize` 设置默认大小，使用 `min` 和 `max` 限制面板的大小。",
      en: "Set the default size with `defaultSize`, and restrict the panel size with `min` and `max`.",
    },
    span: 2,
    code: `import { Flex, Splitter, TypographyTitle } from "nui";

<Splitter style={{ height: 200, boxShadow: "0 0 10px rgba(0,0,0,0.1)" }}>
  <Splitter.Panel defaultSize="40%" min="20%" max="70%">
    <Flex justify="center" align="center" style={{ height: "100%" }}>
      <TypographyTitle type="secondary" level={5}>First</TypographyTitle>
    </Flex>
  </Splitter.Panel>
  <Splitter.Panel>
    <Flex justify="center" align="center" style={{ height: "100%" }}>
      <TypographyTitle type="secondary" level={5}>Second</TypographyTitle>
    </Flex>
  </Splitter.Panel>
</Splitter>`,
    render: () => (
      <Splitter style={{ height: 200, ...SHADOW_STYLE }}>
        <Splitter.Panel defaultSize="40%" min="20%" max="70%">
          <PanelLabel text="First" />
        </Splitter.Panel>
        <Splitter.Panel>
          <PanelLabel text="Second" />
        </Splitter.Panel>
      </Splitter>
    ),
  },
  {
    id: "splitter-demo-vertical",
    title: { zh: "垂直", en: "Vertical" },
    description: { zh: "垂直分割面板。", en: "Vertical split panel." },
    span: 2,
    code: `import { Flex, Splitter, TypographyTitle } from "nui";

<Splitter orientation="vertical" style={{ height: 300, boxShadow: "0 0 10px rgba(0,0,0,0.1)" }}>
  <Splitter.Panel>
    <Flex justify="center" align="center" style={{ height: "100%" }}>
      <TypographyTitle type="secondary" level={5}>First</TypographyTitle>
    </Flex>
  </Splitter.Panel>
  <Splitter.Panel>
    <Flex justify="center" align="center" style={{ height: "100%" }}>
      <TypographyTitle type="secondary" level={5}>Second</TypographyTitle>
    </Flex>
  </Splitter.Panel>
</Splitter>`,
    render: () => (
      <Splitter orientation="vertical" style={{ height: 300, ...SHADOW_STYLE }}>
        <Splitter.Panel>
          <PanelLabel text="First" />
        </Splitter.Panel>
        <Splitter.Panel>
          <PanelLabel text="Second" />
        </Splitter.Panel>
      </Splitter>
    ),
  },
  {
    id: "splitter-demo-control",
    title: { zh: "受控模式", en: "Controlled" },
    description: {
      zh: "通过 `size` 和 `onResize` 控制面板大小。",
      en: "Control panel size with `size` and `onResize`.",
    },
    span: 2,
    code: `import { signal } from "nsh";
import { Button, Flex, Splitter, Switch } from "nui";

const sizes = signal<(number | string)[]>(["50%", "50%"]);
const enabled = signal(true);

<Flex vertical gap="medium">
  <Splitter style={{ height: 200 }} onResize={(next) => sizes.set(next)}>
    <Splitter.Panel size={sizes()[0]} resizable={enabled()}>...</Splitter.Panel>
    <Splitter.Panel size={sizes()[1]}>...</Splitter.Panel>
  </Splitter>
  <Flex gap="medium" justify="space-between">
    <Switch checked={enabled()} onChange={(v) => enabled.set(Boolean(v))} checkedChildren="Enabled" unCheckedChildren="Disabled" />
    <Button onClick={() => sizes.set(["50%", "50%"])}>Reset</Button>
  </Flex>
</Flex>`,
    render: () => {
      const sizes = signal<Array<number | string>>(["50%", "50%"]);
      const enabled = signal(true);
      return (
        <Flex vertical gap="medium">
          <Splitter
            style={{ height: 200, ...SHADOW_STYLE }}
            onResize={(next) => sizes.set(next)}
          >
            <Splitter.Panel size={sizes()[0]} resizable={enabled()}>
              <PanelLabel text="First" />
            </Splitter.Panel>
            <Splitter.Panel size={sizes()[1]}>
              <PanelLabel text="Second" />
            </Splitter.Panel>
          </Splitter>
          <Flex gap="medium" justify="space-between">
            <Switch
              checked={enabled()}
              onChange={(v) => enabled.set(Boolean(v))}
              checkedChildren="Enabled"
              unCheckedChildren="Disabled"
            />
            <Button onClick={() => sizes.set(["50%", "50%"])}>Reset</Button>
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "splitter-demo-collapsible",
    title: { zh: "可折叠", en: "Collapsible" },
    description: { zh: "可折叠的面板。", en: "Collapsible panel." },
    span: 2,
    code: `import { signal } from "nsh";
import { Flex, Splitter, Switch } from "nui";

const motion = signal(true);

<Flex vertical gap="medium">
  <Switch checked={motion()} onChange={(v) => motion.set(Boolean(v))} checkedChildren="motion" unCheckedChildren="motion" />
  <Splitter collapsible={{ motion: motion() }} style={{ height: 200 }}>
    <Splitter.Panel collapsible min="20%">First</Splitter.Panel>
    <Splitter.Panel collapsible>Second</Splitter.Panel>
  </Splitter>
  <Splitter collapsible={{ motion: motion() }} orientation="vertical" style={{ height: 300 }}>
    <Splitter.Panel collapsible min="20%">First</Splitter.Panel>
    <Splitter.Panel collapsible>Second</Splitter.Panel>
  </Splitter>
</Flex>`,
    render: () => {
      const motion = signal(true);
      return (
        <Flex vertical gap="medium">
          <Flex gap="medium">
            <Switch
              checked={motion()}
              onChange={(v) => motion.set(Boolean(v))}
              checkedChildren="motion"
              unCheckedChildren="motion"
            />
          </Flex>

          <Splitter collapsible={{ motion: motion() }} style={{ height: 200, ...SHADOW_STYLE }}>
            <Splitter.Panel collapsible min="20%">
              <PanelLabel text="First" />
            </Splitter.Panel>
            <Splitter.Panel collapsible>
              <PanelLabel text="Second" />
            </Splitter.Panel>
          </Splitter>

          <Splitter
            collapsible={{ motion: motion() }}
            orientation="vertical"
            style={{ height: 300, ...SHADOW_STYLE }}
          >
            <Splitter.Panel collapsible min="20%">
              <PanelLabel text="First" />
            </Splitter.Panel>
            <Splitter.Panel collapsible>
              <PanelLabel text="Second" />
            </Splitter.Panel>
          </Splitter>
        </Flex>
      );
    },
  },
  {
    id: "splitter-demo-collapsibleIcon",
    title: { zh: "折叠图标", en: "Collapsible Icon" },
    description: {
      zh: "通过 `showCollapsibleIcon` 控制折叠图标的显示。",
      en: "Control the display of collapsible icon with `showCollapsibleIcon`.",
    },
    span: 2,
    code: `import { signal, Text } from "nsh";
import { Flex, RadioGroup, Splitter } from "nui";

const showIconMode = signal<"auto" | boolean>(true);
const options = [
  { label: "Auto", value: "auto" },
  { label: "True", value: true },
  { label: "False", value: false },
];

<Flex vertical gap={20}>
  <Flex gap={8} align="center">
    <Text>ShowCollapsibleIcon:</Text>
    <RadioGroup
      value={showIconMode()}
      options={options}
      onChange={(v) => showIconMode.set(v as "auto" | boolean)}
    />
  </Flex>
  <Splitter style={{ height: 200 }}>
    <Splitter.Panel collapsible={{ start: true, end: true, showCollapsibleIcon: showIconMode() }} min="20%">First</Splitter.Panel>
    <Splitter.Panel collapsible={{ start: true, end: true, showCollapsibleIcon: showIconMode() }}>Second</Splitter.Panel>
    <Splitter.Panel collapsible={{ start: true, end: true, showCollapsibleIcon: showIconMode() }}>Third</Splitter.Panel>
  </Splitter>
</Flex>`,
    render: () => {
      const { token } = useToken();
      const showIconMode = signal<"auto" | boolean>(true);
      const options = [
        { label: "Auto", value: "auto" },
        { label: "True", value: true },
        { label: "False", value: false },
      ];
      return (
        <Flex vertical gap={20}>
          <Flex gap={8} align="center">
            <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
              ShowCollapsibleIcon:
            </Text>
            <RadioGroup
              value={showIconMode()}
              options={options}
              onChange={(v) => showIconMode.set(v as "auto" | boolean)}
            />
          </Flex>
          <Splitter style={{ height: 200, ...SHADOW_STYLE }}>
            <Splitter.Panel
              collapsible={{ start: true, end: true, showCollapsibleIcon: showIconMode() }}
              min="20%"
            >
              <PanelLabel text="First" />
            </Splitter.Panel>
            <Splitter.Panel
              collapsible={{ start: true, end: true, showCollapsibleIcon: showIconMode() }}
            >
              <PanelLabel text="Second" />
            </Splitter.Panel>
            <Splitter.Panel
              collapsible={{ start: true, end: true, showCollapsibleIcon: showIconMode() }}
            >
              <PanelLabel text="Third" />
            </Splitter.Panel>
          </Splitter>
        </Flex>
      );
    },
  },
  {
    id: "splitter-demo-multiple",
    title: { zh: "多面板", en: "Multiple" },
    description: { zh: "多个面板分割。", en: "Multiple panels split." },
    span: 2,
    code: `import { Splitter } from "nui";

<Splitter style={{ height: 200, boxShadow: "0 0 10px rgba(0,0,0,0.1)" }}>
  <Splitter.Panel collapsible>Panel 1</Splitter.Panel>
  <Splitter.Panel collapsible={{ start: true }}>Panel 2</Splitter.Panel>
  <Splitter.Panel>Panel 3</Splitter.Panel>
</Splitter>`,
    render: () => (
      <Splitter style={{ height: 200, ...SHADOW_STYLE }}>
        <Splitter.Panel collapsible>
          <PanelLabel text="Panel 1" />
        </Splitter.Panel>
        <Splitter.Panel collapsible={{ start: true }}>
          <PanelLabel text="Panel 2" />
        </Splitter.Panel>
        <Splitter.Panel>
          <PanelLabel text="Panel 3" />
        </Splitter.Panel>
      </Splitter>
    ),
  },
  {
    id: "splitter-demo-group",
    title: { zh: "布局组合", en: "Layout Group" },
    description: {
      zh: "嵌套使用 Splitter 实现复杂布局。",
      en: "Nested Splitter for complex layout.",
    },
    span: 2,
    code: `import { Splitter } from "nui";

<Splitter style={{ height: 300, boxShadow: "0 0 10px rgba(0,0,0,0.1)" }}>
  <Splitter.Panel collapsible>Left</Splitter.Panel>
  <Splitter.Panel>
    <Splitter orientation="vertical">
      <Splitter.Panel>Top</Splitter.Panel>
      <Splitter.Panel>Bottom</Splitter.Panel>
    </Splitter>
  </Splitter.Panel>
</Splitter>`,
    render: () => (
      <Splitter style={{ height: 300, ...SHADOW_STYLE }}>
        <Splitter.Panel collapsible>
          <PanelLabel text="Left" />
        </Splitter.Panel>
        <Splitter.Panel>
          <Splitter orientation="vertical">
            <Splitter.Panel>
              <PanelLabel text="Top" />
            </Splitter.Panel>
            <Splitter.Panel>
              <PanelLabel text="Bottom" />
            </Splitter.Panel>
          </Splitter>
        </Splitter.Panel>
      </Splitter>
    ),
  },
  {
    id: "splitter-demo-size-mix",
    title: { zh: "尺寸混合", en: "Size Mix" },
    description: {
      zh: "混合使用像素和百分比来设置面板大小。",
      en: "Mix using pixels and percentages to set panel size.",
    },
    span: 2,
    code: `import { computed, signal } from "nsh";
import { RadioButton, RadioGroup, Splitter } from "nui";

const sizeBucket = signal(1);
const buckets = computed(() => (sizeBucket() === 1 ? SIZE_BUCKETS_1 : SIZE_BUCKETS_2));

<>
  <RadioGroup optionType="button" value={sizeBucket()} onChange={(v) => sizeBucket.set(Number(v))}>
    <RadioButton value={1}>Size Bucket 1</RadioButton>
    <RadioButton value={2}>Size Bucket 2</RadioButton>
  </RadioGroup>
  <Splitter style={{ height: 300 }}>
    <Splitter.Panel defaultSize={buckets()[0]!.defaultSize} min={buckets()[0]!.min} max={buckets()[0]!.max}>First</Splitter.Panel>
    <Splitter.Panel min={buckets()[1]!.min} max={buckets()[1]!.max}>Second</Splitter.Panel>
    <Splitter.Panel min={buckets()[2]!.min}>Third</Splitter.Panel>
  </Splitter>
</>`,
    render: () => {
      const sizeBucket = signal(1);
      const buckets = computed(() => (sizeBucket() === 1 ? SIZE_BUCKETS_1 : SIZE_BUCKETS_2));

      const renderSplitter = () => (
        <Splitter style={{ height: 300, ...SHADOW_STYLE }}>
          <Splitter.Panel
            defaultSize={buckets()[0]?.defaultSize}
            min={buckets()[0]?.min}
            max={buckets()[0]?.max}
          >
            <PanelLabel text="First" />
          </Splitter.Panel>
          <Splitter.Panel min={buckets()[1]?.min} max={buckets()[1]?.max}>
            <PanelLabel text="Second" />
          </Splitter.Panel>
          <Splitter.Panel min={buckets()[2]?.min}>
            <PanelLabel text="Third" />
          </Splitter.Panel>
        </Splitter>
      );

      return (
        <Flex vertical gap={16}>
          <RadioGroup
            optionType="button"
            value={sizeBucket()}
            onChange={(v) => sizeBucket.set(Number(v))}
          >
            <RadioButton value={1}>Size Bucket 1</RadioButton>
            <RadioButton value={2}>Size Bucket 2</RadioButton>
          </RadioGroup>
          <If when={sizeBucket() === 1} else={renderSplitter()}>
            {() => renderSplitter()}
          </If>
        </Flex>
      );
    },
  },
  {
    id: "splitter-demo-lazy",
    title: { zh: "延迟渲染", en: "Lazy" },
    description: {
      zh: "延迟渲染模式，只有在鼠标移动时才会更新面板大小。适用于大型页面，避免频繁重渲染导致卡顿。",
      en: "Lazy rendering mode, only updates panel size when mouse moves. Suitable for large pages to avoid frequent re-rendering causing lag.",
    },
    span: 2,
    code: `import { Space, Splitter } from "nui";

<Space vertical style={{ width: "100%" }}>
  <Splitter lazy style={{ height: 200 }}>
    <Splitter.Panel defaultSize="40%" min="20%" max="70%">First</Splitter.Panel>
    <Splitter.Panel>Second</Splitter.Panel>
  </Splitter>
  <Splitter lazy orientation="vertical" style={{ height: 200 }}>
    <Splitter.Panel defaultSize="40%" min="30%" max="70%">First</Splitter.Panel>
    <Splitter.Panel>Second</Splitter.Panel>
  </Splitter>
</Space>`,
    render: () => (
      <Space vertical style={{ width: "100%" }}>
        <Splitter lazy style={{ height: 200, ...SHADOW_STYLE }}>
          <Splitter.Panel defaultSize="40%" min="20%" max="70%">
            <PanelLabel text="First" />
          </Splitter.Panel>
          <Splitter.Panel>
            <PanelLabel text="Second" />
          </Splitter.Panel>
        </Splitter>
        <Splitter lazy orientation="vertical" style={{ height: 200, ...SHADOW_STYLE }}>
          <Splitter.Panel defaultSize="40%" min="30%" max="70%">
            <PanelLabel text="First" />
          </Splitter.Panel>
          <Splitter.Panel>
            <PanelLabel text="Second" />
          </Splitter.Panel>
        </Splitter>
      </Space>
    ),
  },
  {
    id: "splitter-demo-reset",
    title: { zh: "双击重置", en: "Double-clicked reset" },
    description: {
      zh: "双击拖拽条 Splitter.Panel 重置为默认大小。",
      en: "Double-click the dragger to reset the Splitter.Panel to its default size.",
    },
    span: 2,
    code: `import { signal } from "nsh";
import { Splitter } from "nui";

const defaultSizes = ["30%", "40%", "30%"];
const sizes = signal<(number | string)[]>([...defaultSizes]);

<Splitter
  style={{ height: 200 }}
  onResize={(next) => sizes.set(next)}
  onDraggerDoubleClick={() => sizes.set([...defaultSizes])}
>
  <Splitter.Panel size={sizes()[0]}>Panel 1</Splitter.Panel>
  <Splitter.Panel size={sizes()[1]}>Panel 2</Splitter.Panel>
  <Splitter.Panel size={sizes()[2]}>Panel 3</Splitter.Panel>
</Splitter>`,
    render: () => {
      const defaultSizes = ["30%", "40%", "30%"];
      const sizes = signal<Array<number | string>>([...defaultSizes]);
      return (
        <Splitter
          style={{ height: 200, ...SHADOW_STYLE }}
          onResize={(next) => sizes.set(next)}
          onDraggerDoubleClick={() => sizes.set([...defaultSizes])}
        >
          <Splitter.Panel size={sizes()[0]}>
            <PanelLabel text="Panel 1" />
          </Splitter.Panel>
          <Splitter.Panel size={sizes()[1]}>
            <PanelLabel text="Panel 2" />
          </Splitter.Panel>
          <Splitter.Panel size={sizes()[2]}>
            <PanelLabel text="Panel 3" />
          </Splitter.Panel>
        </Splitter>
      );
    },
  },
  {
    id: "splitter-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "自定义语义化结构的样式和类名。支持对象和函数两种形式。",
      en: "Customize semantic structure styles and class names. Supports both object and function forms.",
    },
    span: 2,
    code: `import { Flex, Splitter, type SplitterProps } from "nui";

const stylesObject: SplitterProps["styles"] = {
  root: { backgroundColor: "#fffbe6" },
  dragger: { backgroundColor: "rgba(194,223,252,0.4)" },
};
const stylesFn: SplitterProps["styles"] = ({ props }) =>
  props.orientation === "horizontal"
    ? { root: { borderWidth: 2, borderStyle: "dashed", marginBottom: 10 } }
    : {};

<Flex vertical gap="large">
  <Splitter style={{ height: 200 }} rootClass="shadow-secondary" styles={stylesObject}>...</Splitter>
  <Splitter style={{ height: 200 }} rootClass="shadow-secondary" styles={stylesFn}>...</Splitter>
</Flex>`,
    render: () => {
      const stylesObject: SplitterProps["styles"] = {
        root: { backgroundColor: "#fffbe6" },
        dragger: { backgroundColor: "rgba(194,223,252,0.4)" },
      };
      const stylesFn: SplitterProps["styles"] = ({ props }) => {
        if ((props.orientation ?? "horizontal") === "horizontal") {
          return {
            root: {
              borderWidth: 2,
              borderStyle: "dashed",
              borderColor: "#d9d9d9",
              marginBottom: 10,
            },
          };
        }
        return {};
      };

      return (
        <Flex vertical gap="large">
          <Splitter
            style={{ height: 200, ...SHADOW_SECONDARY_STYLE }}
            rootClass="shadow-secondary"
            styles={stylesObject}
          >
            <Splitter.Panel>
              <PanelLabel text="First" color="#000000" />
            </Splitter.Panel>
            <Splitter.Panel>
              <PanelLabel text="Second" color="#000000" />
            </Splitter.Panel>
          </Splitter>
          <Splitter
            style={{ height: 200, ...SHADOW_SECONDARY_STYLE }}
            rootClass="shadow-secondary"
            styles={stylesFn}
          >
            <Splitter.Panel>
              <PanelLabel text="First" />
            </Splitter.Panel>
            <Splitter.Panel>
              <PanelLabel text="Second" />
            </Splitter.Panel>
          </Splitter>
        </Flex>
      );
    },
  },
];
