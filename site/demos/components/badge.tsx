import { signal, Text, View } from "nsh";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Divider,
  Flex,
  Icon,
  Space,
  Switch,
  useToken,
  type BadgeProps,
  type BadgeRibbonProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const QUESTION_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><circle cx="12" cy="17" r="0.8" fill="currentColor"/></svg>`;

const PRESET_COLORS = [
  "pink",
  "red",
  "yellow",
  "orange",
  "cyan",
  "green",
  "blue",
  "purple",
  "geekblue",
  "magenta",
  "volcano",
  "gold",
  "lime",
] as const;

const RIBBON_ITEMS: Array<{ key: string; color?: string }> = [
  { key: "default" },
  { key: "pink", color: "pink" },
  { key: "red", color: "red" },
  { key: "cyan", color: "cyan" },
  { key: "green", color: "green" },
  { key: "purple", color: "purple" },
  { key: "volcano", color: "volcano" },
  { key: "magenta", color: "magenta" },
];

export const BADGE_DEMOS: DemoItemSpec[] = [
  {
    id: "badge-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "简单的徽章展示，当 `count` 为 `0` 时，默认不显示，但是可以使用 `showZero` 修改为显示。",
      en: "Simplest Usage. Badge will be hidden when `count` is `0`, but we can use `showZero` to show it.",
    },
    code: `import { Avatar, Badge, Icon, Space } from "nui";

<Space size="medium">
  <Badge count={5}>
    <Avatar shape="square" size="large" />
  </Badge>
  <Badge count={0} showZero>
    <Avatar shape="square" size="large" />
  </Badge>
  <Badge count={<Icon name="clock-circle" color="#f5222d" size={16} />}>
    <Avatar shape="square" size="large" />
  </Badge>
</Space>`,
    render: () => (
      <Space size="medium">
        <Badge count={5}>
          <Avatar shape="square" size="large" />
        </Badge>
        <Badge count={0} showZero>
          <Avatar shape="square" size="large" />
        </Badge>
        <Badge count={<Icon name="clock-circle" color="#f5222d" size={16} />}>
          <Avatar shape="square" size="large" />
        </Badge>
      </Space>
    ),
  },
  {
    id: "badge-demo-no-wrapper",
    title: {
      zh: "独立使用",
      en: "Standalone",
    },
    description: {
      zh: "不包裹任何元素即是独立使用，可自定样式展现。 > 在右上角的 badge 则限定为红色。",
      en: "Used in standalone when children is empty.",
    },
    code: `import { signal } from "nsh";
import { Badge, Icon, Space, Switch } from "nui";

const show = signal(true);

<Space>
  <Switch checked={show()} onChange={(v) => show.set(Boolean(v))} />
  <Badge count={show() ? 11 : 0} showZero color="#faad14" />
  <Badge count={show() ? 25 : 0} />
  <Badge count={show() ? <Icon name="clock-circle" color="#f5222d" size={16} /> : 0} />
  <Badge count={show() ? 109 : 0} color="#52c41a" />
</Space>`,
    render: () => {
      const show = signal(true);
      return (
        <Space align="center">
          <Switch checked={show()} onChange={(v) => show.set(Boolean(v))} />
          <Badge count={show() ? 11 : 0} showZero color="#faad14" />
          <Badge count={show() ? 25 : 0} />
          <Badge count={show() ? <Icon name="clock-circle" color="#f5222d" size={16} /> : 0} />
          <Badge count={show() ? 109 : 0} color="#52c41a" />
        </Space>
      );
    },
  },
  {
    id: "badge-demo-overflow",
    title: {
      zh: "封顶数字",
      en: "Overflow Count",
    },
    description: {
      zh: "超过 `overflowCount` 的会显示为 `${overflowCount}+`，默认的 `overflowCount` 为 `99`。",
      en: "`${overflowCount}+` is displayed when count is larger than `overflowCount`. The default value of `overflowCount` is `99`.",
    },
    code: `import { Avatar, Badge, Space } from "nui";

