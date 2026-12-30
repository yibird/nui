import { Image, signal, Text, View } from "nsh";
import type { ViewStyle } from "nsh";
import {
  Button,
  Card,
  Flex,
  Radio,
  RadioGroup,
  Segmented,
  Slider,
  Typography,
  TypographyTitle,
  useToken,
} from "nui";
import type { DemoItemSpec } from "../../types";

const COMBINATION_IMG_URL =
  "https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png";

const COMBINATION_FALLBACK_URI = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 273 200" width="273" height="200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1677ff"/><stop offset="100%" stop-color="#722ed1"/></linearGradient></defs><rect width="273" height="200" fill="url(#g)"/><circle cx="210" cy="60" r="36" fill="rgba(255,255,255,0.2)"/><circle cx="70" cy="150" r="46" fill="rgba(255,255,255,0.12)"/><text x="136.5" y="106" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="20" font-weight="600">Ant Design</text></svg>`,
)}`;

export const FLEX_DEMOS: DemoItemSpec[] = [
  {
    id: "flex-demo-basic",
    title: { zh: "基本布局", en: "basic" },
    description: { zh: "最基本的用法。", en: "The basic usage." },
    code: `import { signal, View } from "nsh";
import { Flex, Radio, RadioGroup } from "nui";

const value = signal("horizontal");

<Flex gap="medium" vertical>
  <RadioGroup value={value()} onChange={(v) => value.set(String(v))}>
    <Radio value="horizontal">horizontal</Radio>
    <Radio value="vertical">vertical</Radio>
  </RadioGroup>
  <Flex vertical={value() === "vertical"}>
    {[0, 1, 2, 3].map((index) => (
      <View
        style={{
          width: "25%",
          height: 54,
          backgroundColor: index % 2 ? "#1677ff" : "#1677ffbf",
        }}
      />
    ))}
  </Flex>
</Flex>`,
    render: () => {
      const value = signal("horizontal");
      const baseStyle: ViewStyle = {
        width: "25%",
        height: 54,
      };
      return (
        <Flex gap="medium" vertical>
          <RadioGroup value={value()} onChange={(v) => value.set(String(v))}>
            <Radio value="horizontal">horizontal</Radio>
            <Radio value="vertical">vertical</Radio>
          </RadioGroup>
          <Flex vertical={value() === "vertical"}>
            {[0, 1, 2, 3].map((index) => (
              <View
                style={{
                  ...baseStyle,
                  backgroundColor: index % 2 ? "#1677ff" : "#1677ffbf",
                }}
              />
            ))}
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "flex-demo-align",
    title: { zh: "对齐方式", en: "align" },
    description: { zh: "设置对齐方式。", en: "Set align." },
    code: `import { signal, Text } from "nsh";
import { Button, Flex, Segmented } from "nui";

const justifyOptions = [
  "flex-start",
  "center",
  "flex-end",
  "space-between",
  "space-around",
  "space-evenly",
];
const alignOptions = ["flex-start", "center", "flex-end"];
const justify = signal(justifyOptions[0]!);
const alignItems = signal(alignOptions[0]!);

<Flex gap="medium" align="flex-start" vertical>
  <Text>Select justify :</Text>
  <Segmented
    value={justify()}
    options={justifyOptions}
    onChange={(v) => justify.set(String(v))}
  />
  <Text>Select align :</Text>
  <Segmented
    value={alignItems()}
    options={alignOptions}
    onChange={(v) => alignItems.set(String(v))}
  />
  <Flex
    style={{ width: "100%", height: 120, borderRadius: 6, borderWidth: 1, borderColor: "#40a9ff" }}
    justify={justify() as any}
    align={alignItems() as any}
  >
    <Button type="primary">Primary</Button>
    <Button type="primary">Primary</Button>
    <Button type="primary">Primary</Button>
    <Button type="primary">Primary</Button>
  </Flex>
</Flex>`,
    render: () => {
      const { token } = useToken();
      const justifyOptions = [
        "flex-start",
        "center",
        "flex-end",
        "space-between",
        "space-around",
        "space-evenly",
      ];
      const alignOptions = ["flex-start", "center", "flex-end"];
      const justify = signal<ViewStyle["justifyContent"]>("flex-start");
      const alignItems = signal<ViewStyle["alignItems"]>("flex-start");
      return (
        <Flex gap="medium" align="flex-start" vertical>
          <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
            Select justify :
          </Text>
          <Segmented
            value={String(justify())}
            options={justifyOptions}
            onChange={(v) => justify.set(String(v) as ViewStyle["justifyContent"])}
          />
          <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
            Select align :
          </Text>
          <Segmented
            value={String(alignItems())}
            options={alignOptions}
            onChange={(v) => alignItems.set(String(v) as ViewStyle["alignItems"])}
          />
          <Flex
            style={{
              width: "100%",
              height: 120,
              borderRadius: 6,
              borderWidth: 1,
              borderColor: "#40a9ff",
            }}
            justify={justify()}
            align={alignItems()}
          >
            <Button type="primary">Primary</Button>
            <Button type="primary">Primary</Button>
            <Button type="primary">Primary</Button>
            <Button type="primary">Primary</Button>
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "flex-demo-gap",
    title: { zh: "设置间隙", en: "gap" },
    description: {
      zh: "使用 `gap` 设置元素之间的间距，预设了 `small`、`medium`、`large` 三种尺寸，也可以自定义间距。",
      en: "Set the `gap` between elements, which has three preset sizes: `small`, `medium`, `large`, You can also customize the gap size.",
    },
    code: `import { signal } from "nsh";
