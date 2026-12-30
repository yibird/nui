import { signal, Text } from "nsh";
import type { JSX } from "nsh";
import { ConfigProvider, Flex, Icon, Rate, type RateProps } from "nui";
import type { DemoItemSpec } from "../../types";

const FROWN_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 16s-1.5-2-4-2-4 2-4 2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`;

const MEH_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="8" y1="15" x2="16" y2="15"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`;

function getDescTitle(value: number, desc: RateProps["tooltips"]): string {
  const item = desc?.[value - 1];
  if (!item) return "";
  return typeof item === "object" ? (item.title ?? "") : item;
}

export const RATE_DEMOS: DemoItemSpec[] = [
  {
    id: "rate-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "最简单的用法。",
      en: "The simplest usage.",
    },
    code: `import { signal } from "nsh";
import { Rate } from "nui";

const value = signal(0);

<Rate value={value()} onChange={(val) => value.set(val)} />`,
    render: () => {
      const value = signal(0);
      return <Rate value={value()} onChange={(val) => value.set(val)} />;
    },
  },
  {
    id: "rate-demo-half",
    title: {
      zh: "半星",
      en: "Half star",
    },
    description: {
      zh: "支持选中半星。",
      en: "Support select half star.",
    },
    code: `import { signal } from "nsh";
import { Rate } from "nui";

const val = signal(2.5);

<Rate value={val()} allowHalf onChange={(v) => val.set(v)} />`,
    render: () => {
      const val = signal(2.5);
      return <Rate value={val()} allowHalf onChange={(v) => val.set(v)} />;
    },
  },
  {
    id: "rate-demo-text",
    title: {
      zh: "文案展现",
      en: "Show copywriting",
    },
    description: {
      zh: "给评分组件加上文案展示。",
      en: "Add copywriting in rate components.",
    },
    code: `import { signal, Text } from "nsh";
import { Flex, Rate, type RateProps } from "nui";

const desc: RateProps["tooltips"] = [
  "terrible",
  { title: "bad" },
  "normal",
  "good",
  "wonderful",
];
const value = signal(3);

function getDescTitle(v: number) {
  const item = desc?.[v - 1];
  if (!item) return "";
  return typeof item === "object" ? (item.title ?? "") : item;
}

<Flex gap="medium" vertical>
  <Rate value={value()} tooltips={desc} onChange={(v) => value.set(v)} />
  <If when={value() > 0}>
    <Text>{getDescTitle(value())}</Text>
  </If>
</Flex>`,
    render: () => {
      const desc: RateProps["tooltips"] = [
        "terrible",
        { title: "bad" },
        "normal",
        "good",
        "wonderful",
      ];
      const value = signal(3);
      return (
        <Flex gap="medium" vertical>
          <Rate value={value()} tooltips={desc} onChange={(v) => value.set(v)} />
          <If when={value() > 0}>
            <Text>{getDescTitle(value(), desc)}</Text>
          </If>
        </Flex>
      );
    },
  },
  {
    id: "rate-demo-disabled",
    title: {
      zh: "只读",
      en: "Read only",
    },
    description: {
      zh: "只读，无法进行鼠标交互。",
      en: "Read only, can't use mouse to interact.",
    },
    code: `import { signal } from "nsh";
import { Rate } from "nui";

const value = signal(2);

<Rate value={value()} disabled />`,
    render: () => {
      const value = signal(2);
      return <Rate value={value()} disabled />;
    },
  },
  {
    id: "rate-demo-clear",
    title: {
      zh: "清除",
      en: "Clear star",
    },
    description: {
      zh: "支持允许或者禁用清除。",
      en: "Support set allow to clear star when click again.",
    },
    code: `import { signal, Text } from "nsh";
import { Flex, Rate } from "nui";

const val = signal(3);
const val1 = signal(3);

<Flex gap="medium" vertical>
  <Flex gap="medium" align="center">
    <Rate value={val()} onChange={(v) => val.set(v)} />
    <Text>allowClear: true</Text>
  </Flex>
  <Flex gap="medium" align="center">
    <Rate value={val1()} allowClear={false} onChange={(v) => val1.set(v)} />
    <Text>allowClear: false</Text>
  </Flex>
</Flex>`,
    render: () => {
      const val = signal(3);
      const val1 = signal(3);
      return (
        <Flex gap="medium" vertical>
          <Flex gap="medium" align="center">
            <Rate value={val()} onChange={(v) => val.set(v)} />
            <Text>allowClear: true</Text>
          </Flex>
          <Flex gap="medium" align="center">
            <Rate value={val1()} allowClear={false} onChange={(v) => val1.set(v)} />
            <Text>allowClear: false</Text>
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "rate-demo-character",
    title: {
      zh: "其他字符",
      en: "Other Character",
    },
    description: {
      zh: "可以将星星替换为其他字符，比如字母，数字，字体图标甚至中文。",
      en: "Replace the default star to other character like alphabet, digit, iconfont or even Chinese word.",
    },
    code: `import { signal, Text } from "nsh";
import { Flex, Icon, Rate } from "nui";

const value1 = signal(0);
const value2 = signal(0);
const value3 = signal(0);

<Flex vertical gap="medium">
  <Rate
    value={value1()}
    character={<Icon name="heart-filled" size={20} />}
    allowHalf
    onChange={(v) => value1.set(v)}
  />
  <Rate
    value={value2()}
    character={<Text style={{ fontSize: 36, lineHeight: 36 }}>A</Text>}
    allowHalf
    size="large"
    onChange={(v) => value2.set(v)}
  />
  <Rate
    value={value3()}
    character="好"
    allowHalf
    onChange={(v) => value3.set(v)}
  />
</Flex>`,
    render: () => {
      const value1 = signal(0);
      const value2 = signal(0);
      const value3 = signal(0);
      return (
        <Flex vertical gap="medium">
          <Rate
            value={value1()}
            character={<Icon name="heart-filled" size={20} />}
            allowHalf
            onChange={(v) => value1.set(v)}
          />
          <Rate
            value={value2()}
            character={<Text style={{ fontSize: 36, lineHeight: 36 }}>A</Text>}
            allowHalf
            size="large"
            onChange={(v) => value2.set(v)}
          />
          <Rate
            value={value3()}
            character="好"
            allowHalf
            onChange={(v) => value3.set(v)}
          />
        </Flex>
      );
    },
  },
  {
    id: "rate-demo-character-function",
    title: {
      zh: "自定义字符",
      en: "Customize character",
    },
    description: {
      zh: "可以使用 `(RateProps) => VueNode` 的方式自定义每一个字符。",
      en: "Can customize each character using `(RateProps) => VueNode`.",
    },
    code: `import { signal } from "nsh";
import { Flex, Icon, Rate } from "nui";

const customIcons: Record<number, JSX.Element> = {
  1: <Icon svg={FROWN_SVG} size={20} />,
  2: <Icon svg={FROWN_SVG} size={20} />,
  3: <Icon svg={MEH_SVG} size={20} />,
  4: <Icon name="smile" size={20} />,
  5: <Icon name="smile" size={20} />,
};

const value = signal(2);
const value2 = signal(3);

<Flex gap="medium" vertical>
  <Rate
    value={value()}
    character={({ index }) => index + 1}
    onChange={(v) => value.set(v)}
  />
  <Rate
    value={value2()}
    character={({ index }) => customIcons[index + 1]}
    onChange={(v) => value2.set(v)}
  />
</Flex>`,
    render: () => {
      const customIcons: Record<number, JSX.Element> = {
        1: <Icon svg={FROWN_SVG} size={20} />,
        2: <Icon svg={FROWN_SVG} size={20} />,
        3: <Icon svg={MEH_SVG} size={20} />,
        4: <Icon name="smile" size={20} />,
        5: <Icon name="smile" size={20} />,
      };
      const value = signal(2);
      const value2 = signal(3);
      return (
        <Flex gap="medium" vertical>
          <Rate
            value={value()}
            character={({ index }) => index + 1}
            onChange={(v) => value.set(v)}
          />
          <Rate
            value={value2()}
            character={({ index }) => customIcons[index + 1]}
            onChange={(v) => value2.set(v)}
          />
        </Flex>
      );
    },
  },
  {
    id: "rate-demo-size",
    title: {
      zh: "其它尺寸",
      en: "Sizes",
    },
    description: {
      zh: "三种尺寸。",
      en: "Three sizes.",
    },
    code: `import { signal } from "nsh";
import { Flex, Rate } from "nui";

const value1 = signal(0);
const value2 = signal(0);
const value3 = signal(0);

<Flex vertical gap={12}>
  <Rate value={value1()} size="large" onChange={(v) => value1.set(v)} />
  <Rate value={value2()} onChange={(v) => value2.set(v)} />
  <Rate value={value3()} size="small" onChange={(v) => value3.set(v)} />
</Flex>`,
    render: () => {
      const value1 = signal(0);
      const value2 = signal(0);
      const value3 = signal(0);
      return (
        <Flex vertical gap={12}>
          <Rate value={value1()} size="large" onChange={(v) => value1.set(v)} />
          <Rate value={value2()} onChange={(v) => value2.set(v)} />
          <Rate value={value3()} size="small" onChange={(v) => value3.set(v)} />
        </Flex>
      );
    },
  },
  {
    id: "rate-demo-component-token",
    title: {
      zh: "组件 Token",
      en: "Component Token",
    },
    description: {
      zh: "调试使用。",
      en: "Component Token Debug.",
    },
    code: `import { signal } from "nsh";
import { ConfigProvider, Rate } from "nui";

const value = signal(2.5);

<ConfigProvider
  theme={{
    token: {
      yellow6: "blue",
      colorFillSecondary: "red",
    },
    components: {
      Rate: {
        starColor: "blue",
        starSize: 40,
        starHoverScale: "scale(2)",
        starBg: "red",
      },
    },
  }}
>
  <Rate value={value()} allowHalf size="large" onChange={(v) => value.set(v)} />
</ConfigProvider>`,
    render: () => {
      const value = signal(2.5);
      return (
        <ConfigProvider
          theme={{
            token: {
              yellow6: "blue",
              colorFillSecondary: "red",
            },
            components: {
              Rate: {
                starColor: "blue",
                starSize: 40,
                starHoverScale: "scale(2)",
                starBg: "red",
              },
            },
          }}
        >
          <Rate
            value={value()}
            allowHalf
            size="large"
            character={<Icon name="star-filled" size={40} />}
            onChange={(v) => value.set(v)}
          />
        </ConfigProvider>
      );
    },
  },
];
