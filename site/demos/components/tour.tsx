import { Image, signal, View, type ViewRef } from "nsh";
import {
  Button,
  Col,
  Divider,
  Flex,
  Icon,
  Row,
  Slider,
  Space,
  Tour,
  TypographyText,
  type TourProps,
  type TourStepItem,
} from "nui";
import type { DemoItemSpec } from "../../types";

const TOUR_COVER_URI = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 140">` +
    `<defs>` +
    `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="#e6f4ff"/>` +
    `<stop offset="100%" stop-color="#f0f5ff"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect width="320" height="140" rx="8" fill="url(#bg)"/>` +
    `<circle cx="64" cy="48" r="28" fill="#1677ff" fill-opacity="0.14"/>` +
    `<circle cx="268" cy="108" r="36" fill="#722ed1" fill-opacity="0.12"/>` +
    `<rect x="52" y="34" width="216" height="72" rx="10" fill="#ffffff" stroke="#d6e4ff" stroke-width="2"/>` +
    `<rect x="70" y="52" width="64" height="8" rx="4" fill="#1677ff" fill-opacity="0.75"/>` +
    `<rect x="70" y="68" width="120" height="6" rx="3" fill="#bae0ff"/>` +
    `<rect x="70" y="82" width="90" height="6" rx="3" fill="#d6e4ff"/>` +
    `<circle cx="232" cy="70" r="18" fill="#1677ff"/>` +
    `<path d="M225 70l5 5 10-10" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
    `</svg>`,
)}`;

function TourCover() {
  return (
    <Image
      src={TOUR_COVER_URI}
      style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 4 }}
    />
  );
}

