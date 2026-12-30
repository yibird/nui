import { cleanup, signal, View } from "nsh";
import {
  Button,
  Divider,
  Flex,
  Form,
  FormItem,
  Icon,
  RadioButton,
  RadioGroup,
  Skeleton,
  SkeletonAvatar,
  SkeletonButton,
  SkeletonImage,
  SkeletonInput,
  SkeletonNode,
  Space,
  Switch,
  TypographyParagraph,
  TypographyTitle,
} from "nui";
import type { DemoItemSpec } from "../../types";

type ElementSize = "large" | "medium" | "small";
type ButtonShapeType = "circle" | "square" | "round" | "default";
type AvatarShapeType = "circle" | "square";

export const SKELETON_DEMOS: DemoItemSpec[] = [
  {
    id: "skeleton-demo-basic",
    title: { zh: "基本", en: "Basic" },
    description: { zh: "最简单的占位效果。", en: "Simplest Skeleton usage." },
    code: `import { Skeleton } from "nui";

<Skeleton />`,
    render: () => <Skeleton />,
  },
  {
    id: "skeleton-demo-complex",
    title: { zh: "复杂的组合", en: "Complex combination" },
    description: {
      zh: "更复杂的组合。",
      en: "Complex combination with avatar and multiple paragraphs.",
    },
    code: `import { Skeleton } from "nui";

<Skeleton avatar paragraph={{ rows: 4 }} />`,
    render: () => <Skeleton avatar paragraph={{ rows: 4 }} />,
  },
  {
    id: "skeleton-demo-active",
    title: { zh: "动画效果", en: "Active Animation" },
    description: { zh: "显示动画效果。", en: "Display active animation." },
    code: `import { Skeleton } from "nui";

<Skeleton active />`,
    render: () => <Skeleton active />,
  },
  {
    id: "skeleton-demo-element",
    title: {
      zh: "按钮/头像/输入框/图像/自定义节点",
      en: "Button/Avatar/Input/Image/Node",
    },
    description: {
      zh: "骨架按钮、头像、输入框、图像和自定义节点。",
      en: "Skeleton Button, Avatar, Input, Image and Node.",
    },
    code: `import { signal } from "nsh";
import {
  Divider, Flex, Form, FormItem, Icon, RadioButton, RadioGroup,
  SkeletonAvatar, SkeletonButton, SkeletonImage, SkeletonInput, SkeletonNode,
  Space, Switch,
} from "nui";

const active = signal(false);
const block = signal(false);
const size = signal<"large" | "medium" | "small">("medium");
const buttonShape = signal<"circle" | "square" | "round" | "default">("default");
const avatarShape = signal<"circle" | "square">("circle");

<Flex gap="medium" vertical>
  <Space wrap>
    <SkeletonButton active={active()} size={size()} shape={buttonShape()} block={block()} />
    <SkeletonAvatar active={active()} size={size()} shape={avatarShape()} />
    <SkeletonInput active={active()} size={size()} />
  </Space>
  <SkeletonButton active={active()} size={size()} shape={buttonShape()} block={block()} />
  <SkeletonInput active={active()} size={size()} block={block()} />
  <Space wrap>
    <SkeletonImage active={active()} />
    <SkeletonNode active={active()} styles={{ content: { width: 160 } }} />
    <SkeletonNode active={active()}>
      <Icon name="bar-chart" size={40} color="#bfbfbf" />
    </SkeletonNode>
  </Space>
  <Divider />
  <Form layout="inline" style={{ marginVertical: 16 }}>
    <Space size={16} wrap>
      <FormItem label="Active">
        <Switch checked={active()} onChange={(v) => active.set(Boolean(v))} />
      </FormItem>
      <FormItem label="Button and Input Block">
        <Switch checked={block()} onChange={(v) => block.set(Boolean(v))} />
      </FormItem>
      <FormItem label="Size">
        <RadioGroup value={size()} optionType="button" onChange={(v) => size.set(v as any)}>
          <RadioButton value="large">Large</RadioButton>
          <RadioButton value="medium">Medium</RadioButton>
          <RadioButton value="small">Small</RadioButton>
        </RadioGroup>
      </FormItem>
      <FormItem label="Button Shape">
        <RadioGroup value={buttonShape()} optionType="button" onChange={(v) => buttonShape.set(v as any)}>
          <RadioButton value="default">Default</RadioButton>
          <RadioButton value="square">Square</RadioButton>
          <RadioButton value="round">Round</RadioButton>
          <RadioButton value="circle">Circle</RadioButton>
        </RadioGroup>
      </FormItem>
      <FormItem label="Avatar Shape">
        <RadioGroup value={avatarShape()} optionType="button" onChange={(v) => avatarShape.set(v as any)}>
          <RadioButton value="square">Square</RadioButton>
          <RadioButton value="circle">Circle</RadioButton>
        </RadioGroup>
      </FormItem>
    </Space>
  </Form>
</Flex>`,
    render: () => {
      const active = signal(false);
      const block = signal(false);
      const size = signal<ElementSize>("medium");
      const buttonShape = signal<ButtonShapeType>("default");
      const avatarShape = signal<AvatarShapeType>("circle");

      return (
        <Flex gap="medium" vertical>
          <Space wrap>
            <SkeletonButton
              active={active()}
              size={size()}
              shape={buttonShape()}
              block={block()}
            />
            <SkeletonAvatar active={active()} size={size()} shape={avatarShape()} />
            <SkeletonInput active={active()} size={size()} />
          </Space>
          <SkeletonButton
            active={active()}
            size={size()}
            shape={buttonShape()}
            block={block()}
          />
          <SkeletonInput active={active()} size={size()} block={block()} />
          <Space wrap>
            <SkeletonImage active={active()} />
            <SkeletonNode active={active()} styles={{ content: { width: 160 } }} />
            <SkeletonNode active={active()}>
              <Icon name="bar-chart" size={40} color="#bfbfbf" />
            </SkeletonNode>
          </Space>
          <Divider />
          <Form layout="inline" style={{ marginVertical: 16 }}>
            <Space size={16} wrap>
              <FormItem label="Active">
                <Switch checked={active()} onChange={(v) => active.set(Boolean(v))} />
              </FormItem>
              <FormItem label="Button and Input Block">
                <Switch checked={block()} onChange={(v) => block.set(Boolean(v))} />
              </FormItem>
              <FormItem label="Size">
                <RadioGroup
                  value={size()}
                  optionType="button"
                  onChange={(v) => size.set(v as ElementSize)}
                >
                  <RadioButton value="large">Large</RadioButton>
                  <RadioButton value="medium">Medium</RadioButton>
                  <RadioButton value="small">Small</RadioButton>
                </RadioGroup>
              </FormItem>
              <FormItem label="Button Shape">
                <RadioGroup
                  value={buttonShape()}
                  optionType="button"
                  onChange={(v) => buttonShape.set(v as ButtonShapeType)}
                >
                  <RadioButton value="default">Default</RadioButton>
                  <RadioButton value="square">Square</RadioButton>
                  <RadioButton value="round">Round</RadioButton>
                  <RadioButton value="circle">Circle</RadioButton>
                </RadioGroup>
              </FormItem>
              <FormItem label="Avatar Shape">
                <RadioGroup
                  value={avatarShape()}
                  optionType="button"
                  onChange={(v) => avatarShape.set(v as AvatarShapeType)}
                >
                  <RadioButton value="square">Square</RadioButton>
                  <RadioButton value="circle">Circle</RadioButton>
                </RadioGroup>
              </FormItem>
            </Space>
          </Form>
        </Flex>
      );
    },
  },
  {
    id: "skeleton-demo-children",
    title: { zh: "包含子组件", en: "Contains sub component" },
    description: { zh: "加载占位图包含子组件", en: "Skeleton contains sub component." },
    code: `import { cleanup, signal } from "nsh";
import { Button, Skeleton, Space, TypographyParagraph, TypographyTitle } from "nui";

const loading = signal(false);
let timer: ReturnType<typeof setTimeout> | undefined;

const showSkeleton = () => {
  loading.set(true);
  if (timer !== undefined) clearTimeout(timer);
  timer = setTimeout(() => {
    loading.set(false);
    timer = undefined;
  }, 3000);
};

cleanup(() => {
  if (timer !== undefined) clearTimeout(timer);
});

<Space vertical style={{ width: "100%" }} size={16}>
  <Skeleton loading={loading()} active>
    <View>
      <TypographyTitle level={4} style={{ marginBottom: 16 }}>
        Antdv Next, a design language
      </TypographyTitle>
      <TypographyParagraph>
        We supply a series of design principles, practical patterns and high quality design
        resources (Sketch and Axure), to help people create their product prototypes beautifully
        and efficiently.
      </TypographyParagraph>
    </View>
  </Skeleton>
  <Button disabled={loading()} onPress={showSkeleton}>
    Show Skeleton
  </Button>
</Space>`,
    render: () => {
      const loading = signal(false);
      let timer: ReturnType<typeof setTimeout> | undefined;

      const showSkeleton = () => {
        loading.set(true);
        if (timer !== undefined) clearTimeout(timer);
        timer = setTimeout(() => {
          loading.set(false);
          timer = undefined;
        }, 3000);
      };

      cleanup(() => {
        if (timer !== undefined) clearTimeout(timer);
      });

      return (
        <Space vertical style={{ width: "100%" }} size={16}>
          <Skeleton loading={loading()} active>
            <View>
              <TypographyTitle level={4} style={{ marginBottom: 16 }}>
                Antdv Next, a design language
              </TypographyTitle>
              <TypographyParagraph>
                We supply a series of design principles, practical patterns and high quality design
                resources (Sketch and Axure), to help people create their product prototypes
                beautifully and efficiently.
              </TypographyParagraph>
            </View>
          </Skeleton>
          <Button disabled={loading()} onPress={showSkeleton}>
            Show Skeleton
          </Button>
        </Space>
      );
    },
  },
  {
    id: "skeleton-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象或者函数可以自定义 Skeleton 组件的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Skeleton by passing objects or functions through `classes` and `styles`.",
    },
    code: `import { Flex, Skeleton } from "nui";
import type { SkeletonProps } from "nui";

const classes: SkeletonProps["classes"] = {
  root: "skeleton-root",
  header: "skeleton-header",
};

const styles: SkeletonProps["styles"] = {
  root: {
    borderRadius: 10,
    padding: 12,
  },
  header: {
    marginBottom: 12,
  },
  avatar: {
    borderWidth: 1,
    borderColor: "#aaa",
  },
  title: {
    borderWidth: 1,
    borderColor: "#aaa",
  },
};

const stylesFn: SkeletonProps["styles"] = (info) => {
  if (info.props?.active) {
    return {
      root: {
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: "rgba(229, 243, 254, 0.3)",
      },
      title: {
        backgroundColor: "rgba(229, 243, 254, 0.5)",
        height: 20,
        borderRadius: 20,
      },
    };
  }
  return {};
};

<Flex gap="medium" wrap>
  <Skeleton
    classes={classes}
    styles={styles}
    avatar
    paragraph={false}
    style={{ flex: 1, minWidth: 200 }}
  />
  <Skeleton
    classes={{ ...classes, paragraph: "skeleton-paragraph" }}
    styles={stylesFn}
    active
    style={{ flex: 1, minWidth: 200 }}
  />
</Flex>`,
    render: () => {
      const classes = {
        root: "skeleton-root",
        header: "skeleton-header",
      };

      const styles = {
        root: {
          borderRadius: 10,
          padding: 12,
        },
        header: {
          marginBottom: 12,
        },
        avatar: {
          borderWidth: 1,
          borderColor: "#aaa",
        },
        title: {
          borderWidth: 1,
          borderColor: "#aaa",
        },
      };

      const stylesFn = (info: { props: { active?: boolean } }) => {
        if (info.props?.active) {
          return {
            root: {
              borderRadius: 10,
              padding: 12,
              borderWidth: 1,
              borderColor: "rgba(22, 119, 255, 0.25)",
            },
            title: {
              backgroundColor: "rgba(22, 119, 255, 0.18)",
              height: 20,
              borderRadius: 20,
            },
            paragraph: {
              opacity: 0.75,
            },
          };
        }
        return {};
      };

      return (
        <Flex gap="medium" wrap>
          <Skeleton
            classes={classes}
            styles={styles}
            avatar
            paragraph={false}
            style={{ flex: 1, minWidth: 200 }}
          />
          <Skeleton
            classes={{ ...classes, paragraph: "skeleton-paragraph" }}
            styles={stylesFn}
            active
            style={{ flex: 1, minWidth: 200 }}
          />
        </Flex>
      );
    },
  },
];
