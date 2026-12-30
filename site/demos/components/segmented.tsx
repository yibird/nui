import { signal, Text, View } from "nsh";
import {
  Avatar,
  Button,
  encodeSvgUri,
  Flex,
  Icon,
  Segmented,
  Space,
  useToken,
  type SegmentedOptions,
  type SegmentedProps,
  type SegmentedValue,
} from "nui";
import type { DemoItemSpec } from "../../types";

const CALENDAR_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;

const CLOUD_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 19h11a4.5 4.5 0 0 0 .9-8.9A6 6 0 0 0 6.8 9.2 4 4 0 0 0 6.5 19z"/></svg>`;

const makeUserAvatarSvg = (bg: string, hair: string) =>
  encodeSvgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">` +
      `<rect width="64" height="64" rx="32" fill="${bg}"/>` +
      `<circle cx="32" cy="26" r="12" fill="#ffe4cc"/>` +
      `<path d="M20 26c0-8 5-13 12-13s12 5 12 13c-3-4-7-6-12-6s-9 2-12 6z" fill="${hair}"/>` +
      `<circle cx="28" cy="27" r="1.6" fill="#262626"/>` +
      `<circle cx="36" cy="27" r="1.6" fill="#262626"/>` +
      `<path d="M28 32c2.2 2 5.8 2 8 0" fill="none" stroke="#8c5a3c" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M14 58c2-11 9-16 18-16s16 5 18 16" fill="#ffffff" fill-opacity="0.88"/>` +
      `</svg>`,
  );

const AVATAR_USER_1 = makeUserAvatarSvg("#e6f4ff", "#2f54eb");
const AVATAR_USER_2 = makeUserAvatarSvg("#fff0f6", "#c41d7f");
const AVATAR_USER_3 = makeUserAvatarSvg("#f6ffed", "#237804");