<Space size="large">
  <Badge count={99}>
    <Avatar shape="square" size="large" />
  </Badge>
  <Badge count={100}>
    <Avatar shape="square" size="large" />
  </Badge>
  <Badge count={99} overflowCount={10}>
    <Avatar shape="square" size="large" />
  </Badge>
  <Badge count={1000} overflowCount={999}>
    <Avatar shape="square" size="large" />
  </Badge>
</Space>`,
    render: () => (
      <Space size="large">
        <Badge count={99}>
          <Avatar shape="square" size="large" />
        </Badge>
        <Badge count={100}>
          <Avatar shape="square" size="large" />
        </Badge>
        <Badge count={99} overflowCount={10}>
          <Avatar shape="square" size="large" />
        </Badge>
        <Badge count={1000} overflowCount={999}>
          <Avatar shape="square" size="large" />
        </Badge>
      </Space>
    ),
  },
  {
    id: "badge-demo-dot",
    title: {
      zh: "讨嫌的小红点",
      en: "Red badge",
    },
    description: {
      zh: "没有具体的数字。",
      en: "This will simply display a red badge, without a specific count. If count equals 0, it won't display the dot.",
    },
    code: `import { Text } from "nsh";
import { Badge, Icon, Space } from "nui";

<Space align="center">
  <Badge dot>
    <Icon name="notification" size={16} />
  </Badge>
  <Badge dot>
    <Text style={{ color: token().colorLink }}>Link something</Text>
  </Badge>
</Space>`,
    render: () => {
      const { token } = useToken();
      return (
        <Space align="center" size={16}>
          <Badge dot>
            <Icon name="notification" size={16} />
          </Badge>
          <Badge dot>
            <View role="link" style={{ cursor: "pointer" }}>
              <Text style={{ color: token().colorLink, fontSize: token().fontSize }}>
                Link something
              </Text>
            </View>
          </Badge>
        </Space>
      );
    },
  },
  {
    id: "badge-demo-change",
    title: {
      zh: "动态",
      en: "Dynamic",
    },
    description: {
      zh: "展示动态变化的效果。",
      en: "The count will be animated as it changes.",
    },
    code: `import { signal } from "nsh";
import { Avatar, Badge, Button, Icon, Space, Switch } from "nui";

const count = signal(5);
const show = signal(true);

<Space vertical>
  <Space size="large" align="center">
    <Badge count={count()}>
      <Avatar shape="square" size="large" />
    </Badge>
    <Space.Compact>
      <Button
        icon={<Icon name="minus" />}
        onClick={() => count.update((c) => Math.max(0, c - 1))}
      />
      <Button
        icon={<Icon name="plus" />}
        onClick={() => count.update((c) => c + 1)}
      />
      <Button
        icon={<Icon svg={QUESTION_SVG} />}
        onClick={() => count.set(Math.floor(Math.random() * 100))}
      />
    </Space.Compact>
  </Space>
  <Space size="large" align="center">
    <Badge dot={show()}>
      <Avatar shape="square" size="large" />
    </Badge>
    <Switch checked={show()} onChange={(v) => show.set(Boolean(v))} />
  </Space>
</Space>`,
    render: () => {
      const count = signal(5);
      const show = signal(true);
      const increase = () => count.update((c) => c + 1);
      const decline = () => count.update((c) => Math.max(0, c - 1));
      const random = () => count.set(Math.floor(Math.random() * 100));

      return (
        <Space vertical size={16}>
          <Space size="large" align="center">
            <Badge count={count()}>
              <Avatar shape="square" size="large" />
            </Badge>
            <Space.Compact>
              <Button icon={<Icon name="minus" />} onClick={decline} />
              <Button icon={<Icon name="plus" />} onClick={increase} />
              <Button icon={<Icon svg={QUESTION_SVG} />} onClick={random} />
            </Space.Compact>
          </Space>
          <Space size="large" align="center">
            <Badge dot={show()}>
              <Avatar shape="square" size="large" />
            </Badge>
            <Switch checked={show()} onChange={(v) => show.set(Boolean(v))} />
          </Space>
        </Space>
      );
    },
  },
  {
    id: "badge-demo-link",
    title: {
      zh: "可点击",
      en: "Clickable",
    },
    description: {
      zh: "用 a 标签进行包裹即可。",
      en: "The badge can be wrapped with `a` tag to make it linkable.",
    },
    code: `import { View } from "nsh";
