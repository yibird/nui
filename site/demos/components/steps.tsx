import { signal, Text, View } from "nsh";
import {
  Avatar,
  Divider,
  Flex,
  Icon,
  Steps,
  TypographyLink,
  useToken,
  type StepItem,
  type StepsProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

export const STEPS_DEMOS: DemoItemSpec[] = [
  {
    id: "steps-demo-basic",
    title: { zh: "基本用法", en: "Basic" },
    description: {
      zh: "简单的步骤条，使用 `variant` 属性来设置不同的样式，使用 `size` 控制大小。",
      en: "The most basic step bar. Use the `variant` property to set different styles and `size` to control the size.",
    },
    code: `import { Flex, Steps } from "nui";

const content = "This is a content.";
const items = [
  { title: "Finished", content },
  { title: "In Progress", content, subTitle: "Left 00:00:08" },
  { title: "Waiting", content },
];

<Flex vertical gap="large">
  <Steps current={1} items={items} />
  <Steps current={1} items={items} variant="outlined" />
  <Steps current={1} items={items} size="small" />
  <Steps current={1} items={items} size="small" variant="outlined" />
</Flex>`,
    render: () => {
      const content = "This is a content.";
      const items: StepItem[] = [
        { title: "Finished", content },
        { title: "In Progress", content, subTitle: "Left 00:00:08" },
        { title: "Waiting", content },
      ];
      return (
        <Flex vertical gap="large">
          <Steps current={1} items={items} />
          <Steps current={1} items={items} variant="outlined" />
          <Steps current={1} items={items} size="small" />
          <Steps current={1} items={items} size="small" variant="outlined" />
        </Flex>
      );
    },
  },
  {
    id: "steps-demo-error",
    title: { zh: "步骤运行错误", en: "Error Status" },
    description: {
      zh: "使用 Steps 的 `status` 属性来指定当前步骤的状态。",
      en: "By using `status` of `Steps`, you can specify the state for current step.",
    },
    code: `import { Steps } from "nui";

const content = "This is a content";
const items = [
  { title: "Finished", content },
  { title: "In Process", content },
  { title: "Waiting", content },
];

<Steps current={1} status="error" items={items} />`,
    render: () => {
      const content = "This is a content";
      const items: StepItem[] = [
        { title: "Finished", content },
        { title: "In Process", content },
        { title: "Waiting", content },
      ];
      return <Steps current={1} status="error" items={items} />;
    },
  },
  {
    id: "steps-demo-vertical",
    title: { zh: "竖直方向的步骤条", en: "Vertical" },
    description: {
      zh: "简单的竖直方向的步骤条。",
      en: "A simple step bar in the vertical orientation.",
    },
    code: `import { View } from "nsh";
import { Flex, Steps } from "nui";

const content = "This is a content.";
const items = [
  { title: "Finished", content },
  { title: "In Progress", content },
  { title: "Waiting", content },
];

<Flex>
  <View style={{ flex: 1 }}>
    <Steps orientation="vertical" current={1} items={items} />
  </View>
  <View style={{ flex: 1 }}>
    <Steps orientation="vertical" current={1} items={items} size="small" />
  </View>
</Flex>`,
    render: () => {
      const content = "This is a content.";
      const items: StepItem[] = [
        { title: "Finished", content },
        { title: "In Progress", content },
        { title: "Waiting", content },
      ];
      return (
        <Flex>
          <View style={{ flex: 1 }}>
            <Steps orientation="vertical" current={1} items={items} />
          </View>
          <View style={{ flex: 1 }}>
            <Steps orientation="vertical" current={1} items={items} size="small" />
          </View>
        </Flex>
      );
    },
  },
  {
    id: "steps-demo-clickable",
    title: { zh: "可点击", en: "Clickable" },
    description: {
      zh: "绑定 `v-model:current` 后，Steps 变为可点击状态。",
      en: "Binding `v-model:current` makes Steps clickable.",
    },
    code: `import { signal, View } from "nsh";
import { Divider, Steps } from "nui";

const current = signal(0);
const content = "This is a content.";
const items = [
  { title: "Step 1", content },
  { title: "Step 2", content },
  { title: "Step 3", content },
];

<View>
  <Steps current={current()} onChange={(v) => current.set(v)} items={items} />
  <Divider />
  <Steps current={current()} onChange={(v) => current.set(v)} items={items} orientation="vertical" />
</View>`,
    render: () => {
      const current = signal(0);
      const content = "This is a content.";
      const items: StepItem[] = [
        { title: "Step 1", content },
        { title: "Step 2", content },
        { title: "Step 3", content },
      ];
      return (
        <View>
          <Steps current={current()} onChange={(v) => current.set(v)} items={items} />
          <Divider />
          <Steps
            current={current()}
            onChange={(v) => current.set(v)}
            items={items}
            orientation="vertical"
          />
        </View>
      );
    },
  },
  {
    id: "steps-demo-panel",
    title: { zh: "面板式步骤", en: "Panel Steps" },
    description: { zh: "面板类型的步骤条。", en: "Panel style steps." },
    code: `import { signal } from "nsh";
import { Flex, Steps, type StepItem } from "nui";

const current = signal(0);
const items: StepItem[] = [
  { title: "Step 1", subTitle: "00:00", content: "This is a content." },
  { title: "Step 2", content: "This is a content.", status: "error" },
  { title: "Step 3", content: "This is a content." },
];

<Flex vertical gap="medium">
  <Steps current={current()} onChange={(v) => current.set(v)} type="panel" items={items} />
  <Steps
    current={current()}
    onChange={(v) => current.set(v)}
    type="panel"
    size="small"
    variant="outlined"
    items={items}
  />
</Flex>`,
    render: () => {
      const current = signal(0);
      const items: StepItem[] = [
        { title: "Step 1", subTitle: "00:00", content: "This is a content." },
        { title: "Step 2", content: "This is a content.", status: "error" },
        { title: "Step 3", content: "This is a content." },
      ];
      return (
        <Flex vertical gap="medium">
          <Steps current={current()} onChange={(v) => current.set(v)} type="panel" items={items} />
          <Steps
            current={current()}
            onChange={(v) => current.set(v)}
            type="panel"
            size="small"
            variant="outlined"
            items={items}
          />
        </Flex>
      );
    },
  },
  {
    id: "steps-demo-icon",
    title: { zh: "带图标的步骤条", en: "With icon" },
    description: {
      zh: "通过设置 `items` 的 `icon` 属性，可以启用自定义图标。",
      en: "You can use your own custom icons by setting the property `icon` for `items`.",
    },
    code: `import { Icon, Steps, type StepItem } from "nui";

const items: StepItem[] = [
  { title: "Login", status: "finish", icon: <Icon name="user" /> },
  { title: "Verification", status: "finish", icon: <Icon name="file-text" /> },
  { title: "Pay", status: "process", icon: <Icon name="loading" spin /> },
  { title: "Done", status: "wait", icon: <Icon name="smile" /> },
];

<Steps items={items} />`,
    render: () => {
      const items: StepItem[] = [
        { title: "Login", status: "finish", icon: <Icon name="user" size={20} /> },
        { title: "Verification", status: "finish", icon: <Icon name="file-text" size={20} /> },
        { title: "Pay", status: "process", icon: <Icon name="loading" size={20} spin /> },
        { title: "Done", status: "wait", icon: <Icon name="smile" size={20} /> },
      ];
      return <Steps items={items} />;
    },
  },
  {
    id: "steps-demo-title-placement",
    title: { zh: "标签放置位置与进度", en: "Title Placement and Progress" },
    description: {
      zh: "为点状步骤条增加自定义展示。",
      en: "You can customize the display for Steps with progress dot style.",
    },
    code: `import { Flex, Steps } from "nui";

const content = "This is a content.";
const items = [
  { title: "Finished", content },
  { title: "In Progress", content },
  { title: "Waiting", content },
];

<Flex vertical gap="medium">
  <Steps current={1} titlePlacement="vertical" items={items} ellipsis />
  <Steps current={1} percent={60} titlePlacement="vertical" items={items} />
  <Steps current={1} percent={80} size="small" titlePlacement="vertical" items={items} />
</Flex>`,
    render: () => {
      const content = "This is a content.";
      const items: StepItem[] = [
        { title: "Finished", content },
        { title: "In Progress", content },
        { title: "Waiting", content },
      ];
      return (
        <Flex vertical gap="medium">
          <Steps current={1} titlePlacement="vertical" items={items} ellipsis />
          <Steps current={1} percent={60} titlePlacement="vertical" items={items} />
          <Steps current={1} percent={80} size="small" titlePlacement="vertical" items={items} />
        </Flex>
      );
    },
  },
  {
    id: "steps-demo-progress-dot",
    title: { zh: "点状步骤条", en: "Dot Style" },
    description: { zh: "包含步骤点的进度条。", en: "Steps with progress dot style." },
    code: `import { Divider, Flex, Steps } from "nui";

const items = [
  { title: "Finished", content: "This is a content." },
  { title: "In Progress", content: "This is a content." },
  { title: "Waiting", content: "This is a content." },
];

<Flex vertical gap="medium">
  <Steps type="dot" current={1} items={items} />
  <Steps type="dot" current={1} items={items} variant="outlined" />
  <Divider />
  <Flex gap="medium">
    <Steps type="dot" orientation="vertical" current={1} style={{ flex: 1 }} items={items} />
    <Steps type="dot" orientation="vertical" current={1} style={{ flex: 1 }} items={items} variant="outlined" />
  </Flex>
</Flex>`,
    render: () => {
      const items: StepItem[] = [
        { title: "Finished", content: "This is a content." },
        { title: "In Progress", content: "This is a content." },
        { title: "Waiting", content: "This is a content." },
      ];
      return (
        <Flex vertical gap="medium">
          <Steps type="dot" current={1} items={items} />
          <Steps type="dot" current={1} items={items} variant="outlined" />
          <Divider />
          <Flex gap="medium">
            <Steps
              type="dot"
              orientation="vertical"
              current={1}
              style={{ flex: 1 }}
              items={items}
            />
            <Steps
              type="dot"
              orientation="vertical"
              current={1}
              style={{ flex: 1 }}
              items={items}
              variant="outlined"
            />
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "steps-demo-nav",
    title: { zh: "导航步骤", en: "Navigation Steps" },
    description: { zh: "导航类型的步骤条。", en: "Navigation steps." },
    code: `import { signal } from "nsh";
import { Flex, Steps } from "nui";

const current = signal(0);

<Flex vertical gap="large">
  <Steps current={current()} onChange={(v) => current.set(v)} type="navigation" size="small" items={itemsWithContent} />
  <Steps current={current()} onChange={(v) => current.set(v)} type="navigation" items={itemsBasic} />
  <Steps current={current()} onChange={(v) => current.set(v)} type="navigation" size="small" items={itemsWithDisabled} />
</Flex>`,
    render: () => {
      const current = signal(0);
      const itemsWithContent: StepItem[] = [
        {
          title: "Step 1",
          subTitle: "00:00:05",
          status: "finish",
          content: "This is a content.",
        },
        {
          title: "Step 2",
          subTitle: "00:01:02",
          status: "process",
          content: "This is a content.",
        },
        {
          title: "Step 3",
          subTitle: "waiting for longlong time",
          status: "wait",
          content: "This is a content.",
        },
      ];
      const itemsBasic: StepItem[] = [
        { status: "finish", title: "Step 1" },
        { status: "process", title: "Step 2" },
        { status: "wait", title: "Step 3" },
        { status: "wait", title: "Step 4" },
      ];
      const itemsWithDisabled: StepItem[] = [
        { status: "finish", title: "finish 1" },
        { status: "finish", title: "finish 2" },
        { status: "process", title: "current process" },
        { status: "wait", title: "wait", disabled: true },
      ];
      return (
        <Flex vertical gap="large">
          <Steps
            current={current()}
            onChange={(v) => current.set(v)}
            type="navigation"
            size="small"
            items={itemsWithContent}
          />
          <Steps
            current={current()}
            onChange={(v) => current.set(v)}
            type="navigation"
            items={itemsBasic}
          />
          <Steps
            current={current()}
            onChange={(v) => current.set(v)}
            type="navigation"
            size="small"
            items={itemsWithDisabled}
          />
        </Flex>
      );
    },
  },
  {
    id: "steps-demo-inline",
    title: { zh: "内联步骤", en: "Inline Steps" },
    description: {
      zh: "内联类型的步骤条，适用于列表内容场景中展示对象所在流程、当前状态的情况。",
      en: "Inline type steps, suitable for displaying the process and current state of the object in the list content scene.",
    },
    code: `import { Text, View } from "nsh";
import { Avatar, Flex, Steps, TypographyLink, useToken } from "nui";

const { token } = useToken();
const items = [
  { title: "Step 1", content: "This is Step 1" },
  { title: "Step 2", content: "This is Step 2" },
  { title: "Step 3", content: "This is Step 3" },
];
const data = [
  { title: "Antdv Next Title 1", current: 0 },
  { title: "Antdv Next Title 2", current: 1, status: "error" as const },
  { title: "Antdv Next Title 3", current: 2 },
  { title: "Antdv Next Title 4", current: 1 },
];

<Flex vertical>
  {data.map((item, index) => (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderColor: token().colorSplit,
      }}
    >
      <View style={{ flex: 1, flexDirection: "row", alignItems: "flex-start", gap: 16, minWidth: 0 }}>
        <Avatar src={\`https://api.dicebear.com/7.x/miniavs/svg?seed=\${index}\`} />
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <TypographyLink href="https://antdv-next.com" target="_blank">{item.title}</TypographyLink>
          <Text style={{ color: token().colorTextSecondary }}>
            Antdv Next, a design language for background applications, is refined by Ant UED Team
          </Text>
        </View>
      </View>
      <View style={{ marginLeft: 24 }}>
        <Steps type="inline" current={item.current} status={item.status} items={items} />
      </View>
    </View>
  ))}
</Flex>`,
    render: () => {
      const { token } = useToken();
      const items: StepItem[] = [
        { title: "Step 1", content: "This is Step 1" },
        { title: "Step 2", content: "This is Step 2" },
        { title: "Step 3", content: "This is Step 3" },
      ];
      const data: Array<{ title: string; current: number; status?: "error" }> = [
        { title: "Antdv Next Title 1", current: 0 },
        { title: "Antdv Next Title 2", current: 1, status: "error" },
        { title: "Antdv Next Title 3", current: 2 },
        { title: "Antdv Next Title 4", current: 1 },
      ];
      return (
        <Flex vertical>
          <Each of={data} key={(_, i) => i}>
            {(item, index) => (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "flex-start",
                  paddingVertical: 16,
                  borderBottomWidth: 1,
                  borderColor: token().colorSplit,
                }}
              >
                <View
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "flex-start",
                    gap: 16,
                    minWidth: 0,
                  }}
                >
                  <Avatar
                    src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${index()}`}
                  >
                    {`U${index() + 1}`}
                  </Avatar>
                  <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                    <TypographyLink href="https://antdv-next.com" target="_blank">
                      {item().title}
                    </TypographyLink>
                    <Text style={{ color: token().colorTextSecondary }}>
                      Antdv Next, a design language for background applications, is refined by Ant UED Team
                    </Text>
                  </View>
                </View>
                <View style={{ marginLeft: 24 }}>
                  <Steps
                    type="inline"
                    current={item().current}
                    status={item().status}
                    items={items}
                  />
                </View>
              </View>
            )}
          </Each>
        </Flex>
      );
    },
  },
  {
    id: "steps-demo-inline-variant",
    title: { zh: "内联样式组合", en: "Inline Style Combination" },
    description: {
      zh: "内联步骤条修改样式，通过 `offset` 进行对齐。",
      en: "Inline step bar modifies the style and aligns through `offset`.",
    },
    code: `import { Flex, Steps, useToken, type StepsProps } from "nui";

const { token } = useToken();
const items: StepsProps["items"] = Array.from({ length: 5 }, (_, index) => ({
  title: \`Step \${index + 1}\`,
  subTitle: "Sub Title",
  content: \`This is Step \${index + 1}\`,
}));

<Flex vertical gap="small">
  <Steps type="inline" current={1} items={items} />
  <Steps
    type="inline"
    current={4}
    status="finish"
    items={items}
    styles={{
      itemRail: { backgroundColor: token().colorTextDisabled },
    }}
  />
  <Steps type="inline" current={1} items={items.slice(2)} offset={2} />
</Flex>`,
    render: () => {
      const { token } = useToken();
      const items: StepItem[] = Array.from({ length: 5 }, (_, index) => ({
        title: `Step ${index + 1}`,
        subTitle: "Sub Title",
        content: `This is Step ${index + 1}`,
      }));
      const offsetItems = items.slice(2);
      return (
        <Flex vertical gap="small">
          <Steps type="inline" current={1} items={items} />
          <Steps
            type="inline"
            current={4}
            status="finish"
            items={items}
            styles={{
              itemRail: { backgroundColor: token().colorTextDisabled },
            }}
          />
          <Steps type="inline" current={1} items={offsetItems} offset={2} />
        </Flex>
      );
    },
  },
  {
    id: "steps-demo-filled-icon",
    title: { zh: "填充样式下的自定义图标", en: "Custom icons in the filled variant" },
    description: {
      zh: "填充样式下，自定义图标在点状和内联步骤条中保持可见。",
      en: "Custom icons stay visible in dot and inline steps with the filled variant.",
    },
    code: `import { signal, View } from "nsh";
import { Flex, Icon, Steps, type StepItem, type StepsProps } from "nui";

const current = signal(1);
const items: StepItem[] = [
  { title: "Start" },
  { title: "Review", icon: <Icon name="clock-circle" /> },
  { title: "Done" },
];
const iconRender: StepsProps["iconRender"] = ({ oriNode }) => <View>{oriNode}</View>;

<Flex vertical gap="medium">
  <Steps current={current()} onChange={(v) => current.set(v)} variant="filled" type="dot" items={items} iconRender={iconRender} />
  <Flex wrap gap="large">
    <Steps current={current()} onChange={(v) => current.set(v)} variant="filled" type="inline" items={items} iconRender={iconRender} />
    <Steps current={current()} onChange={(v) => current.set(v)} variant="outlined" type="inline" items={items} iconRender={iconRender} />
  </Flex>
</Flex>`,
    render: () => {
      const current = signal(1);
      const items: StepItem[] = [
        { title: "Start" },
        { title: "Review", icon: <Icon name="clock-circle" size={16} /> },
        { title: "Done" },
      ];
      const iconRender: StepsProps["iconRender"] = ({ oriNode }) => <View>{oriNode}</View>;
      return (
        <Flex vertical gap="medium">
          <Steps
            current={current()}
            onChange={(v) => current.set(v)}
            variant="filled"
            type="dot"
            items={items}
            iconRender={iconRender}
          />
          <Flex wrap gap="large">
            <Steps
              current={current()}
              onChange={(v) => current.set(v)}
              variant="filled"
              type="inline"
              items={items}
              iconRender={iconRender}
            />
            <Steps
              current={current()}
              onChange={(v) => current.set(v)}
              variant="outlined"
              type="inline"
              items={items}
              iconRender={iconRender}
            />
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "steps-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Steps 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Steps by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Flex, Steps, useToken, type StepsProps } from "nui";

const { token } = useToken();
const items = [
  { title: "Finished", content: "This is a content." },
  { title: "In Progress", content: "This is a content." },
  { title: "Waiting", content: "This is a content." },
];
const stylesObject: StepsProps["styles"] = {
  root: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: token().colorBorder,
    borderRadius: token().borderRadius,
    padding: token().padding,
  },
  itemIcon: { borderRadius: 10 },
  itemContent: { opacity: 0.85 },
};
const stylesFn: StepsProps["styles"] = (info) => ({
  root: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: info.props.type === "navigation" ? "#1890ff" : token().colorBorder,
    borderRadius: token().borderRadius,
    padding: token().padding,
  },
});

<Flex vertical gap="medium">
  <Steps items={items} current={1} styles={stylesObject} />
  <Steps items={items} current={1} type="navigation" styles={stylesFn} />
</Flex>`,
    render: () => {
      const { token } = useToken();
      const classes: StepsProps["classes"] = {
        root: "steps-demo-root",
      };
      const stylesObject: StepsProps["styles"] = {
        root: {
          borderWidth: 2,
          borderStyle: "dashed",
          borderColor: token().colorBorder,
          borderRadius: token().borderRadius,
          padding: token().padding,
        },
        itemIcon: {
          borderRadius: 10,
        },
        itemContent: {
          opacity: 0.85,
        },
      };
      const stylesFn: StepsProps["styles"] = (info) => ({
        root: {
          borderWidth: 2,
          borderStyle: "dashed",
          borderColor: info.props.type === "navigation" ? "#1890ff" : token().colorBorder,
          borderRadius: token().borderRadius,
          padding: token().padding,
        },
      });
      const items: StepItem[] = [
        { title: "Finished", content: "This is a content." },
        { title: "In Progress", content: "This is a content." },
        { title: "Waiting", content: "This is a content." },
      ];
      return (
        <Flex vertical gap="medium">
          <Steps items={items} current={1} classes={classes} styles={stylesObject} />
          <Steps
            items={items}
            current={1}
            type="navigation"
            classes={classes}
            styles={stylesFn}
          />
        </Flex>
      );
    },
  },
];
