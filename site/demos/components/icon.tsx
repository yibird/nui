import { createFromIconfontCN, Icon, Space } from "nui";
import type { DemoItemSpec } from "../../types";

const SMILE_TWO_TONE_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em"><circle cx="12" cy="12" r="9" fill="#e6f4ff" stroke="#1677ff" stroke-width="1.8"/><path d="M8.5 14.5a4 4 0 0 0 7 0" fill="none" stroke="#1677ff" stroke-width="1.8" stroke-linecap="round"/><circle cx="9" cy="10" r="1" fill="#1677ff"/><circle cx="15" cy="10" r="1" fill="#1677ff"/></svg>`;

const HEART_TWO_TONE_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M12 20s-7.5-4.7-7.5-10a4.3 4.3 0 0 1 7.5-2.8A4.3 4.3 0 0 1 19.5 10c0 5.3-7.5 10-7.5 10z" fill="#fff0f6" stroke="#eb2f96" stroke-width="1.8" stroke-linejoin="round"/></svg>`;

const CHECK_CIRCLE_TWO_TONE_SVG = `<svg viewBox="0 0 24 24" width="1em" height="1em"><circle cx="12" cy="12" r="9" fill="#f6ffed" stroke="#52c41a" stroke-width="1.8"/><path d="M8 12.5l2.7 2.7L16.5 9.5" fill="none" stroke="#52c41a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const HEART_CUSTOM_SVG = `<svg width="1em" height="1em" fill="currentColor" viewBox="0 0 1024 1024"><path d="M923 283.6c-13.4-31.1-32.6-58.9-56.9-82.8-24.3-23.8-52.5-42.4-84-55.5-32.5-13.5-66.9-20.3-102.4-20.3-49.3 0-97.4 13.5-139.2 39-10 6.1-19.5 12.8-28.5 20.1-9-7.3-18.5-14-28.5-20.1-41.8-25.5-89.9-39-139.2-39-35.5 0-69.9 6.8-102.4 20.3-31.4 13-59.7 31.7-84 55.5-24.4 23.9-43.5 51.7-56.9 82.8-13.9 32.3-21 66.6-21 101.9 0 33.3 6.8 68 20.3 103.3 11.3 29.5 27.5 60.1 48.2 91 32.8 48.9 77.9 99.9 133.9 151.6 92.8 85.7 184.7 144.9 188.6 147.3l23.7 15.2c10.5 6.7 24 6.7 34.5 0l23.7-15.2c3.9-2.5 95.7-61.6 188.6-147.3 56-51.7 101.1-102.7 133.9-151.6 20.7-30.9 37-61.5 48.2-91 13.5-35.3 20.3-70 20.3-103.3 0.1-35.3-7-69.6-20.9-101.9z"/></svg>`;

const PANDA_CUSTOM_SVG = `<svg viewBox="0 0 1024 1024" width="1em" height="1em"><path d="M99.096 315.634s-82.58-64.032-82.58-132.13c0-66.064 33.032-165.162 148.646-148.646 83.37 11.91 99.096 165.162 99.096 165.162l-165.162 115.614zM924.906 315.634s82.58-64.032 82.58-132.13c0-66.064-33.032-165.162-148.646-148.646-83.37 11.91-99.096 165.162-99.096 165.162l165.162 115.614z" fill="#6B676E"/><path d="M1024 561.548c0 264.526-229.23 429.42-512.002 429.42S0 826.076 0 561.548 283.96 66.064 512.002 66.064 1024 297.022 1024 561.548z" fill="#FFEBD2"/><path d="M330.324 842.126c0 82.096 81.34 148.646 181.678 148.646s181.678-66.55 181.678-148.646H330.324z" fill="#E9D7C3"/><path d="M644.13 611.098C594.582 528.516 561.55 512 512.002 512c-49.548 0-82.58 16.516-132.13 99.096-42.488 70.814-78.73 211.264-49.548 247.742 66.064 82.58 165.162 33.032 181.678 33.032 16.516 0 115.614 49.548 181.678-33.032 29.18-36.476-7.064-176.93-49.55-247.74z" fill="#FFFFFF"/><path d="M611.098 495.484c0-45.608 36.974-82.58 82.58-82.58 49.548 0 198.194 99.098 198.194 165.162s-79.934 144.904-148.646 99.096c-49.548-33.032-132.128-148.646-132.128-181.678zM412.904 495.484c0-45.608-36.974-82.58-82.58-82.58-49.548 0-198.194 99.098-198.194 165.162s79.934 144.904 148.646 99.096c49.548-33.032 132.128-148.646 132.128-181.678z" fill="#6B676E"/><path d="M512.002 726.622c-30.06 0-115.614 5.668-115.614 33.032 0 49.638 105.484 85.24 115.614 82.58 10.128 2.66 115.614-32.944 115.614-82.58-0.002-27.366-85.556-33.032-115.614-33.032z" fill="#464655"/><path d="M330.324 495.484m-33.032 0a33.032 33.032 0 1 0 66.064 0 33.032 33.032 0 1 0-66.064 0Z" fill="#464655"/><path d="M693.678 495.484m-33.032 0a33.032 33.032 0 1 0 66.064 0 33.032 33.032 0 1 0-66.064 0Z" fill="#464655"/></svg>`;

const IconFontSingle = createFromIconfontCN({
  scriptUrl: "//at.alicdn.com/t/font_8d5l8fzk5b87iudi.js",
  symbols: {
    "icon-tuichu": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H5v16h4M15 8l4 4-4 4M19 12H9"/></svg>`,
    "icon-facebook": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>`,
    "icon-twitter": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.162 5.656a8.384 8.384 0 0 1-2.402.658A4.196 4.196 0 0 0 21.6 4c-.82.488-1.719.83-2.656 1.015a4.182 4.182 0 0 0-7.126 3.814 11.874 11.874 0 0 1-8.62-4.37 4.168 4.168 0 0 0-.566 2.103c0 1.45.738 2.731 1.86 3.481a4.168 4.168 0 0 1-1.894-.523v.052a4.185 4.185 0 0 0 3.355 4.101 4.21 4.21 0 0 1-1.89.072A4.185 4.185 0 0 0 7.97 16.65a8.394 8.394 0 0 1-6.191 1.732 11.83 11.83 0 0 0 6.41 1.88c7.693 0 11.9-6.373 11.9-11.9 0-.18-.005-.362-.013-.54a8.496 8.496 0 0 0 2.087-2.165z"/></svg>`,
  },
});