import { Avatar, Badge } from "nui";

<View role="link" style={{ cursor: "pointer" }} onPress={() => {}}>
  <Badge count={5}>
    <Avatar shape="square" size="large" />
  </Badge>
</View>`,
    render: () => (
      <View role="link" style={{ cursor: "pointer", width: "fit-content" }}>
        <Badge count={5}>
          <Avatar shape="square" size="large" />
        </Badge>
      </View>
    ),
  },
  {
    id: "badge-demo-offset",
    title: {
      zh: "位置偏移",
      en: "Offset",
    },
    description: {
      zh: "设置状态点的位置偏移，格式为 `[left, top]`，表示状态点距默认位置左侧、上方的偏移量。",
      en: "Set offset of the badge dot, the format is `[left, top]`, which represents the offset of the status dot from the left and top of the default position.",
    },
    code: `import { Avatar, Badge } from "nui";

<Badge count={5} offset={[10, 10]}>
  <Avatar shape="square" size="large" />
</Badge>`,
    render: () => (
      <Badge count={5} offset={[10, 10]}>
        <Avatar shape="square" size="large" />
      </Badge>
    ),
  },
  {
    id: "badge-demo-size",
    title: {
      zh: "大小",
      en: "Size",
    },
    description: {
      zh: "可以设置有数字徽标的大小。",
      en: "Set size of numeral Badge.",
    },
    code: `import { Avatar, Badge, Space } from "nui";

<Space size="medium">
  <Badge size="medium" count={5}>
    <Avatar shape="square" size="large" />
  </Badge>
  <Badge size="small" count={5}>
    <Avatar shape="square" size="large" />
  </Badge>
</Space>`,
    render: () => (
      <Space size="medium">
        <Badge size="medium" count={5}>
          <Avatar shape="square" size="large" />
        </Badge>
        <Badge size="small" count={5}>
          <Avatar shape="square" size="large" />
        </Badge>
      </Space>
    ),
  },
  {
    id: "badge-demo-status",
    title: {
      zh: "状态点",
      en: "Status",
    },
    description: {
      zh: "用于表示状态的小圆点。",
      en: "Standalone badge with status.",
    },
    code: `import { Badge, Space } from "nui";

<Space vertical size={12}>
  <Space>
    <Badge status="success" />
    <Badge status="error" />
    <Badge status="default" />
    <Badge status="processing" />
    <Badge status="warning" />
  </Space>
  <Space vertical>
    <Badge status="success" text="Success" />
    <Badge status="error" text="Error" />
    <Badge status="default" text="Default" />
    <Badge status="processing" text="Processing" />
    <Badge status="warning" text="Warning" />
  </Space>
</Space>`,
    render: () => (
      <Space vertical size={12}>
        <Space>
          <Badge status="success" />
          <Badge status="error" />
          <Badge status="default" />
          <Badge status="processing" />
          <Badge status="warning" />
        </Space>
        <Space vertical>
          <Badge status="success" text="Success" />
          <Badge status="error" text="Error" />
          <Badge status="default" text="Default" />
          <Badge status="processing" text="Processing" />
          <Badge status="warning" text="Warning" />
        </Space>
      </Space>
    ),
  },
  {
    id: "badge-demo-colorful",
    title: {
      zh: "多彩徽标",
      en: "Colorful Badge",
    },
    description: {
      zh: "我们添加了多种预设色彩的徽标样式，用作不同场景使用。如果预设值不能满足你的需求，可以设置为具体的色值。",
      en: "We preset a series of colorful Badge styles for use in different situations. You can also set it to a hex color string for custom color.",
    },
    code: `import { Badge, Divider, Space } from "nui";

