import { signal, View } from "nsh";
import {
  Button,
  ConfigProvider,
  Divider,
  Dropdown,
  Flex,
  Icon,
  message,
  Radio,
  Space,
  Tooltip,
  useResponsive,
  useToken,
  type ButtonColorType,
  type ButtonProps,
  type ButtonVariantType,
  type MenuProps,
  type SizeType,
} from "nui";
import type { DemoItemSpec } from "../../types";

const ANTDV_NEXT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>`;

const POWEROFF_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v9"/><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/></svg>`;

const COLOR_ROWS: ButtonColorType[] = ["default", "primary", "danger", "pink", "purple", "cyan"];
const VARIANTS: ButtonVariantType[] = ["solid", "outlined", "dashed", "filled", "text", "link"];
const VARIANT_LABELS: Record<ButtonVariantType, string> = {
  solid: "Solid",
  outlined: "Outlined",
  dashed: "Dashed",
  filled: "Filled",
  text: "Text",
  link: "Link",
};

const GHOST_WRAPPER_BG = "#bec8c8";

export const BUTTON_DEMOS: DemoItemSpec[] = [
  {
    id: "button-demo-basic",
    title: {
      zh: "语法糖",
      en: "Syntactic sugar",
    },
    description: {
      zh: "通过 `type` 语法糖，使用预设的按钮样式：主按钮、次按钮、虚线按钮、文本按钮和链接按钮。推荐主按钮在同一个操作区域最多出现一次。",
      en: "Through the `type` syntactic sugar, use the preset button styles: `primary` buttons, `default` buttons, `dashed` buttons, `text` buttons, and `link` buttons.",
    },
    code: `import { Button, Flex } from "nui";

<Flex gap="small" wrap>
  <Button type="primary">Primary Button</Button>
  <Button>Default Button</Button>
  <Button type="dashed">Dashed Button</Button>
  <Button type="text">Text Button</Button>
  <Button type="link">Link Button</Button>
</Flex>`,
    render: () => (
      <Flex gap="small" wrap>
        <Button type="primary">Primary Button</Button>
        <Button>Default Button</Button>
        <Button type="dashed">Dashed Button</Button>
        <Button type="text">Text Button</Button>
        <Button type="link">Link Button</Button>
      </Flex>
    ),
  },
  {
    id: "button-demo-color-variant",
    title: {
      zh: "颜色与变体",
      en: "Color & Variant",
    },
    description: {
      zh: "同时设置 `color` 和 `variant` 属性，可以衍生出更多的变体按钮。",
      en: "You can set the `color` and `variant` attributes at the same time can derive more variant buttons.",
    },
    span: 2,
    code: `import { Button, ConfigProvider, Flex, useResponsive } from "nui";

const screens = useResponsive();

<ConfigProvider componentSize={screens().xl ? "medium" : "small"}>
  <Flex vertical gap="small">
    <Flex gap="small" wrap>
      <Button color="default" variant="solid">Solid</Button>
      <Button color="default" variant="outlined">Outlined</Button>
      <Button color="default" variant="dashed">Dashed</Button>
      <Button color="default" variant="filled">Filled</Button>
      <Button color="default" variant="text">Text</Button>
      <Button color="default" variant="link">Link</Button>
    </Flex>
    {/* primary, danger, pink, purple, cyan */}
  </Flex>
</ConfigProvider>`,
    render: () => {
      const screens = useResponsive();
      return (
        <ConfigProvider componentSize={screens().xl ? "medium" : "small"}>
          <Flex vertical gap="small">
            <Each of={COLOR_ROWS} key={(color) => color}>
              {(color) => (
                <Flex gap="small" wrap>
                  <Each of={VARIANTS} key={(variant) => variant}>
                    {(variant) => (
                      <Button color={color()} variant={variant()}>
                        {VARIANT_LABELS[variant()]}
                      </Button>
                    )}
                  </Each>
                </Flex>
              )}
            </Each>
          </Flex>
        </ConfigProvider>
      );
    },
  },
  {
    id: "button-demo-icon",
    title: {
      zh: "按钮图标",
      en: "Icon",
    },
    description: {
      zh: "可以通过 `icon` 属性/插槽添加图标。",
      en: "You can add an icon using the `icon` prop/slot.",
    },
    code: `import { Button, Flex, Icon } from "nui";

<Flex gap="small" vertical>
  <Flex wrap gap="small">
    <Button type="primary" shape="circle" icon={<Icon name="search" size={14} />} />
    <Button type="primary" shape="circle">A</Button>
    <Button type="primary" icon={<Icon name="search" size={14} />}>Search</Button>
    <Button shape="circle" icon={<Icon name="search" size={14} />} />
    <Button icon={<Icon name="search" size={14} />}>Search</Button>
  </Flex>
  <Flex wrap gap="small">
    <Button shape="circle" icon={<Icon name="search" size={14} />} />
    <Button icon={<Icon name="search" size={14} />}>Search</Button>
    <Button type="dashed" shape="circle" icon={<Icon name="search" size={14} />} />
    <Button type="dashed" icon={<Icon name="search" size={14} />}>Search</Button>
    <Button href="https://www.google.com" target="_blank" icon={<Icon name="search" size={14} />} />
  </Flex>
</Flex>`,
    render: () => (
      <Flex gap="small" vertical>
        <Flex wrap gap="small">
          <Button type="primary" shape="circle" accessibilityLabel="Search" icon={<Icon name="search" size={14} />} />
          <Button type="primary" shape="circle">A</Button>
          <Button type="primary" icon={<Icon name="search" size={14} />}>Search</Button>
          <Button shape="circle" accessibilityLabel="Search" icon={<Icon name="search" size={14} />} />
          <Button icon={<Icon name="search" size={14} />}>Search</Button>
        </Flex>
        <Flex wrap gap="small">
          <Button shape="circle" accessibilityLabel="Search" icon={<Icon name="search" size={14} />} />
          <Button icon={<Icon name="search" size={14} />}>Search</Button>
          <Button type="dashed" shape="circle" accessibilityLabel="Search" icon={<Icon name="search" size={14} />} />
          <Button type="dashed" icon={<Icon name="search" size={14} />}>Search</Button>
          <Button
            href="https://www.google.com"
            target="_blank"
            accessibilityLabel="Search on Google"
            icon={<Icon name="search" size={14} />}
          />
        </Flex>
      </Flex>
    ),
  },
  {
    id: "button-demo-icon-placement",
    title: {
      zh: "按钮图标位置",
      en: "Icon Placement",
    },
    description: {
      zh: "通过设置 `iconPlacement` 为 `start` 或 `end` 分别设置按钮图标的位置。",
      en: "You can set the position of a button's icon by setting the `iconPlacement` to `start` or `end` respectively.",
    },
    code: `import { signal } from "nsh";
import { Button, Divider, Flex, Icon, Radio, Space, Tooltip } from "nui";

const position = signal<"start" | "end">("end");

<Space>
  <Radio.Group
    value={position()}
    optionType="button"
    onChange={(v) => position.set(v as "start" | "end")}
  >
    <Radio.Button value="start">start</Radio.Button>
    <Radio.Button value="end">end</Radio.Button>
  </Radio.Group>
</Space>
<Divider titlePlacement="start" plain>Preview</Divider>
<Flex gap="small" vertical>
  <Button type="primary" iconPlacement={position()} icon={<Icon name="search" size={14} />}>
    Search
  </Button>
  <Button type="primary" loading iconPlacement={position()}>
    Loading
  </Button>
</Flex>`,
    render: () => {
      const position = signal<"start" | "end">("end");
      return (
        <View style={{ width: "100%" }}>
          <Space>
            <Radio.Group
              value={position()}
              optionType="button"
              onChange={(v) => position.set(v as "start" | "end")}
            >
              <Radio.Button value="start">start</Radio.Button>
              <Radio.Button value="end">end</Radio.Button>
            </Radio.Group>
          </Space>
          <Divider titlePlacement="start" plain>
            Preview
          </Divider>
          <Flex gap="small" vertical>
            <Flex wrap gap="small">
              <Tooltip title="search">
                <Button
                  type="primary"
                  shape="circle"
                  accessibilityLabel="Search"
                  icon={<Icon name="search" size={14} />}
                />
              </Tooltip>
              <Button type="primary" shape="circle">A</Button>
              <Button
                type="primary"
                iconPlacement={position()}
                icon={<Icon name="search" size={14} />}
              >
                Search
              </Button>
              <Tooltip title="search">
                <Button
                  shape="circle"
                  accessibilityLabel="Search"
                  icon={<Icon name="search" size={14} />}
                />
              </Tooltip>
              <Button
                iconPlacement={position()}
                icon={<Icon name="search" size={14} />}
              >
                Search
              </Button>
            </Flex>
            <Flex wrap gap="small">
              <Tooltip title="search">
                <Button
                  shape="circle"
                  accessibilityLabel="Search"
                  icon={<Icon name="search" size={14} />}
                />
              </Tooltip>
              <Button
                type="text"
                iconPlacement={position()}
                icon={<Icon name="search" size={14} />}
              >
                Search
              </Button>
              <Tooltip title="search">
                <Button
                  type="dashed"
                  shape="circle"
                  accessibilityLabel="Search"
                  icon={<Icon name="search" size={14} />}
                />
              </Tooltip>
              <Button
                type="dashed"
                iconPlacement={position()}
                icon={<Icon name="search" size={14} />}
              >
                Search
              </Button>
              <Button
                href="https://www.google.com"
                target="_blank"
                iconPlacement={position()}
                accessibilityLabel="Search on Google"
                icon={<Icon name="search" size={14} />}
              />
              <Button type="primary" loading iconPlacement={position()}>
                Loading
              </Button>
            </Flex>
          </Flex>
        </View>
      );
    },
  },
  {
    id: "button-demo-disabled",
    title: {
      zh: "不可用状态",
      en: "Disabled",
    },
    description: {
      zh: "添加 `disabled` 属性即可让按钮处于不可用状态，同时按钮样式也会改变。",
      en: "To mark a button as disabled, add the `disabled` property to the `Button`.",
    },
    code: `import { Button, Flex } from "nui";

<Flex gap="small" align="flex-start" vertical>
  <Flex gap="small">
    <Button type="primary">Primary</Button>
    <Button type="primary" disabled>Primary(disabled)</Button>
  </Flex>
  <Flex gap="small">
    <Button>Default</Button>
    <Button disabled>Default(disabled)</Button>
  </Flex>
  <Flex gap="small">
    <Button type="dashed">Dashed</Button>
    <Button type="dashed" disabled>Dashed(disabled)</Button>
  </Flex>
  <Flex gap="small">
    <Button type="text">Text</Button>
    <Button type="text" disabled>Text(disabled)</Button>
  </Flex>
  <Flex gap="small">
    <Button type="link">Link</Button>
    <Button type="link" disabled>Link(disabled)</Button>
  </Flex>
  <Flex gap="small">
    <Button type="primary" href="https://antdv-next.com/index-cn">Href Primary</Button>
    <Button type="primary" href="https://antdv-next.com/index-cn" disabled>Href Primary(disabled)</Button>
  </Flex>
  <Flex gap="small">
    <Button danger>Danger Default</Button>
    <Button danger disabled>Danger Default(disabled)</Button>
  </Flex>
  <Flex gap="small">
    <Button danger type="text">Danger Text</Button>
    <Button danger type="text" disabled>Danger Text(disabled)</Button>
  </Flex>
  <Flex gap="small">
    <Button type="link" danger>Danger Link</Button>
    <Button type="link" danger disabled>Danger Link(disabled)</Button>
  </Flex>
  <Flex gap="small" style={{ backgroundColor: "#bec8c8", padding: 16 }}>
    <Button ghost>Ghost</Button>
    <Button ghost disabled>Ghost(disabled)</Button>
  </Flex>
</Flex>`,
    render: () => {
      const { token } = useToken();
      return (
        <Flex gap="small" align="flex-start" vertical>
          <Flex gap="small" wrap>
            <Button type="primary">Primary</Button>
            <Button type="primary" disabled>Primary(disabled)</Button>
          </Flex>
          <Flex gap="small" wrap>
            <Button>Default</Button>
            <Button disabled>Default(disabled)</Button>
          </Flex>
          <Flex gap="small" wrap>
            <Button type="dashed">Dashed</Button>
            <Button type="dashed" disabled>Dashed(disabled)</Button>
          </Flex>
          <Flex gap="small" wrap>
            <Button type="text">Text</Button>
            <Button type="text" disabled>Text(disabled)</Button>
          </Flex>
          <Flex gap="small" wrap>
            <Button type="link">Link</Button>
            <Button type="link" disabled>Link(disabled)</Button>
          </Flex>
          <Flex gap="small" wrap>
            <Button type="primary" href="https://antdv-next.com/index-cn">
              Href Primary
            </Button>
            <Button type="primary" href="https://antdv-next.com/index-cn" disabled>
              Href Primary(disabled)
            </Button>
          </Flex>
          <Flex gap="small" wrap>
            <Button danger>Danger Default</Button>
            <Button danger disabled>Danger Default(disabled)</Button>
          </Flex>
          <Flex gap="small" wrap>
            <Button danger type="text">Danger Text</Button>
            <Button danger type="text" disabled>Danger Text(disabled)</Button>
          </Flex>
          <Flex gap="small" wrap>
            <Button type="link" danger>Danger Link</Button>
            <Button type="link" danger disabled>Danger Link(disabled)</Button>
          </Flex>
          <Flex
            gap="small"
            wrap
            style={{
              backgroundColor: GHOST_WRAPPER_BG,
              padding: 16,
              borderRadius: token().borderRadius,
            }}
          >
            <Button ghost>Ghost</Button>
            <Button ghost disabled>Ghost(disabled)</Button>
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "button-demo-loading",
    title: {
      zh: "加载中状态",
      en: "Loading",
    },
    description: {
      zh: "添加 `loading` 属性即可让按钮处于加载状态，`loading.icon` 可以自定义加载图标，最后三个按钮演示点击后进入加载状态。",
      en: "A loading indicator can be added to a button by setting the `loading` property on the `Button`. The `loading.icon` can be used to customize the loading icon.",
    },
    code: `import { signal } from "nsh";
import { Button, Flex, Icon } from "nui";

const loadings = signal<boolean[]>([false, false, false, false]);
const enterLoading = (index: number) => {
  loadings.update((prev) => prev.map((v, i) => (i === index ? true : v)));
  setTimeout(() => {
    loadings.update((prev) => prev.map((v, i) => (i === index ? false : v)));
  }, 3000);
};

<Flex gap="small" vertical>
  <Flex gap="small" align="center" wrap>
    <Button type="primary" loading>Loading</Button>
    <Button type="primary" size="small" loading>Loading</Button>
    <Button type="primary" loading icon={<Icon svg={POWEROFF_SVG} size={14} />} />
    <Button type="primary" loading={{ icon: <Icon name="sync" spin size={14} /> }}>
      Loading Icon
    </Button>
  </Flex>
  <Flex gap="small" wrap>
    <Button type="primary" loading={loadings()[0]} onClick={() => enterLoading(0)}>
      Icon Start
    </Button>
    <Button type="primary" loading={loadings()[2]} iconPlacement="end" onClick={() => enterLoading(2)}>
      Icon End
    </Button>
    <Button type="primary" loading={loadings()[1]} icon={<Icon svg={POWEROFF_SVG} size={14} />} onClick={() => enterLoading(1)}>
      Icon Replace
    </Button>
    <Button type="primary" loading={loadings()[3]} icon={<Icon svg={POWEROFF_SVG} size={14} />} onClick={() => enterLoading(3)} />
    <Button
      type="primary"
      loading={loadings()[3] ? { icon: <Icon name="sync" spin size={14} /> } : false}
      icon={<Icon svg={POWEROFF_SVG} size={14} />}
      onClick={() => enterLoading(3)}
    >
      Loading Icon
    </Button>
  </Flex>
</Flex>`,
    render: () => {
      const loadings = signal<boolean[]>([false, false, false, false]);
      const enterLoading = (index: number) => {
        loadings.update((prev) => prev.map((v, i) => (i === index ? true : v)));
        setTimeout(() => {
          loadings.update((prev) => prev.map((v, i) => (i === index ? false : v)));
        }, 3000);
      };
      return (
        <Flex gap="small" vertical>
          <Flex gap="small" align="center" wrap>
            <Button type="primary" loading>Loading</Button>
            <Button type="primary" size="small" loading>Loading</Button>
            <Button
              type="primary"
              loading
              accessibilityLabel="Power"
              icon={<Icon svg={POWEROFF_SVG} size={14} />}
            />
            <Button
              type="primary"
              loading={{ icon: <Icon name="sync" spin size={14} /> }}
            >
              Loading Icon
            </Button>
          </Flex>
          <Flex gap="small" wrap>
            <Button type="primary" loading={loadings()[0]} onClick={() => enterLoading(0)}>
              Icon Start
            </Button>
            <Button
              type="primary"
              loading={loadings()[2]}
              iconPlacement="end"
              onClick={() => enterLoading(2)}
            >
              Icon End
            </Button>
            <Button
              type="primary"
              loading={loadings()[1]}
              icon={<Icon svg={POWEROFF_SVG} size={14} />}
              onClick={() => enterLoading(1)}
            >
              Icon Replace
            </Button>
            <Button
              type="primary"
              loading={loadings()[3]}
              accessibilityLabel="Power"
              icon={<Icon svg={POWEROFF_SVG} size={14} />}
              onClick={() => enterLoading(3)}
            />
            <Button
              type="primary"
              loading={loadings()[3] ? { icon: <Icon name="sync" spin size={14} /> } : false}
              icon={<Icon svg={POWEROFF_SVG} size={14} />}
              onClick={() => enterLoading(3)}
            >
              Loading Icon
            </Button>
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "button-demo-ghost",
    title: {
      zh: "幽灵按钮",
      en: "Ghost Button",
    },
    description: {
      zh: "幽灵按钮将按钮的内容反色，背景变为透明，常用在有色背景上。",
      en: "The `ghost` property will make a button's background transparent, this is commonly used in colored background.",
    },
    code: `import { Button, Flex } from "nui";

<Flex wrap gap="small" style={{ backgroundColor: "#bec8c8", padding: 16 }}>
  <Button type="primary" ghost>Primary</Button>
  <Button ghost>Default</Button>
  <Button type="dashed" ghost>Dashed</Button>
  <Button type="primary" danger ghost>Danger</Button>
</Flex>`,
    render: () => {
      const { token } = useToken();
      return (
        <Flex
          wrap
          gap="small"
          style={{
            backgroundColor: GHOST_WRAPPER_BG,
            padding: 16,
            borderRadius: token().borderRadius,
          }}
        >
          <Button type="primary" ghost>Primary</Button>
          <Button ghost>Default</Button>
          <Button type="dashed" ghost>Dashed</Button>
          <Button type="primary" danger ghost>Danger</Button>
        </Flex>
      );
    },
  },
  {
    id: "button-demo-size",
    title: {
      zh: "按钮尺寸",
      en: "Size",
    },
    description: {
      zh: "按钮有大、中、小三种尺寸。 通过设置 `size` 为 `large` `small` 分别把按钮设为大、小尺寸。若不设置 `size`，则尺寸默认为中。",
      en: "Antdv Next supports three sizes of buttons: small, default and large. If a large or small button is desired, set the `size` property to either `large` or `small` respectively. Omit the `size` property for a button with the default size.",
    },
    code: `import { signal } from "nsh";
import { Button, Divider, Flex, Icon, Radio, type SizeType } from "nui";

const size = signal<SizeType>("large");

<Radio.Group value={size()} optionType="button" onChange={(v) => size.set(v as SizeType)}>
  <Radio.Button value="large">Large</Radio.Button>
  <Radio.Button value="middle">Default</Radio.Button>
  <Radio.Button value="small">Small</Radio.Button>
</Radio.Group>
<Divider titlePlacement="start" plain>Preview</Divider>
<Flex gap="small" align="flex-start" vertical>
  <Flex gap="small" wrap>
    <Button type="primary" size={size()}>Primary</Button>
    <Button size={size()}>Default</Button>
    <Button type="dashed" size={size()}>Dashed</Button>
  </Flex>
  <Button type="link" size={size()}>Link</Button>
  <Flex gap="small" wrap>
    <Button type="primary" size={size()} icon={<Icon name="download" size={14} />} />
    <Button type="primary" shape="circle" size={size()} icon={<Icon name="download" size={14} />} />
    <Button type="primary" shape="round" size={size()} icon={<Icon name="download" size={14} />} />
    <Button type="primary" shape="round" size={size()} icon={<Icon name="download" size={14} />}>
      Download
    </Button>
    <Button type="primary" size={size()} icon={<Icon name="download" size={14} />}>
      Download
    </Button>
  </Flex>
</Flex>`,
    render: () => {
      const size = signal<SizeType>("large");
      return (
        <View style={{ width: "100%" }}>
          <Radio.Group
            value={size()}
            optionType="button"
            onChange={(v) => size.set(v as SizeType)}
          >
            <Radio.Button value="large">Large</Radio.Button>
            <Radio.Button value="middle">Default</Radio.Button>
            <Radio.Button value="small">Small</Radio.Button>
          </Radio.Group>
          <Divider titlePlacement="start" plain>
            Preview
          </Divider>
          <Flex gap="small" align="flex-start" vertical>
            <Flex gap="small" wrap>
              <Button type="primary" size={size()}>Primary</Button>
              <Button size={size()}>Default</Button>
              <Button type="dashed" size={size()}>Dashed</Button>
            </Flex>
            <Button type="link" size={size()}>Link</Button>
            <Flex gap="small" wrap>
              <Button
                type="primary"
                size={size()}
                accessibilityLabel="Download"
                icon={<Icon name="download" size={14} />}
              />
              <Button
                type="primary"
                shape="circle"
                size={size()}
                accessibilityLabel="Download"
                icon={<Icon name="download" size={14} />}
              />
              <Button
                type="primary"
                shape="round"
                size={size()}
                accessibilityLabel="Download"
                icon={<Icon name="download" size={14} />}
              />
              <Button
                type="primary"
                shape="round"
                size={size()}
                icon={<Icon name="download" size={14} />}
              >
                Download
              </Button>
              <Button
                type="primary"
                size={size()}
                icon={<Icon name="download" size={14} />}
              >
                Download
              </Button>
            </Flex>
          </Flex>
        </View>
      );
    },
  },
  {
    id: "button-demo-danger",
    title: {
      zh: "危险按钮",
      en: "Danger Buttons",
    },
    description: {
      zh: "`danger` 属性使按钮呈现危险语义样式，可与任意按钮类型组合使用。",
      en: "The `danger` property renders a button with danger semantics and can be combined with any button type.",
    },
    code: `import { Button, Flex } from "nui";

<Flex wrap gap="small">
  <Button type="primary" danger>Primary</Button>
  <Button danger>Default</Button>
  <Button type="dashed" danger>Dashed</Button>
  <Button type="text" danger>Text</Button>
  <Button type="link" danger>Link</Button>
</Flex>`,
    render: () => (
      <Flex wrap gap="small">
        <Button type="primary" danger>Primary</Button>
        <Button danger>Default</Button>
        <Button type="dashed" danger>Dashed</Button>
        <Button type="text" danger>Text</Button>
        <Button type="link" danger>Link</Button>
      </Flex>
    ),
  },
  {
    id: "button-demo-multiple",
    title: {
      zh: "多个按钮组合",
      en: "Multiple Buttons",
    },
    description: {
      zh: "按钮组合使用时，推荐使用 1 个主操作 + n 个次操作，3 个以上操作时把更多操作放到 [Dropdown](/components/dropdown#dropdown-demo-dropdown-button) 中组合使用。",
      en: "If you need several buttons, we recommend that you use 1 primary button + n secondary buttons. If there are more than three operations, you can group some of them into a [Dropdown](/components/dropdown#dropdown-demo-dropdown-button).",
    },
    code: `import { Button, Dropdown, Flex, Icon, message, Space } from "nui";

const items = [
  { key: "1", label: "1st item" },
  { key: "2", label: "2nd item" },
  { key: "3", label: "3rd item" },
];

<Flex align="flex-start" gap="small" vertical>
  <Button type="primary">primary</Button>
  <Button>secondary</Button>
  <Space.Compact>
    <Button>Actions</Button>
    <Dropdown
      placement="bottomRight"
      menu={{ items, onClick: (e) => message.info(\`Clicked item \${e.key}\`) }}
    >
      <Button icon={<Icon name="ellipsis" size={14} />} />
    </Dropdown>
  </Space.Compact>
</Flex>`,
    render: () => {
      const items: MenuProps["items"] = [
        { key: "1", label: "1st item" },
        { key: "2", label: "2nd item" },
        { key: "3", label: "3rd item" },
      ];
      return (
        <Flex align="flex-start" gap="small" vertical>
          <Button type="primary">primary</Button>
          <Button>secondary</Button>
          <Space.Compact>
            <Button>Actions</Button>
            <Dropdown
              placement="bottomRight"
              menu={{
                items,
                onClick: (info) => message.info(`Clicked item ${info.key}`),
              }}
            >
              <Button
                accessibilityLabel="More actions"
                icon={<Icon name="ellipsis" size={14} />}
              />
            </Dropdown>
          </Space.Compact>
        </Flex>
      );
    },
  },
  {
    id: "button-demo-block",
    title: {
      zh: "Block 按钮",
      en: "Block Button",
    },
    description: {
      zh: "`block` 属性将使按钮适合其父宽度。",
      en: "The `block` property will make a button fit to its parent width.",
    },
    code: `import { Button, Flex } from "nui";

<Flex vertical gap="small" style={{ width: "100%" }}>
  <Button type="primary" block>Primary</Button>
  <Button block>Default</Button>
  <Button type="dashed" block>Dashed</Button>
  <Button disabled block>disabled</Button>
  <Button type="text" block>text</Button>
  <Button type="link" block>Link</Button>
</Flex>`,
    render: () => (
      <Flex vertical gap="small" style={{ width: "100%" }}>
        <Button type="primary" block>Primary</Button>
        <Button block>Default</Button>
        <Button type="dashed" block>Dashed</Button>
        <Button disabled block>disabled</Button>
        <Button type="text" block>text</Button>
        <Button type="link" block>Link</Button>
      </Flex>
    ),
  },
  {
    id: "button-demo-linear-gradient",
    title: {
      zh: "渐变按钮",
      en: "Gradient Button",
    },
    description: {
      zh: "通过 ConfigProvider 设置 `button.classes` 可以添加自定义样式,这里展示了如何为按钮添加渐变色效果。",
      en: "You can add custom styles by setting `button.classes` in ConfigProvider. This example shows how to add a gradient effect to buttons.",
    },
    code: `import { Button, ConfigProvider, Icon, Space } from "nui";

<Space>
  <ConfigProvider
    components={{
      button: {
        styles: {
          root: {
            backgroundImage: "linear-gradient(135deg, #6253e1, #04befe)",
            borderColor: "transparent",
          },
        },
      },
    }}
  >
    <Button type="primary" size="large" icon={<Icon svg={ANTDV_NEXT_SVG} size={16} />}>
      Gradient Button
    </Button>
  </ConfigProvider>
  <Button size="large">Button</Button>
</Space>`,
    render: () => (
      <Space>
        <ConfigProvider
          components={{
            button: {
              styles: {
                root: {
                  backgroundImage: "linear-gradient(135deg, #6253e1, #04befe)",
                  borderColor: "transparent",
                },
              },
            },
          }}
        >
          <Button
            type="primary"
            size="large"
            icon={<Icon svg={ANTDV_NEXT_SVG} size={16} />}
          >
            Gradient Button
          </Button>
        </ConfigProvider>
        <Button size="large">Button</Button>
      </Space>
    ),
  },
  {
    id: "button-demo-chinese-space",
    title: {
      zh: "移除两个汉字之间的空格",
      en: "移除两个汉字之间的空格",
    },
    description: {
      zh: "我们默认在两个汉字之间添加空格，可以通过设置 `autoInsertSpace` 为 `false` 关闭。",
      en: "We add a space between two Chinese characters by default, which can be removed by setting `autoInsertSpace` to `false`.",
    },
    code: `import { Button, Flex } from "nui";

<Flex gap="small" wrap>
  <Button type="primary" autoInsertSpace={false}>确定</Button>
  <Button type="primary" autoInsertSpace>确定</Button>
</Flex>`,
    render: () => (
      <Flex gap="small" wrap>
        <Button type="primary" autoInsertSpace={false}>确定</Button>
        <Button type="primary" autoInsertSpace>确定</Button>
      </Flex>
    ),
  },
  {
    id: "button-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Button 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Button by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Button, Flex, useToken, type ButtonProps } from "nui";

const { token } = useToken();

const classes: ButtonProps["classes"] = {
  root: "demo-button-root",
  content: "demo-button-content",
};

const stylesObject: ButtonProps["styles"] = {
  root: {
    borderWidth: 1,
    borderColor: token().colorBorder,
    borderRadius: token().borderRadius,
    paddingHorizontal: token().padding,
    paddingVertical: token().paddingXS,
    boxShadow: "0 1px 2px 0 rgba(0,0,0,0.05)",
  },
  content: {
    color: token().colorText,
  },
};

const stylesFn: ButtonProps["styles"] = (info) => {
  if (info?.props?.type === "primary") {
    return {
      root: { backgroundColor: "#171717", borderColor: "#171717" },
      content: { color: "#fff" },
    };
  }
  return {};
};

<Flex gap="small">
  <Button type="default" classes={classes} styles={stylesObject}>Object</Button>
  <Button type="primary" classes={classes} styles={stylesFn}>Function</Button>
</Flex>`,
    render: () => {
      const { token } = useToken();
      const classes: ButtonProps["classes"] = {
        root: "demo-button-root",
        content: "demo-button-content",
      };
      const stylesObject: ButtonProps["styles"] = {
        root: {
          borderWidth: 1,
          borderColor: token().colorBorder,
          borderRadius: token().borderRadius,
          paddingHorizontal: token().padding,
          paddingVertical: token().paddingXS,
          boxShadow: "0 1px 2px 0 rgba(0,0,0,0.05)",
        },
        content: {
          color: token().colorText,
        },
      };
      const stylesFn: ButtonProps["styles"] = (info) => {
        if (info?.props?.type === "primary") {
          return {
            root: {
              backgroundColor: "#171717",
              borderColor: "#171717",
              borderRadius: token().borderRadius,
              paddingHorizontal: token().padding,
              paddingVertical: token().paddingXS,
            },
            content: {
              color: "#fff",
            },
          };
        }
        return {};
      };
      return (
        <Flex gap="small">
          <Button type="default" classes={classes} styles={stylesObject}>
            Object
          </Button>
          <Button type="primary" classes={classes} styles={stylesFn}>
            Function
          </Button>
        </Flex>
      );
    },
  },
];
