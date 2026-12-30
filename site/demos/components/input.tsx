import { computed, signal, Text, View } from "nsh";
import {
  Button,
  ConfigProvider,
  Flex,
  Icon,
  Input,
  InputOTP,
  InputPassword,
  InputSearch,
  Space,
  SpaceAddon,
  SpaceCompact,
  Switch,
  TextArea,
  Tooltip,
  TypographyText,
  TypographyTitle,
  useToken,
  type InputOTPProps,
  type InputPasswordProps,
  type InputProps,
  type InputRef,
  type InputSearchProps,
  type TextAreaProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const AUDIO_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"/></svg>`;

// Grapheme-aware splitter ported from antdv-next's advance-count-runes.ts
const HIGH_SURROGATE_START = 0xd800;
const HIGH_SURROGATE_END = 0xdbff;
const LOW_SURROGATE_START = 0xdc00;
const REGIONAL_INDICATOR_START = 0x1f1e6;
const REGIONAL_INDICATOR_END = 0x1f1ff;
const FITZPATRICK_MODIFIER_START = 0x1f3fb;
const FITZPATRICK_MODIFIER_END = 0x1f3ff;
const VARIATION_MODIFIER_START = 0xfe00;
const VARIATION_MODIFIER_END = 0xfe0f;
const DIACRITICAL_MARKS_START = 0x20d0;
const DIACRITICAL_MARKS_END = 0x20ff;
const ZWJ = 0x200d;
const GRAPHEMS = [
  0x0308, 0x0937, 0x093f, 0x0ba8, 0x0bbf, 0x0bcd,
  0x0e31, 0x0e33, 0x0e40, 0x0e49, 0x1100, 0x1161, 0x11a8,
];

function betweenInclusive(value: number, lower: number, upper: number): boolean {
  return value >= lower && value <= upper;
}

function codePointFromSurrogatePair(pair: string): number {
  const highOffset = pair.charCodeAt(0) - HIGH_SURROGATE_START;
  const lowOffset = pair.charCodeAt(1) - LOW_SURROGATE_START;
  return (highOffset << 10) + lowOffset + 0x10000;
}

function isFirstOfSurrogatePair(str: string | undefined): boolean {
  return Boolean(str && str[0] && betweenInclusive(str[0].charCodeAt(0), HIGH_SURROGATE_START, HIGH_SURROGATE_END));
}

function isRegionalIndicator(str: string): boolean {
  return betweenInclusive(codePointFromSurrogatePair(str), REGIONAL_INDICATOR_START, REGIONAL_INDICATOR_END);
}

function isFitzpatrickModifier(str: string): boolean {
  return betweenInclusive(codePointFromSurrogatePair(str), FITZPATRICK_MODIFIER_START, FITZPATRICK_MODIFIER_END);
}

function isVariationSelector(str: string | undefined): boolean {
  return typeof str === "string" && betweenInclusive(str.charCodeAt(0), VARIATION_MODIFIER_START, VARIATION_MODIFIER_END);
}

function isDiacriticalMark(str: string | undefined): boolean {
  return typeof str === "string" && betweenInclusive(str.charCodeAt(0), DIACRITICAL_MARKS_START, DIACRITICAL_MARKS_END);
}

function isGraphem(str: string | undefined): boolean {
  return typeof str === "string" && GRAPHEMS.includes(str.charCodeAt(0));
}

function isZeroWidthJoiner(str: string | undefined): boolean {
  return typeof str === "string" && str.charCodeAt(0) === ZWJ;
}

function nextUnits(i: number, str: string): number {
  const current = str[i];
  if (!isFirstOfSurrogatePair(current) || i === str.length - 1) return 1;
  const nextPair = str.substring(i + 2, i + 5);
  if (current && isRegionalIndicator(current) && isRegionalIndicator(nextPair)) return 4;
  if (isFitzpatrickModifier(nextPair)) return 4;
  return 2;
}

function runes(str: string): string[] {
  const result: string[] = [];
  let i = 0;
  let increment = 0;
  while (i < str.length) {
    increment += nextUnits(i + increment, str);
    if (isGraphem(str[i + increment])) increment++;
    if (isVariationSelector(str[i + increment])) increment++;
    if (isDiacriticalMark(str[i + increment])) increment++;
    if (isZeroWidthJoiner(str[i + increment])) {
      increment++;
      continue;
    }
    result.push(str.substring(i, i + increment));
    i += increment;
    increment = 0;
  }
  return result;
}

export const INPUT_DEMOS: DemoItemSpec[] = [
  {
    id: "input-demo-basic",
    title: {
      zh: "基本使用",
      en: "Basic usage",
    },
    description: {
      zh: "基本使用。",
      en: "Basic usage example.",
    },
    code: `import { signal } from "nsh";
import { Input } from "nui";

const value = signal("");

<Input
  value={value()}
  placeholder="Basic usage"
  onChange={(e) => value.set(e.value)}
/>`,
    render: () => {
      const value = signal("");
      return (
        <Input
          value={value()}
          placeholder="Basic usage"
          onChange={(e) => value.set(e.value)}
        />
      );
    },
  },
  {
    id: "input-demo-value-modifiers",
    title: {
      zh: "修饰符",
      en: "Modifiers",
    },
    description: {
      zh: "使用 `v-model:value.trim.lazy` 在输入过程中保留草稿值，并在失焦或触发原生 change 时去除首尾空格。",
      en: "Use `v-model:value.trim.lazy` to preserve draft values while typing and trim them on blur or native change.",
    },
    code: `import { signal } from "nsh";
import { Flex, Input, TextArea } from "nui";

const inputDraft = signal("");
const inputValue = signal("");
const textAreaDraft = signal("");
const textAreaValue = signal("");

// NSH adaptation: preserve draft while typing and trim on blur or Enter
<Flex vertical gap={16}>
  <Input
    value={inputDraft()}
    allowClear
    placeholder="Type spaces at either end"
    onChange={(e) => inputDraft.set(e.value)}
    onBlur={() => {
      const trimmed = inputDraft().trim();
      inputDraft.set(trimmed);
      inputValue.set(trimmed);
    }}
    onPressEnter={() => {
      const trimmed = inputDraft().trim();
      inputDraft.set(trimmed);
      inputValue.set(trimmed);
    }}
  />
  <TextArea
    value={textAreaDraft()}
    rows={3}
    placeholder="TextArea also supports lazy trimming"
    onChange={(e) => textAreaDraft.set(e.value)}
    onBlur={() => {
      const trimmed = textAreaDraft().trim();
      textAreaDraft.set(trimmed);
      textAreaValue.set(trimmed);
    }}
  />
</Flex>`,
    render: () => {
      const inputDraft = signal("");
      const inputValue = signal("");
      const textAreaDraft = signal("");
      const textAreaValue = signal("");
      const commitInput = () => {
        const trimmed = inputDraft().trim();
        inputDraft.set(trimmed);
        inputValue.set(trimmed);
      };
      const commitArea = () => {
        const trimmed = textAreaDraft().trim();
        textAreaDraft.set(trimmed);
        textAreaValue.set(trimmed);
      };
      return (
        <Flex vertical gap={16}>
          <Input
            value={inputDraft()}
            allowClear
            placeholder="Type spaces at either end"
            onChange={(e) => inputDraft.set(e.value)}
            onBlur={commitInput}
            onPressEnter={commitInput}
          />
          <TextArea
            value={textAreaDraft()}
            rows={3}
            placeholder="TextArea also supports lazy trimming"
            onChange={(e) => textAreaDraft.set(e.value)}
            onBlur={commitArea}
          />
        </Flex>
      );
    },
  },
  {
    id: "input-demo-size",
    title: {
      zh: "三种大小",
      en: "Three sizes of Input",
    },
    description: {
      zh: "我们为 `<Input />` 输入框定义了三种尺寸（大、默认、小），高度分别为 `40px`、`32px` 和 `24px`。",
      en: "There are three sizes of an Input box: `large` (40px), `default` (32px) and `small` (24px).",
    },
    code: `import { signal } from "nsh";
import { Flex, Icon, Input } from "nui";

const value = signal("");

<Flex vertical gap="medium">
  <Input
    value={value()}
    size="large"
    placeholder="large size"
    prefix={<Icon name="user" size={16} />}
    onChange={(e) => value.set(e.value)}
  />
  <Input
    value={value()}
    placeholder="default size"
    prefix={<Icon name="user" size={14} />}
    onChange={(e) => value.set(e.value)}
  />
  <Input
    value={value()}
    size="small"
    placeholder="small size"
    prefix={<Icon name="user" size={14} />}
    onChange={(e) => value.set(e.value)}
  />
</Flex>`,
    render: () => {
      const value = signal("");
      return (
        <Flex vertical gap="medium">
          <Input
            value={value()}
            size="large"
            placeholder="large size"
            prefix={<Icon name="user" size={16} />}
            onChange={(e) => value.set(e.value)}
          />
          <Input
            value={value()}
            placeholder="default size"
            prefix={<Icon name="user" size={14} />}
            onChange={(e) => value.set(e.value)}
          />
          <Input
            value={value()}
            size="small"
            placeholder="small size"
            prefix={<Icon name="user" size={14} />}
            onChange={(e) => value.set(e.value)}
          />
        </Flex>
      );
    },
  },
  {
    id: "input-demo-variant",
    title: {
      zh: "形态变体",
      en: "Variants",
    },
    description: {
      zh: "Input 形态变体，可选 `outlined` `filled` `borderless` `underlined` 四种形态。",
      en: "Variants of Input, there are four variants: `outlined` `filled` `borderless` and `underlined`.",
    },
    code: `import { signal } from "nsh";
import { Flex, Input, InputSearch } from "nui";

const value = signal("");

<Flex vertical gap={12}>
  <Input value={value()} placeholder="Outlined" onChange={(e) => value.set(e.value)} />
  <Input value={value()} placeholder="Filled" variant="filled" onChange={(e) => value.set(e.value)} />
  <Input value={value()} placeholder="Borderless" variant="borderless" onChange={(e) => value.set(e.value)} />
  <Input value={value()} placeholder="Underlined" variant="underlined" onChange={(e) => value.set(e.value)} />
  <InputSearch value={value()} placeholder="Filled" variant="filled" onChange={(e) => value.set(e.value)} />
</Flex>`,
    render: () => {
      const value = signal("");
      return (
        <Flex vertical gap={12}>
          <Input value={value()} placeholder="Outlined" onChange={(e) => value.set(e.value)} />
          <Input value={value()} placeholder="Filled" variant="filled" onChange={(e) => value.set(e.value)} />
          <Input value={value()} placeholder="Borderless" variant="borderless" onChange={(e) => value.set(e.value)} />
          <Input value={value()} placeholder="Underlined" variant="underlined" onChange={(e) => value.set(e.value)} />
          <InputSearch value={value()} placeholder="Filled" variant="filled" onChange={(e) => value.set(e.value)} />
        </Flex>
      );
    },
  },
  {
    id: "input-demo-subcomponent-variant",
    title: {
      zh: "子组件变体配置",
      en: "Subcomponent variant config",
    },
    description: {
      zh: "对比 Input 子组件通过 `input`、子组件全局配置和组件属性设置变体的效果。",
      en: "Compare Input subcomponent variants configured through `input`, subcomponent global config, and component props.",
    },
    code: `import { ConfigProvider, Flex, InputOTP, InputPassword, InputSearch, TypographyText } from "nui";

// NSH adaptation: nui ConfigProvider applies unified variant="filled" across subcomponents
<Flex vertical gap="large">
  <Flex vertical gap="small">
    <TypographyText strong>Input.Search</TypographyText>
    <TypographyText code>ConfigProvider input</TypographyText>
    <ConfigProvider variant="filled">
      <InputSearch placeholder="Filled" />
    </ConfigProvider>
    <TypographyText code>ConfigProvider inputSearch</TypographyText>
    <ConfigProvider variant="filled">
      <InputSearch placeholder="Filled" />
    </ConfigProvider>
    <TypographyText code>Component prop</TypographyText>
    <InputSearch placeholder="Filled" variant="filled" />
  </Flex>

  <Flex vertical gap="small">
    <TypographyText strong>Input.Password</TypographyText>
    <TypographyText code>ConfigProvider input</TypographyText>
    <ConfigProvider variant="filled">
      <InputPassword placeholder="Filled" />
    </ConfigProvider>
    <TypographyText code>ConfigProvider inputPassword</TypographyText>
    <ConfigProvider variant="filled">
      <InputPassword placeholder="Filled" />
    </ConfigProvider>
    <TypographyText code>Component prop</TypographyText>
    <InputPassword placeholder="Filled" variant="filled" />
  </Flex>

  <Flex vertical gap="small">
    <TypographyText strong>Input.OTP</TypographyText>
    <TypographyText code>ConfigProvider input</TypographyText>
    <ConfigProvider variant="filled">
      <InputOTP defaultValue="111111" />
    </ConfigProvider>
    <TypographyText code>ConfigProvider otp</TypographyText>
    <ConfigProvider variant="filled">
      <InputOTP defaultValue="222222" />
    </ConfigProvider>
    <TypographyText code>Component prop</TypographyText>
    <InputOTP defaultValue="333333" variant="filled" />
  </Flex>
</Flex>`,
    render: () => (
      <Flex vertical gap="large">
        <Flex vertical gap="small">
          <TypographyText strong>Input.Search</TypographyText>
          <TypographyText code>ConfigProvider input</TypographyText>
          <ConfigProvider variant="filled">
            <InputSearch placeholder="Filled" />
          </ConfigProvider>
          <TypographyText code>ConfigProvider inputSearch</TypographyText>
          <ConfigProvider variant="filled">
            <InputSearch placeholder="Filled" />
          </ConfigProvider>
          <TypographyText code>Component prop</TypographyText>
          <InputSearch placeholder="Filled" variant="filled" />
        </Flex>

        <Flex vertical gap="small">
          <TypographyText strong>Input.Password</TypographyText>
          <TypographyText code>ConfigProvider input</TypographyText>
          <ConfigProvider variant="filled">
            <InputPassword placeholder="Filled" />
          </ConfigProvider>
          <TypographyText code>ConfigProvider inputPassword</TypographyText>
          <ConfigProvider variant="filled">
            <InputPassword placeholder="Filled" />
          </ConfigProvider>
          <TypographyText code>Component prop</TypographyText>
          <InputPassword placeholder="Filled" variant="filled" />
        </Flex>

        <Flex vertical gap="small">
          <TypographyText strong>Input.OTP</TypographyText>
          <TypographyText code>ConfigProvider input</TypographyText>
          <ConfigProvider variant="filled">
            <InputOTP defaultValue="111111" />
          </ConfigProvider>
          <TypographyText code>ConfigProvider otp</TypographyText>
          <ConfigProvider variant="filled">
            <InputOTP defaultValue="222222" />
          </ConfigProvider>
          <TypographyText code>Component prop</TypographyText>
          <InputOTP defaultValue="333333" variant="filled" />
        </Flex>
      </Flex>
    ),
  },
  {
    id: "input-demo-compact-style",
    title: {
      zh: "紧凑模式",
      en: "Compact Style",
    },
    description: {
      zh: "使用 Space.Compact 创建紧凑模式，更多请查看 [Space.Compact](/components/space#spacecompact) 文档。",
      en: "Use Space.Compact create compact style, See the [Space.Compact](/components/space#spacecompact) documentation for more.",
    },
    code: `import { Button, Icon, Input, InputSearch, Space, SpaceAddon, SpaceCompact } from "nui";

<Space orientation="vertical" size="medium" style={{ width: "100%" }}>
  <SpaceCompact>
    <Input defaultValue="26888888" />
  </SpaceCompact>
  <SpaceCompact style={{ width: "100%" }}>
    <Input style={{ width: "20%" }} defaultValue="0571" />
    <Input style={{ width: "80%" }} defaultValue="26888888" />
  </SpaceCompact>
  <SpaceCompact>
    <SpaceAddon>https://</SpaceAddon>
    <InputSearch placeholder="input search text" allowClear />
  </SpaceCompact>
  <SpaceCompact style={{ width: "100%" }}>
    <Input defaultValue="Combine input and button" style={{ flex: 1 }} />
    <Button type="primary">Submit</Button>
  </SpaceCompact>
  <SpaceCompact size="large">
    <SpaceAddon>
      <Icon name="search" size={14} />
    </SpaceAddon>
    <Input placeholder="large size" />
    <Input placeholder="another input" />
  </SpaceCompact>
</Space>`,
    render: () => (
      <Space orientation="vertical" size="medium" style={{ width: "100%" }}>
        <SpaceCompact>
          <Input defaultValue="26888888" />
        </SpaceCompact>
        <SpaceCompact style={{ width: "100%" }}>
          <Input style={{ width: "20%" }} defaultValue="0571" />
          <Input style={{ width: "80%" }} defaultValue="26888888" />
        </SpaceCompact>
        <SpaceCompact>
          <SpaceAddon>https://</SpaceAddon>
          <InputSearch placeholder="input search text" allowClear />
        </SpaceCompact>
        <SpaceCompact style={{ width: "100%" }}>
          <Input defaultValue="Combine input and button" style={{ flex: 1 }} />
          <Button type="primary">Submit</Button>
        </SpaceCompact>
        <SpaceCompact size="large">
          <SpaceAddon>
            <Icon name="search" size={14} />
          </SpaceAddon>
          <Input placeholder="large size" />
          <Input placeholder="another input" />
        </SpaceCompact>
      </Space>
    ),
  },
  {
    id: "input-demo-search-input",
    title: {
      zh: "搜索框",
      en: "Search box",
    },
    description: {
      zh: "带有搜索按钮的输入框。",
      en: "Example of creating a search box by grouping a standard input with a search button.",
    },
    code: `import { Icon, InputSearch, Space, SpaceAddon, SpaceCompact } from "nui";

const onSearch = (value: string, info?: { source?: "clear" | "input" }) => {
  console.log(info?.source, value);
};

<Space orientation="vertical">
  <InputSearch placeholder="input search text" style={{ width: 200 }} onSearch={onSearch} />
  <InputSearch placeholder="input search text" allowClear style={{ width: 200 }} onSearch={onSearch} />
  <SpaceCompact>
    <SpaceAddon>https://</SpaceAddon>
    <InputSearch placeholder="input search text" allowClear onSearch={onSearch} />
  </SpaceCompact>
  <InputSearch placeholder="input search text" enterButton onSearch={onSearch} />
  <InputSearch
    placeholder="input search text"
    allowClear
    enterButton="Search"
    size="large"
    onSearch={onSearch}
  />
  <InputSearch
    placeholder="input search text"
    enterButton="Search"
    size="large"
    suffix={<Icon svg={AUDIO_SVG} size={16} color="#1677ff" />}
    onSearch={onSearch}
  />
</Space>`,
    render: () => {
      const onSearch = (value: string, info?: { source?: "clear" | "input" }) => {
        console.log(info?.source, value);
      };
      return (
        <Space orientation="vertical">
          <InputSearch placeholder="input search text" style={{ width: 200 }} onSearch={onSearch} />
          <InputSearch placeholder="input search text" allowClear style={{ width: 200 }} onSearch={onSearch} />
          <SpaceCompact>
            <SpaceAddon>https://</SpaceAddon>
            <InputSearch placeholder="input search text" allowClear onSearch={onSearch} />
          </SpaceCompact>
          <InputSearch placeholder="input search text" enterButton onSearch={onSearch} />
          <InputSearch
            placeholder="input search text"
            allowClear
            enterButton="Search"
            size="large"
            onSearch={onSearch}
          />
          <InputSearch
            placeholder="input search text"
            enterButton="Search"
            size="large"
            suffix={<Icon svg={AUDIO_SVG} size={16} color="#1677ff" />}
            onSearch={onSearch}
          />
        </Space>
      );
    },
  },
  {
    id: "input-demo-search-input-loading",
    title: {
      zh: "搜索框 loading",
      en: "Search box with loading",
    },
    description: {
      zh: "用于 `onSearch` 的时候展示 `loading`。",
      en: "Search loading when onSearch.",
    },
    code: `import { Flex, InputSearch } from "nui";

<Flex vertical gap={16}>
  <InputSearch placeholder="input search loading default" loading />
  <InputSearch placeholder="input search loading with enterButton" loading enterButton />
  <InputSearch placeholder="input search text" enterButton="Search" size="large" loading />
</Flex>`,
    render: () => (
      <Flex vertical gap={16}>
        <InputSearch placeholder="input search loading default" loading />
        <InputSearch placeholder="input search loading with enterButton" loading enterButton />
        <InputSearch placeholder="input search text" enterButton="Search" size="large" loading />
      </Flex>
    ),
  },
  {
    id: "input-demo-textarea",
    title: {
      zh: "文本域",
      en: "TextArea",
    },
    description: {
      zh: "用于多行输入。",
      en: "For multi-line input.",
    },
    code: `import { Flex, TextArea } from "nui";

<Flex vertical gap={16}>
  <TextArea rows={4} />
  <TextArea rows={4} placeholder="maxLength is 6" maxLength={6} />
</Flex>`,
    render: () => (
      <Flex vertical gap={16}>
        <TextArea rows={4} />
        <TextArea rows={4} placeholder="maxLength is 6" maxLength={6} />
      </Flex>
    ),
  },
  {
    id: "input-demo-autosize-textarea",
    title: {
      zh: "适应文本高度的文本域",
      en: "Autosizing the height to fit the content",
    },
    description: {
      zh: "`autoSize` 属性适用于 `textarea` 节点，并且只有高度会自动变化。另外 `autoSize` 可以设定为一个对象，指定最小行数和最大行数。",
      en: "`autoSize` prop for a `textarea` type of `Input` makes the height to automatically adjust based on the content. An option object can be provided to `autoSize` to specify the minimum and maximum number of lines the textarea will automatically adjust.",
    },
    code: `import { signal } from "nsh";
import { Flex, TextArea } from "nui";

const value = signal("");

<Flex vertical gap={24}>
  <TextArea placeholder="Autosize height based on content lines" autoSize />
  <TextArea
    placeholder="Autosize height with minimum and maximum number of lines"
    autoSize={{ minRows: 2, maxRows: 6 }}
  />
  <TextArea
    value={value()}
    placeholder="Controlled autosize"
    autoSize={{ minRows: 3, maxRows: 5 }}
    onChange={(e) => value.set(e.value)}
  />
</Flex>`,
    render: () => {
      const value = signal("");
      return (
        <Flex vertical gap={24}>
          <TextArea placeholder="Autosize height based on content lines" autoSize />
          <TextArea
            placeholder="Autosize height with minimum and maximum number of lines"
            autoSize={{ minRows: 2, maxRows: 6 }}
          />
          <TextArea
            value={value()}
            placeholder="Controlled autosize"
            autoSize={{ minRows: 3, maxRows: 5 }}
            onChange={(e) => value.set(e.value)}
          />
        </Flex>
      );
    },
  },
  {
    id: "input-demo-otp",
    title: {
      zh: "一次性密码框",
      en: "OTP",
    },
    description: {
      zh: "一次性密码输入框。",
      en: "One time password input.",
    },
    code: `import { Text } from "nsh";
import { Flex, InputOTP, TypographyTitle } from "nui";

const onChange = (text: string) => console.log("onChange:", text);
const onInput = (value: string[]) => console.log("onInput:", value);

<Flex gap="medium" align="flex-start" vertical>
  <TypographyTitle level={5}>With formatter (Upcase)</TypographyTitle>
  <InputOTP formatter={(str) => str.toUpperCase()} onChange={onChange} onInput={onInput} />

  <TypographyTitle level={5}>With Disabled</TypographyTitle>
  <InputOTP disabled onChange={onChange} onInput={onInput} />

  <TypographyTitle level={5}>With Length (8)</TypographyTitle>
  <InputOTP length={8} onChange={onChange} onInput={onInput} />

  <TypographyTitle level={5}>With variant</TypographyTitle>
  <InputOTP variant="filled" onChange={onChange} onInput={onInput} />

  <TypographyTitle level={5}>With custom display character</TypographyTitle>
  <InputOTP mask="🔒" onChange={onChange} onInput={onInput} />

  <TypographyTitle level={5}>With custom VueNode separator</TypographyTitle>
  <InputOTP separator={<Text>/</Text>} onChange={onChange} onInput={onInput} />

  <TypographyTitle level={5}>With custom function separator</TypographyTitle>
  <InputOTP
    separator={(index) => <Text style={{ color: index & 1 ? "red" : "blue" }}>—</Text>}
    onChange={onChange}
    onInput={onInput}
  />
</Flex>`,
    render: () => {
      const onChange = (text: string) => console.log("onChange:", text);
      const onInput = (value: string[]) => console.log("onInput:", value);
      return (
        <Flex gap="medium" align="flex-start" vertical>
          <TypographyTitle level={5}>With formatter (Upcase)</TypographyTitle>
          <InputOTP formatter={(str) => str.toUpperCase()} onChange={onChange} onInput={onInput} />

          <TypographyTitle level={5}>With Disabled</TypographyTitle>
          <InputOTP disabled onChange={onChange} onInput={onInput} />

          <TypographyTitle level={5}>With Length (8)</TypographyTitle>
          <InputOTP length={8} onChange={onChange} onInput={onInput} />

          <TypographyTitle level={5}>With variant</TypographyTitle>
          <InputOTP variant="filled" onChange={onChange} onInput={onInput} />

          <TypographyTitle level={5}>With custom display character</TypographyTitle>
          <InputOTP mask="🔒" onChange={onChange} onInput={onInput} />

          <TypographyTitle level={5}>With custom VueNode separator</TypographyTitle>
          <InputOTP separator={<Text>/</Text>} onChange={onChange} onInput={onInput} />

          <TypographyTitle level={5}>With custom function separator</TypographyTitle>
          <InputOTP
            separator={(index) => <Text style={{ color: index & 1 ? "red" : "blue" }}>—</Text>}
            onChange={onChange}
            onInput={onInput}
          />
        </Flex>
      );
    },
  },
  {
    id: "input-demo-tooltip",
    title: {
      zh: "输入时格式化展示",
      en: "Format Tooltip Input",
    },
    description: {
      zh: "结合 [Tooltip](/components/tooltip) 组件，实现一个数值输入框，方便内容超长时的全量展现。",
      en: "You can use the Input in conjunction with [Tooltip](/components/tooltip) component to create a Numeric Input, which can provide a good experience for extra-long content display.",
    },
    code: `import { computed, signal } from "nsh";
import { Input, Tooltip } from "nui";

const value = signal("");
const inputValue = signal("");
const formatNumber = (val: number) => new Intl.NumberFormat().format(val);

const handleChange = (newVal: string) => {
  const reg = /^-?\\d*(\\.\\d*)?$/;
  if (reg.test(newVal) || newVal === "" || newVal === "-") {
    value.set(newVal);
    inputValue.set(newVal);
  } else {
    inputValue.set(value());
  }
};

const handleBlur = () => {
  let valueTemp = value();
  if (valueTemp.charAt(valueTemp.length - 1) === "." || valueTemp === "-") {
    valueTemp = valueTemp.slice(0, -1);
  }
  const cleaned = valueTemp.replace(/0*(\\d+)/, "$1");
  value.set(cleaned);
  inputValue.set(cleaned);
};

const title = computed(() => {
  const v = value();
  if (v) return v !== "-" ? formatNumber(Number(v)) : "-";
  return "Input a number";
});

<Tooltip trigger={["focus"]} title={title()} placement="topLeft">
  <Input
    value={inputValue()}
    style={{ width: 120 }}
    placeholder="Input a number"
    maxLength={16}
    onChange={(e) => handleChange(e.value)}
    onBlur={handleBlur}
  />
</Tooltip>`,
    render: () => {
      const value = signal("");
      const inputValue = signal("");
      const formatNumber = (val: number) => new Intl.NumberFormat().format(val);
      const handleChange = (newVal: string) => {
        const reg = /^-?\d*(\.\d*)?$/;
        if (reg.test(newVal) || newVal === "" || newVal === "-") {
          value.set(newVal);
          inputValue.set(newVal);
        } else {
          inputValue.set(value());
        }
      };
      const handleBlur = () => {
        let valueTemp = value();
        if (valueTemp.charAt(valueTemp.length - 1) === "." || valueTemp === "-") {
          valueTemp = valueTemp.slice(0, -1);
        }
        const cleaned = valueTemp.replace(/0*(\d+)/, "$1");
        value.set(cleaned);
        inputValue.set(cleaned);
      };
      const title = computed(() => {
        const v = value();
        if (v) return v !== "-" ? formatNumber(Number(v)) : "-";
        return "Input a number";
      });
      return (
        <Tooltip trigger={["focus"]} title={title()} placement="topLeft">
          <Input
            value={inputValue()}
            style={{ width: 120 }}
            placeholder="Input a number"
            maxLength={16}
            onChange={(e) => handleChange(e.value)}
            onBlur={handleBlur}
          />
        </Tooltip>
      );
    },
  },
  {
    id: "input-demo-presuffix",
    title: {
      zh: "前缀和后缀",
      en: "prefix and suffix",
    },
    description: {
      zh: "在输入框上添加前缀或后缀图标。",
      en: "Add a prefix or suffix icons inside input.",
    },
    code: `import { Flex, Icon, Input, InputPassword, Tooltip } from "nui";

<Flex vertical gap={16}>
  <Input
    placeholder="Enter your username"
    prefix={<Icon name="user" size={14} color="rgba(0, 0, 0, 0.25)" />}
    suffix={
      <Tooltip title="Extra information">
        <Icon name="info-circle" size={14} color="rgba(0, 0, 0, 0.45)" />
      </Tooltip>
    }
  />
  <Input prefix="￥" suffix="RMB" />
  <Input prefix="￥" suffix="RMB" disabled />
  <InputPassword
    placeholder="input password support suffix"
    suffix={<Icon name="lock" size={14} />}
  />
</Flex>`,
    render: () => (
      <Flex vertical gap={16}>
        <Input
          placeholder="Enter your username"
          prefix={<Icon name="user" size={14} color="rgba(0, 0, 0, 0.25)" />}
          suffix={
            <Tooltip title="Extra information">
              <Icon name="info-circle" size={14} color="rgba(0, 0, 0, 0.45)" />
            </Tooltip>
          }
        />
        <Input prefix="￥" suffix="RMB" />
        <Input prefix="￥" suffix="RMB" disabled />
        <InputPassword
          placeholder="input password support suffix"
          suffix={<Icon name="lock" size={14} />}
        />
      </Flex>
    ),
  },
  {
    id: "input-demo-password-input",
    title: {
      zh: "密码框",
      en: "Password box",
    },
    description: {
      zh: "密码框。",
      en: "Input type of password.",
    },
    code: `import { signal } from "nsh";
import { Button, Icon, InputPassword, Space, useToken } from "nui";

const { token } = useToken();
const passwordVisible = signal(false);

<Space orientation="vertical">
  <InputPassword placeholder="input password" />
  <InputPassword
    placeholder="input password"
    iconRender={({ visible }) =>
      visible
        ? <Icon name="eye" size={14} color={token().colorPrimary} />
        : <Icon name="eye-invisible" size={14} />
    }
  />
  <Space>
    <InputPassword
      placeholder="input password"
      visibilityToggle={{
        visible: passwordVisible(),
        onVisibleChange: (v) => passwordVisible.set(v),
      }}
    />
    <Button style={{ width: 80 }} onClick={() => passwordVisible.set(!passwordVisible())}>
      {passwordVisible() ? "Hide" : "Show"}
    </Button>
  </Space>
  <InputPassword disabled placeholder="disabled input password" />
</Space>`,
    render: () => {
      const { token } = useToken();
      const passwordVisible = signal(false);
      return (
        <Space orientation="vertical">
          <InputPassword placeholder="input password" />
          <InputPassword
            placeholder="input password"
            iconRender={({ visible }) =>
              visible ? (
                <Icon name="eye" size={14} color={token().colorPrimary} />
              ) : (
                <Icon name="eye-invisible" size={14} />
              )
            }
          />
          <Space>
            <InputPassword
              placeholder="input password"
              visibilityToggle={{
                visible: passwordVisible(),
                onVisibleChange: (v) => passwordVisible.set(v),
              }}
            />
            <Button style={{ width: 80 }} onClick={() => passwordVisible.set(!passwordVisible())}>
              {() => (passwordVisible() ? "Hide" : "Show")}
            </Button>
          </Space>
          <InputPassword disabled placeholder="disabled input password" />
        </Space>
      );
    },
  },
  {
    id: "input-demo-allowClear",
    title: {
      zh: "带移除图标",
      en: "With clear icon",
    },
    description: {
      zh: "带移除图标的输入框，点击图标删除所有内容。 Input 和 TextArea 均支持通过 `allowClear` 配置清除按钮。`tabIndex` 为 `-1` 时，清除按钮不参与 Tab 键导航。",
      en: "Input box with the remove icon, click the icon to delete everything. Both Input and TextArea support clear button configuration through `allowClear`. A clear button with `tabIndex: -1` is excluded from Tab navigation.",
    },
    code: `import { Flex, Input, TextArea } from "nui";

// NSH adaptation: nui AllowClearConfig supports boolean | { clearIcon } (no tabIndex option)
<Flex vertical gap={16}>
  <Input allowClear placeholder="input with clear icon" />
  <Input allowClear placeholder="clear icon is skipped by Tab" />
  <TextArea allowClear placeholder="textarea with clear icon" />
</Flex>`,
    render: () => (
      <Flex vertical gap={16}>
        <Input allowClear placeholder="input with clear icon" />
        <Input allowClear placeholder="clear icon is skipped by Tab" />
        <TextArea allowClear placeholder="textarea with clear icon" />
      </Flex>
    ),
  },
  {
    id: "input-demo-show-count",
    title: {
      zh: "带字数提示",
      en: "With character counting",
    },
    description: {
      zh: "展示字数提示。",
      en: "Show character counting.",
    },
    code: `import { Flex, Input, TextArea } from "nui";

const onChange = (e: { target: { value: string } }) => {
  console.log("Change:", e.target.value);
};

<Flex vertical gap={32}>
  <Input showCount maxLength={20} onChange={onChange} />
  <TextArea showCount maxLength={100} placeholder="can resize" onChange={onChange} />
  <TextArea
    showCount
    maxLength={100}
    placeholder="disable resize"
    rows={5}
    style={{ height: 120 }}
    onChange={onChange}
  />
</Flex>`,
    render: () => {
      const onChange = (e: { target: { value: string } }) => {
        console.log("Change:", e.target.value);
      };
      return (
        <Flex vertical gap={32}>
          <Input showCount maxLength={20} onChange={onChange} />
          <TextArea showCount maxLength={100} placeholder="can resize" onChange={onChange} />
          <TextArea
            showCount
            maxLength={100}
            placeholder="disable resize"
            rows={5}
            style={{ height: 120 }}
            onChange={onChange}
          />
        </Flex>
      );
    },
  },
  {
    id: "input-demo-advance-count",
    title: {
      zh: "定制计数能力",
      en: "Custom count logic",
    },
    description: {
      zh: "在某些场景下，需要定制计数能力（例如 emoji 长度以 1 计算），可以通过 `count` 属性来实现。在该模式下，通过 `count.max` 属性来超出原生 `maxLength` 的限制。",
      en: "It is necessary to customize the counting ability in some scenarios (such as emoji length is counted as 1), which can be achieved through the `count` attribute. Use `count.max` attribute exceeds the limit of the native `maxLength`.",
    },
    code: `import { signal, View } from "nsh";
import { Flex, Input, TypographyTitle } from "nui";

const value1 = signal("Hello, antdv!");
const value2 = signal("🔥🔥🔥");
const value3 = signal("🔥antdv");

<Flex vertical gap={16}>
  <View>
    <TypographyTitle level={5}>Exceed Max</TypographyTitle>
    <Input
      value={value1()}
      count={{ show: true, max: 10 }}
      onChange={(e) => value1.set(e.value)}
    />
  </View>
  <View>
    <TypographyTitle level={5}>Exceed Max</TypographyTitle>
    <Input
      value={value2()}
      count={{ show: true, strategy: (txt) => runes(txt).length }}
      onChange={(e) => value2.set(e.value)}
    />
  </View>
  <View>
    <TypographyTitle level={5}>Exceed Max</TypographyTitle>
    <Input
      value={value3()}
      count={{
        show: true,
        max: 6,
        strategy: (txt) => runes(txt).length,
        exceedFormatter: (txt, { max }) => runes(txt).slice(0, max).join(""),
      }}
      onChange={(e) => value3.set(e.value)}
    />
  </View>
</Flex>`,
    render: () => {
      const value1 = signal("Hello, antdv!");
      const value2 = signal("🔥🔥🔥");
      const value3 = signal("🔥antdv");
      return (
        <Flex vertical gap={16}>
          <View>
            <TypographyTitle level={5}>Exceed Max</TypographyTitle>
            <Input
              value={value1()}
              count={{ show: true, max: 10 }}
              onChange={(e) => value1.set(e.value)}
            />
          </View>
          <View>
            <TypographyTitle level={5}>Exceed Max</TypographyTitle>
            <Input
              value={value2()}
              count={{ show: true, strategy: (txt) => runes(txt).length }}
              onChange={(e) => value2.set(e.value)}
            />
          </View>
          <View>
            <TypographyTitle level={5}>Exceed Max</TypographyTitle>
            <Input
              value={value3()}
              count={{
                show: true,
                max: 6,
                strategy: (txt) => runes(txt).length,
                exceedFormatter: (txt, { max }) => runes(txt).slice(0, max).join(""),
              }}
              onChange={(e) => value3.set(e.value)}
            />
          </View>
        </Flex>
      );
    },
  },
  {
    id: "input-demo-status",
    title: {
      zh: "自定义状态",
      en: "Status",
    },
    description: {
      zh: "使用 `status` 为 Input 添加状态，可选 `error` 或者 `warning`。",
      en: "Add status to Input with `status`, which could be `error` or `warning`.",
    },
    code: `import { Icon, Input, Space } from "nui";

<Space orientation="vertical" style={{ width: "100%" }}>
  <Input status="error" placeholder="Error" />
  <Input status="warning" placeholder="Warning" />
  <Input status="error" placeholder="Error with prefix" prefix={<Icon name="clock-circle" size={14} />} />
  <Input status="warning" placeholder="Warning with prefix" prefix={<Icon name="clock-circle" size={14} />} />
</Space>`,
    render: () => (
      <Space orientation="vertical" style={{ width: "100%" }}>
        <Input status="error" placeholder="Error" />
        <Input status="warning" placeholder="Warning" />
        <Input
          status="error"
          placeholder="Error with prefix"
          prefix={<Icon name="clock-circle" size={14} />}
        />
        <Input
          status="warning"
          placeholder="Warning with prefix"
          prefix={<Icon name="clock-circle" size={14} />}
        />
      </Space>
    ),
  },
  {
    id: "input-demo-focus",
    title: {
      zh: "聚焦",
      en: "Focus",
    },
    description: {
      zh: "聚焦额外配置属性。",
      en: "Focus with additional option.",
    },
    code: `import { signal } from "nsh";
import { Button, Input, Space, Switch, TextArea, type InputRef } from "nui";

const value = signal("Ant Design love you!");
const isInput = signal(true);
let inputRef: InputRef | null = null;

// NSH adaptation: InputRef.focus() focuses the native input control
const handleFocus = () => {
  inputRef?.focus();
};

<Space orientation="vertical" style={{ width: "100%" }}>
  <Space wrap>
    <Button onClick={handleFocus}>Focus at first</Button>
    <Button onClick={handleFocus}>Focus at last</Button>
    <Button onClick={handleFocus}>Focus to select all</Button>
    <Button onClick={handleFocus}>Focus prevent scroll</Button>
    <Switch
      checked={isInput()}
      checkedChildren="Input"
      unCheckedChildren="TextArea"
      onChange={(checked) => isInput.set(Boolean(checked))}
    />
  </Space>
  <If
    when={isInput()}
    else={
      <TextArea
        ref={(el) => { inputRef = el; }}
        value={value()}
        style={{ width: "100%" }}
        onChange={(e) => value.set(e.value)}
      />
    }
  >
    <Input
      ref={(el) => { inputRef = el; }}
      value={value()}
      style={{ width: "100%" }}
      onChange={(e) => value.set(e.value)}
    />
  </If>
</Space>`,
    render: () => {
      const value = signal("Ant Design love you!");
      const isInput = signal(true);
      let inputRef: InputRef | null = null;
      const handleFocus = () => {
        inputRef?.focus();
      };
      return (
        <Space orientation="vertical" style={{ width: "100%" }}>
          <Space wrap>
            <Button onClick={handleFocus}>Focus at first</Button>
            <Button onClick={handleFocus}>Focus at last</Button>
            <Button onClick={handleFocus}>Focus to select all</Button>
            <Button onClick={handleFocus}>Focus prevent scroll</Button>
            <Switch
              checked={isInput()}
              checkedChildren="Input"
              unCheckedChildren="TextArea"
              onChange={(checked) => isInput.set(Boolean(checked))}
            />
          </Space>
          <If
            when={isInput()}
            else={
              <TextArea
                ref={(el) => {
                  inputRef = el;
                }}
                value={value()}
                style={{ width: "100%" }}
                onChange={(e) => value.set(e.value)}
              />
            }
          >
            <Input
              ref={(el) => {
                inputRef = el;
              }}
              value={value()}
              style={{ width: "100%" }}
              onChange={(e) => value.set(e.value)}
            />
          </If>
        </Space>
      );
    },
  },
  {
    id: "input-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Input 的[语义化结构](#semantic-input)样式。",
      en: "You can customize the [semantic dom](#semantic-input) style of Input by passing objects/functions through `classes` and `styles`.",
    },
    code: `import {
  Flex,
  Input,
  InputOTP,
  InputPassword,
  InputSearch,
  TextArea,
  type InputOTPProps,
  type InputPasswordProps,
  type InputProps,
  type InputSearchProps,
  type TextAreaProps,
} from "nui";

const effectRoot = { borderWidth: 1, borderRadius: 6 };

const stylesFn: InputProps["styles"] = (info) =>
  info.props.size === "medium"
    ? { root: { ...effectRoot, borderColor: "#696FC7" } }
    : { root: effectRoot };

const stylesFnTextArea: TextAreaProps["styles"] = (info) =>
  info.props.showCount
    ? { root: { ...effectRoot, borderColor: "#BDE3C3" }, count: { color: "#BDE3C3" } }
    : { root: effectRoot };

const stylesFnPassword: InputPasswordProps["styles"] = (info) =>
  info.props.size === "medium"
    ? { root: { ...effectRoot, borderColor: "#F5D3C4" } }
    : { root: effectRoot };

const stylesFnOTP: InputOTPProps["styles"] = (info) =>
  info.props.size === "medium"
    ? { root: { borderWidth: 0 }, input: { borderColor: "#6E8CFB", width: 32 } }
    : {};

const stylesFnSearch: InputSearchProps["styles"] = (info) =>
  info.props.size === "large"
    ? {
        root: { borderWidth: 0 },
        input: { color: "#4DA8DA", borderColor: "#4DA8DA" },
        prefix: { color: "#4DA8DA" },
        suffix: { color: "#4DA8DA" },
        count: { color: "#4DA8DA" },
      }
    : {};

<Flex vertical gap="large">
  <Input styles={{ root: effectRoot }} placeholder="Object" />
  <Input styles={stylesFn} placeholder="Function" size="medium" />
  <TextArea styles={stylesFnTextArea} placeholder="Textarea" showCount />
  <InputPassword styles={stylesFnPassword} placeholder="Password" size="medium" />
  <InputOTP styles={stylesFnOTP} size="medium" length={6} separator="*" />
  <InputSearch styles={stylesFnSearch} placeholder="Search" size="large" />
</Flex>`,
    render: () => {
      const effectRoot = { borderWidth: 1, borderRadius: 6 };
      const stylesFn: InputProps["styles"] = (info) =>
        info.props.size === "medium"
          ? { root: { ...effectRoot, borderColor: "#696FC7" } }
          : { root: effectRoot };
      const stylesFnTextArea: TextAreaProps["styles"] = (info) =>
        info.props.showCount
          ? { root: { ...effectRoot, borderColor: "#BDE3C3" }, count: { color: "#BDE3C3" } }
          : { root: effectRoot };
      const stylesFnPassword: InputPasswordProps["styles"] = (info) =>
        info.props.size === "medium"
          ? { root: { ...effectRoot, borderColor: "#F5D3C4" } }
          : { root: effectRoot };
      const stylesFnOTP: InputOTPProps["styles"] = (info) =>
        info.props.size === "medium"
          ? { root: { borderWidth: 0 }, input: { borderColor: "#6E8CFB", width: 32 } }
          : {};
      const stylesFnSearch: InputSearchProps["styles"] = (info) =>
        info.props.size === "large"
          ? {
              root: { borderWidth: 0 },
              input: { color: "#4DA8DA", borderColor: "#4DA8DA" },
              prefix: { color: "#4DA8DA" },
              suffix: { color: "#4DA8DA" },
              count: { color: "#4DA8DA" },
            }
          : {};
      return (
        <Flex vertical gap="large">
          <Input styles={{ root: effectRoot }} placeholder="Object" />
          <Input styles={stylesFn} placeholder="Function" size="medium" />
          <TextArea styles={stylesFnTextArea} placeholder="Textarea" showCount />
          <InputPassword styles={stylesFnPassword} placeholder="Password" size="medium" />
          <InputOTP styles={stylesFnOTP} size="medium" length={6} separator="*" />
          <InputSearch styles={stylesFnSearch} placeholder="Search" size="large" />
        </Flex>
      );
    },
  },
];