const colors = [
  "pink", "red", "yellow", "orange", "cyan", "green",
  "blue", "purple", "geekblue", "magenta", "volcano", "gold", "lime",
];

<View>
  <Divider titlePlacement="start">Presets</Divider>
  <Space vertical>
    {colors.map((color) => (
      <Badge color={color} text={color} />
    ))}
  </Space>
  <Divider titlePlacement="start">Custom</Divider>
  <Space vertical>
    <Badge color="#f50" text="#f50" />
    <Badge color="rgb(45, 183, 245)" text="rgb(45, 183, 245)" />
    <Badge color="hsl(102, 53%, 61%)" text="hsl(102, 53%, 61%)" />
    <Badge color="#0f8ee8" text="hwb(205 6% 9%)" />
  </Space>
</View>`,
    render: () => (
      <View>
        <Divider titlePlacement="start">Presets</Divider>
        <Space vertical>
          <Each of={PRESET_COLORS} key={(c) => c}>
            {(color) => <Badge color={color()} text={color()} />}
          </Each>
        </Space>
        <Divider titlePlacement="start">Custom</Divider>
        <Space vertical>
          <Badge color="#f50" text="#f50" />
          <Badge color="rgb(45, 183, 245)" text="rgb(45, 183, 245)" />
          <Badge color="hsl(102, 53%, 61%)" text="hsl(102, 53%, 61%)" />
          <Badge color="#0f8ee8" text="hwb(205 6% 9%)" />
        </Space>
      </View>
    ),
  },
  {
    id: "badge-demo-ribbon",
    title: {
      zh: "缎带",
      en: "Ribbon",
    },
    description: {
      zh: "使用缎带型的徽标。",
      en: "Use ribbon badge.",
    },
    code: `import { Badge, Card, Space } from "nui";

<Space vertical size="medium" style={{ width: "100%" }}>
  <Badge.Ribbon text="Hippies">
    <Card title="Pushes open the window" size="small">
      and raises the spyglass.
    </Card>
  </Badge.Ribbon>
  {/* color: pink, red, cyan, green, purple, volcano, magenta */}
