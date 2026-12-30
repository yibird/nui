import { computed, signal, Text, View } from "nsh";
import {
  Checkbox,
  Col,
  Flex,
  Icon,
  InputNumber,
  Row,
  Slider,
  Space,
  Switch,
  useToken,
  type SliderMarks,
  type SliderProps,
  type SliderValue,
} from "nui";
import type { DemoItemSpec } from "../../types";

const FROWN_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 16s-1.5-2-4-2-4 2-4 2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`;

function getGradientColor(percentage: number): string {
  const startColor = [135, 208, 104];
  const endColor = [255, 204, 199];
  const midColor = startColor.map((start, i) => {
    const end = endColor[i]!;
    const delta = end - start;
    return (start + delta * percentage).toFixed(0);
  });
  return `rgb(${midColor.join(",")})`;
}

const TEMP_MARKS: SliderMarks = {
  0: "0°C",
  26: "26°C",
  37: "37°C",
  100: {
    label: <Text style={{ color: "#f50", fontWeight: "700" }}>100°C</Text>,
  },
};

export const SLIDER_DEMOS: DemoItemSpec[] = [
  {
    id: "slider-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "基本滑动条。当 `range` 为 `true` 时，渲染为双滑块。当 `disabled` 为 `true` 时，滑块处于不可用状态。",
      en: "Basic slider. When `range` is `true`, display as dual thumb mode. When `disable` is `true`, the slider will not be interactable.",
    },
    code: `import { signal, Text } from "nsh";
import { Flex, Slider, Space, Switch } from "nui";

const disabled = signal(false);
const value = signal(30);
const valueRange = signal<number[]>([20, 50]);

<Space vertical style={{ width: "100%" }}>
  <Slider
    value={value()}
    disabled={disabled()}
    onChange={(v) => { if (typeof v === "number") value.set(v); }}
  />
  <Slider
    value={valueRange()}
    range
    disabled={disabled()}
    onChange={(v) => { if (Array.isArray(v)) valueRange.set(v); }}
  />
  <Flex gap={8} align="center">
    <Text>Disabled:</Text>
    <Switch checked={disabled()} size="small" onChange={(v) => disabled.set(Boolean(v))} />
  </Flex>
</Space>`,
    render: () => {
      const disabled = signal(false);
      const value = signal(30);
      const valueRange = signal<number[]>([20, 50]);
      return (
        <Space vertical style={{ width: "100%" }}>
          <Slider
            value={value()}
            disabled={disabled()}
            onChange={(v) => {
              if (typeof v === "number") value.set(v);
            }}
          />
          <Slider
            value={valueRange()}
            range
            disabled={disabled()}
            onChange={(v) => {
              if (Array.isArray(v)) valueRange.set(v);
            }}
          />
          <Flex gap={8} align="center">
            <Text>Disabled:</Text>
            <Switch
              checked={disabled()}
              size="small"
              onChange={(v) => disabled.set(Boolean(v))}
            />
          </Flex>
        </Space>
      );
    },
  },
  {
    id: "slider-demo-input-number",
    title: {
      zh: "带输入框的滑块",
      en: "Slider with InputNumber",
    },
    description: {
      zh: "和 [数字输入框](/components/input-number) 组件保持同步。",
      en: "Synchronize with [InputNumber](/components/input-number) component.",
    },
    code: `import { signal } from "nsh";
import { Col, InputNumber, Row, Slider, Space } from "nui";

const inputValue = signal(1);
const inputValueDecimal = signal(0);

<Space style={{ width: "100%" }} vertical>
  <Row align="middle">
    <Col span={12}>
      <Slider
        value={inputValue()}
        min={1}
        max={20}
        onChange={(v) => { if (typeof v === "number") inputValue.set(v); }}
      />
    </Col>
    <Col span={4}>
      <InputNumber
        value={inputValue()}
        min={1}
        max={20}
        style={{ marginHorizontal: 16 }}
        onChange={(v) => { if (typeof v === "number") inputValue.set(v); }}
      />
    </Col>
  </Row>
  <Row align="middle">
    <Col span={12}>
      <Slider
        value={inputValueDecimal()}
        min={0}
        max={1}
        step={0.01}
        onChange={(v) => { if (typeof v === "number") inputValueDecimal.set(v); }}
      />
    </Col>
    <Col span={4}>
      <InputNumber
        value={inputValueDecimal()}
        min={0}
        max={1}
        step={0.01}
        style={{ marginHorizontal: 16 }}
        onChange={(v) => { if (typeof v === "number") inputValueDecimal.set(v); }}
      />
    </Col>
  </Row>