export const TOUR_DEMOS: DemoItemSpec[] = [
  {
    id: "tour-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "最简单的用法。",
      en: "The most basic usage.",
    },
    code: `import { Image, signal, View, type ViewRef } from "nsh";
import { Button, Divider, Icon, Space, Tour, type TourStepItem } from "nui";

const ref1 = signal<ViewRef | null>(null);
const ref2 = signal<ViewRef | null>(null);
const ref3 = signal<ViewRef | null>(null);
const open = signal(false);
const steps: TourStepItem[] = [
  { title: "Upload File", description: "Put your files here.", cover: <TourCover />, target: () => ref1() },
  { title: "Save", description: "Save your changes.", target: () => ref2() },
  { title: "Other Actions", description: "Click to see other actions.", target: () => ref3() },
];`,
    render: () => {
      const ref1 = signal<ViewRef | null>(null);
      const ref2 = signal<ViewRef | null>(null);
      const ref3 = signal<ViewRef | null>(null);
      const open = signal(false);

      const steps: TourStepItem[] = [
        {
          title: "Upload File",
          description: "Put your files here.",
          cover: <TourCover />,
          target: () => ref1(),
        },
        {
          title: "Save",
          description: "Save your changes.",
          target: () => ref2(),
        },
        {
          title: "Other Actions",
          description: "Click to see other actions.",
          target: () => ref3(),
        },
      ];

      return (
        <View>
          <View style={{ alignItems: "flex-start" }}>
            <Button type="primary" onPress={() => open.set(true)}>
              Begin Tour
            </Button>
          </View>
          <Divider />
          <Space>
            <View ref={(el) => ref1.set(el)}>
              <Button>Upload</Button>
            </View>
            <View ref={(el) => ref2.set(el)}>
              <Button type="primary">Save</Button>
            </View>
            <View ref={(el) => ref3.set(el)}>
              <Button icon={<Icon name="ellipsis" size={16} />} accessibilityLabel="Other Actions" />
            </View>
          </Space>
          <Tour open={open()} onClose={() => open.set(false)} steps={steps} />
        </View>
      );
    },
  },
  {
    id: "tour-demo-non-modal",
    title: {
      zh: "非模态",
      en: "Non-modal",
    },
    description: {
      zh: "使用 `mask={false}` 可以将引导变为非模态，同时为了强调引导本身，建议与 `type=\"primary\"` 组合使用。",
      en: "Use `mask={false}` to make Tour non-modal. At the meantime it is recommended to use with `type=\"primary\"` to emphasize the guide itself.",
    },
    code: `<Tour open={open()} onClose={() => open.set(false)} steps={steps} type="primary" mask={false} />`,
    render: () => {
      const ref1 = signal<ViewRef | null>(null);
      const ref2 = signal<ViewRef | null>(null);
      const ref3 = signal<ViewRef | null>(null);
      const open = signal(false);

      const steps: TourStepItem[] = [
        {
          title: "Upload File",
          description: "Put your files here.",
          cover: <TourCover />,
          target: () => ref1(),
        },
        {
          title: "Save",
          description: "Save your changes.",
          target: () => ref2(),
        },
        {
          title: "Other Actions",
          description: "Click to see other actions.",
          target: () => ref3(),
        },
      ];

      return (
        <View>
          <View style={{ alignItems: "flex-start" }}>
            <Button type="primary" onPress={() => open.set(true)}>
              Begin non-modal Tour
            </Button>
          </View>
          <Divider />
          <Space>
            <View ref={(el) => ref1.set(el)}>
              <Button>Upload</Button>
            </View>
            <View ref={(el) => ref2.set(el)}>
              <Button type="primary">Save</Button>
            </View>
            <View ref={(el) => ref3.set(el)}>
              <Button icon={<Icon name="ellipsis" size={16} />} accessibilityLabel="Other Actions" />
            </View>
          </Space>
          <Tour
            open={open()}
            onClose={() => open.set(false)}
            steps={steps}
            type="primary"
            mask={false}
          />
        </View>
      );
    },
  },
  {
    id: "tour-demo-placement",
    title: {
      zh: "位置",
      en: "Placement",
    },
    description: {
      zh: "改变引导相对于目标的位置，共有 12 种位置可供选择。当 `target={null}` 时引导将会展示在正中央。",
      en: "Change the placement of the guide relative to the target, there are 12 placements available. When `target={null}` the guide will show in the center.",
    },
    code: `const steps: TourStepItem[] = [
  { title: "Center", description: "Displayed in the center of screen.", target: null },
  { title: "Right", description: "On the right of target.", placement: "right", target: () => ref() },
  { title: "Top", description: "On the top of target.", placement: "top", target: () => ref() },
];`,
    render: () => {
      const ref = signal<ViewRef | null>(null);
      const open = signal(false);

      const steps: TourStepItem[] = [
        {
          title: "Center",
          description: "Displayed in the center of screen.",
          target: null,
        },
        {
          title: "Right",
          description: "On the right of target.",
          placement: "right",
          target: () => ref(),
        },
        {
          title: "Top",
          description: "On the top of target.",
          placement: "top",
          target: () => ref(),
        },
      ];

      return (
        <View style={{ paddingVertical: 48, paddingHorizontal: 32, alignItems: "center" }}>
          <View ref={(el) => ref.set(el)}>
            <Button type="primary" onPress={() => open.set(true)}>
              Begin Tour
            </Button>
          </View>
          <Tour open={open()} onClose={() => open.set(false)} steps={steps} />
        </View>
      );
    },
  },
  {
    id: "tour-demo-mask",
    title: {
      zh: "自定义遮罩样式",
      en: "Custom mask style",
    },
    description: {
      zh: "自定义遮罩样式。",
      en: "Custom mask style.",
    },
    code: `const mask = { color: "rgba(80, 255, 255, .4)" };
const steps: TourStepItem[] = [
  { title: "Upload File", description: "Put your files here.", cover: <TourCover />, target: () => ref1() },
  { title: "Save", description: "Save your changes.", target: () => ref2(), mask: { color: "rgba(40, 0, 255, .4)" } },
  { title: "Other Actions", description: "Click to see other actions.", target: () => ref3(), mask: false },
];`,
    render: () => {
      const ref1 = signal<ViewRef | null>(null);
      const ref2 = signal<ViewRef | null>(null);
      const ref3 = signal<ViewRef | null>(null);
      const open = signal(false);

      const mask = {
        style: {
          boxShadow: "inset 0 0 15px #333",
        },
        color: "rgba(80, 255, 255, .4)",
      };

      const steps: TourStepItem[] = [
        {
          title: "Upload File",
          description: "Put your files here.",
          cover: <TourCover />,
          target: () => ref1(),
        },
        {
          title: "Save",
          description: "Save your changes.",
          target: () => ref2(),
          mask: {
            style: {
              boxShadow: "inset 0 0 15px #fff",
            },
            color: "rgba(40, 0, 255, .4)",
          },
        },
        {
          title: "Other Actions",
          description: "Click to see other actions.",
          target: () => ref3(),
          mask: false,
        },
      ];

      return (
        <View>
          <View style={{ alignItems: "flex-start" }}>
            <Button type="primary" onPress={() => open.set(true)}>
              Begin Tour
            </Button>
          </View>
          <Divider />
          <Space>
            <View ref={(el) => ref1.set(el)}>
              <Button>Upload</Button>
            </View>
            <View ref={(el) => ref2.set(el)}>
              <Button type="primary">Save</Button>
            </View>
            <View ref={(el) => ref3.set(el)}>
              <Button icon={<Icon name="ellipsis" size={16} />} accessibilityLabel="Other Actions" />
            </View>
          </Space>
          <Tour open={open()} onClose={() => open.set(false)} steps={steps} mask={mask} />
        </View>
      );
    },
  },
  {
    id: "tour-demo-indicator",
    title: {
      zh: "自定义指示器",
      en: "Custom indicator",
    },
    description: {
      zh: "自定义指示器。",
      en: "Custom indicator.",
    },
    code: `<Tour
  open={open()}
  onClose={() => open.set(false)}
  steps={steps}
  indicatorsRender={(current, total) => \`\${current + 1} / \${total}\`}
/>`,
    render: () => {
      const ref1 = signal<ViewRef | null>(null);
      const ref2 = signal<ViewRef | null>(null);
      const ref3 = signal<ViewRef | null>(null);
      const open = signal(false);

      const steps: TourStepItem[] = [
        { title: "Upload File", description: "Put your files here.", target: () => ref1() },
        { title: "Save", description: "Save your changes.", target: () => ref2() },
        { title: "Other Actions", description: "Click to see other actions.", target: () => ref3() },
      ];

      return (
        <View>
          <View style={{ alignItems: "flex-start" }}>
            <Button type="primary" onPress={() => open.set(true)}>
              Begin Tour
            </Button>
          </View>
          <Divider />
          <Space>
            <View ref={(el) => ref1.set(el)}>
              <Button>Upload</Button>
            </View>
            <View ref={(el) => ref2.set(el)}>
              <Button type="primary">Save</Button>
            </View>
            <View ref={(el) => ref3.set(el)}>
              <Button icon={<Icon name="ellipsis" size={16} />} accessibilityLabel="Other Actions" />
            </View>
          </Space>
          <Tour
            open={open()}
            onClose={() => open.set(false)}
            steps={steps}
            indicatorsRender={(current, total) => `${current + 1} / ${total}`}
          />
        </View>
      );
    },
  },
  {
    id: "tour-demo-actions-render",
    title: {
      zh: "自定义操作按钮",
      en: "Custom action",
    },
    description: {
      zh: "自定义操作按钮。",
      en: "Custom action.",
    },
    code: `<Tour
  open={open()}
  onClose={() => open.set(false)}
  steps={steps}
  actionsRender={(originNode, info) => (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <If when={info.current !== info.total - 1}>
        <Button size="small" onPress={() => open.set(false)}>Skip</Button>
      </If>
      {originNode}
    </View>
  )}
/>`,
    render: () => {
      const ref1 = signal<ViewRef | null>(null);
      const ref2 = signal<ViewRef | null>(null);
      const ref3 = signal<ViewRef | null>(null);
      const open = signal(false);

      const steps: TourStepItem[] = [
        { title: "Upload File", description: "Put your files here.", target: () => ref1() },
        { title: "Save", description: "Save your changes.", target: () => ref2() },
        { title: "Other Actions", description: "Click to see other actions.", target: () => ref3() },
      ];

      return (
        <View>
          <View style={{ alignItems: "flex-start" }}>
            <Button type="primary" onPress={() => open.set(true)}>
              Begin Tour
            </Button>
          </View>
          <Divider />
          <Space>
            <View ref={(el) => ref1.set(el)}>
              <Button>Upload</Button>
            </View>
            <View ref={(el) => ref2.set(el)}>
              <Button type="primary">Save</Button>
            </View>
            <View ref={(el) => ref3.set(el)}>
              <Button icon={<Icon name="ellipsis" size={16} />} accessibilityLabel="Other Actions" />
            </View>
          </Space>
          <Tour
            open={open()}
            onClose={() => open.set(false)}
            steps={steps}
            actionsRender={(originNode, info) => (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <If when={info.current !== info.total - 1}>
                  <Button size="small" onPress={() => open.set(false)}>
                    Skip
                  </Button>
                </If>
                {originNode}
              </View>
            )}
          />
        </View>
      );
    },
  },
  {
    id: "tour-demo-gap",
    title: {
      zh: "自定义高亮区域的样式",
      en: "Custom highlighted area style",
    },
    description: {
      zh: "使用 `gap` 参数来控制高亮区域的边距和圆角。",
      en: "Using `gap` to control the radius of highlight area and the offset between highlight area and the element.",
    },
    code: `const gap = () => ({
  offset: offsetDirection() === "both" ? offset() : ([offsetX(), offsetY()] as [number, number]),
  radius: radius(),
});

<Tour open={open()} onClose={() => open.set(false)} steps={steps} gap={gap()} />`,
    render: () => {
      const tourNodeRef = signal<ViewRef | null>(null);
      const open = signal(false);
      const radius = signal(8);
      const offsetX = signal(2);
      const offsetY = signal(2);
      const offset = signal(2);
      const offsetDirection = signal<"both" | "individual">("individual");

      const steps: TourStepItem[] = [
        {
          title: "Upload File",
          description: "Put your files here.",
          target: () => tourNodeRef(),
        },
      ];

      const gap = (): { offset: number | [number, number]; radius: number } => ({
        offset:
          offsetDirection() === "both"
            ? offset()
            : ([offsetX(), offsetY()] as [number, number]),
        radius: radius(),
      });

      return (
        <View ref={(el) => tourNodeRef.set(el)} style={{ gap: 12 }}>
          <View style={{ alignItems: "flex-start" }}>
            <Button type="primary" onPress={() => open.set(true)}>
              Begin Tour
            </Button>
          </View>
          <View style={{ gap: 10 }}>
            <Row align="middle">
              <Col span={8}>
                <TypographyText>Radius:</TypographyText>
              </Col>
              <Col span={14}>
                <Slider value={radius()} onChange={(v) => radius.set(Number(v))} />
              </Col>
            </Row>
            <Row align="middle">
              <Col span={8}>
                <TypographyText>Offset:</TypographyText>
              </Col>
              <Col span={14}>
                <Slider
                  value={offset()}
                  max={50}
                  onChange={(v) => {
                    offset.set(Number(v));
                    offsetDirection.set("both");
                  }}
                />
              </Col>
            </Row>
            <Row align="middle">
              <Col span={8}>
                <TypographyText>Horizontal offset:</TypographyText>
              </Col>
              <Col span={14}>
                <Slider
                  value={offsetX()}
                  max={50}
                  onChange={(v) => {
                    offsetX.set(Number(v));
                    offsetDirection.set("individual");
                  }}
                />
              </Col>
            </Row>
            <Row align="middle">
              <Col span={8}>
                <TypographyText>Vertical offset:</TypographyText>
              </Col>
              <Col span={14}>
                <Slider
                  value={offsetY()}
                  max={50}
                  onChange={(v) => {
                    offsetY.set(Number(v));
                    offsetDirection.set("individual");
                  }}
                />
              </Col>
            </Row>
          </View>
          <Tour open={open()} onClose={() => open.set(false)} steps={steps} gap={gap()} />
        </View>
      );
    },
  },
  {
    id: "tour-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Tour 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Tour by passing objects/functions through `classes` and `styles`.",
    },
    code: `const classes = { root: "custom-tour-root", section: "custom-tour-section" };
const stylesObject: TourProps["styles"] = {
  mask: { backgroundColor: "rgba(0, 0, 0, 0.3)" },
  section: { borderWidth: 2, borderColor: "#4096ff", borderRadius: 8 },
  cover: { borderTopLeftRadius: 12, borderTopRightRadius: 12 },
};
const stylesFn: TourProps["styles"] = (info) =>
  info.props.type === "primary"
    ? {
        mask: { backgroundColor: "rgba(0, 0, 0, 0.3)" },
        section: { backgroundColor: "rgba(205, 193, 255, 0.92)", borderRadius: 8 },
        cover: { borderTopLeftRadius: 12, borderTopRightRadius: 12 },
      }
    : {};`,
    render: () => {
      const ref1 = signal<ViewRef | null>(null);
      const ref2 = signal<ViewRef | null>(null);
      const ref3 = signal<ViewRef | null>(null);
      const open = signal(false);
      const openFn = signal(false);

      const btnProps = {
        nextButtonProps: {
          style: {
            borderWidth: 1,
            borderColor: "#CDC1FF",
          },
        },
        prevButtonProps: {
          style: {
            backgroundColor: "#CDC1FF",
          },
        },
      };

      const steps: TourStepItem[] = [
        {
          title: "Upload File",
          description: "Put your files here.",
          cover: <TourCover />,
          target: () => ref1(),
          prevButtonProps: {},
        },
        {
          title: "Save",
          description: "Save your changes.",
          target: () => ref2(),
        },
        {
          title: "Other Actions",
          description: "Click to see other actions.",
          target: () => ref3(),
        },
      ];

      const stepsWithButtonProps: TourStepItem[] = steps.map((step) => ({
        ...step,
        ...btnProps,
      }));

      const classes: TourProps["classes"] = {
        root: "custom-tour-root",
        section: "custom-tour-section",
      };

      const stylesObject: TourProps["styles"] = {
        mask: { backgroundColor: "rgba(0, 0, 0, 0.3)" },
        section: {
          borderWidth: 2,
          borderColor: "#4096ff",
          borderRadius: 8,
        },
        cover: {
          borderTopLeftRadius: 12,
          borderTopRightRadius: 12,
        },
      };

      const stylesFn: TourProps["styles"] = (info) => {
        if (info.props.type === "primary") {
          return {
            mask: { backgroundColor: "rgba(0, 0, 0, 0.3)" },
            section: {
              backgroundColor: "rgba(205, 193, 255, 0.92)",
              borderRadius: 8,
            },
            cover: {
              borderTopLeftRadius: 12,
              borderTopRightRadius: 12,
            },
          };
        }
        return {};
      };

      return (
        <Flex vertical gap="medium">
          <Flex gap="medium" wrap>
            <Button type="primary" onPress={() => open.set(true)}>
              Begin Tour Object
            </Button>
            <Button type="primary" onPress={() => openFn.set(true)}>
              Begin Tour Function
            </Button>
          </Flex>
          <Divider />
          <Tour
            open={open()}
            onClose={() => open.set(false)}
            steps={steps}
            classes={classes}
            styles={stylesObject}
            arrow={false}
          />
          <Tour
            open={openFn()}
            onClose={() => openFn.set(false)}
            steps={stepsWithButtonProps}
            classes={classes}
            styles={stylesFn}
            arrow={false}
            type="primary"
          />
          <Space>
            <View ref={(el) => ref1.set(el)}>
              <Button type="primary">Upload</Button>
            </View>
            <View ref={(el) => ref2.set(el)}>
              <Button>Save</Button>
            </View>
            <View ref={(el) => ref3.set(el)}>
              <Button type="dashed">Other Actions</Button>
            </View>
          </Space>
        </Flex>
      );
    },
  },
];