</Space>`,
    render: () => (
      <Space vertical size="medium" style={{ width: "100%" }}>
        <Each of={RIBBON_ITEMS} key={(item) => item.key}>
          {(item) => (
            <Badge.Ribbon text="Hippies" color={item().color}>
              <Card title="Pushes open the window" size="small">
                and raises the spyglass.
              </Card>
            </Badge.Ribbon>
          )}
        </Each>
      </Space>
    ),
  },
  {
    id: "badge-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Badge 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Badge by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Avatar, Badge, Card, Flex, Space, type BadgeProps, type BadgeRibbonProps } from "nui";

const badgeStyles: BadgeProps["styles"] = {
  root: { borderRadius: 8 },
};

const badgeStylesFn: BadgeProps["styles"] = ({ props }) =>
  props.size === "medium"
    ? { indicator: { backgroundColor: "#696FC7" } }
    : {};

const ribbonStyles: BadgeRibbonProps["styles"] = {
  root: { width: 320, borderWidth: 1, borderColor: "#d9d9d9", borderRadius: 10 },
  indicator: { boxShadow: "0 2px 4px rgba(0,0,0,0.1)" },
};

const ribbonStylesFn: BadgeRibbonProps["styles"] = ({ props }) =>
  props.color === "#696FC7"
    ? {
        root: { width: 320, borderWidth: 1, borderColor: "#d9d9d9", borderRadius: 10 },
        indicator: { boxShadow: "0 2px 4px rgba(0,0,0,0.1)" },
      }
    : {};

<Space size="large" vertical>
  <Flex gap="medium">
    <Badge size="small" count={5} styles={badgeStyles}>
      <Avatar shape="square" size="large" />
    </Badge>
    <Badge size="medium" count={5} styles={badgeStylesFn}>
      <Avatar shape="square" size="large" />
    </Badge>
  </Flex>
  <Flex vertical gap="medium">
    <Badge.Ribbon text="Custom Ribbon" styles={ribbonStyles}>
      <Card title="Card with custom ribbon" size="small">
        This card has a customized ribbon with semantic classes and styles.
      </Card>
    </Badge.Ribbon>
    <Badge.Ribbon text="Custom Ribbon" color="#696FC7" styles={ribbonStylesFn}>
      <Card title="Card with custom ribbon" size="small">
        This card has a customized ribbon with semantic classes and styles.
      </Card>
    </Badge.Ribbon>
  </Flex>
</Space>`,
    render: () => {
      const badgeClasses = {
        indicator: "custom-badge-indicator",
      };
      const ribbonClasses = {
        root: "custom-ribbon-root",
      };
      const badgeStyles: BadgeProps["styles"] = {
        root: { borderRadius: 8 },
      };
      const badgeStylesFn: BadgeProps["styles"] = ({ props }) => {
        if (props.size === "medium") {
          return {
            indicator: {
              backgroundColor: "#696FC7",
            },
          };
        }
        return {};
      };
      const ribbonStyles: BadgeRibbonProps["styles"] = {
        root: {
          width: "100%",
          maxWidth: 400,
          borderWidth: 1,
          borderColor: "#d9d9d9",
          borderRadius: 10,
        },
        indicator: {
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        },
      };
      const ribbonStylesFn: BadgeRibbonProps["styles"] = ({ props }) => {
        if (props.color === "#696FC7") {
          return {
            root: {
              width: "100%",
              maxWidth: 400,
              borderWidth: 1,
              borderColor: "#d9d9d9",
              borderRadius: 10,
            },
            content: {
              paddingHorizontal: 10,
            },
            indicator: {
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            },
          };
        }
        return {};
      };

      return (
        <Space size="large" vertical style={{ width: "100%" }}>
          <Flex gap="medium">
            <Badge size="small" count={5} classes={badgeClasses} styles={badgeStyles}>
              <Avatar shape="square" size="large" />
            </Badge>
            <Badge size="medium" count={5} classes={badgeClasses} styles={badgeStylesFn}>
              <Avatar shape="square" size="large" />
            </Badge>
          </Flex>
          <Flex vertical gap="medium" style={{ width: "100%" }}>
            <Badge.Ribbon text="Custom Ribbon" classes={ribbonClasses} styles={ribbonStyles}>
              <Card title="Card with custom ribbon" size="small">
                This card has a customized ribbon with semantic classes and styles.
              </Card>
            </Badge.Ribbon>
            <Badge.Ribbon
              text="Custom Ribbon"
              color="#696FC7"
              classes={ribbonClasses}
              styles={ribbonStylesFn}
            >
              <Card title="Card with custom ribbon" size="small">
                This card has a customized ribbon with semantic classes and styles.
              </Card>
            </Badge.Ribbon>
          </Flex>
        </Space>
      );
    },
  },
  {
    id: "badge-demo-title",
    title: {
      zh: "自定义标题",
      en: "Title",
    },
    description: {
      zh: "设置鼠标放在状态点上时显示的文字。",
      en: "The badge will display `title` when hovered over, instead of `count`.",
    },
    code: `import { Avatar, Badge, Space } from "nui";

<Space size="large">
  <Badge count={5} title="Custom hover text">
    <Avatar shape="square" size="large" />
  </Badge>
  <Badge count={-5} title="Negative">
    <Avatar shape="square" size="large" />
  </Badge>
</Space>`,
    render: () => (
      <Space size="large">
        <Badge count={5} title="Custom hover text">
          <Avatar shape="square" size="large" />
        </Badge>
        <Badge count={-5} title="Negative">
          <Avatar shape="square" size="large" />
        </Badge>
      </Space>
    ),
  },
];
