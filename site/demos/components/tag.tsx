import { signal, Text, View, type JSX } from "nsh";
import {
  CheckableTag,
  CheckableTagGroup,
  Divider,
  Flex,
  Icon,
  Input,
  message,
  Space,
  Tag,
  Tooltip,
  useToken,
  type CheckableTagGroupProps,
  type IconName,
  type TagCloseEvent,
  type TagProps,
  type TagVariant,
} from "nui";
import type { DemoItemSpec } from "../../types";

const TWITTER_SVG = `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M22 5.8c-.7.3-1.5.5-2.4.6.9-.5 1.5-1.3 1.8-2.2-.8.5-1.7.8-2.6 1A4.1 4.1 0 0 0 11.8 9 11.6 11.6 0 0 1 3.4 4.7a4.1 4.1 0 0 0 1.3 5.5c-.7 0-1.3-.2-1.9-.5v.1a4.1 4.1 0 0 0 3.3 4 4 4 0 0 1-1.9.1 4.1 4.1 0 0 0 3.8 2.8A8.3 8.3 0 0 1 2 18.4 11.6 11.6 0 0 0 8.3 20c7.5 0 11.7-6.3 11.7-11.7v-.5c.8-.6 1.5-1.3 2-2z"/></svg>`;

const YOUTUBE_SVG = `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3-5.2 3z"/></svg>`;

const FACEBOOK_SVG = `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z"/></svg>`;

const LINKEDIN_SVG = `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.6a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm11.3 9.7h-2.6v-4.2c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.2v4.3h-2.6V9.7h2.5v1.2h.1a2.7 2.7 0 0 1 2.4-1.4c2.6 0 3.1 1.7 3.1 4v4.8z"/></svg>`;

const STAR_SVG = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>`;

const HEART_SVG = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 20.7l-1.4-1.3C5.4 14.8 2 11.7 2 8a5 5 0 0 1 10-1.7A5 5 0 0 1 22 8c0 3.7-3.4 6.8-8.6 11.4L12 20.7z"/></svg>`;

