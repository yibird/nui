import { Animated, cleanup, computed, createAnimatedValue, signal, Text, View } from "nsh";
import { Divider, Flex, Icon, Radio, Slider, Space, Switch, Typography, useToken } from "nui";
import type { DemoItemSpec } from "../../types";

const SMILE_FILLED_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M8.5 14.5a4 4 0 0 0 7 0" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/><circle cx="9" cy="10" r="1" fill="#ffffff"/><circle cx="15" cy="10" r="1" fill="#ffffff"/></svg>`;

const BLOCK_CONTENT = `AntV 是蚂蚁集团全新一代数据可视化解决方案，致力于提供一套简单方便、专业可靠、不限可能的数据可视化最佳实践。得益于丰富的业务场景和用户需求挑战，AntV 经历多年积累与不断打磨，已支撑整个阿里集团内外 20000+ 业务系统，通过了日均千万级 UV 产品的严苛考验。
我们正在基础图表，图分析，图编辑，地理空间可视化，智能可视化等各个可视化的领域耕耘，欢迎同路人一起前行。`;

const ELLIPSIS_SAMPLE =
  "Antdv Next, a design language for background applications, is refined by Ant UED Team. Ant Design, a design language for background applications, is refined by Ant UED Team. Ant Design, a design language for background applications, is refined by Ant UED Team. Ant Design, a design language for background applications, is refined by Ant UED Team. Ant Design, a design language for background applications, is refined by Ant UED Team. Ant Design, a design language for background applications, is refined by Ant UED Team.";

const ELLIPSIS_MIDDLE_TEXT =
  "In the process of internal desktop applications development, many different design specs and implementations would be involved, which might cause designers and developers difficulties and duplication and reduce the efficiency of development.";

const SHAKESPEARE_ARTICLE =
  "To be, or not to be, that is the question: Whether it is nobler in the mind to suffer. The slings and arrows of outrageous fortune Or to take arms against a sea of troubles, And by opposing end them? To die: to sleep; No more; and by a sleep to say we end The heart-ache and the thousand natural shocks That flesh is heir to, 'tis a consummation Devoutly to be wish'd. To die, to sleep To sleep- perchance to dream: ay, there's the rub! For in that sleep of death what dreams may come When we have shuffled off this mortal coil, Must give us pause. There 's the respect That makes calamity of so long life";

function BulletItem(props: { href: string; label: string }) {
  const { token } = useToken();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingLeft: 12 }}>
      <Text style={{ color: token().colorTextSecondary, fontSize: token().fontSize }}>•</Text>
      <Typography.Link href={props.href}>{props.label}</Typography.Link>
    </View>
  );
}