import { Button, Flex, Radio, RadioGroup, Slider } from "nui";

type GapOption = "small" | "medium" | "large" | "customize";
const gapSize = signal<GapOption>("small");
const customGapSize = signal(0);

<Flex gap="medium" vertical>
  <RadioGroup value={gapSize()} onChange={(v) => gapSize.set(String(v) as GapOption)}>
    <Radio value="small">small</Radio>
    <Radio value="medium">medium</Radio>
    <Radio value="large">large</Radio>
    <Radio value="customize">customize</Radio>
  </RadioGroup>
  <If when={gapSize() === "customize"}>
    <Slider value={customGapSize()} onChange={(v) => customGapSize.set(Number(v))} />
  </If>
  <Flex gap={gapSize() !== "customize" ? gapSize() : customGapSize()}>
    <Button type="primary">Primary</Button>
    <Button>Default</Button>
    <Button type="dashed">Dashed</Button>
    <Button type="link">Link</Button>
  </Flex>
</Flex>`,
    render: () => {
      type GapOption = "small" | "medium" | "large" | "customize";
      const gapSize = signal<GapOption>("small");
      const customGapSize = signal(0);
      return (
        <Flex gap="medium" vertical>
          <RadioGroup value={gapSize()} onChange={(v) => gapSize.set(String(v) as GapOption)}>
            <Radio value="small">small</Radio>
            <Radio value="medium">medium</Radio>
            <Radio value="large">large</Radio>
            <Radio value="customize">customize</Radio>
          </RadioGroup>
          <If when={gapSize() === "customize"}>
            <Slider
              value={customGapSize()}
              onChange={(v) => customGapSize.set(Number(v))}
            />
          </If>
          <Flex gap={gapSize() !== "customize" ? gapSize() : customGapSize()}>
            <Button type="primary">Primary</Button>
            <Button>Default</Button>
            <Button type="dashed">Dashed</Button>
            <Button type="link">Link</Button>
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "flex-demo-wrap",
    title: { zh: "自动换行", en: "wrap" },
    description: { zh: "自动换行。", en: "Auto wrap line." },
    code: `import { Button, Flex } from "nui";

<Flex wrap="wrap" gap="small">
  {Array.from({ length: 24 }).map(() => (
    <Button type="primary">Button</Button>
  ))}
</Flex>`,
    render: () => (
      <Flex wrap="wrap" gap="small">
        {Array.from({ length: 24 }).map(() => (
          <Button type="primary">Button</Button>
        ))}
      </Flex>
    ),
  },
  {
    id: "flex-demo-combination",
    title: { zh: "组合使用", en: "combination" },
    description: {
      zh: "嵌套使用，可以实现更复杂的布局。",
      en: "Nesting can achieve more complex layouts.",
    },
    span: 2,
    code: `import { Image } from "nsh";
import { Button, Card, Flex, Typography, TypographyTitle } from "nui";

<Card style={{ width: 620, maxWidth: "100%" }} styles={{ body: { padding: 0, overflow: "hidden" } }}>
  <Flex justify="space-between">
    <Image
      src="https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png"
      style={{ width: 273, height: 220, objectFit: "cover" }}
    />
    <Flex vertical align="flex-end" justify="space-between" style={{ flex: 1, padding: 32 }}>
      <Typography>
        <TypographyTitle level={3}>
          “antd is an enterprise-class UI design language and Vue UI library.”
        </TypographyTitle>
      </Typography>
      <Button type="primary" href="https://antdv.com" target="_blank">
        Get Start
      </Button>
    </Flex>
  </Flex>
</Card>`,
    render: () => {
      const failed = signal(false);
      return (
        <Card
          style={{ width: 620, maxWidth: "100%" }}
          styles={{ body: { padding: 0, overflow: "hidden" } }}
        >
          <Flex justify="space-between">
            <Image
              src={failed() ? COMBINATION_FALLBACK_URI : COMBINATION_IMG_URL}
              onError={() => failed.set(true)}
              style={{ width: 273, height: 220, objectFit: "cover", flexShrink: 0 }}
            />
            <Flex
              vertical
              align="flex-end"
              justify="space-between"
              style={{ flex: 1, minWidth: 0, padding: 32 }}
            >
              <Typography>
                <TypographyTitle level={3}>
                  “antd is an enterprise-class UI design language and Vue UI library.”
                </TypographyTitle>
              </Typography>
              <Button type="primary" href="https://antdv.com" target="_blank">
                Get Start
              </Button>
            </Flex>
          </Flex>
        </Card>
      );
    },
  },
];