export const SEGMENTED_DEMOS: DemoItemSpec[] = [
  {
    id: "segmented-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "最简单的用法。",
      en: "The most basic usage.",
    },
    code: `import { signal } from "nsh";
import { Segmented, type SegmentedValue } from "nui";

const value = signal<SegmentedValue>("Daily");

<Segmented
  value={value()}
  options={["Daily", "Weekly", "Monthly", "Quarterly", "Yearly"]}
  onChange={(val) => {
    value.set(val);
    console.log(val);
  }}
/>`,
    render: () => {
      const value = signal<SegmentedValue>("Daily");
      return (
        <Segmented
          value={value()}
          options={["Daily", "Weekly", "Monthly", "Quarterly", "Yearly"]}
          onChange={(val) => {
            value.set(val);
            console.log(val);
          }}
        />
      );
    },
  },
  {
    id: "segmented-demo-vertical",
    title: {
      zh: "垂直方向",
      en: "Vertical Direction",
    },
    description: {
      zh: "垂直方向。",
      en: "Make it vertical.",
    },
    code: `import { Icon, Segmented } from "nui";

<Segmented
  orientation="vertical"
  options={[{ value: "List" }, { value: "Kanban" }]}
  iconRender={({ value }) =>
    value === "List" ? <Icon name="bars" size={14} /> : <Icon name="appstore" size={14} />
  }
/>`,
    render: () => (
      <Segmented
        orientation="vertical"
        options={[{ value: "List" }, { value: "Kanban" }]}
        iconRender={({ value }) =>
          value === "List" ? (
            <Icon name="bars" size={14} />
          ) : (
            <Icon name="appstore" size={14} />
          )
        }
      />
    ),
  },
  {
    id: "segmented-demo-block",
    title: {
      zh: "block 分段选择器",
      en: "Block Segmented",
    },
    description: {
      zh: "`block` 属性使其适合父元素宽度。",
      en: "`block` property will make the Segmented fit to its parent width.",
    },
    span: 2,
    code: `import { signal } from "nsh";
import { Segmented, type SegmentedValue } from "nui";

const data = [123, 456, "longtext-longtext-longtext-longtext"];
const value = signal<SegmentedValue>(data[0]);

<Segmented value={value()} block options={data} onChange={value.set} />`,
    render: () => {
      const data: SegmentedValue[] = [123, 456, "longtext-longtext-longtext-longtext"];
      const value = signal<SegmentedValue>(data[0]!);
      return <Segmented value={value()} block options={data} onChange={value.set} />;
    },
  },
  {
    id: "segmented-demo-shape",
    title: {
      zh: "胶囊形状",
      en: "Round shape",
    },
    description: {
      zh: "胶囊型的 Segmented。",
      en: "Round shape of Segmented.",
    },
    code: `import { signal } from "nsh";
import { Flex, Icon, Segmented, type SizeType } from "nui";

const size = signal<SizeType>("medium");

<Flex gap="small" align="flex-start" vertical>
  <Segmented
    value={size() ?? "medium"}
    options={["small", "medium", "large"]}
    onChange={(v) => size.set(v as SizeType)}
  />
  <Segmented
    options={[{ value: "light" }, { value: "dark" }]}
    size={size()}
    shape="round"
    iconRender={({ value }) =>
      value === "light" ? <Icon name="sun" size={14} /> : <Icon name="moon" size={14} />
    }
  />
</Flex>`,
    render: () => {
      const size = signal<"small" | "medium" | "large">("medium");
      return (
        <Flex gap="small" align="flex-start" vertical>
          <Segmented
            value={size()}
            options={["small", "medium", "large"]}
            onChange={(val) => {
              if (val === "small" || val === "medium" || val === "large") size.set(val);
            }}
          />
          <Segmented
            options={[{ value: "light" }, { value: "dark" }]}
            size={size()}
            shape="round"
            iconRender={({ value }) =>
              value === "light" ? (
                <Icon name="sun" size={14} />
              ) : (
                <Icon name="moon" size={14} />
              )
            }
          />
        </Flex>
      );
    },
  },
  {
    id: "segmented-demo-custom",
    title: {
      zh: "自定义渲染",
      en: "Custom Render",
    },
    description: {
      zh: "自定义渲染每一个 Segmented Item。",
      en: "Custom each Segmented Item.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Avatar, Segmented, Space, type SegmentedValue } from "nui";

const season = signal<SegmentedValue>("spring");

<Space vertical size="middle">
  <Segmented
    options={[
      { value: "user1", tooltip: { title: "hello user1" } },
      { value: "user2", tooltip: { title: "hello user2" } },
      { value: "user3", tooltip: { title: "hello user3" } },
    ]}
    labelRender={({ value }) => (
      <View style={{ padding: 4, alignItems: "center", gap: 4 }}>
        <Avatar src={avatarMap[String(value)]} />
        <Text>{labelMap[String(value)]}</Text>
      </View>
    )}
  />
  <Segmented
    value={season()}
    onChange={season.set}
    options={[
      { value: "spring" },
      { value: "summer" },
      { value: "autumn" },
      { value: "winter" },
    ]}
    labelRender={({ value }) => (
      <View style={{ padding: 4, alignItems: "center" }}>
        <Text>{seasonInfo[String(value)].name}</Text>
        <Text>{seasonInfo[String(value)].months}</Text>
      </View>
    )}
  />
</Space>`,
    render: () => {
      const { token } = useToken();
      const season = signal<SegmentedValue>("spring");
      const users: Record<string, { label: string; avatar: string }> = {
        user1: { label: "User 1", avatar: AVATAR_USER_1 },
        user2: { label: "User 2", avatar: AVATAR_USER_2 },
        user3: { label: "User 3", avatar: AVATAR_USER_3 },
      };
      const seasons: Record<string, { name: string; months: string }> = {
        spring: { name: "Spring", months: "Jan-Mar" },
        summer: { name: "Summer", months: "Apr-Jun" },
        autumn: { name: "Autumn", months: "Jul-Sept" },
        winter: { name: "Winter", months: "Oct-Dec" },
      };

      return (
        <Space vertical size="middle">
          <Segmented
            options={[
              { value: "user1", tooltip: { title: "hello user1" } },
              { value: "user2", tooltip: { title: "hello user2" } },
              { value: "user3", tooltip: { title: "hello user3" } },
            ]}
            labelRender={({ value }) => {
              const info = users[String(value)]!;
              return (
                <View style={{ padding: 4, alignItems: "center", gap: 4 }}>
                  <Avatar src={info.avatar} />
                  <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                    {info.label}
                  </Text>
                </View>
              );
            }}
          />
          <Segmented
            value={season()}
            onChange={season.set}
            options={[
              { value: "spring" },
              { value: "summer" },
              { value: "autumn" },
              { value: "winter" },
            ]}
            labelRender={({ value }) => {
              const info = seasons[String(value)]!;
              return (
                <View style={{ padding: 4, alignItems: "center" }}>
                  <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                    {info.name}
                  </Text>
                  <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
                    {info.months}
                  </Text>
                </View>
              );
            }}
          />
        </Space>
      );
    },
  },
  {
    id: "segmented-demo-dynamic",
    title: {
      zh: "动态数据",
      en: "Dynamic",
    },
    description: {
      zh: "动态加载数据。",
      en: "Load options dynamically.",
    },
    code: `import { signal } from "nsh";
import { Button, Segmented, Space, type SegmentedValue } from "nui";

const data = signal<SegmentedValue[]>(["Daily", "Weekly", "Monthly"]);
const isDisabled = signal(false);
const value = signal<SegmentedValue>("Daily");

<Space vertical size="middle" align="start">
  <Segmented value={value()} options={data()} onChange={value.set} />
  <Button
    type="primary"
    disabled={isDisabled()}
    onClick={() => {
      data.update((prev) => [...prev, "Quarterly", "Yearly"]);
      isDisabled.set(true);
    }}
  >
    Load More
  </Button>
</Space>`,
    render: () => {
      const data = signal<SegmentedValue[]>(["Daily", "Weekly", "Monthly"]);
      const isDisabled = signal(false);
      const value = signal<SegmentedValue>("Daily");
      return (
        <Space vertical size="middle" align="start">
          <Segmented value={value()} options={data()} onChange={value.set} />
          <Button
            type="primary"
            disabled={isDisabled()}
            onClick={() => {
              data.update((prev) => [...prev, "Quarterly", "Yearly"]);
              isDisabled.set(true);
            }}
          >
            Load More
          </Button>
        </Space>
      );
    },
  },
  {
    id: "segmented-demo-disabled",
    title: {
      zh: "不可用",
      en: "Disabled",
    },
    description: {
      zh: "Segmented 不可用。",
      en: "Disabled Segmented.",
    },
    code: `import { signal } from "nsh";
import { Segmented, Space, type SegmentedValue } from "nui";

const value = signal<SegmentedValue>("Map");
const value2 = signal<SegmentedValue>("Daily");

<Space vertical size="middle" align="start">
  <Segmented value={value()} disabled options={["Map", "Transit", "Satellite"]} onChange={value.set} />
  <Segmented
    value={value2()}
    onChange={value2.set}
    options={[
      "Daily",
      { label: "Weekly", value: "Weekly", disabled: true },
      "Monthly",
      { label: "Quarterly", value: "Quarterly", disabled: true },
      "Yearly",
    ]}
  />
</Space>`,
    render: () => {
      const data: SegmentedOptions = ["Map", "Transit", "Satellite"];
      const data2: SegmentedOptions = [
        "Daily",
        { label: "Weekly", value: "Weekly", disabled: true },
        "Monthly",
        { label: "Quarterly", value: "Quarterly", disabled: true },
        "Yearly",
      ];
      const value = signal<SegmentedValue>("Map");
      const value2 = signal<SegmentedValue>("Daily");
      return (
        <Space vertical size="middle" align="start">
          <Segmented value={value()} disabled options={data} onChange={value.set} />
          <Segmented value={value2()} options={data2} onChange={value2.set} />
        </Space>
      );
    },
  },
  {
    id: "segmented-demo-size",
    title: {
      zh: "三种大小",
      en: "Three sizes of Segmented",
    },
    description: {
      zh: "我们为 <Segmented /> 组件定义了三种尺寸（大、默认、小），高度分别为 40px、32px 和 24px。",
      en: "There are three sizes of an Segmented: large (40px), default (32px) and small (24px).",
    },
    code: `import { signal } from "nsh";
import { Segmented, Space, type SegmentedValue } from "nui";

const data = ["Daily", "Weekly", "Monthly", "Quarterly", "Yearly"];
const value = signal<SegmentedValue>(data[0]);
const value2 = signal<SegmentedValue>(data[0]);
const value3 = signal<SegmentedValue>(data[0]);

<Space vertical size="middle" align="start">
  <Segmented value={value()} options={data} size="large" onChange={value.set} />
  <Segmented value={value2()} options={data} onChange={value2.set} />
  <Segmented value={value3()} options={data} size="small" onChange={value3.set} />
</Space>`,
    render: () => {
      const data: SegmentedValue[] = ["Daily", "Weekly", "Monthly", "Quarterly", "Yearly"];
      const value = signal<SegmentedValue>(data[0]!);
      const value2 = signal<SegmentedValue>(data[0]!);
      const value3 = signal<SegmentedValue>(data[0]!);
      return (
        <Space vertical size="middle" align="start">
          <Segmented value={value()} options={data} size="large" onChange={value.set} />
          <Segmented value={value2()} options={data} onChange={value2.set} />
          <Segmented value={value3()} options={data} size="small" onChange={value3.set} />
        </Space>
      );
    },
  },
  {
    id: "segmented-demo-with-icon",
    title: {
      zh: "设置图标",
      en: "With Icon",
    },
    description: {
      zh: "给 Segmented Item 设置 Icon。",
      en: "Set icon for Segmented Item.",
    },
    code: `import { Icon, Segmented, Space } from "nui";

const options = [
  { label: "List", value: "List", icon: <Icon name="bars" size={14} /> },
  { label: "Kanban", value: "Kanban", icon: <Icon name="appstore" size={14} /> },
  { label: "Calendar", value: "Calendar", icon: <Icon svg={CALENDAR_SVG} size={14} /> },
];

<Space vertical size="middle" align="start">
  <Segmented options={options} />
  <Segmented
    options={[{ label: "List", value: "List" }, { label: "Kanban", value: "Kanban" }]}
    iconRender={({ value }) =>
      value === "List" ? <Icon name="bars" size={14} /> : <Icon name="appstore" size={14} />
    }
  />
</Space>`,
    render: () => (
      <Space vertical size="middle" align="start">
        <Segmented
          options={[
            { label: "List", value: "List", icon: <Icon name="bars" size={14} /> },
            { label: "Kanban", value: "Kanban", icon: <Icon name="appstore" size={14} /> },
            { label: "Calendar", value: "Calendar", icon: <Icon svg={CALENDAR_SVG} size={14} /> },
          ]}
        />
        <Segmented
          options={[
            { label: "List", value: "List" },
            { label: "Kanban", value: "Kanban" },
          ]}
          iconRender={({ value }) =>
            value === "List" ? (
              <Icon name="bars" size={14} />
            ) : value === "Kanban" ? (
              <Icon name="appstore" size={14} />
            ) : null
          }
        />
      </Space>
    ),
  },
  {
    id: "segmented-demo-icon-only",
    title: {
      zh: "只设置图标",
      en: "With Icon only",
    },
    description: {
      zh: "在 Segmented Item 选项中只设置 Icon。",
      en: "Set icon without label for Segmented Item.",
    },
    code: `import { Icon, Segmented, Space } from "nui";

<Space vertical size="middle" align="start">
  <Segmented
    options={[
      { value: "List", icon: <Icon name="bars" size={14} /> },
      { value: "Kanban", icon: <Icon name="appstore" size={14} /> },
    ]}
  />
  <Segmented
    options={[{ value: "List" }, { value: "Kanban" }]}
    iconRender={({ value }) =>
      value === "List" ? <Icon name="bars" size={14} /> : <Icon name="appstore" size={14} />
    }
  />
</Space>`,
    render: () => (
      <Space vertical size="middle" align="start">
        <Segmented
          options={[
            { value: "List", icon: <Icon name="bars" size={14} /> },
            { value: "Kanban", icon: <Icon name="appstore" size={14} /> },
          ]}
        />
        <Segmented
          options={[{ value: "List" }, { value: "Kanban" }]}
          iconRender={({ value }) =>
            value === "List" ? (
              <Icon name="bars" size={14} />
            ) : value === "Kanban" ? (
              <Icon name="appstore" size={14} />
            ) : null
          }
        />
      </Space>
    ),
  },
  {
    id: "segmented-demo-with-name",
    title: {
      zh: "配合name使用",
      en: "With name",
    },
    description: {
      zh: "可以为 Segmented 配置 name 参数，为组合内的 input 元素赋予相同的 name 属性，使浏览器把 Segmented 下的 input 真正看作是一组（例如可以通过方向键始终在同一组内更改选项）。",
      en: "Passing the name property to all input[type=\"radio\"] that are in the same Segmented. It is usually used to let the browser see your Segmented as a real \"group\" and keep the default behavior. For example, using left/right keyboard arrow to change your selection that in the same Segmented.",
    },
    code: `import { signal } from "nsh";
import { Segmented, type SegmentedValue } from "nui";

const value = signal<SegmentedValue>("Weekly");

<Segmented
  value={value()}
  options={["Daily", "Weekly", "Monthly", "Quarterly", "Yearly"]}
  name="group"
  onChange={value.set}
/>`,
    render: () => {
      const value = signal<SegmentedValue>("Weekly");
      return (
        <Segmented
          value={value()}
          options={["Daily", "Weekly", "Monthly", "Quarterly", "Yearly"]}
          name="group"
          onChange={value.set}
        />
      );
    },
  },
  {
    id: "segmented-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Segmented 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Segmented by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Flex, Icon, Segmented, type SegmentedProps } from "nui";

const classes: SegmentedProps["classes"] = {
  root: "custom-segmented-root",
};

const styles: SegmentedProps["styles"] = {
  root: { padding: 4, width: 260 },
};

const styleFn: SegmentedProps["styles"] = (info) => {
  if (info.props.vertical) {
    return {
      root: {
        borderWidth: 1,
        borderColor: "#77BEF0",
        padding: 4,
        width: 120,
      },
      item: { justifyContent: "flex-start" },
    };
  }
  return {};
};

<Flex vertical gap="middle">
  <Segmented options={options} classes={classes} styles={styles} />
  <Segmented options={options} classes={classes} styles={styleFn} vertical />
</Flex>`,
    render: () => {
      const classes: SegmentedProps["classes"] = {
        root: "custom-segmented-root",
      };
      const styles: SegmentedProps["styles"] = {
        root: { padding: 4, width: 260 },
      };
      const styleFn: SegmentedProps["styles"] = (info) => {
        if (info.props.vertical) {
          return {
            root: {
              borderWidth: 1,
              borderColor: "#77BEF0",
              padding: 4,
              width: 120,
            },
            item: {
              justifyContent: "flex-start",
            },
          };
        }
        return {};
      };
      const options: SegmentedOptions = [
        { label: "Boost", value: "boost", icon: <Icon name="rocket" size={14} /> },
        { label: "Stream", value: "stream", icon: <Icon name="thunderbolt" size={14} /> },
        { label: "Cloud", value: "cloud", icon: <Icon svg={CLOUD_SVG} size={14} /> },
      ];
      return (
        <Flex vertical gap="middle">
          <Segmented options={options} classes={classes} styles={styles} />
          <Segmented options={options} classes={classes} styles={styleFn} vertical />
        </Flex>
      );
    },
  },
];