</Space>`,
    render: () => {
      const inputValue = signal(1);
      const inputValueDecimal = signal(0);
      return (
        <Space style={{ width: "100%" }} vertical>
          <Row align="middle">
            <Col span={12}>
              <Slider
                value={inputValue()}
                min={1}
                max={20}
                onChange={(v) => {
                  if (typeof v === "number") inputValue.set(v);
                }}
              />
            </Col>
            <Col span={4}>
              <InputNumber
                value={inputValue()}
                min={1}
                max={20}
                style={{ marginHorizontal: 16 }}
                onChange={(v) => {
                  if (typeof v === "number") inputValue.set(v);
                }}
              />
            </Col>
          </Row>
          <Row align="middle">
            <Col span={12}>
              <Slider
                value={inputValueDecimal()}
                min={0}
                max={1}
                step={0.01}
                onChange={(v) => {
                  if (typeof v === "number") inputValueDecimal.set(v);
                }}
              />
            </Col>
            <Col span={4}>
              <InputNumber
                value={inputValueDecimal()}
                min={0}
                max={1}
                step={0.01}
                style={{ marginHorizontal: 16 }}
                onChange={(v) => {
                  if (typeof v === "number") inputValueDecimal.set(v);
                }}
              />
            </Col>
          </Row>
        </Space>
      );
    },
  },
  {
    id: "slider-demo-icon-slider",
    title: {
      zh: "带 icon 的滑块",
      en: "Slider with icon",
    },
    description: {
      zh: "滑块左右可以设置图标来表达业务含义。",
      en: "You can add an icon beside the slider to make it meaningful.",
    },
    code: `import { computed, signal, View } from "nsh";
import { Icon, Slider, useToken } from "nui";

const min = 0;
const max = 20;
const value = signal(0);
const { token } = useToken();

const mid = computed(() => Number(((max - min) / 2).toFixed(5)));
const preColor = () => (value() >= mid() ? token().colorTextQuaternary : token().colorTextTertiary);
const nextColor = () => (value() >= mid() ? token().colorTextTertiary : token().colorTextQuaternary);

<View style={{ position: "relative", paddingHorizontal: 30, justifyContent: "center" }}>
  <View style={{ position: "absolute", left: 0 }}>
    <Icon svg={FROWN_SVG} size={16} color={preColor()} />
  </View>
  <Slider
    value={value()}
    min={min}
    max={max}
    onChange={(v) => { if (typeof v === "number") value.set(v); }}
  />
  <View style={{ position: "absolute", right: 0 }}>
    <Icon name="smile" size={16} color={nextColor()} />
  </View>
</View>`,
    render: () => {
      const { token } = useToken();
      const min = 0;
      const max = 20;
      const value = signal(0);
      const mid = computed(() => Number(((max - min) / 2).toFixed(5)));
      const preColor = () =>
        value() >= mid() ? token().colorTextQuaternary : token().colorTextTertiary;
      const nextColor = () =>
        value() >= mid() ? token().colorTextTertiary : token().colorTextQuaternary;
      return (
        <View style={{ position: "relative", paddingHorizontal: 30, justifyContent: "center" }}>
          <View style={{ position: "absolute", left: 0 }}>
            <Icon svg={FROWN_SVG} size={16} color={preColor()} />
          </View>
          <Slider
            value={value()}
            min={min}
            max={max}
            onChange={(v) => {
              if (typeof v === "number") value.set(v);
            }}
          />
          <View style={{ position: "absolute", right: 0 }}>
            <Icon name="smile" size={16} color={nextColor()} />
          </View>
        </View>
      );
    },
  },
  {
    id: "slider-demo-tip-formatter",
    title: {
      zh: "自定义提示",
      en: "Customize tooltip",
    },
    description: {
      zh: "使用 `tooltip.formatter` 可以格式化 `Tooltip` 的内容，设置 `tooltip.formatter={null}`，则隐藏 `Tooltip`。",
      en: "Use `tooltip.formatter` to format content of `Tooltip`. If `tooltip.formatter` is null, hide it.",
    },
    code: `import { signal } from "nsh";