const RESOURCE_A_SYMBOLS: Record<string, string> = {
  "icon-javascript": `<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="3" fill="#f7df1e"/><path d="M12.5 16.5c0 1.1-.6 1.8-1.8 1.8-.9 0-1.5-.4-1.8-1.1l1.1-.7c.2.4.4.7.8.7.4 0 .6-.2.6-.7V11h1.1v5.5zm4.8-.2c0 1.2-.9 2-2.3 2-1.2 0-2-.5-2.4-1.4l1.1-.6c.3.5.7.8 1.3.8.6 0 1-.2 1-.6 0-.5-.4-.6-1.1-.9l-.4-.2c-1-.4-1.7-1-1.7-2.1 0-1.1.8-1.9 2.1-1.9.9 0 1.6.3 2 1.1l-1 .7c-.2-.4-.5-.6-1-.6s-.8.2-.8.6c0 .4.3.6 1 .9l.4.2c1.2.5 1.8 1 1.8 2z" fill="#1f1f1f"/></svg>`,
  "icon-java": `<svg viewBox="0 0 24 24" fill="none" stroke="#5382a1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12h10v4a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4v-4z"/><path d="M16 13h2a2 2 0 0 1 0 4h-2"/><path d="M9 8c0-1.5 1.5-1.5 1.5-3M13 8c0-1.5 1.5-1.5 1.5-3"/></svg>`,
  "icon-shoppingcart": `<svg viewBox="0 0 24 24" fill="none" stroke="#8c8c8c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 5h2.5l2.2 9.5h10l2-7H7"/><circle cx="9.5" cy="18.5" r="1.3"/><circle cx="17" cy="18.5" r="1.3"/></svg>`,
};

