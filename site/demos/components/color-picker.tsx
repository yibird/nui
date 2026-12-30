import { computed, signal, Text, View } from "nsh";
import {
  AggregationColor,
  Button,
  Col,
  ColorPicker,
  Divider,
  generateAntdPalette,
  Icon,
  Row,
  Space,
  useToken,
  type ColorFormatType,
  type ColorPickerProps,
  type ColorPresetItem,
  type ColorValueType,
  type GradientColorStop,
} from "nui";
import type { DemoItemSpec } from "../../types";

const DEFAULT_GRADIENT: GradientColorStop[] = [
  { color: "rgb(16, 142, 233)", percent: 0 },
  { color: "rgb(135, 208, 104)", percent: 100 },
];

export const COLOR_PICKER_DEMOS: DemoItemSpec[] = [
  {
    id: "color-picker-demo-basic",
    title: { zh: "基本使用", en: "Basic Usage" },
    description: { zh: "最简单的使用方法。", en: "Basic Usage." },
    code: `import { ColorPicker } from "nui";

<ColorPicker defaultValue="#1677ff" />`,
    render: () => <ColorPicker defaultValue="#1677ff" />,
  },
  {
    id: "color-picker-demo-size",
    title: { zh: "触发器尺寸大小", en: "Trigger size" },
    description: {
      zh: "触发器有大、中、小三种尺寸。 通过设置 `size` 为 `large` `small` 分别把触发器设为大、小尺寸。若不设置 `size`，则尺寸默认为中。",
      en: "Antdv Next supports three trigger sizes: small, default and large. If a large or small trigger is desired, set the `size` property to either `large` or `small` respectively. Omit the `size` property for a trigger with the default size.",
    },
    code: `import { ColorPicker, Space } from "nui";

<Space>
  <Space vertical>
    <ColorPicker defaultValue="#1677ff" size="small" />
    <ColorPicker defaultValue="#1677ff" />
    <ColorPicker defaultValue="#1677ff" size="large" />
  </Space>
  <Space vertical>
    <ColorPicker defaultValue="#1677ff" size="small" showText />
    <ColorPicker defaultValue="#1677ff" showText />
    <ColorPicker defaultValue="#1677ff" size="large" showText />
  </Space>
</Space>`,
    render: () => (
      <Space>
        <Space vertical>
          <ColorPicker defaultValue="#1677ff" size="small" />
          <ColorPicker defaultValue="#1677ff" />
          <ColorPicker defaultValue="#1677ff" size="large" />
        </Space>
        <Space vertical>
          <ColorPicker defaultValue="#1677ff" size="small" showText />
          <ColorPicker defaultValue="#1677ff" showText />
          <ColorPicker defaultValue="#1677ff" size="large" showText />
        </Space>
      </Space>
    ),
  },
  {
    id: "color-picker-demo-controlled",
    title: { zh: "受控模式", en: "controlled mode" },
    description: {
      zh: "通过 `value` 和 `onChange` 设置组件为受控模式，如果通过 `onChangeComplete` 受控则会锁定展示颜色。",
      en: "Set the component to controlled mode. Will lock the display color if controlled by `onChangeComplete`.",
    },
    code: `import { signal } from "nsh";
import { ColorPicker, Space, type AggregationColor, type ColorValueType } from "nui";

const color = signal<ColorValueType>("#1677ff");

<Space>
  <ColorPicker value={color()} onChange={(val) => color.set(val)} />
  <ColorPicker value={color()} onChangeComplete={(val: AggregationColor) => color.set(val)} />
</Space>`,
    render: () => {
      const color = signal<ColorValueType>("#1677ff");
      return (
        <Space>
          <ColorPicker value={color()} onChange={(val) => color.set(val)} />
          <ColorPicker
            value={color()}
            onChangeComplete={(val: AggregationColor) => color.set(val)}
          />
        </Space>
      );
    },
  },
  {
    id: "color-picker-demo-line-gradient",
    title: { zh: "渐变色", en: "Line Gradient" },
    description: {
      zh: "通过 `mode` 设置颜色为单一颜色还是渐变色。",
      en: "Set the color to a single or a gradient color via `mode`.",
    },
    code: `import { signal } from "nsh";
import { ColorPicker, Space, type ColorValueType } from "nui";

const DEFAULT_COLOR = [
  { color: "rgb(16, 142, 233)", percent: 0 },
  { color: "rgb(135, 208, 104)", percent: 100 },
];

const color = signal<ColorValueType>(DEFAULT_COLOR.map((item) => ({ ...item })));
const gradientOnly = signal<ColorValueType>(DEFAULT_COLOR.map((item) => ({ ...item })));

<Space vertical>
  <ColorPicker
    value={color()}
    allowClear
    showText
    mode={["single", "gradient"]}
    onChange={(val) => color.set(val)}
    onChangeComplete={(val) => console.log(val.toCssString())}
  />
  <ColorPicker
    value={gradientOnly()}
    allowClear
    showText
    mode="gradient"
    onChange={(val) => gradientOnly.set(val)}
    onChangeComplete={(val) => console.log(val.toCssString())}
  />
</Space>`,
    render: () => {
      const color = signal<ColorValueType>(DEFAULT_GRADIENT.map((item) => ({ ...item })));
      const gradientOnly = signal<ColorValueType>(DEFAULT_GRADIENT.map((item) => ({ ...item })));
      return (
        <Space vertical>
          <ColorPicker
            value={color()}
            allowClear
            showText
            mode={["single", "gradient"]}
            onChange={(val) => color.set(val)}
            onChangeComplete={(val) => console.log(val.toCssString())}
          />
          <ColorPicker
            value={gradientOnly()}
            allowClear
            showText
            mode="gradient"
            onChange={(val) => gradientOnly.set(val)}
            onChangeComplete={(val) => console.log(val.toCssString())}
          />
        </Space>
      );
    },
  },
  {
    id: "color-picker-demo-text-render",
    title: { zh: "渲染触发器文本", en: "Rendering Trigger Text" },
    description: {
      zh: "渲染触发器的默认文本，`showText` 为 `true` 时生效。自定义文本时，可以使用 `showText` 为函数的方式，返回自定义的文本。",
      en: "Renders the default text of the trigger, effective when `showText` is `true`. When customizing text, you can use `showText` as a function to return custom text.",
    },
    code: `import { signal, Text } from "nsh";
import { ColorPicker, Icon, Space, type ColorValueType } from "nui";

const value = signal<ColorValueType>("#1677ff");
const customTextColor = signal<ColorValueType>("#1677ff");
const iconColor = signal<ColorValueType>("#1677ff");
const open = signal(false);

<Space vertical>
  <ColorPicker value={value()} showText allowClear onChange={(val) => value.set(val)} />
  <ColorPicker
    value={customTextColor()}
    onChange={(val) => customTextColor.set(val)}
    showText={({ color }) => <Text>{\`Custom Text (\${color.toHexString()})\`}</Text>}
  />
  <ColorPicker
    value={iconColor()}
    open={open()}
    onOpenChange={(next) => open.set(next)}
    onChange={(val) => iconColor.set(val)}
    showText={() => <Icon name="down" size={12} rotate={open() ? 180 : 0} />}
  />
</Space>`,
    render: () => {
      const { token } = useToken();
      const value = signal<ColorValueType>("#1677ff");
      const customTextColor = signal<ColorValueType>("#1677ff");
      const iconColor = signal<ColorValueType>("#1677ff");
      const open = signal(false);
      return (
        <Space vertical>
          <ColorPicker value={value()} showText allowClear onChange={(val) => value.set(val)} />
          <ColorPicker
            value={customTextColor()}
            onChange={(val) => customTextColor.set(val)}
            showText={({ color }) => (
              <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                {`Custom Text (${color.toHexString()})`}
              </Text>
            )}
          />
          <ColorPicker
            value={iconColor()}
            open={open()}
            onOpenChange={(next) => open.set(next)}
            onChange={(val) => iconColor.set(val)}
            showText={() => (
              <Icon
                name="down"
                size={12}
                rotate={open() ? 180 : 0}
                color={token().colorTextQuaternary}
              />
            )}
          />
        </Space>
      );
    },
  },
  {
    id: "color-picker-demo-disabled",
    title: { zh: "禁用", en: "Disable" },
    description: { zh: "设置为禁用状态。", en: "Set to disabled state." },
    code: `import { signal } from "nsh";
import { ColorPicker, type ColorValueType } from "nui";

const color = signal<ColorValueType>("#1677ff");

<ColorPicker value={color()} showText disabled onChange={(val) => color.set(val)} />`,
    render: () => {
      const color = signal<ColorValueType>("#1677ff");
      return (
        <ColorPicker value={color()} showText disabled onChange={(val) => color.set(val)} />
      );
    },
  },
  {
    id: "color-picker-demo-disabled-alpha",
    title: { zh: "禁用透明度", en: "Disabled Alpha" },
    description: { zh: "禁用颜色透明度。", en: "Disabled color alpha." },
    code: `import { signal } from "nsh";
import { ColorPicker, type ColorValueType } from "nui";

const color = signal<ColorValueType>("#1677ff");

<ColorPicker value={color()} disabledAlpha onChange={(val) => color.set(val)} />`,
    render: () => {
      const color = signal<ColorValueType>("#1677ff");
      return (
        <ColorPicker value={color()} disabledAlpha onChange={(val) => color.set(val)} />
      );
    },
  },
  {
    id: "color-picker-demo-allow-clear",
    title: { zh: "清除颜色", en: "Clear Color" },
    description: { zh: "清除已选择的颜色。", en: "Clear Color." },
    code: `import { signal } from "nsh";
import { ColorPicker, type ColorValueType } from "nui";

const color = signal<ColorValueType>("#1677ff");

<ColorPicker value={color()} allowClear onChange={(val) => color.set(val)} />`,
    render: () => {
      const color = signal<ColorValueType>("#1677ff");
      return (
        <ColorPicker value={color()} allowClear onChange={(val) => color.set(val)} />
      );
    },
  },
  {
    id: "color-picker-demo-trigger",
    title: { zh: "自定义触发器", en: "Custom Trigger" },
    description: {
      zh: "自定义颜色面板的触发器。",
      en: "Triggers for customizing color panels.",
    },
    code: `import { computed, signal } from "nsh";
import { Button, ColorPicker, type ColorValueType } from "nui";

const color = signal<ColorValueType>("#1677ff");
const bgColor = computed(() => {
  const c = color();
  if (typeof c === "string") return c;
  return c && "toHexString" in c ? c.toHexString() : "#1677ff";
});

<ColorPicker value={color()} onChange={(val) => color.set(val)}>
  <Button type="primary" style={{ backgroundColor: bgColor() }}>
    open
  </Button>
</ColorPicker>`,
    render: () => {
      const color = signal<ColorValueType>("#1677ff");
      const bgColor = computed(() => {
        const c = color();
        if (typeof c === "string") return c;
        if (c && "toHexString" in c) return c.toHexString();
        return "#1677ff";
      });
      return (
        <ColorPicker value={color()} onChange={(val) => color.set(val)}>
          <Button type="primary" style={{ backgroundColor: bgColor() }}>
            open
          </Button>
        </ColorPicker>
      );
    },
  },
  {
    id: "color-picker-demo-trigger-event",
    title: { zh: "自定义触发事件", en: "Custom Trigger Event" },
    description: {
      zh: "自定义颜色面板的触发事件，提供 `click` 和 `hover` 两个选项。",
      en: "Triggers event for customizing color panels, provide options `click` and `hover`.",
    },
    code: `import { ColorPicker } from "nui";

<ColorPicker defaultValue="#1677ff" trigger="hover" />`,
    render: () => <ColorPicker defaultValue="#1677ff" trigger="hover" />,
  },
  {
    id: "color-picker-demo-format",
    title: { zh: "颜色编码", en: "Color Format" },
    description: {
      zh: "编码格式，支持 `HEX`、`HSB`、`RGB`。",
      en: "Encoding formats, support `HEX`, `HSB`, `RGB`.",
    },
    code: `import { computed, signal, Text } from "nsh";
import { ColorPicker, Space, type ColorFormatType, type ColorValueType } from "nui";

const colorHex = signal<ColorValueType>("#1677ff");
const formatHex = signal<ColorFormatType>("hex");
const colorHsb = signal<ColorValueType>("hsb(215, 91%, 100%)");
const formatHsb = signal<ColorFormatType>("hsb");
const colorRgb = signal<ColorValueType>("rgb(22, 119, 255)");
const formatRgb = signal<ColorFormatType>("rgb");

<Space vertical size="medium">
  <Space>
    <ColorPicker value={colorHex()} format={formatHex()} onChange={(v) => colorHex.set(v)} onFormatChange={(f) => formatHex.set(f)} />
    <Text>{\`HEX: \${hexString()}\`}</Text>
  </Space>
  <Space>
    <ColorPicker value={colorHsb()} format={formatHsb()} onChange={(v) => colorHsb.set(v)} onFormatChange={(f) => formatHsb.set(f)} />
    <Text>{\`HSB: \${hsbString()}\`}</Text>
  </Space>
  <Space>
    <ColorPicker value={colorRgb()} format={formatRgb()} onChange={(v) => colorRgb.set(v)} onFormatChange={(f) => formatRgb.set(f)} />
    <Text>{\`RGB: \${rgbString()}\`}</Text>
  </Space>
</Space>`,
    render: () => {
      const { token } = useToken();
      const colorHex = signal<ColorValueType>("#1677ff");
      const formatHex = signal<ColorFormatType>("hex");
      const hexString = computed(() => {
        const c = colorHex();
        if (typeof c === "string") return c;
        return c && "toHexString" in c ? c.toHexString() : "";
      });

      const colorHsb = signal<ColorValueType>("hsb(215, 91%, 100%)");
      const formatHsb = signal<ColorFormatType>("hsb");
      const hsbString = computed(() => {
        const c = colorHsb();
        if (typeof c === "string") return c;
        return c && "toHsbString" in c ? c.toHsbString() : "";
      });

      const colorRgb = signal<ColorValueType>("rgb(22, 119, 255)");
      const formatRgb = signal<ColorFormatType>("rgb");
      const rgbString = computed(() => {
        const c = colorRgb();
        if (typeof c === "string") return c;
        return c && "toRgbString" in c ? c.toRgbString() : "";
      });

      return (
        <Space vertical size="medium">
          <Space>
            <ColorPicker
              value={colorHex()}
              format={formatHex()}
              onChange={(v) => colorHex.set(v)}
              onFormatChange={(f) => formatHex.set(f)}
            />
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorText }}>
              {() => `HEX: ${hexString()}`}
            </Text>
          </Space>
          <Space>
            <ColorPicker
              value={colorHsb()}
              format={formatHsb()}
              onChange={(v) => colorHsb.set(v)}
              onFormatChange={(f) => formatHsb.set(f)}
            />
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorText }}>
              {() => `HSB: ${hsbString()}`}
            </Text>
          </Space>
          <Space>
            <ColorPicker
              value={colorRgb()}
              format={formatRgb()}
              onChange={(v) => colorRgb.set(v)}
              onFormatChange={(f) => formatRgb.set(f)}
            />
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorText }}>
              {() => `RGB: ${rgbString()}`}
            </Text>
          </Space>
        </Space>
      );
    },
  },
  {
    id: "color-picker-demo-value-format",
    title: { zh: "值格式化", en: "Value Format" },
    description: {
      zh: "通过 `valueFormat` 指定颜色值的输出类型，支持 `hex`、`rgb` 和 `hsb`。",
      en: "Use `valueFormat` to define the output value type of color, supporting `hex`, `rgb`, and `hsb`.",
    },
    code: `import { signal, Text } from "nsh";
import { ColorPicker, Space } from "nui";

const hexValue = signal("#1677ff");
const rgbValue = signal("rgb(22, 119, 255)");
const hsbValue = signal("hsb(215, 91%, 100%)");

<Space wrap size="large">
  <Space vertical size={8}>
    <Text>HEX String</Text>
    <ColorPicker value={hexValue()} format="hex" onChange={(c) => hexValue.set(c.toHexString())} />
    <Text>{\`value: \${hexValue()}\`}</Text>
  </Space>
  <Space vertical size={8}>
    <Text>RGB String</Text>
    <ColorPicker value={rgbValue()} format="rgb" onChange={(c) => rgbValue.set(c.toRgbString())} />
    <Text>{\`value: \${rgbValue()}\`}</Text>
  </Space>
  <Space vertical size={8}>
    <Text>HSB String</Text>
    <ColorPicker value={hsbValue()} format="hsb" onChange={(c) => hsbValue.set(c.toHsbString())} />
    <Text>{\`value: \${hsbValue()}\`}</Text>
  </Space>
</Space>`,
    render: () => {
      const { token } = useToken();
      const hexValue = signal("#1677ff");
      const rgbValue = signal("rgb(22, 119, 255)");
      const hsbValue = signal("hsb(215, 91%, 100%)");
      return (
        <Space wrap size="large">
          <Space vertical size={8}>
            <Text style={{ fontSize: token().fontSizeSM, fontWeight: "600", color: token().colorText }}>
              HEX String
            </Text>
            <ColorPicker
              value={hexValue()}
              format="hex"
              onChange={(c: AggregationColor) => hexValue.set(c.toHexString())}
            />
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
              {() => `value: ${hexValue()}`}
            </Text>
          </Space>
          <Space vertical size={8}>
            <Text style={{ fontSize: token().fontSizeSM, fontWeight: "600", color: token().colorText }}>
              RGB String
            </Text>
            <ColorPicker
              value={rgbValue()}
              format="rgb"
              onChange={(c: AggregationColor) => rgbValue.set(c.toRgbString())}
            />
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
              {() => `value: ${rgbValue()}`}
            </Text>
          </Space>
          <Space vertical size={8}>
            <Text style={{ fontSize: token().fontSizeSM, fontWeight: "600", color: token().colorText }}>
              HSB String
            </Text>
            <ColorPicker
              value={hsbValue()}
              format="hsb"
              onChange={(c: AggregationColor) => hsbValue.set(c.toHsbString())}
            />
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
              {() => `value: ${hsbValue()}`}
            </Text>
          </Space>
        </Space>
      );
    },
  },
  {
    id: "color-picker-demo-presets",
    title: { zh: "预设颜色", en: "Preset Colors" },
    description: {
      zh: "设置颜色选择器的预设颜色。",
      en: "Set the presets color of the color picker.",
    },
    code: `import { computed, signal } from "nsh";
import { ColorPicker, generateAntdPalette, useToken, type ColorPresetItem, type ColorValueType } from "nui";

const { token } = useToken();
const color = signal<ColorValueType>("#1677ff");

const presets = computed<ColorPresetItem[]>(() => [
  { key: "primary", label: "primary", colors: generateAntdPalette(token().colorPrimary) },
  { key: "red", label: "red", colors: generateAntdPalette("#f5222d") },
  { key: "green", label: "green", colors: generateAntdPalette("#52c41a") },
]);

<ColorPicker value={color()} presets={presets()} onChange={(val) => color.set(val)} />`,
    render: () => {
      const { token } = useToken();
      const color = signal<ColorValueType>("#1677ff");
      const presets = computed<ColorPresetItem[]>(() => [
        { key: "primary", label: "primary", colors: generateAntdPalette(token().colorPrimary) },
        { key: "red", label: "red", colors: generateAntdPalette("#f5222d") },
        { key: "green", label: "green", colors: generateAntdPalette("#52c41a") },
      ]);
      return (
        <ColorPicker value={color()} presets={presets()} onChange={(val) => color.set(val)} />
      );
    },
  },
  {
    id: "color-picker-demo-panel-render",
    title: { zh: "自定义面板", en: "Custom Render Panel" },
    description: {
      zh: "通过 `panelRender` 自由控制面板的渲染。",
      en: "Rendering of the free control panel via `panelRender`.",
    },
    code: `import { computed, signal, Text, View } from "nsh";
import { Col, ColorPicker, Divider, generateAntdPalette, Row, Space, useToken, type ColorPresetItem, type ColorValueType } from "nui";

const { token } = useToken();
const color = signal<ColorValueType>("#1677ff");
const layoutColor = signal<ColorValueType>(token().colorPrimary);

const presets = computed<ColorPresetItem[]>(() => [
  { key: "primary", label: "primary", colors: generateAntdPalette(token().colorPrimary) },
  { key: "red", label: "red", colors: generateAntdPalette("#f5222d") },
  { key: "green", label: "green", colors: generateAntdPalette("#52c41a") },
  { key: "cyan", label: "cyan", colors: generateAntdPalette("#13c2c2") },
]);

<Space vertical>
  <Space>
    <Text>Add title:</Text>
    <ColorPicker
      value={color()}
      onChange={(v) => color.set(v)}
      panelRender={(panel) => (
        <View style={{ width: "100%" }}>
          <Text style={{ fontSize: 12, marginBottom: 8 }}>Color Picker</Text>
          {panel}
        </View>
      )}
    />
  </Space>
  <Space>
    <Text>Horizontal layout:</Text>
    <ColorPicker
      value={layoutColor()}
      presets={presets()}
      styles={{ body: { width: 480 } }}
      onChange={(v) => layoutColor.set(v)}
      panelRender={(_panel, { components: { Picker, Presets } }) => (
        <Row justify="space-between" wrap={false}>
          <Col span={11}>{Presets()}</Col>
          <Divider vertical style={{ height: "auto" }} />
          <Col span={12}>{Picker()}</Col>
        </Row>
      )}
    />
  </Space>
</Space>`,
    render: () => {
      const { token } = useToken();
      const color = signal<ColorValueType>("#1677ff");
      const layoutColor = signal<ColorValueType>(token().colorPrimary);
      const presets = computed<ColorPresetItem[]>(() => [
        { key: "primary", label: "primary", colors: generateAntdPalette(token().colorPrimary) },
        { key: "red", label: "red", colors: generateAntdPalette("#f5222d") },
        { key: "green", label: "green", colors: generateAntdPalette("#52c41a") },
        { key: "cyan", label: "cyan", colors: generateAntdPalette("#13c2c2") },
      ]);
      return (
        <Space vertical>
          <Space>
            <Text style={{ color: token().colorText }}>Add title:</Text>
            <ColorPicker
              value={color()}
              onChange={(v) => color.set(v)}
              panelRender={(panel) => (
                <View style={{ width: "100%" }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: token().colorText,
                      lineHeight: 20,
                      marginBottom: 8,
                    }}
                  >
                    Color Picker
                  </Text>
                  {panel}
                </View>
              )}
            />
          </Space>
          <Space>
            <Text style={{ color: token().colorText }}>Horizontal layout:</Text>
            <ColorPicker
              value={layoutColor()}
              presets={presets()}
              styles={{ body: { width: 480 } }}
              onChange={(v) => layoutColor.set(v)}
              panelRender={(_panel, { components: { Picker, Presets } }) => (
                <Row justify="space-between" wrap={false}>
                  <Col span={11}>{Presets()}</Col>
                  <Divider vertical style={{ height: "auto" }} />
                  <Col span={12}>{Picker()}</Col>
                </Row>
              )}
            />
          </Space>
        </Space>
      );
    },
  },
  {
    id: "color-picker-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象或函数可以自定义 ColorPicker 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of ColorPicker by passing objects or functions through `classes` and `styles`.",
    },
    code: `import { signal } from "nsh";
import { ColorPicker, Space, type ColorPickerProps, type ColorValueType } from "nui";

const classes: ColorPickerProps["classes"] = { root: "custom-color-picker" };
const color = signal<ColorValueType>("#1677ff");
const colorLarge = signal<ColorValueType>("#722ed1");

const stylesObject: ColorPickerProps["styles"] = {
  root: { borderRadius: 8 },
  body: { borderWidth: 1, borderColor: "#d9d9d9" },
};

const stylesFn: ColorPickerProps["styles"] = (info) => {
  if (info.props.size === "large") {
    return {
      root: { borderRadius: 8, borderColor: "#722ed1" },
      body: { borderWidth: 1, borderColor: "#722ed1" },
    };
  }
  return {};
};

<Space size="medium" wrap>
  <ColorPicker value={color()} classes={classes} styles={stylesObject} arrow={false} onChange={(v) => color.set(v)} />
  <ColorPicker value={colorLarge()} size="large" classes={classes} styles={stylesFn} arrow={false} onChange={(v) => colorLarge.set(v)} />
</Space>`,
    render: () => {
      const classes: ColorPickerProps["classes"] = { root: "custom-color-picker" };
      const color = signal<ColorValueType>("#1677ff");
      const colorLarge = signal<ColorValueType>("#722ed1");
      const stylesObject: ColorPickerProps["styles"] = {
        root: { borderRadius: 8 },
        body: { borderWidth: 1, borderColor: "#d9d9d9" },
      };
      const stylesFn: ColorPickerProps["styles"] = (info) => {
        if (info.props.size === "large") {
          return {
            root: { borderRadius: 8, borderColor: "#722ed1" },
            body: { borderWidth: 1, borderColor: "#722ed1" },
          };
        }
        return {};
      };
      return (
        <Space size="medium" wrap>
          <ColorPicker
            value={color()}
            classes={classes}
            styles={stylesObject}
            arrow={false}
            onChange={(v) => color.set(v)}
          />
          <ColorPicker
            value={colorLarge()}
            size="large"
            classes={classes}
            styles={stylesFn}
            arrow={false}
            onChange={(v) => colorLarge.set(v)}
          />
        </Space>
      );
    },
  },
];