export const TAG_DEMOS: DemoItemSpec[] = [
  {
    id: "tag-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "设置 `closable` 可显示默认关闭按钮，也可通过对象配置 `aria-label` 等无障碍属性，并通过 `closeIcon` 自定义关闭图标。顶层 `closeIcon` 是简便配置方式，可设置自定义关闭图标或设为 `true` 显示默认关闭按钮。可关闭标签具有 `close` 事件，可通过 `e.preventDefault()` 阻止关闭。",
      en: "Set `closable` to show the default close button, or use an object to configure accessibility attributes such as `aria-label`, with `closeIcon` customizing the close icon. The top-level `closeIcon` is a shorthand for setting a custom close icon or showing the default close button with `true`. Closable tags support the `close` event. Use `e.preventDefault()` to prevent closing.",
    },
    code: `import { signal } from "nsh";
import { Flex, Icon, Tag, type TagCloseEvent } from "nui";

const tag2 = signal(true);
const tag3 = signal(true);
const preventDefault = (e: TagCloseEvent) => {
  e.preventDefault();
  console.log("Clicked! But prevent default.");
};

<Flex gap="small" align="center" wrap>
  <Tag onClick={() => console.log("click")}>Tag 1</Tag>
  <Tag href="https://github.com/ant-design/ant-design/issues/1862" target="_blank">Link</Tag>
  <Tag closable onClose={preventDefault}>Prevent Default</Tag>
  <If when={tag2()}>
    <Tag closable closeIcon={<Icon name="close-circle" size={11} />} onClose={() => tag2.set(false)}>Tag 2</Tag>
  </If>
  <If when={tag3()}>
    <Tag
      closable={{ accessibilityLabel: "Close Button" }}
      closeIcon={<Icon name="delete" size={11} />}
      onClose={() => tag3.set(false)}
    >
      Tag 3
    </Tag>
  </If>
</Flex>`,
    render: () => {
      const preventDefault = (e: TagCloseEvent) => {
        e.preventDefault();
        console.log("Clicked! But prevent default.");
      };
      const tag2 = signal(true);
      const tag3 = signal(true);

      return (
        <Flex gap="small" align="center" wrap>
          <Tag onClick={() => console.log("click")}>Tag 1</Tag>
          <Tag href="https://github.com/ant-design/ant-design/issues/1862" target="_blank">
            Link
          </Tag>
          <Tag closable onClose={preventDefault}>
            Prevent Default
          </Tag>
          <If when={tag2()}>
            <Tag
              closable
              closeIcon={<Icon name="close-circle" size={11} />}
              onClose={() => tag2.set(false)}
            >
              Tag 2
            </Tag>
          </If>
          <If when={tag3()}>
            <Tag
              closable={{ accessibilityLabel: "Close Button" }}
              closeIcon={<Icon name="delete" size={11} />}
              onClose={() => tag3.set(false)}
            >
              Tag 3
            </Tag>
          </If>
        </Flex>
      );
    },
  },
  {
    id: "tag-demo-colorful",
    title: {
      zh: "多彩标签",
      en: "Colorful Tag",
    },
    description: {
      zh: "我们添加了多种预设色彩的标签样式，用作不同场景使用。如果预设值不能满足你的需求，可以设置为具体的色值。",
      en: "We preset a series of colorful tag styles for use in different situations. You can also set it to a hex color string for custom color.",
    },
    code: `import { View } from "nsh";
import { Divider, Flex, Tag, type TagVariant } from "nui";

const variants: TagVariant[] = ["filled", "solid", "outlined"];
const presets = ["magenta", "red", "volcano", "orange", "gold", "lime", "green", "cyan", "blue", "geekblue", "purple"];
const customs = ["#f50", "#2db7f5", "#87d068", "#108ee9"];`,
    render: () => {
      const variants: TagVariant[] = ["filled", "solid", "outlined"];
      const presets = [
        "magenta",
        "red",
        "volcano",
        "orange",
        "gold",
        "lime",
        "green",
        "cyan",
        "blue",
        "geekblue",
        "purple",
      ];
      const customs = ["#f50", "#2db7f5", "#87d068", "#108ee9"];

      return (
        <View style={{ gap: 8 }}>
          <Each of={variants} key={(v) => v}>
            {(variant) => (
              <View>
                <Divider titlePlacement="start">{`Presets ${variant()}`}</Divider>
                <Flex gap="small" align="center" wrap>
                  <Each of={presets} key={(c) => c}>
                    {(color) => (
                      <Tag variant={variant()} color={color()}>
                        {color()}
                      </Tag>
                    )}
                  </Each>
                </Flex>
              </View>
            )}
          </Each>
          <Each of={variants} key={(v) => `c-${v}`}>
            {(variant) => (
              <View>
                <Divider titlePlacement="start">{`Custom ${variant()}`}</Divider>
                <Flex gap="small" align="center" wrap>
                  <Each of={customs} key={(c) => c}>
                    {(color) => (
                      <Tag variant={variant()} color={color()}>
                        {color()}
                      </Tag>
                    )}
                  </Each>
                </Flex>
              </View>
            )}
          </Each>
        </View>
      );
    },
  },
  {
    id: "tag-demo-control",
    title: {
      zh: "动态添加和删除",
      en: "Add & Remove Dynamically",
    },
    description: {
      zh: "用数组生成一组标签，可以动态添加和删除。",
      en: "Generating a set of Tags by array, you can add and remove dynamically.",
    },
    code: `import { signal } from "nsh";
import { Flex, Icon, Input, Tag, Tooltip, useToken } from "nui";

const tags = signal(["Unremovable", "Tag 2", "Tag 3"]);
const inputVisible = signal(false);
const inputValue = signal("");
// Double-tap a removable tag to edit inline, or press "+ New Tag" to add.`,
    render: () => {
      const { token } = useToken();
      const tags = signal<string[]>(["Unremovable", "Tag 2", "Tag 3"]);
      const inputVisible = signal(false);
      const inputValue = signal("");
      const editInputIndex = signal(-1);
      const editInputValue = signal("");
      let lastTapIndex = -1;
      let lastTapTime = 0;

      const handleClose = (removedTag: string) => {
        tags.update((prev) => prev.filter((tag) => tag !== removedTag));
      };

      const handleInputConfirm = () => {
        const val = inputValue().trim();
        if (val && !tags().includes(val)) {
          tags.update((prev) => [...prev, val]);
        }
        inputVisible.set(false);
        inputValue.set("");
      };

      const handleEditInputConfirm = () => {
        const idx = editInputIndex();
        if (idx >= 0) {
          const val = editInputValue().trim();
          if (val) {
            tags.update((prev) => {
              const next = [...prev];
              next[idx] = val;
              return next;
            });
          }
        }
        editInputIndex.set(-1);
        editInputValue.set("");
      };

      const handleTagTap = (index: number, tag: string) => {
        if (index === 0) return;
        const now = Date.now();
        if (lastTapIndex === index && now - lastTapTime < 350) {
          editInputIndex.set(index);
          editInputValue.set(tag);
          lastTapIndex = -1;
        } else {
          lastTapIndex = index;
          lastTapTime = now;
        }
      };

      return (
        <Flex gap="small" align="center" wrap>
          <Each of={tags()} key={(tag, i) => `${i}-${tag}`}>
            {(tag, index) => {
              const isLongTag = () => tag().length > 20;
              const label = () => (isLongTag() ? `${tag().slice(0, 20)}...` : tag());
              const tagEl = () => (
                <Tag
                  closable={index() !== 0}
                  onClose={() => handleClose(tag())}
                  onClick={() => handleTagTap(index(), tag())}
                >
                  {label()}
                </Tag>
              );

              return (
                <If
                  when={index() !== editInputIndex()}
                  else={
                    <Input
                      autoFocus
                      size="small"
                      value={editInputValue()}
                      onChange={(e) => editInputValue.set(e.value)}
                      onBlur={handleEditInputConfirm}
                      onPressEnter={handleEditInputConfirm}
                      style={{ width: 78, height: 22 }}
                    />
                  }
                >
                  <If when={isLongTag()} else={tagEl()}>
                    <Tooltip title={tag()}>{tagEl()}</Tooltip>
                  </If>
                </If>
              );
            }}
          </Each>
          <If
            when={inputVisible()}
            else={
              <Tag
                icon={<Icon name="plus" size={11} />}
                onClick={() => inputVisible.set(true)}
                style={{
                  height: 22,
                  backgroundColor: token().colorBgContainer,
                  borderStyle: "dashed",
                  borderWidth: 1,
                  borderColor: token().colorBorder,
                }}
              >
                New Tag
              </Tag>
            }
          >
            <Input
              autoFocus
              size="small"
              value={inputValue()}
              onChange={(e) => inputValue.set(e.value)}
              onBlur={handleInputConfirm}
              onPressEnter={handleInputConfirm}
              style={{ width: 78, height: 22 }}
            />
          </If>
        </Flex>
      );
    },
  },
  {
    id: "tag-demo-checkable",
    title: {
      zh: "可选择标签",
      en: "Checkable",
    },
    description: {
      zh: "可通过 `CheckableTag` 实现类似 Checkbox 的效果，点击切换选中效果。而 `CheckableTagGroup` 则提供了类似 `CheckboxGroup` 或 `RadioGroup` 的功能。",
      en: "`CheckableTag` works like Checkbox, click it to toggle checked state. `CheckableTagGroup` provides function that is similar to `CheckboxGroup` or `RadioGroup`.",
    },
    code: `import { signal, Text, View } from "nsh";
import { CheckableTag, CheckableTagGroup } from "nui";

const tagsData = ["Movies", "Books", "Music", "Sports"];
const checked = signal(true);
const singleSelected = signal<string | null>("Books");
const multipleSelected = signal<string[]>(["Movies", "Music"]);`,
    render: () => {
      const { token } = useToken();
      const tagsData = ["Movies", "Books", "Music", "Sports"];
      const checked = signal(true);
      const singleSelected = signal<string | null>("Books");
      const multipleSelected = signal<string[]>(["Movies", "Music"]);

      const row = (label: string, control: JSX.Element) => (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
          <View style={{ width: 92, alignItems: "flex-end", flexShrink: 0 }}>
            <Text style={{ fontSize: 14, color: token().colorText }}>{label}:</Text>
          </View>
          <View style={{ flex: 1 }}>{control}</View>
        </View>
      );

      return (
        <View style={{ gap: 16 }}>
          {row(
            "Checkable",
            <CheckableTag checked={checked()} onChange={(next) => checked.set(next)}>
              Yes
            </CheckableTag>,
          )}
          {row(
            "Single",
            <CheckableTagGroup
              value={singleSelected()}
              onChange={(v) => singleSelected.set(v as string | null)}
              options={tagsData}
            />,
          )}
          {row(
            "Multiple",
            <CheckableTagGroup
              multiple
              value={multipleSelected()}
              onChange={(v) => multipleSelected.set((v as string[] | null) ?? [])}
              options={tagsData}
            />,
          )}
        </View>
      );
    },
  },
  {
    id: "tag-demo-icon",
    title: {
      zh: "图标按钮",
      en: "Icon",
    },
    description: {
      zh: "你可以通过 `icon` 插槽为标签添加自定义图标。 `icon` 插槽也支持第三方图标库的裸 `<svg>` 元素，无论其尺寸以 `em` 还是 `px` 设置，都会自动与文字居中对齐。",
      en: "You can add a custom icon to the tag via the `icon` slot. The `icon` slot also accepts a bare `<svg>` element from a third-party icon library. It stays vertically centred with the label whether it is sized in `em` or in `px`.",
    },
    code: `import { signal, View } from "nsh";
import { CheckableTag, Divider, Flex, Icon, Tag } from "nui";

// Pass custom SVG icons to Tag and CheckableTag via the icon prop.`,
    render: () => {
      const checked = signal<[boolean, boolean, boolean, boolean]>([true, false, false, false]);
      const handleChange = (index: number, value: boolean) => {
        checked.update((prev) => {
          const next = [...prev] as [boolean, boolean, boolean, boolean];
          next[index] = value;
          return next;
        });
      };

      return (
        <View style={{ gap: 8 }}>
          <Divider titlePlacement="start">Tag with icon</Divider>
          <Flex gap="small" wrap align="center">
            <Tag color="#55acee" icon={<Icon svg={TWITTER_SVG} size={12} />}>
              Twitter
            </Tag>
            <Tag color="#cd201f" icon={<Icon svg={YOUTUBE_SVG} size={12} />}>
              Youtube
            </Tag>
            <Tag color="#3b5999" icon={<Icon svg={FACEBOOK_SVG} size={12} />}>
              Facebook
            </Tag>
            <Tag color="#55acee" icon={<Icon svg={LINKEDIN_SVG} size={12} />}>
              LinkedIn
            </Tag>
          </Flex>
          <Divider titlePlacement="start">CheckableTag with icon</Divider>
          <Flex gap="small" wrap align="center">
            <CheckableTag
              checked={checked()[0]}
              icon={<Icon svg={TWITTER_SVG} size={12} />}
              onChange={(v) => handleChange(0, v)}
            >
              Twitter
            </CheckableTag>
            <CheckableTag
              checked={checked()[1]}
              icon={<Icon svg={YOUTUBE_SVG} size={12} />}
              onChange={(v) => handleChange(1, v)}
            >
              Youtube
            </CheckableTag>
            <CheckableTag
              checked={checked()[2]}
              icon={<Icon svg={FACEBOOK_SVG} size={12} />}
              onChange={(v) => handleChange(2, v)}
            >
              Facebook
            </CheckableTag>
            <CheckableTag
              checked={checked()[3]}
              icon={<Icon svg={LINKEDIN_SVG} size={12} />}
              onChange={(v) => handleChange(3, v)}
            >
              LinkedIn
            </CheckableTag>
          </Flex>
          <Divider titlePlacement="start">Tag with third-party icon</Divider>
          <Flex gap="small" wrap align="center">
            <Tag color="#f50" icon={<Icon svg={STAR_SVG} size={12} />}>
              Star (em)
            </Tag>
            <Tag color="#eb2f96" icon={<Icon svg={HEART_SVG} size={14} />}>
              Heart (px)
            </Tag>
            <Tag closable icon={<Icon svg={HEART_SVG} size={14} />}>
              Closable
            </Tag>
          </Flex>
        </View>
      );
    },
  },
  {
    id: "tag-demo-status",
    title: {
      zh: "预设状态的标签",
      en: "Status Tag",
    },
    description: {
      zh: "预设五种状态颜色，可以通过设置 `color` 为 `success`、 `processing`、`error`、`default`、`warning` 来代表不同的状态。",
      en: "We preset five different colors, you can set color property such as `success`,`processing`,`error`,`default` and `warning` to indicate specific status.",
    },
    code: `import { View } from "nsh";
import { Divider, Flex, Icon, Tag, type IconName, type TagVariant } from "nui";

const variants: TagVariant[] = ["filled", "solid", "outlined"];
const presets: Array<{ status: string; icon: IconName; spin?: boolean }> = [
  { status: "success", icon: "check-circle" },
  { status: "processing", icon: "sync", spin: true },
  { status: "warning", icon: "exclamation-circle" },
  { status: "error", icon: "close-circle" },
  { status: "default", icon: "clock-circle" },
];`,
    render: () => {
      const variants: TagVariant[] = ["filled", "solid", "outlined"];
      const presets: Array<{ status: string; icon: IconName; spin?: boolean }> = [
        { status: "success", icon: "check-circle" },
        { status: "processing", icon: "sync", spin: true },
        { status: "warning", icon: "exclamation-circle" },
        { status: "error", icon: "close-circle" },
        { status: "default", icon: "clock-circle" },
      ];

      return (
        <View style={{ gap: 8 }}>
          <Each of={variants} key={(v) => v}>
            {(variant) => (
              <View>
                <Divider titlePlacement="start">{variant()}</Divider>
                <Flex gap="small" wrap align="center">
                  <Each of={presets} key={(p) => p.status}>
                    {(preset) => (
                      <Tag
                        variant={variant()}
                        color={preset().status}
                        icon={<Icon name={preset().icon} size={12} spin={preset().spin} />}
                      >
                        {preset().status}
                      </Tag>
                    )}
                  </Each>
                </Flex>
              </View>
            )}
          </Each>
        </View>
      );
    },
  },
  {
    id: "tag-demo-customize",
    title: {
      zh: "自定义关闭按钮",
      en: "Customize close",
    },
    description: {
      zh: "可用 `closeIcon` 自定义关闭按钮。",
      en: "The close icon can be customized using `closeIcon`.",
    },
    code: `import { Flex, Icon, Tag } from "nui";

<Flex gap="small" align="center" wrap>
  <Tag closable closeIcon="关闭">Tag 1</Tag>
  <Tag closable closeIcon={<Icon name="close-circle" size={11} />}>Tag 2</Tag>
</Flex>`,
    render: () => (
      <Flex gap="small" align="center" wrap>
        <Tag closable closeIcon="关闭">
          Tag 1
        </Tag>
        <Tag closable closeIcon={<Icon name="close-circle" size={11} />}>
          Tag 2
        </Tag>
      </Flex>
    ),
  },
  {
    id: "tag-demo-disabled",
    title: {
      zh: "禁用标签",
      en: "Disabled",
    },
    description: {
      zh: "设置 `disabled` 属性后，标签将不可用。",
      en: "Set the `disabled` property to make the tag unusable.",
    },
    code: `import { CheckableTag, Flex, Icon, message, Tag } from "nui";

<Flex vertical gap="medium">
  <Flex gap="small" wrap>
    <Tag disabled>Basic Tag</Tag>
    <Tag disabled href="https://ant.design">Link Tag</Tag>
    <Tag disabled href="https://ant.design">Href Tag</Tag>
    <Tag disabled color="success" icon={<Icon name="check-circle" size={12} />}>Icon Tag</Tag>
  </Flex>
  ...
</Flex>`,
    render: () => {
      const selectedTags = signal<string[]>(["Books"]);
      const handleClose = (tagName: string) => {
        console.log(`Tag ${tagName} closed`);
        message.info(`Tag ${tagName} closed`);
      };

      return (
        <Flex vertical gap="medium">
          <Flex gap="small" wrap>
            <Tag disabled>Basic Tag</Tag>
            <Tag disabled href="https://ant.design">
              Link Tag
            </Tag>
            <Tag disabled href="https://ant.design">
              Href Tag
            </Tag>
            <Tag disabled color="success" icon={<Icon name="check-circle" size={12} />}>
              Icon Tag
            </Tag>
          </Flex>

          <Flex gap="small" wrap>
            <Tag disabled color="red">
              Preset Color Red
            </Tag>
            <Tag disabled color="#f50" variant="outlined">
              Custom Color #f50 Outlined
            </Tag>
            <Tag disabled color="#f50" variant="solid">
              Custom Color #f50 Filled
            </Tag>
            <Tag disabled color="#f50" variant="filled">
              Custom Color #f50 Borderless
            </Tag>
            <Tag disabled color="success">
              Preset Status Success
            </Tag>
          </Flex>

          <Flex gap="small" wrap>
            <Each of={["Books", "Movies", "Music"]} key={(t) => t}>
              {(tag) => (
                <CheckableTag checked={selectedTags().includes(tag())} disabled>
                  {tag()}
                </CheckableTag>
              )}
            </Each>
          </Flex>

          <Flex gap="small" wrap>
            <Tag disabled closable onClose={() => handleClose("Closable")}>
              Closable Tag
            </Tag>
            <Tag
              disabled
              closable
              color="success"
              icon={<Icon name="check-circle" size={12} />}
              onClose={() => handleClose("Closable Success")}
            >
              Closable with Icon
            </Tag>
            <Tag disabled closable closeIcon={<Icon name="close-circle" size={11} />}>
              Closable with Custom Icon
            </Tag>
          </Flex>

          <Flex gap="small" wrap>
            <Tag disabled variant="filled">
              Borderless Basic
            </Tag>
            <Tag
              disabled
              variant="filled"
              color="success"
              icon={<Icon name="check-circle" size={12} />}
            >
              Borderless with Icon
            </Tag>
            <Tag
              disabled
              variant="filled"
              closable
              onClose={() => handleClose("Borderless Closable")}
            >
              Borderless Closable
            </Tag>
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "tag-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Tag 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Tag by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { CheckableTagGroup, Flex, Icon, Space, Tag } from "nui";

<Space size="large" vertical>
  <Flex gap="medium">
    <Tag classes={{ root: "custom-tag-root" }} styles={tagStyles} icon={<Icon name="check-circle" size={12} />}>
      Object
    </Tag>
    <Tag variant="filled" classes={{ root: "custom-tag-root" }} styles={filledTagStyles} icon={<Icon name="close-circle" size={12} />}>
      Function
    </Tag>
  </Flex>
  <Flex vertical gap="medium">
    <CheckableTagGroup classes={{ root: "custom-tag-root" }} styles={groupStyles} options={["React", "Vue", "Angular"]} />
    <CheckableTagGroup classes={{ root: "custom-tag-root" }} styles={multipleGroupStyles} options={["meet-student", "thinkasany"]} multiple />
  </Flex>
</Space>`,
    render: () => {
      const tagStyles: TagProps["styles"] = {
        root: { backgroundColor: "#e6f7ff", paddingVertical: 2, paddingHorizontal: 6, borderRadius: 4 },
      };

      const filledTagStyles: TagProps["styles"] = {
        root: { backgroundColor: "#F5EFFF", paddingVertical: 2, paddingHorizontal: 6, borderRadius: 4 },
      };

      const groupStyles: CheckableTagGroupProps["styles"] = {
        root: {
          gap: 12,
          paddingVertical: 8,
          paddingHorizontal: 12,
          backgroundColor: "rgba(82, 196, 26, 0.08)",
          borderRadius: 8,
        },
        item: {
          backgroundColor: "rgba(82, 196, 26, 0.1)",
          borderColor: "rgba(82, 196, 26, 0.3)",
          borderWidth: 1,
        },
      };

      const multipleGroupStyles: CheckableTagGroupProps["styles"] = {
        root: {
          gap: 16,
          paddingVertical: 8,
          paddingHorizontal: 12,
          backgroundColor: "rgba(143, 135, 241, 0.08)",
          borderRadius: 8,
        },
        item: {
          backgroundColor: "rgba(143, 135, 241, 0.1)",
          borderColor: "rgba(143, 135, 241, 0.3)",
          borderWidth: 1,
        },
      };

      const options1 = ["React", "Vue", "Angular"];
      const options2 = ["meet-student", "thinkasany"];

      return (
        <Space size="large" vertical>
          <Flex gap="medium">
            <Tag
              classes={{ root: "custom-tag-root" }}
              styles={tagStyles}
              icon={<Icon name="check-circle" size={12} color="#52c41a" />}
            >
              <Text style={{ fontSize: 12, color: "#262626" }}>Object</Text>
            </Tag>
            <Tag
              variant="filled"
              classes={{ root: "custom-tag-root" }}
              styles={filledTagStyles}
              icon={<Icon name="close-circle" size={12} color="#8F87F1" />}
            >
              <Text style={{ fontSize: 12, color: "#8F87F1" }}>Function</Text>
            </Tag>
          </Flex>
          <Flex vertical gap="medium">
            <CheckableTagGroup
              classes={{ root: "custom-tag-root" }}
              styles={groupStyles}
              options={options1}
            />
            <CheckableTagGroup
              classes={{ root: "custom-tag-root" }}
              styles={multipleGroupStyles}
              options={options2}
              multiple
            />
          </Flex>
        </Space>
      );
    },
  },
];