import { Slider, Space } from "nui";

const value = signal(30);
const value2 = signal(30);
const formatter = (val?: number) => \`\${val}%\`;

<Space vertical style={{ width: "100%" }}>
  <Slider
    value={value()}
    tooltip={{ formatter }}
    onChange={(v) => { if (typeof v === "number") value.set(v); }}
  />
  <Slider
    value={value2()}
    tooltip={{ formatter: null }}
    onChange={(v) => { if (typeof v === "number") value2.set(v); }}
  />
</Space>`,
    render: () => {
      const value = signal(30);
      const value2 = signal(30);
      const formatter = (val?: number) => `${val}%`;
      return (
        <Space vertical style={{ width: "100%" }}>
          <Slider
            value={value()}
            tooltip={{ formatter }}
            onChange={(v) => {
              if (typeof v === "number") value.set(v);
            }}
          />
          <Slider
            value={value2()}
            tooltip={{ formatter: null }}
            onChange={(v) => {
              if (typeof v === "number") value2.set(v);
            }}
          />
        </Space>
      );
    },
  },
  {
    id: "slider-demo-event",
    title: {
      zh: "事件",
      en: "Event",
    },
    description: {
      zh: "当 Slider 的值发生改变时，会触发 `onChange` 事件，并把改变后的值作为参数传入。在 `mouseup` 或者 `keyup` 时，会触发 `onChangeComplete` 事件，并把当前值作为参数传入。",
      en: "The `onChange` callback function will fire when the user changes the slider's value. The `onChangeComplete` callback function will fire when `mouseup` or `keyup` fired.",
    },
    code: `import { signal } from "nsh";
import { Slider, Space, type SliderValue } from "nui";

const value = signal(30);
const valueRange = signal<number[]>([20, 50]);

const onChange = (val: SliderValue) => {
  console.log("onChange: ", val);
};

const onChangeComplete = (val: SliderValue) => {
  console.log("onChangeComplete: ", val);
};

<Space vertical style={{ width: "100%" }}>
  <Slider
    value={value()}
    onChange={(v) => { if (typeof v === "number") value.set(v); onChange(v); }}
    onChangeComplete={onChangeComplete}
  />
  <Slider
    value={valueRange()}
    range
    step={10}
    onChange={(v) => { if (Array.isArray(v)) valueRange.set(v); onChange(v); }}
    onChangeComplete={onChangeComplete}
  />
</Space>`,
    render: () => {
      const value = signal(30);
      const valueRange = signal<number[]>([20, 50]);
      const onChange = (val: SliderValue) => {
        console.log("onChange: ", val);
      };
      const onChangeComplete = (val: SliderValue) => {
        console.log("onChangeComplete: ", val);
      };
      return (
        <Space vertical style={{ width: "100%" }}>
          <Slider
            value={value()}
            onChange={(v) => {
              if (typeof v === "number") value.set(v);
              onChange(v);
            }}
            onChangeComplete={onChangeComplete}
          />
          <Slider
            value={valueRange()}
            range
            step={10}
            onChange={(v) => {
              if (Array.isArray(v)) valueRange.set(v);
              onChange(v);
            }}
            onChangeComplete={onChangeComplete}
          />
        </Space>
      );
    },
  },
  {
    id: "slider-demo-mark",
    title: {
      zh: "带标签的滑块",
      en: "Graduated slider",
    },
    description: {
      zh: "使用 `marks` 属性标注分段式滑块，使用 `value` / `defaultValue` 指定滑块位置。当 `included=false` 时，表明不同标记间为并列关系。当 `step=null` 时，Slider 的可选值仅有 `marks` 标出来的部分。",
      en: "Using `marks` property to mark a graduated slider, use `value` or `defaultValue` to specify the position of thumb. When `included` is false, means that different thumbs are coordinative. when `step` is null, users can only slide the thumbs onto marks.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Slider, type SliderMarks } from "nui";

const marks: SliderMarks = {
  0: "0°C",
  26: "26°C",
  37: "37°C",
  100: {
    label: <Text style={{ color: "#f50", fontWeight: "700" }}>100°C</Text>,
  },
};

const value1 = signal(37);
const value2 = signal<number[]>([26, 37]);
const value3 = signal(37);
const value4 = signal(37);
const value5 = signal(37);

<View style={{ paddingRight: 16 }}>
  <Text style={{ fontWeight: "600", marginBottom: 16 }}>included=true</Text>
  <Slider value={value1()} marks={marks} style={{ marginBottom: 20 }} onChange={(v) => { if (typeof v === "number") value1.set(v); }} />
  <Slider value={value2()} range marks={marks} style={{ marginBottom: 20 }} onChange={(v) => { if (Array.isArray(v)) value2.set(v); }} />

  <Text style={{ fontWeight: "600", marginBottom: 16 }}>included=false</Text>
  <Slider value={value3()} marks={marks} included={false} style={{ marginBottom: 20 }} onChange={(v) => { if (typeof v === "number") value3.set(v); }} />

  <Text style={{ fontWeight: "600", marginBottom: 16 }}>marks & step</Text>
  <Slider value={value4()} marks={marks} step={10} style={{ marginBottom: 20 }} onChange={(v) => { if (typeof v === "number") value4.set(v); }} />

  <Text style={{ fontWeight: "600", marginBottom: 16 }}>step=null</Text>
  <Slider value={value5()} marks={marks} step={null} onChange={(v) => { if (typeof v === "number") value5.set(v); }} />
</View>`,
    render: () => {
      const value1 = signal(37);
      const value2 = signal<number[]>([26, 37]);
      const value3 = signal(37);
      const value4 = signal(37);
      const value5 = signal(37);
      return (
        <View style={{ paddingRight: 16 }}>
          <Text style={{ fontWeight: "600", marginBottom: 16 }}>included=true</Text>
          <Slider
            value={value1()}
            marks={TEMP_MARKS}
            style={{ marginBottom: 20 }}
            onChange={(v) => {
              if (typeof v === "number") value1.set(v);
            }}
          />
          <Slider
            value={value2()}
            range
            marks={TEMP_MARKS}
            style={{ marginBottom: 20 }}
            onChange={(v) => {
              if (Array.isArray(v)) value2.set(v);
            }}
          />

          <Text style={{ fontWeight: "600", marginBottom: 16 }}>included=false</Text>
          <Slider
            value={value3()}
            marks={TEMP_MARKS}
            included={false}
            style={{ marginBottom: 20 }}
            onChange={(v) => {
              if (typeof v === "number") value3.set(v);
            }}
          />

          <Text style={{ fontWeight: "600", marginBottom: 16 }}>marks & step</Text>
          <Slider
            value={value4()}
            marks={TEMP_MARKS}
            step={10}
            style={{ marginBottom: 20 }}
            onChange={(v) => {
              if (typeof v === "number") value4.set(v);
            }}
          />

          <Text style={{ fontWeight: "600", marginBottom: 16 }}>step=null</Text>
          <Slider
            value={value5()}
            marks={TEMP_MARKS}
            step={null}
            onChange={(v) => {
              if (typeof v === "number") value5.set(v);
            }}
          />
        </View>
      );
    },
  },
  {
    id: "slider-demo-vertical",
    title: {
      zh: "垂直",
      en: "Vertical",
    },
    description: {
      zh: "垂直方向的 Slider。",
      en: "The vertical Slider.",
    },
    code: `import { signal, View } from "nsh";
import { Slider } from "nui";

const value = signal(30);
const valueRange = signal<number[]>([20, 50]);
const valueMarks = signal<number[]>([26, 37]);

<View style={{ flexDirection: "row", alignItems: "flex-start" }}>
  <View style={{ height: 300, marginLeft: 32 }}>
    <Slider value={value()} vertical style={{ height: 300 }} onChange={(v) => { if (typeof v === "number") value.set(v); }} />
  </View>
  <View style={{ height: 300, marginLeft: 70 }}>
    <Slider value={valueRange()} vertical range step={10} style={{ height: 300 }} onChange={(v) => { if (Array.isArray(v)) valueRange.set(v); }} />
  </View>
  <View style={{ height: 300, marginLeft: 70 }}>
    <Slider value={valueMarks()} vertical range marks={TEMP_MARKS} style={{ height: 300 }} onChange={(v) => { if (Array.isArray(v)) valueMarks.set(v); }} />
  </View>
</View>`,
    render: () => {
      const value = signal(30);
      const valueRange = signal<number[]>([20, 50]);
      const valueMarks = signal<number[]>([26, 37]);
      return (
        <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
          <View style={{ height: 300, marginLeft: 32 }}>
            <Slider
              value={value()}
              vertical
              style={{ height: 300 }}
              onChange={(v) => {
                if (typeof v === "number") value.set(v);
              }}
            />
          </View>
          <View style={{ height: 300, marginLeft: 70 }}>
            <Slider
              value={valueRange()}
              vertical
              range
              step={10}
              style={{ height: 300 }}
              onChange={(v) => {
                if (Array.isArray(v)) valueRange.set(v);
              }}
            />
          </View>
          <View style={{ height: 300, marginLeft: 70 }}>
            <Slider
              value={valueMarks()}
              vertical
              range
              marks={TEMP_MARKS}
              style={{ height: 300 }}
              onChange={(v) => {
                if (Array.isArray(v)) valueMarks.set(v);
              }}
            />
          </View>
        </View>
      );
    },
  },
  {
    id: "slider-demo-show-tooltip",
    title: {
      zh: "控制 ToolTip 的显示",
      en: "Control ToolTip",
    },
    description: {
      zh: "当 `tooltip.open` 为 `true` 时，将始终显示 ToolTip；反之则始终不显示，即使在拖动、移入时也是如此。",
      en: "When `tooltip.open` is `true`, ToolTip will always show, if set to `false` the ToolTip will not show, even if dragging or hovering.",
    },
    code: `import { signal, View } from "nsh";
import { Slider } from "nui";

const value = signal(30);

<View style={{ paddingTop: 28 }}>
  <Slider
    value={value()}
    tooltip={{ open: true }}
    onChange={(v) => { if (typeof v === "number") value.set(v); }}
  />
</View>`,
    render: () => {
      const value = signal(30);
      return (
        <View style={{ paddingTop: 28 }}>
          <Slider
            value={value()}
            tooltip={{ open: true }}
            onChange={(v) => {
              if (typeof v === "number") value.set(v);
            }}
          />
        </View>
      );
    },
  },
  {
    id: "slider-demo-reverse",
    title: {
      zh: "反向",
      en: "Reverse",
    },
    description: {
      zh: "设置 `reverse` 可以将滑动条置反。",
      en: "Using `reverse` to render slider reversely.",
    },
    code: `import { signal, Text } from "nsh";
import { Flex, Slider, Space, Switch } from "nui";

const reverse = signal(true);
const value = signal(30);
const valueRange = signal<number[]>([20, 50]);

<Space vertical style={{ width: "100%" }}>
  <Slider
    value={value()}
    reverse={reverse()}
    onChange={(v) => { if (typeof v === "number") value.set(v); }}
  />
  <Slider
    value={valueRange()}
    range
    reverse={reverse()}
    onChange={(v) => { if (Array.isArray(v)) valueRange.set(v); }}
  />
  <Flex gap={8} align="center">
    <Text>Reversed:</Text>
    <Switch checked={reverse()} size="small" onChange={(v) => reverse.set(Boolean(v))} />
  </Flex>
</Space>`,
    render: () => {
      const reverse = signal(true);
      const value = signal(30);
      const valueRange = signal<number[]>([20, 50]);
      return (
        <Space vertical style={{ width: "100%" }}>
          <Slider
            value={value()}
            reverse={reverse()}
            onChange={(v) => {
              if (typeof v === "number") value.set(v);
            }}
          />
          <Slider
            value={valueRange()}
            range
            reverse={reverse()}
            onChange={(v) => {
              if (Array.isArray(v)) valueRange.set(v);
            }}
          />
          <Flex gap={8} align="center">
            <Text>Reversed:</Text>
            <Switch
              checked={reverse()}
              size="small"
              onChange={(v) => reverse.set(Boolean(v))}
            />
          </Flex>
        </Space>
      );
    },
  },
  {
    id: "slider-demo-draggableTrack",
    title: {
      zh: "范围可拖拽",
      en: "Draggable Track",
    },
    description: {
      zh: "可以设置 `range.draggableTrack`，使得范围刻度整体可拖拽。",
      en: "Make range track draggable by setting `range.draggableTrack`.",
    },
    code: `import { signal } from "nsh";
import { Slider } from "nui";

const value = signal<number[]>([20, 50]);

<Slider
  value={value()}
  range={{ draggableTrack: true }}
  onChange={(v) => { if (Array.isArray(v)) value.set(v); }}
/>`,
    render: () => {
      const value = signal<number[]>([20, 50]);
      return (
        <Slider
          value={value()}
          range={{ draggableTrack: true }}
          onChange={(v) => {
            if (Array.isArray(v)) value.set(v);
          }}
        />
      );
    },
  },
  {
    id: "slider-demo-multiple",
    title: {
      zh: "多点组合",
      en: "Multiple Handles",
    },
    description: {
      zh: "范围多个点组合。",
      en: "Multiple handles combination.",
    },
    code: `import { signal } from "nsh";
import { Slider } from "nui";

const value = signal<number[]>([0, 10, 20]);

<Slider
  value={value()}
  range
  styles={() => {
    const arr = value();
    const first = arr[0] ?? 0;
    const last = arr[arr.length - 1] ?? 0;
    return {
      track: { backgroundColor: "transparent" },
      tracks: {
        backgroundImage: \`linear-gradient(to right, \${getGradientColor(first / 100)} 0%, \${getGradientColor(last / 100)} 100%)\`,
      },
    };
  }}
  onChange={(v) => { if (Array.isArray(v)) value.set(v); }}
/>`,
    render: () => {
      const value = signal<number[]>([0, 10, 20]);
      return (
        <Slider
          value={value()}
          range
          styles={() => {
            const arr = value();
            const first = arr[0] ?? 0;
            const last = arr[arr.length - 1] ?? 0;
            return {
              track: {
                backgroundColor: "transparent",
              },
              tracks: {
                backgroundImage: `linear-gradient(to right, ${getGradientColor(first / 100)} 0%, ${getGradientColor(last / 100)} 100%)`,
              },
            };
          }}
          onChange={(v) => {
            if (Array.isArray(v)) value.set(v);
          }}
        />
      );
    },
  },
  {
    id: "slider-demo-editable",
    title: {
      zh: "动态增减节点",
      en: "Dynamic edit nodes",
    },
    description: {
      zh: "点击添加节点，拖出或者按键删除节点。",
      en: "Click to add a node, drag out or press the key to delete the node.",
    },
    code: `import { signal } from "nsh";
import { Slider } from "nui";

const value = signal<number[]>([20, 80]);

<Slider
  value={value()}
  range={{ editable: true, minCount: 1, maxCount: 5 }}
  onChange={(v) => { if (Array.isArray(v)) value.set(v); }}
/>`,
    render: () => {
      const value = signal<number[]>([20, 80]);
      return (
        <Slider
          value={value()}
          range={{ editable: true, minCount: 1, maxCount: 5 }}
          onChange={(v) => {
            if (Array.isArray(v)) value.set(v);
          }}
        />
      );
    },
  },
  {
    id: "slider-demo-disabled-handle",
    title: {
      zh: "单独禁用滑块",
      en: "Disable specific handles",
    },
    description: {
      zh: "在 Range 模式下，`disabled` 可以传入一个布尔数组来单独禁用某个滑块。",
      en: "In Range mode, `disabled` accepts a boolean array to disable specific handles individually.",
    },
    code: `import { signal, View } from "nsh";
import { Checkbox, Flex, Slider } from "nui";

const value = signal<number[]>([20, 50, 80]);
const disabled = signal<boolean[]>([false, false, false]);
const handleOptions = [
  { key: "start", label: "Disabled Handle 1" },
  { key: "middle", label: "Disabled Handle 2" },
  { key: "end", label: "Disabled Handle 3" },
];

<View>
  <Slider
    value={value()}
    range={{ draggableTrack: true, minCount: 2, maxCount: 5 }}
    disabled={disabled()}
    onChange={(v) => { if (Array.isArray(v)) value.set(v); }}
  />
  <Flex gap="small" align="center" justify="flex-start" wrap style={{ marginTop: 16 }}>
    {handleOptions.map((handle, index) => (
      <Checkbox
        checked={disabled()[index]}
        onChange={(e) =>
          disabled.update((prev) => prev.map((item, i) => (i === index ? e.checked : item)))
        }
      >
        {handle.label}
      </Checkbox>
    ))}
  </Flex>
</View>`,
    render: () => {
      const value = signal<number[]>([20, 50, 80]);
      const disabled = signal<boolean[]>([false, false, false]);
      const handleOptions = [
        { key: "start", label: "Disabled Handle 1" },
        { key: "middle", label: "Disabled Handle 2" },
        { key: "end", label: "Disabled Handle 3" },
      ];
      return (
        <View>
          <Slider
            value={value()}
            range={{ draggableTrack: true, minCount: 2, maxCount: 5 }}
            disabled={disabled()}
            onChange={(v) => {
              if (Array.isArray(v)) value.set(v);
            }}
          />
          <Flex gap="small" align="center" justify="flex-start" wrap style={{ marginTop: 16 }}>
            {handleOptions.map((handle, index) => (
              <Checkbox
                checked={disabled()[index]}
                onChange={(e) =>
                  disabled.update((prev) =>
                    prev.map((item, i) => (i === index ? e.checked : item)),
                  )
                }
              >
                {handle.label}
              </Checkbox>
            ))}
          </Flex>
        </View>
      );
    },
  },
  {
    id: "slider-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Customize Semantic Elements",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Sliders 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Sliders by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { signal } from "nsh";
import { Flex, Slider, type SliderProps } from "nui";

const value = signal(30);
const valueVertical = signal(30);

const stylesObject: SliderProps["styles"] = {
  track: { backgroundImage: "linear-gradient(180deg, #91caff, #1677ff)" },
  handle: { borderColor: "#1677ff", boxShadow: "0 2px 8px #1677ff" },
};

const stylesFn: SliderProps["styles"] = ({ props }) => {
  if (props.orientation === "vertical") {
    return {
      root: { height: 300 },
      track: { backgroundImage: "linear-gradient(180deg, #722cc0, #722ed1)" },
      handle: { borderColor: "#722ed1", boxShadow: "0 2px 8px #722ed1" },
    };
  }
  return {};
};

<Flex vertical gap="medium">
  <Slider
    value={value()}
    style={{ width: 300 }}
    styles={stylesObject}
    onChange={(v) => { if (typeof v === "number") value.set(v); }}
  />
  <Slider
    value={valueVertical()}
    style={{ width: 100 }}
    orientation="vertical"
    reverse
    styles={stylesFn}
    onChange={(v) => { if (typeof v === "number") valueVertical.set(v); }}
  />
</Flex>`,
    render: () => {
      const value = signal(30);
      const valueVertical = signal(30);
      const stylesObject: SliderProps["styles"] = {
        track: { backgroundImage: "linear-gradient(180deg, #91caff, #1677ff)" },
        handle: { borderColor: "#1677ff", boxShadow: "0 2px 8px #1677ff" },
      };
      const stylesFn: SliderProps["styles"] = ({ props }) => {
        if (props.orientation === "vertical") {
          return {
            root: { height: 300 },
            track: { backgroundImage: "linear-gradient(180deg, #722cc0, #722ed1)" },
            handle: { borderColor: "#722ed1", boxShadow: "0 2px 8px #722ed1" },
          };
        }
        return {};
      };
      return (
        <Flex vertical gap="medium">
          <Slider
            value={value()}
            style={{ width: 300 }}
            styles={stylesObject}
            onChange={(v) => {
              if (typeof v === "number") value.set(v);
            }}
          />
          <Slider
            value={valueVertical()}
            style={{ width: 100 }}
            orientation="vertical"
            reverse
            styles={stylesFn}
            onChange={(v) => {
              if (typeof v === "number") valueVertical.set(v);
            }}
          />
        </Flex>
      );
    },
  },
];