export const TYPOGRAPHY_DEMOS: DemoItemSpec[] = [
  {
    id: "typography-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "展示文档样例。",
      en: "Display the document sample.",
    },
    span: 2,
    code: `import { Divider, Typography } from "nui";

<Typography>
  <Typography.Title>Introduction</Typography.Title>
  <Typography.Paragraph>
    In the process of internal desktop applications development...
  </Typography.Paragraph>
  <Typography.Title level={2}>Guidelines and Resources</Typography.Title>
  <Typography.Paragraph>
    Press <Typography.Text keyboard>Esc</Typography.Text> to exit...
  </Typography.Paragraph>
  <Divider />
  <Typography.Title>介绍</Typography.Title>
  <Typography.Paragraph>
    基于<Typography.Text mark>『确定』和『自然』</Typography.Text>的设计价值观...
  </Typography.Paragraph>
</Typography>`,
    render: () => {
      const { token } = useToken();
      return (
        <Typography>
          <Typography.Title>Introduction</Typography.Title>

          <Typography.Paragraph>
            In the process of internal desktop applications development, many different design specs and
            implementations would be involved, which might cause designers and developers difficulties and
            duplication and reduce the efficiency of development.
          </Typography.Paragraph>

          <Typography.Paragraph>
            After massive project practice and summaries, Antdv Next, a design language for background
            applications, is refined by Ant UED Team, which aims to{" "}
            <Typography.Text strong>
              uniform the user interface specs for internal background projects, lower the unnecessary
              cost of design differences and implementation and liberate the resources of design and
              front-end development
            </Typography.Text>
            .
          </Typography.Paragraph>

          <Typography.Title level={2}>Guidelines and Resources</Typography.Title>

          <Typography.Paragraph>
            We supply a series of design principles, practical patterns and high quality design resources
            (<Typography.Text code>Sketch</Typography.Text> and{" "}
            <Typography.Text code>Axure</Typography.Text>), to help people create their product
            prototypes beautifully and efficiently.
          </Typography.Paragraph>

          <View style={{ gap: 6, marginBottom: token().fontSize }}>
            <BulletItem href="/docs/spec/proximity" label="Principles" />
            <BulletItem href="/docs/spec/overview" label="Patterns" />
            <BulletItem href="/docs/resources" label="Resource Download" />
          </View>

          <Typography.Paragraph>
            Press <Typography.Text keyboard>Esc</Typography.Text> to exit...
          </Typography.Paragraph>

          <Divider />

          <Typography.Title>介绍</Typography.Title>

          <Typography.Paragraph>
            蚂蚁的企业级产品是一个庞大且复杂的体系。这类产品不仅量级巨大且功能复杂,而且变动和并发频繁,常常需要设计与开发能够快速的做出响应。同时这类产品中有存在很多类似的页面以及组件,可以通过抽象得到一些稳定且高复用性的内容。
          </Typography.Paragraph>

          <Typography.Paragraph>
            随着商业化的趋势,越来越多的企业级产品对更好的用户体验有了进一步的要求。带着这样的一个终极目标,我们(蚂蚁集团体验技术部)经过大量的项目实践和总结,逐步打磨出一个服务于企业级产品的设计体系
            Antdv Next。基于<Typography.Text mark>『确定』和『自然』</Typography.Text>
            的设计价值观,通过模块化的解决方案,降低冗余的生产成本,让设计者专注于
            <Typography.Text strong>更好的用户体验</Typography.Text>。
          </Typography.Paragraph>

          <Typography.Title level={2}>设计资源</Typography.Title>

          <Typography.Paragraph>
            我们提供完善的设计原则、最佳实践和设计资源文件(
            <Typography.Text code>Sketch</Typography.Text> 和{" "}
            <Typography.Text code>Axure</Typography.Text>),来帮助业务快速设计出高质量的产品原型。
          </Typography.Paragraph>

          <View style={{ gap: 6, marginBottom: token().fontSize }}>
            <BulletItem href="/docs/spec/proximity-cn" label="设计原则" />
            <BulletItem href="/docs/spec/overview-cn" label="设计模式" />
            <BulletItem href="/docs/resources-cn" label="设计资源" />
          </View>

          <View style={{ gap: 10, marginBottom: token().fontSize }}>
            <View
              style={{
                borderLeftWidth: 4,
                borderLeftColor: token().colorBorder,
                paddingLeft: 12,
                paddingVertical: 4,
              }}
            >
              <Text
                style={{
                  fontSize: token().fontSize,
                  lineHeight: Math.round(token().fontSize * token().lineHeight),
                  color: token().colorTextSecondary,
                }}
              >
                {BLOCK_CONTENT}
              </Text>
            </View>
            <View
              style={{
                padding: 12,
                borderRadius: token().borderRadiusSM,
                borderWidth: token().lineWidth,
                borderColor: token().colorBorderSecondary,
                backgroundColor: token().colorFillQuaternary,
              }}
            >
              <Text
                style={{
                  fontFamily: token().fontFamilyCode,
                  fontSize: Math.max(12, token().fontSize - 2),
                  lineHeight: 20,
                  color: token().colorText,
                }}
              >
                {BLOCK_CONTENT}
              </Text>
            </View>
          </View>

          <Typography.Paragraph>
            按<Typography.Text keyboard>Esc</Typography.Text>键退出阅读……
          </Typography.Paragraph>
        </Typography>
      );
    },
  },
  {
    id: "typography-demo-title",
    title: {
      zh: "标题组件",
      en: "Title Component",
    },
    description: {
      zh: "展示不同级别的标题。",
      en: "Display title in different levels.",
    },
    code: `import { Typography } from "nui";

<Typography>
  <Typography.Title>h1. Antdv Next</Typography.Title>
  <Typography.Title level={2}>h2. Antdv Next</Typography.Title>
  <Typography.Title level={3}>h3. Antdv Next</Typography.Title>
  <Typography.Title level={4}>h4. Antdv Next</Typography.Title>
  <Typography.Title level={5}>h5. Antdv Next</Typography.Title>
</Typography>`,
    render: () => (
      <View>
        <Typography.Title>h1. Antdv Next</Typography.Title>
        <Typography.Title level={2}>h2. Antdv Next</Typography.Title>
        <Typography.Title level={3}>h3. Antdv Next</Typography.Title>
        <Typography.Title level={4}>h4. Antdv Next</Typography.Title>
        <Typography.Title level={5}>h5. Antdv Next</Typography.Title>
      </View>
    ),
  },
  {
    id: "typography-demo-text",
    title: {
      zh: "文本与超链接组件",
      en: "Text and Link Component",
    },
    description: {
      zh: "内置不同样式的文本以及超链接组件。",
      en: "Provides multiple types of text and a link.",
    },
    code: `import { Space, Typography } from "nui";

<Space vertical>
  <Typography.Text>Antdv Next (default)</Typography.Text>
  <Typography.Text type="secondary">Antdv Next (secondary)</Typography.Text>
  <Typography.Text type="success">Antdv Next (success)</Typography.Text>
  <Typography.Text type="warning">Antdv Next (warning)</Typography.Text>
  <Typography.Text type="danger">Antdv Next (danger)</Typography.Text>
  <Typography.Text disabled>Antdv Next (disabled)</Typography.Text>
  <Typography.Text mark>Antdv Next (mark)</Typography.Text>
  <Typography.Text code>Antdv Next (code)</Typography.Text>
  <Typography.Text keyboard>Antdv Next (keyboard)</Typography.Text>
  <Typography.Text underline>Antdv Next (underline)</Typography.Text>
  <Typography.Text delete>Antdv Next (delete)</Typography.Text>
  <Typography.Text strong>Antdv Next (strong)</Typography.Text>
  <Typography.Text italic>Antdv Next (italic)</Typography.Text>
  <Typography.Link href="https://ant.design" target="_blank">
    Antdv Next (Link)
  </Typography.Link>
</Space>`,
    render: () => (
      <Space vertical>
        <Typography.Text>Antdv Next (default)</Typography.Text>
        <Typography.Text type="secondary">Antdv Next (secondary)</Typography.Text>
        <Typography.Text type="success">Antdv Next (success)</Typography.Text>
        <Typography.Text type="warning">Antdv Next (warning)</Typography.Text>
        <Typography.Text type="danger">Antdv Next (danger)</Typography.Text>
        <Typography.Text disabled>Antdv Next (disabled)</Typography.Text>
        <Typography.Text mark>Antdv Next (mark)</Typography.Text>
        <Typography.Text code>Antdv Next (code)</Typography.Text>
        <Typography.Text keyboard>Antdv Next (keyboard)</Typography.Text>
        <Typography.Text underline>Antdv Next (underline)</Typography.Text>
        <Typography.Text delete>Antdv Next (delete)</Typography.Text>
        <Typography.Text strong>Antdv Next (strong)</Typography.Text>
        <Typography.Text italic>Antdv Next (italic)</Typography.Text>
        <Typography.Link href="https://ant.design" target="_blank">
          Antdv Next (Link)
        </Typography.Link>
      </Space>
    ),
  },
  {
    id: "typography-demo-shimmer",
    title: {
      zh: "闪烁文字",
      en: "Shimmer Text",
    },
    description: {
      zh: "文字闪烁效果，常用于展示“正在思考/加载”状态。通过 `shimmer` 为 Text、Title、Paragraph 和 Link 开启效果。",
      en: "Shimmering text effect, commonly used to indicate a “thinking/loading” state. Use `shimmer` to enable it on Text, Title, Paragraph, and Link.",
    },
    code: `import { Animated, cleanup, createAnimatedValue, View } from "nsh";
import { Typography } from "nui";

// NSH adaptation: animate opacity pulse on Typography.Text
const opacity = createAnimatedValue(1);
const anim = Animated.loop(
  Animated.sequence([
    Animated.timing(opacity, { toValue: 0.35, duration: 800 }),
    Animated.timing(opacity, { toValue: 1, duration: 800 }),
  ]),
);
anim.start();
cleanup(() => anim.stop());

<View style={{ opacity }}>
  <Typography.Text>Thinking...</Typography.Text>
</View>`,
    render: () => {
      const opacity = createAnimatedValue(1);
      const anim = Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0.35, duration: 800 }),
          Animated.timing(opacity, { toValue: 1, duration: 800 }),
        ]),
      );
      anim.start();
      cleanup(() => anim.stop());
      return (
        <View style={{ opacity }}>
          <Typography.Text>Thinking...</Typography.Text>
        </View>
      );
    },
  },
  {
    id: "typography-demo-editable",
    title: {
      zh: "可编辑",
      en: "Editable",
    },
    description: {
      zh: "提供可编辑的交互能力。",
      en: "Makes Typography editable.",
    },
    span: 2,
    code: `import { computed, signal } from "nsh";
import { Icon, Radio, Typography } from "nui";

const editableStr = signal("This is an editable text.");
const chooseTrigger = signal<("icon" | "text")[]>(["icon"]);

<Typography.Paragraph editable={{ onChange: (val) => editableStr.set(val) }}>
  {editableStr()}
</Typography.Paragraph>
<Typography.Paragraph
  editable={{
    icon: <Icon name="highlight" size={14} />,
    tooltip: "click to edit text",
    onChange: (val) => editableStr.set(val),
    enterIcon: <Icon name="check" size={14} />,
  }}
>
  {editableStr()}
</Typography.Paragraph>`,
    render: () => {
      const { token } = useToken();
      const editableStr = signal("This is an editable text.");
      const editableStrWithSuffix = signal(
        "This is a loooooooooooooooooooooooooooooooong editable text with suffix.",
      );
      const editableStrWithSuffixStartPart = computed(() =>
        editableStrWithSuffix().slice(0, -12),
      );
      const editableStrWithSuffixSuffixPart = computed(() =>
        editableStrWithSuffix().slice(-12),
      );

      const customIconStr = signal("Custom Edit icon and replace tooltip text.");
      const clickTriggerStr = signal("Text or icon as trigger - click to start editing.");
      const chooseTrigger = signal<Array<"icon" | "text">>(["icon"]);
      const customEnterIconStr = signal(
        "Editable text with a custom enter icon in edit field.",
      );
      const noEnterIconStr = signal("Editable text with no enter icon in edit field.");
      const hideTooltipStr = signal("Hide Edit tooltip.");
      const lengthLimitedStr = signal("This is an editable text with limited length.");

      const stateToRadio = computed<string>(() => {
        if (chooseTrigger().includes("text")) {
          return chooseTrigger().includes("icon") ? "both" : "text";
        }
        return "icon";
      });

      const onRadioChange = (val: unknown) => {
        switch (String(val)) {
          case "text":
            chooseTrigger.set(["text"]);
            break;
          case "both":
            chooseTrigger.set(["icon", "text"]);
            break;
          default:
            chooseTrigger.set(["icon"]);
            break;
        }
      };

      return (
        <View style={{ gap: 4 }}>
          <Typography.Paragraph
            editable={{ onChange: (val) => editableStr.set(val) }}
          >
            {editableStr()}
          </Typography.Paragraph>
          <Typography.Paragraph
            editable={{
              onChange: (val) => editableStrWithSuffix.set(val),
              text: editableStrWithSuffix(),
            }}
            ellipsis={{
              suffix: editableStrWithSuffixSuffixPart(),
            }}
          >
            {editableStrWithSuffixStartPart()}
          </Typography.Paragraph>
          <Typography.Paragraph
            editable={{
              icon: <Icon name="highlight" size={14} />,
              tooltip: "click to edit text",
              onChange: (val) => customIconStr.set(val),
            }}
          >
            {customIconStr()}
          </Typography.Paragraph>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 8,
            }}
          >
            <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
              Trigger edit with:
            </Text>
            <Radio.Group value={stateToRadio()} onChange={onRadioChange}>
              <Radio value="icon">icon</Radio>
              <Radio value="text">text</Radio>
              <Radio value="both">both</Radio>
            </Radio.Group>
          </View>
          <Typography.Paragraph
            editable={{
              tooltip: "click to edit text",
              onChange: (val) => clickTriggerStr.set(val),
              triggerType: chooseTrigger(),
            }}
          >
            {clickTriggerStr()}
          </Typography.Paragraph>
          <Typography.Paragraph
            editable={{
              icon: <Icon name="highlight" size={14} />,
              tooltip: "click to edit text",
              onChange: (val) => customEnterIconStr.set(val),
              enterIcon: <Icon name="check" size={14} />,
            }}
          >
            {customEnterIconStr()}
          </Typography.Paragraph>
          <Typography.Paragraph
            editable={{
              icon: <Icon name="highlight" size={14} />,
              tooltip: "click to edit text",
              onChange: (val) => noEnterIconStr.set(val),
              enterIcon: null,
            }}
          >
            {noEnterIconStr()}
          </Typography.Paragraph>
          <Typography.Paragraph
            editable={{
              tooltip: false,
              onChange: (val) => hideTooltipStr.set(val),
            }}
          >
            {hideTooltipStr()}
          </Typography.Paragraph>
          <Typography.Paragraph
            editable={{
              onChange: (val) => lengthLimitedStr.set(val),
              maxLength: 50,
              autoSize: { maxRows: 5, minRows: 3 },
            }}
          >
            {lengthLimitedStr()}
          </Typography.Paragraph>
          <Typography.Title editable level={1} style={{ margin: 0 }}>
            h1. Antdv Next
          </Typography.Title>
          <Typography.Title editable level={2} style={{ margin: 0 }}>
            h2. Antdv Next
          </Typography.Title>
          <Typography.Title editable level={3} style={{ margin: 0 }}>
            h3. Antdv Next
          </Typography.Title>
          <Typography.Title editable level={4} style={{ margin: 0 }}>
            h4. Antdv Next
          </Typography.Title>
          <Typography.Title editable level={5} style={{ margin: 0 }}>
            h5. Antdv Next
          </Typography.Title>
        </View>
      );
    },
  },
  {
    id: "typography-demo-copyable",
    title: {
      zh: "可复制",
      en: "Copyable",
    },
    description: {
      zh: "提供可复制的交互能力。",
      en: "Makes Typography copyable with the click of a button.",
    },
    code: `import { Icon, Typography } from "nui";

const customCopyConfig = {
  icon: [<Icon name="smile" size={14} />, <Icon svg={SMILE_FILLED_SVG} size={14} />],
  tooltips: ["click here", "you clicked!!"],
};

const asyncCopyConfig = {
  text: async () =>
    new Promise<string>((resolve) => {
      setTimeout(() => resolve("Request text"), 500);
    }),
};

<Typography.Paragraph copyable>This is a copyable text.</Typography.Paragraph>
<Typography.Paragraph copyable={{ text: "Hello, Antdv Next!" }}>Replace copy text.</Typography.Paragraph>
<Typography.Paragraph copyable={customCopyConfig}>Custom Copy icon and replace tooltips text.</Typography.Paragraph>
<Typography.Paragraph copyable={{ tooltips: false }}>Hide Copy tooltips.</Typography.Paragraph>
<Typography.Paragraph copyable={asyncCopyConfig}>Request copy text.</Typography.Paragraph>
<Typography.Text copyable={{ text: "text to be copied" }} />`,
    render: () => (
      <View>
        <Typography.Paragraph copyable>
          This is a copyable text.
        </Typography.Paragraph>
        <Typography.Paragraph copyable={{ text: "Hello, Antdv Next!" }}>
          Replace copy text.
        </Typography.Paragraph>
        <Typography.Paragraph
          copyable={{
            icon: [
              <Icon name="smile" size={14} />,
              <Icon svg={SMILE_FILLED_SVG} size={14} />,
            ],
            tooltips: ["click here", "you clicked!!"],
          }}
        >
          Custom Copy icon and replace tooltips text.
        </Typography.Paragraph>
        <Typography.Paragraph copyable={{ tooltips: false }}>
          Hide Copy tooltips.
        </Typography.Paragraph>
        <Typography.Paragraph
          copyable={{
            text: async (): Promise<string> =>
              new Promise((resolve) => {
                setTimeout(() => {
                  resolve("Request text");
                }, 500);
              }),
          }}
        >
          Request copy text.
        </Typography.Paragraph>
        <Typography.Text copyable={{ text: "text to be copied" }} />
      </View>
    ),
  },
  {
    id: "typography-demo-ellipsis",
    title: {
      zh: "省略号",
      en: "Ellipsis",
    },
    description: {
      zh: "多行文本省略。你可以通过 `tooltip` 属性配置省略展示内容，大量文本时推荐优先使用 `expandable`。",
      en: "Multiple line ellipsis support. You can use `tooltip` to configure ellipsis tooltip. The `expandable` property is recommended when you have lots of content.",
    },
    code: `import { signal } from "nsh";
import { Switch, Typography } from "nui";

const ellipsis = signal(true);

<Switch checked={ellipsis()} onChange={(v) => ellipsis.set(Boolean(v))} />
<Typography.Paragraph ellipsis={ellipsis()}>
  Antdv Next, a design language for background applications...
</Typography.Paragraph>
<Typography.Paragraph ellipsis={ellipsis() ? { rows: 2, expandable: true, symbol: "more" } : false}>
  Antdv Next, a design language for background applications...
</Typography.Paragraph>
<Typography.Text
  style={ellipsis() ? { width: 200 } : undefined}
  ellipsis={ellipsis() ? { tooltip: "I am ellipsis now!" } : false}
>
  Antdv Next, a design language for background applications, is refined by Ant UED Team.
</Typography.Text>`,
    render: () => {
      const ellipsis = signal(true);
      return (
        <Flex vertical gap="small" align="flex-start" style={{ width: "100%" }}>
          <Switch checked={ellipsis()} onChange={(v) => ellipsis.set(Boolean(v))} />
          <Typography.Paragraph ellipsis={ellipsis()}>
            {ELLIPSIS_SAMPLE}
          </Typography.Paragraph>
          <Typography.Paragraph
            ellipsis={ellipsis() ? { rows: 2, expandable: true, symbol: "more" } : false}
          >
            {ELLIPSIS_SAMPLE}
          </Typography.Paragraph>
          <Typography.Text
            style={ellipsis() ? { width: 200 } : undefined}
            ellipsis={ellipsis() ? { tooltip: "I am ellipsis now!" } : false}
          >
            Antdv Next, a design language for background applications, is refined by Ant UED Team.
          </Typography.Text>
          <Typography.Text
            code
            style={ellipsis() ? { width: 200 } : undefined}
            ellipsis={ellipsis() ? { tooltip: "I am ellipsis now!" } : false}
          >
            Antdv Next, a design language for background applications, is refined by Ant UED Team.
          </Typography.Text>
        </Flex>
      );
    },
  },
  {
    id: "typography-demo-ellipsis-controlled",
    title: {
      zh: "受控省略展开/收起",
      en: "Controlled ellipsis expand/collapse",
    },
    description: {
      zh: "受控多行文本省略。",
      en: "Controlled multi line text omission.",
    },
    code: `import { signal } from "nsh";
import { Flex, Slider, Switch, Typography } from "nui";

const rows = signal(2);
const expanded = signal(false);

<Flex gap={16} vertical>
  <Flex gap={16} align="center">
    <Switch checked={expanded()} onChange={(v) => expanded.set(Boolean(v))} />
    <Slider
      value={rows()}
      min={1}
      max={20}
      style={{ flex: 1 }}
      onChange={(v) => rows.set(typeof v === "number" ? v : v[0] ?? 1)}
    />
  </Flex>
  <Typography.Paragraph
    ellipsis={{
      rows: rows(),
      expandable: "collapsible",
      expanded: expanded(),
      onExpand: (_e, info) => expanded.set(info.expanded),
    }}
    copyable
  >
    {text}
  </Typography.Paragraph>
</Flex>`,
    render: () => {
      const rows = signal(2);
      const expanded = signal(false);
      const text =
        "Antdv Next, a design language for background applications, is refined by Ant UED Team.".repeat(
          20,
        );
      return (
        <Flex gap={16} vertical style={{ width: "100%" }}>
          <Flex gap={16} align="center">
            <Switch
              checked={expanded()}
              onChange={(v) => expanded.set(Boolean(v))}
              style={{ flexShrink: 0 }}
            />
            <Slider
              value={rows()}
              min={1}
              max={20}
              style={{ flex: 1 }}
              onChange={(v) => rows.set(typeof v === "number" ? v : v[0] ?? 1)}
            />
          </Flex>
          <Typography.Paragraph
            ellipsis={{
              rows: rows(),
              expandable: "collapsible",
              expanded: expanded(),
              onExpand: (_e, info) => expanded.set(info.expanded),
            }}
            copyable
          >
            {text}
          </Typography.Paragraph>
        </Flex>
      );
    },
  },
  {
    id: "typography-demo-ellipsis-middle",
    title: {
      zh: "省略中间",
      en: "Ellipsis from middle",
    },
    description: {
      zh: "使用 `ellipsis={{ suffix: ... }}` 可以封装一个从中间省略内容的组件，适合于需要保留文本末位特征的内容。",
      en: "You can ellipsis content from middle by customize `ellipsis={{ suffix: ... }}`.",
    },
    code: `import { Typography } from "nui";

const suffixCount = 12;
const start = content.slice(0, content.length - suffixCount);
const suffix = content.slice(-suffixCount).trim();

<Typography.Text style={{ maxWidth: "100%" }} ellipsis={{ suffix }}>
  {start}
</Typography.Text>`,
    render: () => {
      const suffixCount = 12;
      const start = ELLIPSIS_MIDDLE_TEXT.slice(
        0,
        ELLIPSIS_MIDDLE_TEXT.length - suffixCount,
      );
      const suffix = ELLIPSIS_MIDDLE_TEXT.slice(-suffixCount).trim();
      return (
        <Typography.Text style={{ maxWidth: "100%" }} ellipsis={{ suffix }}>
          {start}
        </Typography.Text>
      );
    },
  },
  {
    id: "typography-demo-suffix",
    title: {
      zh: "后缀",
      en: "suffix",
    },
    description: {
      zh: "添加后缀的省略。",
      en: "Add suffix ellipsis support.",
    },
    code: `import { signal } from "nsh";
import { Slider, Typography } from "nui";

const rows = signal(1);

<Slider
  value={rows()}
  min={1}
  max={10}
  onChange={(v) => rows.set(typeof v === "number" ? v : v[0] ?? 1)}
/>
<Typography.Paragraph
  ellipsis={{
    rows: rows(),
    expandable: true,
    suffix: "--William Shakespeare",
  }}
  title={\`\${article}--William Shakespeare\`}
>
  {article}
</Typography.Paragraph>`,
    render: () => {
      const rows = signal(1);
      return (
        <View style={{ width: "100%", gap: 12 }}>
          <Slider
            value={rows()}
            min={1}
            max={10}
            onChange={(v) => rows.set(typeof v === "number" ? v : v[0] ?? 1)}
          />
          <Typography.Paragraph
            ellipsis={{
              rows: rows(),
              expandable: true,
              suffix: "--William Shakespeare",
              onEllipsis: () => {},
            }}
            title={`${SHAKESPEARE_ARTICLE}--William Shakespeare`}
          >
            {SHAKESPEARE_ARTICLE}
          </Typography.Paragraph>
        </View>
      );
    },
  },
];