const RESOURCE_B_SYMBOLS: Record<string, string> = {
  "icon-shoppingcart": `<svg viewBox="0 0 24 24" fill="none" stroke="#1677ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h2.5l2.2 9.5h10.2l2.1-7H7"/><circle cx="9.5" cy="18.5" r="1.5" fill="#1677ff"/><circle cx="17.5" cy="18.5" r="1.5" fill="#1677ff"/></svg>`,
  "icon-python": `<svg viewBox="0 0 24 24"><path d="M11.9 3c-2.8 0-2.6 1.2-2.6 1.2v1.6h2.7v.6H7.2S5 6.1 5 9.1c0 3 1.9 2.9 1.9 2.9h1.2v-1.6s-.1-1.9 1.9-1.9h2.9s1.8 0 1.8-1.8V4.8S15 3 11.9 3zm-1.6 1.1a.6.6 0 1 1 0 1.2.6.6 0 0 1 0-1.2z" fill="#3776ab"/><path d="M12.1 21c2.8 0 2.6-1.2 2.6-1.2v-1.6H12v-.6h4.8s2.2.3 2.2-2.7c0-3-1.9-2.9-1.9-2.9h-1.2v1.6s.1 1.9-1.9 1.9h-2.9s-1.8 0-1.8 1.8v1.9S9 21 12.1 21zm1.6-1.1a.6.6 0 1 1 0-1.2.6.6 0 0 1 0 1.2z" fill="#ffd43b"/></svg>`,
};

const IconFontMulti = createFromIconfontCN({
  scriptUrl: [
    "//at.alicdn.com/t/font_1788044_0dwu4guekcwr.js",
    "//at.alicdn.com/t/font_1788592_a5xf2bdic3u.js",
  ],
  symbols: Object.assign({}, RESOURCE_A_SYMBOLS, RESOURCE_B_SYMBOLS),
});

