import { signal, Text, View } from "nsh";
import {
  Button,
  ConfigProvider,
  Flex,
  Icon,
  Space,
  Switch,
  type SwitchCheckedValueType,
  type SwitchProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const FROWN_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 16s-1.5-2-4-2-4 2-4 2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`;

export const SWITCH_DEMOS: DemoItemSpec[] = [
  {
    id: "switch-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "最简单的用法。",
      en: "The most basic usage.",
    },
    code: `import { signal } from "nsh";
import { Switch } from "nui";

const checked = signal(true);

const onChange = (val: boolean) => {
  console.log(\`switch to \${val}\`);
};

<Switch
  checked={checked()}
  onChange={(val) => {
    const next = Boolean(val);
    checked.set(next);
    onChange(next);
  }}
/>`,
    render: () => {
      const checked = signal(true);
      const onChange = (val: SwitchCheckedValueType) => {
        const next = Boolean(val);
        checked.set(next);
        console.log(`switch to ${next}`);
      };
      return <Switch checked={checked()} onChange={onChange} />;
    },
  },
  {
    id: "switch-demo-disabled",
    title: {
      zh: "不可用",
      en: "Disabled",
    },
    description: {
      zh: "Switch 失效状态。",
      en: "Disabled state of `Switch`.",
    },
    code: `import { signal } from "nsh";
import { Button, Space, Switch } from "nui";

const disabled = signal(true);
const checked = signal(true);

const toggle = () => {
  disabled.set(!disabled());
};

<Space vertical>
  <Switch
    checked={checked()}
    disabled={disabled()}
    onChange={(val) => checked.set(Boolean(val))}
  />
  <Button type="primary" onClick={toggle}>
    Toggle disabled
  </Button>
</Space>`,
    render: () => {
      const disabled = signal(true);
      const checked = signal(true);
      const toggle = () => {
        disabled.set(!disabled());
      };
      return (
        <Space vertical>
          <Switch
            checked={checked()}
            disabled={disabled()}
            onChange={(val) => checked.set(Boolean(val))}
          />
          <Button type="primary" onClick={toggle}>
            Toggle disabled
          </Button>
        </Space>
      );
    },
  },
  {
    id: "switch-demo-text",
    title: {
      zh: "文字和图标",
      en: "Text & icon",
    },
    description: {
      zh: "带有文字和图标。",
      en: "With text and icon.",
    },
    code: `import { Text } from "nsh";
import { Flex, Icon, Switch } from "nui";

<Flex gap="medium" align="flex-start" justify="flex-start" vertical>
  <Switch checkedChildren="On" unCheckedChildren="Off" defaultChecked />
  <Switch checkedChildren={1} unCheckedChildren={0} defaultChecked />
  <Switch
    defaultChecked
    checkedChildren={<Icon name="check" size={12} />}
    unCheckedChildren={<Icon name="close" size={12} />}
  />
  <Switch
    defaultChecked
    checkedChildren={
      <Flex gap={4} justify="flex-start" align="center">
        <Icon name="smile" size={12} />
        <Text>Happy</Text>
      </Flex>
    }
    unCheckedChildren={
      <Flex gap={4} justify="flex-start" align="center">
        <Icon svg={FROWN_SVG} size={12} />
        <Text>Sad</Text>
      </Flex>
    }
  />
</Flex>`,
    render: () => (
      <Flex gap="medium" align="flex-start" justify="flex-start" vertical>
        <Switch checkedChildren="On" unCheckedChildren="Off" defaultChecked />
        <Switch checkedChildren={1} unCheckedChildren={0} defaultChecked />
        <Switch
          defaultChecked
          checkedChildren={<Icon name="check" size={12} />}
          unCheckedChildren={<Icon name="close" size={12} />}
        />
        <Switch
          defaultChecked
          checkedChildren={
            <Flex gap={4} justify="flex-start" align="center">
              <Icon name="smile" size={12} />
              <Text>Happy</Text>
            </Flex>
          }
          unCheckedChildren={
            <Flex gap={4} justify="flex-start" align="center">
              <Icon svg={FROWN_SVG} size={12} />
              <Text>Sad</Text>
            </Flex>
          }
        />
      </Flex>
    ),
  },
  {
    id: "switch-demo-size",
    title: {
      zh: "两种大小",
      en: "Two sizes",
    },
    description: {
      zh: '`size="small"` 表示小号开关。',
      en: '`size="small"` represents a small sized switch.',
    },
    code: `import { signal } from "nsh";
import { Space, Switch } from "nui";

const checked1 = signal(true);
const checked2 = signal(true);

<Space vertical>
  <Switch checked={checked1()} onChange={(val) => checked1.set(Boolean(val))} />
  <Switch checked={checked2()} size="small" onChange={(val) => checked2.set(Boolean(val))} />
</Space>`,
    render: () => {
      const checked1 = signal(true);
      const checked2 = signal(true);
      return (
        <Space vertical>
          <Switch checked={checked1()} onChange={(val) => checked1.set(Boolean(val))} />
          <Switch checked={checked2()} size="small" onChange={(val) => checked2.set(Boolean(val))} />
        </Space>
      );
    },
  },
  {
    id: "switch-demo-loading",
    title: {
      zh: "加载中",
      en: "Loading",
    },
    description: {
      zh: "标识开关操作仍在执行中。",
      en: "Mark a pending state of switch.",
    },
    code: `import { signal } from "nsh";
import { Space, Switch } from "nui";

const checked1 = signal(true);
const checked2 = signal(false);

<Space vertical>
  <Switch checked={checked1()} loading onChange={(val) => checked1.set(Boolean(val))} />
  <Switch checked={checked2()} size="small" loading onChange={(val) => checked2.set(Boolean(val))} />
</Space>`,
    render: () => {
      const checked1 = signal(true);
      const checked2 = signal(false);
      return (
        <Space vertical>
          <Switch checked={checked1()} loading onChange={(val) => checked1.set(Boolean(val))} />
          <Switch checked={checked2()} size="small" loading onChange={(val) => checked2.set(Boolean(val))} />
        </Space>
      );
    },
  },
  {
    id: "switch-demo-component-token",
    title: {
      zh: "自定义组件 Token",
      en: "Custom component token",
    },
    description: {
      zh: "自定义组件 Token。",
      en: "Custom component token.",
    },
    code: `import { signal } from "nsh";
import { ConfigProvider, Space, Switch } from "nui";

const checked = signal(true);
const theme = {
  components: {
    Switch: {
      trackHeight: 14,
      trackMinWidth: 32,
      colorPrimary: "rgba(25, 118, 210, 0.5)",
      trackPadding: -3,
      handleSize: 20,
      handleBg: "rgb(25, 118, 210)",
      handleShadow:
        "rgba(0, 0, 0, 0.2) 0px 2px 1px -1px, rgba(0, 0, 0, 0.14) 0px 1px 1px 0px, rgba(0, 0, 0, 0.12) 0px 1px 3px 0px",
    },
  },
};

<ConfigProvider theme={theme}>
  <Space>
    <Switch checked={checked()} onChange={(val) => checked.set(Boolean(val))} />
  </Space>
</ConfigProvider>`,
    render: () => {
      const checked = signal(true);
      const theme = {
        components: {
          Switch: {
            trackHeight: 14,
            trackMinWidth: 32,
            colorPrimary: "rgba(25, 118, 210, 0.5)",
            trackPadding: -3,
            handleSize: 20,
            handleBg: "rgb(25, 118, 210)",
            handleShadow:
              "rgba(0, 0, 0, 0.2) 0px 2px 1px -1px, rgba(0, 0, 0, 0.14) 0px 1px 1px 0px, rgba(0, 0, 0, 0.12) 0px 1px 3px 0px",
          },
        },
      };
      return (
        <ConfigProvider theme={theme}>
          <Space>
            <View style={{ paddingVertical: 4 }}>
              <Switch
                checked={checked()}
                onChange={(val) => checked.set(Boolean(val))}
                styles={{
                  root: {
                    minWidth: 32,
                    height: 14,
                    borderRadius: 7,
                    backgroundColor: checked() ? "rgba(25, 118, 210, 0.5)" : "rgba(0, 0, 0, 0.25)",
                  },
                  indicator: {
                    top: -5,
                    left: -3,
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    backgroundColor: "rgb(25, 118, 210)",
                    boxShadow:
                      "0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)",
                  },
                }}
              />
            </View>
          </Space>
        </ConfigProvider>
      );
    },
  },
  {
    id: "switch-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Switch 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Switch by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Flex, Switch, type SwitchProps } from "nui";

const classes = {
  root: "custom-switch-root",
};

const stylesObject: SwitchProps["styles"] = {
  root: {
    width: 40,
    backgroundColor: "#F5D2D2",
  },
};

const stylesFn: SwitchProps["styles"] = ({ props }) => {
  if (props.size === "medium") {
    return {
      root: {
        width: 40,
        backgroundColor: "#BDE3C3",
      },
    };
  }
  return {};
};

<Flex vertical align="flex-start" justify="flex-start" gap="medium">
  <Switch
    size="small"
    checkedChildren="on"
    unCheckedChildren="off"
    styles={stylesObject}
    classes={{ root: "custom-switch-root" }}
  />
  <Switch
    size="medium"
    checkedChildren="on"
    unCheckedChildren="off"
    styles={stylesFn}
    classes={classes}
  />
  <Switch
    defaultChecked
    classes={{ root: "mui-root", indicator: "mui-indicator" }}
    styles={{
      root: {
        minWidth: 32,
        height: 14,
        borderRadius: 7,
        backgroundColor: "rgba(25, 118, 210, 0.5)",
      },
      indicator: {
        top: -5,
        left: -3,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: "rgb(25, 118, 210)",
        boxShadow:
          "0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 4px 0 rgba(0, 0, 0, 0.12)",
      },
    }}
  />
</Flex>`,
    render: () => {
      const classes = {
        root: "custom-switch-root",
      };
      const stylesObject: SwitchProps["styles"] = {
        root: {
          width: 40,
          backgroundColor: "#F5D2D2",
        },
      };
      const stylesFn: SwitchProps["styles"] = ({ props }) => {
        if (props.size === "medium") {
          return {
            root: {
              width: 40,
              backgroundColor: "#BDE3C3",
            },
          };
        }
        return {};
      };
      return (
        <Flex vertical align="flex-start" justify="flex-start" gap="medium">
          <Switch
            size="small"
            checkedChildren="on"
            unCheckedChildren="off"
            styles={stylesObject}
            classes={{ root: "custom-switch-root" }}
          />
          <Switch
            size="medium"
            checkedChildren="on"
            unCheckedChildren="off"
            styles={stylesFn}
            classes={classes}
          />
          <View style={{ paddingVertical: 4 }}>
            <Switch
              defaultChecked
              classes={{ root: "mui-root", indicator: "mui-indicator" }}
              styles={{
                root: {
                  minWidth: 32,
                  height: 14,
                  borderRadius: 7,
                  backgroundColor: "rgba(25, 118, 210, 0.5)",
                },
                indicator: {
                  top: -5,
                  left: -3,
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  backgroundColor: "rgb(25, 118, 210)",
                  boxShadow:
                    "0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 4px 0 rgba(0, 0, 0, 0.12)",
                },
              }}
            />
          </View>
        </Flex>
      );
    },
  },
];