export const ICON_DEMOS: DemoItemSpec[] = [
  {
    id: "icon-demo-basic",
    title: {
      zh: "基本用法",
      en: "Basic",
    },
    description: {
      zh: "通过 `@antdv-next/icons` 引用 Icon 组件，不同主题的 Icon 组件名为图标名加主题做为后缀，也可以通过设置 `spin` 属性来实现动画旋转效果。",
      en: "Import icons from `@antdv-next/icons`, component name of icons with different theme is the icon name suffixed by the theme name. Specify the `spin` property to show the spinning animation.",
    },
    code: `import { Icon, Space } from "nui";

<Space>
  <Icon name="home" size={20} />
  <Icon name="setting" size={20} />
  <Icon name="smile" size={20} />
  <Icon name="sync" spin size={20} />
  <Icon name="smile" rotate={180} size={20} />
  <Icon name="loading" spin size={20} />
</Space>`,
    render: () => (
      <Space size="middle" align="center">
        <Icon name="home" size={20} />
        <Icon name="setting" size={20} />
        <Icon name="smile" size={20} />
        <Icon name="sync" spin size={20} />
        <Icon name="smile" rotate={180} size={20} />
        <Icon name="loading" spin size={20} />
      </Space>
    ),
  },
  {
    id: "icon-demo-two-tone",
    title: {
      zh: "多色图标",
      en: "Two-tone icon and colorful icon",
    },
    description: {
      zh: "双色图标可以通过 `twoToneColor` 属性设置主题色。",
      en: "You can set the `twoToneColor` prop to a specific primary color for two-tone icons.",
    },
    code: `import { Icon, Space } from "nui";

<Space size="middle" align="center">
  <Icon svg={SMILE_TWO_TONE_SVG} size={22} />
  <Icon svg={HEART_TWO_TONE_SVG} size={22} />
  <Icon svg={CHECK_CIRCLE_TWO_TONE_SVG} size={22} />
</Space>`,
    render: () => (
      <Space size="middle" align="center">
        <Icon svg={SMILE_TWO_TONE_SVG} size={22} />
        <Icon svg={HEART_TWO_TONE_SVG} size={22} />
        <Icon svg={CHECK_CIRCLE_TWO_TONE_SVG} size={22} />
      </Space>
    ),
  },
  {
    id: "icon-demo-custom",
    title: {
      zh: "自定义图标",
      en: "Custom Icon",
    },
    description: {
      zh: "利用 `Icon` 组件封装一个可复用的自定义图标。可以通过 `component` 属性或插槽传入一个 `svg` 组件来渲染最终的图标，以满足特定的需求。",
      en: "Create a reusable Vue component by using `Icon`. The property / slot `component` takes a Vue component that renders to `svg` element.",
    },
    code: `import { Icon, Space } from "nui";

<Space size="middle" align="center">
  <Icon svg={HEART_CUSTOM_SVG} size={22} />
  <Icon svg={PANDA_CUSTOM_SVG} size={24} />
  <Icon name="home" size={22} />
</Space>`,
    render: () => (
      <Space size="middle" align="center">
        <Icon svg={HEART_CUSTOM_SVG} size={22} />
        <Icon svg={PANDA_CUSTOM_SVG} size={24} />
        <Icon name="home" size={22} />
      </Space>
    ),
  },
  {
    id: "icon-demo-iconfont",
    title: {
      zh: "使用 iconfont.cn",
      en: "Use iconfont.cn",
    },
    description: {
      zh: "对于使用 [iconfont.cn](http://iconfont.cn/) 的用户，通过设置 `createFromIconfontCN` 方法参数对象中的 `scriptUrl` 字段， 即可轻松地使用已有项目中的图标。",
      en: "If you are using [iconfont.cn](http://iconfont.cn/), you can use the icons in your project gracefully.",
    },
    code: `import { createFromIconfontCN, Space } from "nui";

const IconFont = createFromIconfontCN({
  scriptUrl: "//at.alicdn.com/t/font_8d5l8fzk5b87iudi.js",
  symbols: {
    "icon-tuichu": "<svg>...</svg>",
    "icon-facebook": "<svg>...</svg>",
    "icon-twitter": "<svg>...</svg>",
  },
});

<Space size="middle" align="center">
  <IconFont type="icon-tuichu" size={20} />
  <IconFont type="icon-facebook" color="#1877F2" size={20} />
  <IconFont type="icon-twitter" size={20} />
</Space>`,
    render: () => (
      <Space size="middle" align="center">
        <IconFontSingle type="icon-tuichu" size={20} />
        <IconFontSingle type="icon-facebook" color="#1877F2" size={20} />
        <IconFontSingle type="icon-twitter" size={20} />
      </Space>
    ),
  },
  {
    id: "icon-demo-scriptUrl",
    title: {
      zh: "使用 iconfont.cn 的多个资源",
      en: "Multiple resources from iconfont.cn",
    },
    description: {
      zh: "`scriptUrl` 可引用多个资源，用户可灵活的管理 [iconfont.cn](http://iconfont.cn/) 图标。如果资源的图标出现重名，会按照数组顺序进行覆盖。",
      en: "You can use `scriptUrl` to manage icons in one icon from multiple [iconfont.cn](http://iconfont.cn/) resources. If an icon with a duplicate name is in resources, it will be overridden in array order.",
    },
    code: `import { createFromIconfontCN, Space } from "nui";

const IconFont = createFromIconfontCN({
  scriptUrl: [
    "//at.alicdn.com/t/font_1788044_0dwu4guekcwr.js",
    "//at.alicdn.com/t/font_1788592_a5xf2bdic3u.js",
  ],
  // Merged in order: later resource overrides duplicate icon-shoppingcart
  symbols: Object.assign({}, resourceASymbols, resourceBSymbols),
});

<Space size="middle" align="center">
  <IconFont type="icon-javascript" size={22} />
  <IconFont type="icon-java" size={22} />
  <IconFont type="icon-shoppingcart" size={22} />
  <IconFont type="icon-python" size={22} />
</Space>`,
    render: () => (
      <Space size="middle" align="center">
        <IconFontMulti type="icon-javascript" size={22} />
        <IconFontMulti type="icon-java" size={22} />
        <IconFontMulti type="icon-shoppingcart" size={22} />
        <IconFontMulti type="icon-python" size={22} />
      </Space>
    ),
  },
];
