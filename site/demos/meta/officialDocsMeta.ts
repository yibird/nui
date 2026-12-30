// Auto-generated verbatim metadata from antdv-next official docs (index.zh-CN.md / index.en-US.md).
import type { ApiRowSpec, ExtraApiSectionSpec } from "../../types";

export interface OfficialDocMeta {
  subtitle?: string;
  description: { zh: string; en: string };
  whenToUse: { zh: string[]; en: string[] };
  api: ApiRowSpec[];
  events?: ApiRowSpec[];
  methods?: ApiRowSpec[];
  extraApiSections?: ExtraApiSectionSpec[];
  semanticNames: string[];
}

export const OFFICIAL_DOCS_META: Record<string, OfficialDocMeta> = {
  "affix": {
    "subtitle": "固钉",
    "description": {
      "zh": "将页面元素钉在可视范围。",
      "en": "Stick an element to the viewport."
    },
    "whenToUse": {
      "zh": [
        "当内容区域比较长，需要滚动页面时，这部分内容对应的操作或者导航需要在滚动范围内始终展现。常用于侧边菜单和按钮组合。",
        "页面可视范围过小时，慎用此功能以免出现遮挡页面内容的情况。当页面内容较长，希望某个元素始终在可视区域内时，可以使用 Affix 固钉组件。"
      ],
      "en": [
        "On longer web pages, it's helpful to stick component into the viewport. This is common for menus and actions.",
        "Please note that Affix should not cover other content on the page, especially when the size of the viewport is small."
      ]
    },
    "api": [
      {
        "name": "offsetTop",
        "description": {
          "zh": "距离窗口顶部达到指定偏移量后触发",
          "en": "Offset from the top of the viewport (in pixels)"
        },
        "type": "number",
        "defaultValue": "0"
      },
      {
        "name": "offsetBottom",
        "description": {
          "zh": "距离窗口底部达到指定偏移量后触发",
          "en": "Offset from the bottom of the viewport (in pixels)"
        },
        "type": "number"
      },
      {
        "name": "target",
        "description": {
          "zh": "设置 Affix 需要监听其滚动事件的元素，值为一个返回对应 DOM 元素的函数",
          "en": "Specifies the scrollable area DOM node"
        },
        "type": "() => Window | HTMLElement | null",
        "defaultValue": "() => window"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "固定状态改变时触发的回调函数",
          "en": "Callback for when Affix state is changed"
        },
        "type": "(affixed?: boolean) => void"
      }
    ],
    "methods": [
      {
        "name": "updatePosition",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "ReturnType<typeof throttleByAnimationFrame>"
      }
    ],
    "semanticNames": []
  },
  "alert": {
    "subtitle": "警告提示",
    "description": {
      "zh": "警告提示，展现需要关注的信息。",
      "en": "Display warning messages that require attention."
    },
    "whenToUse": {
      "zh": [
        "当需要向用户显示警告信息时。",
        "当需要一个可由用户关闭的持久静态容器时。"
      ],
      "en": [
        "When you need to show alert messages to users.",
        "When you need a persistent static container which is closable by user actions."
      ]
    },
    "api": [
      {
        "name": "type",
        "description": {
          "zh": "指定警告提示的样式，有四种选择 success、info、warning、error",
          "en": "Type of Alert styles, options: success, info, warning, error"
        },
        "type": "'success' | 'info' | 'warning' | 'error'",
        "defaultValue": "info，banner 模式下默认值为 warning"
      },
      {
        "name": "variant",
        "description": {
          "zh": "警告提示样式变体",
          "en": "Variant of Alert style"
        },
        "type": "outlined | filled",
        "defaultValue": "outlined"
      },
      {
        "name": "closable",
        "description": {
          "zh": "可关闭配置",
          "en": "The config of closable"
        },
        "type": "ClosableType",
        "defaultValue": "false"
      },
      {
        "name": "title",
        "description": {
          "zh": "警告提示内容",
          "en": "Content of Alert"
        },
        "type": "VueNode"
      },
      {
        "name": "message",
        "description": {
          "zh": "警告提示内容，请使用 title 替换",
          "en": "Content of Alert, please use title instead"
        },
        "type": "VueNode"
      },
      {
        "name": "description",
        "description": {
          "zh": "警告提示的辅助性文字介绍",
          "en": "Additional content of Alert"
        },
        "type": "VueNode"
      },
      {
        "name": "afterClose",
        "description": {
          "zh": "关闭动画结束后触发的回调函数，请使用 closable.afterClose 替换",
          "en": "Called when close animation is finished, please use closable.afterClose instead"
        },
        "type": "() => void"
      },
      {
        "name": "showIcon",
        "description": {
          "zh": "是否显示辅助图标",
          "en": "Whether to show icon"
        },
        "type": "boolean",
        "defaultValue": "false，banner 模式下默认值为 true"
      },
      {
        "name": "role",
        "description": {
          "zh": "https://www.w3.org/TR/2014/REC-html5-20141028/dom.html#aria-role-attribute",
          "en": "https://www.w3.org/TR/2014/REC-html5-20141028/dom.html#aria-role-attribute"
        },
        "type": "string"
      },
      {
        "name": "classes",
        "description": {
          "zh": "自定义组件内部各语义化结构的类名。支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "AlertClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "自定义组件内部各语义化结构的内联样式。支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "AlertStylesType"
      },
      {
        "name": "banner",
        "description": {
          "zh": "是否用作顶部公告",
          "en": "Whether to show as banner"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "icon",
        "description": {
          "zh": "自定义图标，showIcon 为 true 时有效",
          "en": "Custom icon, effective when showIcon is true"
        },
        "type": "VueNode"
      },
      {
        "name": "successIcon",
        "description": {
          "zh": "（仅支持全局配置）自定义成功图标",
          "en": "(Only supports global configuration) Custom success icon in Alert icon"
        },
        "type": "VueNode"
      },
      {
        "name": "infoIcon",
        "description": {
          "zh": "（仅支持全局配置）自定义信息图标",
          "en": "(Only supports global configuration) Custom info icon in Alert icon"
        },
        "type": "VueNode"
      },
      {
        "name": "warningIcon",
        "description": {
          "zh": "（仅支持全局配置）自定义警告图标",
          "en": "(Only supports global configuration) Custom warning icon in Alert icon"
        },
        "type": "VueNode"
      },
      {
        "name": "errorIcon",
        "description": {
          "zh": "（仅支持全局配置）自定义错误图标",
          "en": "(Only supports global configuration) Custom error icon in Alert icon"
        },
        "type": "VueNode"
      },
      {
        "name": "closeIcon",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "VueNode"
      },
      {
        "name": "action",
        "description": {
          "zh": "自定义操作项",
          "en": "The action of Alert"
        },
        "type": "VueNode"
      },
      {
        "name": "id",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "string"
      }
    ],
    "events": [
      {
        "name": "close",
        "description": {
          "zh": "关闭时触发的回调函数",
          "en": "Callback when close Alert"
        },
        "type": "(e: any) => any"
      },
      {
        "name": "mouseenter",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: any) => any"
      },
      {
        "name": "mouseleave",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: any) => any"
      },
      {
        "name": "click",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: any) => any"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "message",
            "description": {
              "zh": "警告提示内容，请使用 title 替换",
              "en": "Content of Alert, please use title instead"
            },
            "type": "() => any"
          },
          {
            "name": "title",
            "description": {
              "zh": "警告提示内容",
              "en": "Content of Alert"
            },
            "type": "() => any"
          },
          {
            "name": "description",
            "description": {
              "zh": "警告提示的辅助性文字介绍",
              "en": "Additional content of Alert"
            },
            "type": "() => any"
          },
          {
            "name": "icon",
            "description": {
              "zh": "自定义图标，showIcon 为 true 时有效",
              "en": "Custom icon, effective when showIcon is true"
            },
            "type": "() => any"
          },
          {
            "name": "closeIcon",
            "description": {
              "zh": "自定义关闭图标",
              "en": "Custom close icon"
            },
            "type": "() => any"
          },
          {
            "name": "action",
            "description": {
              "zh": "自定义操作项",
              "en": "The action of Alert"
            },
            "type": "() => any"
          }
        ]
      },
      {
        "title": {
          "zh": "ClosableType",
          "en": "ClosableType"
        },
        "rows": [
          {
            "name": "afterClose",
            "description": {
              "zh": "关闭动画结束后触发的回调函数",
              "en": "Called when close animation is finished"
            },
            "type": "() => void"
          },
          {
            "name": "closeIcon",
            "description": {
              "zh": "自定义关闭图标",
              "en": "Custom close icon"
            },
            "type": "VueNode"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "是否禁用关闭按钮",
              "en": "Whether the close button is disabled"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "onClose",
            "description": {
              "zh": "关闭时触发的回调函数",
              "en": "Callback when Alert is closed"
            },
            "type": "(e: MouseEvent) => void"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "icon",
      "section",
      "title",
      "description",
      "actions",
      "close"
    ]
  },
  "anchor": {
    "subtitle": "锚点",
    "description": {
      "zh": "用于跳转到页面指定位置。",
      "en": "Hyperlinks to scroll on one page."
    },
    "whenToUse": {
      "zh": [
        "需要展现当前页面上可供跳转的锚点链接，以及快速在锚点之间跳转。"
      ],
      "en": [
        "For displaying anchor hyperlinks on page and jumping between them.",
        "> Notes for developers > > Anchor is implemented with a functional component. Some methods of obtaining ref and calling internal instance methods are invalid."
      ]
    },
    "api": [
      {
        "name": "affix",
        "description": {
          "zh": "固定模式",
          "en": "Fixed mode of Anchor"
        },
        "type": "boolean | Omit<AffixProps, 'offsetTop' | 'target' | 'children'>",
        "defaultValue": "true"
      },
      {
        "name": "bounds",
        "description": {
          "zh": "锚点区域边界",
          "en": "Bounding distance of anchor area"
        },
        "type": "number",
        "defaultValue": "5"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
      },
      {
        "name": "getContainer",
        "description": {
          "zh": "指定滚动的容器",
          "en": "Scrolling container"
        },
        "type": "() => HTMLElement",
        "defaultValue": "() => window"
      },
      {
        "name": "getCurrentAnchor",
        "description": {
          "zh": "自定义高亮的锚点",
          "en": "Customize the anchor highlight"
        },
        "type": "(activeLink: string) => string"
      },
      {
        "name": "offsetTop",
        "description": {
          "zh": "距离窗口顶部达到指定偏移量后触发",
          "en": "Pixels to offset from top when calculating position of scroll"
        },
        "type": "number",
        "defaultValue": "0"
      },
      {
        "name": "showInkInFixed",
        "description": {
          "zh": "affix={false} 时是否显示小方块",
          "en": "Whether show ink-square when affix={false}"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props })=> Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "targetOffset",
        "description": {
          "zh": "锚点滚动偏移量，默认与 offsetTop 相同，例子",
          "en": "Anchor scroll offset, default as offsetTop, example"
        },
        "type": "number"
      },
      {
        "name": "items",
        "description": {
          "zh": "数据化配置选项内容，支持通过 children 嵌套",
          "en": "Data configuration option content, support nesting through children"
        },
        "type": "{ key, href, title, target, children }[] 具体见"
      },
      {
        "name": "direction",
        "description": {
          "zh": "设置导航方向",
          "en": "Set Anchor direction"
        },
        "type": "vertical | horizontal",
        "defaultValue": "vertical"
      },
      {
        "name": "replace",
        "description": {
          "zh": "替换浏览器历史记录中项目的 href 而不是推送它",
          "en": "Replace items' href in browser history instead of pushing it"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "事件",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "click",
        "description": {
          "zh": "click 事件的 handler",
          "en": "Set the handler to handle click event"
        },
        "type": "(e: MouseEvent, link: { title: VueNode, href: string }) => void"
      },
      {
        "name": "change",
        "description": {
          "zh": "监听锚点链接改变",
          "en": "Listening for anchor link change"
        },
        "type": "(currentActiveLink: string) => void"
      },
      {
        "name": "插槽",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "item",
        "description": {
          "zh": "自定义锚点项的渲染",
          "en": "Customize anchor item rendering"
        },
        "type": "(item: AnchorItem) => any"
      }
    ],
    "semanticNames": [
      "root",
      "item",
      "itemTitle",
      "indicator"
    ]
  },
  "app": {
    "subtitle": "包裹组件",
    "description": {
      "zh": "提供重置样式和提供消费上下文的默认环境。",
      "en": "Application wrapper for some global usages."
    },
    "whenToUse": {
      "zh": [
        "提供可消费 provider/inject 的 message.xxx、Modal.xxx、notification.xxx 的静态方法，可以简化 useMessage 等方法需要手动植入 contextHolder 的问题。",
        "提供基于 .ant-app 的默认重置样式，解决原生元素没有 antd 规范样式的问题。"
      ],
      "en": [
        "Provide reset styles based on .ant-app element.",
        "You could use static methods of message/notification/Modal form useApp without writing contextHolder manually."
      ]
    },
    "api": [
      {
        "name": "message",
        "description": {
          "zh": "App 内 Message 的全局配置",
          "en": "Global config for Message"
        },
        "type": "MessageConfig"
      },
      {
        "name": "notification",
        "description": {
          "zh": "App 内 Notification 的全局配置",
          "en": "Global config for Notification"
        },
        "type": "NotificationConfig"
      },
      {
        "name": "component",
        "description": {
          "zh": "设置渲染元素，为false 则不创建 DOM 节点",
          "en": "Config render element, iffalse will not create DOM node"
        },
        "type": "any",
        "defaultValue": "div"
      }
    ],
    "semanticNames": []
  },
  "auto-complete": {
    "subtitle": "自动完成",
    "description": {
      "zh": "输入框自动完成功能。",
      "en": "Autocomplete function of input field."
    },
    "whenToUse": {
      "zh": [
        "需要一个输入框而不是选择器。",
        "需要输入建议/辅助提示。",
        "AutoComplete 是一个带提示的文本输入框，用户可以自由输入，关键词是辅助**输入**。",
        "Select 是在限定的可选项中进行选择，关键词是**选择**。"
      ],
      "en": [
        "When you need an input box instead of a selector.",
        "When you need input suggestions or helping text.",
        "AutoComplete is an input box with text hints, and users can type freely. The keyword is aiding **input**.",
        "Select is selecting among given choices. The keyword is **select**."
      ]
    },
    "api": [
      {
        "name": "allowClear",
        "description": {
          "zh": "是否显示清除按钮",
          "en": "Whether to show a clear button"
        },
        "type": "boolean | AllowClearConfig",
        "defaultValue": "false"
      },
      {
        "name": "backfill",
        "description": {
          "zh": "使用键盘选择选项的时候把选中项回填到输入框中",
          "en": "If backfill selected item the input when using keyboard"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
      },
      {
        "name": "defaultActiveFirstOption",
        "description": {
          "zh": "是否默认高亮第一个选项",
          "en": "Whether active first option by default"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "是否禁用",
          "en": "Whether disabled select"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "getPopupContainer",
        "description": {
          "zh": "菜单渲染父节点。默认渲染到 body 上，如果你遇到菜单滚动定位问题，试试修改为滚动的区域，并相对其定位",
          "en": "Parent node of the dropdown. Default to body, if you encountered positioning problems during scroll, try changing to the scrollable area and position relative to it"
        },
        "type": "(triggerNode: HTMLElement) => HTMLElement",
        "defaultValue": "() => document.body"
      },
      {
        "name": "labelRender",
        "description": {
          "zh": "自定义当前选中的 label 内容 render",
          "en": "Customize selected label render"
        },
        "type": "(props: LabelInValueType) => VueNode"
      },
      {
        "name": "notFoundContent",
        "description": {
          "zh": "当下拉列表为空时显示的内容",
          "en": "Specify content to show when no result matches"
        },
        "type": "VueNode"
      },
      {
        "name": "open",
        "description": {
          "zh": "是否展开下拉菜单",
          "en": "Controlled open state of dropdown"
        },
        "type": "boolean"
      },
      {
        "name": "options",
        "description": {
          "zh": "数据化配置选项内容，相比 jsx 定义会获得更好的渲染性能",
          "en": "Select options. Will get better perf than jsx definition"
        },
        "type": "{ label: VueNode; value: string }[]"
      },
      {
        "name": "optionRender",
        "description": {
          "zh": "自定义下拉选项渲染",
          "en": "Customize the rendering dropdown options"
        },
        "type": "(option: FlattenOptionData<BaseOptionType>, info: { index: number }) => VueNode"
      },
      {
        "name": "placeholder",
        "description": {
          "zh": "输入框提示",
          "en": "The placeholder of input"
        },
        "type": "string"
      },
      {
        "name": "popupMatchSelectWidth",
        "description": {
          "zh": "下拉菜单和选择器同宽。默认将设置 min-width，当值小于选择框宽度时会被忽略。false 时会关闭虚拟滚动",
          "en": "Determine whether the dropdown menu and the select input are the same width. Default set min-width same as input. Will ignore when value less than select width. false will disable virtual scroll"
        },
        "type": "boolean | number",
        "defaultValue": "true"
      },
      {
        "name": "popupRender",
        "description": {
          "zh": "自定义下拉框内容",
          "en": "Customize dropdown content"
        },
        "type": "(menu: VNode) => VueNode"
      },
      {
        "name": "showSearch",
        "description": {
          "zh": "搜索配置",
          "en": "Search configuration"
        },
        "type": "boolean | SearchConfig",
        "defaultValue": "true"
      },
      {
        "name": "size",
        "description": {
          "zh": "控件大小",
          "en": "The size of the input box"
        },
        "type": "large | medium | small"
      },
      {
        "name": "status",
        "description": {
          "zh": "设置校验状态",
          "en": "Set validation status"
        },
        "type": "error | warning"
      },
      {
        "name": "suffix",
        "description": {
          "zh": "自定义后缀",
          "en": "The custom suffix"
        },
        "type": "VueNode | (info: { open: boolean, searchValue: string, focused: boolean, showSearch?: boolean, loading?: boolean }) => VueNode"
      },
      {
        "name": "suffixIcon",
        "description": {
          "zh": "自定义后缀图标。已废弃，请使用 suffix 替代",
          "en": "The custom suffix icon. Deprecated. Use suffix instead"
        },
        "type": "VueNode"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "value",
        "description": {
          "zh": "指定当前选中的条目，支持 v-model:value",
          "en": "Selected option, support v-model:value"
        },
        "type": "string"
      },
      {
        "name": "variant",
        "description": {
          "zh": "形态变体",
          "en": "Variants of input"
        },
        "type": "outlined | borderless | filled | underlined",
        "defaultValue": "outlined"
      },
      {
        "name": "virtual",
        "description": {
          "zh": "设置 false 时关闭虚拟滚动",
          "en": "Disable virtual scroll when set to false"
        },
        "type": "boolean",
        "defaultValue": "true"
      }
    ],
    "events": [
      {
        "name": "blur",
        "description": {
          "zh": "失去焦点时的回调",
          "en": "Called when blur"
        },
        "type": "(e: FocusEvent) => void"
      },
      {
        "name": "change",
        "description": {
          "zh": "选中 option，或 input 的 value 变化时，调用此函数",
          "en": "Called when selecting an option or changing input value"
        },
        "type": "(value: string) => void"
      },
      {
        "name": "clear",
        "description": {
          "zh": "清除内容时的回调",
          "en": "Called when clear"
        },
        "type": "() => void"
      },
      {
        "name": "focus",
        "description": {
          "zh": "获得焦点时的回调",
          "en": "Called when focus"
        },
        "type": "(e: FocusEvent) => void"
      },
      {
        "name": "inputKeydown",
        "description": {
          "zh": "按键按下时回调",
          "en": "Called when key pressed"
        },
        "type": "(e: KeyboardEvent) => void"
      },
      {
        "name": "openChange",
        "description": {
          "zh": "展开下拉菜单的回调",
          "en": "Called when dropdown open"
        },
        "type": "(open: boolean) => void"
      },
      {
        "name": "popupScroll",
        "description": {
          "zh": "下拉列表滚动时的回调",
          "en": "Called when dropdown scrolls"
        },
        "type": "(e: UIEvent) => void"
      },
      {
        "name": "search",
        "description": {
          "zh": "搜索补全项的时候调用",
          "en": "Called when searching items"
        },
        "type": "(value: string) => void"
      },
      {
        "name": "select",
        "description": {
          "zh": "被选中时调用，参数为选中项的 value 值",
          "en": "Called when an option is selected, the params are option's value (or key) and option instance"
        },
        "type": "(value: string, option: Option) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "AutoComplete 方法",
          "en": "AutoComplete Methods"
        },
        "rows": [
          {
            "name": "blur()",
            "description": {
              "zh": "取消焦点",
              "en": "Remove focus"
            },
            "type": "-"
          },
          {
            "name": "focus()",
            "description": {
              "zh": "获取焦点",
              "en": "Get focus"
            },
            "type": "-"
          },
          {
            "name": "scrollTo()",
            "description": {
              "zh": "滚动到指定索引的选项（scrollTo(2)）或指定的目标（scrollTo({ index: 2, align: 'top' })）；不传参数时仅展示滚动条",
              "en": "Scroll to the option at the given index (scrollTo(2)) or to the given target (scrollTo({ index: 2, align: 'top' })); without arguments it only makes the scrollbar visible"
            },
            "type": "-"
          }
        ]
      },
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "default",
            "description": {
              "zh": "自定义输入组件，或传入 AutoComplete.Option 子节点",
              "en": "Customize input element, or provide AutoComplete.Option children"
            },
            "type": "() => VueNode"
          },
          {
            "name": "labelRender",
            "description": {
              "zh": "自定义当前选中的 label 内容 render",
              "en": "Customize selected label render"
            },
            "type": "(props: LabelInValueType) => VueNode"
          },
          {
            "name": "notFoundContent",
            "description": {
              "zh": "当下拉列表为空时显示的内容",
              "en": "Specify content to show when no result matches"
            },
            "type": "() => VueNode"
          },
          {
            "name": "optionRender",
            "description": {
              "zh": "自定义下拉选项渲染",
              "en": "Customize the rendering dropdown options"
            },
            "type": "(option: FlattenOptionData<BaseOptionType>, info: { index: number }) => VueNode"
          },
          {
            "name": "popupRender",
            "description": {
              "zh": "自定义下拉框内容",
              "en": "Customize dropdown content"
            },
            "type": "(menu: VNode) => VueNode"
          },
          {
            "name": "prefix",
            "description": {
              "zh": "自定义前缀",
              "en": "The custom prefix"
            },
            "type": "() => VueNode"
          },
          {
            "name": "suffix",
            "description": {
              "zh": "自定义后缀",
              "en": "The custom suffix"
            },
            "type": "(info: { open: boolean, searchValue: string, focused: boolean, showSearch?: boolean, loading?: boolean }) => VueNode"
          },
          {
            "name": "suffixIcon",
            "description": {
              "zh": "自定义后缀图标。已废弃，请使用 suffix 插槽替代",
              "en": "The custom suffix icon. Deprecated. Use suffix slot instead"
            },
            "type": "() => VueNode"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "prefix",
      "input",
      "placeholder",
      "content",
      "clear",
      "popup.root",
      "popup.list",
      "popup.listItem"
    ]
  },
  "avatar": {
    "subtitle": "头像",
    "description": {
      "zh": "用来代表用户或事物，支持图片、图标或字符展示。",
      "en": "Used to represent users or things, supporting the display of images, icons, or characters."
    },
    "whenToUse": {
      "zh": [],
      "en": []
    },
    "api": [
      {
        "name": "shape",
        "description": {
          "zh": "指定头像的形状",
          "en": "The shape of avatar"
        },
        "type": "circle | square",
        "defaultValue": "circle"
      },
      {
        "name": "size",
        "description": {
          "zh": "设置头像的大小",
          "en": "The size of the avatar"
        },
        "type": "number | large | medium | small | { xs: number, sm: number, ... }",
        "defaultValue": "medium"
      },
      {
        "name": "gap",
        "description": {
          "zh": "字符类型距离左右两侧边界单位像素",
          "en": "Letter type unit distance between left and right sides"
        },
        "type": "number",
        "defaultValue": "4"
      },
      {
        "name": "src",
        "description": {
          "zh": "图片类头像的资源地址或者图片元素",
          "en": "The address of the image for an image avatar or image element"
        },
        "type": "VueNode"
      },
      {
        "name": "srcSet",
        "description": {
          "zh": "设置图片类头像响应式资源地址",
          "en": "A list of sources to use for different screen resolutions"
        },
        "type": "string"
      },
      {
        "name": "draggable",
        "description": {
          "zh": "图片是否允许拖动",
          "en": "Whether the picture is allowed to be dragged"
        },
        "type": "boolean | 'true' | 'false'",
        "defaultValue": "true"
      },
      {
        "name": "icon",
        "description": {
          "zh": "设置头像的自定义图标",
          "en": "Custom icon type for an icon avatar"
        },
        "type": "VueNode"
      },
      {
        "name": "alt",
        "description": {
          "zh": "图像无法显示时的替代文本",
          "en": "This attribute defines the alternative text describing the image"
        },
        "type": "string"
      },
      {
        "name": "crossOrigin",
        "description": {
          "zh": "CORS 属性设置",
          "en": "CORS settings attributes"
        },
        "type": "'' | 'anonymous' | 'use-credentials'"
      },
      {
        "name": "onError",
        "description": {
          "zh": "图片加载失败的事件，返回 false 会关闭组件默认的 fallback 行为",
          "en": "Handler when img load error, return false to prevent default fallback behavior"
        },
        "type": "() => boolean"
      },
      {
        "name": "事件",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "click",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: MouseEvent) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "default",
            "description": {
              "zh": "头像显示的内容",
              "en": "Content of the avatar"
            },
            "type": "() => any"
          },
          {
            "name": "icon",
            "description": {
              "zh": "设置头像的自定义图标",
              "en": "Custom icon type for an icon avatar"
            },
            "type": "() => any"
          },
          {
            "name": "src",
            "description": {
              "zh": "图片类头像的资源地址或者图片元素",
              "en": "The address of the image for an image avatar or image element"
            },
            "type": "() => any"
          }
        ]
      },
      {
        "title": {
          "zh": "AvatarGroup",
          "en": "AvatarGroup"
        },
        "rows": [
          {
            "name": "max",
            "description": {
              "zh": "设置最多显示相关配置",
              "en": "Set maximum display related configurations"
            },
            "type": "{ count?: number; style?: CSSProperties; popover?: PopoverProps }"
          },
          {
            "name": "size",
            "description": {
              "zh": "设置头像的大小",
              "en": "The size of the avatar"
            },
            "type": "number | large | medium | small | { xs: number, sm: number, ... }",
            "defaultValue": "medium"
          },
          {
            "name": "shape",
            "description": {
              "zh": "设置头像的形状",
              "en": "The shape of the avatar"
            },
            "type": "'circle' | 'square'",
            "defaultValue": "circle"
          }
        ]
      }
    ],
    "semanticNames": []
  },
  "badge": {
    "subtitle": "徽标数",
    "description": {
      "zh": "图标右上角的圆形徽标数字。",
      "en": "Small numerical value or status descriptor for UI elements."
    },
    "whenToUse": {
      "zh": [
        "一般出现在通知图标或头像的右上角，用于显示需要处理的消息条数，通过醒目视觉形式吸引用户注意力。"
      ],
      "en": [
        "Badge normally appears in proximity to notifications or user avatars with eye-catching appeal, typically displaying unread messages count."
      ]
    },
    "api": [
      {
        "name": "count",
        "description": {
          "zh": "展示的数字，大于 overflowCount 时显示为 ${overflowCount}+，为 0 时隐藏",
          "en": "Number to show in badge"
        },
        "type": "VueNode"
      },
      {
        "name": "showZero",
        "description": {
          "zh": "当数值为 0 时，是否展示 Badge",
          "en": "Whether to show badge when count is zero"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "overflowCount",
        "description": {
          "zh": "展示封顶的数字值",
          "en": "Max count to show"
        },
        "type": "number",
        "defaultValue": "99"
      },
      {
        "name": "dot",
        "description": {
          "zh": "不展示数字，只有一个小红点",
          "en": "Whether to display a red dot instead of count"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "scrollNumberPrefixCls",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "string"
      },
      {
        "name": "status",
        "description": {
          "zh": "设置 Badge 为状态点",
          "en": "Set Badge as a status dot"
        },
        "type": "PresetStatusColorType"
      },
      {
        "name": "color",
        "description": {
          "zh": "自定义小圆点的颜色",
          "en": "Customize Badge dot color"
        },
        "type": "LiteralUnion<PresetColorKey>"
      },
      {
        "name": "text",
        "description": {
          "zh": "在设置了 status 的前提下有效，设置状态点的文本",
          "en": "If status is set, text sets the display text of the status dot"
        },
        "type": "VueNode"
      },
      {
        "name": "size",
        "description": {
          "zh": "在设置了 count 的前提下有效，设置小圆点的大小",
          "en": "If count is set, size sets the size of badge"
        },
        "type": "medium | small",
        "defaultValue": "medium"
      },
      {
        "name": "offset",
        "description": {
          "zh": "设置状态点的位置偏移",
          "en": "Set offset of the badge dot"
        },
        "type": "[number | string, number | string]"
      },
      {
        "name": "title",
        "description": {
          "zh": "设置鼠标放在状态点上时显示的文字，设为 null 或 false 可移除原生 title",
          "en": "Text to show when hovering over the badge; set null or false to remove the native title"
        },
        "type": "string | null | false"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "BadgeClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "BadgeStylesType"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "count",
            "description": {
              "zh": "自定义徽标指示器内容",
              "en": "Customize the badge indicator content"
            },
            "type": "() => any"
          },
          {
            "name": "text",
            "description": {
              "zh": "在设置了 status 的前提下有效，设置状态点的文本",
              "en": "If status is set, text sets the display text of the status dot"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "indicator"
    ]
  },
  "border-beam": {
    "subtitle": "边框流光",
    "description": {
      "zh": "为容器边框提供持续流动的装饰性高亮效果。",
      "en": "Decorative component that renders a moving beam along a container border."
    },
    "whenToUse": {
      "zh": [
        "需要强化某个容器的视觉关注度，但又不希望引入业务状态语义时。",
        "适合登录面板、推荐卡片、AI 模块、重点 CTA 区域等场景。",
        "它是装饰性效果，不应替代焦点态、校验态或业务状态边框。"
      ],
      "en": [
        "Use when a container needs stronger visual emphasis without introducing business state semantics.",
        "Suitable for login panels, recommendation cards, AI modules, and key CTA blocks.",
        "As a decorative effect, it should not replace focus rings, validation borders, or status feedback."
      ]
    },
    "api": [
      {
        "name": "color",
        "description": {
          "zh": "流光颜色配置，支持单色字符串或渐变停靠点数组。percent 使用 0 ~ 100 的输入区间，组件会在内部为尾部透明过渡预留空间",
          "en": "Beam color configuration. Supports a single color string or gradient stops. percent uses the 0 ~ 100 input range and BorderBeam reserves tail space for the transparent fade"
        },
        "type": "string | { color: string, percent: number }[]"
      },
      {
        "name": "count",
        "description": {
          "zh": "均匀分布的流光数量，应为正整数",
          "en": "Number of evenly distributed beams. It should be a positive integer"
        },
        "type": "number",
        "defaultValue": "1"
      },
      {
        "name": "duration",
        "description": {
          "zh": "流光完成一圈动画的时间，单位秒",
          "en": "Time in seconds for the beam to complete one loop"
        },
        "type": "number",
        "defaultValue": "6"
      },
      {
        "name": "items",
        "description": {
          "zh": "每条流光的配置。数组长度决定流光数量，并且优先于 count。数组项未设置的属性会继承顶层的 color、lineWidth、outset 和 size",
          "en": "Per-beam configurations. The array length determines the number of beams and takes precedence over count. Omitted item properties inherit the top-level color, lineWidth, outset, and size"
        },
        "type": "BorderBeamItem[]"
      },
      {
        "name": "lineWidth",
        "description": {
          "zh": "流光线宽，数字类型按像素处理",
          "en": "Width of the beam line. Numbers are treated as pixels"
        },
        "type": "number | string",
        "defaultValue": "1px"
      },
      {
        "name": "outset",
        "description": {
          "zh": "流光层相对容器边缘的外扩距离，遇到裁剪容器时可设为 0",
          "en": "Outset distance of the beam layer from the container edge. Set to 0 for clipped containers"
        },
        "type": "number | string"
      },
      {
        "name": "size",
        "description": {
          "zh": "流光可见段的尺寸，数字类型按像素处理",
          "en": "Size of the visible beam segment. Numbers are treated as pixels"
        },
        "type": "number | string",
        "defaultValue": "100"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "BorderBeamItem",
          "en": "BorderBeamItem"
        },
        "rows": [
          {
            "name": "color",
            "description": {
              "zh": "当前流光的颜色配置",
              "en": "Color configuration for this beam"
            },
            "type": "string | { color: string, percent: number }[]"
          },
          {
            "name": "lineWidth",
            "description": {
              "zh": "当前流光的线宽，数字类型按像素处理",
              "en": "Line width for this beam. Numbers are treated as pixels"
            },
            "type": "number | string"
          },
          {
            "name": "outset",
            "description": {
              "zh": "当前流光相对容器边缘的外扩距离",
              "en": "Outset distance for this beam"
            },
            "type": "number | string"
          },
          {
            "name": "size",
            "description": {
              "zh": "当前流光可见段的尺寸，数字类型按像素处理",
              "en": "Size of this beam's visible segment. Numbers are treated as pixels"
            },
            "type": "number | string"
          }
        ]
      },
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "default",
            "description": {
              "zh": "被流光修饰的容器内容，需为单个 DOM 元素或能够透传 ref 的组件",
              "en": "Decorated content. Must be a single DOM element or a Vue component that forwards its ref to a DOM element"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": []
  },
  "breadcrumb": {
    "subtitle": "面包屑",
    "description": {
      "zh": "显示当前页面在系统层级结构中的位置，并能向上返回。",
      "en": "Display the current location within a hierarchy. And allow going back to states higher up in the hierarchy."
    },
    "whenToUse": {
      "zh": [
        "当系统拥有超过两级以上的层级结构时；",
        "当需要告知用户『你在哪里』时；",
        "当需要向上导航的功能时。"
      ],
      "en": [
        "When the system has more than two layers in a hierarchy.",
        "When you need to inform the user of where they are.",
        "When the user may need to navigate back to a higher level."
      ]
    },
    "api": [
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
      },
      {
        "name": "dropdownIcon",
        "description": {
          "zh": "自定义下拉图标",
          "en": "Custom dropdown icon"
        },
        "type": "VueNode",
        "defaultValue": "<DownOutlined />"
      },
      {
        "name": "itemRender",
        "description": {
          "zh": "自定义链接函数，和 vue-router 配置使用",
          "en": "Custom item renderer, work with vue-router"
        },
        "type": "(route, params, routes, paths) => VueNode"
      },
      {
        "name": "params",
        "description": {
          "zh": "路由的参数",
          "en": "Routing parameters"
        },
        "type": "object"
      },
      {
        "name": "items",
        "description": {
          "zh": "路由栈信息",
          "en": "The routing stack information of router"
        },
        "type": "[ItemType[]](#itemtype)"
      },
      {
        "name": "separator",
        "description": {
          "zh": "分隔符自定义",
          "en": "Custom separator"
        },
        "type": "VueNode",
        "defaultValue": "/"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props })=> Record<SemanticDOM, CSSProperties>"
      }
    ],
    "events": [
      {
        "name": "clickItem",
        "description": {
          "zh": "点击面包屑项目时触发",
          "en": "Triggered when clicking a breadcrumb item"
        },
        "type": "(item: ItemType, event: MouseEvent) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "itemRender",
            "description": {
              "zh": "自定义链接函数，和 vue-router 配置使用",
              "en": "Custom item renderer, work with vue-router"
            },
            "type": "(context: { route: ItemType, params: AnyObject, routes: ItemType[], paths: string[] }) => any"
          },
          {
            "name": "titleRender",
            "description": {
              "zh": "自定义标题渲染",
              "en": "Custom title renderer"
            },
            "type": "(params: { item: ItemType, index: number }) => any"
          },
          {
            "name": "separator",
            "description": {
              "zh": "分隔符自定义",
              "en": "Custom separator"
            },
            "type": "() => any"
          },
          {
            "name": "menuLabelRender",
            "description": {
              "zh": "自定义菜单标签渲染",
              "en": "Custom menu label renderer"
            },
            "type": "(params: { item: ItemType, index: number, menu: MenuItem }) => any"
          },
          {
            "name": "menuExtraRender",
            "description": {
              "zh": "自定义菜单额外内容渲染",
              "en": "Custom menu extra content renderer"
            },
            "type": "(params: { item: ItemType, index: number, menu: MenuItem }) => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "item",
      "separator"
    ]
  },
  "button": {
    "subtitle": "按钮",
    "description": {
      "zh": "按钮用于开始一个即时操作。",
      "en": "To trigger an operation."
    },
    "whenToUse": {
      "zh": [
        "🔵 主按钮：用于主行动点，一个操作区域只能有一个主按钮。",
        "⚪️ 默认按钮：用于没有主次之分的一组行动点。",
        "😶 虚线按钮：常用于添加操作。",
        "🔤 文本按钮：用于最次级的行动点。",
        "🔗 链接按钮：一般用于链接，即导航至某位置。",
        "⚠️ 危险：删除/移动/修改权限等危险操作，一般需要二次确认。"
      ],
      "en": [
        "🔵 Primary button: used for the main action, there can be at most one primary button in a section.",
        "⚪️ Default button: used for a series of actions without priority.",
        "😶 Dashed button: commonly used for adding more actions.",
        "🔤 Text button: used for the most secondary action.",
        "🔗 Link button: used for external links.",
        "🔴 danger: used for actions of risk, like deletion or authorization."
      ]
    },
    "api": [
      {
        "name": "autoInsertSpace",
        "description": {
          "zh": "我们默认提供两个汉字之间的空格，可以设置 autoInsertSpace 为 false 关闭",
          "en": "We add a space between two Chinese characters by default. Set autoInsertSpace to false to disable."
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "block",
        "description": {
          "zh": "将按钮宽度调整为其父宽度的选项",
          "en": "Option to fit button width to its parent width"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
      },
      {
        "name": "color",
        "description": {
          "zh": "设置按钮的颜色",
          "en": "Set button color"
        },
        "type": "default | primary | danger | PresetColors",
        "defaultValue": "variant=\"solid\" 时为 primary"
      },
      {
        "name": "danger",
        "description": {
          "zh": "语法糖，设置危险按钮。当设置 color 时会以后者为准",
          "en": "Syntactic sugar. Set the danger status of button. Will follow color if provided"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "设置按钮失效状态",
          "en": "Disabled state of button"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "ghost",
        "description": {
          "zh": "幽灵属性，使按钮背景透明",
          "en": "Make background transparent and invert text and border colors"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "href",
        "description": {
          "zh": "点击跳转的地址，指定此属性 button 的行为和 a 链接一致",
          "en": "Redirect url of link button"
        },
        "type": "string"
      },
      {
        "name": "htmlType",
        "description": {
          "zh": "设置 button 原生的 type 值，可选值请参考 HTML 标准",
          "en": "Set the original html type of button, see: HTML Standard"
        },
        "type": "submit | reset | button",
        "defaultValue": "button"
      },
      {
        "name": "icon",
        "description": {
          "zh": "设置按钮的图标组件",
          "en": "Set the icon component of button"
        },
        "type": "VueNode"
      },
      {
        "name": "iconPlacement",
        "description": {
          "zh": "设置按钮图标组件的位置",
          "en": "Set the icon position of button"
        },
        "type": "start | end",
        "defaultValue": "start"
      },
      {
        "name": "loading",
        "description": {
          "zh": "设置按钮载入状态",
          "en": "Set the loading status of button"
        },
        "type": "boolean | { delay: number, icon: VueNode }",
        "defaultValue": "false"
      },
      {
        "name": "loadingIcon",
        "description": {
          "zh": "（仅支持全局配置）设置按钮的加载图标",
          "en": "(Global config only) Set the loading icon of button"
        },
        "type": "VueNode",
        "defaultValue": "<LoadingOutlined />"
      },
      {
        "name": "shape",
        "description": {
          "zh": "设置按钮形状",
          "en": "Can be used to set button shape"
        },
        "type": "default | circle | round",
        "defaultValue": "default"
      },
      {
        "name": "size",
        "description": {
          "zh": "设置按钮大小",
          "en": "Set the size of button"
        },
        "type": "large | medium | small",
        "defaultValue": "medium"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props })=> Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "target",
        "description": {
          "zh": "相当于 a 链接的 target 属性，href 存在时生效",
          "en": "Same as target attribute of a, works when href is specified"
        },
        "type": "string"
      },
      {
        "name": "type",
        "description": {
          "zh": "语法糖，设置按钮类型。当设置 variant 与 color 时以后者为准",
          "en": "Syntactic sugar. Set button type. Will follow variant & color if provided"
        },
        "type": "primary | dashed | link | text | default",
        "defaultValue": "default"
      },
      {
        "name": "variant",
        "description": {
          "zh": "设置按钮的变体",
          "en": "Set button variant"
        },
        "type": "outlined | dashed | solid | filled | text | link",
        "defaultValue": "outlined"
      }
    ],
    "events": [
      {
        "name": "click",
        "description": {
          "zh": "点击按钮时的回调",
          "en": "Callback executed when button is clicked"
        },
        "type": "(event: MouseEvent) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "icon",
            "description": {
              "zh": "设置按钮的图标组件",
              "en": "Set the icon component of button"
            },
            "type": "-"
          },
          {
            "name": "loadingIcon",
            "description": {
              "zh": "设置按钮载入的图标组件",
              "en": "Set the loading icon component of button"
            },
            "type": "-"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "icon",
      "content"
    ]
  },
  "calendar": {
    "subtitle": "日历",
    "description": {
      "zh": "按照日历形式展示数据的容器。",
      "en": "A container that displays data in calendar form."
    },
    "whenToUse": {
      "zh": [
        "当数据是日期或按照日期划分时，例如日程、课表、价格日历等，农历等。目前支持年/月切换。"
      ],
      "en": [
        "When data is in the form of dates, such as schedules, timetables, prices calendar, lunar calendar. This component also supports Year/Month switch."
      ]
    },
    "api": [
      {
        "name": "prefixCls",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "string"
      },
      {
        "name": "rootClass",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "string"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "CalendarClassNamesType<DateType>"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "CalendarStylesType<DateType>"
      },
      {
        "name": "locale",
        "description": {
          "zh": "国际化配置",
          "en": "The calendar's locale"
        },
        "type": "typeof enUS",
        "defaultValue": "(默认配置)"
      },
      {
        "name": "validRange",
        "description": {
          "zh": "设置可以显示的日期",
          "en": "To set valid range"
        },
        "type": "[DateType, DateType]"
      },
      {
        "name": "disabledDate",
        "description": {
          "zh": "不可选择的日期，参数为当前 value，注意使用时不要直接修改",
          "en": "Function that specifies the dates that cannot be selected, currentDate is same dayjs object as value prop which you shouldn't mutate it"
        },
        "type": "(date: DateType) => boolean"
      },
      {
        "name": "dateFullCellRender",
        "description": {
          "zh": "自定义渲染日期单元格，返回内容覆盖单元格，已弃用，请使用 fullCellRender",
          "en": "Customize the display of the date cell, the returned content will override the cell"
        },
        "type": "(date: DateType) => VueNode"
      },
      {
        "name": "dateCellRender",
        "description": {
          "zh": "Deprecated.",
          "en": "Deprecated."
        },
        "type": "(date: DateType) => VueNode"
      },
      {
        "name": "monthFullCellRender",
        "description": {
          "zh": "Deprecated.",
          "en": "Deprecated."
        },
        "type": "(date: DateType) => VueNode"
      },
      {
        "name": "monthCellRender",
        "description": {
          "zh": "Deprecated.",
          "en": "Deprecated."
        },
        "type": "(date: DateType) => VueNode"
      },
      {
        "name": "cellRender",
        "description": {
          "zh": "自定义单元格的内容",
          "en": "Customize cell content"
        },
        "type": "(date: DateType, info: { prefixCls: string, originNode: VueNode, today: DateType, range?: 'start' | 'end', type: 'time' | 'date' | 'week' | 'month' | 'quarter' | 'year' | 'decade', locale?: Locale, subType?: 'hour' | 'minute' | 'second' | 'meridiem' }) => VueNode"
      },
      {
        "name": "fullCellRender",
        "description": {
          "zh": "自定义单元格的内容",
          "en": "Customize cell content"
        },
        "type": "(date: DateType, info: { prefixCls: string, originNode: VueNode, today: DateType, range?: 'start' | 'end', type: 'time' | 'date' | 'week' | 'month' | 'quarter' | 'year' | 'decade', locale?: Locale, subType?: 'hour' | 'minute' | 'second' | 'meridiem' }) => VueNode"
      },
      {
        "name": "headerRender",
        "description": {
          "zh": "自定义头部内容",
          "en": "Render custom header in panel"
        },
        "type": "(config: { value: DateType, type: 'year' | 'month', onChange: (date: DateType) => void, onTypeChange: (type: 'year' | 'month') => void }) => VueNode"
      },
      {
        "name": "value",
        "description": {
          "zh": "展示日期，支持 v-model:value",
          "en": "The current selected date, support v-model:value"
        },
        "type": "DateType"
      },
      {
        "name": "defaultValue",
        "description": {
          "zh": "默认展示的日期",
          "en": "The date selected by default"
        },
        "type": "DateType"
      },
      {
        "name": "mode",
        "description": {
          "zh": "初始模式",
          "en": "The display mode of the calendar"
        },
        "type": "'year' | 'month'",
        "defaultValue": "month"
      },
      {
        "name": "fullscreen",
        "description": {
          "zh": "是否全屏显示",
          "en": "Whether to display in full-screen"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "showWeek",
        "description": {
          "zh": "是否显示周数列",
          "en": "Whether to display week number"
        },
        "type": "boolean",
        "defaultValue": "false"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "日期变化回调",
          "en": "Callback for when date changes"
        },
        "type": "(date: DateType) => void"
      },
      {
        "name": "panelChange",
        "description": {
          "zh": "日期面板变化回调",
          "en": "Callback for when panel changes"
        },
        "type": "(date: DateType, mode: 'year' | 'month') => void"
      },
      {
        "name": "select",
        "description": {
          "zh": "选择日期回调，包含来源信息",
          "en": "Callback for when a date is selected, include source info"
        },
        "type": "(date: DateType, selectInfo: { source: 'year' | 'month' | 'date' | 'customize' }) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "dateFullCellRender",
            "description": {
              "zh": "自定义渲染日期单元格，返回内容覆盖单元格，已弃用，请使用 fullCellRender",
              "en": "Customize the display of the date cell, the returned content will override the cell"
            },
            "type": "(ctx: { date: AnyObject }) => any"
          },
          {
            "name": "dateCellRender",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "(ctx: { date: AnyObject }) => any"
          },
          {
            "name": "monthFullCellRender",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "(ctx: { date: AnyObject }) => any"
          },
          {
            "name": "monthCellRender",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "(ctx: { date: AnyObject }) => any"
          },
          {
            "name": "cellRender",
            "description": {
              "zh": "自定义单元格的内容",
              "en": "Customize cell content"
            },
            "type": "(ctx: { date: AnyObject, info: { prefixCls: string, originNode: VueNode, today: AnyObject, range?: 'start' | 'end', type: 'time' | 'date' | 'week' | 'month' | 'quarter' | 'year' | 'decade', locale?: Locale, subType?: 'hour' | 'minute' | 'second' | 'meridiem' } }) => any"
          },
          {
            "name": "fullCellRender",
            "description": {
              "zh": "自定义单元格的内容",
              "en": "Customize cell content"
            },
            "type": "(ctx: { date: AnyObject, info: { prefixCls: string, originNode: VueNode, today: AnyObject, range?: 'start' | 'end', type: 'time' | 'date' | 'week' | 'month' | 'quarter' | 'year' | 'decade', locale?: Locale, subType?: 'hour' | 'minute' | 'second' | 'meridiem' } }) => any"
          },
          {
            "name": "headerRender",
            "description": {
              "zh": "自定义头部内容",
              "en": "Render custom header in panel"
            },
            "type": "(config: { value: AnyObject, type: 'year' | 'month', onChange: (date: AnyObject) => void, onTypeChange: (type: 'year' | 'month') => void }) => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "header",
      "body",
      "content",
      "item",
      "itemContent"
    ]
  },
  "card": {
    "subtitle": "卡片",
    "description": {
      "zh": "通用卡片容器。",
      "en": "A container for displaying information."
    },
    "whenToUse": {
      "zh": [
        "最基础的卡片容器，可承载文字、列表、图片、段落，常用于后台概览页面。"
      ],
      "en": [
        "A card can be used to display content related to a single subject. The content can consist of multiple elements of varying types and sizes."
      ]
    },
    "api": [
      {
        "name": "title",
        "description": {
          "zh": "卡片标题",
          "en": "Card title"
        },
        "type": "VueNode"
      },
      {
        "name": "extra",
        "description": {
          "zh": "卡片右上角的操作区域",
          "en": "Content to render in the top-right corner of the card"
        },
        "type": "VueNode"
      },
      {
        "name": "bordered",
        "description": {
          "zh": "是否有边框, 请使用 variant 替换",
          "en": "Toggles rendering of the border around the card, please use variant instead"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "headStyle",
        "description": {
          "zh": "Deprecated.",
          "en": "Deprecated."
        },
        "type": "CSSProperties"
      },
      {
        "name": "bodyStyle",
        "description": {
          "zh": "Deprecated.",
          "en": "Deprecated."
        },
        "type": "CSSProperties"
      },
      {
        "name": "loading",
        "description": {
          "zh": "当卡片内容还在加载中时，可以用 loading 展示一个占位",
          "en": "Shows a loading indicator while the contents of the card are being fetched"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "hoverable",
        "description": {
          "zh": "鼠标移过时可浮起",
          "en": "Lift up when hovering card"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "id",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "string"
      },
      {
        "name": "size",
        "description": {
          "zh": "card 的尺寸",
          "en": "Size of card"
        },
        "type": "medium | small",
        "defaultValue": "medium"
      },
      {
        "name": "type",
        "description": {
          "zh": "卡片类型，可设置为 inner 或 不设置",
          "en": "Card style type, can be set to inner or not set"
        },
        "type": "string"
      },
      {
        "name": "cover",
        "description": {
          "zh": "卡片封面",
          "en": "Card cover"
        },
        "type": "VueNode"
      },
      {
        "name": "actions",
        "description": {
          "zh": "卡片操作组，位置在卡片底部",
          "en": "The action list, shows at the bottom of the Card"
        },
        "type": "VueNode[]"
      },
      {
        "name": "tabList",
        "description": {
          "zh": "页签标题列表",
          "en": "List of TabPane's head"
        },
        "type": "CardTabListType[]"
      },
      {
        "name": "tabBarExtraContent",
        "description": {
          "zh": "tab bar 上额外的元素",
          "en": "Extra content in tab bar"
        },
        "type": "VueNode | { [key: string]: VueNode }"
      },
      {
        "name": "activeTabKey",
        "description": {
          "zh": "当前激活页签的 key",
          "en": "Current TabPane's key"
        },
        "type": "string"
      },
      {
        "name": "defaultActiveTabKey",
        "description": {
          "zh": "初始化选中页签的 key，如果没有设置 activeTabKey",
          "en": "Initial active TabPane's key, if activeTabKey is not set"
        },
        "type": "string",
        "defaultValue": "第一个页签的 key"
      },
      {
        "name": "tabProps",
        "description": {
          "zh": "Tabs",
          "en": "Tabs"
        },
        "type": "Record<string, any>"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "CardClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "CardStylesType"
      },
      {
        "name": "variant",
        "description": {
          "zh": "形态变体",
          "en": "Variants of Card"
        },
        "type": "'borderless' | 'outlined'",
        "defaultValue": "outlined"
      },
      {
        "name": "事件",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "tabChange",
        "description": {
          "zh": "页签切换的回调",
          "en": "Callback when tab is switched"
        },
        "type": "(key: string) => void"
      },
      {
        "name": "update:activeTabKey",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(key: string) => void"
      },
      {
        "name": "插槽",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "title",
        "description": {
          "zh": "卡片标题",
          "en": "Card title"
        },
        "type": "() => any"
      },
      {
        "name": "extra",
        "description": {
          "zh": "卡片右上角的操作区域",
          "en": "Content to render in the top-right corner of the card"
        },
        "type": "() => any"
      },
      {
        "name": "cover",
        "description": {
          "zh": "卡片封面",
          "en": "Card cover"
        },
        "type": "() => any"
      },
      {
        "name": "actions",
        "description": {
          "zh": "卡片操作组，位置在卡片底部",
          "en": "The action list, shows at the bottom of the Card"
        },
        "type": "() => any"
      },
      {
        "name": "tabContentRender",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "TabsSlots['contentRender']"
      },
      {
        "name": "tabLabelRender",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "TabsSlots['labelRender']"
      },
      {
        "name": "tabBarExtraContent",
        "description": {
          "zh": "tab bar 上额外的元素",
          "en": "Extra content in tab bar"
        },
        "type": "() => any"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "CardGrid",
          "en": "CardGrid"
        },
        "rows": [
          {
            "name": "prefixCls",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "string"
          },
          {
            "name": "hoverable",
            "description": {
              "zh": "鼠标移过时可浮起",
              "en": "Lift up when hovering card"
            },
            "type": "boolean",
            "defaultValue": "true"
          }
        ]
      },
      {
        "title": {
          "zh": "CardMeta",
          "en": "CardMeta"
        },
        "rows": [
          {
            "name": "prefixCls",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "string"
          },
          {
            "name": "avatar",
            "description": {
              "zh": "-",
              "en": "Avatar"
            },
            "type": "VueNode"
          },
          {
            "name": "title",
            "description": {
              "zh": "卡片标题",
              "en": "Title"
            },
            "type": "VueNode"
          },
          {
            "name": "description",
            "description": {
              "zh": "-",
              "en": "Description"
            },
            "type": "VueNode"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "CardMetaClassNamesType"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
            },
            "type": "CardMetaStylesType"
          },
          {
            "name": "插槽",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "avatar",
            "description": {
              "zh": "头像",
              "en": "Avatar"
            },
            "type": "() => any"
          },
          {
            "name": "title",
            "description": {
              "zh": "标题",
              "en": "Title"
            },
            "type": "() => any"
          },
          {
            "name": "description",
            "description": {
              "zh": "描述",
              "en": "Description"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "header",
      "title",
      "extra",
      "cover",
      "body",
      "actions"
    ]
  },
  "carousel": {
    "subtitle": "走马灯",
    "description": {
      "zh": "一组轮播的区域。",
      "en": "A set of carousel areas."
    },
    "whenToUse": {
      "zh": [
        "当有一组平级的内容。",
        "当内容空间不足时，可以用走马灯的形式进行收纳，进行轮播展现。",
        "常用于一组图片或卡片轮播。"
      ],
      "en": [
        "When there is a group of content on the same level.",
        "When there is insufficient content space, it can be used to save space in the form of a revolving door.",
        "Commonly used for a group of pictures/cards."
      ]
    },
    "api": [
      {
        "name": "effect",
        "description": {
          "zh": "动画效果函数",
          "en": "Transition effect"
        },
        "type": "CarouselEffect",
        "defaultValue": "scrollx"
      },
      {
        "name": "id",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "string"
      },
      {
        "name": "slickGoTo",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "number"
      },
      {
        "name": "dotPosition",
        "description": {
          "zh": "面板指示点位置，可选 top bottom left right start end，请使用 dotPlacement 替换",
          "en": "The position of the dots, which can be one of top bottom left right start end, please use dotPlacement instead"
        },
        "type": "DotPlacement | 'left' | 'right'",
        "defaultValue": "bottom"
      },
      {
        "name": "dotPlacement",
        "description": {
          "zh": "面板指示点位置，可选 top bottom start end",
          "en": "The position of the dots, which can be one of top bottom start end"
        },
        "type": "DotPlacement",
        "defaultValue": "bottom"
      },
      {
        "name": "dots",
        "description": {
          "zh": "是否显示面板指示点，如果为 object 则可以指定 dotsClass",
          "en": "Whether to show the dots at the bottom of the gallery, object for dotsClass"
        },
        "type": "boolean | { class?: string }",
        "defaultValue": "true"
      },
      {
        "name": "waitForAnimate",
        "description": {
          "zh": "是否等待切换动画",
          "en": "Whether to wait for the animation when switching"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "autoplay",
        "description": {
          "zh": "是否自动切换，如果为 object 可以指定 dotDuration 来展示指示点进度条",
          "en": "Whether to scroll automatically, you can specify autoplay={{ dotDuration: true }} to display the progress bar"
        },
        "type": "boolean | { dotDuration?: boolean }",
        "defaultValue": "false"
      },
      {
        "name": "prevArrow",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "VueNode"
      },
      {
        "name": "nextArrow",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "VueNode"
      }
    ],
    "events": [
      {
        "name": "init",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "NonNullable<Settings['onInit']>"
      },
      {
        "name": "reInit",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "NonNullable<Settings['onReInit']>"
      },
      {
        "name": "edge",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "NonNullable<Settings['onEdge']>"
      },
      {
        "name": "swipe",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "NonNullable<Settings['onSwipe']>"
      },
      {
        "name": "lazyLoad",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "NonNullable<Settings['onLazyLoad']>"
      },
      {
        "name": "lazyLoadError",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "NonNullable<Settings['onLazyLoadError']>"
      }
    ],
    "methods": [
      {
        "name": "goTo",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(slide: number, dontAnimate?: boolean) => void"
      },
      {
        "name": "next",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "() => void"
      },
      {
        "name": "prev",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "() => void"
      },
      {
        "name": "autoPlay",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(playType?: 'update' | 'leave' | 'blur') => void"
      },
      {
        "name": "innerSlider",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "any"
      },
      {
        "name": "nativeElement",
        "description": {
          "zh": "返回 Carousel 的 DOM 节点",
          "en": "Returns the DOM node of the Carousel"
        },
        "type": "HTMLDivElement"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "prevArrow",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "() => any"
          },
          {
            "name": "nextArrow",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": []
  },
  "cascader": {
    "subtitle": "级联选择",
    "description": {
      "zh": "级联选择框。",
      "en": "Cascade selection box."
    },
    "whenToUse": {
      "zh": [
        "需要从一组相关联的数据集合进行选择，例如省市区，公司层级，事物分类等。",
        "从一个较大的数据集合中进行选择时，用多级分类进行分隔，方便选择。",
        "比起 Select 组件，可以在同一个浮层中完成选择，有较好的体验。"
      ],
      "en": [
        "When you need to select from a set of associated data set. Such as province/city/district, company level, things classification.",
        "When selecting from a large data set, with multi-stage classifications separated for easy selection.",
        "Chooses cascade items in one float layer for better user experience."
      ]
    },
    "api": [
      {
        "name": "allowClear",
        "description": {
          "zh": "是否显示清除按钮",
          "en": "Whether to show a clear button"
        },
        "type": "boolean | AllowClearConfig",
        "defaultValue": "true"
      },
      {
        "name": "changeOnSelect",
        "description": {
          "zh": "单选时生效（multiple 下始终都可以选择），点选每级菜单选项值都会发生变化。",
          "en": "Change value on each selection if set to true (always works when multiple is true)"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "禁用",
          "en": "Whether disabled select"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "expandTrigger",
        "description": {
          "zh": "次级菜单的展开方式，可选 'click' 和 'hover'",
          "en": "expand current item when click or hover, one of click hover"
        },
        "type": "string",
        "defaultValue": "click"
      },
      {
        "name": "fieldNames",
        "description": {
          "zh": "自定义 options 中 label value children 的字段",
          "en": "Custom field name for label and value and children"
        },
        "type": "object",
        "defaultValue": "{ label: label, value: value, children: children }"
      },
      {
        "name": "getPopupContainer",
        "description": {
          "zh": "菜单渲染父节点。默认渲染到 body 上，如果你遇到菜单滚动定位问题，试试修改为滚动的区域，并相对其定位。示例",
          "en": "Parent Node which the selector should be rendered to. Default to body. When position issues happen, try to modify it into scrollable content and position it relative. example"
        },
        "type": "function(triggerNode)",
        "defaultValue": "() => document.body"
      },
      {
        "name": "loadData",
        "description": {
          "zh": "用于动态加载选项，无法与 showSearch 一起使用",
          "en": "To load option lazily, and it cannot work with showSearch"
        },
        "type": "(selectedOptions) => void"
      },
      {
        "name": "loadingIcon",
        "description": {
          "zh": "自定义动态加载时的加载图标",
          "en": "Customize the loading icon while options are loading lazily"
        },
        "type": "VueNode"
      },
      {
        "name": "maxTagCount",
        "description": {
          "zh": "最多显示多少个 tag，响应式模式会对性能产生损耗",
          "en": "Max tag count to show. responsive will cost render performance"
        },
        "type": "number | responsive"
      },
      {
        "name": "maxTagPlaceholder",
        "description": {
          "zh": "隐藏 tag 时显示的内容",
          "en": "Placeholder for not showing tags"
        },
        "type": "VueNode | function(omittedValues)"
      },
      {
        "name": "maxTagTextLength",
        "description": {
          "zh": "最大显示的 tag 文本长度",
          "en": "Max tag text length to show"
        },
        "type": "number"
      },
      {
        "name": "multiple",
        "description": {
          "zh": "支持多选节点",
          "en": "Support multiple or not"
        },
        "type": "boolean"
      },
      {
        "name": "open",
        "description": {
          "zh": "控制浮层显隐",
          "en": "Set visible of cascader popup"
        },
        "type": "boolean"
      },
      {
        "name": "options",
        "description": {
          "zh": "可选项数据源",
          "en": "The data options of cascade"
        },
        "type": "Option[]"
      },
      {
        "name": "placeholder",
        "description": {
          "zh": "输入框占位文本",
          "en": "The input placeholder"
        },
        "type": "string"
      },
      {
        "name": "placement",
        "description": {
          "zh": "浮层预设位置",
          "en": "Use preset popup align config from builtinPlacements"
        },
        "type": "bottomLeft bottomRight topLeft topRight",
        "defaultValue": "bottomLeft"
      },
      {
        "name": "showCheckedStrategy",
        "description": {
          "zh": "定义选中项回填的方式（仅在 multiple 为 true 时生效）。Cascader.SHOW_CHILD: 只显示选中的子节点。Cascader.SHOW_PARENT: 只显示父节点（当父节点下所有子节点都选中时）。",
          "en": "The way to show selected items in the box (only effective when multiple is true). Cascader.SHOW_CHILD: just show child treeNode. Cascader.SHOW_PARENT: just show parent treeNode (when all child treeNode under the parent treeNode are checked)"
        },
        "type": "Cascader.SHOW_PARENT | Cascader.SHOW_CHILD",
        "defaultValue": "Cascader.SHOW_PARENT"
      },
      {
        "name": "showSearch",
        "description": {
          "zh": "在选择框中显示搜索框",
          "en": "Whether show search input"
        },
        "type": "boolean | Object",
        "defaultValue": "false"
      },
      {
        "name": "size",
        "description": {
          "zh": "输入框大小",
          "en": "The input size"
        },
        "type": "large | medium | small",
        "defaultValue": "medium"
      },
      {
        "name": "status",
        "description": {
          "zh": "设置校验状态",
          "en": "Set validation status"
        },
        "type": "'error' | 'warning'"
      },
      {
        "name": "suffix",
        "description": {
          "zh": "自定义的选择框后缀。以防止后缀被用于其他交互，替换的后缀默认不会响应展开、收缩事件，可以通过添加 pointer-events: none 样式透传",
          "en": "The custom suffix. Custom suffixes will not respond to clicks to open, because the replaced suffix may be designed for other interactions. You can use pointer-events: none style to bypass"
        },
        "type": "VueNode | (info: { open: boolean, searchValue: string, focused: boolean, showSearch?: boolean, loading?: boolean }) => VueNode",
        "defaultValue": "<DownOutlined />"
      },
      {
        "name": "suffixIcon",
        "description": {
          "zh": "自定义的选择框后缀图标。已废弃，请使用 suffix 替代",
          "en": "The custom suffix icon. Deprecated. Use suffix instead"
        },
        "type": "VueNode"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props })=> Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "value",
        "description": {
          "zh": "指定选中项，支持 v-model:value",
          "en": "The selected value, support v-model:value"
        },
        "type": "string[] | number[]"
      },
      {
        "name": "variant",
        "description": {
          "zh": "形态变体",
          "en": "Variants of selector"
        },
        "type": "outlined | borderless | filled | underlined",
        "defaultValue": "outlined"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "选择完成后的回调",
          "en": "Callback when finishing cascader select"
        },
        "type": "(value, selectedOptions) => void"
      },
      {
        "name": "openChange",
        "description": {
          "zh": "显示/隐藏浮层的回调",
          "en": "Callback when popup shown or hidden"
        },
        "type": "(open: boolean) => void"
      }
    ],
    "methods": [
      {
        "name": "blur()",
        "description": {
          "zh": "移除焦点",
          "en": "Remove focus"
        },
        "type": "-"
      },
      {
        "name": "focus()",
        "description": {
          "zh": "获取焦点",
          "en": "Get focus"
        },
        "type": "-"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "displayRender",
            "description": {
              "zh": "选择后展示的渲染函数",
              "en": "The render function of displaying selected options"
            },
            "type": "(label, selectedOptions) => VueNode"
          },
          {
            "name": "expandIcon",
            "description": {
              "zh": "自定义次级菜单展开图标",
              "en": "Customize the current item expand icon"
            },
            "type": "VueNode"
          },
          {
            "name": "loadingIcon",
            "description": {
              "zh": "自定义动态加载时的加载图标",
              "en": "Customize the loading icon while options are loading lazily"
            },
            "type": "VueNode"
          },
          {
            "name": "notFoundContent",
            "description": {
              "zh": "当下拉列表为空时显示的内容",
              "en": "Specify content to show when no result matches"
            },
            "type": "VueNode"
          },
          {
            "name": "optionRender",
            "description": {
              "zh": "自定义渲染下拉选项",
              "en": "Customize the rendering dropdown options"
            },
            "type": "(option: Option) => VueNode"
          },
          {
            "name": "popupRender",
            "description": {
              "zh": "自定义下拉框内容",
              "en": "Customize dropdown content"
            },
            "type": "(menus: VNode) => VueNode"
          },
          {
            "name": "prefix",
            "description": {
              "zh": "自定义前缀",
              "en": "The custom prefix"
            },
            "type": "VueNode"
          },
          {
            "name": "removeIcon",
            "description": {
              "zh": "自定义的多选框清除图标",
              "en": "The custom remove icon"
            },
            "type": "VueNode"
          },
          {
            "name": "suffix",
            "description": {
              "zh": "自定义的选择框后缀",
              "en": "The custom suffix"
            },
            "type": "(info: { open: boolean, searchValue: string, focused: boolean, showSearch?: boolean, loading?: boolean }) => VueNode"
          },
          {
            "name": "suffixIcon",
            "description": {
              "zh": "自定义的选择框后缀图标。已废弃，请使用 suffix 插槽替代",
              "en": "The custom suffix icon. Deprecated. Use suffix slot instead"
            },
            "type": "VueNode"
          },
          {
            "name": "tagRender",
            "description": {
              "zh": "自定义 tag 内容 render，仅在多选时生效",
              "en": "Custom render function for tags in multiple mode"
            },
            "type": "({ label: string, onClose: function, value: string }) => VueNode"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "prefix",
      "content",
      "placeholder",
      "clear",
      "input",
      "suffix",
      "popup.root",
      "popup.list",
      "popup.listItem",
      "item",
      "itemContent",
      "itemRemove"
    ]
  },
  "checkbox": {
    "subtitle": "多选框",
    "description": {
      "zh": "收集用户的多项选择。",
      "en": "Collect user's choices."
    },
    "whenToUse": {
      "zh": [],
      "en": []
    },
    "api": [
      {
        "name": "checked",
        "description": {
          "zh": "指定当前是否选中，支持 v-model:checked",
          "en": "Specifies whether the checkbox is selected, support v-model:checked"
        },
        "type": "string | number | boolean | object",
        "defaultValue": "false"
      },
      {
        "name": "checkedValue",
        "description": {
          "zh": "选中时的值",
          "en": "The value when checked"
        },
        "type": "string | number | boolean | object",
        "defaultValue": "true"
      },
      {
        "name": "defaultChecked",
        "description": {
          "zh": "初始是否选中",
          "en": "Whether to set the initial state"
        },
        "type": "string | number | boolean | object",
        "defaultValue": "false"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "失效状态",
          "en": "If disable checkbox"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "indeterminate",
        "description": {
          "zh": "设置 indeterminate 状态，只负责样式控制",
          "en": "The indeterminate checked state of checkbox"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "unCheckedValue",
        "description": {
          "zh": "非选中时的值",
          "en": "The value when unchecked"
        },
        "type": "string | number | boolean | object",
        "defaultValue": "false"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props })=> Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "事件",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "change",
        "description": {
          "zh": "变化时的回调函数",
          "en": "The callback function that is triggered when the state changes"
        },
        "type": "(e: CheckboxChangeEvent) => void"
      },
      {
        "name": "focus",
        "description": {
          "zh": "获得焦点时的回调",
          "en": "Called when entering the component"
        },
        "type": "function()"
      },
      {
        "name": "blur",
        "description": {
          "zh": "失去焦点时的回调",
          "en": "Called when leaving the component"
        },
        "type": "function()"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "CheckboxGroup",
          "en": "CheckboxGroup"
        },
        "rows": [
          {
            "name": "options",
            "description": {
              "zh": "指定可选项",
              "en": "Specifies options"
            },
            "type": "string[] | number[] | Option[]",
            "defaultValue": "[]"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "整组失效",
              "en": "If disable all checkboxes"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "name",
            "description": {
              "zh": "CheckboxGroup 下所有 input[type=\"checkbox\"] 的 name 属性",
              "en": "The name property of all input[type=\"checkbox\"] children"
            },
            "type": "string"
          },
          {
            "name": "value",
            "description": {
              "zh": "指定选中的选项，支持 v-model:value",
              "en": "Used for setting the currently selected value, support v-model:value"
            },
            "type": "(string | number | boolean)[]",
            "defaultValue": "[]"
          },
          {
            "name": "labelRender",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "(params: { item: CheckboxOptionType, index: number }) => any"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
            },
            "type": "Record<SemanticDOM, CSSProperties> | (info: { props })=> Record<SemanticDOM, CSSProperties>"
          },
          {
            "name": "事件",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "change",
            "description": {
              "zh": "变化时的回调函数",
              "en": "The callback function that is triggered when the state changes"
            },
            "type": "(checkedValue: T[]) => void"
          },
          {
            "name": "插槽",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "labelRender",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "(params: { item: CheckboxOptionType, index: number }) => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "icon",
      "label"
    ]
  },
  "collapse": {
    "subtitle": "折叠面板",
    "description": {
      "zh": "可以折叠/展开的内容区域。",
      "en": "A content area which can be collapsed and expanded."
    },
    "whenToUse": {
      "zh": [
        "对复杂区域进行分组和隐藏，保持页面的整洁。",
        "手风琴 是一种特殊的折叠面板，只允许单个内容区域展开。"
      ],
      "en": [
        "Can be used to group or hide complex regions to keep the page clean.",
        "Accordion is a special kind of Collapse, which allows only one panel to be expanded at a time."
      ]
    },
    "api": [
      {
        "name": "activeKey",
        "description": {
          "zh": "当前激活 tab 面板的 key，支持 v-model:active-key",
          "en": "Key of the active panel, support v-model:active-key"
        },
        "type": "Array<string | number> | string | number",
        "defaultValue": "手风琴模式下为第一个元素"
      },
      {
        "name": "defaultActiveKey",
        "description": {
          "zh": "初始化选中面板的 key",
          "en": "Key of the initial active panel"
        },
        "type": "Array<string | number> | string | number"
      },
      {
        "name": "accordion",
        "description": {
          "zh": "手风琴模式",
          "en": "If true, Collapse renders as Accordion"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "destroyOnHidden",
        "description": {
          "zh": "销毁折叠隐藏的面板",
          "en": "Destroy Inactive Panel"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "rootClass",
        "description": {
          "zh": "根节点 class",
          "en": "Root container class"
        },
        "type": "string"
      },
      {
        "name": "bordered",
        "description": {
          "zh": "带边框风格的折叠面板",
          "en": "Toggles rendering of the border around the collapse block"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "expandIcon",
        "description": {
          "zh": "自定义切换图标",
          "en": "Allow to customize collapse icon"
        },
        "type": "(panelProps: PanelProps) => any"
      },
      {
        "name": "expandIconPlacement",
        "description": {
          "zh": "设置图标位置",
          "en": "Set expand icon placement"
        },
        "type": "start | end",
        "defaultValue": "start"
      },
      {
        "name": "ghost",
        "description": {
          "zh": "使折叠面板透明且无边框",
          "en": "Make the collapse borderless and its background transparent"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "size",
        "description": {
          "zh": "设置折叠面板大小",
          "en": "Set the size of collapse"
        },
        "type": "SizeType",
        "defaultValue": "medium"
      },
      {
        "name": "collapsible",
        "description": {
          "zh": "所有子面板是否可折叠或指定可折叠触发区域",
          "en": "Specify how to trigger Collapse. Either by clicking icon or by clicking any area in header or disable collapse functionality itself"
        },
        "type": "header | icon | disabled"
      },
      {
        "name": "labelRender",
        "description": {
          "zh": "自定义渲染label",
          "en": "-"
        },
        "type": "(params: { item: CollapseItemType, index: number }) => any"
      },
      {
        "name": "contentRender",
        "description": {
          "zh": "自定义渲染内容",
          "en": "-"
        },
        "type": "(params: { item: CollapseItemType, index: number }) => any"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "CollapseClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "CollapseStylesType"
      },
      {
        "name": "items",
        "description": {
          "zh": "折叠项目内容",
          "en": "Collapse items content"
        },
        "type": "CollapseItemType[]"
      },
      {
        "name": "事件",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "change",
        "description": {
          "zh": "切换面板的回调",
          "en": "Callback function executed when active panel is changed"
        },
        "type": "(key: string[]) => void"
      },
      {
        "name": "插槽",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "expandIcon",
        "description": {
          "zh": "自定义切换图标",
          "en": "Allow to customize collapse icon"
        },
        "type": "(panelProps: PanelProps) => any"
      },
      {
        "name": "labelRender",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(params: { item: CollapseItemType, index: number }) => any"
      },
      {
        "name": "contentRender",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(params: { item: CollapseItemType, index: number }) => any"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "CollapsePanel",
          "en": "CollapsePanel"
        },
        "rows": [
          {
            "name": "collapsible",
            "description": {
              "zh": "是否可折叠或指定可折叠触发区域",
              "en": "Specify how to trigger Collapse. Either by clicking icon or by clicking any area in header or disable collapse functionality itself"
            },
            "type": "header | icon | disabled"
          },
          {
            "name": "extra",
            "description": {
              "zh": "自定义渲染每个面板右上角的内容",
              "en": "The extra element in the corner"
            },
            "type": "VueNode"
          },
          {
            "name": "forceRender",
            "description": {
              "zh": "被隐藏时是否渲染 body 区域 DOM 结构",
              "en": "Forced render of content on panel, instead of lazy rendering after clicking on header"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "header",
            "description": {
              "zh": "面板标题",
              "en": "Title of the panel"
            },
            "type": "VueNode"
          },
          {
            "name": "key",
            "description": {
              "zh": "对应 activeKey",
              "en": "Unique key identifying the panel from among its siblings"
            },
            "type": "string | number"
          },
          {
            "name": "showArrow",
            "description": {
              "zh": "是否展示当前面板上的箭头（为 false 时，collapsible 不能设为 icon）",
              "en": "If false, panel will not show arrow icon. If false, collapsible can't be set as icon"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "插槽",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "default",
            "description": {
              "zh": "面板内容",
              "en": "Body area content"
            },
            "type": "VueNode"
          },
          {
            "name": "header",
            "description": {
              "zh": "面板标题",
              "en": "Title of the panel"
            },
            "type": "VueNode"
          },
          {
            "name": "extra",
            "description": {
              "zh": "自定义渲染每个面板右上角的内容",
              "en": "The extra element in the corner"
            },
            "type": "VueNode"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "header",
      "icon",
      "title",
      "body"
    ]
  },
  "color-picker": {
    "subtitle": "颜色选择器",
    "description": {
      "zh": "用于选择颜色。",
      "en": "Used for color selection."
    },
    "whenToUse": {
      "zh": [
        "当用户需要自定义颜色选择的时候使用。"
      ],
      "en": [
        "Used when the user needs to make a customized color selection."
      ]
    },
    "api": [
      {
        "name": "allowClear",
        "description": {
          "zh": "允许清除选择的颜色",
          "en": "Allow clearing color selected"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "arrow",
        "description": {
          "zh": "配置弹出的箭头",
          "en": "Configuration for popup arrow"
        },
        "type": "boolean | { pointAtCenter?: boolean }",
        "defaultValue": "true"
      },
      {
        "name": "autoAdjustOverflow",
        "description": {
          "zh": "弹窗不可见时自动调整位置",
          "en": "Auto adjust placement when popup is invisible"
        },
        "type": "boolean | AdjustOverflow"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "ColorPickerClassNamesType"
      },
      {
        "name": "defaultFormat",
        "description": {
          "zh": "颜色格式默认的值",
          "en": "Default format of color"
        },
        "type": "ColorFormatType",
        "defaultValue": "hex"
      },
      {
        "name": "defaultValue",
        "description": {
          "zh": "颜色默认的值",
          "en": "Default value of color"
        },
        "type": "ColorValueType"
      },
      {
        "name": "destroyOnHidden",
        "description": {
          "zh": "关闭后是否销毁弹窗",
          "en": "Whether destroy dom when close"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "禁用颜色选择器",
          "en": "Disable ColorPicker"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "disabledAlpha",
        "description": {
          "zh": "禁用透明度",
          "en": "Disable Alpha"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "disabledFormat",
        "description": {
          "zh": "禁用选择颜色格式",
          "en": "Disable format of color"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "format",
        "description": {
          "zh": "颜色格式，支持 v-model:format",
          "en": "Format of color, support v-model:format"
        },
        "type": "ColorFormatType"
      },
      {
        "name": "getPopupContainer",
        "description": {
          "zh": "指定弹层挂载的节点",
          "en": "Specify container for popup"
        },
        "type": "(triggerNode: HTMLElement) => HTMLElement"
      },
      {
        "name": "mode",
        "description": {
          "zh": "选择器模式，用于配置单色与渐变",
          "en": "Configure single or gradient color"
        },
        "type": "ModeType | ModeType[]",
        "defaultValue": "single"
      },
      {
        "name": "open",
        "description": {
          "zh": "是否显示弹出窗口，支持 v-model:open",
          "en": "Whether to show popup, support v-model:open"
        },
        "type": "boolean"
      },
      {
        "name": "placement",
        "description": {
          "zh": "弹出窗口的位置",
          "en": "Placement of popup"
        },
        "type": "TriggerPlacement",
        "defaultValue": "bottomLeft"
      },
      {
        "name": "presets",
        "description": {
          "zh": "预设的颜色",
          "en": "Preset colors"
        },
        "type": "PresetsItem[]"
      },
      {
        "name": "panelRender",
        "description": {
          "zh": "自定义渲染面板",
          "en": "Custom Render Panel"
        },
        "type": "(params: { panel: any, extra: { components: { Picker: any, Presets: any } } }) => any"
      },
      {
        "name": "rootClass",
        "description": {
          "zh": "根容器 class",
          "en": "Root container class"
        },
        "type": "string"
      },
      {
        "name": "showText",
        "description": {
          "zh": "显示颜色文本",
          "en": "Show color text"
        },
        "type": "boolean | ((params: { color: Color }) => any)",
        "defaultValue": "false"
      },
      {
        "name": "size",
        "description": {
          "zh": "设置触发器大小",
          "en": "Setting the trigger size"
        },
        "type": "SizeType",
        "defaultValue": "medium"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "ColorPickerStylesType"
      },
      {
        "name": "trigger",
        "description": {
          "zh": "颜色选择器的触发模式",
          "en": "ColorPicker trigger mode"
        },
        "type": "TriggerType",
        "defaultValue": "click"
      },
      {
        "name": "valueFormat",
        "description": {
          "zh": "设置颜色值的输出格式，支持 hex、rgb、hsb。设置后 v-model:value 返回对应格式的字符串。示例：值格式化",
          "en": "Set the output format of color value, supporting hex, rgb, and hsb. After setting, v-model:value returns strings in the selected format. Demo: Value Format"
        },
        "type": "ColorFormatType"
      },
      {
        "name": "value",
        "description": {
          "zh": "颜色的值，支持 v-model:value",
          "en": "Value of color, support v-model:value"
        },
        "type": "ColorValueType"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "颜色变化的回调",
          "en": "Callback when value is changed"
        },
        "type": "(value: Color, css: string) => void"
      },
      {
        "name": "clear",
        "description": {
          "zh": "清除的回调",
          "en": "Called when clear"
        },
        "type": "() => void"
      },
      {
        "name": "changeComplete",
        "description": {
          "zh": "颜色选择完成的回调",
          "en": "Called when color pick ends"
        },
        "type": "(value: Color) => void"
      },
      {
        "name": "openChange",
        "description": {
          "zh": "当 open 被改变时的回调",
          "en": "Callback when open is changed"
        },
        "type": "(open: boolean) => void"
      },
      {
        "name": "formatChange",
        "description": {
          "zh": "颜色格式变化的回调",
          "en": "Callback when format is changed"
        },
        "type": "(format?: ColorFormatType) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "default",
            "description": {
              "zh": "触发器内容",
              "en": "Trigger content"
            },
            "type": "() => any"
          },
          {
            "name": "panelRender",
            "description": {
              "zh": "自定义渲染面板",
              "en": "Custom Render Panel"
            },
            "type": "(params: { panel: any, extra: { components: { Picker: any, Presets: any } } }) => any"
          },
          {
            "name": "showText",
            "description": {
              "zh": "自定义文字渲染",
              "en": "Custom text rendering"
            },
            "type": "(params: { color: Color }) => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "body",
      "content",
      "description",
      "popup.root",
      "popup.container"
    ]
  },
  "config-provider": {
    "subtitle": "全局化配置",
    "description": {
      "zh": "为组件提供统一的全局化配置。",
      "en": "Provide a uniform configuration support for components."
    },
    "whenToUse": {
      "zh": [
        "为应用内组件提供统一配置，例如国际化、方向、尺寸、主题或波纹效果。"
      ],
      "en": [
        "Provide global configuration for components, such as locale, direction, size, theme, or wave effect."
      ]
    },
    "api": [
      {
        "name": "componentDisabled",
        "description": {
          "zh": "设置 antd 组件禁用状态",
          "en": "Config antd component disabled"
        },
        "type": "boolean"
      },
      {
        "name": "componentSize",
        "description": {
          "zh": "设置 antd 组件大小",
          "en": "Config antd component size"
        },
        "type": "small | medium | large"
      },
      {
        "name": "csp",
        "description": {
          "zh": "设置 Content Security Policy 配置",
          "en": "Set Content Security Policy config"
        },
        "type": "CSPConfig"
      },
      {
        "name": "direction",
        "description": {
          "zh": "设置文本展示方向。 示例",
          "en": "Set direction of layout. See demo"
        },
        "type": "ltr | rtl",
        "defaultValue": "ltr"
      },
      {
        "name": "getPopupContainer",
        "description": {
          "zh": "弹出框（Select, Tooltip, Menu 等等）渲染父节点，默认渲染到 body 上。",
          "en": "To set the container of the popup element. The default is to create a div element in body"
        },
        "type": "(trigger?: HTMLElement) => HTMLElement | ShadowRoot",
        "defaultValue": "() => document.body"
      },
      {
        "name": "getTargetContainer",
        "description": {
          "zh": "配置 Affix、Anchor 滚动监听容器。",
          "en": "Config Affix, Anchor scroll target container"
        },
        "type": "() => HTMLElement | Window | ShadowRoot",
        "defaultValue": "() => window"
      },
      {
        "name": "iconPrefixCls",
        "description": {
          "zh": "设置图标统一样式前缀",
          "en": "Set icon prefix className"
        },
        "type": "string",
        "defaultValue": "anticon"
      },
      {
        "name": "locale",
        "description": {
          "zh": "语言包配置，语言包可到 antd/locale 目录下寻找",
          "en": "Language package setting, you can find the packages in antd/locale"
        },
        "type": "Locale"
      },
      {
        "name": "popupMatchSelectWidth",
        "description": {
          "zh": "下拉菜单和选择器同宽。默认将设置 min-width，当值小于选择框宽度时会被忽略。false 时会关闭虚拟滚动",
          "en": "Determine whether the dropdown menu and the select input are the same width. Default set min-width same as input. Will ignore when value less than select width. false will disable virtual scroll"
        },
        "type": "boolean | number"
      },
      {
        "name": "popupOverflow",
        "description": {
          "zh": "Select 类组件弹层展示逻辑，默认为可视区域滚动，可配置成滚动区域滚动",
          "en": "Select like component popup logic. Can set to show in viewport or follow window scroll"
        },
        "type": "viewport | scroll",
        "defaultValue": "viewport"
      },
      {
        "name": "prefixCls",
        "description": {
          "zh": "设置统一样式前缀",
          "en": "Set prefix className"
        },
        "type": "string",
        "defaultValue": "ant"
      },
      {
        "name": "renderEmpty",
        "description": {
          "zh": "自定义组件空状态。参考 空状态",
          "en": "Set empty content of components. Ref Empty"
        },
        "type": "(componentName?: string) => VueNode"
      },
      {
        "name": "theme",
        "description": {
          "zh": "设置主题，参考 定制主题",
          "en": "Set theme, ref Customize Theme"
        },
        "type": "ThemeConfig"
      },
      {
        "name": "variant",
        "description": {
          "zh": "设置全局输入组件形态变体",
          "en": "Set variant of data entry components"
        },
        "type": "outlined | filled | borderless | underlined"
      },
      {
        "name": "virtual",
        "description": {
          "zh": "设置 false 时关闭虚拟滚动",
          "en": "Disable virtual scroll when set to false"
        },
        "type": "boolean"
      },
      {
        "name": "warning",
        "description": {
          "zh": "设置警告等级，strict 为 false 时会将废弃相关信息聚合为单条信息",
          "en": "Config warning level, when strict is false, it will aggregate deprecated information into a single message"
        },
        "type": "WarningContextProps"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "renderEmpty",
            "description": {
              "zh": "自定义组件空状态。参考 空状态",
              "en": "Set empty content of components. Ref Empty"
            },
            "type": "(componentName?: string) => any"
          }
        ]
      },
      {
        "title": {
          "zh": "useConfig()",
          "en": "useConfig()"
        },
        "rows": [
          {
            "name": "componentDisabled",
            "description": {
              "zh": "antd 组件禁用状态",
              "en": "antd component disabled state"
            },
            "type": "Ref<boolean>",
            "defaultValue": "false"
          },
          {
            "name": "componentSize",
            "description": {
              "zh": "antd 组件大小状态",
              "en": "antd component size state"
            },
            "type": "Ref<small | medium | large | undefined>",
            "defaultValue": "undefined"
          }
        ]
      }
    ],
    "semanticNames": []
  },
  "date-picker": {
    "subtitle": "日期选择框",
    "description": {
      "zh": "输入或选择日期的控件。",
      "en": "To select or input a date."
    },
    "whenToUse": {
      "zh": [
        "当用户需要输入一个日期，可以点击标准输入框，弹出日期面板进行选择。"
      ],
      "en": [
        "By clicking the input box, you can select a date from a popup calendar."
      ]
    },
    "api": [
      {
        "name": "allowClear",
        "description": {
          "zh": "是否显示清除按钮",
          "en": "Whether to show a clear button"
        },
        "type": "boolean | AllowClearConfig",
        "defaultValue": "true"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
      },
      {
        "name": "dateRender",
        "description": {
          "zh": "自定义日期单元格的内容，已弃用，请使用 cellRender 替代",
          "en": "Custom rendering function for date cells, Deprecated. Please use cellRender instead."
        },
        "type": "function(currentDate: dayjs, today: dayjs) => VueNode"
      },
      {
        "name": "cellRender",
        "description": {
          "zh": "自定义单元格的内容",
          "en": "Custom rendering function for picker cells"
        },
        "type": "(current: dayjs, info: { originNode: VueNode, today: DateType, range?: 'start' | 'end', type: PanelMode, locale?: Locale, subType?: 'hour' | 'minute' | 'second' | 'meridiem' }) => VueNode"
      },
      {
        "name": "components",
        "description": {
          "zh": "自定义面板、输入框和底部按钮。自定义面板组件请设置 inheritAttrs: false，否则 DatePicker 注入的 prefixCls 等会透传到根节点，导致子组件（如 Flex）以错误前缀生成样式并破坏面板布局",
          "en": "Custom panels, input, and footer buttons. A custom panel component should set inheritAttrs: false; otherwise the picker-injected props (e.g. prefixCls) fall through to its root node, causing child components (such as Flex) to emit styles under the wrong prefix and break the panel layout"
        },
        "type": "Components"
      },
      {
        "name": "defaultOpen",
        "description": {
          "zh": "是否默认展开控制弹层",
          "en": "Initial open state of picker"
        },
        "type": "boolean"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "禁用",
          "en": "Determine whether the DatePicker is disabled"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "disabledDate",
        "description": {
          "zh": "不可选择的日期",
          "en": "Specify the date that cannot be selected"
        },
        "type": "(currentDate: dayjs, info: { from?: dayjs, type: Picker }) => boolean"
      },
      {
        "name": "format",
        "description": {
          "zh": "设置日期格式，为数组时支持多格式匹配，展示以第一个为准。配置参考 dayjs#format。示例：自定义格式",
          "en": "To set the date format, support multi-format matching when it is an array, display the first one shall prevail. refer to dayjs#format. for example: Custom Format"
        },
        "type": "formatType",
        "defaultValue": "@rc-component/picker"
      },
      {
        "name": "valueFormat",
        "description": {
          "zh": "设置绑定值的格式。设置后 value、defaultValue、v-model:value 可使用格式化字符串，change 返回同格式字符串。示例：值格式化",
          "en": "Set the binding value format. After setting, value, defaultValue, and v-model:value can use formatted strings, and change returns strings in the same format. Demo: Value Format"
        },
        "type": "string"
      },
      {
        "name": "order",
        "description": {
          "zh": "多选、范围时是否自动排序",
          "en": "Auto order date when multiple or range selection"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "~~popupClassName~~",
        "description": {
          "zh": "额外的弹出日历 className，使用 classes.popup.root 替代",
          "en": "To customize the className of the popup calendar, use classes.popup.root instead"
        },
        "type": "string"
      },
      {
        "name": "preserveInvalidOnBlur",
        "description": {
          "zh": "失去焦点是否要清空输入框内无效内容",
          "en": "Not clean input on blur even when the typing is invalidate"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "getPopupContainer",
        "description": {
          "zh": "定义浮层的容器，默认为 body 上新建 div",
          "en": "To set the container of the floating layer, while the default is to create a div element in body"
        },
        "type": "function(trigger)"
      },
      {
        "name": "autoComplete",
        "description": {
          "zh": "输入框的原生 autocomplete 属性，模板中也可写作 autocomplete",
          "en": "Native autocomplete attribute of the input, can also be written as autocomplete in templates"
        },
        "type": "string",
        "defaultValue": "off"
      },
      {
        "name": "inputReadOnly",
        "description": {
          "zh": "设置输入框为只读（避免在移动设备上打开虚拟键盘）",
          "en": "Set the readonly attribute of the input tag (avoids virtual keyboard on touch devices)"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "locale",
        "description": {
          "zh": "国际化配置",
          "en": "Localization configuration"
        },
        "type": "object",
        "defaultValue": "默认配置"
      },
      {
        "name": "minDate",
        "description": {
          "zh": "最小日期，同样会限制面板的切换范围",
          "en": "The minimum date, which also limits the range of panel switching"
        },
        "type": "dayjs"
      },
      {
        "name": "maxDate",
        "description": {
          "zh": "最大日期，同样会限制面板的切换范围",
          "en": "The maximum date, which also limits the range of panel switching"
        },
        "type": "dayjs"
      },
      {
        "name": "mode",
        "description": {
          "zh": "日期面板的状态（设置后无法选择年份/月份？）",
          "en": "The picker panel mode（ Cannot select year or month anymore? )"
        },
        "type": "time | date | month | year | decade"
      },
      {
        "name": "needConfirm",
        "description": {
          "zh": "是否需要确认按钮，为 false 时失去焦点即代表选择。当设置 multiple 时默认为 false",
          "en": "Need click confirm button to trigger value change. Default false when multiple"
        },
        "type": "boolean"
      },
      {
        "name": "nextIcon",
        "description": {
          "zh": "自定义下一个图标",
          "en": "The custom next icon"
        },
        "type": "VueNode"
      },
      {
        "name": "open",
        "description": {
          "zh": "控制弹层是否展开",
          "en": "The open state of picker"
        },
        "type": "boolean"
      },
      {
        "name": "panelRender",
        "description": {
          "zh": "自定义渲染面板",
          "en": "Customize panel render"
        },
        "type": "(panelNode) => VueNode"
      },
      {
        "name": "picker",
        "description": {
          "zh": "设置选择器类型",
          "en": "Set picker type"
        },
        "type": "date | week | month | quarter | year",
        "defaultValue": "date"
      },
      {
        "name": "placeholder",
        "description": {
          "zh": "输入框提示文字",
          "en": "The placeholder of date input"
        },
        "type": "string | [string, string]"
      },
      {
        "name": "placement",
        "description": {
          "zh": "选择框弹出的位置",
          "en": "The position where the selection box pops up"
        },
        "type": "bottomLeft bottomRight topLeft topRight",
        "defaultValue": "bottomLeft"
      },
      {
        "name": "~~popupStyle~~",
        "description": {
          "zh": "额外的弹出日历样式，使用 styles.popup.root 替代",
          "en": "To customize the style of the popup calendar, use styles.popup.root instead"
        },
        "type": "CSSProperties",
        "defaultValue": "{}"
      },
      {
        "name": "prefix",
        "description": {
          "zh": "自定义前缀",
          "en": "The custom prefix"
        },
        "type": "VueNode"
      },
      {
        "name": "presets",
        "description": {
          "zh": "预设时间范围快捷选择, value 支持函数返回值",
          "en": "The preset ranges for quick selection, The preset value supports callback functions."
        },
        "type": "{ label: VueNode, value: Dayjs | (() => Dayjs) }[]"
      },
      {
        "name": "prevIcon",
        "description": {
          "zh": "自定义上一个图标",
          "en": "The custom prev icon"
        },
        "type": "VueNode"
      },
      {
        "name": "previewValue",
        "description": {
          "zh": "当用户选择日期悬停选项时，输入字段的值会发生临时更改",
          "en": "When the user selects the date hover option, the value of the input field undergoes a temporary change"
        },
        "type": "false | hover",
        "defaultValue": "hover"
      },
      {
        "name": "size",
        "description": {
          "zh": "输入框大小，large 高度为 40px，small 为 24px，默认是 32px",
          "en": "To determine the size of the input box, the height of large and small, are 40px and 24px respectively, while default size is 32px"
        },
        "type": "large | medium | small"
      },
      {
        "name": "status",
        "description": {
          "zh": "设置校验状态",
          "en": "Set validation status"
        },
        "type": "'error' | 'warning'"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props })=> Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "suffix",
        "description": {
          "zh": "自定义后缀",
          "en": "The custom suffix"
        },
        "type": "VueNode"
      },
      {
        "name": "~~suffixIcon~~",
        "description": {
          "zh": "自定义的选择框后缀图标，请使用 suffix 替代",
          "en": "The custom suffix icon, please use suffix instead"
        },
        "type": "VueNode"
      },
      {
        "name": "superNextIcon",
        "description": {
          "zh": "自定义 >> 切换图标",
          "en": "The custom super next icon"
        },
        "type": "VueNode"
      },
      {
        "name": "superPrevIcon",
        "description": {
          "zh": "自定义 << 切换图标",
          "en": "The custom super prev icon"
        },
        "type": "VueNode"
      },
      {
        "name": "clearIcon",
        "description": {
          "zh": "（仅支持全局配置）自定义清除图标",
          "en": "(Only supports global configuration) Custom clear icon"
        },
        "type": "VueNode"
      },
      {
        "name": "variant",
        "description": {
          "zh": "形态变体",
          "en": "Variants of picker"
        },
        "type": "outlined | borderless | filled | underlined",
        "defaultValue": "outlined"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "时间发生变化的回调",
          "en": "Callback function, can be executed when the selected time is changing"
        },
        "type": "(date: Dayjs | Dayjs[] | null, dateString: string | string[] | null) => void"
      },
      {
        "name": "calendarChange",
        "description": {
          "zh": "待选日期发生变化的回调。支持 info 参数",
          "en": "Callback function, can be executed when the start time or the end time of the range is changing. The info argument is available."
        },
        "type": "(dates: [Dayjs, Dayjs], dateStrings: [string, string], info: { range: 'start' | 'end' }) => void"
      },
      {
        "name": "panelChange",
        "description": {
          "zh": "日历面板切换的回调",
          "en": "Callback when picker panel mode is changed"
        },
        "type": "(value: Dayjs, mode: PickerMode) => void"
      },
      {
        "name": "openChange",
        "description": {
          "zh": "弹出日历和关闭日历的回调",
          "en": "Callback function, can be executed whether the popup calendar is popped up or closed"
        },
        "type": "(open: boolean) => void"
      },
      {
        "name": "ok",
        "description": {
          "zh": "点击确定按钮的回调",
          "en": "Callback when click ok button"
        },
        "type": "(date: Dayjs | Dayjs[]) => void"
      },
      {
        "name": "clear",
        "description": {
          "zh": "点击清除按钮的回调",
          "en": "Callback when click clear button"
        },
        "type": "() => void"
      },
      {
        "name": "select",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(date: Dayjs) => void"
      },
      {
        "name": "focus",
        "description": {
          "zh": "聚焦时回调",
          "en": "Trigger when get focus"
        },
        "type": "(event: FocusEvent, info: { range: 'start' | 'end' }) => void"
      },
      {
        "name": "blur",
        "description": {
          "zh": "失焦时回调",
          "en": "Trigger when lose focus"
        },
        "type": "(event: FocusEvent, info: { range: 'start' | 'end' }) => void"
      },
      {
        "name": "keydown",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(event: KeyboardEvent, preventDefault: VoidFunction) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "Components",
          "en": "Components"
        },
        "rows": [
          {
            "name": "nowButton",
            "description": {
              "zh": "自定义“今天／此刻”按钮",
              "en": "Custom Today/Now button"
            },
            "type": "Component | string",
            "defaultValue": "button"
          },
          {
            "name": "okButton",
            "description": {
              "zh": "自定义确认按钮",
              "en": "Custom confirmation button"
            },
            "type": "Component | string",
            "defaultValue": "小号主按钮"
          }
        ]
      },
      {
        "title": {
          "zh": "AllowClearConfig",
          "en": "AllowClearConfig"
        },
        "rows": [
          {
            "name": "clearIcon",
            "description": {
              "zh": "自定义清除图标",
              "en": "Custom clear icon"
            },
            "type": "VueNode"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "true 时等同于 allowClear: false",
              "en": "When true, equivalent to allowClear: false"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "label",
            "description": {
              "zh": "清除按钮的无障碍名称",
              "en": "Accessible name of the clear button"
            },
            "type": "string",
            "defaultValue": "组件的本地化文案"
          },
          {
            "name": "tabIndex",
            "description": {
              "zh": "清除按钮的 Tab 键顺序。-1 表示不参与 Tab 键导航",
              "en": "Tab order of the clear button. -1 excludes it from Tab navigation"
            },
            "type": "number",
            "defaultValue": "0"
          }
        ]
      },
      {
        "title": {
          "zh": "共同的方法",
          "en": "Common Methods"
        },
        "rows": [
          {
            "name": "blur()",
            "description": {
              "zh": "移除焦点",
              "en": "Remove focus"
            },
            "type": "-"
          },
          {
            "name": "focus()",
            "description": {
              "zh": "获取焦点",
              "en": "Get focus"
            },
            "type": "-"
          },
          {
            "name": "nativeElement",
            "description": {
              "zh": "返回 DatePicker 的 DOM 节点",
              "en": "Returns the DOM node of the DatePicker"
            },
            "type": "-"
          }
        ]
      },
      {
        "title": {
          "zh": "DatePicker",
          "en": "DatePicker"
        },
        "rows": [
          {
            "name": "defaultPickerValue",
            "description": {
              "zh": "默认面板日期，每次面板打开时会被重置到该日期",
              "en": "Default panel date, will be reset when panel open"
            },
            "type": "dayjs"
          },
          {
            "name": "defaultValue",
            "description": {
              "zh": "默认日期，如果开始时间或结束时间为 null 或者 undefined，日期范围将是一个开区间",
              "en": "To set default date, if start time or end time is null or undefined, the date range will be an open interval"
            },
            "type": "dayjs"
          },
          {
            "name": "disabledTime",
            "description": {
              "zh": "不可选择的时间",
              "en": "To specify the time that cannot be selected"
            },
            "type": "function(date)"
          },
          {
            "name": "format",
            "description": {
              "zh": "展示的日期格式，配置参考 dayjs#format。",
              "en": "To set the date format. refer to dayjs#format"
            },
            "type": "formatType",
            "defaultValue": "YYYY-MM-DD"
          },
          {
            "name": "multiple",
            "description": {
              "zh": "是否为多选，不支持 showTime",
              "en": "Enable multiple selection. Not support showTime"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "pickerValue",
            "description": {
              "zh": "面板日期，可以用于受控切换面板所在日期。配合 onPanelChange 使用。",
              "en": "Panel date. Used for controlled switching of panel date. Work with onPanelChange"
            },
            "type": "dayjs"
          },
          {
            "name": "renderExtraFooter",
            "description": {
              "zh": "在面板中添加额外的页脚",
              "en": "Render extra footer in panel"
            },
            "type": "(mode) => VueNode"
          },
          {
            "name": "showNow",
            "description": {
              "zh": "显示当前日期时间的快捷选择",
              "en": "Show the fast access of current datetime"
            },
            "type": "boolean"
          },
          {
            "name": "showTime",
            "description": {
              "zh": "增加时间选择功能",
              "en": "To provide an additional time selection"
            },
            "type": "Object | boolean",
            "defaultValue": "TimePicker Options"
          },
          {
            "name": "~~showTime.defaultValue~~",
            "description": {
              "zh": "请使用 showTime.defaultOpenValue",
              "en": "Use showTime.defaultOpenValue instead"
            },
            "type": "dayjs",
            "defaultValue": "dayjs()"
          },
          {
            "name": "showTime.defaultOpenValue",
            "description": {
              "zh": "设置用户选择日期时默认的时分秒，例子",
              "en": "To set default time of selected date, demo"
            },
            "type": "dayjs",
            "defaultValue": "dayjs()"
          },
          {
            "name": "showWeek",
            "description": {
              "zh": "DatePicker 下展示当前周",
              "en": "Show week info when in DatePicker"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "value",
            "description": {
              "zh": "日期，支持 v-model:value",
              "en": "To set date, support v-model:value"
            },
            "type": "dayjs"
          }
        ]
      },
      {
        "title": {
          "zh": "DatePicker[picker=year]",
          "en": "DatePicker[picker=year]"
        },
        "rows": [
          {
            "name": "defaultValue",
            "description": {
              "zh": "默认日期",
              "en": "To set default date"
            },
            "type": "dayjs"
          },
          {
            "name": "format",
            "description": {
              "zh": "展示的日期格式，配置参考 dayjs#format。",
              "en": "To set the date format. refer to dayjs#format"
            },
            "type": "formatType",
            "defaultValue": "YYYY"
          },
          {
            "name": "multiple",
            "description": {
              "zh": "是否为多选",
              "en": "Enable multiple selection"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "renderExtraFooter",
            "description": {
              "zh": "在面板中添加额外的页脚",
              "en": "Render extra footer in panel"
            },
            "type": "() => VueNode"
          },
          {
            "name": "value",
            "description": {
              "zh": "日期，支持 v-model:value",
              "en": "To set date, support v-model:value"
            },
            "type": "dayjs"
          }
        ]
      },
      {
        "title": {
          "zh": "DatePicker[picker=quarter]",
          "en": "DatePicker[picker=quarter]"
        },
        "rows": [
          {
            "name": "defaultValue",
            "description": {
              "zh": "默认日期",
              "en": "To set default date"
            },
            "type": "dayjs"
          },
          {
            "name": "format",
            "description": {
              "zh": "展示的日期格式，配置参考 dayjs#format。",
              "en": "To set the date format. refer to dayjs#format"
            },
            "type": "formatType",
            "defaultValue": "YYYY-QQ"
          },
          {
            "name": "multiple",
            "description": {
              "zh": "是否为多选",
              "en": "Enable multiple selection"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "renderExtraFooter",
            "description": {
              "zh": "在面板中添加额外的页脚",
              "en": "Render extra footer in panel"
            },
            "type": "() => VueNode"
          },
          {
            "name": "value",
            "description": {
              "zh": "日期，支持 v-model:value",
              "en": "To set date, support v-model:value"
            },
            "type": "dayjs"
          }
        ]
      },
      {
        "title": {
          "zh": "DatePicker[picker=month]",
          "en": "DatePicker[picker=month]"
        },
        "rows": [
          {
            "name": "defaultValue",
            "description": {
              "zh": "默认日期",
              "en": "To set default date"
            },
            "type": "dayjs"
          },
          {
            "name": "format",
            "description": {
              "zh": "展示的日期格式，配置参考 dayjs#format。",
              "en": "To set the date format. refer to dayjs#format"
            },
            "type": "formatType",
            "defaultValue": "YYYY-MM"
          },
          {
            "name": "multiple",
            "description": {
              "zh": "是否为多选",
              "en": "Enable multiple selection"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "renderExtraFooter",
            "description": {
              "zh": "在面板中添加额外的页脚",
              "en": "Render extra footer in panel"
            },
            "type": "() => VueNode"
          },
          {
            "name": "value",
            "description": {
              "zh": "日期，支持 v-model:value",
              "en": "To set date, support v-model:value"
            },
            "type": "dayjs"
          }
        ]
      },
      {
        "title": {
          "zh": "DatePicker[picker=week]",
          "en": "DatePicker[picker=week]"
        },
        "rows": [
          {
            "name": "defaultValue",
            "description": {
              "zh": "默认日期",
              "en": "To set default date"
            },
            "type": "dayjs"
          },
          {
            "name": "format",
            "description": {
              "zh": "展示的日期格式，配置参考 dayjs#format。",
              "en": "To set the date format. refer to dayjs#format"
            },
            "type": "formatType",
            "defaultValue": "YYYY-wo"
          },
          {
            "name": "multiple",
            "description": {
              "zh": "是否为多选",
              "en": "Enable multiple selection"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "renderExtraFooter",
            "description": {
              "zh": "在面板中添加额外的页脚",
              "en": "Render extra footer in panel"
            },
            "type": "(mode) => VueNode"
          },
          {
            "name": "value",
            "description": {
              "zh": "日期，支持 v-model:value",
              "en": "To set date, support v-model:value"
            },
            "type": "dayjs"
          },
          {
            "name": "showWeek",
            "description": {
              "zh": "DatePicker 下展示当前周",
              "en": "Show week info when in DatePicker"
            },
            "type": "boolean",
            "defaultValue": "true"
          }
        ]
      },
      {
        "title": {
          "zh": "RangePicker",
          "en": "RangePicker"
        },
        "rows": [
          {
            "name": "allowEmpty",
            "description": {
              "zh": "允许起始项部分为空",
              "en": "Allow start or end input leave empty"
            },
            "type": "[boolean, boolean]",
            "defaultValue": "[false, false]"
          },
          {
            "name": "cellRender",
            "description": {
              "zh": "自定义单元格的内容",
              "en": "Custom rendering function for picker cells"
            },
            "type": "(current: dayjs, info: { originNode: VueNode, today: DateType, range?: 'start' | 'end', type: PanelMode, locale?: Locale, subType?: 'hour' | 'minute' | 'second' | 'meridiem' }) => VueNode"
          },
          {
            "name": "dateRender",
            "description": {
              "zh": "自定义日期单元格的内容，已弃用，请使用 cellRender 替代",
              "en": "Custom rendering function for date cells, Deprecated. Please use cellRender instead."
            },
            "type": "function(currentDate: dayjs, today: dayjs) => VueNode"
          },
          {
            "name": "defaultPickerValue",
            "description": {
              "zh": "默认面板日期，每次面板打开时会被重置到该日期",
              "en": "Default panel date, will be reset when panel open"
            },
            "type": "dayjs[]"
          },
          {
            "name": "defaultValue",
            "description": {
              "zh": "默认日期",
              "en": "To set default date"
            },
            "type": "dayjs[]"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "禁用起始项",
              "en": "If disable start or end"
            },
            "type": "[boolean, boolean]"
          },
          {
            "name": "disabledTime",
            "description": {
              "zh": "不可选择的时间",
              "en": "To specify the time that cannot be selected"
            },
            "type": "function(date: dayjs, partial: start | end, info: { from?: dayjs })"
          },
          {
            "name": "format",
            "description": {
              "zh": "展示的日期格式，配置参考 dayjs#format。",
              "en": "To set the date format. refer to dayjs#format"
            },
            "type": "formatType",
            "defaultValue": "YYYY-MM-DD HH:mm:ss"
          },
          {
            "name": "id",
            "description": {
              "zh": "设置输入框 id 属性。",
              "en": "Config input ids"
            },
            "type": "{ start?: string, end?: string }"
          },
          {
            "name": "pickerValue",
            "description": {
              "zh": "面板日期，可以用于受控切换面板所在日期。配合 onPanelChange 使用。",
              "en": "Panel date. Used for controlled switching of panel date. Work with onPanelChange"
            },
            "type": "dayjs[]"
          },
          {
            "name": "presets",
            "description": {
              "zh": "预设时间范围快捷选择，value 支持函数返回值",
              "en": "The preset ranges for quick selection, The preset value supports callback functions."
            },
            "type": "{ label: VueNode, value: (Dayjs | (() => Dayjs))[] }[]"
          },
          {
            "name": "renderExtraFooter",
            "description": {
              "zh": "在面板中添加额外的页脚",
              "en": "Render extra footer in panel"
            },
            "type": "() => VueNode"
          },
          {
            "name": "separator",
            "description": {
              "zh": "设置分隔符",
              "en": "Set separator between inputs"
            },
            "type": "VueNode",
            "defaultValue": "<SwapRightOutlined />"
          },
          {
            "name": "showTime",
            "description": {
              "zh": "增加时间选择功能",
              "en": "To provide an additional time selection"
            },
            "type": "Object|boolean",
            "defaultValue": "TimePicker Options"
          },
          {
            "name": "~~showTime.defaultValue~~",
            "description": {
              "zh": "请使用 showTime.defaultOpenValue",
              "en": "Use showTime.defaultOpenValue instead"
            },
            "type": "dayjs[]",
            "defaultValue": "[dayjs(), dayjs()]"
          },
          {
            "name": "showTime.defaultOpenValue",
            "description": {
              "zh": "设置用户选择日期时默认的时分秒，例子",
              "en": "To set default time of selected date, demo"
            },
            "type": "dayjs[]",
            "defaultValue": "[dayjs(), dayjs()]"
          },
          {
            "name": "value",
            "description": {
              "zh": "日期，支持 v-model:value",
              "en": "To set date, support v-model:value"
            },
            "type": "dayjs[]"
          },
          {
            "name": "Array<Generic",
            "description": {
              "zh": "GenericFn>",
              "en": "GenericFn>"
            },
            "type": "-"
          }
        ]
      },
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "prefix",
            "description": {
              "zh": "自定义前缀",
              "en": "The custom prefix"
            },
            "type": "() => any"
          },
          {
            "name": "suffix",
            "description": {
              "zh": "自定义后缀",
              "en": "The custom suffix"
            },
            "type": "() => any"
          },
          {
            "name": "~~suffixIcon~~",
            "description": {
              "zh": "自定义的选择框后缀图标，请使用 suffix 替代",
              "en": "The custom suffix icon, please use suffix instead"
            },
            "type": "() => any"
          },
          {
            "name": "renderExtraFooter",
            "description": {
              "zh": "在面板中添加额外的页脚",
              "en": "Render extra footer in panel"
            },
            "type": "(mode: PickerMode) => any"
          },
          {
            "name": "panelRender",
            "description": {
              "zh": "自定义渲染面板",
              "en": "Customize panel render"
            },
            "type": "(originPanel: VueNode) => any"
          },
          {
            "name": "inputRender",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "(props: Record<string, any>) => any"
          },
          {
            "name": "cellRender",
            "description": {
              "zh": "自定义单元格的内容",
              "en": "Custom rendering function for picker cells"
            },
            "type": "(ctx: { current: AnyObject, info: any }) => any"
          },
          {
            "name": "dateRender",
            "description": {
              "zh": "自定义日期单元格的内容，已弃用，请使用 cellRender 替代",
              "en": "Custom rendering function for date cells, Deprecated. Please use cellRender instead."
            },
            "type": "(ctx: { date: AnyObject, today: AnyObject }) => any"
          },
          {
            "name": "monthCellRender",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "(ctx: { date: AnyObject, locale: any }) => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "prefix",
      "input",
      "suffix",
      "popup.root",
      "popup.container",
      "popup.header",
      "popup.body",
      "popup.content",
      "popup.item",
      "popup.footer"
    ]
  },
  "descriptions": {
    "subtitle": "描述列表",
    "description": {
      "zh": "展示多个只读字段的组合。",
      "en": "Display multiple read-only fields in a group."
    },
    "whenToUse": {
      "zh": [
        "常见于详情页的信息展示。"
      ],
      "en": [
        "Commonly displayed on the details page."
      ]
    },
    "api": [
      {
        "name": "bordered",
        "description": {
          "zh": "是否展示边框",
          "en": "Whether to display the border"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "size",
        "description": {
          "zh": "设置列表的大小。可以设置为 medium 、small, 或不填（只有设置 bordered={true} 生效）",
          "en": "Set the size of the list. Can be set to medium,small, or not filled"
        },
        "type": "large | medium | small",
        "defaultValue": "large"
      },
      {
        "name": "title",
        "description": {
          "zh": "描述列表的标题，显示在最顶部",
          "en": "The title of the description list, placed at the top"
        },
        "type": "VueNode"
      },
      {
        "name": "extra",
        "description": {
          "zh": "描述列表的操作区域，显示在右上方",
          "en": "The action area of the description list, placed at the top-right"
        },
        "type": "VueNode"
      },
      {
        "name": "labelRender",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "RenderDescriptionsItem"
      },
      {
        "name": "contentRender",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "RenderDescriptionsItem"
      },
      {
        "name": "column",
        "description": {
          "zh": "一行的 DescriptionItems 数量，可以写成数字或支持响应式的对象写法 { xs: 8, sm: 16, md: 24}",
          "en": "The number of DescriptionItems in a row, could be a number or a responsive object like { xs: 8, sm: 16, md: 24}"
        },
        "type": "number | Partial<Record<Breakpoint, number>>",
        "defaultValue": "{xxxl: 4,xxl: 3,xl: 3,lg: 3,md: 3,sm: 2,xs: 1}"
      },
      {
        "name": "layout",
        "description": {
          "zh": "描述布局",
          "en": "Define description layout"
        },
        "type": "'horizontal' | 'vertical'",
        "defaultValue": "horizontal"
      },
      {
        "name": "colon",
        "description": {
          "zh": "配置 Descriptions.Item 的 colon 的默认值。表示是否显示 label 后面的冒号",
          "en": "Change default props colon value of Descriptions.Item. Indicates whether the colon after the label is displayed"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "DescriptionsStylesType"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "DescriptionsClassNamesType"
      },
      {
        "name": "items",
        "description": {
          "zh": "描述列表项内容",
          "en": "Describe the contents of the list item"
        },
        "type": "DescriptionsItemType[]"
      },
      {
        "name": "id",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "string"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "title",
            "description": {
              "zh": "描述列表的标题，显示在最顶部",
              "en": "The title of the description list, placed at the top"
            },
            "type": "() => any"
          },
          {
            "name": "extra",
            "description": {
              "zh": "描述列表的操作区域，显示在右上方",
              "en": "The action area of the description list, placed at the top-right"
            },
            "type": "() => any"
          },
          {
            "name": "labelRender",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "RenderDescriptionsItem"
          },
          {
            "name": "contentRender",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "RenderDescriptionsItem"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "header",
      "title",
      "extra",
      "label",
      "content"
    ]
  },
  "divider": {
    "subtitle": "分割线",
    "description": {
      "zh": "区隔内容的分割线。",
      "en": "A divider line separates different content."
    },
    "whenToUse": {
      "zh": [
        "对不同章节的文本段落进行分割。",
        "对行内文字/链接进行分割，例如表格的操作列。"
      ],
      "en": [
        "Divide sections of an article.",
        "Divide inline text and links such as the operation column of table."
      ]
    },
    "api": [
      {
        "name": "dashed",
        "description": {
          "zh": "是否虚线",
          "en": "Whether line is dashed"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "orientation",
        "description": {
          "zh": "水平或垂直类型",
          "en": "Whether line is horizontal or vertical"
        },
        "type": "horizontal | vertical",
        "defaultValue": "horizontal"
      },
      {
        "name": "plain",
        "description": {
          "zh": "文字是否显示为普通正文样式",
          "en": "Divider text show as plain style"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "size",
        "description": {
          "zh": "间距大小，仅对水平布局有效",
          "en": "The size of divider. Only valid for horizontal layout"
        },
        "type": "small | medium | large"
      },
      {
        "name": "titlePlacement",
        "description": {
          "zh": "分割线标题的位置",
          "en": "The position of title inside divider"
        },
        "type": "start | end | center",
        "defaultValue": "center"
      },
      {
        "name": "variant",
        "description": {
          "zh": "分割线是虚线、点线还是实线",
          "en": "Whether line is dashed, dotted or solid"
        },
        "type": "dashed | dotted | solid",
        "defaultValue": "solid"
      },
      {
        "name": "vertical",
        "description": {
          "zh": "是否垂直，和 orientation 同时配置以 orientation 优先",
          "en": "Orientation, Simultaneously configure with orientation and prioritize orientation"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
      }
    ],
    "semanticNames": [
      "root",
      "rail",
      "content"
    ]
  },
  "drawer": {
    "subtitle": "抽屉",
    "description": {
      "zh": "屏幕边缘滑出的浮层面板。",
      "en": "A panel that slides out from the edge of the screen."
    },
    "whenToUse": {
      "zh": [
        "需要表单编辑或创建信息时使用。",
        "处理子任务时使用，避免跳转页面。",
        "同一表单需要在多个位置复用时使用。"
      ],
      "en": [
        "Use a Form to create or edit a set of information.",
        "Processing subtasks. When subtasks are too heavy for a Popover and we still want to keep the subtasks in the context of the main task, Drawer comes very handy.",
        "When the same Form is needed in multiple places."
      ]
    },
    "api": [
      {
        "name": "afterOpenChange",
        "description": {
          "zh": "切换抽屉时动画结束后的回调",
          "en": "Callback after the animation ends when switching drawers"
        },
        "type": "(open: boolean) => void"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义 Drawer 组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the Drawer component. Supports object or function."
        },
        "type": "DrawerClassNamesType"
      },
      {
        "name": "closable",
        "description": {
          "zh": "是否展示关闭按钮，可通过 placement 设置位置",
          "en": "Whether to show a close button. The position can be configured with placement"
        },
        "type": "boolean | { closeIcon?: VueNode, disabled?: boolean, placement?: 'start' | 'end' }",
        "defaultValue": "true"
      },
      {
        "name": "closeIcon",
        "description": {
          "zh": "自定义关闭图标",
          "en": "Custom close icon"
        },
        "type": "VueNode"
      },
      {
        "name": "defaultSize",
        "description": {
          "zh": "未设置 size 时抽屉的初始尺寸（宽度或高度，取决于 placement）",
          "en": "Initial drawer size when size is not set (width or height depending on placement)"
        },
        "type": "number | string",
        "defaultValue": "378"
      },
      {
        "name": "~~destroyOnClose~~",
        "description": {
          "zh": "关闭时销毁 Drawer 里的子元素，请使用 destroyOnHidden 替代",
          "en": "Whether to unmount child components on closing drawer or not, please use destroyOnHidden instead"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "destroyOnHidden",
        "description": {
          "zh": "关闭时销毁 Drawer 里的子元素",
          "en": "Whether to unmount child components on closing drawer or not"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "extra",
        "description": {
          "zh": "右上角额外操作区域",
          "en": "Extra actions area at corner"
        },
        "type": "VueNode"
      },
      {
        "name": "footer",
        "description": {
          "zh": "抽屉底部",
          "en": "The footer for Drawer"
        },
        "type": "VueNode"
      },
      {
        "name": "forceRender",
        "description": {
          "zh": "强制预渲染 Drawer",
          "en": "Pre-render Drawer component forcibly"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "getContainer",
        "description": {
          "zh": "指定 Drawer 挂载的节点，false 为挂载在当前位置",
          "en": "Mounted node and display window for Drawer"
        },
        "type": "string | HTMLElement | (() => HTMLElement) | false",
        "defaultValue": "document.body"
      },
      {
        "name": "keyboard",
        "description": {
          "zh": "是否支持键盘 esc 关闭",
          "en": "Whether support press esc to close"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "loading",
        "description": {
          "zh": "显示 Skeleton",
          "en": "Show the Skeleton"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "mask",
        "description": {
          "zh": "遮罩效果",
          "en": "Mask effect"
        },
        "type": "MaskType",
        "defaultValue": "true"
      },
      {
        "name": "maskClosable",
        "description": {
          "zh": "点击遮罩是否允许关闭",
          "en": "Clicking on the mask (area outside the Drawer) to close the Drawer or not"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "placement",
        "description": {
          "zh": "抽屉的方向",
          "en": "The placement of the Drawer"
        },
        "type": "top | right | bottom | left",
        "defaultValue": "right"
      },
      {
        "name": "push",
        "description": {
          "zh": "多层抽屉的推开行为",
          "en": "Nested drawers push behavior"
        },
        "type": "boolean | { distance: string | number }",
        "defaultValue": "{ distance: 180 }"
      },
      {
        "name": "resizable",
        "description": {
          "zh": "是否允许拖拽调整尺寸",
          "en": "Enable resizable by dragging"
        },
        "type": "boolean | ResizableConfig"
      },
      {
        "name": "rootClass",
        "description": {
          "zh": "根容器 class",
          "en": "Root container class"
        },
        "type": "string"
      },
      {
        "name": "rootStyle",
        "description": {
          "zh": "根容器样式（包含遮罩）",
          "en": "Style of wrapper element which contains mask"
        },
        "type": "CSSProperties"
      },
      {
        "name": "size",
        "description": {
          "zh": "预设尺寸，默认 378px 和大号 736px，也支持自定义数字",
          "en": "Preset size of drawer, default 378px and large 736px, or a custom number"
        },
        "type": "'default' | 'large' | number",
        "defaultValue": "'default'"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义 Drawer 组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the Drawer component. Supports object or function."
        },
        "type": "DrawerStylesType"
      },
      {
        "name": "title",
        "description": {
          "zh": "标题",
          "en": "The title for Drawer"
        },
        "type": "VueNode"
      },
      {
        "name": "open",
        "description": {
          "zh": "抽屉是否可见，支持 v-model:open",
          "en": "Whether the Drawer dialog is visible or not, support v-model:open"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "zIndex",
        "description": {
          "zh": "设置 Drawer 的 z-index",
          "en": "The z-index of the Drawer"
        },
        "type": "number",
        "defaultValue": "1000"
      }
    ],
    "events": [
      {
        "name": "close",
        "description": {
          "zh": "抽屉关闭回调",
          "en": "Callback when drawer is closed"
        },
        "type": "(e: MouseEvent | KeyboardEvent) => void"
      },
      {
        "name": "keydown",
        "description": {
          "zh": "键盘按下回调",
          "en": "Keyboard keydown event"
        },
        "type": "(e: KeyboardEvent) => void"
      },
      {
        "name": "keyup",
        "description": {
          "zh": "键盘抬起回调",
          "en": "Keyboard keyup event"
        },
        "type": "(e: KeyboardEvent) => void"
      },
      {
        "name": "mouseenter",
        "description": {
          "zh": "鼠标移入回调",
          "en": "Mouse enter event"
        },
        "type": "(e: MouseEvent) => void"
      },
      {
        "name": "mouseleave",
        "description": {
          "zh": "鼠标移出回调",
          "en": "Mouse leave event"
        },
        "type": "(e: MouseEvent) => void"
      },
      {
        "name": "mouseover",
        "description": {
          "zh": "鼠标移入回调",
          "en": "Mouse over event"
        },
        "type": "(e: MouseEvent) => void"
      },
      {
        "name": "click",
        "description": {
          "zh": "点击回调",
          "en": "Click event"
        },
        "type": "(e: MouseEvent) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "title",
            "description": {
              "zh": "标题",
              "en": "Title"
            },
            "type": "() => any"
          },
          {
            "name": "footer",
            "description": {
              "zh": "底部",
              "en": "Footer"
            },
            "type": "() => any"
          },
          {
            "name": "extra",
            "description": {
              "zh": "右上角额外操作",
              "en": "Extra actions"
            },
            "type": "() => any"
          },
          {
            "name": "closeIcon",
            "description": {
              "zh": "自定义关闭图标",
              "en": "Custom close icon"
            },
            "type": "() => any"
          },
          {
            "name": "default",
            "description": {
              "zh": "抽屉内容",
              "en": "Drawer content"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "mask",
      "wrapper",
      "section",
      "header",
      "title",
      "extra",
      "body",
      "footer",
      "dragger",
      "close"
    ]
  },
  "dropdown": {
    "subtitle": "下拉菜单",
    "description": {
      "zh": "向下弹出的列表。",
      "en": "A dropdown list."
    },
    "whenToUse": {
      "zh": [
        "用于收罗一组命令操作。",
        "Select 用于选择，而 Dropdown 是命令集合。"
      ],
      "en": [
        "When there are more than a few options to choose from, you can wrap them in a Dropdown. By hovering or clicking on the trigger, a dropdown menu will appear, which allows you to choose an option and execute the relevant action."
      ]
    },
    "api": [
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义 Dropdown 组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the Dropdown component. Supports object or function"
        },
        "type": "DropdownClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义 Dropdown 组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the Dropdown component. Supports object or function"
        },
        "type": "DropdownStylesType"
      },
      {
        "name": "menu",
        "description": {
          "zh": "菜单配置项",
          "en": "The menu props"
        },
        "type": "MenuProps & { activeKey?: VcMenuProps['activeKey'], onClick?: MenuEmits['click'] }"
      },
      {
        "name": "autoFocus",
        "description": {
          "zh": "打开后自动聚焦首个菜单项",
          "en": "Focus the first menu item when opened"
        },
        "type": "boolean"
      },
      {
        "name": "arrow",
        "description": {
          "zh": "下拉框箭头是否显示，可配置 pointAtCenter",
          "en": "Whether the dropdown arrow should be visible. Supports pointAtCenter"
        },
        "type": "boolean | DropdownArrowOptions",
        "defaultValue": "false"
      },
      {
        "name": "trigger",
        "description": {
          "zh": "触发下拉的行为，移动端不支持 hover",
          "en": "The trigger mode which executes the dropdown action. Note that hover can't be used on touchscreens"
        },
        "type": "('click' | 'hover' | 'contextmenu')[]",
        "defaultValue": "['hover']"
      },
      {
        "name": "popupRender",
        "description": {
          "zh": "自定义弹出框内容",
          "en": "Customize popup content"
        },
        "type": "(menu: VueNode) => VueNode"
      },
      {
        "name": "open",
        "description": {
          "zh": "菜单是否显示",
          "en": "Whether the dropdown menu is currently open"
        },
        "type": "boolean"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "菜单是否禁用",
          "en": "Whether the dropdown menu is disabled"
        },
        "type": "boolean"
      },
      {
        "name": "destroyOnHidden",
        "description": {
          "zh": "关闭后是否销毁 Dropdown",
          "en": "Whether destroy dropdown when hidden"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "align",
        "description": {
          "zh": "对齐配置",
          "en": "Popup align config"
        },
        "type": "AlignType"
      },
      {
        "name": "getPopupContainer",
        "description": {
          "zh": "菜单渲染父节点。默认渲染到 body 上，如果你遇到菜单滚动定位问题，试试修改为滚动的区域，并相对其定位。示例",
          "en": "To set the container of the dropdown menu. The default is to create a div element in body, but you can reset it to the scrolling area and make a relative reposition. Example on CodePen"
        },
        "type": "(triggerNode: HTMLElement) => HTMLElement",
        "defaultValue": "() => document.body"
      },
      {
        "name": "prefixCls",
        "description": {
          "zh": "自定义前缀类名",
          "en": "Customize prefix class name"
        },
        "type": "string"
      },
      {
        "name": "transitionName",
        "description": {
          "zh": "动画名称",
          "en": "Motion name of dropdown"
        },
        "type": "string"
      },
      {
        "name": "placement",
        "description": {
          "zh": "菜单弹出位置：bottom bottomLeft bottomRight top topLeft topRight left leftTop leftBottom right rightTop rightBottom",
          "en": "Placement of popup menu: bottom bottomLeft bottomRight top topLeft topRight left leftTop leftBottom right rightTop rightBottom"
        },
        "type": "Placement",
        "defaultValue": "bottomLeft"
      },
      {
        "name": "forceRender",
        "description": {
          "zh": "强制渲染下拉菜单",
          "en": "Force render dropdown overlay"
        },
        "type": "boolean"
      },
      {
        "name": "mouseEnterDelay",
        "description": {
          "zh": "鼠标移入后显示延时，单位秒",
          "en": "Delay in seconds before showing dropdown"
        },
        "type": "number",
        "defaultValue": "0.15"
      },
      {
        "name": "mouseLeaveDelay",
        "description": {
          "zh": "鼠标移出后隐藏延时，单位秒",
          "en": "Delay in seconds before hiding dropdown"
        },
        "type": "number",
        "defaultValue": "0.1"
      },
      {
        "name": "openClassName",
        "description": {
          "zh": "菜单显示时附加在触发元素上的 class",
          "en": "Class added to trigger when dropdown is open"
        },
        "type": "string"
      },
      {
        "name": "autoAdjustOverflow",
        "description": {
          "zh": "下拉框被遮挡时自动调整位置",
          "en": "Whether to adjust dropdown placement automatically when dropdown is off screen"
        },
        "type": "boolean | AdjustOverflow",
        "defaultValue": "true"
      }
    ],
    "events": [
      {
        "name": "openChange",
        "description": {
          "zh": "菜单显示状态改变时调用",
          "en": "Called when the open state is changed"
        },
        "type": "(open: boolean, info: { source: 'trigger' | 'menu' }) => void"
      },
      {
        "name": "menuClick",
        "description": {
          "zh": "点击菜单项的回调",
          "en": "Callback when menu item clicked"
        },
        "type": "MenuEmits['click']"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "popupRender",
            "description": {
              "zh": "自定义弹出框内容",
              "en": "Customize popup content"
            },
            "type": "(menu: VueNode) => any"
          },
          {
            "name": "labelRender",
            "description": {
              "zh": "自定义label内容",
              "en": "Customize label content"
            },
            "type": "(item: Item) => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "menu",
      "itemTitle",
      "item",
      "itemContent",
      "itemIcon"
    ]
  },
  "empty": {
    "subtitle": "空状态",
    "description": {
      "zh": "空状态时的展示占位图。",
      "en": "Empty state placeholder."
    },
    "whenToUse": {
      "zh": [
        "当目前没有数据时，用于显式的用户提示。",
        "初始化场景时的引导创建。"
      ],
      "en": [
        "When there is no data provided, display for friendly tips.",
        "User tutorial to create something in a fresh new situation."
      ]
    },
    "api": [
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "EmptyClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "EmptyStylesType"
      },
      {
        "name": "image",
        "description": {
          "zh": "设置显示图片，为 string 时表示自定义图片地址。",
          "en": "Customize image. Will treat as image url when string provided"
        },
        "type": "VueNode",
        "defaultValue": "Empty.PRESENTED_IMAGE_DEFAULT"
      },
      {
        "name": "description",
        "description": {
          "zh": "自定义描述内容",
          "en": "Customize description"
        },
        "type": "VueNode"
      },
      {
        "name": "rootClass",
        "description": {
          "zh": "根元素 class",
          "en": "Root container class"
        },
        "type": "string"
      },
      {
        "name": "prefixCls",
        "description": {
          "zh": "类名前缀",
          "en": "Prefix class name"
        },
        "type": "string"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "image",
            "description": {
              "zh": "设置显示图片，为 string 时表示自定义图片地址。",
              "en": "Customize image. Will treat as image url when string provided"
            },
            "type": "() => any"
          },
          {
            "name": "description",
            "description": {
              "zh": "自定义描述内容",
              "en": "Customize description"
            },
            "type": "() => any"
          },
          {
            "name": "default",
            "description": {
              "zh": "底部操作区域内容",
              "en": "Footer content"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "image",
      "description",
      "footer"
    ]
  },
  "flex": {
    "subtitle": "弹性布局",
    "description": {
      "zh": "用于对齐的弹性布局容器。",
      "en": "A flex layout container for alignment."
    },
    "whenToUse": {
      "zh": [
        "适合设置元素之间的间距。",
        "适合设置各种水平、垂直对齐方式。",
        "Space 为内联元素提供间距，其本身会为每一个子元素添加包裹元素用于内联对齐。适用于行、列中多个子元素的等距排列。",
        "Flex 为块级元素提供间距，其本身不会添加包裹元素。适用于垂直或水平方向上的子元素布局，并提供了更多的灵活性和控制能力。"
      ],
      "en": [
        "Good for setting spacing between elements.",
        "Suitable for setting various horizontal and vertical alignments.",
        "Space is used to set the spacing between inline elements. It will add a wrapper element for each child element for inline alignment. Suitable for equidistant arrangement of multiple child elements in rows and columns.",
        "Flex is used to set the layout of block-level elements. It does not add a wrapper element. Suitable for layout of child elements in vertical or horizontal direction, and provides more flexibility and control."
      ]
    },
    "api": [
      {
        "name": "vertical",
        "description": {
          "zh": "flex 主轴的方向是否垂直，使用 flex-direction: column",
          "en": "Is direction of the flex vertical, use flex-direction: column"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "wrap",
        "description": {
          "zh": "设置元素单行显示还是多行显示",
          "en": "Set whether the element is displayed in a single line or in multiple lines"
        },
        "type": "boolean | CSSProperties['flexWrap']",
        "defaultValue": "nowrap"
      },
      {
        "name": "justify",
        "description": {
          "zh": "设置元素在主轴方向上的对齐方式",
          "en": "Sets the alignment of elements in the direction of the main axis"
        },
        "type": "CSSProperties['justifyContent']",
        "defaultValue": "normal"
      },
      {
        "name": "align",
        "description": {
          "zh": "设置元素在交叉轴方向上的对齐方式",
          "en": "Sets the alignment of elements in the direction of the cross axis"
        },
        "type": "CSSProperties['alignItems']",
        "defaultValue": "normal"
      },
      {
        "name": "flex",
        "description": {
          "zh": "flex CSS 简写属性",
          "en": "flex CSS shorthand properties"
        },
        "type": "CSSProperties['flex']",
        "defaultValue": "normal"
      },
      {
        "name": "gap",
        "description": {
          "zh": "设置网格之间的间隙",
          "en": "Sets the gap between grids"
        },
        "type": "CSSProperties['gap'] | SizeType"
      },
      {
        "name": "component",
        "description": {
          "zh": "自定义元素类型",
          "en": "custom element type"
        },
        "type": "any",
        "defaultValue": "div"
      }
    ],
    "semanticNames": []
  },
  "float-button": {
    "subtitle": "悬浮按钮",
    "description": {
      "zh": "悬浮于页面上方的按钮。",
      "en": "A button that floats at the top of the page."
    },
    "whenToUse": {
      "zh": [
        "用于网站上的全局功能；",
        "无论浏览到何处都可以看见的按钮。"
      ],
      "en": [
        "For global functionality on the site.",
        "Buttons that can be seen wherever you browse."
      ]
    },
    "api": [
      {
        "name": "shape",
        "description": {
          "zh": "设置包含的 FloatButton 按钮形状",
          "en": "Setting button shape of children"
        },
        "type": "circle | square",
        "defaultValue": "circle"
      },
      {
        "name": "trigger",
        "description": {
          "zh": "触发方式（有触发方式为菜单模式）",
          "en": "Which action can trigger menu open/close"
        },
        "type": "click | hover"
      },
      {
        "name": "open",
        "description": {
          "zh": "受控展开，支持 v-model:open，需配合 trigger 一起使用",
          "en": "Whether the menu is visible or not, supports v-model:open, use it with trigger"
        },
        "type": "boolean"
      },
      {
        "name": "defaultOpen",
        "description": {
          "zh": "默认是否展开，需配合 trigger 一起使用",
          "en": "Whether the menu is initially open, use it with trigger"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "closeIcon",
        "description": {
          "zh": "自定义关闭按钮",
          "en": "Customize close button icon"
        },
        "type": "VueNode",
        "defaultValue": "<CloseOutlined />"
      },
      {
        "name": "placement",
        "description": {
          "zh": "自定义菜单弹出位置",
          "en": "Customize menu animation placement"
        },
        "type": "top | left | right | bottom",
        "defaultValue": "top"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props })=> Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "事件",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "click",
        "description": {
          "zh": "点击按钮时的回调（仅在菜单模式中有效）",
          "en": "Set the handler to handle click event (only work in Menu mode)"
        },
        "type": "(e: MouseEvent) => void"
      },
      {
        "name": "openChange",
        "description": {
          "zh": "非受控模式下展开状态变化时的回调，需配合 trigger 一起使用",
          "en": "Callback when the open state changes in uncontrolled mode, use it with trigger"
        },
        "type": "(open: boolean) => void"
      },
      {
        "name": "插槽",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "default",
        "description": {
          "zh": "子按钮内容",
          "en": "Children buttons content"
        },
        "type": "() => any"
      },
      {
        "name": "icon",
        "description": {
          "zh": "触发按钮的图标",
          "en": "Icon of trigger button"
        },
        "type": "() => any"
      },
      {
        "name": "closeIcon",
        "description": {
          "zh": "自定义关闭按钮",
          "en": "Customize close button icon"
        },
        "type": "() => any"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "FloatButton",
          "en": "FloatButton"
        },
        "rows": [
          {
            "name": "icon",
            "description": {
              "zh": "自定义图标",
              "en": "Set the icon component of button"
            },
            "type": "VueNode"
          },
          {
            "name": "content",
            "description": {
              "zh": "文字及其它内容",
              "en": "Text and other"
            },
            "type": "VueNode"
          },
          {
            "name": "~~description~~",
            "description": {
              "zh": "请使用 content 代替",
              "en": "Please use content instead"
            },
            "type": "VueNode"
          },
          {
            "name": "tooltip",
            "description": {
              "zh": "气泡卡片的内容",
              "en": "The text shown in the tooltip"
            },
            "type": "VueNode | TooltipProps"
          },
          {
            "name": "type",
            "description": {
              "zh": "设置按钮类型",
              "en": "Setting button type"
            },
            "type": "default | primary",
            "defaultValue": "default"
          },
          {
            "name": "shape",
            "description": {
              "zh": "设置按钮形状",
              "en": "Setting button shape"
            },
            "type": "circle | square",
            "defaultValue": "circle"
          },
          {
            "name": "href",
            "description": {
              "zh": "点击跳转的地址，指定此属性 button 的行为和 a 链接一致",
              "en": "The target of hyperlink"
            },
            "type": "string"
          },
          {
            "name": "target",
            "description": {
              "zh": "相当于 a 标签的 target 属性，href 存在时生效",
              "en": "Specifies where to display the linked URL"
            },
            "type": "string"
          },
          {
            "name": "htmlType",
            "description": {
              "zh": "设置 button 原生的 type 值，可选值请参考 HTML 标准",
              "en": "Set the original html type of button, see: MDN"
            },
            "type": "submit | reset | button",
            "defaultValue": "button"
          },
          {
            "name": "badge",
            "description": {
              "zh": "带徽标数字的悬浮按钮（不支持 status 以及相关属性）",
              "en": "Attach Badge to FloatButton. status and other props related are not supported."
            },
            "type": "BadgeProps"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
            },
            "type": "Record<SemanticDOM, CSSProperties> | (info: { props })=> Record<SemanticDOM, CSSProperties>"
          },
          {
            "name": "事件",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "click",
            "description": {
              "zh": "点击按钮时的回调",
              "en": "Set the handler to handle click event"
            },
            "type": "(e: MouseEvent) => void"
          },
          {
            "name": "插槽",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "default",
            "description": {
              "zh": "按钮内容",
              "en": "Button content"
            },
            "type": "() => any"
          },
          {
            "name": "icon",
            "description": {
              "zh": "自定义图标",
              "en": "Set the icon component of button"
            },
            "type": "() => any"
          },
          {
            "name": "tooltip",
            "description": {
              "zh": "气泡卡片的内容",
              "en": "The text shown in the tooltip"
            },
            "type": "() => any"
          }
        ]
      },
      {
        "title": {
          "zh": "FloatBackTop",
          "en": "FloatBackTop"
        },
        "rows": [
          {
            "name": "duration",
            "description": {
              "zh": "回到顶部所需时间（ms）；开启“减弱动态效果”（prefers-reduced-motion: reduce）时不生效",
              "en": "Time to return to top (ms). This property is ignored when reduced motion (prefers-reduced-motion: reduce) is enabled"
            },
            "type": "number",
            "defaultValue": "450"
          },
          {
            "name": "showProgress",
            "description": {
              "zh": "在 BackTop 按钮边缘展示当前滚动进度环",
              "en": "Show the current scroll progress ring around the BackTop button edge"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "target",
            "description": {
              "zh": "设置需要监听其滚动事件的元素",
              "en": "Specifies the scrollable area dom node"
            },
            "type": "() => HTMLElement",
            "defaultValue": "() => window"
          },
          {
            "name": "visibilityHeight",
            "description": {
              "zh": "滚动高度达到此参数值才出现 BackTop",
              "en": "The BackTop button will not show until the scroll height reaches this value"
            },
            "type": "number",
            "defaultValue": "400"
          },
          {
            "name": "badge",
            "description": {
              "zh": "带徽标数字的悬浮按钮（不支持 status 以及相关属性）",
              "en": "Attach Badge to FloatButton. status and other props related are not supported."
            },
            "type": "FloatButtonBadgeProps & { class?: string }"
          },
          {
            "name": "htmlType",
            "description": {
              "zh": "设置 button 原生的 type 值，可选值请参考 HTML 标准",
              "en": "Set the original html type of button, see: MDN"
            },
            "type": "ButtonHTMLType",
            "defaultValue": "button"
          },
          {
            "name": "ariaLabel",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "string"
          },
          {
            "name": "style",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "CSSProperties"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "FloatButtonClassNamesType"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
            },
            "type": "FloatButtonStylesType"
          },
          {
            "name": "事件",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "click",
            "description": {
              "zh": "点击按钮的回调函数",
              "en": "A callback function, which can be executed when you click the button"
            },
            "type": "() => void"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "icon",
      "content"
    ]
  },
  "form": {
    "subtitle": "表单",
    "description": {
      "zh": "高性能表单控件，自带数据域管理。包含数据录入、校验以及对应样式。",
      "en": "High-performance form component with data domain management. Includes data entry, validation, and corresponding styles."
    },
    "whenToUse": {
      "zh": [
        "需要创建实例或收集信息时。",
        "需要对字段进行规则校验时。"
      ],
      "en": [
        "When you need to create an instance or collect information.",
        "When you need to validate fields in certain rules."
      ]
    },
    "api": [
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "FormClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "FormStylesType"
      },
      {
        "name": "colon",
        "description": {
          "zh": "配置 Form.Item 的 colon 的默认值。表示是否显示 label 后面的冒号 (只有在属性 layout 为 horizontal 时有效)",
          "en": "Configure the default value of colon for Form.Item. Indicates whether the colon after the label is displayed (only effective when prop layout is horizontal)"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "name",
        "description": {
          "zh": "表单名称，会作为表单字段 id 前缀使用",
          "en": "Form name. Will be the prefix of Field id"
        },
        "type": "string"
      },
      {
        "name": "layout",
        "description": {
          "zh": "表单布局。horizontal 布局默认在视口宽度不超过 575px 时将标签和控件上下排列，可通过 labelCol 和 wrapperCol 的 xs 配置自定义窄屏下的列宽",
          "en": "Form layout. By default, horizontal stacks labels above controls when the viewport width is 575px or less. Use the xs settings in labelCol and wrapperCol to customize column widths on narrow screens"
        },
        "type": "FormLayout",
        "defaultValue": "horizontal"
      },
      {
        "name": "labelAlign",
        "description": {
          "zh": "标签文本对齐方式",
          "en": "Label text alignment"
        },
        "type": "start | end",
        "defaultValue": "end"
      },
      {
        "name": "labelWrap",
        "description": {
          "zh": "label 标签的文本换行方式",
          "en": "whether label can be wrap"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "labelCol",
        "description": {
          "zh": "label 标签布局，同 Col 组件，设置 span offset 值，如 {span: 3, offset: 12} 或 sm: {span: 3, offset: 12}",
          "en": "Label layout, like Col component. Set span offset value like {span: 3, offset: 12} or sm: {span: 3, offset: 12}"
        },
        "type": "ColProps"
      },
      {
        "name": "wrapperCol",
        "description": {
          "zh": "需要为输入控件设置布局样式时，使用该属性，用法同 labelCol",
          "en": "The layout for input controls, same as labelCol"
        },
        "type": "ColProps"
      },
      {
        "name": "feedbackIcons",
        "description": {
          "zh": "当 Form.Item 有 hasFeedback 属性时可以自定义图标",
          "en": "Can be passed custom icons while Form.Item element has hasFeedback"
        },
        "type": "FeedbackIcons"
      },
      {
        "name": "size",
        "description": {
          "zh": "设置字段组件的尺寸（仅限 antd 组件）",
          "en": "Set field component size (antd components only)"
        },
        "type": "SizeType"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "设置表单组件禁用，仅对 antd 组件有效",
          "en": "Set form component disable, only available for antd components"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "scrollToFirstError",
        "description": {
          "zh": "提交失败自动滚动到第一个错误字段",
          "en": "Auto scroll to first failed field when submit"
        },
        "type": "ScrollFocusOptions | boolean",
        "defaultValue": "false"
      },
      {
        "name": "requiredMark",
        "description": {
          "zh": "必选样式，可以切换为必选或者可选展示样式。此为 Form 配置，Form.Item 无法单独配置",
          "en": "Required mark style. Can use required mark or optional mark. You can not config to single Form.Item since this is a Form level config"
        },
        "type": "RequiredMark",
        "defaultValue": "true"
      },
      {
        "name": "variant",
        "description": {
          "zh": "表单内控件变体",
          "en": "Variant of components inside form"
        },
        "type": "Variant",
        "defaultValue": "outlined"
      },
      {
        "name": "validateMessages",
        "description": {
          "zh": "验证提示模板，说明见下",
          "en": "Validation prompt template, description see below"
        },
        "type": "ValidateMessages"
      },
      {
        "name": "model",
        "description": {
          "zh": "表单数据",
          "en": "Form model"
        },
        "type": "Record<string, any>"
      },
      {
        "name": "rules",
        "description": {
          "zh": "表单规则",
          "en": "Form rules"
        },
        "type": "Record<string, Rule[]>"
      },
      {
        "name": "validateTrigger",
        "description": {
          "zh": "统一设置字段触发验证的时机。设为 false 时禁用所有交互事件触发的校验，即使规则单独声明了 trigger 或 validateTrigger；validateFields 和提交校验仍会执行",
          "en": "Config field validate trigger. When set to false, all interaction-driven validation is disabled even if a rule declares trigger or validateTrigger; validateFields and submit validation still run"
        },
        "type": "string | string[] | false",
        "defaultValue": "change"
      },
      {
        "name": "preserve",
        "description": {
          "zh": "当字段被删除时保留字段值。你可以通过 getFieldsValue(true) 来获取保留字段值",
          "en": "Keep field value even when field removed. You can get the preserve field value by getFieldsValue(true)"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "clearOnDestroy",
        "description": {
          "zh": "当表单被卸载时清空表单值",
          "en": "Clear form values when the form is uninstalled"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "validateOnRuleChange",
        "description": {
          "zh": "当 Form.rules 发生变化时，自动重新触发表单校验",
          "en": "Automatically revalidates the form when Form.rules changes"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "rootClass",
        "description": {
          "zh": "根容器类名",
          "en": "Root container class"
        },
        "type": "string"
      },
      {
        "name": "prefixCls",
        "description": {
          "zh": "组件前缀类名",
          "en": "Prefix class name"
        },
        "type": "string"
      }
    ],
    "events": [
      {
        "name": "finish",
        "description": {
          "zh": "提交表单且数据验证成功后回调事件",
          "en": "Trigger after submitting the form and verifying data successfully"
        },
        "type": "(values: Record<string, any>) => void"
      },
      {
        "name": "finishFailed",
        "description": {
          "zh": "提交表单且数据验证失败后回调事件",
          "en": "Trigger after submitting the form and verifying data failed"
        },
        "type": "(errorInfo: ValidateErrorEntity) => void"
      },
      {
        "name": "submit",
        "description": {
          "zh": "原生表单提交时触发，在内部校验开始前执行",
          "en": "Triggered on native form submit before internal validation starts"
        },
        "type": "(e: Event) => void"
      },
      {
        "name": "reset",
        "description": {
          "zh": "原生表单重置时触发",
          "en": "Triggered on native form reset"
        },
        "type": "(e: Event) => void"
      },
      {
        "name": "validate",
        "description": {
          "zh": "单个字段校验完成时触发，返回字段路径、是否通过以及错误信息",
          "en": "Triggered when a single field finishes validation. Returns the field path, pass status, and error messages"
        },
        "type": "(name: InternalNamePath, status: boolean, errors: any[] | null) => void"
      },
      {
        "name": "valuesChange",
        "description": {
          "zh": "字段值更新时触发回调事件",
          "en": "Trigger when value updated"
        },
        "type": "(changedValues: Record<string, any>, values: Record<string, any>) => void"
      },
      {
        "name": "fieldsChange",
        "description": {
          "zh": "字段更新时触发回调事件",
          "en": "Trigger when field updated"
        },
        "type": "(changedFields: FieldData[], allFields: FieldData[]) => void"
      }
    ],
    "methods": [
      {
        "name": "getFieldValue",
        "description": {
          "zh": "获取单个字段值",
          "en": "Get the value of a single field"
        },
        "type": "(name: NamePath) => StoreValue"
      },
      {
        "name": "getFieldsValue",
        "description": {
          "zh": "获取一组字段值；支持按字段状态过滤，传 true 时返回全部值，说明见 getFieldsValue",
          "en": "Get values of a group of fields. Supports filtering by field state; pass true to return all values. See getFieldsValue"
        },
        "type": "((nameList: NamePath[] | true, filterFunc?: FilterFunc) => any) & ((config: GetFieldsValueConfig) => any)"
      },
      {
        "name": "getFieldError",
        "description": {
          "zh": "获取单个字段的错误信息",
          "en": "Get error messages of a single field"
        },
        "type": "(name: NamePath) => string[]"
      },
      {
        "name": "getFieldsError",
        "description": {
          "zh": "获取字段错误信息列表，包含 errors 和 warnings",
          "en": "Get field error info list, including errors and warnings"
        },
        "type": "(nameList?: NamePath[]) => FieldError[]"
      },
      {
        "name": "getFieldWarning",
        "description": {
          "zh": "获取单个字段的警告信息",
          "en": "Get warning messages of a single field"
        },
        "type": "(name: NamePath) => string[]"
      },
      {
        "name": "isFieldsTouched",
        "description": {
          "zh": "检查字段是否已被操作；当 allFieldsTouched 为 true 时要求全部字段都已被操作",
          "en": "Check whether fields have been operated on. When allFieldsTouched is true, all fields must be touched"
        },
        "type": "(nameList?: NamePath[] | boolean, allFieldsTouched?: boolean) => boolean"
      },
      {
        "name": "isFieldTouched",
        "description": {
          "zh": "检查单个字段是否已被操作",
          "en": "Check whether a single field has been operated on"
        },
        "type": "(name: NamePath) => boolean"
      },
      {
        "name": "isFieldsValidating",
        "description": {
          "zh": "检查字段是否处于校验中",
          "en": "Check whether fields are validating"
        },
        "type": "(nameList?: NamePath[]) => boolean"
      },
      {
        "name": "isFieldValidating",
        "description": {
          "zh": "检查单个字段是否处于校验中",
          "en": "Check whether a single field is validating"
        },
        "type": "(name: NamePath) => boolean"
      },
      {
        "name": "resetFields",
        "description": {
          "zh": "重置字段值、状态和校验结果；不传时重置全部字段",
          "en": "Reset field values, status, and validation results. Resets all fields when omitted"
        },
        "type": "(nameList?: NamePath[]) => void"
      },
      {
        "name": "clearValidate",
        "description": {
          "zh": "清空字段校验结果，不修改字段值",
          "en": "Clear validation results without changing field values"
        },
        "type": "(nameList?: NamePath[]) => void"
      },
      {
        "name": "setFields",
        "description": {
          "zh": "直接设置字段状态和字段值，可手动写入 errors、warnings、touched 等，不触发校验。未传入的 errors 和 warnings 会被清空",
          "en": "Set field state and values directly. Useful for writing errors, warnings, touched, and similar meta manually. Does not trigger validation. errors and warnings that are not given are cleared"
        },
        "type": "(data: FieldData[]) => void"
      },
      {
        "name": "setFieldValue",
        "description": {
          "zh": "设置单个字段值，值有变化时清空校验结果，不触发校验。在控件自身的 change、input、blur 等事件里调用时算作用户输入，仍会校验",
          "en": "Set the value of a single field without validating it. The validation result is cleared when the value changes. A call in an event of the control itself, such as change, input or blur, counts as user input and still validates"
        },
        "type": "(name: NamePath, value: any) => void"
      },
      {
        "name": "setFieldsValue",
        "description": {
          "zh": "批量设置多个字段值，并清空值有变化的字段的校验结果，不触发校验，适合回填数据。直接修改 model 则会触发 change 校验",
          "en": "Set values of multiple fields in batch and clear the validation result of the fields that changed, without validating them. Use it to fill in loaded data. Changing model directly triggers the change validation"
        },
        "type": "(values: Record<string, any>) => void"
      },
      {
        "name": "validateFields",
        "description": {
          "zh": "触发字段校验并返回对应字段值",
          "en": "Validate fields and return the corresponding field values"
        },
        "type": "(nameList?: NamePath[], options?: ValidateOptions) => Promise<Record<string, any>>"
      },
      {
        "name": "validate",
        "description": {
          "zh": "validateFields() 的别名，用于校验整个表单",
          "en": "Alias of validateFields() for validating the whole form"
        },
        "type": "() => Promise<Record<string, any>>"
      },
      {
        "name": "submit",
        "description": {
          "zh": "提交表单，效果等同于触发表单 submit",
          "en": "Submit the form. Equivalent to triggering form submit"
        },
        "type": "() => void"
      },
      {
        "name": "nativeElement",
        "description": {
          "zh": "表单根 form 元素",
          "en": "Root form element"
        },
        "type": "HTMLFormElement | undefined"
      },
      {
        "name": "scrollToField",
        "description": {
          "zh": "滚动到指定字段位置，默认会尝试聚焦该字段",
          "en": "Scroll to the specified field. By default it will also try to focus the field"
        },
        "type": "(name: NamePath, options?: ScrollFocusOptions | boolean) => void"
      },
      {
        "name": "focusField",
        "description": {
          "zh": "聚焦指定字段对应的 DOM 元素",
          "en": "Focus the DOM element of the specified field"
        },
        "type": "(name: NamePath) => void"
      },
      {
        "name": "getFieldInstance",
        "description": {
          "zh": "获取已注册字段实例",
          "en": "Get the registered field instance"
        },
        "type": "(name: NamePath) => any"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "FormItem",
          "en": "FormItem"
        },
        "rows": [
          {
            "name": "name",
            "description": {
              "zh": "字段名",
              "en": "Field name"
            },
            "type": "NamePath"
          },
          {
            "name": "label",
            "description": {
              "zh": "标签文本",
              "en": "Custom label content (higher priority than label prop)"
            },
            "type": "VueNode"
          },
          {
            "name": "labelAlign",
            "description": {
              "zh": "标签文本对齐方式",
              "en": "Label text alignment"
            },
            "type": "start | end",
            "defaultValue": "end"
          },
          {
            "name": "labelCol",
            "description": {
              "zh": "label 标签布局，同 Col 组件",
              "en": "The layout of label. If both Form and Form.Item exists, use Item first"
            },
            "type": "ColProps"
          },
          {
            "name": "wrapperCol",
            "description": {
              "zh": "需要为输入控件设置布局样式时，使用该属性，用法同 labelCol",
              "en": "The layout for input controls, same as labelCol"
            },
            "type": "ColProps"
          },
          {
            "name": "colon",
            "description": {
              "zh": "配合 label 使用，是否显示 :",
              "en": "Used with label, whether to display : after label text"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "extra",
            "description": {
              "zh": "额外提示信息",
              "en": "Custom extra message (higher priority than extra prop)"
            },
            "type": "VueNode"
          },
          {
            "name": "help",
            "description": {
              "zh": "提示信息，不配置则按校验规则生成",
              "en": "Custom help/error message (higher priority than help prop)"
            },
            "type": "VueNode"
          },
          {
            "name": "hasFeedback",
            "description": {
              "zh": "配合 validateStatus 展示状态图标",
              "en": "Display validation status icon"
            },
            "type": "boolean | { icons: FeedbackIcons }",
            "defaultValue": "false"
          },
          {
            "name": "validateStatus",
            "description": {
              "zh": "校验状态",
              "en": "The validation status"
            },
            "type": "ValidateStatus"
          },
          {
            "name": "required",
            "description": {
              "zh": "必填样式设置。如不设置，则会根据校验规则自动生成。设置为 false 可禁用该样式",
              "en": "Display required style. When not set, it will be generated by the validation rule. Set it to false to disable the style."
            },
            "type": "boolean"
          },
          {
            "name": "rules",
            "description": {
              "zh": "校验规则",
              "en": "Rules for field validation"
            },
            "type": "Rule[]"
          },
          {
            "name": "validateTrigger",
            "description": {
              "zh": "触发校验的时机。设为 false 时禁用当前字段的所有交互事件校验，即使规则单独声明了 trigger 或 validateTrigger；显式调用 validateFields 或提交时仍会校验",
              "en": "When to validate the value of children node. When set to false, all interaction-driven validation for the field is disabled even if a rule declares trigger or validateTrigger; explicit validateFields and submit validation still run"
            },
            "type": "string | string[] | false",
            "defaultValue": "change"
          },
          {
            "name": "preserve",
            "description": {
              "zh": "当字段被删除时保留字段值。preserve={false} 时会删除 model 中的值",
              "en": "Keep field value even when field removed. preserve={false} removes values from model"
            },
            "type": "boolean"
          },
          {
            "name": "validateDebounce",
            "description": {
              "zh": "延迟校验时间（毫秒）",
              "en": "Delay milliseconds to start validation"
            },
            "type": "number"
          },
          {
            "name": "validateFirst",
            "description": {
              "zh": "是否在第一个规则失败后停止",
              "en": "Whether stop validate on first rule of error for this field. Will parallel validate when parallel configured"
            },
            "type": "boolean | parallel",
            "defaultValue": "false"
          },
          {
            "name": "noStyle",
            "description": {
              "zh": "为 true 时不带样式，仅作为字段控制",
              "en": "No style for true, used as a pure field control"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "id",
            "description": {
              "zh": "设置 label 的 htmlFor",
              "en": "Set sub label htmlFor"
            },
            "type": "string"
          },
          {
            "name": "hidden",
            "description": {
              "zh": "是否隐藏 Form.Item（依然收集与校验）",
              "en": "Whether to hide Form.Item (still collect and validate value)"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "messageVariables",
            "description": {
              "zh": "校验文案变量",
              "en": "The default validate field info"
            },
            "type": "Record<string, string>"
          },
          {
            "name": "tooltip",
            "description": {
              "zh": "配置提示信息",
              "en": "Custom label tooltip content. The slot arg is the current tooltip config; when tooltip is an options object, returning an object from slot will be merged into it"
            },
            "type": "VueNode | TooltipProps & { icon: VueNode }"
          },
          {
            "name": "layout",
            "description": {
              "zh": "表单项布局",
              "en": "Form item layout"
            },
            "type": "horizontal | vertical"
          },
          {
            "name": "rootClass",
            "description": {
              "zh": "根容器类名",
              "en": "Root container class"
            },
            "type": "string"
          },
          {
            "name": "prefixCls",
            "description": {
              "zh": "组件前缀类名",
              "en": "Prefix class name"
            },
            "type": "string"
          },
          {
            "name": "插槽",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "default",
            "description": {
              "zh": "表单控件内容",
              "en": "Form control content"
            },
            "type": "() => any"
          },
          {
            "name": "label",
            "description": {
              "zh": "自定义标签内容（优先于 label 属性）",
              "en": "Custom label content (higher priority than label prop)"
            },
            "type": "() => any"
          },
          {
            "name": "tooltip",
            "description": {
              "zh": "自定义标签提示内容。插槽参数为当前 tooltip 配置；当 tooltip 为对象配置时，插槽返回对象会与原配置合并",
              "en": "Custom label tooltip content. The slot arg is the current tooltip config; when tooltip is an options object, returning an object from slot will be merged into it"
            },
            "type": "(tooltip?: VueNode | TooltipProps & { icon: VueNode }) => any"
          },
          {
            "name": "extra",
            "description": {
              "zh": "自定义额外提示信息（优先于 extra 属性）",
              "en": "Custom extra message (higher priority than extra prop)"
            },
            "type": "() => any"
          },
          {
            "name": "help",
            "description": {
              "zh": "自定义帮助/错误提示（优先于 help 属性）",
              "en": "Custom help/error message (higher priority than help prop)"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "label",
      "content",
      "help",
      "helpItem",
      "extra"
    ]
  },
  "grid": {
    "subtitle": "栅格",
    "description": {
      "zh": "24 栅格系统。",
      "en": "24 Grids System."
    },
    "whenToUse": {
      "zh": [],
      "en": []
    },
    "api": [
      {
        "name": "align",
        "description": {
          "zh": "垂直对齐方式",
          "en": "Vertical alignment"
        },
        "type": "top | middle | bottom | stretch | {[key in 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl']: 'top' | 'middle' | 'bottom' | 'stretch'}",
        "defaultValue": "stretch"
      },
      {
        "name": "gutter",
        "description": {
          "zh": "栅格间隔，可以写成字符串CSS单位或支持响应式的对象写法来设置水平间隔 { xs: 8, sm: 16, md: 24}。或者使用数组形式同时设置 [水平间距, 垂直间距]",
          "en": "Spacing between grids, could be a string CSS units or a object like { xs: 8, sm: 16, md: 24}. Or you can use array to make horizontal and vertical spacing work at the same time [horizontal, vertical]"
        },
        "type": "number | string | object | array",
        "defaultValue": "0"
      },
      {
        "name": "justify",
        "description": {
          "zh": "水平排列方式",
          "en": "Horizontal arrangement"
        },
        "type": "start | end | center | space-around | space-between | space-evenly | {[key in 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl']: 'start' | 'end' | 'center' | 'space-around' | 'space-between' | 'space-evenly'}",
        "defaultValue": "start"
      },
      {
        "name": "wrap",
        "description": {
          "zh": "是否自动换行",
          "en": "Auto wrap line"
        },
        "type": "boolean",
        "defaultValue": "true"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "Col",
          "en": "Col"
        },
        "rows": [
          {
            "name": "flex",
            "description": {
              "zh": "flex 布局属性。数字类型对应 'flex: n n auto'；字符串类型直接透传（例如纯数字字符串 'n' 对应 'flex: n 1 0'）",
              "en": "Flex layout style. Number for 'flex: n n auto', string is applied directly (e.g. pure number string 'n' for 'flex: n 1 0')"
            },
            "type": "string | number"
          },
          {
            "name": "offset",
            "description": {
              "zh": "栅格左侧的间隔格数，间隔内不可以有栅格",
              "en": "The number of cells to offset Col from the left"
            },
            "type": "number",
            "defaultValue": "0"
          },
          {
            "name": "order",
            "description": {
              "zh": "栅格顺序",
              "en": "Raster order"
            },
            "type": "number",
            "defaultValue": "0"
          },
          {
            "name": "pull",
            "description": {
              "zh": "栅格向左移动格数",
              "en": "The number of cells that raster is moved to the left"
            },
            "type": "number",
            "defaultValue": "0"
          },
          {
            "name": "push",
            "description": {
              "zh": "栅格向右移动格数",
              "en": "The number of cells that raster is moved to the right"
            },
            "type": "number",
            "defaultValue": "0"
          },
          {
            "name": "span",
            "description": {
              "zh": "栅格占位格数，为 0 时相当于 display: none",
              "en": "Raster number of cells to occupy, 0 corresponds to display: none"
            },
            "type": "number"
          },
          {
            "name": "xs",
            "description": {
              "zh": "窗口宽度 < 576px 响应式栅格，可为栅格数或一个包含其他属性的对象",
              "en": "screen < 576px and also default setting, could be a span value or an object containing above props"
            },
            "type": "number | object"
          },
          {
            "name": "sm",
            "description": {
              "zh": "窗口宽度 ≥ 576px 响应式栅格，可为栅格数或一个包含其他属性的对象",
              "en": "screen ≥ 576px, could be a span value or an object containing above props"
            },
            "type": "number | object"
          },
          {
            "name": "md",
            "description": {
              "zh": "窗口宽度 ≥ 768px 响应式栅格，可为栅格数或一个包含其他属性的对象",
              "en": "screen ≥ 768px, could be a span value or an object containing above props"
            },
            "type": "number | object"
          },
          {
            "name": "lg",
            "description": {
              "zh": "窗口宽度 ≥ 992px 响应式栅格，可为栅格数或一个包含其他属性的对象",
              "en": "screen ≥ 992px, could be a span value or an object containing above props"
            },
            "type": "number | object"
          },
          {
            "name": "xl",
            "description": {
              "zh": "窗口宽度 ≥ 1200px 响应式栅格，可为栅格数或一个包含其他属性的对象",
              "en": "screen ≥ 1200px, could be a span value or an object containing above props"
            },
            "type": "number | object"
          },
          {
            "name": "xxl",
            "description": {
              "zh": "窗口宽度 ≥ 1600px 响应式栅格，可为栅格数或一个包含其他属性的对象",
              "en": "screen ≥ 1600px, could be a span value or an object containing above props"
            },
            "type": "number | object"
          },
          {
            "name": "xxxl",
            "description": {
              "zh": "窗口宽度 ≥ 1920px 响应式栅格，可为栅格数或一个包含其他属性的对象",
              "en": "screen ≥ 1920px, could be a span value or an object containing above props"
            },
            "type": "number | object"
          }
        ]
      }
    ],
    "semanticNames": []
  },
  "icon": {
    "subtitle": "图标",
    "description": {
      "zh": "语义化的矢量图形。",
      "en": "Semantic vector graphics."
    },
    "whenToUse": {
      "zh": [],
      "en": []
    },
    "api": [
      {
        "name": "class",
        "description": {
          "zh": "设置图标的样式名",
          "en": "The class name of the icon"
        },
        "type": "string"
      },
      {
        "name": "rotate",
        "description": {
          "zh": "图标旋转角度（IE9 无效）",
          "en": "Rotate by n degrees (not working in IE9)"
        },
        "type": "number"
      },
      {
        "name": "spin",
        "description": {
          "zh": "是否有旋转动画",
          "en": "Rotate icon with animation"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "style",
        "description": {
          "zh": "设置图标的样式，例如 fontSize 和 color",
          "en": "The style properties of icon, like fontSize and color"
        },
        "type": "CSSProperties"
      },
      {
        "name": "twoToneColor",
        "description": {
          "zh": "仅适用双色图标。设置双色图标的主要颜色，支持设置十六进制颜色字符串",
          "en": "Only supports the two-tone icon. Specify the primary color"
        },
        "type": "string | string[]"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "自定义 Icon",
          "en": "Custom Icon"
        },
        "rows": [
          {
            "name": "component",
            "description": {
              "zh": "控制如何渲染图标，通常是一个渲染根标签为 <svg> 的 React 组件",
              "en": "The component used for the root node"
            },
            "type": "ComponentType<CustomIconComponentProps>"
          },
          {
            "name": "rotate",
            "description": {
              "zh": "图标旋转角度（IE9 无效）",
              "en": "Rotate degrees (not working in IE9)"
            },
            "type": "number"
          },
          {
            "name": "spin",
            "description": {
              "zh": "是否有旋转动画",
              "en": "Rotate icon with animation"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "style",
            "description": {
              "zh": "设置图标的样式，例如 fontSize 和 color",
              "en": "The style properties of icon, like fontSize and color"
            },
            "type": "CSSProperties"
          }
        ]
      },
      {
        "title": {
          "zh": "自定义 font 图标",
          "en": "Custom Font Icon"
        },
        "rows": [
          {
            "name": "extraCommonProps",
            "description": {
              "zh": "给所有的 svg 图标 <Icon /> 组件设置额外的属性",
              "en": "Define extra properties to the component"
            },
            "type": "{ [key: string]: any }",
            "defaultValue": "{}"
          },
          {
            "name": "scriptUrl",
            "description": {
              "zh": "iconfont.cn 项目在线生成的 js 地址",
              "en": "The URL generated by iconfont.cn project"
            },
            "type": "string | string[]"
          }
        ]
      },
      {
        "title": {
          "zh": "自定义 SVG 图标",
          "en": "Custom SVG Icon"
        },
        "rows": [
          {
            "name": "class",
            "description": {
              "zh": "计算后的 svg 类名",
              "en": "The computed class name of the svg element"
            },
            "type": "string"
          },
          {
            "name": "fill",
            "description": {
              "zh": "svg 元素填充的颜色",
              "en": "Define the color used to paint the svg element"
            },
            "type": "string"
          },
          {
            "name": "height",
            "description": {
              "zh": "svg 元素高度",
              "en": "The height of the svg element"
            },
            "type": "string | number"
          },
          {
            "name": "style",
            "description": {
              "zh": "计算后的 svg 元素样式",
              "en": "The computed style of the svg element"
            },
            "type": "CSSProperties"
          },
          {
            "name": "width",
            "description": {
              "zh": "svg 元素宽度",
              "en": "The width of the svg element"
            },
            "type": "string | number"
          }
        ]
      }
    ],
    "semanticNames": []
  },
  "image": {
    "subtitle": "图片",
    "description": {
      "zh": "可预览的图片。",
      "en": "Preview-able image."
    },
    "whenToUse": {
      "zh": [
        "需要展示图片时使用。",
        "加载显示大图或加载失败时容错处理。"
      ],
      "en": [
        "When you need to display pictures.",
        "Display when loading a large image or fault tolerant handling when loading fail."
      ]
    },
    "api": [
      {
        "name": "preview",
        "description": {
          "zh": "预览参数，为 false 时禁用",
          "en": "Preview configuration; set to false to disable"
        },
        "type": "boolean | PreviewConfig",
        "defaultValue": "true"
      },
      {
        "name": "wrapperStyle",
        "description": {
          "zh": "Deprecated.",
          "en": "Deprecated."
        },
        "type": "CSSProperties"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "ImageClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "ImageStylesType"
      },
      {
        "name": "rootClass",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "string"
      },
      {
        "name": "alt",
        "description": {
          "zh": "图像描述",
          "en": "Image description"
        },
        "type": "string"
      },
      {
        "name": "fallback",
        "description": {
          "zh": "加载失败容错地址",
          "en": "Fallback URL when load fails"
        },
        "type": "string"
      },
      {
        "name": "height",
        "description": {
          "zh": "图像高度",
          "en": "Image height"
        },
        "type": "string | number"
      },
      {
        "name": "src",
        "description": {
          "zh": "图片地址",
          "en": "Image URL"
        },
        "type": "string"
      },
      {
        "name": "width",
        "description": {
          "zh": "图像宽度",
          "en": "Image width"
        },
        "type": "string | number"
      }
    ],
    "events": [
      {
        "name": "error",
        "description": {
          "zh": "加载错误回调",
          "en": "Callback when loading error occurs"
        },
        "type": "NonNullable<VcImageProps['onError']>"
      },
      {
        "name": "click",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "NonNullable<VcImageProps['onClick']>"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "actionsRender",
            "description": {
              "zh": "自定义工具栏渲染",
              "en": "Custom toolbar render"
            },
            "type": "(originalNode: any, info: ToolbarRenderInfoType) => any"
          },
          {
            "name": "cover",
            "description": {
              "zh": "自定义预览遮罩",
              "en": "Custom preview mask"
            },
            "type": "() => any"
          },
          {
            "name": "imageRender",
            "description": {
              "zh": "自定义预览内容",
              "en": "Custom preview content"
            },
            "type": "(originalNode: any, info: { transform: TransformType, image: ImgInfo }) => any"
          },
          {
            "name": "placeholder",
            "description": {
              "zh": "加载占位，为 true 时使用默认占位",
              "en": "Loading placeholder; if true, uses default placeholder"
            },
            "type": "() => any"
          }
        ]
      },
      {
        "title": {
          "zh": "PreviewType",
          "en": "PreviewType"
        },
        "rows": [
          {
            "name": "actionsRender",
            "description": {
              "zh": "自定义工具栏渲染",
              "en": "Custom toolbar render"
            },
            "type": "(originalNode: VNode, info: ToolbarRenderInfoType) => VNode"
          },
          {
            "name": "closeIcon",
            "description": {
              "zh": "自定义关闭 Icon",
              "en": "Custom close icon"
            },
            "type": "VNode"
          },
          {
            "name": "cover",
            "description": {
              "zh": "自定义预览遮罩",
              "en": "Custom preview mask"
            },
            "type": "VNode | CoverConfig"
          },
          {
            "name": "focusTrap",
            "description": {
              "zh": "预览打开时是否在预览内捕获焦点",
              "en": "Whether to trap focus within the preview when open"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "getContainer",
            "description": {
              "zh": "指定预览挂载的节点，但依旧为全屏展示，false 为挂载在当前位置",
              "en": "Specify container for preview mounting; still full screen; false mounts at current location"
            },
            "type": "string | HTMLElement | (() => HTMLElement) | false"
          },
          {
            "name": "imageRender",
            "description": {
              "zh": "自定义预览内容",
              "en": "Custom preview content"
            },
            "type": "(originalNode: VNode, info: { transform: TransformType, image: ImgInfo }) => VNode"
          },
          {
            "name": "mask",
            "description": {
              "zh": "预览遮罩效果",
              "en": "preview mask effect"
            },
            "type": "boolean | { enabled?: boolean, blur?: boolean, closable?: boolean }",
            "defaultValue": "true"
          },
          {
            "name": "maxScale",
            "description": {
              "zh": "最大缩放倍数",
              "en": "Maximum zoom scale"
            },
            "type": "number",
            "defaultValue": "50"
          },
          {
            "name": "minScale",
            "description": {
              "zh": "最小缩放倍数",
              "en": "Minimum zoom scale"
            },
            "type": "number",
            "defaultValue": "1"
          },
          {
            "name": "movable",
            "description": {
              "zh": "预览图片大于视口时是否可拖拽移动",
              "en": "Whether the preview image can be dragged when it is larger than the viewport"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "open",
            "description": {
              "zh": "是否显示预览",
              "en": "Whether to display preview"
            },
            "type": "boolean"
          },
          {
            "name": "rootClassName",
            "description": {
              "zh": "预览图的根 DOM 类名，会同时作用在图片和预览层最外侧",
              "en": "Root DOM class name for preview; applies to both image and preview wrapper"
            },
            "type": "string"
          },
          {
            "name": "scaleStep",
            "description": {
              "zh": "1 + scaleStep 为缩放放大的每步倍数",
              "en": "Each step's zoom multiplier is 1 + scaleStep"
            },
            "type": "number",
            "defaultValue": "0.5"
          },
          {
            "name": "src",
            "description": {
              "zh": "自定义预览 src",
              "en": "Custom preview src"
            },
            "type": "string"
          },
          {
            "name": "styles",
            "description": {
              "zh": "自定义语义化结构样式",
              "en": "Custom semantic structure styles"
            },
            "type": "Record<SemanticDOM, CSSProperties>"
          },
          {
            "name": "wheel",
            "description": {
              "zh": "是否启用鼠标滚轮缩放",
              "en": "Whether to enable mouse wheel zoom"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "onOpenChange",
            "description": {
              "zh": "预览打开状态变化的回调",
              "en": "Callback when preview open state changes"
            },
            "type": "(open: boolean) => void"
          },
          {
            "name": "onTransform",
            "description": {
              "zh": "预览图 transform 变化的回调",
              "en": "Callback for preview transform changes"
            },
            "type": "{ transform: TransformType, action: TransformAction }"
          }
        ]
      },
      {
        "title": {
          "zh": "PreviewGroup",
          "en": "PreviewGroup"
        },
        "rows": [
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
          },
          {
            "name": "fallback",
            "description": {
              "zh": "加载失败容错地址",
              "en": "Fallback URL for load error"
            },
            "type": "string"
          },
          {
            "name": "items",
            "description": {
              "zh": "预览数组",
              "en": "Array of preview items"
            },
            "type": "string[] | { src: string, crossOrigin: string, ... }[]"
          },
          {
            "name": "preview",
            "description": {
              "zh": "预览参数，为 false 时禁用",
              "en": "Preview configuration; disable by setting to false"
            },
            "type": "boolean | PreviewGroupType",
            "defaultValue": "true"
          }
        ]
      },
      {
        "title": {
          "zh": "PreviewGroupType",
          "en": "PreviewGroupType"
        },
        "rows": [
          {
            "name": "actionsRender",
            "description": {
              "zh": "自定义工具栏渲染",
              "en": "Custom toolbar render"
            },
            "type": "(originalNode: VNode, info: ToolbarRenderInfoType) => VNode"
          },
          {
            "name": "closeIcon",
            "description": {
              "zh": "自定义关闭 Icon",
              "en": "Custom close icon"
            },
            "type": "VNode"
          },
          {
            "name": "countRender",
            "description": {
              "zh": "自定义预览计数内容",
              "en": "Custom preview count render"
            },
            "type": "(current: number, total: number) => VNode"
          },
          {
            "name": "focusTrap",
            "description": {
              "zh": "预览打开时是否在预览内捕获焦点",
              "en": "Whether to trap focus within the preview when open"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "current",
            "description": {
              "zh": "当前预览图的 index",
              "en": "Index of the current preview image"
            },
            "type": "number"
          },
          {
            "name": "getContainer",
            "description": {
              "zh": "指定预览挂载的节点，但依旧为全屏展示，false 为挂载在当前位置",
              "en": "Specify container for preview mounting; still full screen; false mounts at current location"
            },
            "type": "string | HTMLElement | (() => HTMLElement) | false"
          },
          {
            "name": "imageRender",
            "description": {
              "zh": "自定义预览内容",
              "en": "Custom preview content"
            },
            "type": "(originalNode: VNode, info: { transform: TransformType, image: ImgInfo, current: number }) => VNode"
          },
          {
            "name": "mask",
            "description": {
              "zh": "预览遮罩效果",
              "en": "preview mask effect"
            },
            "type": "boolean | { enabled?: boolean, blur?: boolean, closable?: boolean }",
            "defaultValue": "true"
          },
          {
            "name": "minScale",
            "description": {
              "zh": "最小缩放倍数",
              "en": "Minimum zoom scale"
            },
            "type": "number",
            "defaultValue": "1"
          },
          {
            "name": "maxScale",
            "description": {
              "zh": "最大放大倍数",
              "en": "Maximum zoom scale"
            },
            "type": "number",
            "defaultValue": "50"
          },
          {
            "name": "movable",
            "description": {
              "zh": "预览图片大于视口时是否可拖拽移动",
              "en": "Whether the preview image can be dragged when it is larger than the viewport"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "open",
            "description": {
              "zh": "是否显示预览",
              "en": "Whether to display preview"
            },
            "type": "boolean"
          },
          {
            "name": "styles",
            "description": {
              "zh": "自定义语义化结构样式",
              "en": "Custom semantic structure styles"
            },
            "type": "Record<SemanticDOM, CSSProperties>"
          },
          {
            "name": "scaleStep",
            "description": {
              "zh": "1 + scaleStep 为缩放放大的每步倍数",
              "en": "Each step's zoom multiplier is 1 + scaleStep"
            },
            "type": "number",
            "defaultValue": "0.5"
          },
          {
            "name": "wheel",
            "description": {
              "zh": "是否启用鼠标滚轮缩放",
              "en": "Whether to enable mouse wheel zoom"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "onOpenChange",
            "description": {
              "zh": "预览打开状态变化回调，额外携带当前预览图索引",
              "en": "Callback when preview open state changes, includes current preview index"
            },
            "type": "(open: boolean, info: { current: number }) => void"
          },
          {
            "name": "onChange",
            "description": {
              "zh": "切换预览图的回调",
              "en": "Callback when changing preview image"
            },
            "type": "(current: number, prevCurrent: number) => void"
          },
          {
            "name": "onTransform",
            "description": {
              "zh": "预览图 transform 变化的回调",
              "en": "Callback for preview transform changes"
            },
            "type": "{ transform: TransformType, action: TransformAction }"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "image",
      "cover",
      "popup.root",
      "popup.mask",
      "popup.body",
      "popup.footer",
      "popup.actions",
      "popup.close"
    ]
  },
  "input-number": {
    "subtitle": "数字输入框",
    "description": {
      "zh": "通过鼠标或键盘，输入范围内的数值。",
      "en": "Enter a number within certain range with the mouse or keyboard."
    },
    "whenToUse": {
      "zh": [
        "当需要获取标准数值时。"
      ],
      "en": [
        "When a numeric value needs to be provided."
      ]
    },
    "api": [
      {
        "name": "size",
        "description": {
          "zh": "输入框大小",
          "en": "The height of input box"
        },
        "type": "SizeType"
      },
      {
        "name": "status",
        "description": {
          "zh": "设置校验状态",
          "en": "Set validation status"
        },
        "type": "InputStatus"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "禁用",
          "en": "If the input is disabled"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "addonBefore",
        "description": {
          "zh": "带标签的 input，设置前置标签，请使用 Space.Compact 替换",
          "en": "The label text displayed before (on the left side of) the input field, please use Space.Compact instead"
        },
        "type": "VueNode"
      },
      {
        "name": "allowClear",
        "description": {
          "zh": "是否显示清除按钮，清空后的值为 null",
          "en": "Whether to show a clear button (cleared value: null)"
        },
        "type": "boolean | AllowClearConfig",
        "defaultValue": "false"
      },
      {
        "name": "addonAfter",
        "description": {
          "zh": "带标签的 input，设置后置标签，请使用 Space.Compact 替换",
          "en": "The label text displayed after (on the right side of) the input field, please use Space.Compact instead"
        },
        "type": "VueNode"
      },
      {
        "name": "prefix",
        "description": {
          "zh": "带有前缀图标的 input",
          "en": "The prefix icon for the Input"
        },
        "type": "VueNode"
      },
      {
        "name": "suffix",
        "description": {
          "zh": "带有后缀图标的 input",
          "en": "The suffix icon for the Input"
        },
        "type": "VueNode"
      },
      {
        "name": "bordered",
        "description": {
          "zh": "Deprecated.",
          "en": "Deprecated."
        },
        "type": "boolean"
      },
      {
        "name": "variant",
        "description": {
          "zh": "形态变体",
          "en": "Variants of Input"
        },
        "type": "Variant",
        "defaultValue": "outlined"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "InputNumberClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "InputNumberStylesType"
      },
      {
        "name": "controls",
        "description": {
          "zh": "是否显示增减按钮，也可设置自定义箭头图标",
          "en": "Whether to show +- controls, or set custom arrow icons"
        },
        "type": "boolean | { upIcon?: VueNode, downIcon?: VueNode }",
        "defaultValue": "true"
      },
      {
        "name": "type",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "'number' | 'text'"
      },
      {
        "name": "max",
        "description": {
          "zh": "最大值",
          "en": "The max value"
        },
        "type": "number",
        "defaultValue": "Number.MAX_SAFE_INTEGER"
      },
      {
        "name": "min",
        "description": {
          "zh": "最小值",
          "en": "The min value"
        },
        "type": "number",
        "defaultValue": "Number.MIN_SAFE_INTEGER"
      },
      {
        "name": "step",
        "description": {
          "zh": "每次改变步数，可以为小数",
          "en": "The number to which the current value is increased or decreased. It can be an integer or decimal"
        },
        "type": "'number' | 'string'",
        "defaultValue": "1"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "变化回调",
          "en": "The callback triggered when the value is changed"
        },
        "type": "(value: any) => void"
      },
      {
        "name": "clear",
        "description": {
          "zh": "点击清除图标时的回调",
          "en": "Callback when the clear icon is clicked"
        },
        "type": "() => void"
      },
      {
        "name": "input",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(text: string) => void"
      },
      {
        "name": "pressEnter",
        "description": {
          "zh": "按下回车的回调",
          "en": "The callback function that is triggered when Enter key is pressed"
        },
        "type": "(e: KeyboardEvent) => void"
      },
      {
        "name": "step",
        "description": {
          "zh": "@step点击上下箭头、键盘、滚轮的回调",
          "en": "@stepThe callback function that is triggered when click up or down buttons / Keyboard / Wheel"
        },
        "type": "(value: any, info: InputNumberStepContext) => void"
      },
      {
        "name": "mousedown",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: MouseEvent) => void"
      },
      {
        "name": "click",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: MouseEvent) => void"
      },
      {
        "name": "mouseup",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: MouseEvent) => void"
      },
      {
        "name": "mouseleave",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: MouseEvent) => void"
      },
      {
        "name": "mousemove",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: MouseEvent) => void"
      },
      {
        "name": "mouseenter",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: MouseEvent) => void"
      },
      {
        "name": "mouseout",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: MouseEvent) => void"
      },
      {
        "name": "focus",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: FocusEvent) => void"
      },
      {
        "name": "blur",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: FocusEvent) => void"
      },
      {
        "name": "keydown",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: KeyboardEvent) => void"
      },
      {
        "name": "keyup",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: KeyboardEvent) => void"
      },
      {
        "name": "compositionstart",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: CompositionEvent) => void"
      },
      {
        "name": "compositionend",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: CompositionEvent) => void"
      },
      {
        "name": "beforeinput",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(e: InputEvent) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "AllowClearConfig",
          "en": "AllowClearConfig"
        },
        "rows": [
          {
            "name": "clearIcon",
            "description": {
              "zh": "自定义清除图标",
              "en": "Custom clear icon"
            },
            "type": "VueNode"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "禁用清除按钮",
              "en": "Disable the clear button"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "label",
            "description": {
              "zh": "清除按钮的无障碍名称",
              "en": "Accessible name of the clear button"
            },
            "type": "string",
            "defaultValue": "组件的本地化文案"
          }
        ]
      },
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "prefix",
            "description": {
              "zh": "带有前缀图标的 input",
              "en": "The prefix icon for the Input"
            },
            "type": "() => any"
          },
          {
            "name": "suffix",
            "description": {
              "zh": "带有后缀图标的 input",
              "en": "The suffix icon for the Input"
            },
            "type": "() => any"
          },
          {
            "name": "clearIcon",
            "description": {
              "zh": "自定义清除图标",
              "en": "Custom clear icon"
            },
            "type": "() => any"
          },
          {
            "name": "addonBefore",
            "description": {
              "zh": "带标签的 input，设置前置标签，请使用 Space.Compact 替换",
              "en": "The label text displayed before (on the left side of) the input field, please use Space.Compact instead"
            },
            "type": "() => any"
          },
          {
            "name": "addonAfter",
            "description": {
              "zh": "带标签的 input，设置后置标签，请使用 Space.Compact 替换",
              "en": "The label text displayed after (on the right side of) the input field, please use Space.Compact instead"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "prefix",
      "input",
      "suffix",
      "actions",
      "action",
      "clear"
    ]
  },
  "input": {
    "subtitle": "输入框",
    "description": {
      "zh": "通过鼠标或键盘输入内容，是最基础的表单域的包装。",
      "en": "Through mouse or keyboard input content, it is the most basic form field wrapper."
    },
    "whenToUse": {
      "zh": [
        "需要用户输入表单域内容时。",
        "提供组合型输入框，带搜索的输入框，还可以进行大小选择。"
      ],
      "en": [
        "A user input in a form field is needed.",
        "A search input is required."
      ]
    },
    "api": [
      {
        "name": "~~addonAfter~~",
        "description": {
          "zh": "带标签的 input，设置后置标签，请使用 Space.Compact 替换",
          "en": "The label text displayed after (on the right side of) the input field, please use Space.Compact instead"
        },
        "type": "VueNode"
      },
      {
        "name": "~~addonBefore~~",
        "description": {
          "zh": "带标签的 input，设置前置标签，请使用 Space.Compact 替换",
          "en": "The label text displayed before (on the left side of) the input field, please use Space.Compact instead"
        },
        "type": "VueNode"
      },
      {
        "name": "allowClear",
        "description": {
          "zh": "是否显示清除按钮",
          "en": "Whether to show a clear button"
        },
        "type": "boolean | AllowClearConfig",
        "defaultValue": "false"
      },
      {
        "name": "~~bordered~~",
        "description": {
          "zh": "是否有边框, 请使用 variant 替换",
          "en": "Whether has border style, please use variant instead"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
      },
      {
        "name": "count",
        "description": {
          "zh": "字符计数配置",
          "en": "Character count config"
        },
        "type": "CountConfig"
      },
      {
        "name": "defaultValue",
        "description": {
          "zh": "输入框默认内容",
          "en": "The initial input content"
        },
        "type": "string"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "是否禁用状态，默认为 false",
          "en": "Whether the input is disabled"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "id",
        "description": {
          "zh": "输入框的 id",
          "en": "The ID for input"
        },
        "type": "string"
      },
      {
        "name": "maxlength",
        "description": {
          "zh": "最大长度",
          "en": "The maximum number of characters in Input"
        },
        "type": "number"
      },
      {
        "name": "prefix",
        "description": {
          "zh": "带有前缀图标的 input",
          "en": "Customize prefix icon"
        },
        "type": "VueNode"
      },
      {
        "name": "showCount",
        "description": {
          "zh": "是否展示字数",
          "en": "Whether to show character count"
        },
        "type": "boolean | { formatter: (info: { value: string, count: number, maxLength?: number }) => VueNode }",
        "defaultValue": "false"
      },
      {
        "name": "status",
        "description": {
          "zh": "设置校验状态",
          "en": "Set validation status"
        },
        "type": "'error' | 'warning'"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "size",
        "description": {
          "zh": "控件大小。注：标准表单内的输入框大小限制为 medium",
          "en": "The size of the input box. Note: in the context of a form, the medium size is used"
        },
        "type": "large | medium | small"
      },
      {
        "name": "suffix",
        "description": {
          "zh": "带有后缀图标的 input",
          "en": "Customize suffix icon"
        },
        "type": "-"
      },
      {
        "name": "type",
        "description": {
          "zh": "声明 input 类型，同原生 input 标签的 type 属性，见：MDN(请直接使用 Input.TextArea 代替 type=\"textarea\")",
          "en": "The type of input, see: MDN( use Input.TextArea instead of type=\"textarea\")"
        },
        "type": "string",
        "defaultValue": "text"
      },
      {
        "name": "value",
        "description": {
          "zh": "输入框内容，支持 v-model:value",
          "en": "The input content value, support v-model:value"
        },
        "type": "string"
      },
      {
        "name": "variant",
        "description": {
          "zh": "形态变体",
          "en": "Variants of Input"
        },
        "type": "outlined | borderless | filled | underlined",
        "defaultValue": "outlined"
      },
      {
        "name": "事件",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "change",
        "description": {
          "zh": "输入框内容变化时的回调",
          "en": "Callback when user input"
        },
        "type": "function(e)"
      },
      {
        "name": "pressEnter",
        "description": {
          "zh": "按下回车的回调",
          "en": "The callback function that is triggered when Enter key is pressed"
        },
        "type": "function(e)"
      },
      {
        "name": "clear",
        "description": {
          "zh": "按下清除按钮的回调",
          "en": "Callback when click the clear button"
        },
        "type": "() => void"
      },
      {
        "name": "名称",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "参数",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "blur",
        "description": {
          "zh": "取消焦点",
          "en": "Remove focus"
        },
        "type": "-"
      },
      {
        "name": "focus",
        "description": {
          "zh": "获取焦点",
          "en": "Get focus"
        },
        "type": "(option?: { preventScroll?: boolean, cursor?: 'start' | 'end' | 'all' })"
      },
      {
        "name": "setSelectionRange",
        "description": {
          "zh": "设置文本选区的起止位置",
          "en": "Set the start and end position of the text selection"
        },
        "type": "(start: number, end: number, direction?: 'forward' | 'backward' | 'none')"
      },
      {
        "name": "select",
        "description": {
          "zh": "选中输入框中的内容",
          "en": "Select the contents of the input"
        },
        "type": "-"
      },
      {
        "name": "input",
        "description": {
          "zh": "原生 input 元素",
          "en": "The native input element"
        },
        "type": "-"
      },
      {
        "name": "nativeElement",
        "description": {
          "zh": "获取原生 DOM 元素",
          "en": "The native DOM element"
        },
        "type": "-"
      },
      {
        "name": "插槽",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "prefix",
        "description": {
          "zh": "自定义前缀图标",
          "en": "Customize prefix icon"
        },
        "type": "-"
      },
      {
        "name": "suffix",
        "description": {
          "zh": "自定义后缀图标",
          "en": "Customize suffix icon"
        },
        "type": "-"
      },
      {
        "name": "clearIcon",
        "description": {
          "zh": "自定义清除图标（需搭配allowClear属性使用）",
          "en": "Customize clear icon (to be used with allowClear attribute)"
        },
        "type": "-"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "TextArea",
          "en": "TextArea"
        },
        "rows": [
          {
            "name": "autoSize",
            "description": {
              "zh": "自适应内容高度，可设置为 true | false 或对象：{ minRows: 2, maxRows: 6 }",
              "en": "Height auto size feature, can be set to true | false or an object { minRows: 2, maxRows: 6 }"
            },
            "type": "boolean | object",
            "defaultValue": "false"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
            },
            "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
          },
          {
            "name": "名称",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "参数",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "blur",
            "description": {
              "zh": "取消焦点",
              "en": "Remove focus"
            },
            "type": "-"
          },
          {
            "name": "focus",
            "description": {
              "zh": "获取焦点",
              "en": "Get focus"
            },
            "type": "(option?: { preventScroll?: boolean, cursor?: 'start' | 'end' | 'all' })"
          },
          {
            "name": "resizableTextArea",
            "description": {
              "zh": "可调整大小的 textarea 实例，其 textArea 属性为原生 textarea 元素",
              "en": "The resizable textarea instance, whose textArea property is the native textarea element"
            },
            "type": "-"
          },
          {
            "name": "nativeElement",
            "description": {
              "zh": "包裹元素，无包裹时为原生 textarea 元素",
              "en": "The wrapper element, or the native textarea element when no wrapper"
            },
            "type": "-"
          }
        ]
      },
      {
        "title": {
          "zh": "InputSearch",
          "en": "InputSearch"
        },
        "rows": [
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
          },
          {
            "name": "enterButton",
            "description": {
              "zh": "是否有确认按钮，可设为按钮文字。该属性会与 addonAfter 冲突。",
              "en": "false displays the default button color, true uses the primary color, or you can provide a custom button. Conflicts with addonAfter."
            },
            "type": "VueNode",
            "defaultValue": "false"
          },
          {
            "name": "loading",
            "description": {
              "zh": "搜索 loading",
              "en": "Search box with loading"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "searchIcon",
            "description": {
              "zh": "自定义搜索图标",
              "en": "Customize the search icon, effective when enterButton is a boolean, takes priority over the searchIcon prop"
            },
            "type": "VueNode"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
            },
            "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
          },
          {
            "name": "variant",
            "description": {
              "zh": "形态变体",
              "en": "Variants of Input"
            },
            "type": "outlined | borderless | filled | underlined",
            "defaultValue": "outlined"
          },
          {
            "name": "事件",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "search",
            "description": {
              "zh": "点击搜索图标、清除图标，或按下回车键时的回调",
              "en": "The callback function triggered when you click on the search-icon, the clear-icon or press the Enter key"
            },
            "type": "function(value, event, { source: \"input\" | \"clear\" })"
          },
          {
            "name": "插槽",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "searchIcon",
            "description": {
              "zh": "自定义搜索图标，enterButton 为 boolean 时生效，优先级高于 searchIcon 属性",
              "en": "Customize the search icon, effective when enterButton is a boolean, takes priority over the searchIcon prop"
            },
            "type": "-"
          }
        ]
      },
      {
        "title": {
          "zh": "InputPassword",
          "en": "InputPassword"
        },
        "rows": [
          {
            "name": "classes",
            "description": {
              "zh": "语义化结构 class",
              "en": "Semantic DOM class"
            },
            "type": "Record<SemanticDOM, string>"
          },
          {
            "name": "iconRender",
            "description": {
              "zh": "自定义切换按钮",
              "en": "Custom toggle button"
            },
            "type": "(visible) => VueNode",
            "defaultValue": "(visible) => (visible ? <EyeOutlined /> : <EyeInvisibleOutlined />)"
          },
          {
            "name": "iconVisible",
            "description": {
              "zh": "密码是否可见，支持 v-model:icon-visible",
              "en": "Whether the password is visible, support v-model:icon-visible"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "styles",
            "description": {
              "zh": "语义化结构 style",
              "en": "Semantic DOM style"
            },
            "type": "Record<SemanticDOM, CSSProperties>"
          },
          {
            "name": "variant",
            "description": {
              "zh": "形态变体",
              "en": "Variants of Input"
            },
            "type": "outlined | borderless | filled | underlined",
            "defaultValue": "outlined"
          },
          {
            "name": "visibilityToggle",
            "description": {
              "zh": "是否显示切换按钮或者控制密码显隐",
              "en": "Whether show toggle button or control password visible"
            },
            "type": "boolean | VisibilityToggle",
            "defaultValue": "true"
          }
        ]
      },
      {
        "title": {
          "zh": "InputOTP",
          "en": "InputOTP"
        },
        "rows": [
          {
            "name": "autoComplete",
            "description": {
              "zh": "输入元素的 autocomplete 属性，例如 one-time-code 可用于 OTP 自动填充",
              "en": "The autocomplete attribute for input elements, e.g. one-time-code for OTP autofill"
            },
            "type": "string"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
          },
          {
            "name": "defaultValue",
            "description": {
              "zh": "设置初始默认值",
              "en": "Default value"
            },
            "type": "string"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "是否禁用",
              "en": "Whether the input is disabled"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "formatter",
            "description": {
              "zh": "格式化展示，留空字段会被 填充",
              "en": "Format display, blank fields will be filled with"
            },
            "type": "(value: string) => string"
          },
          {
            "name": "separator",
            "description": {
              "zh": "分隔符，在指定索引的输入框后渲染分隔符",
              "en": "render the separator after the input box of the specified index"
            },
            "type": "VueNode | ((i: number) => VueNode)"
          },
          {
            "name": "mask",
            "description": {
              "zh": "自定义展示，和 formatter 的区别是不会修改原始值",
              "en": "Custom display, the original value will not be modified"
            },
            "type": "boolean | string",
            "defaultValue": "false"
          },
          {
            "name": "length",
            "description": {
              "zh": "输入元素数量",
              "en": "The number of input elements"
            },
            "type": "number",
            "defaultValue": "6"
          },
          {
            "name": "status",
            "description": {
              "zh": "设置校验状态",
              "en": "Set validation status"
            },
            "type": "'error' | 'warning'"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
            },
            "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
          },
          {
            "name": "size",
            "description": {
              "zh": "输入框大小",
              "en": "The size of the input box"
            },
            "type": "small | medium | large",
            "defaultValue": "medium"
          },
          {
            "name": "type",
            "description": {
              "zh": "声明 input 类型，同原生 input 标签的 type 属性，见：MDN。设置 mask 时默认为 password",
              "en": "The type of input, see: MDN. Defaults to password when mask is set"
            },
            "type": "string",
            "defaultValue": "text"
          },
          {
            "name": "variant",
            "description": {
              "zh": "形态变体",
              "en": "Variants of Input"
            },
            "type": "outlined | borderless | filled | underlined",
            "defaultValue": "outlined"
          },
          {
            "name": "value",
            "description": {
              "zh": "输入框内容",
              "en": "The input content value"
            },
            "type": "string"
          },
          {
            "name": "事件",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "change",
            "description": {
              "zh": "当输入框内容全部填充时触发回调",
              "en": "Trigger when all the fields are filled"
            },
            "type": "(value: string) => void"
          },
          {
            "name": "focus",
            "description": {
              "zh": "输入框聚焦时触发的回调",
              "en": "Get focus"
            },
            "type": "(event: FocusEvent) => void"
          },
          {
            "name": "blur",
            "description": {
              "zh": "焦点离开整个控件时触发的回调",
              "en": "Remove focus"
            },
            "type": "(event: FocusEvent) => void",
            "defaultValue": "1.9.0"
          },
          {
            "name": "input",
            "description": {
              "zh": "输入值变化时触发的回调",
              "en": "Trigger when the input value changes"
            },
            "type": "(value: string[]) => void"
          },
          {
            "name": "名称",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "参数",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "blur",
            "description": {
              "zh": "取消焦点",
              "en": "Remove focus"
            },
            "type": "-"
          },
          {
            "name": "focus",
            "description": {
              "zh": "获取焦点",
              "en": "Get focus"
            },
            "type": "-"
          },
          {
            "name": "nativeElement",
            "description": {
              "zh": "最外层 div 元素",
              "en": "The outermost div element"
            },
            "type": "-"
          }
        ]
      },
      {
        "title": {
          "zh": "Types",
          "en": "Types"
        },
        "rows": [
          {
            "name": "clearIcon",
            "description": {
              "zh": "自定义清除图标",
              "en": "Custom clear icon"
            },
            "type": "VueNode"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "禁用清除按钮",
              "en": "Disable the clear button"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "tabIndex",
            "description": {
              "zh": "清除按钮的 Tab 键顺序。-1 表示不参与 Tab 键导航",
              "en": "Tab order of the clear button. -1 excludes it from Tab navigation"
            },
            "type": "number",
            "defaultValue": "0"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "prefix",
      "input",
      "suffix",
      "count",
      "clear"
    ]
  },
  "layout": {
    "subtitle": "布局",
    "description": {
      "zh": "协助进行页面级整体布局。",
      "en": "Handling the overall layout of a page."
    },
    "whenToUse": {
      "zh": [],
      "en": []
    },
    "api": [
      {
        "name": "hasSider",
        "description": {
          "zh": "表示子元素里有 Sider，一般不用指定。可用于服务端渲染时避免样式闪动",
          "en": "Whether contain Sider in children, don't have to assign it normally. Useful in ssr avoid style flickering"
        },
        "type": "boolean"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "LayoutSider",
          "en": "LayoutSider"
        },
        "rows": [
          {
            "name": "breakpoint",
            "description": {
              "zh": "触发响应式布局的断点",
              "en": "The callback function, executed when breakpoints changed"
            },
            "type": "xs | sm | md | lg | xl | xxl | xxxl"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义 Sider 组件内部各语义化结构（root、body）的 class，支持对象或函数",
              "en": "Semantic structure class (root, body) for the Sider, supports object or function"
            },
            "type": "Record<string, string> | (info: { props }) => Record<string, string>"
          },
          {
            "name": "collapsed",
            "description": {
              "zh": "当前收起状态",
              "en": "To set the current status"
            },
            "type": "boolean"
          },
          {
            "name": "collapsedWidth",
            "description": {
              "zh": "收缩宽度，设置为 0 会出现特殊 trigger",
              "en": "Width of the collapsed sidebar, by setting to 0 a special trigger will appear"
            },
            "type": "number | string",
            "defaultValue": "80"
          },
          {
            "name": "collapsible",
            "description": {
              "zh": "是否可收起",
              "en": "Whether can be collapsed"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "reverseArrow",
            "description": {
              "zh": "翻转折叠提示箭头的方向，当 Sider 在右边时可以使用",
              "en": "Reverse direction of arrow, for a sider that expands from the right"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义 Sider 组件内部各语义化结构（root、body）的行内 style，支持对象或函数",
              "en": "Semantic structure inline style (root, body) for the Sider, supports object or function"
            },
            "type": "Record<string, CSSProperties> | (info: { props }) => Record<string, CSSProperties>"
          },
          {
            "name": "theme",
            "description": {
              "zh": "主题颜色",
              "en": "Color theme of the sidebar"
            },
            "type": "light | dark",
            "defaultValue": "dark"
          },
          {
            "name": "trigger",
            "description": {
              "zh": "自定义 trigger，设置为 null 时隐藏 trigger",
              "en": "Specify the customized trigger, set to null to hide the trigger"
            },
            "type": "VueNode"
          },
          {
            "name": "width",
            "description": {
              "zh": "宽度",
              "en": "Width of the sidebar"
            },
            "type": "number | string",
            "defaultValue": "200"
          },
          {
            "name": "zeroWidthTriggerStyle",
            "description": {
              "zh": "指定当 collapsedWidth 为 0 时出现的特殊 trigger 的样式",
              "en": "To customize the styles of the special trigger that appears when collapsedWidth is 0"
            },
            "type": "object"
          },
          {
            "name": "参数",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "默认值"
          },
          {
            "name": "------------",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "----------------------------",
            "defaultValue": "---"
          },
          {
            "name": "breakpoint",
            "description": {
              "zh": "触发响应式布局断点时的回调",
              "en": "The callback function, executed when breakpoints changed"
            },
            "type": "(broken: boolean) => void"
          },
          {
            "name": "collapse",
            "description": {
              "zh": "展开-收起时的回调函数，有点击 trigger 以及响应式反馈两种方式可以触发",
              "en": "The callback function, executed by clicking the trigger or activating the responsive layout"
            },
            "type": "(collapsed: boolean, type: string) => void"
          },
          {
            "name": "名称",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "参数"
          },
          {
            "name": "-------",
            "description": {
              "zh": "--------------",
              "en": "--------------"
            },
            "type": "----"
          },
          {
            "name": "trigger",
            "description": {
              "zh": "自定义 trigger，设置为 null 时隐藏 trigger",
              "en": "Specify the customized trigger, set to null to hide the trigger"
            },
            "type": "-"
          }
        ]
      }
    ],
    "semanticNames": []
  },
  "listy": {
    "subtitle": "虚拟列表",
    "description": {
      "zh": "高性能列表，支持分组，并可为长列表开启虚拟滚动。",
      "en": "A high-performance list that supports grouping and can virtualize long data sets."
    },
    "whenToUse": {
      "zh": [
        "需要渲染长列表，又不想为每一行都付出挂载成本时 —— 开启 virtual 后只渲染视口内的行。",
        "列表需要分组，并让分组标题吸顶时。",
        "需要以命令式方式控制滚动位置（跳到某一项、某个分组或某个像素位置）时。"
      ],
      "en": [
        "When you need to render a long list without paying the cost of mounting every row — enable virtual to render only the rows in view.",
        "When the list needs grouped sections with sticky headers.",
        "When you need imperative control over scroll position (jump to an item, a group, or a pixel offset)."
      ]
    },
    "api": [
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
      },
      {
        "name": "group",
        "description": {
          "zh": "分组配置，见下方 Group",
          "en": "Grouping config, see Group below"
        },
        "type": "Group<T, K>"
      },
      {
        "name": "height",
        "description": {
          "zh": "滚动容器高度，内容超出后滚动",
          "en": "Height of the scroll container; content scrolls when it overflows"
        },
        "type": "number"
      },
      {
        "name": "itemRender",
        "description": {
          "zh": "渲染单行",
          "en": "Render a single row"
        },
        "type": "(item: T, index: number) => VNode"
      },
      {
        "name": "items",
        "description": {
          "zh": "列表数据源",
          "en": "Data source of the list"
        },
        "type": "T[]",
        "defaultValue": "[]"
      },
      {
        "name": "rowHoverable",
        "description": {
          "zh": "列表行是否开启 hover 交互",
          "en": "Whether rows are hoverable"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "rowKey",
        "description": {
          "zh": "每一项的唯一键，字段名或取值函数",
          "en": "Unique key of an item, a field name or a getter"
        },
        "type": "keyof T | (item: T, index: number) => Key"
      },
      {
        "name": "scrollWidth",
        "description": {
          "zh": "内容的横向滚动宽度，超出容器宽度时可横向滚动，仅在 virtual 下生效",
          "en": "Horizontal scroll width of the content; scrolls horizontally when it exceeds the container, only works with virtual"
        },
        "type": "number"
      },
      {
        "name": "sticky",
        "description": {
          "zh": "分组标题是否吸顶",
          "en": "Whether group headers stick to the top"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props })=> Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "virtual",
        "description": {
          "zh": "是否开启虚拟滚动，仅渲染视口内的行，需配合 height 使用",
          "en": "Whether to enable virtual scrolling, rendering only rows in view, requires height"
        },
        "type": "boolean",
        "defaultValue": "false"
      }
    ],
    "events": [
      {
        "name": "scroll",
        "description": {
          "zh": "原生滚动事件回调",
          "en": "Native scroll event handler"
        },
        "type": "(e: Event) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "itemRender",
            "description": {
              "zh": "自定义项渲染插槽",
              "en": "Render a single row"
            },
            "type": "(item: any) => any"
          }
        ]
      },
      {
        "title": {
          "zh": "Group",
          "en": "Group"
        },
        "rows": [
          {
            "name": "key",
            "description": {
              "zh": "计算每条数据所属的分组键，返回值相同的数据归为一组",
              "en": "Compute the group key an item belongs to; items with the same key are grouped together"
            },
            "type": "(item: T) => K"
          },
          {
            "name": "title",
            "description": {
              "zh": "渲染分组标题，入参为分组键与该组数据",
              "en": "Render the group header; receives the group key and its items"
            },
            "type": "(groupKey: K, items: T[]) => VNode"
          }
        ]
      },
      {
        "title": {
          "zh": "Ref",
          "en": "Ref"
        },
        "rows": [
          {
            "name": "scrollTo",
            "description": {
              "zh": "滚动到某个位置、某一项或某个分组",
              "en": "Scroll to a position, an item, or a group"
            },
            "type": "(config?: ListyScrollToConfig) => void"
          },
          {
            "name": "形态",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "-"
          },
          {
            "name": "-------------------------------",
            "description": {
              "zh": "-----------------------------------",
              "en": "-----------------------------------------------"
            },
            "type": "-"
          },
          {
            "name": "number",
            "description": {
              "zh": "滚动到某个像素位置（scrollTop）",
              "en": "Scroll to a pixel offset (scrollTop)"
            },
            "type": "-"
          },
          {
            "name": "{ top?, left? }",
            "description": {
              "zh": "滚动到绝对像素坐标",
              "en": "Scroll to an absolute pixel position"
            },
            "type": "-"
          },
          {
            "name": "{ key, align?, offset? }",
            "description": {
              "zh": "滚动到 rowKey 等于 key 的数据项",
              "en": "Scroll to the item whose rowKey matches key"
            },
            "type": "-"
          },
          {
            "name": "{ groupKey, align?, offset? }",
            "description": {
              "zh": "滚动到某个分组标题",
              "en": "Scroll to a group header"
            },
            "type": "-"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "item",
      "groupHeader"
    ]
  },
  "masonry": {
    "subtitle": "瀑布流",
    "description": {
      "zh": "",
      "en": "A masonry layout component for displaying content with different heights."
    },
    "whenToUse": {
      "zh": [
        "展示不规则高度的图片或卡片时",
        "需要按照列数均匀分布内容时",
        "需要响应式调整列数时"
      ],
      "en": [
        "When displaying images or cards with irregular heights.",
        "When content needs to be evenly distributed in columns.",
        "When column count needs to be responsive."
      ]
    },
    "api": [
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
      },
      {
        "name": "styles",
        "description": {
          "zh": "语义化结构 style，支持对象和函数形式",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "columns",
        "description": {
          "zh": "列数，可以是固定值或响应式配置",
          "en": "Number of columns, can be a fixed value or a responsive configuration"
        },
        "type": "number | { xs?: number; sm?: number; md?: number; lg?: number; xl?: number; xxl?: number; xxxl?: number }",
        "defaultValue": "3"
      },
      {
        "name": "fresh",
        "description": {
          "zh": "是否持续监听子项尺寸变化",
          "en": "Whether to continuously monitor the size changes of child items"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "gutter",
        "description": {
          "zh": "间距，可以是固定值、响应式配置或水平垂直间距配置",
          "en": "Spacing, can be a fixed value, responsive configuration, or a configuration for horizontal and vertical spacing"
        },
        "type": "Gap | [Gap, Gap]",
        "defaultValue": "0"
      },
      {
        "name": "items",
        "description": {
          "zh": "瀑布流项",
          "en": "Masonry items"
        },
        "type": "MasonryItem[]"
      },
      {
        "name": "itemRender",
        "description": {
          "zh": "自定义项渲染",
          "en": "Custom item rendering function"
        },
        "type": "(itemInfo: MasonryItem & { index: number }) => VueNode"
      }
    ],
    "events": [
      {
        "name": "layoutChange",
        "description": {
          "zh": "列排序回调",
          "en": "Callback for column sorting changes"
        },
        "type": "(sortInfo: { key: Key; column: number }[]) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "itemRender",
            "description": {
              "zh": "自定义项渲染插槽",
              "en": "Custom item rendering slot"
            },
            "type": "(itemInfo: MasonryItem & { index: number }) => VueNode"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "item"
    ]
  },
  "mentions": {
    "subtitle": "提及",
    "description": {
      "zh": "用于在输入中提及某人或某事。",
      "en": "Used to mention someone or something in an input."
    },
    "whenToUse": {
      "zh": [
        "用于在输入中提及某人或某事，常用于发布、聊天或评论功能。"
      ],
      "en": [
        "When you need to mention someone or something."
      ]
    },
    "api": [
      {
        "name": "loading",
        "description": {
          "zh": "加载中状态",
          "en": "Indicate loading state"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "status",
        "description": {
          "zh": "设置校验状态",
          "en": "Set validation status"
        },
        "type": "InputStatus"
      },
      {
        "name": "options",
        "description": {
          "zh": "选项配置",
          "en": "Option Configuration"
        },
        "type": "MentionsOptionProps[]",
        "defaultValue": "[]"
      },
      {
        "name": "filterOption",
        "description": {
          "zh": "自定义过滤逻辑",
          "en": "Customize filter option logic"
        },
        "type": "false | (input: string, option: OptionProps) => boolean"
      },
      {
        "name": "validateSearch",
        "description": {
          "zh": "自定义搜索文本的校验逻辑，返回 false 时不显示建议列表",
          "en": "Custom validation for search text. Return false to hide suggestions."
        },
        "type": "(text: string, split?: string) => boolean"
      },
      {
        "name": "popupClassName",
        "description": {
          "zh": "下拉菜单的 className 属性",
          "en": "The className of dropdown menu"
        },
        "type": "string"
      },
      {
        "name": "popupRender",
        "description": {
          "zh": "自定义下拉菜单渲染",
          "en": "Customize the dropdown menu rendering"
        },
        "type": "(menu: VueNode) => VueNode"
      },
      {
        "name": "variant",
        "description": {
          "zh": "形态变体",
          "en": "Variants of Input"
        },
        "type": "Variant",
        "defaultValue": "outlined"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "MentionsClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "MentionsStylesType"
      },
      {
        "name": "size",
        "description": {
          "zh": "控件大小",
          "en": "The size of the input box"
        },
        "type": "large | medium | small"
      },
      {
        "name": "labelRender",
        "description": {
          "zh": "自定义选项内容渲染",
          "en": "Customize the rendering of option content"
        },
        "type": "(ctx: { option: MentionsOptionProps, index: number }) => any"
      },
      {
        "name": "allowClear",
        "description": {
          "zh": "是否显示清除按钮",
          "en": "Whether to show a clear button"
        },
        "type": "boolean | AllowClearConfig",
        "defaultValue": "false"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "是否禁用",
          "en": "Whether disabled"
        },
        "type": "boolean"
      }
    ],
    "events": [
      {
        "name": "focus",
        "description": {
          "zh": "获得焦点时触发",
          "en": "Trigger when mentions get focus"
        },
        "type": "(event: FocusEvent) => void"
      },
      {
        "name": "blur",
        "description": {
          "zh": "失去焦点时触发",
          "en": "Trigger when mentions lose focus"
        },
        "type": "(event: FocusEvent) => void"
      },
      {
        "name": "change",
        "description": {
          "zh": "值改变时触发",
          "en": "Trigger when value changed"
        },
        "type": "(value: string) => void"
      },
      {
        "name": "clear",
        "description": {
          "zh": "点击清除按钮时触发",
          "en": "Trigger when clicking the clear button"
        },
        "type": "() => void"
      },
      {
        "name": "select",
        "description": {
          "zh": "选择选项时触发",
          "en": "Trigger when user select the option"
        },
        "type": "(option: MentionsOptionProps, prefix: string) => void"
      },
      {
        "name": "popupScroll",
        "description": {
          "zh": "滚动时触发",
          "en": "Trigger when mentions scroll"
        },
        "type": "(event: Event) => void"
      },
      {
        "name": "search",
        "description": {
          "zh": "搜索时触发",
          "en": "Trigger when prefix hit"
        },
        "type": "(text: string, prefix: string) => void"
      },
      {
        "name": "resize",
        "description": {
          "zh": "文本域尺寸改变时触发",
          "en": "Trigger when the textarea is resized"
        },
        "type": "(size: { width: number, height: number }) => void"
      }
    ],
    "methods": [
      {
        "name": "blur()",
        "description": {
          "zh": "移除焦点",
          "en": "Remove focus"
        },
        "type": "-"
      },
      {
        "name": "focus()",
        "description": {
          "zh": "获取焦点",
          "en": "Get focus"
        },
        "type": "-"
      },
      {
        "name": "nativeElement",
        "description": {
          "zh": "返回 Mentions 的 DOM 节点",
          "en": "Returns the DOM node of the Mentions"
        },
        "type": "-"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "AllowClearConfig",
          "en": "AllowClearConfig"
        },
        "rows": [
          {
            "name": "clearIcon",
            "description": {
              "zh": "自定义清除图标",
              "en": "Custom clear icon"
            },
            "type": "VueNode"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "禁用清除按钮",
              "en": "Disable the clear button"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "tabIndex",
            "description": {
              "zh": "清除按钮的 Tab 键顺序。-1 表示不参与 Tab 键导航",
              "en": "Tab order of the clear button. -1 excludes it from Tab navigation"
            },
            "type": "number",
            "defaultValue": "0"
          }
        ]
      },
      {
        "title": {
          "zh": "Option",
          "en": "Option"
        },
        "rows": [
          {
            "name": "value",
            "description": {
              "zh": "选择时填充的值",
              "en": "Value inserted when selected"
            },
            "type": "string"
          },
          {
            "name": "key",
            "description": {
              "zh": "选项的 key 值",
              "en": "The key value of the option"
            },
            "type": "string"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "是否可选",
              "en": "Whether the option is disabled"
            },
            "type": "boolean"
          },
          {
            "name": "class",
            "description": {
              "zh": "选项的 class 名",
              "en": "Class name of the option"
            },
            "type": "string"
          },
          {
            "name": "style",
            "description": {
              "zh": "选项样式",
              "en": "The style of the option"
            },
            "type": "CSSProperties"
          }
        ]
      },
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "suffix",
            "description": {
              "zh": "自定义后缀内容",
              "en": "Customize the suffix content"
            },
            "type": "() => any"
          },
          {
            "name": "popupRender",
            "description": {
              "zh": "自定义下拉菜单渲染",
              "en": "Customize the dropdown menu rendering"
            },
            "type": "(menu: VueNode) => VueNode"
          },
          {
            "name": "labelRender",
            "description": {
              "zh": "自定义选项内容渲染",
              "en": "Customize the rendering of option content"
            },
            "type": "(ctx: { option: MentionsOptionProps, index: number }) => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "textarea",
      "suffix",
      "popup"
    ]
  },
  "menu": {
    "subtitle": "导航菜单",
    "description": {
      "zh": "为页面和功能提供导航的菜单列表。",
      "en": "A versatile menu for navigation."
    },
    "whenToUse": {
      "zh": [
        "导航菜单是一个网站的灵魂，用户依赖导航在各个页面中进行跳转。一般分为顶部导航和侧边导航，顶部导航提供全局性的类目和功能，侧边导航提供多级结构来收纳和排列网站架构。",
        "更多布局和导航的使用可以参考：通用布局。"
      ],
      "en": [
        "Navigation is an important part of any website, as a good navigation setup allows users to move around the site quickly and efficiently. Antdv Next offers two navigation options: top and side. Top navigation provides all the categories and functions of the website. Side navigation provides the multi-level structure of the website.",
        "More layouts with navigation: Layout."
      ]
    },
    "api": [
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "MenuClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "MenuStylesType"
      },
      {
        "name": "rootClass",
        "description": {
          "zh": "根节点样式类",
          "en": "Root container class"
        },
        "type": "string"
      },
      {
        "name": "defaultOpenKeys",
        "description": {
          "zh": "初始展开的 SubMenu 菜单项 key 数组",
          "en": "Array with the keys of default opened sub menus"
        },
        "type": "string[]"
      },
      {
        "name": "defaultSelectedKeys",
        "description": {
          "zh": "初始选中的菜单项 key 数组",
          "en": "Array with the keys of default selected menu items"
        },
        "type": "string[]"
      },
      {
        "name": "expandIcon",
        "description": {
          "zh": "自定义展开图标",
          "en": "Custom expand icon of submenu"
        },
        "type": "VueNode | ((props: SubMenuProps & { isSubMenu: boolean }) => VueNode)"
      },
      {
        "name": "forceSubMenuRender",
        "description": {
          "zh": "在子菜单展示之前就渲染进 DOM",
          "en": "Render submenu into DOM before it becomes visible"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "inlineCollapsed",
        "description": {
          "zh": "inline 时菜单是否收起状态",
          "en": "Specifies the collapsed status when menu is inline mode"
        },
        "type": "boolean"
      },
      {
        "name": "inlineIndent",
        "description": {
          "zh": "inline 模式的菜单缩进宽度",
          "en": "Indent (in pixels) of inline menu items on each level"
        },
        "type": "number",
        "defaultValue": "24"
      },
      {
        "name": "items",
        "description": {
          "zh": "菜单内容",
          "en": "Menu item content"
        },
        "type": "ItemType[]"
      },
      {
        "name": "mode",
        "description": {
          "zh": "菜单类型，现在支持垂直、水平、和内嵌模式三种",
          "en": "Type of menu"
        },
        "type": "vertical | horizontal | inline",
        "defaultValue": "vertical"
      },
      {
        "name": "multiple",
        "description": {
          "zh": "是否允许多选",
          "en": "Allows selection of multiple items"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "openKeys",
        "description": {
          "zh": "当前展开的 SubMenu 菜单项 key 数组",
          "en": "Array with the keys of currently opened sub-menus"
        },
        "type": "string[]"
      },
      {
        "name": "overflowedIndicator",
        "description": {
          "zh": "用于自定义 Menu 水平空间不足时的省略收缩的图标",
          "en": "Customized the ellipsis icon when menu is collapsed horizontally"
        },
        "type": "VueNode",
        "defaultValue": "<EllipsisOutlined />"
      },
      {
        "name": "selectable",
        "description": {
          "zh": "是否允许选中",
          "en": "Allows selecting menu items"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "selectedKeys",
        "description": {
          "zh": "当前选中的菜单项 key 数组",
          "en": "Array with the keys of currently selected menu items"
        },
        "type": "string[]"
      },
      {
        "name": "subMenuCloseDelay",
        "description": {
          "zh": "用户鼠标离开子菜单后关闭延时，单位：秒",
          "en": "Delay time to hide submenu when mouse leaves (in seconds)"
        },
        "type": "number",
        "defaultValue": "0.1"
      },
      {
        "name": "subMenuOpenDelay",
        "description": {
          "zh": "用户鼠标进入子菜单后开启延时，单位：秒",
          "en": "Delay time to show submenu when mouse enters, (in seconds)"
        },
        "type": "number",
        "defaultValue": "0"
      },
      {
        "name": "tooltip",
        "description": {
          "zh": "配置 inline 折叠时的 MenuItem 悬浮提示，设为 false 可关闭",
          "en": "Config tooltip props for menu items in inline collapsed mode. Set to false to disable."
        },
        "type": "false | TooltipProps"
      },
      {
        "name": "theme",
        "description": {
          "zh": "主题颜色",
          "en": "Color theme of the menu"
        },
        "type": "light | dark",
        "defaultValue": "light"
      },
      {
        "name": "triggerSubMenuAction",
        "description": {
          "zh": "SubMenu 展开/关闭的触发行为",
          "en": "Which action can trigger submenu open/close"
        },
        "type": "hover | click",
        "defaultValue": "hover"
      },
      {
        "name": "getPopupContainer",
        "description": {
          "zh": "菜单弹出层渲染容器，默认渲染到 body",
          "en": "To set the container of the submenu popup. The default is to create a div element in body, but you can reset it to the scrolling area and make a relative reposition"
        },
        "type": "(triggerNode: HTMLElement) => HTMLElement",
        "defaultValue": "() => document.body"
      },
      {
        "name": "itemIcon",
        "description": {
          "zh": "自定义菜单项图标渲染",
          "en": "Custom menu item icon render"
        },
        "type": "(props: MenuItemProps & RenderIconInfo) => any"
      },
      {
        "name": "labelRender",
        "description": {
          "zh": "自定义菜单项标签渲染",
          "en": "Custom label render"
        },
        "type": "(item: RenderItem) => any"
      },
      {
        "name": "iconRender",
        "description": {
          "zh": "自定义菜单项图标渲染（items 模式）",
          "en": "Custom icon render (items mode)"
        },
        "type": "(item: RenderItem) => any"
      },
      {
        "name": "extraRender",
        "description": {
          "zh": "自定义菜单项额外内容渲染",
          "en": "Custom extra render"
        },
        "type": "(item: RenderItem) => any"
      },
      {
        "name": "popupRender",
        "description": {
          "zh": "自定义子菜单的弹出框",
          "en": "Custom popup renderer for submenu"
        },
        "type": "(node: VueNode, info: { item: SubMenuProps; keys: string[] }) => VueNode"
      }
    ],
    "events": [
      {
        "name": "click",
        "description": {
          "zh": "点击 MenuItem 调用此函数",
          "en": "Called when a menu item is clicked"
        },
        "type": "(info: MenuInfo) => void"
      },
      {
        "name": "select",
        "description": {
          "zh": "被选中时调用",
          "en": "Called when a menu item is selected"
        },
        "type": "(info: SelectInfo) => void"
      },
      {
        "name": "deselect",
        "description": {
          "zh": "取消选中时调用，仅在 multiple 生效",
          "en": "Called when a menu item is deselected (multiple mode only)"
        },
        "type": "(info: SelectInfo) => void"
      },
      {
        "name": "openChange",
        "description": {
          "zh": "SubMenu 展开/关闭的回调",
          "en": "Called when sub-menus are opened or closed"
        },
        "type": "(openKeys: string[]) => void"
      }
    ],
    "methods": [
      {
        "name": "menu",
        "description": {
          "zh": "Menu 实例",
          "en": "Menu ref"
        },
        "type": "VcMenuRef | null"
      },
      {
        "name": "focus",
        "description": {
          "zh": "聚焦菜单",
          "en": "Focus menu"
        },
        "type": "(options?: FocusOptions) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "expandIcon",
            "description": {
              "zh": "自定义展开图标",
              "en": "Custom expand icon"
            },
            "type": "() => any"
          },
          {
            "name": "labelRender",
            "description": {
              "zh": "自定义菜单项标签",
              "en": "Customize label content"
            },
            "type": "(item: RenderItem) => any"
          },
          {
            "name": "iconRender",
            "description": {
              "zh": "自定义菜单项图标（items 模式）",
              "en": "Customize item icon (items mode)"
            },
            "type": "(item: RenderItem) => any"
          },
          {
            "name": "extraRender",
            "description": {
              "zh": "自定义菜单项额外内容",
              "en": "Customize extra content"
            },
            "type": "(item: RenderItem) => any"
          },
          {
            "name": "itemIcon",
            "description": {
              "zh": "自定义菜单项图标",
              "en": "Custom item icon"
            },
            "type": "(props: MenuItemProps & RenderIconInfo) => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "item",
      "itemIcon",
      "itemContent",
      "subMenu.itemTitle",
      "subMenu.list",
      "subMenu.item",
      "subMenu.itemIcon",
      "subMenu.itemContent",
      "itemTitle",
      "list",
      "popup"
    ]
  },
  "message": {
    "subtitle": "全局提示",
    "description": {
      "zh": "全局展示操作反馈信息。",
      "en": "Display global messages as feedback in response to user operations."
    },
    "whenToUse": {
      "zh": [
        "可提供成功、警告和错误等反馈信息。",
        "顶部居中显示并自动消失，是一种不打断用户操作的轻量级提示方式。"
      ],
      "en": [
        "To provide feedback such as success, warning, error etc.",
        "A message is displayed at top and center and will be dismissed automatically, as a non-interrupting light-weighted prompt."
      ]
    },
    "api": [
      {
        "name": "content",
        "description": {
          "zh": "提示内容",
          "en": "The content of the message"
        },
        "type": "VueNode | ArgsProps"
      },
      {
        "name": "duration",
        "description": {
          "zh": "自动关闭的延时，单位秒。设为 0 时不自动关闭",
          "en": "Time(seconds) before auto-dismiss, don't dismiss if set to 0"
        },
        "type": "number",
        "defaultValue": "3"
      },
      {
        "name": "onClose",
        "description": {
          "zh": "关闭时触发的回调函数",
          "en": "Specify a function that will be called when the message is closed"
        },
        "type": "() => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "Config",
          "en": "Config"
        },
        "rows": [
          {
            "name": "class",
            "description": {
              "zh": "自定义 CSS class",
              "en": "Customized CSS class"
            },
            "type": "string"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "ArgsClassNamesType"
          },
          {
            "name": "content",
            "description": {
              "zh": "提示内容",
              "en": "The content of the message"
            },
            "type": "VueNode"
          },
          {
            "name": "duration",
            "description": {
              "zh": "自动关闭的延时，单位秒。设为 0 时不自动关闭",
              "en": "Time(seconds) before auto-dismiss, don't dismiss if set to 0"
            },
            "type": "number",
            "defaultValue": "3"
          },
          {
            "name": "icon",
            "description": {
              "zh": "自定义图标",
              "en": "Customized Icon"
            },
            "type": "VueNode"
          },
          {
            "name": "pauseOnHover",
            "description": {
              "zh": "悬停时是否暂停计时器",
              "en": "Keep the timer running or not on hover"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "key",
            "description": {
              "zh": "当前提示的唯一标志",
              "en": "The unique identifier of the Message"
            },
            "type": "Key"
          },
          {
            "name": "style",
            "description": {
              "zh": "自定义内联样式",
              "en": "Customized inline style"
            },
            "type": "CSSProperties"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
            },
            "type": "ArgsStylesType"
          },
          {
            "name": "type",
            "description": {
              "zh": "通知类型",
              "en": "Notice type"
            },
            "type": "NoticeType"
          },
          {
            "name": "onClick",
            "description": {
              "zh": "点击 message 时触发的回调函数",
              "en": "Specify a function that will be called when the message is clicked"
            },
            "type": "(e: MouseEvent) => void"
          },
          {
            "name": "onClose",
            "description": {
              "zh": "关闭时触发的回调函数",
              "en": "Specify a function that will be called when the message is closed"
            },
            "type": "() => void"
          }
        ]
      },
      {
        "title": {
          "zh": "全局配置",
          "en": "Global configuration"
        },
        "rows": [
          {
            "name": "duration",
            "description": {
              "zh": "默认自动关闭延时，单位秒",
              "en": "Time before auto-dismiss, in seconds"
            },
            "type": "number",
            "defaultValue": "3"
          },
          {
            "name": "getContainer",
            "description": {
              "zh": "配置渲染节点的输出位置，但依旧为全屏展示",
              "en": "Return the mount node for Message, but still display at fullScreen"
            },
            "type": "() => HTMLElement | ShadowRoot",
            "defaultValue": "() => document.body"
          },
          {
            "name": "maxCount",
            "description": {
              "zh": "最大显示数，超过限制时，最早的消息会被自动关闭",
              "en": "Max message show, drop oldest if exceed limit"
            },
            "type": "number"
          },
          {
            "name": "prefixCls",
            "description": {
              "zh": "消息节点的 class 前缀",
              "en": "The prefix class name of message node"
            },
            "type": "string",
            "defaultValue": "ant-message"
          },
          {
            "name": "rtl",
            "description": {
              "zh": "是否开启 RTL 模式",
              "en": "Whether to enable RTL mode"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "stack",
            "description": {
              "zh": "堆叠模式，超过阈值时会将所有消息收起。折叠状态下仅展示最新的消息",
              "en": "Stack mode. Messages are collapsed when the threshold is exceeded, and collapsed mode only shows the latest message"
            },
            "type": "boolean | { threshold?: number }",
            "defaultValue": "false"
          },
          {
            "name": "top",
            "description": {
              "zh": "消息距离顶部的位置",
              "en": "Distance from top"
            },
            "type": "string | number",
            "defaultValue": "8"
          },
          {
            "name": "transitionName",
            "description": {
              "zh": "动画名称",
              "en": "Animation name"
            },
            "type": "string"
          },
          {
            "name": "pauseOnHover",
            "description": {
              "zh": "悬停时是否暂停计时器",
              "en": "Keep the timer running or not on hover"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "ArgsClassNamesType"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
            },
            "type": "ArgsStylesType"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "wrapper",
      "icon",
      "title",
      "list",
      "listContent"
    ]
  },
  "modal": {
    "subtitle": "对话框",
    "description": {
      "zh": "展示一个对话框，提供标题、内容区、操作区。",
      "en": "Display a modal dialog box, providing a title, content area, and action buttons."
    },
    "whenToUse": {
      "zh": [
        "需要用户处理事务，又不希望跳转页面以致打断工作流程时，可以使用 Modal 在当前页面正中打开一个浮层，承载相应的操作。",
        "另外当需要一个简洁的确认框询问用户时，可以使用 App.useApp 封装的语法糖方法。"
      ],
      "en": [
        "When requiring users to interact with the application, but without jumping to a new page and interrupting the user's workflow, you can use Modal to create a new floating layer over the current page to get user feedback or display information.",
        "Additionally, if you need to show a simple confirmation dialog, you can use App.useApp hooks."
      ]
    },
    "api": [
      {
        "name": "afterClose",
        "description": {
          "zh": "Modal 完全关闭后的回调",
          "en": "Specify a function that will be called when modal is closed completely"
        },
        "type": "() => void"
      },
      {
        "name": "afterOpenChange",
        "description": {
          "zh": "打开和关闭 Modal 时动画结束后的回调",
          "en": "Callback when the animation ends when Modal is turned on and off"
        },
        "type": "(open: boolean) => void"
      },
      {
        "name": "cancelButtonProps",
        "description": {
          "zh": "cancel 按钮 props",
          "en": "The cancel button props"
        },
        "type": "ButtonProps"
      },
      {
        "name": "cancelText",
        "description": {
          "zh": "取消按钮文字",
          "en": "Text of the Cancel button"
        },
        "type": "VueNode",
        "defaultValue": "取消"
      },
      {
        "name": "centered",
        "description": {
          "zh": "垂直居中展示 Modal",
          "en": "Centered Modal"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义 Modal 组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the Modal component. Supports object or function."
        },
        "type": "ModalClassNamesType"
      },
      {
        "name": "closable",
        "description": {
          "zh": "是否显示右上角的关闭按钮",
          "en": "Whether a close (x) button is visible on top right or not"
        },
        "type": "boolean | ClosableType",
        "defaultValue": "true"
      },
      {
        "name": "closeIcon",
        "description": {
          "zh": "自定义关闭图标。设置为 null 或 false 时隐藏关闭按钮",
          "en": "Custom close icon. Close button will be hidden when setting to null or false"
        },
        "type": "VueNode",
        "defaultValue": "<CloseOutlined />"
      },
      {
        "name": "confirmLoading",
        "description": {
          "zh": "确定按钮 loading",
          "en": "Whether to apply loading visual effect for OK button or not"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "destroyOnHidden",
        "description": {
          "zh": "关闭时销毁 Modal 里的子元素",
          "en": "Whether to unmount child components on close"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "focusTriggerAfterClose",
        "description": {
          "zh": "对话框关闭后是否需要聚焦触发元素",
          "en": "Whether need to focus trigger element after dialog is closed"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "footer",
        "description": {
          "zh": "底部内容，当不需要默认底部按钮时，可以设为 footer={null}",
          "en": "Footer content, set as footer={null} when you don't need default buttons"
        },
        "type": "VueNode | (params: { originNode: VueNode, extra: { OkBtn: any, CancelBtn: any } }) => any",
        "defaultValue": "(确定取消按钮)"
      },
      {
        "name": "forceRender",
        "description": {
          "zh": "强制渲染 Modal",
          "en": "Force render Modal"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "focusable",
        "description": {
          "zh": "对话框内焦点管理的配置",
          "en": "Configuration for focus management in the Modal"
        },
        "type": "{ trap?: boolean, focusTriggerAfterClose?: boolean }"
      },
      {
        "name": "getContainer",
        "description": {
          "zh": "指定 Modal 挂载的节点，但依旧为全屏展示，false 为挂载在当前位置",
          "en": "The mounted node for Modal but still display at fullscreen"
        },
        "type": "string | HTMLElement | (() => HTMLElement) | false",
        "defaultValue": "document.body"
      },
      {
        "name": "keyboard",
        "description": {
          "zh": "是否支持键盘 esc 关闭",
          "en": "Whether support press esc to close"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "loading",
        "description": {
          "zh": "显示骨架屏",
          "en": "Show the skeleton"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "mask",
        "description": {
          "zh": "遮罩效果",
          "en": "Mask effect"
        },
        "type": "boolean | {enabled?: boolean, blur?: boolean, closable?: boolean}",
        "defaultValue": "true"
      },
      {
        "name": "~~maskClosable~~",
        "description": {
          "zh": "点击蒙层是否允许关闭。请使用 mask.closable 替代。",
          "en": "Whether to close the modal dialog when the mask (area outside the modal) is clicked. Please use mask.closable instead."
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "modalRender",
        "description": {
          "zh": "自定义渲染对话框",
          "en": "Custom modal content render"
        },
        "type": "(node: any) => any"
      },
      {
        "name": "mousePosition",
        "description": {
          "zh": "设置动画起点位置",
          "en": "Set animation start position"
        },
        "type": "MousePosition"
      },
      {
        "name": "okButtonProps",
        "description": {
          "zh": "ok 按钮 props",
          "en": "The ok button props"
        },
        "type": "ButtonProps"
      },
      {
        "name": "okText",
        "description": {
          "zh": "确认按钮文字",
          "en": "Text of the OK button"
        },
        "type": "VueNode",
        "defaultValue": "确定"
      },
      {
        "name": "okType",
        "description": {
          "zh": "确认按钮类型",
          "en": "Button type of the OK button"
        },
        "type": "LegacyButtonType",
        "defaultValue": "primary"
      },
      {
        "name": "open",
        "description": {
          "zh": "对话框是否可见，支持 v-model:open",
          "en": "Whether the modal dialog is visible or not, support v-model:open"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "rootClass",
        "description": {
          "zh": "根容器 class",
          "en": "Root container class"
        },
        "type": "string"
      },
      {
        "name": "rootStyle",
        "description": {
          "zh": "根容器样式",
          "en": "Root container style"
        },
        "type": "CSSProperties"
      },
      {
        "name": "scrollLock",
        "description": {
          "zh": "弹窗打开时是否锁定 body 滚动",
          "en": "Whether to lock body scroll when modal opens"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义 Modal 组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the Modal component. Supports object or function."
        },
        "type": "ModalStylesType"
      },
      {
        "name": "title",
        "description": {
          "zh": "标题",
          "en": "The modal dialog's title"
        },
        "type": "VueNode"
      },
      {
        "name": "transitionName",
        "description": {
          "zh": "对话框过渡动效名称",
          "en": "Transition name of dialog"
        },
        "type": "string"
      },
      {
        "name": "maskTransitionName",
        "description": {
          "zh": "遮罩过渡动效名称",
          "en": "Transition name of mask"
        },
        "type": "string"
      },
      {
        "name": "width",
        "description": {
          "zh": "宽度",
          "en": "Width of the modal dialog"
        },
        "type": "string | number | Partial<Record<Breakpoint, string | number>>",
        "defaultValue": "520"
      },
      {
        "name": "wrapClassName",
        "description": {
          "zh": "对话框外层容器的类名",
          "en": "The class name of the container of the modal dialog"
        },
        "type": "string"
      },
      {
        "name": "wrapProps",
        "description": {
          "zh": "对话框外层容器属性",
          "en": "Wrapper element props"
        },
        "type": "Record<string, any>"
      },
      {
        "name": "zIndex",
        "description": {
          "zh": "设置 Modal 的 z-index",
          "en": "The z-index of the Modal"
        },
        "type": "number",
        "defaultValue": "1000"
      }
    ],
    "events": [
      {
        "name": "ok",
        "description": {
          "zh": "点击确定回调",
          "en": "Callback when the OK button is clicked"
        },
        "type": "(e: MouseEvent) => void"
      },
      {
        "name": "cancel",
        "description": {
          "zh": "点击遮罩层或右上角叉或取消按钮的回调",
          "en": "Callback when the mask, close button or Cancel button is clicked"
        },
        "type": "(e: MouseEvent) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "default",
            "description": {
              "zh": "内容",
              "en": "Modal content"
            },
            "type": "() => any"
          },
          {
            "name": "title",
            "description": {
              "zh": "标题",
              "en": "Title"
            },
            "type": "() => any"
          },
          {
            "name": "footer",
            "description": {
              "zh": "底部内容",
              "en": "Footer content"
            },
            "type": "(params: { originNode: VueNode, extra: { OkBtn: any, CancelBtn: any } }) => any"
          },
          {
            "name": "okText",
            "description": {
              "zh": "确认按钮文字",
              "en": "OK button text"
            },
            "type": "() => any"
          },
          {
            "name": "cancelText",
            "description": {
              "zh": "取消按钮文字",
              "en": "Cancel button text"
            },
            "type": "() => any"
          },
          {
            "name": "closeIcon",
            "description": {
              "zh": "自定义关闭图标",
              "en": "Custom close icon"
            },
            "type": "() => any"
          },
          {
            "name": "modalRender",
            "description": {
              "zh": "自定义渲染内容",
              "en": "Custom modal content render"
            },
            "type": "(node: any) => any"
          }
        ]
      },
      {
        "title": {
          "zh": "Modal.method()",
          "en": "Modal.method()"
        },
        "rows": [
          {
            "name": "afterClose",
            "description": {
              "zh": "Modal 完全关闭后的回调",
              "en": "Specify a function that will be called when modal is closed completely"
            },
            "type": "() => void"
          },
          {
            "name": "autoFocusButton",
            "description": {
              "zh": "指定自动获得焦点的按钮",
              "en": "Specify which button to autofocus"
            },
            "type": "null | ok | cancel",
            "defaultValue": "ok"
          },
          {
            "name": "cancelButtonProps",
            "description": {
              "zh": "cancel 按钮 props",
              "en": "The cancel button props"
            },
            "type": "ButtonProps"
          },
          {
            "name": "cancelText",
            "description": {
              "zh": "设置 Modal.confirm 取消按钮文字",
              "en": "Text of the Cancel button with Modal.confirm"
            },
            "type": "string",
            "defaultValue": "取消"
          },
          {
            "name": "centered",
            "description": {
              "zh": "垂直居中展示 Modal",
              "en": "Centered Modal"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "class",
            "description": {
              "zh": "容器类名",
              "en": "Container class"
            },
            "type": "string"
          },
          {
            "name": "rootClass",
            "description": {
              "zh": "根容器 class",
              "en": "Root container class"
            },
            "type": "string"
          },
          {
            "name": "closable",
            "description": {
              "zh": "是否显示右上角的关闭按钮",
              "en": "Whether a close (x) button is visible on top right of the confirm dialog or not"
            },
            "type": "boolean | ClosableType",
            "defaultValue": "false"
          },
          {
            "name": "closeIcon",
            "description": {
              "zh": "自定义关闭图标",
              "en": "Custom close icon"
            },
            "type": "VueNode"
          },
          {
            "name": "content",
            "description": {
              "zh": "内容",
              "en": "Content"
            },
            "type": "VueNode"
          },
          {
            "name": "footer",
            "description": {
              "zh": "底部内容，当不需要默认底部按钮时，可以设为 footer: null",
              "en": "Footer content, set as footer: null when you don't need default buttons"
            },
            "type": "VueNode | (params: { originNode: VueNode, extra: { OkBtn: any, CancelBtn: any } }) => any"
          },
          {
            "name": "getContainer",
            "description": {
              "zh": "指定 Modal 挂载的 HTML 节点，false 为挂载在当前 dom",
              "en": "Return the mount node for Modal"
            },
            "type": "string | HTMLElement | (() => HTMLElement) | false",
            "defaultValue": "document.body"
          },
          {
            "name": "icon",
            "description": {
              "zh": "自定义图标",
              "en": "Custom icon"
            },
            "type": "VueNode",
            "defaultValue": "<ExclamationCircleFilled />"
          },
          {
            "name": "keyboard",
            "description": {
              "zh": "是否支持键盘 esc 关闭",
              "en": "Whether support press esc to close"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "mask",
            "description": {
              "zh": "遮罩效果",
              "en": "Mask effect"
            },
            "type": "boolean | MaskType",
            "defaultValue": "true"
          },
          {
            "name": "~~maskClosable~~",
            "description": {
              "zh": "点击蒙层是否允许关闭。请使用 mask.closable 替代。",
              "en": "Whether to close the modal dialog when the mask is clicked. Please use mask.closable instead."
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "okButtonProps",
            "description": {
              "zh": "ok 按钮 props",
              "en": "The ok button props"
            },
            "type": "ButtonProps"
          },
          {
            "name": "okText",
            "description": {
              "zh": "确认按钮文字",
              "en": "Text of the OK button"
            },
            "type": "string",
            "defaultValue": "确定"
          },
          {
            "name": "okType",
            "description": {
              "zh": "确认按钮类型",
              "en": "Button type of the OK button"
            },
            "type": "LegacyButtonType",
            "defaultValue": "primary"
          },
          {
            "name": "scrollLock",
            "description": {
              "zh": "弹窗打开时是否锁定 body 滚动",
              "en": "Whether to lock body scroll when modal opens"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "style",
            "description": {
              "zh": "可用于设置浮层的样式，调整浮层位置等",
              "en": "Style of floating layer, typically used at least for adjusting the position"
            },
            "type": "CSSProperties"
          },
          {
            "name": "title",
            "description": {
              "zh": "标题",
              "en": "Title"
            },
            "type": "VueNode"
          },
          {
            "name": "type",
            "description": {
              "zh": "对话框类型",
              "en": "Dialog type"
            },
            "type": "info | success | error | warn | warning | confirm",
            "defaultValue": "confirm"
          },
          {
            "name": "width",
            "description": {
              "zh": "宽度",
              "en": "Width of the modal dialog"
            },
            "type": "string | number",
            "defaultValue": "416"
          },
          {
            "name": "wrapClassName",
            "description": {
              "zh": "对话框外层容器的类名",
              "en": "The class name of the container of the modal dialog"
            },
            "type": "string"
          },
          {
            "name": "zIndex",
            "description": {
              "zh": "设置 Modal 的 z-index",
              "en": "The z-index of the Modal"
            },
            "type": "number",
            "defaultValue": "1000"
          },
          {
            "name": "onCancel",
            "description": {
              "zh": "点击取消回调，参数为关闭函数",
              "en": "Click to onCancel callback, the parameter is the closing function"
            },
            "type": "(close?: () => void) => void"
          },
          {
            "name": "onOk",
            "description": {
              "zh": "点击确定回调，参数为关闭函数",
              "en": "Click to onOk callback, the parameter is the closing function"
            },
            "type": "(close?: () => void) => void"
          }
        ]
      },
      {
        "title": {
          "zh": "ClosableType",
          "en": "ClosableType"
        },
        "rows": [
          {
            "name": "afterClose",
            "description": {
              "zh": "Modal 完全关闭后的回调",
              "en": "Specify a function that will be called when modal is closed completely"
            },
            "type": "() => void"
          },
          {
            "name": "closeIcon",
            "description": {
              "zh": "自定义关闭图标",
              "en": "Custom close icon"
            },
            "type": "VueNode",
            "defaultValue": "undefined"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "关闭图标是否禁用",
              "en": "Whether disabled close icon"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "onClose",
            "description": {
              "zh": "弹窗关闭即时调用",
              "en": "Trigger when modal close"
            },
            "type": "() => void",
            "defaultValue": "undefined"
          }
        ]
      },
      {
        "title": {
          "zh": "MaskType",
          "en": "MaskType"
        },
        "rows": [
          {
            "name": "enabled",
            "description": {
              "zh": "是否启用蒙层",
              "en": "Do you want to enable masking"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "blur",
            "description": {
              "zh": "是否启用虚化效果",
              "en": "Whether to enable virtualization effect"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "closable",
            "description": {
              "zh": "点击蒙层是否允许关闭，函数式调用时默认 false",
              "en": "Whether to close the modal dialog when the mask is clicked, When using functional calls, the default value is false"
            },
            "type": "boolean",
            "defaultValue": "true"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "mask",
      "container",
      "wrapper",
      "header",
      "title",
      "body",
      "footer",
      "close"
    ]
  },
  "notification": {
    "subtitle": "通知提醒框",
    "description": {
      "zh": "全局展示通知提醒信息。",
      "en": "Prompt notification message globally."
    },
    "whenToUse": {
      "zh": [
        "较为复杂的通知内容。",
        "带有交互的通知，给出用户下一步的行动点。",
        "系统主动推送。"
      ],
      "en": [
        "A notification with complex content.",
        "A notification providing a feedback based on the user interaction. Or it may show some details about upcoming steps the user may have to follow.",
        "A notification that is pushed by the application."
      ]
    },
    "api": [
      {
        "name": "title",
        "description": {
          "zh": "通知提醒标题",
          "en": "The title of notification box"
        },
        "type": "VueNode"
      },
      {
        "name": "description",
        "description": {
          "zh": "通知提醒内容",
          "en": "The content of notification box"
        },
        "type": "VueNode"
      },
      {
        "name": "actions",
        "description": {
          "zh": "自定义按钮组",
          "en": "Customized button group"
        },
        "type": "VueNode"
      },
      {
        "name": "key",
        "description": {
          "zh": "当前通知唯一标志",
          "en": "The unique identifier of the Notification"
        },
        "type": "Key"
      },
      {
        "name": "duration",
        "description": {
          "zh": "默认 4.5 秒后自动关闭，配置为 0 | false 则不会自动关闭",
          "en": "Time in seconds before Notification is closed. When set to 0 or false, it will never be closed automatically"
        },
        "type": "number | false",
        "defaultValue": "4.5"
      },
      {
        "name": "showProgress",
        "description": {
          "zh": "显示自动关闭通知框的进度条",
          "en": "Show progress bar for auto-closing notification"
        },
        "type": "boolean"
      },
      {
        "name": "pauseOnHover",
        "description": {
          "zh": "悬停时是否暂停计时器",
          "en": "Keep the timer running or not on hover"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "icon",
        "description": {
          "zh": "自定义图标",
          "en": "Customized icon"
        },
        "type": "VueNode"
      },
      {
        "name": "placement",
        "description": {
          "zh": "弹出位置，可选 top | topLeft | topRight | bottom | bottomLeft | bottomRight",
          "en": "Position of Notification, can be one of top | topLeft | topRight | bottom | bottomLeft | bottomRight"
        },
        "type": "NotificationPlacement",
        "defaultValue": "topRight"
      },
      {
        "name": "class",
        "description": {
          "zh": "自定义 CSS class",
          "en": "Customized CSS class"
        },
        "type": "string"
      },
      {
        "name": "style",
        "description": {
          "zh": "自定义内联样式",
          "en": "Customized inline style"
        },
        "type": "CSSProperties"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "NotificationClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "NotificationStylesType"
      },
      {
        "name": "type",
        "description": {
          "zh": "通知类型",
          "en": "Notification type"
        },
        "type": "IconType"
      },
      {
        "name": "onClick",
        "description": {
          "zh": "点击通知时触发的回调函数",
          "en": "Specify a function that will be called when the notification is clicked"
        },
        "type": "() => void"
      },
      {
        "name": "onClose",
        "description": {
          "zh": "当通知关闭时触发",
          "en": "Trigger when notification closed"
        },
        "type": "() => void"
      },
      {
        "name": "closeIcon",
        "description": {
          "zh": "自定义关闭图标，设置为 null 或 false 时隐藏关闭按钮",
          "en": "Custom close icon. Set to null or false to hide close button"
        },
        "type": "VueNode",
        "defaultValue": "true"
      },
      {
        "name": "closable",
        "description": {
          "zh": "是否显示右上角的关闭按钮",
          "en": "Whether to show close button"
        },
        "type": "boolean | ClosableType",
        "defaultValue": "true"
      },
      {
        "name": "props",
        "description": {
          "zh": "透传至通知 div 的 props，支持 data-testid、aria-* 或 role",
          "en": "Props passed to the notification div, supports data-testid, aria-*, or role"
        },
        "type": "DivProps"
      },
      {
        "name": "role",
        "description": {
          "zh": "供屏幕阅读器识别的通知内容语义",
          "en": "The semantics of notification content recognized by screen readers"
        },
        "type": "'alert' | 'status'",
        "defaultValue": "alert"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "notification.useNotification",
          "en": "notification.useNotification"
        },
        "rows": [
          {
            "name": "top",
            "description": {
              "zh": "消息从顶部弹出时，距离顶部的位置，单位像素",
              "en": "Distance from the top of the viewport, when placement is top topRight or topLeft (unit: pixels)"
            },
            "type": "number",
            "defaultValue": "24"
          },
          {
            "name": "bottom",
            "description": {
              "zh": "消息从底部弹出时，距离底部的位置，单位像素",
              "en": "Distance from the bottom of the viewport, when placement is bottom bottomRight or bottomLeft (unit: pixels)"
            },
            "type": "number",
            "defaultValue": "24"
          },
          {
            "name": "placement",
            "description": {
              "zh": "弹出位置，可选 top | topLeft | topRight | bottom | bottomLeft | bottomRight",
              "en": "Position of Notification, can be one of top | topLeft | topRight | bottom | bottomLeft | bottomRight"
            },
            "type": "NotificationPlacement",
            "defaultValue": "topRight"
          },
          {
            "name": "getContainer",
            "description": {
              "zh": "配置渲染节点的输出位置",
              "en": "Return the mount node for Notification"
            },
            "type": "() => HTMLElement | ShadowRoot",
            "defaultValue": "() => document.body"
          },
          {
            "name": "duration",
            "description": {
              "zh": "默认 4.5 秒后自动关闭，配置为 0 | false 则不会自动关闭",
              "en": "Time in seconds before Notification is closed. When set to 0 or false, it will never be closed automatically"
            },
            "type": "number | false",
            "defaultValue": "4.5"
          },
          {
            "name": "maxCount",
            "description": {
              "zh": "最大显示数，超过限制时，最早的消息会被自动关闭",
              "en": "Max Notification show, drop oldest if exceed limit"
            },
            "type": "number"
          },
          {
            "name": "rtl",
            "description": {
              "zh": "是否开启 RTL 模式",
              "en": "Whether to enable RTL mode"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "stack",
            "description": {
              "zh": "堆叠模式，超过阈值时会将所有消息收起",
              "en": "Notifications will be stacked when amount is over threshold"
            },
            "type": "boolean | { threshold?: number }",
            "defaultValue": "{ threshold: 3 }"
          },
          {
            "name": "showProgress",
            "description": {
              "zh": "显示自动关闭通知框的进度条",
              "en": "Show progress bar for auto-closing notification"
            },
            "type": "boolean"
          },
          {
            "name": "pauseOnHover",
            "description": {
              "zh": "悬停时是否暂停计时器",
              "en": "Keep the timer running or not on hover"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "closeIcon",
            "description": {
              "zh": "自定义关闭图标，设置为 null 或 false 时隐藏关闭按钮",
              "en": "Custom close icon. Set to null or false to hide close button"
            },
            "type": "VueNode",
            "defaultValue": "true"
          },
          {
            "name": "prefixCls",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "string",
            "defaultValue": "ant-notification"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "NotificationClassNamesType"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
            },
            "type": "NotificationStylesType"
          }
        ]
      },
      {
        "title": {
          "zh": "ClosableType",
          "en": "ClosableType"
        },
        "rows": [
          {
            "name": "closeIcon",
            "description": {
              "zh": "自定义关闭图标",
              "en": "Custom close icon"
            },
            "type": "VueNode"
          },
          {
            "name": "onClose",
            "description": {
              "zh": "当通知关闭时触发",
              "en": "Trigger when notification close"
            },
            "type": "() => void"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "是否禁用关闭按钮",
              "en": "Whether the close button is disabled"
            },
            "type": "boolean"
          }
        ]
      },
      {
        "title": {
          "zh": "全局配置",
          "en": "Global configuration"
        },
        "rows": [
          {
            "name": "top",
            "description": {
              "zh": "消息从顶部弹出时，距离顶部的位置，单位像素",
              "en": "Distance from the top of the viewport, when placement is top topRight or topLeft (unit: pixels)"
            },
            "type": "number",
            "defaultValue": "24"
          },
          {
            "name": "bottom",
            "description": {
              "zh": "消息从底部弹出时，距离底部的位置，单位像素",
              "en": "Distance from the bottom of the viewport, when placement is bottom bottomRight or bottomLeft (unit: pixels)"
            },
            "type": "number",
            "defaultValue": "24"
          },
          {
            "name": "duration",
            "description": {
              "zh": "默认 4.5 秒后自动关闭，配置为 0 | false 则不会自动关闭",
              "en": "Time in seconds before Notification is closed. When set to 0 or false, it will never be closed automatically"
            },
            "type": "number | false",
            "defaultValue": "4.5"
          },
          {
            "name": "showProgress",
            "description": {
              "zh": "显示自动关闭通知框的进度条",
              "en": "Show progress bar for auto-closing notification"
            },
            "type": "boolean"
          },
          {
            "name": "pauseOnHover",
            "description": {
              "zh": "悬停时是否暂停计时器",
              "en": "Keep the timer running or not on hover"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "prefixCls",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "string",
            "defaultValue": "ant-notification"
          },
          {
            "name": "getContainer",
            "description": {
              "zh": "配置渲染节点的输出位置",
              "en": "Return the mount node for Notification"
            },
            "type": "() => HTMLElement | ShadowRoot",
            "defaultValue": "() => document.body"
          },
          {
            "name": "placement",
            "description": {
              "zh": "弹出位置，可选 top | topLeft | topRight | bottom | bottomLeft | bottomRight",
              "en": "Position of Notification, can be one of top | topLeft | topRight | bottom | bottomLeft | bottomRight"
            },
            "type": "NotificationPlacement",
            "defaultValue": "topRight"
          },
          {
            "name": "closeIcon",
            "description": {
              "zh": "自定义关闭图标，设置为 null 或 false 时隐藏关闭按钮",
              "en": "Custom close icon. Set to null or false to hide close button"
            },
            "type": "VueNode",
            "defaultValue": "true"
          },
          {
            "name": "closable",
            "description": {
              "zh": "是否显示右上角的关闭按钮",
              "en": "Whether to show close button"
            },
            "type": "ClosableType"
          },
          {
            "name": "rtl",
            "description": {
              "zh": "是否开启 RTL 模式",
              "en": "Whether to enable RTL mode"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "maxCount",
            "description": {
              "zh": "最大显示数，超过限制时，最早的消息会被自动关闭",
              "en": "Max Notification show, drop oldest if exceed limit"
            },
            "type": "number"
          },
          {
            "name": "props",
            "description": {
              "zh": "透传至通知 div 的 props，支持 data-testid、aria-* 或 role",
              "en": "Props passed to the notification div, supports data-testid, aria-*, or role"
            },
            "type": "DivProps"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "wrapper",
      "icon",
      "section",
      "title",
      "description",
      "close",
      "actions",
      "progress",
      "list",
      "listContent"
    ]
  },
  "pagination": {
    "subtitle": "分页",
    "description": {
      "zh": "分页器用于分隔长列表，每次只加载一个页面。",
      "en": "A long list can be divided into several pages, and only one page will be loaded at a time."
    },
    "whenToUse": {
      "zh": [
        "当加载/渲染所有数据将花费很多时间时；",
        "可切换页码浏览数据。"
      ],
      "en": [
        "When it will take a long time to load/render all items.",
        "If you want to browse the data by navigating through pages."
      ]
    },
    "api": [
      {
        "name": "align",
        "description": {
          "zh": "对齐方式",
          "en": "Alignment of pagination"
        },
        "type": "start | center | end"
      },
      {
        "name": "classes",
        "description": {
          "zh": "自定义组件内部各语义化结构的类名，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "PaginationClassNamesType"
      },
      {
        "name": "components",
        "description": {
          "zh": "自定义内部组件",
          "en": "Customize internal components"
        },
        "type": "{ sizeChanger?: Component<PaginationSizeChangerProps> }"
      },
      {
        "name": "current",
        "description": {
          "zh": "当前页数",
          "en": "Current page number"
        },
        "type": "number"
      },
      {
        "name": "defaultCurrent",
        "description": {
          "zh": "默认的当前页数",
          "en": "Default initial page number"
        },
        "type": "number",
        "defaultValue": "1"
      },
      {
        "name": "defaultPageSize",
        "description": {
          "zh": "默认的每页条数",
          "en": "Default number of data items per page"
        },
        "type": "number",
        "defaultValue": "10"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "禁用分页",
          "en": "Disable pagination"
        },
        "type": "boolean"
      },
      {
        "name": "hideOnSinglePage",
        "description": {
          "zh": "只有一页时是否隐藏分页器",
          "en": "Whether to hide pager on single page"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "itemRender",
        "description": {
          "zh": "用于自定义页码内容",
          "en": "To customize item's innerHTML"
        },
        "type": "(page: number, type: 'page' | 'prev' | 'next' | 'jump-prev' | 'jump-next', element: VueNode) => VueNode"
      },
      {
        "name": "pageSize",
        "description": {
          "zh": "每页条数",
          "en": "Number of data items per page"
        },
        "type": "number"
      },
      {
        "name": "pageSizeOptions",
        "description": {
          "zh": "指定每页可以显示多少条",
          "en": "Specify the sizeChanger options"
        },
        "type": "(string | number)[]",
        "defaultValue": "['10', '20', '50', '100']"
      },
      {
        "name": "responsive",
        "description": {
          "zh": "当 size 未指定时，根据屏幕宽度自动调整尺寸",
          "en": "If size is not specified, Pagination would resize according to the width of the window"
        },
        "type": "boolean"
      },
      {
        "name": "rootClass",
        "description": {
          "zh": "根节点样式类",
          "en": "Root container class"
        },
        "type": "string"
      },
      {
        "name": "showLessItems",
        "description": {
          "zh": "是否显示较少页面内容",
          "en": "Show less page items"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "showQuickJumper",
        "description": {
          "zh": "是否可以快速跳转至某页",
          "en": "Determine whether you can jump to pages directly"
        },
        "type": "boolean | { goButton?: VueNode }",
        "defaultValue": "false"
      },
      {
        "name": "showSizeChanger",
        "description": {
          "zh": "是否展示 pageSize 切换器",
          "en": "Determine whether to show pageSize select"
        },
        "type": "boolean | SelectProps"
      },
      {
        "name": "totalBoundaryShowSizeChanger",
        "description": {
          "zh": "当 total 大于该值时，showSizeChanger 默认为 true",
          "en": "When total larger than it, showSizeChanger will be true"
        },
        "type": "number",
        "defaultValue": "50"
      },
      {
        "name": "showTitle",
        "description": {
          "zh": "是否显示原生 tooltip 页码提示",
          "en": "Show page item's title"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "showTotal",
        "description": {
          "zh": "用于显示数据总量和当前数据顺序",
          "en": "To display the total number and range"
        },
        "type": "(total: number, range: [number, number]) => VueNode"
      },
      {
        "name": "simple",
        "description": {
          "zh": "当添加该属性时，显示为简单分页",
          "en": "Whether to use simple mode"
        },
        "type": "boolean | { readOnly?: boolean }"
      },
      {
        "name": "size",
        "description": {
          "zh": "组件大小",
          "en": "Component size"
        },
        "type": "large | medium | small",
        "defaultValue": "medium"
      },
      {
        "name": "styles",
        "description": {
          "zh": "自定义组件内部各语义化结构的内联样式，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "PaginationStylesType"
      },
      {
        "name": "total",
        "description": {
          "zh": "数据总数",
          "en": "Total number of data items"
        },
        "type": "number",
        "defaultValue": "0"
      },
      {
        "name": "locale",
        "description": {
          "zh": "分页文案配置",
          "en": "Pagination locale"
        },
        "type": "PaginationLocale"
      },
      {
        "name": "prevIcon",
        "description": {
          "zh": "自定义上一页图标",
          "en": "Custom previous icon"
        },
        "type": "VueNode"
      },
      {
        "name": "nextIcon",
        "description": {
          "zh": "自定义下一页图标",
          "en": "Custom next icon"
        },
        "type": "VueNode"
      },
      {
        "name": "jumpPrevIcon",
        "description": {
          "zh": "自定义向前跳转图标",
          "en": "Custom jump-prev icon"
        },
        "type": "VueNode"
      },
      {
        "name": "jumpNextIcon",
        "description": {
          "zh": "自定义向后跳转图标",
          "en": "Custom jump-next icon"
        },
        "type": "VueNode"
      },
      {
        "name": "selectComponentClass",
        "description": {
          "zh": "已废弃，非官方支持",
          "en": "Deprecated, not official support"
        },
        "type": "any"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "页码或 pageSize 改变的回调。当 pageSize 改变时，第三个参数 info.recommendPage 会提供基于新页面大小的推荐页码，帮助保留用户当前的数据位置",
          "en": "Called when the page number or pageSize is changed. When pageSize changes, the third parameter info.recommendPage provides a recommended page number based on the new page size to help preserve the user's data position"
        },
        "type": "(page: number, pageSize: number, info?: { recommendPage?: number }) => void"
      },
      {
        "name": "showSizeChange",
        "description": {
          "zh": "pageSize 变化的回调",
          "en": "Called when pageSize is changed"
        },
        "type": "(current: number, size: number) => void"
      },
      {
        "name": "update:current",
        "description": {
          "zh": "更新当前页",
          "en": "Update current page"
        },
        "type": "(page: number) => void"
      },
      {
        "name": "update:pageSize",
        "description": {
          "zh": "更新每页条数",
          "en": "Update page size"
        },
        "type": "(pageSize: number) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "itemRender",
            "description": {
              "zh": "自定义页码内容",
              "en": "Customize page item"
            },
            "type": "(ctx: { page: number; type: 'page' | 'prev' | 'next' | 'jump-prev' | 'jump-next'; element: VueNode }) => any"
          },
          {
            "name": "showTotal",
            "description": {
              "zh": "自定义总数展示",
              "en": "Customize total display"
            },
            "type": "(ctx: { total: number; range: [number, number] }) => any"
          },
          {
            "name": "prevIcon",
            "description": {
              "zh": "自定义上一页图标",
              "en": "Custom previous icon"
            },
            "type": "() => any"
          },
          {
            "name": "nextIcon",
            "description": {
              "zh": "自定义下一页图标",
              "en": "Custom next icon"
            },
            "type": "() => any"
          },
          {
            "name": "jumpPrevIcon",
            "description": {
              "zh": "自定义向前跳转图标",
              "en": "Custom jump-prev icon"
            },
            "type": "() => any"
          },
          {
            "name": "jumpNextIcon",
            "description": {
              "zh": "自定义向后跳转图标",
              "en": "Custom jump-next icon"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "item"
    ]
  },
  "popconfirm": {
    "subtitle": "气泡确认框",
    "description": {
      "zh": "点击元素，弹出气泡式的确认框。",
      "en": "Pop up a bubble confirmation box for an action."
    },
    "whenToUse": {
      "zh": [
        "目标元素的操作需要用户进一步的确认时，在目标元素附近弹出浮层提示，询问用户。",
        "和 confirm 弹出的全屏居中模态对话框相比，交互形式更轻量。"
      ],
      "en": [
        "A simple and compact dialog used for asking for user confirmation.",
        "The difference with the confirm modal dialog is that it's more lightweight than the static popped full-screen confirm modal."
      ]
    },
    "api": [
      {
        "name": "cancelButtonProps",
        "description": {
          "zh": "cancel 按钮 props",
          "en": "The cancel button props"
        },
        "type": "ButtonProps"
      },
      {
        "name": "cancelText",
        "description": {
          "zh": "取消按钮文字",
          "en": "The text of the Cancel button"
        },
        "type": "VueNode",
        "defaultValue": "取消"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "阻止点击 Popconfirm 子元素时弹出确认框",
          "en": "Whether to show popconfirm when clicking its children node"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "icon",
        "description": {
          "zh": "自定义弹出气泡 Icon 图标",
          "en": "Customize icon of confirmation"
        },
        "type": "VueNode",
        "defaultValue": "<ExclamationCircleFilled />"
      },
      {
        "name": "okButtonProps",
        "description": {
          "zh": "ok 按钮 props",
          "en": "The ok button props"
        },
        "type": "ButtonProps"
      },
      {
        "name": "okText",
        "description": {
          "zh": "确认按钮文字",
          "en": "The text of the Confirm button"
        },
        "type": "VueNode",
        "defaultValue": "确定"
      },
      {
        "name": "okType",
        "description": {
          "zh": "确认按钮类型",
          "en": "Button type of the Confirm button"
        },
        "type": "LegacyButtonType",
        "defaultValue": "primary"
      },
      {
        "name": "showCancel",
        "description": {
          "zh": "是否显示取消按钮",
          "en": "Show cancel button"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "title",
        "description": {
          "zh": "确认框标题",
          "en": "The title of the confirmation box"
        },
        "type": "VueNode"
      },
      {
        "name": "description",
        "description": {
          "zh": "确认内容的详细描述",
          "en": "The description of the confirmation box"
        },
        "type": "VueNode"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "PopconfirmClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "PopconfirmStylesType"
      }
    ],
    "events": [
      {
        "name": "openChange",
        "description": {
          "zh": "显隐变化时回调",
          "en": "Callback when popconfirm visibility changes"
        },
        "type": "(open: boolean, e?: MouseEvent | KeyboardEvent) => void"
      },
      {
        "name": "confirm",
        "description": {
          "zh": "点击确认的回调",
          "en": "Callback of confirmation"
        },
        "type": "(e?: MouseEvent) => void"
      },
      {
        "name": "cancel",
        "description": {
          "zh": "点击取消的回调",
          "en": "Callback of cancel"
        },
        "type": "(e?: MouseEvent) => void"
      },
      {
        "name": "popupClick",
        "description": {
          "zh": "弹出气泡点击事件",
          "en": "Callback of popup click"
        },
        "type": "(e: MouseEvent) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "title",
            "description": {
              "zh": "确认框标题",
              "en": "The title of the confirmation box"
            },
            "type": "() => any"
          },
          {
            "name": "description",
            "description": {
              "zh": "确认内容的详细描述",
              "en": "The description of the confirmation box title"
            },
            "type": "() => any"
          },
          {
            "name": "icon",
            "description": {
              "zh": "自定义弹出气泡 Icon 图标",
              "en": "Customize icon of confirmation"
            },
            "type": "() => any"
          },
          {
            "name": "okText",
            "description": {
              "zh": "确认按钮文字",
              "en": "The text of the Confirm button"
            },
            "type": "() => any"
          },
          {
            "name": "cancelText",
            "description": {
              "zh": "取消按钮文字",
              "en": "The text of the Cancel button"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "container",
      "title",
      "content",
      "icon",
      "arrow"
    ]
  },
  "popover": {
    "subtitle": "气泡卡片",
    "description": {
      "zh": "点击/鼠标移入元素，弹出气泡式的卡片浮层。",
      "en": "The floating card pops up when clicking/mouse hovering over an element."
    },
    "whenToUse": {
      "zh": [
        "当目标元素有进一步的描述和相关操作时，可以收纳到卡片中，根据用户的操作行为进行展现。",
        "和 Tooltip 的区别是，用户可以对浮层上的元素进行操作，因此它可以承载更复杂的内容，比如链接或按钮等。"
      ],
      "en": [
        "A simple popup card to provide extra information or operations.",
        "Comparing with Tooltip, besides information Popover card can also provide action elements like links and buttons."
      ]
    },
    "api": [
      {
        "name": "title",
        "description": {
          "zh": "卡片标题",
          "en": "Title of the card"
        },
        "type": "VueNode"
      },
      {
        "name": "content",
        "description": {
          "zh": "卡片内容",
          "en": "Content of the card"
        },
        "type": "VueNode"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "PopoverClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "PopoverStylesType"
      }
    ],
    "events": [
      {
        "name": "openChange",
        "description": {
          "zh": "显隐变化时回调",
          "en": "Callback when popover visibility changes"
        },
        "type": "(open: boolean, e?: MouseEvent | KeyboardEvent) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "title",
            "description": {
              "zh": "卡片标题",
              "en": "Title of the card"
            },
            "type": "() => any"
          },
          {
            "name": "content",
            "description": {
              "zh": "卡片内容",
              "en": "Content of the card"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "container",
      "title",
      "content",
      "arrow"
    ]
  },
  "progress": {
    "subtitle": "进度条",
    "description": {
      "zh": "展示操作的当前进度。",
      "en": "Display the current progress of the operation."
    },
    "whenToUse": {
      "zh": [
        "当一个操作会打断当前界面，或者需要在后台运行，且耗时可能超过 2 秒时；",
        "当需要显示一个操作完成的百分比时。"
      ],
      "en": [
        "When an operation will interrupt the current interface, or it needs to run in the background for more than 2 seconds.",
        "When you need to display the completion percentage of an operation."
      ]
    },
    "api": [
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "ProgressClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "ProgressStylesType"
      },
      {
        "name": "rootClass",
        "description": {
          "zh": "根节点 class",
          "en": "Root container class"
        },
        "type": "string"
      },
      {
        "name": "type",
        "description": {
          "zh": "类型，可选 line circle dashboard",
          "en": "To set the type, options: line circle dashboard"
        },
        "type": "ProgressType",
        "defaultValue": "line"
      },
      {
        "name": "percent",
        "description": {
          "zh": "百分比",
          "en": "To set the completion percentage"
        },
        "type": "number",
        "defaultValue": "0"
      },
      {
        "name": "format",
        "description": {
          "zh": "内容的模板函数",
          "en": "The template function of the content"
        },
        "type": "(percent?: number, successPercent?: number) => any",
        "defaultValue": "(percent) => percent + %"
      },
      {
        "name": "status",
        "description": {
          "zh": "状态，可选：success exception normal active(仅限 line)",
          "en": "To set the status of the Progress, options: success exception normal active(line only)"
        },
        "type": "(typeof ProgressStatuses)[number]"
      },
      {
        "name": "showInfo",
        "description": {
          "zh": "是否显示进度数值或状态图标",
          "en": "Whether to display the progress value and the status icon"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "strokeWidth",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "number"
      },
      {
        "name": "strokeLinecap",
        "description": {
          "zh": "进度条的样式",
          "en": "To set the style of the progress linecap"
        },
        "type": "'butt' | 'square' | 'round'",
        "defaultValue": "round"
      },
      {
        "name": "strokeColor",
        "description": {
          "zh": "进度条的色彩",
          "en": "The color of progress bar"
        },
        "type": "string | string[] | ProgressGradient"
      },
      {
        "name": "railColor",
        "description": {
          "zh": "未完成的分段的颜色",
          "en": "The color of unfilled part"
        },
        "type": "string"
      },
      {
        "name": "success",
        "description": {
          "zh": "成功进度条相关配置",
          "en": "Configs of successfully progress bar"
        },
        "type": "SuccessProps"
      },
      {
        "name": "trailColor",
        "description": {
          "zh": "未完成的分段的颜色。已废弃，请使用 railColor",
          "en": "The color of unfilled part. Please use railColor instead"
        },
        "type": "string"
      },
      {
        "name": "width",
        "description": {
          "zh": "已废弃，请使用 size",
          "en": "Deprecated. Use size instead"
        },
        "type": "number"
      },
      {
        "name": "size",
        "description": {
          "zh": "进度条的尺寸",
          "en": "Progress size"
        },
        "type": "number | [number | string, number] | ProgressSize | { width?: number, height?: number }",
        "defaultValue": "medium"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "`type=\"line\"`",
          "en": "`type=\"line\"`"
        },
        "rows": [
          {
            "name": "steps",
            "description": {
              "zh": "进度条总共步数",
              "en": "The total step count"
            },
            "type": "number"
          },
          {
            "name": "rounding",
            "description": {
              "zh": "用于四舍五入数值的函数",
              "en": "The function to round the value"
            },
            "type": "(step: number) => number",
            "defaultValue": "Math.round"
          },
          {
            "name": "strokeColor",
            "description": {
              "zh": "进度条的色彩，传入 object 时为渐变。当有 steps 时支持传入一个数组。",
              "en": "The color of progress bar, render linear-gradient when passing an object, could accept string[] when has steps."
            },
            "type": "string | string[] | ProgressGradient"
          },
          {
            "name": "percentPosition",
            "description": {
              "zh": "进度数值位置，传入对象，align 表示数值的水平位置，type 表示数值在进度条内部还是外部",
              "en": "Progress value position, passed in object, align indicates the horizontal position of the value, type indicates whether the value is inside or outside the progress bar"
            },
            "type": "PercentPositionType",
            "defaultValue": "{ align: 'end', type: 'outer' }"
          }
        ]
      },
      {
        "title": {
          "zh": "`type=\"circle\"`",
          "en": "`type=\"circle\"`"
        },
        "rows": [
          {
            "name": "steps",
            "description": {
              "zh": "进度条总共步数，传入 object 时，count 指步数，gap 指间隔大小。传 number 类型时，gap 默认为 2。",
              "en": "The total step count. When passing an object, count refers to the number of steps, and gap refers to the distance between them. When passing a number, the default value for gap is 2."
            },
            "type": "number | { count: number, gap: number }"
          },
          {
            "name": "strokeColor",
            "description": {
              "zh": "圆形进度条线的色彩，传入 object 时为渐变",
              "en": "The color of circular progress, render gradient when passing an object"
            },
            "type": "string | ProgressGradient"
          },
          {
            "name": "strokeWidth",
            "description": {
              "zh": "圆形进度条线的宽度，单位是进度条画布宽度的百分比",
              "en": "To set the width of the circular progress, unit: percentage of the canvas width"
            },
            "type": "number",
            "defaultValue": "6"
          }
        ]
      },
      {
        "title": {
          "zh": "`type=\"dashboard\"`",
          "en": "`type=\"dashboard\"`"
        },
        "rows": [
          {
            "name": "steps",
            "description": {
              "zh": "进度条总共步数，传入 object 时，count 指步数，gap 指间隔大小。传 number 类型时，gap 默认为 2。",
              "en": "The total step count. When passing an object, count refers to the number of steps, and gap refers to the distance between them. When passing a number, the default value for gap is 2."
            },
            "type": "number | { count: number, gap: number }"
          },
          {
            "name": "gapDegree",
            "description": {
              "zh": "仪表盘进度条缺口角度，可取值 0 ~ 295",
              "en": "The gap degree of half circle, 0 ~ 295"
            },
            "type": "number",
            "defaultValue": "75"
          },
          {
            "name": "gapPlacement",
            "description": {
              "zh": "仪表盘进度条缺口位置",
              "en": "The gap placement, options: top bottom start end"
            },
            "type": "GapPlacement",
            "defaultValue": "bottom"
          },
          {
            "name": "gapPosition",
            "description": {
              "zh": "已废弃，请使用 gapPlacement 替换",
              "en": "Deprecated. Please use gapPlacement instead"
            },
            "type": "GapPosition",
            "defaultValue": "bottom"
          },
          {
            "name": "strokeWidth",
            "description": {
              "zh": "仪表盘进度条线的宽度，单位是进度条画布宽度的百分比",
              "en": "To set the width of the dashboard progress, unit: percentage of the canvas width"
            },
            "type": "number",
            "defaultValue": "6"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "body",
      "rail",
      "track",
      "indicator"
    ]
  },
  "qrcode": {
    "subtitle": "二维码",
    "description": {
      "zh": "能够将文本转换生成二维码的组件，支持自定义配色和 Logo 配置。",
      "en": "Components that can convert text into QR codes, and support custom color and logo."
    },
    "whenToUse": {
      "zh": [
        "当需要将文本转换成为二维码时使用。"
      ],
      "en": [
        "Used when the text needs to be converted into a QR Code."
      ]
    },
    "api": [
      {
        "name": "value",
        "description": {
          "zh": "扫描后的文本",
          "en": "scanned text"
        },
        "type": "string | string[]"
      },
      {
        "name": "type",
        "description": {
          "zh": "渲染类型",
          "en": "render type"
        },
        "type": "canvas | svg",
        "defaultValue": "canvas"
      },
      {
        "name": "icon",
        "description": {
          "zh": "二维码中图片的地址（目前只支持图片地址）",
          "en": "include image url (only image link are supported)"
        },
        "type": "string"
      },
      {
        "name": "size",
        "description": {
          "zh": "二维码大小",
          "en": "QRCode size"
        },
        "type": "number",
        "defaultValue": "160"
      },
      {
        "name": "iconSize",
        "description": {
          "zh": "二维码中图片的大小",
          "en": "include image size"
        },
        "type": "number | { width: number; height: number }",
        "defaultValue": "40"
      },
      {
        "name": "color",
        "description": {
          "zh": "二维码颜色",
          "en": "QRCode Color"
        },
        "type": "string",
        "defaultValue": "#000"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
      },
      {
        "name": "bgColor",
        "description": {
          "zh": "二维码背景颜色",
          "en": "QRCode Background Color"
        },
        "type": "string",
        "defaultValue": "transparent"
      },
      {
        "name": "marginSize",
        "description": {
          "zh": "留白（安静区）大小（单位为模块数），0 表示无留白",
          "en": "Quiet zone size (in modules). 0 means no margin"
        },
        "type": "number",
        "defaultValue": "0"
      },
      {
        "name": "bordered",
        "description": {
          "zh": "是否有边框",
          "en": "Whether has border style"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "errorLevel",
        "description": {
          "zh": "二维码纠错等级",
          "en": "Error Code Level"
        },
        "type": "'L' | 'M' | 'Q' | 'H'",
        "defaultValue": "'M'"
      },
      {
        "name": "boostLevel",
        "description": {
          "zh": "如果启用，自动提升纠错等级，结果的纠错级别可能会高于指定的纠错级别",
          "en": "If enabled, the Error Correction Level of the result may be higher than the specified Error Correction Level"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "status",
        "description": {
          "zh": "二维码状态",
          "en": "QRCode status"
        },
        "type": "'active' | 'expired' | 'loading' | 'scanned'",
        "defaultValue": "'active'"
      },
      {
        "name": "statusRender",
        "description": {
          "zh": "自定义状态渲染器",
          "en": "custom status render"
        },
        "type": "(info: StatusRenderInfo) => VueNode"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
      }
    ],
    "events": [
      {
        "name": "refresh",
        "description": {
          "zh": "刷新二维码",
          "en": "Refresh the QR code"
        },
        "type": "() => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "statusRender",
            "description": {
              "zh": "自定义状态渲染器",
              "en": "custom status render"
            },
            "type": "(info: StatusRenderInfo) => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "cover"
    ]
  },
  "radio": {
    "subtitle": "单选框",
    "description": {
      "zh": "用于在多个备选项中选中单个状态。",
      "en": "Used to select a single state from multiple options."
    },
    "whenToUse": {
      "zh": [
        "用于在多个备选项中选中单个状态。",
        "和 Select 的区别是，Radio 所有选项默认可见，方便用户在比较中选择，因此选项不宜过多。"
      ],
      "en": [
        "Used to select a single state from multiple options.",
        "The difference from Select is that Radio is visible to the user and can facilitate the comparison of choice, which means there shouldn't be too many of them."
      ]
    },
    "api": [
      {
        "name": "checked",
        "description": {
          "zh": "指定当前是否选中，支持 v-model:checked",
          "en": "Specifies whether the radio is selected, support v-model:checked"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "禁用 Radio",
          "en": "Disable radio"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "value",
        "description": {
          "zh": "根据 value 进行比较，判断是否选中",
          "en": "According to value for comparison, to determine whether the selected"
        },
        "type": "any"
      },
      {
        "name": "名称",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "-"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "-"
      },
      {
        "name": "blur()",
        "description": {
          "zh": "移除焦点",
          "en": "Remove focus"
        },
        "type": "-"
      },
      {
        "name": "focus()",
        "description": {
          "zh": "获取焦点",
          "en": "Get focus"
        },
        "type": "-"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "RadioGroup",
          "en": "RadioGroup"
        },
        "rows": [
          {
            "name": "block",
            "description": {
              "zh": "将 RadioGroup 宽度调整为其父宽度的选项",
              "en": "Option to fit RadioGroup width to its parent width"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "buttonStyle",
            "description": {
              "zh": "RadioButton 的风格样式，目前有描边和填色两种风格",
              "en": "The style type of radio button"
            },
            "type": "outline | solid",
            "defaultValue": "outline"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
          },
          {
            "name": "defaultValue",
            "description": {
              "zh": "默认选中的值",
              "en": "Default selected value"
            },
            "type": "any"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "禁选所有子单选器",
              "en": "Disable all radio buttons"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "name",
            "description": {
              "zh": "RadioGroup 下所有 input[type=\"radio\"] 的 name 属性。若未设置，则将回退到随机生成的名称",
              "en": "The name property of all input[type=\"radio\"] children. If not set, it will fallback to a randomly generated name"
            },
            "type": "string"
          },
          {
            "name": "options",
            "description": {
              "zh": "以配置形式设置子元素",
              "en": "Set children optional"
            },
            "type": "string[] | number[] | Array<CheckboxOptionType>"
          },
          {
            "name": "optionType",
            "description": {
              "zh": "用于设置 Radio options 类型",
              "en": "Set Radio optionType"
            },
            "type": "default | button",
            "defaultValue": "default"
          },
          {
            "name": "orientation",
            "description": {
              "zh": "排列方向",
              "en": "Orientation"
            },
            "type": "horizontal | vertical",
            "defaultValue": "horizontal"
          },
          {
            "name": "size",
            "description": {
              "zh": "大小，只对按钮样式生效",
              "en": "The size of radio button style"
            },
            "type": "large | medium | small"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
            },
            "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
          },
          {
            "name": "value",
            "description": {
              "zh": "用于设置当前选中的值，支持 v-model:value",
              "en": "Used for setting the currently selected value, support v-model:value"
            },
            "type": "any"
          },
          {
            "name": "vertical",
            "description": {
              "zh": "值为 true，Radio Group 为垂直方向。与 orientation 同时存在，以 orientation 优先",
              "en": "If true, the Radio group will be vertical. Simultaneously existing with orientation, orientation takes priority"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "事件",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "change",
            "description": {
              "zh": "选项变化时的回调函数",
              "en": "The callback function that is triggered when the state changes"
            },
            "type": "(e: RadioChangeEvent) => void"
          },
          {
            "name": "focus",
            "description": {
              "zh": "焦点进入控件时触发的回调",
              "en": "Trigger when the control gets focus"
            },
            "type": "(event: FocusEvent) => void",
            "defaultValue": "1.9.0"
          },
          {
            "name": "blur",
            "description": {
              "zh": "焦点离开整个控件时触发的回调",
              "en": "Trigger when the focus leaves the whole control"
            },
            "type": "(event: FocusEvent) => void",
            "defaultValue": "1.9.0"
          },
          {
            "name": "插槽",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "labelRender",
            "description": {
              "zh": "label 渲染插槽",
              "en": "label render slot"
            },
            "type": "(params: { item: CheckboxOptionType, index: number }) => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "icon",
      "label"
    ]
  },
  "rate": {
    "subtitle": "评分",
    "description": {
      "zh": "用于对事物进行评分操作。",
      "en": "Used for rating operation on something."
    },
    "whenToUse": {
      "zh": [
        "对评价进行展示。",
        "对事物进行快速的评级操作。"
      ],
      "en": [
        "Show evaluation.",
        "A quick rating operation on something."
      ]
    },
    "api": [
      {
        "name": "allowClear",
        "description": {
          "zh": "是否允许再次点击后清除",
          "en": "Whether to allow clear when click again"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "allowHalf",
        "description": {
          "zh": "是否允许半选",
          "en": "Whether to allow semi selection"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "character",
        "description": {
          "zh": "自定义字符",
          "en": "The custom character of rate"
        },
        "type": "VueNode | (RateProps) => VueNode",
        "defaultValue": "<StarFilled />"
      },
      {
        "name": "count",
        "description": {
          "zh": "star 总数",
          "en": "Star count"
        },
        "type": "number",
        "defaultValue": "5"
      },
      {
        "name": "defaultValue",
        "description": {
          "zh": "默认值",
          "en": "Default value"
        },
        "type": "number",
        "defaultValue": "0"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "只读，无法进行交互",
          "en": "If read only, unable to interact"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "keyboard",
        "description": {
          "zh": "支持使用键盘操作",
          "en": "Support keyboard operation"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "size",
        "description": {
          "zh": "星星尺寸",
          "en": "Star size"
        },
        "type": "'small' | 'medium' | 'large'",
        "defaultValue": "'medium'"
      },
      {
        "name": "tooltips",
        "description": {
          "zh": "自定义每项的提示信息",
          "en": "Customize tooltip by each character"
        },
        "type": "TooltipProps[] | string[]"
      },
      {
        "name": "value",
        "description": {
          "zh": "当前数，受控值，支持 v-model:value",
          "en": "The current value, support v-model:value"
        },
        "type": "number"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "选择时的回调",
          "en": "Callback when select value"
        },
        "type": "(value: number) => void"
      },
      {
        "name": "hoverChange",
        "description": {
          "zh": "鼠标经过时数值变化的回调",
          "en": "Callback when hover item"
        },
        "type": "(value: number) => void"
      },
      {
        "name": "focus",
        "description": {
          "zh": "获取焦点时的回调",
          "en": "Callback when component get focus"
        },
        "type": "() => void"
      },
      {
        "name": "blur",
        "description": {
          "zh": "失去焦点时的回调",
          "en": "Callback when component lose focus"
        },
        "type": "() => void"
      },
      {
        "name": "keydown",
        "description": {
          "zh": "按键回调",
          "en": "Callback when keydown on component"
        },
        "type": "(e: KeyboardEvent) => void"
      },
      {
        "name": "mouseleave",
        "description": {
          "zh": "鼠标离开时的回调",
          "en": "Callback when mouse leaves the component"
        },
        "type": "(e: FocusEvent) => void"
      }
    ],
    "methods": [
      {
        "name": "blur()",
        "description": {
          "zh": "移除焦点",
          "en": "Remove focus"
        },
        "type": "-"
      },
      {
        "name": "focus()",
        "description": {
          "zh": "获取焦点",
          "en": "Get focus"
        },
        "type": "-"
      }
    ],
    "semanticNames": []
  },
  "result": {
    "subtitle": "结果",
    "description": {
      "zh": "用于反馈一系列操作任务的处理结果。",
      "en": "Used to feedback the processing results of a series of operations."
    },
    "whenToUse": {
      "zh": [
        "当有重要操作需告知用户处理结果，且反馈内容较为复杂时使用。"
      ],
      "en": [
        "Use when important operations need to inform the user to process the results and the feedback is more complicated."
      ]
    },
    "api": [
      {
        "name": "classes",
        "description": {
          "zh": "自定义组件内部各语义化结构的类名。支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
      },
      {
        "name": "extra",
        "description": {
          "zh": "操作区",
          "en": "Operating area"
        },
        "type": "VueNode"
      },
      {
        "name": "icon",
        "description": {
          "zh": "自定义 icon",
          "en": "Custom back icon"
        },
        "type": "VueNode"
      },
      {
        "name": "status",
        "description": {
          "zh": "结果的状态，决定图标和颜色",
          "en": "Result status, decide icons and colors"
        },
        "type": "success | error | info | warning | 404 | 403 | 500",
        "defaultValue": "info"
      },
      {
        "name": "styles",
        "description": {
          "zh": "自定义组件内部各语义化结构的内联样式。支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "subTitle",
        "description": {
          "zh": "subTitle 文字",
          "en": "The subTitle"
        },
        "type": "VueNode"
      },
      {
        "name": "title",
        "description": {
          "zh": "title 文字",
          "en": "The title"
        },
        "type": "VueNode"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "icon",
            "description": {
              "zh": "自定义 icon",
              "en": "Custom back icon"
            },
            "type": "() => any"
          },
          {
            "name": "title",
            "description": {
              "zh": "title 文字",
              "en": "The title"
            },
            "type": "() => any"
          },
          {
            "name": "subTitle",
            "description": {
              "zh": "subTitle 文字",
              "en": "The subTitle"
            },
            "type": "() => any"
          },
          {
            "name": "extra",
            "description": {
              "zh": "操作区",
              "en": "Operating area"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "icon",
      "title",
      "subTitle",
      "extra",
      "body"
    ]
  },
  "segmented": {
    "subtitle": "分段控制器",
    "description": {
      "zh": "用于展示多个选项并允许用户选择其中单个选项。",
      "en": "Display multiple options and allow users to select a single option."
    },
    "whenToUse": {
      "zh": [
        "用于展示多个选项并允许用户选择其中单个选项；",
        "当切换选中选项时，关联区域的内容会发生变化"
      ],
      "en": [
        "When displaying multiple options and user can select a single option;",
        "When switching the selected option, the content of the associated area changes."
      ]
    },
    "api": [
      {
        "name": "block",
        "description": {
          "zh": "将宽度调整为父元素宽度的选项",
          "en": "Option to fit width to its parent's width"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义 Segmented 组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the Segmented component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
      },
      {
        "name": "defaultValue",
        "description": {
          "zh": "默认选中的值",
          "en": "Default selected value"
        },
        "type": "string | number"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "是否禁用",
          "en": "Disable all segments"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "options",
        "description": {
          "zh": "数据化配置选项内容",
          "en": "Set children optional"
        },
        "type": "string[] | number[] | SegmentedItemType[]",
        "defaultValue": "[]"
      },
      {
        "name": "orientation",
        "description": {
          "zh": "排列方向",
          "en": "Orientation"
        },
        "type": "horizontal | vertical",
        "defaultValue": "horizontal"
      },
      {
        "name": "size",
        "description": {
          "zh": "控件尺寸",
          "en": "The size of the Segmented."
        },
        "type": "large | medium | small",
        "defaultValue": "medium"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义 Segmented 组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the Segmented component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "vertical",
        "description": {
          "zh": "排列方向，与 orientation 同时存在，以 orientation 优先",
          "en": "Orientation，Simultaneously existing with orientation, orientation takes priority"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "value",
        "description": {
          "zh": "当前选中的值，支持 v-model:value",
          "en": "Currently selected value, support v-model:value"
        },
        "type": "string | number"
      },
      {
        "name": "shape",
        "description": {
          "zh": "形状",
          "en": "shape of Segmented"
        },
        "type": "default | round",
        "defaultValue": "default"
      },
      {
        "name": "name",
        "description": {
          "zh": "Segmented 下所有 input[type=\"radio\"] 的 name 属性。若未设置，则将回退到随机生成的名称",
          "en": "The name property of all input[type=\"radio\"] children. if not set, it will fallback to a randomly generated name"
        },
        "type": "string"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "选项变化时的回调函数",
          "en": "The callback function that is triggered when the state changes"
        },
        "type": "function(value: string | number)"
      },
      {
        "name": "focus",
        "description": {
          "zh": "焦点进入控件时触发的回调",
          "en": "Trigger when the control gets focus"
        },
        "type": "(event: FocusEvent) => void"
      },
      {
        "name": "blur",
        "description": {
          "zh": "焦点离开整个控件时触发的回调",
          "en": "Trigger when the focus leaves the whole control"
        },
        "type": "(event: FocusEvent) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "Slots",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "iconRender",
            "description": {
              "zh": "icon 渲染插槽",
              "en": "icon render slot"
            },
            "type": "(option: SegmentedLabeledOption) => any"
          },
          {
            "name": "labelRender",
            "description": {
              "zh": "label 渲染插槽",
              "en": "label render slot"
            },
            "type": "(option: SegmentedLabeledOption) => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "item",
      "label",
      "icon"
    ]
  },
  "select": {
    "subtitle": "选择器",
    "description": {
      "zh": "下拉选择器。",
      "en": "A dropdown menu for displaying choices."
    },
    "whenToUse": {
      "zh": [
        "弹出一个下拉菜单给用户选择操作，用于代替原生的选择器，或者需要一个更优雅的多选器时。",
        "当选项少时（少于 5 项），建议直接将选项平铺，使用 Radio 是更好的选择。",
        "如果你正在寻找一个既可以输入又可以选择的控件，请使用 AutoComplete。"
      ],
      "en": [
        "A dropdown menu for displaying choices - an elegant alternative to the native <select> element.",
        "Utilizing Radio is recommended when there are fewer total options (less than 5).",
        "You probably need AutoComplete if you're looking for an input box that can be typed or selected."
      ]
    },
    "api": [
      {
        "name": "allowClear",
        "description": {
          "zh": "是否显示清除按钮",
          "en": "Whether to show a clear button"
        },
        "type": "boolean | AllowClearConfig",
        "defaultValue": "false"
      },
      {
        "name": "autoClearSearchValue",
        "description": {
          "zh": "是否在选中项后清空搜索框，只在 mode 为 multiple 或 tags 时有效",
          "en": "Whether the current search will be cleared on selecting an item. Only applies when mode is set to multiple or tags"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "autoComplete",
        "description": {
          "zh": "输入框的 HTML autocomplete 属性",
          "en": "The HTML autocomplete attribute of the input"
        },
        "type": "string",
        "defaultValue": "new-password"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
      },
      {
        "name": "defaultActiveFirstOption",
        "description": {
          "zh": "是否默认高亮第一个选项",
          "en": "Whether active first option by default"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "是否禁用",
          "en": "Whether disabled select"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "dropdownClassName",
        "description": {
          "zh": "下拉菜单的 className 属性，**已废弃，请使用 classes.popup.root 替换**",
          "en": "The className of dropdown menu, **Deprecated. Use classes.popup.root instead**"
        },
        "type": "string"
      },
      {
        "name": "dropdownMatchSelectWidth",
        "description": {
          "zh": "下拉菜单和选择器同宽，**已废弃，请使用 popupMatchSelectWidth 替换**",
          "en": "Determine whether the dropdown menu and the select input are the same width, **Deprecated. Use popupMatchSelectWidth instead**"
        },
        "type": "boolean | number"
      },
      {
        "name": "dropdownRender",
        "description": {
          "zh": "自定义下拉框内容，**已废弃，请使用 popupRender 替换**",
          "en": "Customize dropdown content, **Deprecated. Use popupRender instead**"
        },
        "type": "(originNode: VNode) => VueNode"
      },
      {
        "name": "dropdownStyle",
        "description": {
          "zh": "下拉菜单的 style 属性，**已废弃，请使用 styles.popup.root 替换**",
          "en": "The style of dropdown menu, **Deprecated. Use styles.popup.root instead**"
        },
        "type": "CSSProperties"
      },
      {
        "name": "fieldNames",
        "description": {
          "zh": "自定义节点 label、value、options、groupLabel 的字段",
          "en": "Customize node label, value, options, groupLabel field name"
        },
        "type": "object",
        "defaultValue": "{ label: 'label', value: 'value', options: 'options', groupLabel: 'label' }"
      },
      {
        "name": "filterOption",
        "description": {
          "zh": "是否根据输入项进行筛选。当其为一个函数时，会接收 inputValue option 两个参数，当 option 符合筛选条件时，应返回 true，反之则返回 false",
          "en": "If true, filter options by input, if function, filter options against it. The function will receive two arguments, inputValue and option, if the function returns true, the option will be included in the filtered set; Otherwise, it will be excluded"
        },
        "type": "boolean | (inputValue: string, option?: Option) => boolean",
        "defaultValue": "true"
      },
      {
        "name": "filterSort",
        "description": {
          "zh": "搜索时对筛选结果项的排序函数, 类似Array.sort里的 compareFunction",
          "en": "Sort function for search options sorting, see Array.sort's compareFunction"
        },
        "type": "(optionA: Option, optionB: Option, info: { searchValue: string }) => number"
      },
      {
        "name": "getPopupContainer",
        "description": {
          "zh": "菜单渲染父节点。默认渲染到 body 上，如果你遇到菜单滚动定位问题，试试修改为滚动的区域，并相对其定位",
          "en": "Parent Node which the selector should be rendered to. Default to body. When position issues happen, try to modify it into scrollable content and position it relative"
        },
        "type": "(triggerNode: HTMLElement) => HTMLElement",
        "defaultValue": "() => document.body"
      },
      {
        "name": "labelInValue",
        "description": {
          "zh": "是否把每个选项的 label 包装到 value 中，会把 Select 的 value 类型从 string 变为 { value: string, label: VueNode } 的格式",
          "en": "Whether to embed label in value, turn the format of value from string to { value: string, label: VueNode }"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "listHeight",
        "description": {
          "zh": "设置弹窗滚动高度",
          "en": "Config popup height"
        },
        "type": "number",
        "defaultValue": "256"
      },
      {
        "name": "loading",
        "description": {
          "zh": "加载中状态",
          "en": "Indicate loading state"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "maxCount",
        "description": {
          "zh": "最多可选择的项目数，仅在 mode 为 multiple 或 tags 时生效",
          "en": "The max number of items can be selected, only applies when mode is multiple or tags"
        },
        "type": "number"
      },
      {
        "name": "maxTagCount",
        "description": {
          "zh": "最多显示多少个 tag，responsive 会根据宽度自适应",
          "en": "Max tag count to show. responsive will cost render performance"
        },
        "type": "number | 'responsive'"
      },
      {
        "name": "maxTagPlaceholder",
        "description": {
          "zh": "隐藏 tag 时显示的内容",
          "en": "Placeholder for not showing tags"
        },
        "type": "VueNode | (omittedValues: LabeledValue[]) => VueNode"
      },
      {
        "name": "maxTagTextLength",
        "description": {
          "zh": "最大显示的 tag 文本长度",
          "en": "Max tag text length to show"
        },
        "type": "number"
      },
      {
        "name": "menuItemSelectedIcon",
        "description": {
          "zh": "自定义多选时当前选中的条目图标",
          "en": "The custom menuItemSelected icon with multiple options"
        },
        "type": "VueNode"
      },
      {
        "name": "mode",
        "description": {
          "zh": "设置 Select 的模式为多选或标签",
          "en": "Set mode of Select"
        },
        "type": "'multiple' | 'tags'"
      },
      {
        "name": "notFoundContent",
        "description": {
          "zh": "当下拉列表为空时显示的内容",
          "en": "Specify content to show when no result matches"
        },
        "type": "VueNode",
        "defaultValue": "暂无数据"
      },
      {
        "name": "open",
        "description": {
          "zh": "是否展开下拉菜单",
          "en": "Controlled open state of dropdown"
        },
        "type": "boolean"
      },
      {
        "name": "optionFilterProp",
        "description": {
          "zh": "搜索时过滤对应的 option 属性，如设置为 children 表示对内置 option 的 children 进行搜索。若通过 options 属性配置选项内容，建议设置 optionFilterProp=\"label\" 来对内容进行搜索。当为字符串数组时，会使用 OR 匹配多个字段",
          "en": "Which prop value of option will be used for filter if filterOption is true. If options is set, it should be set to label. When a string[] is provided, multiple fields are searched using OR matching"
        },
        "type": "string | string[]",
        "defaultValue": "value"
      },
      {
        "name": "options",
        "description": {
          "zh": "数据化配置选项内容，相比 jsx 定义会获得更好的渲染性能",
          "en": "Select options. Will get better perf than jsx definition"
        },
        "type": "{ label: VueNode; value: string }[]"
      },
      {
        "name": "optionRender",
        "description": {
          "zh": "自定义渲染下拉选项",
          "en": "Customize the rendering dropdown options"
        },
        "type": "(option: FlattenOptionData<BaseOptionType>, info: { index: number }) => VueNode"
      },
      {
        "name": "placeholder",
        "description": {
          "zh": "选择框默认文本",
          "en": "The placeholder of select"
        },
        "type": "VNode"
      },
      {
        "name": "placement",
        "description": {
          "zh": "选择框弹出的位置",
          "en": "The position where the selection box pops up"
        },
        "type": "bottomLeft bottomRight topLeft topRight",
        "defaultValue": "bottomLeft"
      },
      {
        "name": "popupClassName",
        "description": {
          "zh": "下拉菜单的 className 属性，使用 classes.popup.root 替换",
          "en": "The className of dropdown menu, use classes.popup.root instead"
        },
        "type": "string"
      },
      {
        "name": "popupMatchSelectWidth",
        "description": {
          "zh": "下拉菜单和选择器同宽。默认将设置 min-width，当值小于选择框宽度时会被忽略。false 时会关闭虚拟滚动",
          "en": "Determine whether the dropdown menu and the select input are the same width. Default set min-width same as input. Will ignore when value less than select width. false will disable virtual scroll"
        },
        "type": "boolean | number",
        "defaultValue": "true"
      },
      {
        "name": "popupRender",
        "description": {
          "zh": "自定义下拉框内容",
          "en": "Customize dropdown content"
        },
        "type": "(originNode: VNode) => VueNode"
      },
      {
        "name": "prefix",
        "description": {
          "zh": "自定义前缀",
          "en": "The custom prefix"
        },
        "type": "VueNode"
      },
      {
        "name": "removeIcon",
        "description": {
          "zh": "自定义的多选框清除图标",
          "en": "The custom remove icon"
        },
        "type": "VueNode"
      },
      {
        "name": "searchValue",
        "description": {
          "zh": "控制搜索文本",
          "en": "The current input \"search\" text"
        },
        "type": "string"
      },
      {
        "name": "showSearch",
        "description": {
          "zh": "配置是否可搜索",
          "en": "Whether select is searchable"
        },
        "type": "boolean | Object",
        "defaultValue": "单选为 false，多选为 true"
      },
      {
        "name": "size",
        "description": {
          "zh": "选择框大小",
          "en": "Size of Select input"
        },
        "type": "large | medium | small",
        "defaultValue": "medium"
      },
      {
        "name": "status",
        "description": {
          "zh": "设置校验状态",
          "en": "Set validation status"
        },
        "type": "'error' | 'warning'"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "suffix",
        "description": {
          "zh": "自定义的选择框后缀。以防止后缀被用于其他交互，替换的后缀默认不会响应展开、收缩事件，可以通过添加 pointer-events: none 样式透传",
          "en": "The custom suffix. Custom suffixes will not respond to clicks to open, because the replaced suffix may be designed for other interactions. You can use pointer-events: none style to bypass"
        },
        "type": "VueNode | (info: { open: boolean, searchValue: string, focused: boolean, showSearch?: boolean, loading?: boolean }) => VueNode",
        "defaultValue": "<DownOutlined />"
      },
      {
        "name": "suffixIcon",
        "description": {
          "zh": "自定义的选择框后缀图标，**已废弃，请使用 suffix 替代**",
          "en": "The custom suffix icon, **Deprecated. Use suffix instead**"
        },
        "type": "VueNode",
        "defaultValue": "<DownOutlined />"
      },
      {
        "name": "tagRender",
        "description": {
          "zh": "自定义 tag 内容 render，仅在 mode 为 multiple 或 tags 时生效",
          "en": "Customize tag render, only applies when mode is set to multiple or tags"
        },
        "type": "(props) => VueNode"
      },
      {
        "name": "labelRender",
        "description": {
          "zh": "自定义当前选中的 label 内容 render",
          "en": "Customize selected label render"
        },
        "type": "(props: LabelInValueType) => VueNode"
      },
      {
        "name": "tokenSeparators",
        "description": {
          "zh": "自动分词的分隔符，仅在 mode=\"tags\" 时生效",
          "en": "Separator used to tokenize, only applies when mode=\"tags\""
        },
        "type": "string[]"
      },
      {
        "name": "value",
        "description": {
          "zh": "指定当前选中的条目，多选时为数组，支持 v-model:value",
          "en": "Current selected option (considered as a immutable array), support v-model:value"
        },
        "type": "string | string[] | number | number[]"
      },
      {
        "name": "variant",
        "description": {
          "zh": "形态变体",
          "en": "Variants of selector"
        },
        "type": "outlined | borderless | filled | underlined",
        "defaultValue": "outlined"
      },
      {
        "name": "virtual",
        "description": {
          "zh": "设置 false 时关闭虚拟滚动",
          "en": "Disable virtual scroll when set to false"
        },
        "type": "boolean",
        "defaultValue": "true"
      }
    ],
    "events": [
      {
        "name": "active",
        "description": {
          "zh": "键盘和鼠标交互时触发",
          "en": "Called when keyboard or mouse interaction occurs"
        },
        "type": "(value: string | number) => void"
      },
      {
        "name": "blur",
        "description": {
          "zh": "失去焦点时回调",
          "en": "Called when blur"
        },
        "type": "(event: FocusEvent) => void"
      },
      {
        "name": "change",
        "description": {
          "zh": "选中 option，或 input 的 value 变化时，调用此函数",
          "en": "Called when select an option or input value change"
        },
        "type": "(value, option: Option | Array<Option>) => void"
      },
      {
        "name": "clear",
        "description": {
          "zh": "清除内容时回调",
          "en": "Called when clear"
        },
        "type": "() => void"
      },
      {
        "name": "deselect",
        "description": {
          "zh": "取消选中时调用，参数为选中项的 value (或 key) 值，仅在 multiple 或 tags 模式下生效",
          "en": "Called when an option is deselected, param is the selected option's value. Only called for multiple or tags, effective in multiple or tags mode only"
        },
        "type": "(value: string | number) => void"
      },
      {
        "name": "dropdownVisibleChange",
        "description": {
          "zh": "展开下拉菜单的回调，**已废弃，请使用 openChange 替换**",
          "en": "Called when dropdown open, **Deprecated. Use openChange instead**"
        },
        "type": "(open: boolean) => void"
      },
      {
        "name": "focus",
        "description": {
          "zh": "获得焦点时回调",
          "en": "Called when focus"
        },
        "type": "(event: FocusEvent) => void"
      },
      {
        "name": "inputKeydown",
        "description": {
          "zh": "按键按下时回调",
          "en": "Called when key pressed"
        },
        "type": "(event: KeyboardEvent) => void"
      },
      {
        "name": "openChange",
        "description": {
          "zh": "下拉框展开或收起时回调",
          "en": "Called when dropdown open"
        },
        "type": "(open: boolean) => void"
      },
      {
        "name": "popupScroll",
        "description": {
          "zh": "下拉列表滚动时的回调",
          "en": "Called when dropdown scrolls"
        },
        "type": "(event: UIEvent) => void"
      },
      {
        "name": "search",
        "description": {
          "zh": "文本框值变化时回调",
          "en": "Callback function that is fired when input changed"
        },
        "type": "(value: string) => void"
      },
      {
        "name": "select",
        "description": {
          "zh": "被选中时调用，参数为选中项的 value (或 key) 值",
          "en": "Called when an option is selected, the params are option's value (or key) and option instance"
        },
        "type": "(value: string | number, option: Option) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "labelRender",
            "description": {
              "zh": "自定义当前选中的 label 内容 render",
              "en": "Customize selected label render"
            },
            "type": "(props: LabelInValueType) => VueNode"
          },
          {
            "name": "maxTagPlaceholder",
            "description": {
              "zh": "隐藏 tag 时显示的内容",
              "en": "Placeholder for not showing tags"
            },
            "type": "(omittedValues: LabeledValue[]) => VueNode"
          },
          {
            "name": "menuItemSelectedIcon",
            "description": {
              "zh": "自定义多选时当前选中的条目图标",
              "en": "The custom menuItemSelected icon with multiple options"
            },
            "type": "VueNode"
          },
          {
            "name": "notFoundContent",
            "description": {
              "zh": "当下拉列表为空时显示的内容",
              "en": "Specify content to show when no result matches"
            },
            "type": "VueNode"
          },
          {
            "name": "optionRender",
            "description": {
              "zh": "自定义渲染下拉选项",
              "en": "Customize the rendering dropdown options"
            },
            "type": "(option: FlattenOptionData<BaseOptionType>, info: { index: number }) => VueNode"
          },
          {
            "name": "popupRender",
            "description": {
              "zh": "自定义下拉框内容",
              "en": "Customize dropdown content"
            },
            "type": "(originNode: VNode) => VueNode"
          },
          {
            "name": "prefix",
            "description": {
              "zh": "自定义前缀",
              "en": "The custom prefix"
            },
            "type": "VueNode"
          },
          {
            "name": "removeIcon",
            "description": {
              "zh": "自定义的多选框清除图标",
              "en": "The custom remove icon"
            },
            "type": "VueNode"
          },
          {
            "name": "suffix",
            "description": {
              "zh": "自定义的选择框后缀。以防止后缀被用于其他交互，替换的后缀默认不会响应展开、收缩事件，可以通过添加 pointer-events: none 样式透传",
              "en": "The custom suffix. Custom suffixes will not respond to clicks to open, because the replaced suffix may be designed for other interactions. You can use pointer-events: none style to bypass"
            },
            "type": "(info: { open: boolean, searchValue: string, focused: boolean, showSearch?: boolean, loading?: boolean }) => VueNode"
          },
          {
            "name": "suffixIcon",
            "description": {
              "zh": "自定义的选择框后缀图标，**已废弃，请使用 suffix 插槽替代**",
              "en": "The custom suffix icon, **Deprecated. Use suffix slot instead**"
            },
            "type": "VueNode"
          },
          {
            "name": "tagRender",
            "description": {
              "zh": "自定义 tag 内容 render，仅在 mode 为 multiple 或 tags 时生效",
              "en": "Customize tag render, only applies when mode is set to multiple or tags"
            },
            "type": "(props) => VueNode"
          }
        ]
      },
      {
        "title": {
          "zh": "Select 方法",
          "en": "Select Methods"
        },
        "rows": [
          {
            "name": "blur()",
            "description": {
              "zh": "取消焦点",
              "en": "Remove focus"
            },
            "type": "-"
          },
          {
            "name": "focus()",
            "description": {
              "zh": "获取焦点",
              "en": "Get focus"
            },
            "type": "-"
          },
          {
            "name": "scrollTo()",
            "description": {
              "zh": "滚动到指定索引的选项（scrollTo(2)）或指定的目标（scrollTo({ index: 2, align: 'top' })）；不传参数时仅展示滚动条",
              "en": "Scroll to the option at the given index (scrollTo(2)) or to the given target (scrollTo({ index: 2, align: 'top' })); without arguments it only makes the scrollbar visible"
            },
            "type": "-"
          }
        ]
      },
      {
        "title": {
          "zh": "AllowClearConfig",
          "en": "AllowClearConfig"
        },
        "rows": [
          {
            "name": "clearIcon",
            "description": {
              "zh": "自定义清除图标",
              "en": "Custom clear icon"
            },
            "type": "VueNode"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "true 时等同于 allowClear: false",
              "en": "When true, equivalent to allowClear: false"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "label",
            "description": {
              "zh": "清除按钮的无障碍名称",
              "en": "Accessible name of the clear button"
            },
            "type": "string",
            "defaultValue": "组件的本地化文案"
          },
          {
            "name": "tabIndex",
            "description": {
              "zh": "清除按钮的 Tab 键顺序。-1 表示不参与 Tab 键导航",
              "en": "Tab order of the clear button. -1 excludes it from Tab navigation"
            },
            "type": "number",
            "defaultValue": "0"
          }
        ]
      },
      {
        "title": {
          "zh": "showSearch",
          "en": "showSearch"
        },
        "rows": [
          {
            "name": "autoClearSearchValue",
            "description": {
              "zh": "是否在选中项后清空搜索框，只在 mode 为 multiple 或 tags 时有效",
              "en": "Whether the current search will be cleared on selecting an item. Only applies when mode is set to multiple or tags"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "filterOption",
            "description": {
              "zh": "是否根据输入项进行筛选。当其为一个函数时，会接收 inputValue option 两个参数，当 option 符合筛选条件时，应返回 true，反之则返回 false",
              "en": "If true, filter options by input, if function, filter options against it. The function will receive two arguments, inputValue and option, if the function returns true, the option will be included in the filtered set; Otherwise, it will be excluded"
            },
            "type": "boolean | (inputValue: string, option?: Option) => boolean",
            "defaultValue": "true"
          },
          {
            "name": "filterSort",
            "description": {
              "zh": "搜索时对筛选结果项的排序函数",
              "en": "Sort function for search options sorting, see Array.sort's compareFunction"
            },
            "type": "(optionA: Option, optionB: Option, info: { searchValue: string }) => number"
          },
          {
            "name": "optionFilterProp",
            "description": {
              "zh": "搜索时过滤对应的 option 属性，如设置为 children 表示对内置 option 的 children 进行搜索。若通过 options 属性配置选项内容，建议设置 optionFilterProp=\"label\" 来对内容进行搜索。当为字符串数组时，会使用 OR 匹配多个字段",
              "en": "Which prop value of option will be used for filter if filterOption is true. If options is set, it should be set to label. When a string[] is provided, multiple fields are searched using OR matching"
            },
            "type": "string | string[]",
            "defaultValue": "value"
          },
          {
            "name": "searchValue",
            "description": {
              "zh": "控制搜索文本",
              "en": "The current input \"search\" text"
            },
            "type": "string"
          },
          {
            "name": "onSearch",
            "description": {
              "zh": "文本框值变化时回调",
              "en": "Callback function that is fired when input changed"
            },
            "type": "(value: string) => void"
          },
          {
            "name": "searchIcon",
            "description": {
              "zh": "自定义的搜索图标",
              "en": "Customize the search icon"
            },
            "type": "VueNode",
            "defaultValue": "<SearchOutlined />"
          }
        ]
      },
      {
        "title": {
          "zh": "Option props",
          "en": "Option props"
        },
        "rows": [
          {
            "name": "disabled",
            "description": {
              "zh": "是否禁用",
              "en": "Disable this option"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "title",
            "description": {
              "zh": "选中该 Option 后，Select 的 title",
              "en": "title attribute of Select Option"
            },
            "type": "string"
          },
          {
            "name": "value",
            "description": {
              "zh": "默认根据此属性值进行筛选",
              "en": "Default to filter with this property"
            },
            "type": "string | number"
          }
        ]
      },
      {
        "title": {
          "zh": "OptGroup props",
          "en": "OptGroup props"
        },
        "rows": [
          {
            "name": "key",
            "description": {
              "zh": "分组的 key",
              "en": "Group key"
            },
            "type": "string"
          },
          {
            "name": "label",
            "description": {
              "zh": "分组名",
              "en": "Group label"
            },
            "type": "string | VueNode"
          },
          {
            "name": "title",
            "description": {
              "zh": "title 属性",
              "en": "title attribute of Select Option"
            },
            "type": "string"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "prefix",
      "content",
      "placeholder",
      "clear",
      "input",
      "suffix",
      "popup.root",
      "popup.list",
      "popup.listItem",
      "item",
      "itemContent",
      "itemRemove"
    ]
  },
  "skeleton": {
    "subtitle": "骨架屏",
    "description": {
      "zh": "在需要等待加载内容的位置提供一个占位图形组合。",
      "en": "Provide a placeholder while you wait for content to load, or to visualize content that doesn't exist yet."
    },
    "whenToUse": {
      "zh": [
        "网络较慢，需要长时间等待加载处理的情况下。",
        "图文信息内容较多的列表/卡片中。",
        "只在第一次加载数据的时候使用。",
        "可以被 Spin 完全代替，但是在可用的场景下可以比 Spin 提供更好的视觉效果和用户体验。"
      ],
      "en": [
        "When a resource needs long time to load.",
        "When the component contains lots of information, such as List or Card.",
        "Only works when loading data for the first time.",
        "Could be replaced by Spin in any situation, but can provide a better user experience."
      ]
    },
    "api": [
      {
        "name": "active",
        "description": {
          "zh": "是否展示动画效果",
          "en": "Show animation effect"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "avatar",
        "description": {
          "zh": "是否显示头像占位图",
          "en": "Show avatar placeholder"
        },
        "type": "boolean | SkeletonAvatarProps",
        "defaultValue": "false"
      },
      {
        "name": "loading",
        "description": {
          "zh": "为 true 时，显示占位图。反之则直接展示子组件",
          "en": "Display the skeleton when true"
        },
        "type": "boolean"
      },
      {
        "name": "paragraph",
        "description": {
          "zh": "是否显示段落占位图",
          "en": "Show paragraph placeholder"
        },
        "type": "boolean | SkeletonParagraphProps",
        "defaultValue": "true"
      },
      {
        "name": "round",
        "description": {
          "zh": "为 true 时，段落和标题显示圆角",
          "en": "Show paragraph and title radius when true"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "title",
        "description": {
          "zh": "是否显示标题占位图",
          "en": "Show title placeholder"
        },
        "type": "boolean | SkeletonTitleProps",
        "defaultValue": "true"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class",
          "en": "Customize class for each semantic structure inside the component"
        },
        "type": "SkeletonClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style",
          "en": "Customize inline style for each semantic structure inside the component"
        },
        "type": "SkeletonStylesType"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "SkeletonTitle",
          "en": "SkeletonTitle"
        },
        "rows": [
          {
            "name": "width",
            "description": {
              "zh": "设置标题占位图的宽度",
              "en": "Set the width of title"
            },
            "type": "number | string"
          }
        ]
      },
      {
        "title": {
          "zh": "SkeletonParagraph",
          "en": "SkeletonParagraph"
        },
        "rows": [
          {
            "name": "rows",
            "description": {
              "zh": "设置段落占位图的行数",
              "en": "Set the row count of paragraph"
            },
            "type": "number"
          },
          {
            "name": "width",
            "description": {
              "zh": "设置段落占位图的宽度，若为数组时则为对应的每行宽度，反之则是最后一行的宽度",
              "en": "Set the width of paragraph. When width is an Array, it can set the width of each row. Otherwise only set the last row width"
            },
            "type": "number | string | Array<number | string>"
          }
        ]
      },
      {
        "title": {
          "zh": "SkeletonAvatar",
          "en": "SkeletonAvatar"
        },
        "rows": [
          {
            "name": "active",
            "description": {
              "zh": "是否展示动画效果，仅在单独使用头像骨架时生效",
              "en": "Show animation effect, only valid when used avatar independently"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "shape",
            "description": {
              "zh": "指定头像的形状",
              "en": "Set the shape of avatar"
            },
            "type": "circle | square",
            "defaultValue": "circle"
          },
          {
            "name": "size",
            "description": {
              "zh": "设置头像占位图的大小",
              "en": "Set the size of avatar"
            },
            "type": "number | large | medium | small",
            "defaultValue": "medium"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class",
              "en": "Customize class for each semantic structure inside the component"
            },
            "type": "SkeletonClassNamesType"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style",
              "en": "Customize inline style for each semantic structure inside the component"
            },
            "type": "SkeletonStylesType"
          }
        ]
      },
      {
        "title": {
          "zh": "SkeletonButton",
          "en": "SkeletonButton"
        },
        "rows": [
          {
            "name": "active",
            "description": {
              "zh": "是否展示动画效果",
              "en": "Show animation effect"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "block",
            "description": {
              "zh": "将按钮宽度调整为其父宽度的选项",
              "en": "Option to fit button width to its parent width"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "shape",
            "description": {
              "zh": "指定按钮的形状",
              "en": "Set the shape of button"
            },
            "type": "circle | round | square | default"
          },
          {
            "name": "size",
            "description": {
              "zh": "设置按钮的大小",
              "en": "Set the size of button"
            },
            "type": "large | medium | small",
            "defaultValue": "medium"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class",
              "en": "Customize class for each semantic structure inside the component"
            },
            "type": "SkeletonClassNamesType"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style",
              "en": "Customize inline style for each semantic structure inside the component"
            },
            "type": "SkeletonStylesType"
          }
        ]
      },
      {
        "title": {
          "zh": "SkeletonInput",
          "en": "SkeletonInput"
        },
        "rows": [
          {
            "name": "active",
            "description": {
              "zh": "是否展示动画效果",
              "en": "Show animation effect"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "block",
            "description": {
              "zh": "将输入框宽度调整为其父容器的宽度",
              "en": "Option to fit input width to its parent width"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "size",
            "description": {
              "zh": "设置输入框的大小",
              "en": "Set the size of input"
            },
            "type": "large | medium | small",
            "defaultValue": "medium"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class",
              "en": "Customize class for each semantic structure inside the component"
            },
            "type": "SkeletonClassNamesType"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style",
              "en": "Customize inline style for each semantic structure inside the component"
            },
            "type": "SkeletonStylesType"
          }
        ]
      },
      {
        "title": {
          "zh": "SkeletonImage",
          "en": "SkeletonImage"
        },
        "rows": [
          {
            "name": "active",
            "description": {
              "zh": "是否展示动画效果",
              "en": "Show animation effect"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class",
              "en": "Customize class for each semantic structure inside the component"
            },
            "type": "SkeletonClassNamesType"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style",
              "en": "Customize inline style for each semantic structure inside the component"
            },
            "type": "SkeletonStylesType"
          }
        ]
      },
      {
        "title": {
          "zh": "SkeletonNode",
          "en": "SkeletonNode"
        },
        "rows": [
          {
            "name": "active",
            "description": {
              "zh": "是否展示动画效果",
              "en": "Show animation effect"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class",
              "en": "Customize class for each semantic structure inside the component"
            },
            "type": "SkeletonClassNamesType"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style",
              "en": "Customize inline style for each semantic structure inside the component"
            },
            "type": "SkeletonStylesType"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "header",
      "section",
      "avatar",
      "title",
      "paragraph"
    ]
  },
  "slider": {
    "subtitle": "滑动输入条",
    "description": {
      "zh": "滑动型输入器，展示当前值和可选范围。",
      "en": "A Slider component for displaying current value and intervals in range."
    },
    "whenToUse": {
      "zh": [
        "当用户需要在数值区间/自定义区间内进行选择时，可为连续或离散值。"
      ],
      "en": [
        "Used to input a value within a specified range."
      ]
    },
    "api": [
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
      },
      {
        "name": "defaultValue",
        "description": {
          "zh": "设置初始取值。当 range 为 false 时，使用 number，否则用 [number, number]",
          "en": "The default value of the slider. When range is false, use number, otherwise, use [number, number]"
        },
        "type": "number | [number, number]",
        "defaultValue": "0 | [0, 0]"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "值为 true 时，滑块为禁用状态；在 Range 模式下可传 boolean[] 单独禁用某个滑块",
          "en": "If true, the slider will not be interactive. Pass boolean[] to disable specific handles individually in Range mode"
        },
        "type": "boolean | boolean[]",
        "defaultValue": "false"
      },
      {
        "name": "dots",
        "description": {
          "zh": "是否只能拖拽到刻度上",
          "en": "Whether the thumb can only be dragged to tick marks"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "included",
        "description": {
          "zh": "marks 不为空对象时有效，值为 true 时表示值为包含关系，false 表示并列",
          "en": "Takes effect when marks is not null. True means containment and false means coordinative"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "keyboard",
        "description": {
          "zh": "支持使用键盘操作 handler",
          "en": "Support using keyboard to move handlers"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "marks",
        "description": {
          "zh": "刻度标记，key 的类型必须为 number 且取值在闭区间 [min, max] 内，每个标签可以单独设置样式",
          "en": "Tick marks of Slider. The type of key must be number, and must be in closed interval [min, max]. Each mark can declare its own style"
        },
        "type": "object",
        "defaultValue": "{ number: VueNode } | { number: { style: CSSProperties, label: VueNode } }"
      },
      {
        "name": "max",
        "description": {
          "zh": "最大值",
          "en": "The maximum value the slider can slide to"
        },
        "type": "number",
        "defaultValue": "100"
      },
      {
        "name": "min",
        "description": {
          "zh": "最小值",
          "en": "The minimum value the slider can slide to"
        },
        "type": "number",
        "defaultValue": "0"
      },
      {
        "name": "orientation",
        "description": {
          "zh": "排列方向",
          "en": "Orientation direction"
        },
        "type": "horizontal | vertical",
        "defaultValue": "horizontal"
      },
      {
        "name": "range",
        "description": {
          "zh": "双滑块模式",
          "en": "Enable dual thumb mode for range selection"
        },
        "type": "boolean | RangeConfig",
        "defaultValue": "false"
      },
      {
        "name": "reverse",
        "description": {
          "zh": "反向坐标轴",
          "en": "Reverse the component"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "startPoint",
        "description": {
          "zh": "单滑块模式下高亮轨道的起始值",
          "en": "The start value of the highlighted track in single mode"
        },
        "type": "number",
        "defaultValue": "min"
      },
      {
        "name": "step",
        "description": {
          "zh": "步长，取值必须大于 0，并且可被 (max - min) 整除。当 marks 不为空对象时，可以设置 step 为 null，此时 Slider 的可选值仅有 marks、min 和 max",
          "en": "The granularity the slider can step through values. Must be greater than 0, and be divisible by (max - min). When step is null and marks exist, valid points will only be marks, min and max"
        },
        "type": "number | null",
        "defaultValue": "1"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "tooltip",
        "description": {
          "zh": "设置 Tooltip 相关属性",
          "en": "The tooltip related props"
        },
        "type": "TooltipConfig"
      },
      {
        "name": "value",
        "description": {
          "zh": "设置当前取值。当 range 为 false 时，使用 number，否则用 [number, number]，支持 v-model:value",
          "en": "The value of slider. When range is false, use number, otherwise, use [number, number], support v-model:value"
        },
        "type": "number | [number, number]"
      },
      {
        "name": "vertical",
        "description": {
          "zh": "值为 true 时，Slider 为垂直方向。与 orientation 同时存在，以 orientation 优先",
          "en": "If true, the slider will be vertical. Simultaneously existing with orientation, orientation takes priority"
        },
        "type": "boolean",
        "defaultValue": "false"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "当 Slider 的值发生改变时，会触发 change 事件，并把改变后的值作为参数传入",
          "en": "Callback function that is fired when the user changes the slider's value"
        },
        "type": "(value: number | [number, number]) => void"
      },
      {
        "name": "changeComplete",
        "description": {
          "zh": "与 mouseup 和 keyup 触发时机一致，把当前值作为参数传入",
          "en": "Fire when mouseup or keyup is fired"
        },
        "type": "(value: number | [number, number]) => void"
      }
    ],
    "methods": [
      {
        "name": "blur()",
        "description": {
          "zh": "移除焦点",
          "en": "Remove focus"
        },
        "type": "-"
      },
      {
        "name": "focus()",
        "description": {
          "zh": "获取焦点",
          "en": "Get focus"
        },
        "type": "-"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "RangeConfig",
          "en": "RangeConfig"
        },
        "rows": [
          {
            "name": "draggableTrack",
            "description": {
              "zh": "范围刻度是否可被拖拽",
              "en": "Whether range track can be dragged"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "editable",
            "description": {
              "zh": "启动动态增减节点，不能和 draggableTrack 一同使用",
              "en": "Dynamic edit nodes. Cannot be used with draggableTrack"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "minCount",
            "description": {
              "zh": "配置 editable 时，最小节点数量",
              "en": "The minimum count of nodes"
            },
            "type": "number",
            "defaultValue": "0"
          },
          {
            "name": "maxCount",
            "description": {
              "zh": "配置 editable 时，最大节点数量",
              "en": "The maximum count of nodes"
            },
            "type": "number"
          }
        ]
      },
      {
        "title": {
          "zh": "TooltipConfig",
          "en": "TooltipConfig"
        },
        "rows": [
          {
            "name": "autoAdjustOverflow",
            "description": {
              "zh": "是否自动调整弹出位置",
              "en": "Whether to automatically adjust the popup position"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "formatter",
            "description": {
              "zh": "Slider 会把当前值传给 formatter，并在 Tooltip 中显示 formatter 的返回值，若为 null，则隐藏 Tooltip",
              "en": "Slider will pass its value to formatter, display its value in Tooltip, and hide the Tooltip when the returned value is null"
            },
            "type": "(value: number) => VueNode | null",
            "defaultValue": "IDENTITY"
          },
          {
            "name": "getPopupContainer",
            "description": {
              "zh": "Tooltip 渲染父节点，默认渲染到 body 上",
              "en": "The DOM container of the Tooltip. The default behavior is to create a div element in the body"
            },
            "type": "(triggerNode: HTMLElement) => HTMLElement",
            "defaultValue": "() => document.body"
          },
          {
            "name": "open",
            "description": {
              "zh": "值为 true 时，Tooltip 将会始终显示；否则始终不显示，哪怕在拖拽及移入时",
              "en": "If true, Tooltip will always be visible; if false, it will never be visible, even when dragging or hovering"
            },
            "type": "boolean"
          },
          {
            "name": "placement",
            "description": {
              "zh": "设置 Tooltip 展示位置。参考 Tooltip",
              "en": "Set Tooltip display position. Ref Tooltip"
            },
            "type": "string"
          }
        ]
      },
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "mark",
            "description": {
              "zh": "自定义刻度内容",
              "en": "Custom mark content"
            },
            "type": "(mark: { point: number; label?: any }) => VueNode"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "track",
      "tracks",
      "rail",
      "handle"
    ]
  },
  "space": {
    "subtitle": "间距",
    "description": {
      "zh": "设置组件之间的间距。",
      "en": "Set components spacing."
    },
    "whenToUse": {
      "zh": [
        "避免组件紧贴在一起，设置统一的间距。",
        "当子表单组件紧密连接并且边框折叠时，使用 Space.Compact。",
        "Space 用于设置内联元素之间的间距。它会为每个子元素添加一个包装元素进行内联对齐。适用于多个子元素在行列中的等距排列。",
        "Flex 用于设置块级元素的布局。它不会添加包装元素。适用于子元素在垂直或水平方向的布局，并提供更多的灵活性和控制。"
      ],
      "en": [
        "Avoid components clinging together and set a unified space.",
        "Use Space.Compact when child form components are compactly connected and the border is collapsed.",
        "Space is used to set the spacing between inline elements. It will add a wrapper element for each child element for inline alignment. Suitable for equidistant arrangement of multiple child elements in rows and columns.",
        "Flex is used to set the layout of block-level elements. It does not add a wrapper element. Suitable for layout of child elements in vertical or horizontal direction, and provides more flexibility and control."
      ]
    },
    "api": [
      {
        "name": "align",
        "description": {
          "zh": "对齐方式",
          "en": "Align items"
        },
        "type": "start | end | center | baseline | stretch"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
      },
      {
        "name": "orientation",
        "description": {
          "zh": "间距方向",
          "en": "The space direction"
        },
        "type": "vertical | horizontal",
        "defaultValue": "horizontal"
      },
      {
        "name": "separator",
        "description": {
          "zh": "设置分隔符",
          "en": "Set separator"
        },
        "type": "VueNode"
      },
      {
        "name": "size",
        "description": {
          "zh": "间距大小",
          "en": "The space size"
        },
        "type": "Size | [Size, Size]",
        "defaultValue": "small"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "vertical",
        "description": {
          "zh": "是否垂直，和 orientation 同时配置以 orientation 优先",
          "en": "Orientation, Simultaneously configure with orientation and prioritize orientation"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "wrap",
        "description": {
          "zh": "是否自动换行，仅在 horizontal 时有效",
          "en": "Auto wrap line, when horizontal effective"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "插槽",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "separator",
        "description": {
          "zh": "设置分隔符",
          "en": "Set separator"
        },
        "type": "() => VueNode"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "SpaceCompact",
          "en": "SpaceCompact"
        },
        "rows": [
          {
            "name": "block",
            "description": {
              "zh": "将宽度调整为父元素宽度的选项",
              "en": "Option to fit width to its parent's width"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "orientation",
            "description": {
              "zh": "设置布局方向",
              "en": "Set direction of layout"
            },
            "type": "vertical | horizontal",
            "defaultValue": "horizontal"
          },
          {
            "name": "size",
            "description": {
              "zh": "设置子组件大小",
              "en": "Set child component size"
            },
            "type": "large | medium | small",
            "defaultValue": "medium"
          },
          {
            "name": "vertical",
            "description": {
              "zh": "是否垂直，和 orientation 同时配置以 orientation 优先",
              "en": "Orientation, Simultaneously configure with orientation and prioritize orientation"
            },
            "type": "boolean",
            "defaultValue": "false"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "item",
      "separator"
    ]
  },
  "spin": {
    "subtitle": "加载中",
    "description": {
      "zh": "用于页面和区块的加载中状态。",
      "en": "Used for the loading status of a page or a block."
    },
    "whenToUse": {
      "zh": [
        "页面局部处于等待异步数据或正在渲染过程时，合适的加载动效会有效缓解用户的焦虑。"
      ],
      "en": [
        "When part of the page is waiting for asynchronous data or during a rendering process, an appropriate loading animation can effectively alleviate users' inquietude."
      ]
    },
    "api": [
      {
        "name": "spinning",
        "description": {
          "zh": "是否为加载中状态",
          "en": "Whether Spin is visible"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "size",
        "description": {
          "zh": "组件大小，可选值为 small medium large",
          "en": "The size of Spin, options: small, medium and large"
        },
        "type": "SpinSize",
        "defaultValue": "medium"
      },
      {
        "name": "~~tip~~",
        "description": {
          "zh": "已弃用，请使用description当作为包裹元素时，可以自定义描述文案",
          "en": "deprecated, use descriptionCustomize description content when Spin has children"
        },
        "type": "VueNode"
      },
      {
        "name": "description",
        "description": {
          "zh": "可以自定义描述文案",
          "en": "Customize description content"
        },
        "type": "VueNode"
      },
      {
        "name": "delay",
        "description": {
          "zh": "延迟显示加载效果的时间（防止闪烁）",
          "en": "Specifies a delay in milliseconds for loading state (prevent flush)"
        },
        "type": "number"
      },
      {
        "name": "wrapperClassName",
        "description": {
          "zh": "包装器的类属性",
          "en": "The className of wrapper when Spin has children"
        },
        "type": "string"
      },
      {
        "name": "indicator",
        "description": {
          "zh": "加载指示符",
          "en": "The node of the spinning indicator"
        },
        "type": "VueNode"
      },
      {
        "name": "fullscreen",
        "description": {
          "zh": "显示带有 Spin 组件的背景",
          "en": "Display a backdrop with the Spin component"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "percent",
        "description": {
          "zh": "展示进度，当设置 percent=\"auto\" 时会预估一个永远不会停止的进度",
          "en": "The progress percentage, when set to auto, it will be an indeterminate progress"
        },
        "type": "number | 'auto'"
      },
      {
        "name": "rootClass",
        "description": {
          "zh": "根容器类名",
          "en": "Root container class"
        },
        "type": "string"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "SpinClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "SpinStylesType"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "default",
            "description": {
              "zh": "包裹内容",
              "en": "Content to wrap with Spin"
            },
            "type": "() => any"
          },
          {
            "name": "indicator",
            "description": {
              "zh": "加载指示符",
              "en": "The node of the spinning indicator"
            },
            "type": "() => any"
          },
          {
            "name": "~~tip~~",
            "description": {
              "zh": "已弃用，请使用description当作为包裹元素时，可以自定义描述文案",
              "en": "deprecated, use descriptionCustomize description content when Spin has children"
            },
            "type": "() => any"
          },
          {
            "name": "description",
            "description": {
              "zh": "可以自定义描述文案",
              "en": "Customize description content"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "section",
      "indicator",
      "description",
      "container"
    ]
  },
  "splitter": {
    "subtitle": "分割面板",
    "description": {
      "zh": "分割面板用于隔离内容。",
      "en": "Split panels to isolate content."
    },
    "whenToUse": {
      "zh": [
        "提供可拖动的分割面板，用于创建复杂的多列或多行布局。"
      ],
      "en": [
        "Provide a draggable split panel for creating complex multi-column or multi-row layouts."
      ]
    },
    "api": [
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
      },
      {
        "name": "collapsible",
        "description": {
          "zh": "motion 是否开启折叠动画，icon 自定义折叠图标。可在自定义图标上设置 aria-label 覆盖本地化的控件名称",
          "en": "motion to enable collapse animation, icon to customize collapse icons. Set aria-label on a custom icon to override the localized control name"
        },
        "type": "{ motion?: boolean; icon?: { start?: VueNode; end?: VueNode } }"
      },
      {
        "name": "collapsibleIcon",
        "description": {
          "zh": "自定义折叠图标",
          "en": "Custom collapsible icon"
        },
        "type": "{ start?: VueNode; end?: VueNode }"
      },
      {
        "name": "destroyOnHidden",
        "description": {
          "zh": "折叠时（size 为 0）销毁面板内容，应用于所有面板，可在单个面板上覆盖",
          "en": "Destroy panel content when collapsed (size is 0). Applies to all panels, can be overridden per panel"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "draggerIcon",
        "description": {
          "zh": "自定义拖拽图标",
          "en": "Custom dragger icon"
        },
        "type": "VueNode"
      },
      {
        "name": "lazy",
        "description": {
          "zh": "延迟渲染模式",
          "en": "Lazy rendering mode"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "orientation",
        "description": {
          "zh": "布局方向",
          "en": "Layout direction"
        },
        "type": "vertical | horizontal",
        "defaultValue": "horizontal"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "vertical",
        "description": {
          "zh": "排列方向，与 orientation 同时存在，以 orientation 优先",
          "en": "Orientation, Simultaneously existing with orientation, orientation takes priority"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "事件",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "collapse",
        "description": {
          "zh": "展开-收起时回调",
          "en": "Callback when expanding or collapsing"
        },
        "type": "(collapsed: boolean[], sizes: number[]) => void",
        "defaultValue": "1.0.0"
      },
      {
        "name": "draggerDoubleClick",
        "description": {
          "zh": "双击拖拽条回调",
          "en": "Callback triggered when the dragger is double-clicked"
        },
        "type": "(index: number) => void"
      },
      {
        "name": "resize",
        "description": {
          "zh": "面板大小变化回调",
          "en": "Panel size change callback"
        },
        "type": "(sizes: number[]) => void"
      },
      {
        "name": "resizeEnd",
        "description": {
          "zh": "拖拽结束回调",
          "en": "Drag end callback"
        },
        "type": "(sizes: number[]) => void"
      },
      {
        "name": "resizeStart",
        "description": {
          "zh": "开始拖拽之前回调",
          "en": "Callback before dragging starts"
        },
        "type": "(sizes: number[]) => void"
      },
      {
        "name": "插槽",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "collapsibleIconEnd",
        "description": {
          "zh": "自定义折叠结束图标",
          "en": "Custom collapsible end icon"
        },
        "type": "() => VueNode"
      },
      {
        "name": "collapsibleIconStart",
        "description": {
          "zh": "自定义折叠开始图标",
          "en": "Custom collapsible start icon"
        },
        "type": "() => VueNode"
      },
      {
        "name": "draggerIcon",
        "description": {
          "zh": "自定义拖拽图标",
          "en": "Custom dragger icon"
        },
        "type": "() => VueNode",
        "defaultValue": "1.0.0"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "SplitterPanel",
          "en": "SplitterPanel"
        },
        "rows": [
          {
            "name": "collapsible",
            "description": {
              "zh": "启用折叠",
              "en": "Enable collapsible"
            },
            "type": "boolean | { start?: boolean; end?: boolean; showCollapsibleIcon?: boolean | 'auto' }",
            "defaultValue": "false"
          },
          {
            "name": "defaultSize",
            "description": {
              "zh": "面板初始大小，支持像素和百分比",
              "en": "Initial panel size, supports px and percentage"
            },
            "type": "number | string"
          },
          {
            "name": "destroyOnHidden",
            "description": {
              "zh": "折叠时（size 为 0）销毁面板内容，覆盖 Splitter 的 destroyOnHidden",
              "en": "Destroy panel content when collapsed (size is 0). Overrides Splitter's destroyOnHidden"
            },
            "type": "boolean"
          },
          {
            "name": "max",
            "description": {
              "zh": "最大阈值，支持像素和百分比",
              "en": "Maximum threshold, supports px and percentage"
            },
            "type": "number | string"
          },
          {
            "name": "min",
            "description": {
              "zh": "最小阈值，支持像素和百分比",
              "en": "Minimum threshold, supports px and percentage"
            },
            "type": "number | string"
          },
          {
            "name": "resizable",
            "description": {
              "zh": "是否启用拉伸",
              "en": "Whether to enable resize"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "size",
            "description": {
              "zh": "受控面板大小，支持像素和百分比",
              "en": "Controlled panel size, supports px and percentage"
            },
            "type": "number | string"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "panel",
      "dragger"
    ]
  },
  "statistic": {
    "subtitle": "统计数值",
    "description": {
      "zh": "展示统计数值。",
      "en": "Display statistic number."
    },
    "whenToUse": {
      "zh": [
        "当需要突出某个或某组数字时。",
        "当需要展示带描述的统计类数据时使用。"
      ],
      "en": [
        "When want to highlight some data.",
        "When want to display statistic data with description."
      ]
    },
    "api": [
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义 Statistic 组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the Statistic component. Supports object or function"
        },
        "type": "StatisticClassNamesType"
      },
      {
        "name": "decimalSeparator",
        "description": {
          "zh": "设置小数点",
          "en": "The decimal separator"
        },
        "type": "string",
        "defaultValue": "."
      },
      {
        "name": "formatter",
        "description": {
          "zh": "自定义数值展示",
          "en": "Customize value display logic"
        },
        "type": "(value: number | string) => VueNode"
      },
      {
        "name": "groupSeparator",
        "description": {
          "zh": "设置千分位标识符",
          "en": "Group separator"
        },
        "type": "string",
        "defaultValue": ","
      },
      {
        "name": "loading",
        "description": {
          "zh": "数值是否加载中",
          "en": "Loading status of Statistic"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "precision",
        "description": {
          "zh": "数值精度",
          "en": "The precision of input value"
        },
        "type": "number"
      },
      {
        "name": "prefix",
        "description": {
          "zh": "设置数值的前缀",
          "en": "The prefix node of value"
        },
        "type": "VueNode"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义 Statistic 组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the Statistic component. Supports object or function"
        },
        "type": "StatisticStylesType"
      },
      {
        "name": "suffix",
        "description": {
          "zh": "设置数值的后缀",
          "en": "The suffix node of value"
        },
        "type": "VueNode"
      },
      {
        "name": "title",
        "description": {
          "zh": "数值的标题",
          "en": "Display title"
        },
        "type": "VueNode"
      },
      {
        "name": "value",
        "description": {
          "zh": "数值内容",
          "en": "Display value"
        },
        "type": "string | number",
        "defaultValue": "0"
      },
      {
        "name": "valueStyle",
        "description": {
          "zh": "设置数值区域的样式",
          "en": "Set value section style"
        },
        "type": "CSSProperties"
      },
      {
        "name": "插槽",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "formatter",
        "description": {
          "zh": "自定义数值展示",
          "en": "Customize value display logic"
        },
        "type": "(ctx: { value: number | string }) => VueNode"
      },
      {
        "name": "prefix",
        "description": {
          "zh": "设置数值的前缀",
          "en": "The prefix node of value"
        },
        "type": "() => VueNode"
      },
      {
        "name": "suffix",
        "description": {
          "zh": "设置数值的后缀",
          "en": "The suffix node of value"
        },
        "type": "() => VueNode"
      },
      {
        "name": "title",
        "description": {
          "zh": "数值的标题",
          "en": "Display title"
        },
        "type": "() => VueNode"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "Statistic.Timer",
          "en": "Statistic.Timer"
        },
        "rows": [
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function"
            },
            "type": "StatisticClassNamesType"
          },
          {
            "name": "format",
            "description": {
              "zh": "格式化倒计时展示，参考 dayjs",
              "en": "Format as dayjs"
            },
            "type": "string",
            "defaultValue": "HH:mm:ss"
          },
          {
            "name": "prefix",
            "description": {
              "zh": "设置数值的前缀",
              "en": "The prefix node of value"
            },
            "type": "VueNode"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
            },
            "type": "StatisticStylesType"
          },
          {
            "name": "suffix",
            "description": {
              "zh": "设置数值的后缀",
              "en": "The suffix node of value"
            },
            "type": "VueNode"
          },
          {
            "name": "title",
            "description": {
              "zh": "数值的标题",
              "en": "Display title"
            },
            "type": "VueNode"
          },
          {
            "name": "type",
            "description": {
              "zh": "计时类型，正计时或者倒计时",
              "en": "Timer type, countdown or countup"
            },
            "type": "countdown | countup"
          },
          {
            "name": "value",
            "description": {
              "zh": "目标时间",
              "en": "Set target time"
            },
            "type": "number"
          },
          {
            "name": "valueStyle",
            "description": {
              "zh": "设置数值区域的样式",
              "en": "Set value section style"
            },
            "type": "CSSProperties"
          },
          {
            "name": "事件",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "change",
            "description": {
              "zh": "倒计时时间变化时触发",
              "en": "Trigger when time's changing"
            },
            "type": "(value: number) => void"
          },
          {
            "name": "finish",
            "description": {
              "zh": "倒计时完成时触发，指定为 countup 此属性不生效",
              "en": "Trigger when time's up, only to be called when type is countdown"
            },
            "type": "() => void"
          },
          {
            "name": "插槽",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "prefix",
            "description": {
              "zh": "设置数值的前缀",
              "en": "The prefix node of value"
            },
            "type": "() => VueNode"
          },
          {
            "name": "suffix",
            "description": {
              "zh": "设置数值的后缀",
              "en": "The suffix node of value"
            },
            "type": "() => VueNode"
          },
          {
            "name": "title",
            "description": {
              "zh": "数值的标题",
              "en": "Display title"
            },
            "type": "() => VueNode"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "header",
      "title",
      "prefix",
      "content",
      "value",
      "suffix"
    ]
  },
  "steps": {
    "subtitle": "步骤条",
    "description": {
      "zh": "引导用户按照流程完成任务的导航条。",
      "en": "A navigation bar that guides users through the steps of a task."
    },
    "whenToUse": {
      "zh": [
        "当任务复杂或者存在先后关系时，将其分解成一系列步骤，从而简化任务。"
      ],
      "en": [
        "When a given task is complicated or has a certain sequence in the series of subtasks, we can decompose it into several steps to make things easier."
      ]
    },
    "api": [
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "StepsClassNamesType"
      },
      {
        "name": "current",
        "description": {
          "zh": "指定当前步骤，从 0 开始记数。在子 Step 元素中，可以通过 status 属性覆盖状态，支持 v-model:current",
          "en": "To set the current step, counting from 0. You can overwrite this state by using status of Step, support v-model:current"
        },
        "type": "number",
        "defaultValue": "0"
      },
      {
        "name": "iconRender",
        "description": {
          "zh": "自定义渲染图标，请优先使用 items.icon",
          "en": "Custom render icon, please use items.icon first"
        },
        "type": "(oriNode, info: { index, active, item }) => VueNode"
      },
      {
        "name": "initial",
        "description": {
          "zh": "起始序号，从 0 开始记数",
          "en": "Set the initial step, counting from 0"
        },
        "type": "number",
        "defaultValue": "0"
      },
      {
        "name": "items",
        "description": {
          "zh": "配置选项卡内容",
          "en": "StepItem content"
        },
        "type": "StepItem[]",
        "defaultValue": "[]"
      },
      {
        "name": "maxCount",
        "description": {
          "zh": "最大可见步骤项数量（>= 3）。超出数量的步骤区间会聚合成禁用的省略号步骤",
          "en": "Maximum number of step items to display (>= 3). Hidden step ranges are collapsed into disabled ellipsis steps"
        },
        "type": "number"
      },
      {
        "name": "offset",
        "description": {
          "zh": "设置偏移单元格，仅在 type 为 inline 时生效",
          "en": "Set offset cell, only work when type is inline"
        },
        "type": "number",
        "defaultValue": "0"
      },
      {
        "name": "orientation",
        "description": {
          "zh": "指定步骤条方向。目前支持水平（horizontal）和竖直（vertical）两种方向",
          "en": "To specify the orientation of the step bar, horizontal or vertical"
        },
        "type": "horizontal | vertical",
        "defaultValue": "horizontal"
      },
      {
        "name": "percent",
        "description": {
          "zh": "当前 process 步骤显示的进度条进度（只对基本类型的 Steps 生效）",
          "en": "Progress circle percentage of current step in process status (only works on basic Steps)"
        },
        "type": "number"
      },
      {
        "name": "progressDot",
        "description": {
          "zh": "点状步骤条，可以设置为一个 function，titlePlacement 将强制为 vertical",
          "en": "Steps with progress dot style, customize the progress dot by setting it to a function. titlePlacement will be vertical"
        },
        "type": "boolean | (iconDot, { index, status, title, content }) => VueNode",
        "defaultValue": "false"
      },
      {
        "name": "responsive",
        "description": {
          "zh": "当屏幕宽度小于 xs 断点（默认 576px）时自动变为垂直模式",
          "en": "Change to vertical orientation when the screen width is less than the xs breakpoint (576px by default)"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "size",
        "description": {
          "zh": "指定大小，目前支持普通（medium）和迷你（small）",
          "en": "To specify the size of the step bar, medium and small are currently supported"
        },
        "type": "medium | small",
        "defaultValue": "medium"
      },
      {
        "name": "status",
        "description": {
          "zh": "指定当前步骤的状态，可选 wait process finish error",
          "en": "To specify the status of current step, can be set to one of the following values: wait process finish error"
        },
        "type": "wait | process | finish | error",
        "defaultValue": "process"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "StepsStylesType"
      },
      {
        "name": "titlePlacement",
        "description": {
          "zh": "指定标签放置位置，默认水平放图标右侧，可选 vertical 放图标下方",
          "en": "Place title and content with horizontal or vertical direction"
        },
        "type": "horizontal | vertical",
        "defaultValue": "horizontal"
      },
      {
        "name": "type",
        "description": {
          "zh": "步骤条类型，可选 default dot inline navigation panel",
          "en": "Type of steps, can be set to one of the following values: default dot inline navigation panel"
        },
        "type": "default | dot | inline | navigation | panel",
        "defaultValue": "default"
      },
      {
        "name": "variant",
        "description": {
          "zh": "设置样式变体",
          "en": "Config style variant"
        },
        "type": "filled | outlined",
        "defaultValue": "filled"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "点击切换步骤时触发",
          "en": "Trigger when Step is changed"
        },
        "type": "(current: number) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "iconRender",
            "description": {
              "zh": "自定义渲染图标，请优先使用 items.icon",
              "en": "Custom render icon, please use items.icon first"
            },
            "type": "(info: { oriNode, index, active, item }) => VueNode"
          },
          {
            "name": "progressDot",
            "description": {
              "zh": "自定义进度点",
              "en": "Custom progress dot"
            },
            "type": "(iconDot, { index, status, title, content }) => VueNode"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "item",
      "itemWrapper",
      "itemIcon",
      "itemHeader",
      "itemTitle",
      "itemSubtitle",
      "itemSection",
      "itemContent",
      "itemRail"
    ]
  },
  "switch": {
    "subtitle": "开关",
    "description": {
      "zh": "使用开关切换两种状态之间。",
      "en": "Used to toggle between two states."
    },
    "whenToUse": {
      "zh": [
        "需要表示开关状态/两种状态之间的切换时；",
        "和 checkbox 的区别是，切换 switch 会直接触发状态改变，而 checkbox 一般用于状态标记，需要和提交操作配合。"
      ],
      "en": [
        "If you need to represent the switching between two states or on-off state.",
        "The difference between Switch and Checkbox is that Switch will trigger a state change directly when you toggle it, while Checkbox is generally used for state marking, which should work in conjunction with submit operation."
      ]
    },
    "api": [
      {
        "name": "autoFocus",
        "description": {
          "zh": "组件挂载时自动获取焦点",
          "en": "Auto focus when component mounted"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "checked",
        "description": {
          "zh": "指定当前是否选中，支持 v-model:checked",
          "en": "Determine whether the Switch is checked, support v-model:checked"
        },
        "type": "string | number | boolean | object",
        "defaultValue": "false"
      },
      {
        "name": "checkedChildren",
        "description": {
          "zh": "选中时的内容",
          "en": "The content to be shown when the state is checked"
        },
        "type": "VueNode"
      },
      {
        "name": "checkedValue",
        "description": {
          "zh": "选中时的值",
          "en": "The value when checked"
        },
        "type": "string | number | boolean | object",
        "defaultValue": "true"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "SwitchClassNamesType"
      },
      {
        "name": "defaultChecked",
        "description": {
          "zh": "初始是否选中",
          "en": "Whether to set the initial state"
        },
        "type": "string | number | boolean | object",
        "defaultValue": "false"
      },
      {
        "name": "defaultValue",
        "description": {
          "zh": "defaultChecked 的别名",
          "en": "Alias for defaultChecked"
        },
        "type": "string | number | boolean | object"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "是否禁用",
          "en": "Disable switch"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "loading",
        "description": {
          "zh": "加载中的开关",
          "en": "Loading state of switch"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "size",
        "description": {
          "zh": "开关大小，可选值：medium small",
          "en": "The size of the Switch, options: medium small"
        },
        "type": "medium | small",
        "defaultValue": "medium"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "SwitchStylesType"
      },
      {
        "name": "unCheckedChildren",
        "description": {
          "zh": "非选中时的内容",
          "en": "The content to be shown when the state is unchecked"
        },
        "type": "VueNode"
      },
      {
        "name": "unCheckedValue",
        "description": {
          "zh": "非选中时的值",
          "en": "The value when unchecked"
        },
        "type": "string | number | boolean | object",
        "defaultValue": "false"
      },
      {
        "name": "value",
        "description": {
          "zh": "checked 的别名，支持 v-model:value",
          "en": "Alias for checked, support v-model:value"
        },
        "type": "string | number | boolean | object"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "变化时的回调函数",
          "en": "Trigger when the checked state is changing"
        },
        "type": "(checked: boolean, event: Event) => void"
      },
      {
        "name": "click",
        "description": {
          "zh": "点击时的回调函数",
          "en": "Trigger when clicked"
        },
        "type": "(checked: boolean, event: Event) => void"
      }
    ],
    "methods": [
      {
        "name": "blur()",
        "description": {
          "zh": "移除焦点",
          "en": "Remove focus"
        },
        "type": "-"
      },
      {
        "name": "focus()",
        "description": {
          "zh": "获取焦点",
          "en": "Get focus"
        },
        "type": "-"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "checkedChildren",
            "description": {
              "zh": "选中时的内容",
              "en": "The content to be shown when the state is checked"
            },
            "type": "() => VueNode"
          },
          {
            "name": "unCheckedChildren",
            "description": {
              "zh": "非选中时的内容",
              "en": "The content to be shown when the state is unchecked"
            },
            "type": "() => VueNode"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "content",
      "indicator"
    ]
  },
  "table": {
    "subtitle": "表格",
    "description": {
      "zh": "展示行列数据。",
      "en": "A table displays rows of data."
    },
    "whenToUse": {
      "zh": [
        "当有大量结构化的数据需要展现时；",
        "当需要对数据进行排序、搜索、分页、自定义操作等复杂行为时。"
      ],
      "en": [
        "To display a collection of structured data.",
        "To sort, search, paginate, filter data."
      ]
    },
    "api": [
      {
        "name": "bordered",
        "description": {
          "zh": "是否展示外边框和列边框",
          "en": "Whether to show all table borders"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
      },
      {
        "name": "column",
        "description": {
          "zh": "统一列配置，参考 Column，仅在单列未声明同名属性时生效",
          "en": "Default props for every column. See Column. It only applies when the column does not define the same property."
        },
        "type": "Partial<ColumnType>"
      },
      {
        "name": "columns",
        "description": {
          "zh": "表格列的配置描述，具体项见下表",
          "en": "Columns of table"
        },
        "type": "ColumnsType[]"
      },
      {
        "name": "components",
        "description": {
          "zh": "覆盖默认的 table 元素，包括通过 ExpandIcon 自定义行展开和全部展开图标",
          "en": "Override default table elements, including row and expand-all icons through ExpandIcon"
        },
        "type": "components"
      },
      {
        "name": "dataSource",
        "description": {
          "zh": "数据数组",
          "en": "Data record array to be displayed"
        },
        "type": "object[]"
      },
      {
        "name": "expandable",
        "description": {
          "zh": "配置展开属性",
          "en": "Config expandable content"
        },
        "type": "expandable"
      },
      {
        "name": "footer",
        "description": {
          "zh": "表格尾部，也可以使用 #footer 插槽",
          "en": "Table footer renderer. You can also use the #footer slot."
        },
        "type": "VueNode | function(currentPageData)"
      },
      {
        "name": "getPopupContainer",
        "description": {
          "zh": "设置表格内各类浮层的渲染节点，如筛选菜单",
          "en": "The render container of dropdowns in table"
        },
        "type": "(triggerNode) => HTMLElement",
        "defaultValue": "() => TableHtmlElement"
      },
      {
        "name": "loading",
        "description": {
          "zh": "页面是否加载中",
          "en": "Loading status of table"
        },
        "type": "boolean | Spin Props",
        "defaultValue": "false"
      },
      {
        "name": "locale",
        "description": {
          "zh": "默认文案设置，目前包括排序、过滤、空数据文案",
          "en": "The i18n text including filter, sort, empty text, etc"
        },
        "type": "object",
        "defaultValue": "默认值"
      },
      {
        "name": "pagination",
        "description": {
          "zh": "分页器，参考配置项或 pagination 文档，设为 false 时不展示和进行分页",
          "en": "Config of pagination. You can ref table pagination config or full pagination document, hide it by setting it to false"
        },
        "type": "false | TablePaginationConfig"
      },
      {
        "name": "rowClassName",
        "description": {
          "zh": "表格行的类名",
          "en": "Row's className"
        },
        "type": "function(record, index): string"
      },
      {
        "name": "rowKey",
        "description": {
          "zh": "表格行 key 的取值，可以是字符串或一个函数",
          "en": "Row's unique key, could be a string or function that returns a string"
        },
        "type": "string | function(record): string",
        "defaultValue": "key"
      },
      {
        "name": "rowSelection",
        "description": {
          "zh": "表格行是否可选择，配置项",
          "en": "Row selection config"
        },
        "type": "object"
      },
      {
        "name": "rowHoverable",
        "description": {
          "zh": "表格行是否开启 hover 交互",
          "en": "Row hover"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "scroll",
        "description": {
          "zh": "表格是否可滚动，也可以指定滚动区域的宽、高，配置项",
          "en": "Whether the table can be scrollable, config"
        },
        "type": "object"
      },
      {
        "name": "showHeader",
        "description": {
          "zh": "是否显示表头",
          "en": "Whether to show table header"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "showSorterTooltip",
        "description": {
          "zh": "表头是否显示下一次排序的 tooltip 提示。当参数类型为对象时，将被设置为 Tooltip 的属性",
          "en": "The header show next sorter direction tooltip. It will be set as the property of Tooltip if its type is object"
        },
        "type": "boolean | Tooltip props & {target?: 'full-header' | 'sorter-icon' }",
        "defaultValue": "{ target: 'full-header' }"
      },
      {
        "name": "size",
        "description": {
          "zh": "表格大小",
          "en": "Size of table"
        },
        "type": "large | medium | small",
        "defaultValue": "large"
      },
      {
        "name": "sortDirections",
        "description": {
          "zh": "支持的排序方式，取值为 ascend descend",
          "en": "Supported sort way, could be ascend, descend"
        },
        "type": "Array",
        "defaultValue": "[ascend, descend]"
      },
      {
        "name": "sticky",
        "description": {
          "zh": "设置粘性头部和滚动条",
          "en": "Set sticky header and scroll bar"
        },
        "type": "boolean | {offsetHeader?: number, offsetSummary?: number, offsetScroll?: number, getContainer?: () => Window | HTMLElement}"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props })=> Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "summary",
        "description": {
          "zh": "总结栏，也可以使用 #summary 插槽",
          "en": "Summary content renderer. You can also use the #summary slot."
        },
        "type": "VueNode | function(currentPageData)"
      },
      {
        "name": "tableLayout",
        "description": {
          "zh": "表格元素的 table-layout 属性，设为 fixed 表示内容不会影响列的布局",
          "en": "The table-layout attribute of table element"
        },
        "type": "- | auto | fixed",
        "defaultValue": "无<hr />固定表头/列或使用了 column.ellipsis 时，默认值为 fixed"
      },
      {
        "name": "title",
        "description": {
          "zh": "表格标题，也可以使用 #title 插槽",
          "en": "Table title renderer. You can also use the #title slot."
        },
        "type": "VueNode | function(currentPageData)"
      },
      {
        "name": "dropdownPrefixCls",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "string"
      },
      {
        "name": "virtual",
        "description": {
          "zh": "支持虚拟列表",
          "en": "Support virtual list"
        },
        "type": "boolean"
      },
      {
        "name": "onHeaderRow",
        "description": {
          "zh": "设置头部行属性，返回的对象会合并到对应的 <tr> 元素上",
          "en": "Set props on per header row, the returned object is merged onto the <tr> element"
        },
        "type": "function(columns, index)"
      },
      {
        "name": "onRow",
        "description": {
          "zh": "设置行属性，返回的对象会合并到对应的 <tr> 元素上",
          "en": "Set props on per row, the returned object is merged onto the <tr> element"
        },
        "type": "function(record, index)"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "分页、排序、筛选变化时触发",
          "en": "Callback executed when pagination, filters or sorter is changed"
        },
        "type": "( pagination: TablePaginationConfig, filters: Record<string, FilterValue | null>, sorter: SorterResult<RecordType> | SorterResult<RecordType>[], extra: TableCurrentDataSource<RecordType>, ) => void"
      },
      {
        "name": "update:expandedRowKeys",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "(keys: readonly Key[]) => void"
      },
      {
        "name": "scroll",
        "description": {
          "zh": "表格内容滚动时触发（虚拟滚动下只有垂直滚动会触发事件）",
          "en": "Triggered when the table body is scrolled. Note that only vertical scrolling will trigger the event when virtual"
        },
        "type": "(event: Event) => void"
      },
      {
        "name": "resizeColumn",
        "description": {
          "zh": "拖动 resizable 列调整宽度后触发，每次拖动触发一次；columnKey 为记录列宽所用的 key（列的 key，未设置时为位置生成的 key）",
          "en": "Fired once per drag after a resizable column is resized; columnKey is the key the width is tracked by (the column key, or a positional key when unset)"
        },
        "type": "(width: number, column: ColumnType, columnKey: Key) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "title",
            "description": {
              "zh": "表格标题",
              "en": "Table title renderer"
            },
            "type": "(data: readonly RecordType[]) => any"
          },
          {
            "name": "footer",
            "description": {
              "zh": "表格尾部",
              "en": "Table footer renderer"
            },
            "type": "(data: readonly RecordType[]) => any"
          },
          {
            "name": "summary",
            "description": {
              "zh": "总结栏",
              "en": "Summary content"
            },
            "type": "(data: readonly RecordType[]) => any"
          },
          {
            "name": "emptyText",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "() => any"
          },
          {
            "name": "expandIcon",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "(info: any) => any"
          },
          {
            "name": "expandedRowRender",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "(ctx: { record: RecordType, index: number, indent: number, expanded: boolean }) => any"
          },
          {
            "name": "headerCell",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "(ctx: { column: ColumnType<RecordType>, index: number, text: any }) => any"
          },
          {
            "name": "bodyCell",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "(ctx: { column: ColumnType<RecordType>, index: number, text: any, record: RecordType }) => any"
          },
          {
            "name": "filterDropdown",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "(ctx: FilterDropdownProps & { column: ColumnType<RecordType> }) => any"
          },
          {
            "name": "filterIcon",
            "description": {
              "zh": "-",
              "en": "-"
            },
            "type": "(ctx: { column: ColumnType<RecordType>, filtered: boolean }) => any"
          }
        ]
      },
      {
        "title": {
          "zh": "Column",
          "en": "Column"
        },
        "rows": [
          {
            "name": "align",
            "description": {
              "zh": "设置列的对齐方式",
              "en": "The specify which way that column is aligned"
            },
            "type": "left | right | center",
            "defaultValue": "left"
          },
          {
            "name": "className",
            "description": {
              "zh": "列样式类名",
              "en": "The className of this column"
            },
            "type": "string"
          },
          {
            "name": "colSpan",
            "description": {
              "zh": "表头列合并，设置为 0 时，不渲染",
              "en": "Span of this column's title"
            },
            "type": "number"
          },
          {
            "name": "dataIndex",
            "description": {
              "zh": "列数据在数据项中对应的路径，支持通过数组查询嵌套路径",
              "en": "Display field of the data record, support nest path by string array"
            },
            "type": "string | string[]"
          },
          {
            "name": "defaultFilteredValue",
            "description": {
              "zh": "默认筛选值",
              "en": "Default filtered values"
            },
            "type": "string[]"
          },
          {
            "name": "filterResetToDefaultFilteredValue",
            "description": {
              "zh": "点击重置按钮的时候，是否恢复默认筛选值",
              "en": "click the reset button, whether to restore the default filter"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "defaultSortOrder",
            "description": {
              "zh": "默认排序顺序",
              "en": "Default order of sorted values"
            },
            "type": "ascend | descend"
          },
          {
            "name": "ellipsis",
            "description": {
              "zh": "超过宽度将自动省略，暂不支持和排序筛选一起使用。<br />设置为 true 或 { showTitle?: boolean } 时，表格布局将变成 tableLayout=\"fixed\"。",
              "en": "The ellipsis cell content, not working with sorter and filters for now.<br />tableLayout would be fixed when ellipsis is true or { showTitle?: boolean }"
            },
            "type": "boolean | { showTitle?: boolean }",
            "defaultValue": "false"
          },
          {
            "name": "filterDropdown",
            "description": {
              "zh": "可以自定义筛选菜单，此函数只负责渲染图层，需要自行编写各种交互",
              "en": "Customized filter overlay"
            },
            "type": "VueNode | (props: FilterDropdownProps) => VueNode"
          },
          {
            "name": "filtered",
            "description": {
              "zh": "是否处于筛选状态",
              "en": "Whether the dataSource is filtered"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "filteredValue",
            "description": {
              "zh": "筛选的受控属性，外界可用此控制列的筛选状态，值为已筛选的 value 数组",
              "en": "Controlled filtered value, filter icon will highlight"
            },
            "type": "string[]"
          },
          {
            "name": "filterIcon",
            "description": {
              "zh": "自定义 filter 图标。",
              "en": "Customized filter icon"
            },
            "type": "VueNode | (filtered: boolean) => VueNode"
          },
          {
            "name": "filterOnClose",
            "description": {
              "zh": "是否在筛选菜单关闭时触发筛选",
              "en": "Whether to trigger filter when the filter menu closes"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "filterMultiple",
            "description": {
              "zh": "是否多选",
              "en": "Whether multiple filters can be selected"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "filterMode",
            "description": {
              "zh": "指定筛选菜单的用户界面",
              "en": "To specify the filter interface"
            },
            "type": "'menu' | 'tree'",
            "defaultValue": "'menu'"
          },
          {
            "name": "filterSearch",
            "description": {
              "zh": "筛选菜单项是否可搜索",
              "en": "Whether to be searchable for filter menu"
            },
            "type": "boolean | function(input, record):boolean",
            "defaultValue": "false"
          },
          {
            "name": "filters",
            "description": {
              "zh": "表头的筛选菜单项",
              "en": "Filter menu config"
            },
            "type": "object[]"
          },
          {
            "name": "filterDropdownProps",
            "description": {
              "zh": "自定义下拉属性",
              "en": "Customized dropdown props"
            },
            "type": "DropdownProps"
          },
          {
            "name": "fixed",
            "description": {
              "zh": "（IE 下无效）列是否固定，可选 true (等效于 'start') 'start' 'end'",
              "en": "(IE not support) Set column to be fixed: true(same as 'start') 'start' 'end'"
            },
            "type": "boolean | string",
            "defaultValue": "false"
          },
          {
            "name": "key",
            "description": {
              "zh": "Vue 需要的 key，如果已经设置了唯一的 dataIndex，可以忽略这个属性",
              "en": "Unique key of this column, you can ignore this prop if you've set a unique dataIndex"
            },
            "type": "string"
          },
          {
            "name": "render",
            "description": {
              "zh": "生成复杂数据的渲染函数，参数分别为当前单元格的值，当前行数据，行索引",
              "en": "Renderer of the table cell. value is the value of current cell; record is the value object of current row; index is the row number. The return value should be a VueNode"
            },
            "type": "(value: V, record: T, index: number): VueNode"
          },
          {
            "name": "resizable",
            "description": {
              "zh": "列是否可以通过拖动表头边缘调整宽度，仅对叶子列生效；开启后表格会启用横向滚动并使用 tableLayout=\"fixed\"。列宽按 key 记录，列会增删或换序时请提供稳定的 key；各列 width 建议使用数字",
              "en": "Whether the column can be resized by dragging its header edge; leaf columns only. Enables horizontal scroll and tableLayout=\"fixed\". Widths are tracked by key, so give the column a stable key when columns can be added, removed or reordered; use numeric width values"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "responsive",
            "description": {
              "zh": "响应式 breakpoint 配置列表。未设置则始终可见。",
              "en": "The list of breakpoints at which to display this column. Always visible if not set"
            },
            "type": "Breakpoint[]"
          },
          {
            "name": "rowScope",
            "description": {
              "zh": "设置列范围",
              "en": "Set scope attribute for all cells in this column"
            },
            "type": "row | rowgroup"
          },
          {
            "name": "shouldCellUpdate",
            "description": {
              "zh": "自定义单元格渲染时机",
              "en": "Control cell render logic"
            },
            "type": "(record, prevRecord) => boolean"
          },
          {
            "name": "showSorterTooltip",
            "description": {
              "zh": "表头显示下一次排序的 tooltip 提示, 覆盖 table 中 showSorterTooltip",
              "en": "If header show next sorter direction tooltip, override showSorterTooltip in table"
            },
            "type": "boolean | Tooltip props & {target?: 'full-header' | 'sorter-icon' }",
            "defaultValue": "{ target: 'full-header' }"
          },
          {
            "name": "sortDirections",
            "description": {
              "zh": "支持的排序方式，覆盖 Table 中 sortDirections， 取值为 ascend descend",
              "en": "Supported sort way, override sortDirections in Table, could be ascend, descend"
            },
            "type": "Array",
            "defaultValue": "[ascend, descend]"
          },
          {
            "name": "sorter",
            "description": {
              "zh": "排序函数，本地排序使用一个函数(参考 Array.sort 的 compareFunction)。需要服务端排序可设为 true（单列排序） 或 { multiple: number }（多列排序）",
              "en": "Sort function for local sort, see Array.sort's compareFunction. If it is server-side sorting, set to true, but if you want to support multi-column sorting, you can set it to { multiple: number }"
            },
            "type": "function | boolean | { compare: function, multiple: number }"
          },
          {
            "name": "sortOrder",
            "description": {
              "zh": "排序的受控属性，外界可用此控制列的排序，可设置为 ascend descend null",
              "en": "Order of sorted values: ascend descend null"
            },
            "type": "ascend | descend | null"
          },
          {
            "name": "sortIcon",
            "description": {
              "zh": "自定义 sort 图标",
              "en": "Customized sort icon"
            },
            "type": "(props: { sortOrder }) => VueNode"
          },
          {
            "name": "title",
            "description": {
              "zh": "列头显示文字（函数用法 3.10.0 后支持）",
              "en": "Title of this column"
            },
            "type": "VueNode | ({ sortColumns, filters }) => VueNode"
          },
          {
            "name": "width",
            "description": {
              "zh": "列宽",
              "en": "Width of this column (width not working?)"
            },
            "type": "string | number"
          },
          {
            "name": "minWidth",
            "description": {
              "zh": "最小列宽度；tableLayout=\"auto\" 时作为列宽下限，resizable 时作为拖动下限（默认 40）",
              "en": "Min width of this column; the width floor when tableLayout=\"auto\" and the drag lower bound when resizable (default 40)"
            },
            "type": "number"
          },
          {
            "name": "hidden",
            "description": {
              "zh": "隐藏列",
              "en": "Hidden this column"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "onCell",
            "description": {
              "zh": "设置单元格属性",
              "en": "Set props on per cell"
            },
            "type": "function(record, rowIndex)"
          },
          {
            "name": "onFilter",
            "description": {
              "zh": "本地模式下，确定筛选的运行函数",
              "en": "Function that determines if the row is displayed when filtered"
            },
            "type": "function"
          },
          {
            "name": "onHeaderCell",
            "description": {
              "zh": "设置头部单元格属性",
              "en": "Set props on per header cell"
            },
            "type": "function(column)"
          }
        ]
      },
      {
        "title": {
          "zh": "ColumnGroup",
          "en": "ColumnGroup"
        },
        "rows": [
          {
            "name": "title",
            "description": {
              "zh": "列头显示文字",
              "en": "Title of the column group"
            },
            "type": "VueNode"
          }
        ]
      },
      {
        "title": {
          "zh": "components",
          "en": "components"
        },
        "rows": [
          {
            "name": "table",
            "description": {
              "zh": "自定义 table 元素",
              "en": "Customize table element"
            },
            "type": "Component"
          },
          {
            "name": "header.table",
            "description": {
              "zh": "自定义表头 table 元素",
              "en": "Customize header table element"
            },
            "type": "Component"
          },
          {
            "name": "header.wrapper",
            "description": {
              "zh": "自定义表头 wrapper 元素",
              "en": "Customize header wrapper element"
            },
            "type": "Component"
          },
          {
            "name": "header.row",
            "description": {
              "zh": "自定义表头行元素",
              "en": "Customize header row element"
            },
            "type": "Component"
          },
          {
            "name": "header.cell",
            "description": {
              "zh": "自定义表头单元格元素",
              "en": "Customize header cell element"
            },
            "type": "Component"
          },
          {
            "name": "body",
            "description": {
              "zh": "自定义表体渲染函数或表体元素集合",
              "en": "Customize body render function or body element collection"
            },
            "type": "Function | object"
          },
          {
            "name": "body.wrapper",
            "description": {
              "zh": "自定义表体 wrapper 元素",
              "en": "Customize body wrapper element"
            },
            "type": "Component"
          },
          {
            "name": "body.row",
            "description": {
              "zh": "自定义表体行元素",
              "en": "Customize body row element"
            },
            "type": "Component"
          },
          {
            "name": "body.cell",
            "description": {
              "zh": "自定义表体单元格元素",
              "en": "Customize body cell element"
            },
            "type": "Component"
          },
          {
            "name": "ExpandIcon",
            "description": {
              "zh": "自定义行展开和全部展开图标，接收 { type: 'row' | 'all', prefixCls, record, expanded, expandable, onClick }",
              "en": "Customize row and expand-all icons. Receives { type: 'row' | 'all', prefixCls, record, expanded, expandable, onClick }"
            },
            "type": "Component"
          }
        ]
      },
      {
        "title": {
          "zh": "pagination",
          "en": "pagination"
        },
        "rows": [
          {
            "name": "placement",
            "description": {
              "zh": "指定分页显示的位置， 取值为topStart | topCenter | topEnd |bottomStart | bottomCenter | bottomEnd| none",
              "en": "Specify the placement of Pagination, could betopStart | topCenter | topEnd |bottomStart | bottomCenter | bottomEnd | none"
            },
            "type": "Array",
            "defaultValue": "[bottomEnd]"
          }
        ]
      },
      {
        "title": {
          "zh": "expandable",
          "en": "expandable"
        },
        "rows": [
          {
            "name": "childrenColumnName",
            "description": {
              "zh": "指定树形结构的列名",
              "en": "The column contains children to display"
            },
            "type": "string",
            "defaultValue": "children"
          },
          {
            "name": "columnTitle",
            "description": {
              "zh": "自定义展开列表头",
              "en": "Set the title of the expand column"
            },
            "type": "VueNode | ({ expandIcon }) => VueNode"
          },
          {
            "name": "columnWidth",
            "description": {
              "zh": "自定义展开列宽度",
              "en": "Set the width of the expand column"
            },
            "type": "string | number"
          },
          {
            "name": "defaultExpandAllRows",
            "description": {
              "zh": "初始时，是否展开所有行",
              "en": "Expand all rows initially"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "defaultExpandedRowKeys",
            "description": {
              "zh": "默认展开的行",
              "en": "Initial expanded row keys"
            },
            "type": "string[]"
          },
          {
            "name": "expandedRowClassName",
            "description": {
              "zh": "展开行的 className",
              "en": "Expanded row's className"
            },
            "type": "string | (record, index, indent) => string"
          },
          {
            "name": "expandedRowKeys",
            "description": {
              "zh": "展开的行，控制属性",
              "en": "Current expanded row keys"
            },
            "type": "string[]"
          },
          {
            "name": "expandedRowRender",
            "description": {
              "zh": "额外的展开行",
              "en": "Expanded container render for each row"
            },
            "type": "function(record, index, indent, expanded): VueNode"
          },
          {
            "name": "~~expandIcon~~",
            "description": {
              "zh": "已废弃，请使用 components.ExpandIcon。此配置仅作为行展开图标的后备方案保留",
              "en": "Deprecated. Use components.ExpandIcon instead. This remains a row-only fallback"
            },
            "type": "function(props): VueNode"
          },
          {
            "name": "expandRowByClick",
            "description": {
              "zh": "通过点击行来展开子行",
              "en": "Whether to expand row by clicking anywhere in the whole row"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "fixed",
            "description": {
              "zh": "控制展开图标是否固定，可选 true 'left' 'right'",
              "en": "Whether the expansion icon is fixed. Optional true left right"
            },
            "type": "boolean | string",
            "defaultValue": "false"
          },
          {
            "name": "forceRender",
            "description": {
              "zh": "在展开前强制渲染展开行内容。虚拟模式下，仅强制渲染虚拟列表当前挂载的行；屏幕外的行仍可能被卸载",
              "en": "Force render expanded row content before expansion. In virtual mode, only rows currently mounted by the virtual list are force-rendered; off-screen rows may still be unmounted"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "indentSize",
            "description": {
              "zh": "展示树形数据时，每层缩进的宽度，以 px 为单位",
              "en": "Indent size in pixels of tree data"
            },
            "type": "number",
            "defaultValue": "15"
          },
          {
            "name": "rowExpandable",
            "description": {
              "zh": "设置是否允许行展开（dataSource 若存在 children 字段将不生效）",
              "en": "Enable row can be expandable"
            },
            "type": "(record) => boolean"
          },
          {
            "name": "showExpandAll",
            "description": {
              "zh": "是否在表头显示全部展开控件，适用于 expandedRowRender 和树形数据，仅影响当前页已有的可展开行。不会逐行触发 onExpand，懒加载场景需通过 onExpandAll 自行处理",
              "en": "Show a header control to expand or collapse all expandable rows already loaded on the current page. Supports expandedRowRender and tree data. This action does not trigger onExpand for each row. Use onExpandAll to handle lazy loading"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "showExpandColumn",
            "description": {
              "zh": "是否显示展开图标列",
              "en": "Show expand column"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "onExpand",
            "description": {
              "zh": "点击展开图标时触发",
              "en": "Callback executed when the row expand icon is clicked"
            },
            "type": "function(expanded, record)"
          },
          {
            "name": "onExpandAll",
            "description": {
              "zh": "点击全部展开图标时触发",
              "en": "Callback executed when the expand-all icon is clicked"
            },
            "type": "(expanded: boolean) => void"
          },
          {
            "name": "onExpandedRowsChange",
            "description": {
              "zh": "展开的行变化时触发",
              "en": "Callback executed when the expanded rows change"
            },
            "type": "function(expandedRows)"
          }
        ]
      },
      {
        "title": {
          "zh": "rowSelection",
          "en": "rowSelection"
        },
        "rows": [
          {
            "name": "align",
            "description": {
              "zh": "设置选择列的对齐方式",
              "en": "Set the alignment of selection column"
            },
            "type": "left | right | center",
            "defaultValue": "left"
          },
          {
            "name": "checkStrictly",
            "description": {
              "zh": "checkable 状态下节点选择完全受控（父子数据选中状态不再关联）",
              "en": "Check table row precisely; parent row and children rows are not associated"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "columnTitle",
            "description": {
              "zh": "自定义列表选择框标题",
              "en": "Set the title of the selection column"
            },
            "type": "VueNode | (originalNode: VueNode) => VueNode"
          },
          {
            "name": "columnWidth",
            "description": {
              "zh": "自定义列表选择框宽度",
              "en": "Set the width of the selection column"
            },
            "type": "string | number",
            "defaultValue": "32px"
          },
          {
            "name": "fixed",
            "description": {
              "zh": "把选择框列固定在左边",
              "en": "Fixed selection column on the left"
            },
            "type": "boolean"
          },
          {
            "name": "getCheckboxProps",
            "description": {
              "zh": "选择框的默认属性配置",
              "en": "Get Checkbox or Radio props"
            },
            "type": "function(record)"
          },
          {
            "name": "getTitleCheckboxProps",
            "description": {
              "zh": "标题选择框的默认属性配置",
              "en": "Get title Checkbox props"
            },
            "type": "function()"
          },
          {
            "name": "hideSelectAll",
            "description": {
              "zh": "隐藏全选勾选框与自定义选择项",
              "en": "Hide the selectAll checkbox and custom selection"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "preserveSelectedRowKeys",
            "description": {
              "zh": "当数据被删除时仍然保留选项的 key",
              "en": "Keep selection key even when it removed from dataSource"
            },
            "type": "boolean"
          },
          {
            "name": "renderCell",
            "description": {
              "zh": "渲染勾选框，用法与 Column 的 render 相同",
              "en": "Renderer of the table cell. Same as render in column"
            },
            "type": "(checked: boolean, record: T, index: number, originNode: VueNode): VueNode"
          },
          {
            "name": "selectedRowKeys",
            "description": {
              "zh": "指定选中项的 key 数组，需要和 onChange 进行配合",
              "en": "Controlled selected row keys"
            },
            "type": "string[] | number[]",
            "defaultValue": "[]"
          },
          {
            "name": "defaultSelectedRowKeys",
            "description": {
              "zh": "默认选中项的 key 数组",
              "en": "Default selected row keys"
            },
            "type": "string[] | number[]",
            "defaultValue": "[]"
          },
          {
            "name": "selections",
            "description": {
              "zh": "自定义选择项 配置项, 设为 true 时使用默认选择项",
              "en": "Custom selection config, only displays default selections when set to true"
            },
            "type": "object[] | boolean"
          },
          {
            "name": "type",
            "description": {
              "zh": "多选/单选",
              "en": "checkbox or radio"
            },
            "type": "checkbox | radio",
            "defaultValue": "checkbox"
          },
          {
            "name": "onCell",
            "description": {
              "zh": "设置单元格属性，用法与 Column 的 onCell 相同",
              "en": "Set props on per cell. Same as onCell in column"
            },
            "type": "function(record, rowIndex)"
          },
          {
            "name": "onChange",
            "description": {
              "zh": "选中项发生变化时的回调",
              "en": "Callback executed when selected rows change"
            },
            "type": "function(selectedRowKeys, selectedRows, info: { type })"
          },
          {
            "name": "onSelect",
            "description": {
              "zh": "用户手动选择/取消选择某行的回调",
              "en": "Callback executed when select/deselect one row"
            },
            "type": "function(record, selected, selectedRows, nativeEvent)"
          }
        ]
      },
      {
        "title": {
          "zh": "scroll",
          "en": "scroll"
        },
        "rows": [
          {
            "name": "scrollToFirstRowOnChange",
            "description": {
              "zh": "当分页、排序、筛选变化后是否滚动到表格顶部",
              "en": "Whether to scroll to the top of the table when paging, sorting, filtering changes"
            },
            "type": "boolean"
          },
          {
            "name": "x",
            "description": {
              "zh": "设置横向滚动，也可用于指定滚动区域的宽，可以设置为像素值，百分比，true 和 'max-content'",
              "en": "Set horizontal scrolling, can also be used to specify the width of the scroll area, could be number, percent value, true and 'max-content'"
            },
            "type": "string | number | true"
          },
          {
            "name": "y",
            "description": {
              "zh": "设置纵向滚动，也可用于指定滚动区域的高，可以设置为像素值",
              "en": "Set vertical scrolling, can also be used to specify the height of the scroll area, could be string or number"
            },
            "type": "string | number"
          }
        ]
      },
      {
        "title": {
          "zh": "selection",
          "en": "selection"
        },
        "rows": [
          {
            "name": "key",
            "description": {
              "zh": "Vue 需要的 key，建议设置",
              "en": "Unique key of this selection"
            },
            "type": "string"
          },
          {
            "name": "text",
            "description": {
              "zh": "选择项显示的文字",
              "en": "Display text of this selection"
            },
            "type": "VueNode"
          },
          {
            "name": "onSelect",
            "description": {
              "zh": "选择项点击回调",
              "en": "Callback executed when this selection is clicked"
            },
            "type": "function(changeableRowKeys)"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "title",
      "content",
      "header.wrapper",
      "header.row",
      "header.cell",
      "section",
      "body.wrapper",
      "body.row",
      "body.cell",
      "footer",
      "pagination.root",
      "pagination.item"
    ]
  },
  "tabs": {
    "subtitle": "标签页",
    "description": {
      "zh": "选项卡切换组件。",
      "en": "Tabs make it easy to explore and switch between different views."
    },
    "whenToUse": {
      "zh": [
        "卡片式的页签，提供可关闭的样式，常用于容器顶部。",
        "既可用于容器顶部，也可用于容器内部，是最通用的 Tabs。",
        "Radio.Button 可作为更次级的页签来使用。"
      ],
      "en": [
        "Card Tabs: for managing too many closeable views.",
        "Normal Tabs: for functional aspects of a page.",
        "Radio.Button: for secondary tabs."
      ]
    },
    "api": [
      {
        "name": "activeKey",
        "description": {
          "zh": "当前激活 tab 面板的 key，支持 v-model:active-key",
          "en": "Current TabPane's key, support v-model:active-key"
        },
        "type": "string"
      },
      {
        "name": "addIcon",
        "description": {
          "zh": "自定义添加按钮，设置 type=\"editable-card\" 时有效",
          "en": "Customize add icon, only works with type=\"editable-card\""
        },
        "type": "VueNode",
        "defaultValue": "<PlusOutlined />"
      },
      {
        "name": "animated",
        "description": {
          "zh": "是否使用动画切换 Tabs",
          "en": "Whether to change tabs with animation"
        },
        "type": "boolean | { inkBar: boolean, tabPane: boolean }",
        "defaultValue": "{ inkBar: true, tabPane: false }"
      },
      {
        "name": "centered",
        "description": {
          "zh": "标签居中展示",
          "en": "Centers tabs"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "TabsClassNamesType"
      },
      {
        "name": "defaultActiveKey",
        "description": {
          "zh": "初始化选中面板的 key，如果没有设置 activeKey",
          "en": "Initial active TabPane's key, if activeKey is not set"
        },
        "type": "string",
        "defaultValue": "第一个面板的 key"
      },
      {
        "name": "hideAdd",
        "description": {
          "zh": "是否隐藏加号图标，在 type=\"editable-card\" 时有效",
          "en": "Hide plus icon or not. Only works while type=\"editable-card\""
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "indicator",
        "description": {
          "zh": "自定义指示条的长度和对齐方式",
          "en": "Customize size and align of indicator"
        },
        "type": "{ size?: number | (origin: number) => number; align?: start | center | end }"
      },
      {
        "name": "items",
        "description": {
          "zh": "配置选项卡内容",
          "en": "Configure tab content"
        },
        "type": "TabItemType[]",
        "defaultValue": "[]"
      },
      {
        "name": "more",
        "description": {
          "zh": "自定义折叠菜单属性",
          "en": "Customize the collapse menu"
        },
        "type": "MoreProps",
        "defaultValue": "{ icon: <EllipsisOutlined />, trigger: 'hover' }"
      },
      {
        "name": "moreIcon",
        "description": {
          "zh": "自定义折叠图标",
          "en": "Custom icon of the collapse menu"
        },
        "type": "VueNode",
        "defaultValue": "<EllipsisOutlined />"
      },
      {
        "name": "removeIcon",
        "description": {
          "zh": "自定义删除按钮，设置 type=\"editable-card\" 时有效",
          "en": "The custom icon of remove, only works with type=\"editable-card\""
        },
        "type": "VueNode",
        "defaultValue": "<CloseOutlined />"
      },
      {
        "name": "renderTabBar",
        "description": {
          "zh": "替换 TabBar，用于二次封装标签头",
          "en": "Replace the TabBar"
        },
        "type": "(ctx: { props: any; TabNavListComponent: any }) => VueNode"
      },
      {
        "name": "scrollPosition",
        "description": {
          "zh": "切换标签时激活标签的滚动对齐方式。auto 仅在激活标签超出可视区域时滚动并对齐到最近的边缘",
          "en": "Scroll alignment of the active tab when switching. auto scrolls only when the active tab overflows and aligns it to the nearest edge"
        },
        "type": "auto | start | center | end | number",
        "defaultValue": "auto"
      },
      {
        "name": "size",
        "description": {
          "zh": "大小，提供 large medium 和 small 三种大小",
          "en": "Preset tab bar size"
        },
        "type": "large | medium | small",
        "defaultValue": "medium"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "TabsStylesType"
      },
      {
        "name": "tabBarExtraContent",
        "description": {
          "zh": "tab bar 上额外的元素",
          "en": "Extra content in tab bar"
        },
        "type": "VueNode | { left?: VueNode, right?: VueNode }"
      },
      {
        "name": "tabBarGutter",
        "description": {
          "zh": "tabs 之间的间隙",
          "en": "The gap between tabs"
        },
        "type": "number"
      },
      {
        "name": "tabBarStyle",
        "description": {
          "zh": "tab bar 的样式对象",
          "en": "Tab bar style object"
        },
        "type": "CSSProperties"
      },
      {
        "name": "tabPlacement",
        "description": {
          "zh": "页签位置，可选值有 top end bottom start",
          "en": "Placement of tabs"
        },
        "type": "top | end | bottom | start",
        "defaultValue": "top"
      },
      {
        "name": "destroyOnHidden",
        "description": {
          "zh": "被隐藏时是否销毁 DOM 结构",
          "en": "Whether destroy inactive TabPane when change tab"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "type",
        "description": {
          "zh": "页签的基本样式，可选 line、card editable-card 类型",
          "en": "Basic style of tabs"
        },
        "type": "line | card | editable-card",
        "defaultValue": "line"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "切换面板的回调",
          "en": "Callback executed when active tab is changed"
        },
        "type": "(activeKey: string) => void"
      },
      {
        "name": "edit",
        "description": {
          "zh": "新增和删除页签的回调，在 type=\"editable-card\" 时有效",
          "en": "Callback executed when tab is added or removed. Only works while type=\"editable-card\""
        },
        "type": "(e: MouseEvent | KeyboardEvent | string, action: 'add' | 'remove') => void"
      },
      {
        "name": "tabClick",
        "description": {
          "zh": "tab 被点击的回调",
          "en": "Callback executed when tab is clicked"
        },
        "type": "(key: string, event: MouseEvent) => void"
      },
      {
        "name": "tabScroll",
        "description": {
          "zh": "tab 滚动时触发",
          "en": "Trigger when tab scroll"
        },
        "type": "({ direction: left | right | top | bottom }) => void"
      }
    ],
    "methods": [
      {
        "name": "nativeElement",
        "description": {
          "zh": "根节点",
          "en": "Root element"
        },
        "type": "any"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "TabItemType",
          "en": "TabItemType"
        },
        "rows": [
          {
            "name": "closeIcon",
            "description": {
              "zh": "自定义关闭图标，设置为 null 或 false 时隐藏关闭按钮",
              "en": "Customize close icon in TabPane's head. Setting to null or false hides the close button"
            },
            "type": "VueNode"
          },
          {
            "name": "destroyOnHidden",
            "description": {
              "zh": "被隐藏时是否销毁 DOM 结构",
              "en": "Whether destroy inactive TabPane when change tab"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "禁用某一项",
              "en": "Set TabPane disabled"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "forceRender",
            "description": {
              "zh": "被隐藏时是否渲染 DOM 结构",
              "en": "Forced render of content in tabs, not lazy render after clicking on tabs"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "key",
            "description": {
              "zh": "对应 activeKey",
              "en": "TabPane's key"
            },
            "type": "string"
          },
          {
            "name": "label",
            "description": {
              "zh": "选项卡头部文字元素",
              "en": "Tab header text element"
            },
            "type": "VueNode"
          },
          {
            "name": "icon",
            "description": {
              "zh": "选项卡头部图标元素",
              "en": "Tab header icon element"
            },
            "type": "VueNode"
          },
          {
            "name": "content",
            "description": {
              "zh": "选项卡内容元素",
              "en": "Tab content element"
            },
            "type": "VueNode"
          },
          {
            "name": "closable",
            "description": {
              "zh": "是否显示选项卡的关闭按钮，在 type=\"editable-card\" 时有效",
              "en": "Whether a close (x) button is visible, only works while type=\"editable-card\""
            },
            "type": "boolean",
            "defaultValue": "true"
          }
        ]
      },
      {
        "title": {
          "zh": "MoreProps",
          "en": "MoreProps"
        },
        "rows": [
          {
            "name": "icon",
            "description": {
              "zh": "自定义折叠图标",
              "en": "The custom icon"
            },
            "type": "VueNode"
          },
          {
            "name": "popupRender",
            "description": {
              "zh": "自定义折叠菜单渲染",
              "en": "Customize the dropdown menu render"
            },
            "type": "(menu: VueNode, info: { restTabs: Tab[], onClose: () => void }) => VueNode"
          },
          {
            "name": "~~visible~~",
            "description": {
              "zh": "折叠菜单是否显示，使用 open 代替",
              "en": "Whether the dropdown menu is open, use open instead"
            },
            "type": "boolean"
          },
          {
            "name": "DropdownProps",
            "description": {
              "zh": "Dropdown 属性",
              "en": "Dropdown props"
            },
            "type": "DropdownProps"
          },
          {
            "name": "~~onVisibleChange~~",
            "description": {
              "zh": "折叠菜单显示状态变化时调用，使用 onOpenChange 代替",
              "en": "Called when the dropdown open state changes, use onOpenChange instead"
            },
            "type": "(open: boolean) => void"
          }
        ]
      },
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "addIcon",
            "description": {
              "zh": "自定义添加按钮，设置 type=\"editable-card\" 时有效",
              "en": "Customize add icon, only works with type=\"editable-card\""
            },
            "type": "() => any"
          },
          {
            "name": "moreIcon",
            "description": {
              "zh": "自定义折叠图标",
              "en": "Custom collapse menu icon"
            },
            "type": "() => any"
          },
          {
            "name": "removeIcon",
            "description": {
              "zh": "自定义删除按钮，设置 type=\"editable-card\" 时有效",
              "en": "The custom icon of remove, only works with type=\"editable-card\""
            },
            "type": "() => any"
          },
          {
            "name": "labelRender",
            "description": {
              "zh": "自定义标签头",
              "en": "Custom label render"
            },
            "type": "(args: { item: TabItemType; index: number }) => any"
          },
          {
            "name": "contentRender",
            "description": {
              "zh": "自定义内容",
              "en": "Custom content render"
            },
            "type": "(args: { item: TabItemType; index: number }) => any"
          },
          {
            "name": "renderTabBar",
            "description": {
              "zh": "替换 TabBar",
              "en": "Replace the TabBar"
            },
            "type": "(args: { props: any; TabNavListComponent: any }) => any"
          },
          {
            "name": "rightExtra",
            "description": {
              "zh": "右侧附加内容",
              "en": "Extra content on the right"
            },
            "type": "() => any"
          },
          {
            "name": "leftExtra",
            "description": {
              "zh": "左侧附加内容",
              "en": "Extra content on the left"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "header",
      "item",
      "remove",
      "indicator",
      "body",
      "content",
      "popup.root"
    ]
  },
  "tag": {
    "subtitle": "标签",
    "description": {
      "zh": "进行标记和分类的小标签。",
      "en": "Used for marking and categorization."
    },
    "whenToUse": {
      "zh": [
        "用于标记事物的属性和维度。",
        "进行分类。"
      ],
      "en": [
        "It can be used to tag by dimension or property.",
        "When categorizing."
      ]
    },
    "api": [
      {
        "name": "closable",
        "description": {
          "zh": "是否显示关闭按钮，也可通过对象配置关闭图标和 aria-* 属性",
          "en": "Whether to show the close button. An object can configure the close icon and aria-* attributes"
        },
        "type": "boolean | ({ closeIcon?: VueNode } & AriaAttributes)",
        "defaultValue": "false"
      },
      {
        "name": "closeIcon",
        "description": {
          "zh": "自定义关闭图标，是 closable 的简便配置方式。未设置 closable 时，设置为 true 显示默认关闭按钮，设置为 null 或 false 隐藏关闭按钮",
          "en": "Custom close icon"
        },
        "type": "VueNode"
      },
      {
        "name": "color",
        "description": {
          "zh": "标签色",
          "en": "Color of the Tag"
        },
        "type": "string"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "TagClassNamesType"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "是否禁用标签",
          "en": "Whether the tag is disabled"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "href",
        "description": {
          "zh": "点击跳转的地址，指定此属性 tag 组件会渲染成 <a> 标签",
          "en": "The address to jump when clicking, when specified the tag will be rendered as <a> tag"
        },
        "type": "string"
      },
      {
        "name": "icon",
        "description": {
          "zh": "设置图标",
          "en": "Set the icon of tag"
        },
        "type": "VueNode"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "TagStylesType"
      },
      {
        "name": "target",
        "description": {
          "zh": "相当于 <a> 标签的 target 属性，href 存在时生效",
          "en": "Same as target attribute of <a>, works when href is specified"
        },
        "type": "string"
      },
      {
        "name": "variant",
        "description": {
          "zh": "标签变体",
          "en": "Variant of the tag"
        },
        "type": "filled | solid | outlined",
        "defaultValue": "filled"
      },
      {
        "name": "事件",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "close",
        "description": {
          "zh": "关闭时的回调（可通过 e.preventDefault() 来阻止默认行为）",
          "en": "Callback executed when tag is closed (can be prevented by e.preventDefault())"
        },
        "type": "(e: MouseEvent) => void"
      },
      {
        "name": "插槽",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "closeIcon",
        "description": {
          "zh": "自定义关闭按钮",
          "en": "Custom close icon"
        },
        "type": "() => VueNode"
      },
      {
        "name": "icon",
        "description": {
          "zh": "设置图标",
          "en": "Set the icon of tag"
        },
        "type": "() => VueNode"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "Tag.CheckableTag",
          "en": "Tag.CheckableTag"
        },
        "rows": [
          {
            "name": "checked",
            "description": {
              "zh": "设置标签的选中状态。该组件为完全受控组件",
              "en": "Checked status of Tag. This is a controlled component"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "是否禁用标签",
              "en": "Whether the tag is disabled"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "icon",
            "description": {
              "zh": "设置图标",
              "en": "Set the icon of tag"
            },
            "type": "VueNode"
          },
          {
            "name": "事件",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "change",
            "description": {
              "zh": "点击标签时触发的回调",
              "en": "Callback executed when Tag is checked/unchecked"
            },
            "type": "(checked: boolean) => void"
          }
        ]
      },
      {
        "title": {
          "zh": "Tag.CheckableTagGroup",
          "en": "Tag.CheckableTagGroup"
        },
        "rows": [
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function"
            },
            "type": "Record<SemanticDOM, string>"
          },
          {
            "name": "defaultValue",
            "description": {
              "zh": "初始选中值",
              "en": "Initial value"
            },
            "type": "string | number | Array<string | number> | null"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "禁用选中",
              "en": "Disable check/uncheck"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "multiple",
            "description": {
              "zh": "多选模式",
              "en": "Multiple select mode"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "options",
            "description": {
              "zh": "选项列表",
              "en": "Option list"
            },
            "type": "Array<{ label: VueNode; value: string | number } | string | number>"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
            },
            "type": "Record<SemanticDOM, CSSProperties>"
          },
          {
            "name": "value",
            "description": {
              "zh": "选中值，支持 v-model:value",
              "en": "Value of checked tag(s), support v-model:value"
            },
            "type": "string | number | Array<string | number> | null"
          },
          {
            "name": "事件",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "change",
            "description": {
              "zh": "点击标签时触发的回调",
              "en": "Callback when Tag is checked/unchecked"
            },
            "type": "(value: string | number | Array<string | number> | null) => void"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "icon",
      "content",
      "close"
    ]
  },
  "time-picker": {
    "subtitle": "时间选择框",
    "description": {
      "zh": "输入或选择时间的控件。",
      "en": "To select/input a time."
    },
    "whenToUse": {
      "zh": [
        "当用户需要输入一个时间，可以点击标准输入框，弹出时间面板进行选择。"
      ],
      "en": [
        "By clicking the input box, you can select a time from a popup panel."
      ]
    },
    "api": [
      {
        "name": "allowClear",
        "description": {
          "zh": "是否显示清除按钮",
          "en": "Whether to show a clear button"
        },
        "type": "boolean | AllowClearConfig",
        "defaultValue": "true"
      },
      {
        "name": "~~addon~~",
        "description": {
          "zh": "TimePicker 面板底部的附加内容渲染函数，请使用 renderExtraFooter 替代",
          "en": "Called from time picker panel to render an addon to its bottom, please use renderExtraFooter instead"
        },
        "type": "() => VueNode"
      },
      {
        "name": "cellRender",
        "description": {
          "zh": "自定义单元格的内容",
          "en": "Custom rendering function for picker cells"
        },
        "type": "(current: number, info: { originNode: VueNode, today: dayjs, range?: 'start' | 'end', subType: 'hour' | 'minute' | 'second' | 'meridiem' }) => VueNode"
      },
      {
        "name": "changeOnScroll",
        "description": {
          "zh": "在滚动时改变选择值",
          "en": "Trigger selection when scroll the column"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "components",
        "description": {
          "zh": "自定义面板、输入框和底部按钮，详见 DatePicker Components",
          "en": "Custom panels, input, and footer buttons. See DatePicker Components"
        },
        "type": "Components"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
      },
      {
        "name": "defaultValue",
        "description": {
          "zh": "默认时间",
          "en": "To set default time"
        },
        "type": "dayjs"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "禁用全部操作",
          "en": "Determine whether the TimePicker is disabled"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "disabledTime",
        "description": {
          "zh": "不可选择的时间",
          "en": "To specify the time that cannot be selected"
        },
        "type": "DisabledTime"
      },
      {
        "name": "format",
        "description": {
          "zh": "展示的时间格式",
          "en": "To set the time format"
        },
        "type": "string",
        "defaultValue": "HH:mm:ss"
      },
      {
        "name": "valueFormat",
        "description": {
          "zh": "设置绑定值的格式。设置后 value、defaultValue、v-model:value 可使用格式化字符串，change 返回同格式字符串。示例：值格式化",
          "en": "Set the binding value format. After setting, value, defaultValue, and v-model:value can use formatted strings, and change returns strings in the same format. Demo: Value Format"
        },
        "type": "string"
      },
      {
        "name": "getPopupContainer",
        "description": {
          "zh": "定义浮层的容器，默认为 body 上新建 div",
          "en": "To set the container of the floating layer, while the default is to create a div element in body"
        },
        "type": "function(trigger)"
      },
      {
        "name": "hideDisabledOptions",
        "description": {
          "zh": "隐藏禁止选择的选项",
          "en": "Whether hide the options that can not be selected"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "hourStep",
        "description": {
          "zh": "小时选项间隔",
          "en": "Interval between hours in picker"
        },
        "type": "number",
        "defaultValue": "1"
      },
      {
        "name": "inputReadOnly",
        "description": {
          "zh": "设置输入框为只读（避免在移动设备上打开虚拟键盘）",
          "en": "Set the readonly attribute of the input tag (avoids virtual keyboard on touch devices)"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "minuteStep",
        "description": {
          "zh": "分钟选项间隔",
          "en": "Interval between minutes in picker"
        },
        "type": "number",
        "defaultValue": "1"
      },
      {
        "name": "needConfirm",
        "description": {
          "zh": "是否需要确认按钮，为 false 时失去焦点即代表选择",
          "en": "Need click confirm button to trigger value change"
        },
        "type": "boolean"
      },
      {
        "name": "open",
        "description": {
          "zh": "面板是否打开",
          "en": "Whether to popup panel"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "placeholder",
        "description": {
          "zh": "没有值的时候显示的内容",
          "en": "Display when there's no value"
        },
        "type": "string | [string, string]",
        "defaultValue": "请选择时间"
      },
      {
        "name": "placement",
        "description": {
          "zh": "选择框弹出的位置",
          "en": "The position where the selection box pops up"
        },
        "type": "bottomLeft bottomRight topLeft topRight",
        "defaultValue": "bottomLeft"
      },
      {
        "name": "~~popupClassName~~",
        "description": {
          "zh": "弹出层类名，请使用 classes.popup 替换",
          "en": "The className of panel, please use classes.popup instead"
        },
        "type": "string"
      },
      {
        "name": "~~popupStyle~~",
        "description": {
          "zh": "弹出层样式对象, 请使用 styles.popup 替换",
          "en": "The style of panel, please use styles.popup instead"
        },
        "type": "CSSProperties"
      },
      {
        "name": "prefix",
        "description": {
          "zh": "自定义前缀",
          "en": "The custom prefix"
        },
        "type": "VueNode"
      },
      {
        "name": "previewValue",
        "description": {
          "zh": "当用户选择时间悬停选项时，输入字段的值会发生临时更改",
          "en": "When the user selects the time hover option, the value of the input field undergoes a temporary change"
        },
        "type": "false | hover",
        "defaultValue": "hover"
      },
      {
        "name": "renderExtraFooter",
        "description": {
          "zh": "选择框底部显示自定义的内容",
          "en": "Called from time picker panel to render some addon to its bottom"
        },
        "type": "() => VueNode"
      },
      {
        "name": "secondStep",
        "description": {
          "zh": "秒选项间隔",
          "en": "Interval between seconds in picker"
        },
        "type": "number",
        "defaultValue": "1"
      },
      {
        "name": "showNow",
        "description": {
          "zh": "面板是否显示“此刻”按钮",
          "en": "Whether to show Now button on panel"
        },
        "type": "boolean"
      },
      {
        "name": "size",
        "description": {
          "zh": "输入框大小，large 高度为 40px，small 为 24px，默认是 32px",
          "en": "To determine the size of the input box, the height of large and small, are 40px and 24px respectively, while default size is 32px"
        },
        "type": "large | medium | small"
      },
      {
        "name": "status",
        "description": {
          "zh": "设置校验状态",
          "en": "Set validation status"
        },
        "type": "'error' | 'warning' | 'success' | 'validating'"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props })=> Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "suffix",
        "description": {
          "zh": "自定义后缀",
          "en": "The custom suffix"
        },
        "type": "VueNode"
      },
      {
        "name": "~~suffixIcon~~",
        "description": {
          "zh": "自定义的选择框后缀图标，请使用 suffix 替代",
          "en": "The custom suffix icon, please use suffix instead"
        },
        "type": "VueNode"
      },
      {
        "name": "use12Hours",
        "description": {
          "zh": "使用 12 小时制，为 true 时 format 默认为 h:mm:ss a",
          "en": "Display as 12 hours format, with default format h:mm:ss a"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "value",
        "description": {
          "zh": "当前时间，支持 v-model:value",
          "en": "To set time, support v-model:value"
        },
        "type": "dayjs"
      },
      {
        "name": "variant",
        "description": {
          "zh": "形态变体",
          "en": "Variants of picker"
        },
        "type": "outlined | borderless | filled | underlined",
        "defaultValue": "outlined"
      }
    ],
    "events": [
      {
        "name": "calendarChange",
        "description": {
          "zh": "待选时间发生变化的回调。支持 info 参数",
          "en": "A callback function, can be executed when the pending selected time is changing. The info argument is available."
        },
        "type": "(date: Dayjs | Dayjs[], dateString: string | string[], info: { range: 'start' | 'end' }) => void"
      },
      {
        "name": "change",
        "description": {
          "zh": "时间发生变化的回调",
          "en": "A callback function, can be executed when the selected time is changing"
        },
        "type": "(date: Dayjs | Dayjs[] | null, dateString: string | string[] | null) => void"
      },
      {
        "name": "clear",
        "description": {
          "zh": "点击清除按钮时的回调",
          "en": "Callback when click the clear button"
        },
        "type": "() => void"
      },
      {
        "name": "ok",
        "description": {
          "zh": "点击确定按钮时的回调",
          "en": "Callback when click the ok button"
        },
        "type": "(date: Dayjs | Dayjs[]) => void"
      },
      {
        "name": "openChange",
        "description": {
          "zh": "面板打开/关闭时的回调",
          "en": "A callback function which will be called while panel opening/closing"
        },
        "type": "(open: boolean) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "AllowClearConfig",
          "en": "AllowClearConfig"
        },
        "rows": [
          {
            "name": "clearIcon",
            "description": {
              "zh": "自定义清除图标",
              "en": "Custom clear icon"
            },
            "type": "VueNode"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "true 时等同于 allowClear: false",
              "en": "When true, equivalent to allowClear: false"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "label",
            "description": {
              "zh": "清除按钮的无障碍名称",
              "en": "Accessible name of the clear button"
            },
            "type": "string",
            "defaultValue": "组件的本地化文案"
          },
          {
            "name": "tabIndex",
            "description": {
              "zh": "清除按钮的 Tab 键顺序。-1 表示不参与 Tab 键导航",
              "en": "Tab order of the clear button. -1 excludes it from Tab navigation"
            },
            "type": "number",
            "defaultValue": "0"
          },
          {
            "name": "名称",
            "description": {
              "zh": "描述",
              "en": "描述"
            },
            "type": "版本"
          },
          {
            "name": "-------------",
            "description": {
              "zh": "---------------------------",
              "en": "--------------------------------------"
            },
            "type": "----"
          },
          {
            "name": "blur()",
            "description": {
              "zh": "移除焦点",
              "en": "Remove focus"
            },
            "type": "-"
          },
          {
            "name": "focus()",
            "description": {
              "zh": "获取焦点",
              "en": "Get focus"
            },
            "type": "-"
          },
          {
            "name": "nativeElement",
            "description": {
              "zh": "返回 TimePicker 的 DOM 节点",
              "en": "Returns the DOM node of the TimePicker"
            },
            "type": "-"
          },
          {
            "name": "插槽",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型",
            "defaultValue": "版本"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---",
            "defaultValue": "---"
          },
          {
            "name": "~~addon~~",
            "description": {
              "zh": "已弃用，请使用 renderExtraFooter",
              "en": "Deprecated. Use renderExtraFooter instead"
            },
            "type": "() => any"
          },
          {
            "name": "renderExtraFooter",
            "description": {
              "zh": "在时间选择面板底部显示自定义内容",
              "en": "Called from time picker panel to render some addon to its bottom"
            },
            "type": "(mode: PickerMode) => any"
          },
          {
            "name": "suffix",
            "description": {
              "zh": "自定义后缀",
              "en": "The custom suffix"
            },
            "type": "() => any",
            "defaultValue": "1.8.0"
          },
          {
            "name": "~~suffixIcon~~",
            "description": {
              "zh": "自定义的选择框后缀图标，请使用 suffix 替代",
              "en": "The custom suffix icon, please use suffix instead"
            },
            "type": "() => any"
          },
          {
            "name": "prefix",
            "description": {
              "zh": "自定义前缀",
              "en": "The custom prefix"
            },
            "type": "() => any"
          }
        ]
      },
      {
        "title": {
          "zh": "RangePicker",
          "en": "RangePicker"
        },
        "rows": [
          {
            "name": "disabledTime",
            "description": {
              "zh": "不可选择的时间",
              "en": "To specify the time that cannot be selected"
            },
            "type": "RangeDisabledTime"
          },
          {
            "name": "order",
            "description": {
              "zh": "始末时间是否自动排序",
              "en": "Order start and end time"
            },
            "type": "boolean",
            "defaultValue": "true"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "prefix",
      "input",
      "suffix",
      "popup.root",
      "popup.container",
      "popup.content",
      "popup.item",
      "popup.footer"
    ]
  },
  "timeline": {
    "subtitle": "时间轴",
    "description": {
      "zh": "垂直展示的时间流信息。",
      "en": "Vertical display timeline."
    },
    "whenToUse": {
      "zh": [
        "当有一系列信息需要按时间排列（升序或降序）时。",
        "当需要用时间轴来进行视觉连接时。"
      ],
      "en": [
        "When a series of information needs to be ordered by time (ascending or descending).",
        "When you need a timeline to make a visual connection."
      ]
    },
    "api": [
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, string>"
      },
      {
        "name": "items",
        "description": {
          "zh": "选项配置",
          "en": "Each node of timeline"
        },
        "type": "TimelineItemProps[]"
      },
      {
        "name": "mode",
        "description": {
          "zh": "通过设置 mode 可以改变时间轴和内容的相对位置",
          "en": "By sending alternate the timeline will distribute the nodes to the left and right"
        },
        "type": "left | alternate | right"
      },
      {
        "name": "pending",
        "description": {
          "zh": "指定最后一个幽灵节点是否存在或内容，请使用 item.loading 代替",
          "en": "Set the last ghost node's existence or its content. Use item.loading instead"
        },
        "type": "VueNode",
        "defaultValue": "false"
      },
      {
        "name": "pendingDot",
        "description": {
          "zh": "当最后一个幽灵节点存在时，指定其时间图点，请使用 item.icon 代替",
          "en": "Set the dot of the last ghost node when pending is true. Use item.icon instead"
        },
        "type": "VueNode",
        "defaultValue": "<LoadingOutlined />"
      },
      {
        "name": "reverse",
        "description": {
          "zh": "节点排序",
          "en": "Whether reverse nodes or not"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "variant",
        "description": {
          "zh": "设置样式变体",
          "en": "Config style variant"
        },
        "type": "filled | outlined",
        "defaultValue": "outlined"
      },
      {
        "name": "dotRender",
        "description": {
          "zh": "自定义时间轴点渲染函数",
          "en": "Custom rendering function for timeline dot"
        },
        "type": "(params: { item: TimelineItemProps, index: number }) => VueNode"
      },
      {
        "name": "labelRender",
        "description": {
          "zh": "自定义时间轴标签渲染函数",
          "en": "Custom rendering function for timeline label"
        },
        "type": "(params: { item: TimelineItemProps, index: number }) => VueNode"
      },
      {
        "name": "contentRender",
        "description": {
          "zh": "自定义时间轴内容渲染函数",
          "en": "Custom rendering function for timeline content"
        },
        "type": "(params: { item: TimelineItemProps, index: number }) => VueNode"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "pending",
            "description": {
              "zh": "指定最后一个幽灵节点是否存在或内容",
              "en": "Set the last ghost node's existence or its content"
            },
            "type": "() => VueNode"
          },
          {
            "name": "pendingDot",
            "description": {
              "zh": "当最后一个幽灵节点存在时，指定其时间图点",
              "en": "Set the dot of the last ghost node when pending is true"
            },
            "type": "() => VueNode"
          },
          {
            "name": "dotRender",
            "description": {
              "zh": "自定义时间轴点渲染函数",
              "en": "Custom rendering function for timeline dot"
            },
            "type": "(params: { item: TimelineItemProps, index: number }) => VueNode"
          },
          {
            "name": "labelRender",
            "description": {
              "zh": "自定义时间轴标签渲染函数",
              "en": "Custom rendering function for timeline label"
            },
            "type": "(params: { item: TimelineItemProps, index: number }) => VueNode"
          },
          {
            "name": "contentRender",
            "description": {
              "zh": "自定义时间轴内容渲染函数",
              "en": "Custom rendering function for timeline content"
            },
            "type": "(params: { item: TimelineItemProps, index: number }) => VueNode"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "item",
      "itemWrapper",
      "itemIcon",
      "itemSection",
      "itemHeader",
      "itemTitle",
      "itemContent",
      "itemRail"
    ]
  },
  "tooltip": {
    "subtitle": "文字提示",
    "description": {
      "zh": "简单的文字提示气泡框。",
      "en": "Simple text popup box."
    },
    "whenToUse": {
      "zh": [
        "鼠标移入则显示提示，移出消失，气泡浮层不承载复杂文本和操作。",
        "可用来代替系统默认的 title 提示，提供一个 按钮/文字/操作 的文案解释。"
      ],
      "en": [
        "The tip is shown on mouse enter, and is hidden on mouse leave. The Tooltip doesn't support complex text or operations.",
        "To provide an explanation of a button/text/operation. It's often used instead of the html title attribute."
      ]
    },
    "api": [
      {
        "name": "align",
        "description": {
          "zh": "浮层对齐方式配置",
          "en": "Popup alignment config"
        },
        "type": "AlignType"
      },
      {
        "name": "arrow",
        "description": {
          "zh": "支持显示、隐藏以及将箭头保持居中定位",
          "en": "Show, hide or keep arrow in the center"
        },
        "type": "boolean | { pointAtCenter?: boolean }"
      },
      {
        "name": "autoAdjustOverflow",
        "description": {
          "zh": "气泡框不可见时自动调整位置",
          "en": "Auto adjust placement when tooltip is invisible"
        },
        "type": "boolean | AdjustOverflow"
      },
      {
        "name": "color",
        "description": {
          "zh": "设置背景颜色，使用该属性后内部文字颜色将自适应",
          "en": "The background color. After using this attribute, the internal text color will adapt automatically"
        },
        "type": "LiteralUnion<PresetColorType>"
      },
      {
        "name": "open",
        "description": {
          "zh": "是否显示",
          "en": "Whether tooltip is visible"
        },
        "type": "boolean"
      },
      {
        "name": "defaultOpen",
        "description": {
          "zh": "默认是否显示",
          "en": "Initial open state"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "getPopupContainer",
        "description": {
          "zh": "浮层渲染父节点",
          "en": "Specify container for tooltip"
        },
        "type": "(triggerNode: HTMLElement) => HTMLElement"
      },
      {
        "name": "destroyOnHidden",
        "description": {
          "zh": "隐藏后是否销毁",
          "en": "Destroy tooltip when hidden"
        },
        "type": "boolean"
      },
      {
        "name": "zIndex",
        "description": {
          "zh": "设置浮层 z-index",
          "en": "Set z-index of tooltip"
        },
        "type": "number"
      },
      {
        "name": "placement",
        "description": {
          "zh": "气泡框位置",
          "en": "Tooltip placement"
        },
        "type": "TooltipPlacement",
        "defaultValue": "top"
      },
      {
        "name": "trigger",
        "description": {
          "zh": "触发行为",
          "en": "Trigger action"
        },
        "type": "ActionType | ActionType[]"
      },
      {
        "name": "fresh",
        "description": {
          "zh": "在隐藏状态也更新内容",
          "en": "Update content even when tooltip is hidden"
        },
        "type": "boolean"
      },
      {
        "name": "mouseEnterDelay",
        "description": {
          "zh": "鼠标移入后显示延时，单位秒",
          "en": "Delay in seconds before showing tooltip"
        },
        "type": "number",
        "defaultValue": "0.1"
      },
      {
        "name": "mouseLeaveDelay",
        "description": {
          "zh": "鼠标移出后隐藏延时，单位秒",
          "en": "Delay in seconds before hiding tooltip"
        },
        "type": "number",
        "defaultValue": "0.1"
      },
      {
        "name": "classes",
        "description": {
          "zh": "语义化结构 class，支持对象或函数",
          "en": "Semantic DOM class. Supports object or function"
        },
        "type": "TooltipClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "语义化结构 style，支持对象或函数",
          "en": "Semantic DOM style. Supports object or function"
        },
        "type": "TooltipStylesType"
      },
      {
        "name": "getTooltipContainer",
        "description": {
          "zh": "getPopupContainer 的兼容别名",
          "en": "Legacy alias of getPopupContainer"
        },
        "type": "(node: HTMLElement) => HTMLElement"
      },
      {
        "name": "motion",
        "description": {
          "zh": "浮层动画配置，仅 name 生效，其余配置由内部托管",
          "en": "Popup motion config. Only name takes effect, the rest is managed internally"
        },
        "type": "{ name?: string }"
      },
      {
        "name": "afterOpenChange",
        "description": {
          "zh": "显隐变化后的回调",
          "en": "Callback after visibility change"
        },
        "type": "(open: boolean) => void"
      },
      {
        "name": "builtinPlacements",
        "description": {
          "zh": "内置位置配置",
          "en": "Built-in placement config"
        },
        "type": "typeof Placements"
      },
      {
        "name": "title",
        "description": {
          "zh": "提示文字",
          "en": "The text shown in the tooltip"
        },
        "type": "VueNode"
      },
      {
        "name": "overlay",
        "description": {
          "zh": "title 的兼容别名",
          "en": "Legacy alias of title"
        },
        "type": "VueNode"
      },
      {
        "name": "openClass",
        "description": {
          "zh": "气泡显示时附加在子元素上的 class",
          "en": "Class added to child when tooltip is open"
        },
        "type": "string"
      },
      {
        "name": "unique",
        "description": {
          "zh": "在 AUniqueProvider/ConfigProvider 中启用唯一显示",
          "en": "Enable unique display inside AUniqueProvider/ConfigProvider"
        },
        "type": "boolean"
      }
    ],
    "events": [
      {
        "name": "openChange",
        "description": {
          "zh": "显隐变化时回调",
          "en": "Callback when tooltip visibility changes"
        },
        "type": "(open: boolean) => void"
      }
    ],
    "methods": [
      {
        "name": "forcePopupAlign",
        "description": {
          "zh": "已废弃",
          "en": "Deprecated"
        },
        "type": "VoidFunction"
      },
      {
        "name": "forceAlign",
        "description": {
          "zh": "强制重新对齐",
          "en": "Force popup realign"
        },
        "type": "VoidFunction"
      },
      {
        "name": "nativeElement",
        "description": {
          "zh": "包裹的 DOM 元素，子元素不支持 ref 时可能不可用",
          "en": "Wrapped dom element. Not promise valid if child not support ref"
        },
        "type": "HTMLElement"
      },
      {
        "name": "popupElement",
        "description": {
          "zh": "浮层 DOM 元素",
          "en": "Popup dom element"
        },
        "type": "HTMLDivElement"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "title",
            "description": {
              "zh": "提示文字",
              "en": "The text shown in the tooltip"
            },
            "type": "() => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "container",
      "arrow"
    ]
  },
  "tour": {
    "subtitle": "漫游式引导",
    "description": {
      "zh": "用于分步引导用户了解产品功能的气泡组件。",
      "en": "A popup component for guiding users through a product."
    },
    "whenToUse": {
      "zh": [
        "常用于引导用户了解产品功能。"
      ],
      "en": [
        "Use when you want to guide users through a product."
      ]
    },
    "api": [
      {
        "name": "steps",
        "description": {
          "zh": "引导步骤配置",
          "en": "Tour steps"
        },
        "type": "TourStepItem[]"
      },
      {
        "name": "open",
        "description": {
          "zh": "打开引导，支持 v-model:open",
          "en": "Open tour, support v-model:open"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "current",
        "description": {
          "zh": "当前处于哪一步",
          "en": "What is the current step"
        },
        "type": "number"
      },
      {
        "name": "arrow",
        "description": {
          "zh": "是否显示箭头，包含是否指向元素中心的配置",
          "en": "Whether to show the arrow, including the configuration whether to point to the center of the element"
        },
        "type": "boolean | { pointAtCenter: boolean }",
        "defaultValue": "true"
      },
      {
        "name": "closeIcon",
        "description": {
          "zh": "自定义关闭按钮",
          "en": "Customize close icon"
        },
        "type": "VueNode",
        "defaultValue": "true"
      },
      {
        "name": "disabledInteraction",
        "description": {
          "zh": "禁用高亮区域交互",
          "en": "Disable interaction on highlighted area"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "gap",
        "description": {
          "zh": "控制高亮区域的圆角边框和显示间距",
          "en": "Control the radius of the highlighted area and the offset between highlighted area and the element"
        },
        "type": "{ offset?: number | [number, number]; radius?: number }",
        "defaultValue": "{ offset: 6, radius: 2 }"
      },
      {
        "name": "keyboard",
        "description": {
          "zh": "是否启用键盘快捷行为",
          "en": "Whether to enable keyboard shortcuts"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "placement",
        "description": {
          "zh": "引导卡片相对于目标元素的位置",
          "en": "Position of the guide card relative to the target element"
        },
        "type": "center left leftTop leftBottom right rightTop rightBottom top topLeft topRight bottom bottomLeft bottomRight",
        "defaultValue": "bottom"
      },
      {
        "name": "mask",
        "description": {
          "zh": "是否启用蒙层，也可传入配置改变蒙层样式和填充色",
          "en": "Whether to enable masking, change mask style and fill color by pass custom props"
        },
        "type": "boolean | { style?: CSSProperties; color?: string }",
        "defaultValue": "true"
      },
      {
        "name": "type",
        "description": {
          "zh": "类型，影响底色与文字颜色",
          "en": "Type, affects the background color and text color"
        },
        "type": "'default' | 'primary'",
        "defaultValue": "default"
      },
      {
        "name": "scrollIntoViewOptions",
        "description": {
          "zh": "是否支持当前元素滚动到视窗内，也可传入配置指定滚动视窗的相关参数",
          "en": "support pass custom scrollIntoView options"
        },
        "type": "boolean | ScrollIntoViewOptions",
        "defaultValue": "true"
      },
      {
        "name": "indicatorsRender",
        "description": {
          "zh": "自定义指示器",
          "en": "Custom indicator"
        },
        "type": "(current: number, total: number) => VueNode"
      },
      {
        "name": "actionsRender",
        "description": {
          "zh": "自定义操作按钮",
          "en": "Custom action"
        },
        "type": "(originNode: VueNode, info: { current: number, total: number }) => VueNode"
      },
      {
        "name": "zIndex",
        "description": {
          "zh": "Tour 的层级",
          "en": "Tour zIndex"
        },
        "type": "number",
        "defaultValue": "1001"
      },
      {
        "name": "getPopupContainer",
        "description": {
          "zh": "设置 Tour 浮层的渲染节点，默认是 body",
          "en": "Set the rendering node of Tour floating layer"
        },
        "type": "(node: HTMLElement) => HTMLElement",
        "defaultValue": "() => document.body"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "TourClassNamesType"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "TourStylesType"
      },
      {
        "name": "rootClass",
        "description": {
          "zh": "根容器类名",
          "en": "Root container class"
        },
        "type": "string"
      },
      {
        "name": "prefixCls",
        "description": {
          "zh": "-",
          "en": "-"
        },
        "type": "string"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "步骤改变时的回调，current 为当前的步骤",
          "en": "Callback when the step changes. current is the new step"
        },
        "type": "(current: number) => void"
      },
      {
        "name": "close",
        "description": {
          "zh": "关闭引导时的回调函数",
          "en": "Callback function on shutdown"
        },
        "type": "(current: number) => void"
      },
      {
        "name": "finish",
        "description": {
          "zh": "引导完成时的回调",
          "en": "Callback when tour is finished"
        },
        "type": "() => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "actionsRender",
            "description": {
              "zh": "自定义操作按钮",
              "en": "Custom action"
            },
            "type": "(originNode: any, info: { current: number, total: number }) => any"
          },
          {
            "name": "indicatorsRender",
            "description": {
              "zh": "自定义指示器",
              "en": "Custom indicator"
            },
            "type": "(current: number, total: number) => any"
          },
          {
            "name": "nextButton",
            "description": {
              "zh": "自定义下一步按钮",
              "en": "Customize next button"
            },
            "type": "(params: { current: number, isFirst: boolean, isLast: boolean }) => any"
          },
          {
            "name": "prevButton",
            "description": {
              "zh": "自定义上一步按钮",
              "en": "Customize previous button"
            },
            "type": "(params: { current: number, isFirst: boolean, isLast: boolean }) => any"
          },
          {
            "name": "coverRender",
            "description": {
              "zh": "自定义步骤封面",
              "en": "Customize step cover"
            },
            "type": "(params: { step: TourStepItem, index: number }) => any"
          },
          {
            "name": "titleRender",
            "description": {
              "zh": "自定义步骤标题",
              "en": "Customize step title"
            },
            "type": "(params: { step: TourStepItem, index: number }) => any"
          },
          {
            "name": "descriptionRender",
            "description": {
              "zh": "自定义步骤描述",
              "en": "Customize step description"
            },
            "type": "(params: { step: TourStepItem, index: number }) => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "mask",
      "section",
      "cover",
      "header",
      "title",
      "description",
      "footer",
      "actions",
      "indicators",
      "indicator",
      "close"
    ]
  },
  "transfer": {
    "subtitle": "穿梭框",
    "description": {
      "zh": "双栏穿梭选择框。",
      "en": "Double column transfer choice box."
    },
    "whenToUse": {
      "zh": [
        "需要在多个可选项中进行多选时。",
        "比起 Select 和 TreeSelect，穿梭框占据更大的空间，可以展示可选项的更多信息。"
      ],
      "en": [
        "It is a select control essentially which can be use for selecting multiple items.",
        "Transfer can display more information for items and take up more space."
      ]
    },
    "api": [
      {
        "name": "actions",
        "description": {
          "zh": "操作文案集合，顺序从上至下。当为字符串数组时使用默认的按钮，当为 VueNode 数组时直接使用自定义元素",
          "en": "A set of operations that are sorted from top to bottom. When an array of strings is provided, default buttons will be used; when an array of VueNode is provided, custom elements will be used"
        },
        "type": "VueNode[]",
        "defaultValue": "[>, <]"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function"
        },
        "type": "TransferClassNamesType"
      },
      {
        "name": "dataSource",
        "description": {
          "zh": "数据源，其中的数据将会被渲染到左边一栏中，targetKeys 中指定的除外",
          "en": "Used for setting the source data. The elements that are part of this array will be present the left column. Except the elements whose keys are included in targetKeys prop"
        },
        "type": "TransferItem[]",
        "defaultValue": "[]"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "是否禁用",
          "en": "Whether disabled transfer"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "filterOption",
        "description": {
          "zh": "根据搜索内容进行筛选，接收 inputValue option direction 三个参数，当 option 符合筛选条件时，应返回 true，反之则返回 false",
          "en": "A function to determine whether an item should show in search result list, only works when searching"
        },
        "type": "(inputValue: string, option: TransferItem, direction: left | right) => boolean"
      },
      {
        "name": "footer",
        "description": {
          "zh": "底部渲染函数",
          "en": "A function used for rendering the footer"
        },
        "type": "(props: TransferListProps, direction: left | right) => VueNode"
      },
      {
        "name": "locale",
        "description": {
          "zh": "各种语言",
          "en": "The i18n text including filter, empty text, item unit, etc"
        },
        "type": "TransferLocale",
        "defaultValue": "{ itemUnit: 项, itemsUnit: 项, searchPlaceholder: 请输入搜索内容, notFoundContent: 暂无数据 }"
      },
      {
        "name": "oneWay",
        "description": {
          "zh": "展示为单向样式",
          "en": "Display as single direction style"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "pagination",
        "description": {
          "zh": "使用分页样式，自定义渲染列表下无效",
          "en": "Use pagination. Not work in render props"
        },
        "type": "boolean | { pageSize: number; simple: boolean; showSizeChanger?: boolean; showLessItems?: boolean }",
        "defaultValue": "false"
      },
      {
        "name": "render",
        "description": {
          "zh": "每行数据渲染函数，该函数的入参为 dataSource 中的项，返回值为 VueNode。或者返回一个普通对象，其中 label 字段为 VueNode，value 字段为 title",
          "en": "The function to generate the item shown on a column. Based on an record (element of the dataSource array), this function should return a VueNode which is generated from that record. Also, it can return a plain object with value and label, label is a VueNode and value is for title"
        },
        "type": "(record: TransferItem) => VueNode"
      },
      {
        "name": "rowKey",
        "description": {
          "zh": "数据列的主键",
          "en": "Specify the key that will be used for uniquely identify each element"
        },
        "type": "(record: TransferItem) => string"
      },
      {
        "name": "selectAllLabels",
        "description": {
          "zh": "自定义顶部多选框标题的集合",
          "en": "A set of customized labels for select all checkboxes on the header"
        },
        "type": "(VueNode | (info: { selectedCount: number; totalCount: number }) => VueNode)[]"
      },
      {
        "name": "selectedKeys",
        "description": {
          "zh": "设置哪些项应该被选中，支持 v-model:selected-keys",
          "en": "A set of keys of selected items, support v-model:selected-keys"
        },
        "type": "string[]",
        "defaultValue": "[]"
      },
      {
        "name": "selectionsIcon",
        "description": {
          "zh": "自定义下拉菜单图标",
          "en": "Custom dropdown icon"
        },
        "type": "VueNode"
      },
      {
        "name": "showSearch",
        "description": {
          "zh": "是否显示搜索框，或可对两侧搜索框进行配置",
          "en": "If included, a search box is shown on each column"
        },
        "type": "boolean | { placeholder?: string; defaultValue?: string }",
        "defaultValue": "false"
      },
      {
        "name": "showSelectAll",
        "description": {
          "zh": "是否展示全选勾选框",
          "en": "Show select all checkbox on the header"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "status",
        "description": {
          "zh": "设置校验状态",
          "en": "Set validation status"
        },
        "type": "error | warning"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function"
        },
        "type": "TransferStylesType"
      },
      {
        "name": "targetKeys",
        "description": {
          "zh": "显示在右侧框数据的 key 集合，支持 v-model:target-keys",
          "en": "A set of keys of elements that are listed on the right column, support v-model:target-keys"
        },
        "type": "string[]",
        "defaultValue": "[]"
      },
      {
        "name": "titles",
        "description": {
          "zh": "标题集合，顺序从左至右",
          "en": "A set of titles that are sorted from left to right"
        },
        "type": "VueNode[]"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "选项在两栏之间转移时的回调函数",
          "en": "A callback function that is executed when the transfer between columns is complete"
        },
        "type": "(targetKeys: string[], direction: left | right, moveKeys: string[]) => void"
      },
      {
        "name": "scroll",
        "description": {
          "zh": "选项列表滚动时的回调函数",
          "en": "A callback function which is executed when scroll options list"
        },
        "type": "(direction: left | right, event: Event) => void"
      },
      {
        "name": "search",
        "description": {
          "zh": "搜索框内容时改变时的回调函数",
          "en": "A callback function which is executed when search field are changed"
        },
        "type": "(direction: left | right, value: string) => void"
      },
      {
        "name": "selectChange",
        "description": {
          "zh": "选中项发生改变时的回调函数",
          "en": "A callback function which is executed when selected items are changed"
        },
        "type": "(sourceSelectedKeys: string[], targetSelectedKeys: string[]) => void"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "actions",
            "description": {
              "zh": "自定义操作按钮",
              "en": "Custom operation buttons"
            },
            "type": "(direction: left | right) => VueNode"
          },
          {
            "name": "footer",
            "description": {
              "zh": "自定义底部",
              "en": "Custom footer"
            },
            "type": "(props: TransferListProps, direction: left | right) => VueNode"
          },
          {
            "name": "render",
            "description": {
              "zh": "自定义渲染项",
              "en": "Custom item render"
            },
            "type": "(item: TransferItem) => VueNode"
          },
          {
            "name": "notFoundContent",
            "description": {
              "zh": "自定义空内容",
              "en": "Custom empty content"
            },
            "type": "(direction: left | right) => VueNode"
          },
          {
            "name": "selectAllLabels",
            "description": {
              "zh": "自定义全选标签",
              "en": "Custom select all label"
            },
            "type": "(info: { selectedCount: number; totalCount: number; direction: left | right }) => VueNode"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "section",
      "header",
      "title",
      "body",
      "list",
      "item",
      "itemIcon",
      "itemContent",
      "footer",
      "actions",
      "source",
      "target"
    ]
  },
  "tree-select": {
    "subtitle": "树选择",
    "description": {
      "zh": "树型选择控件。",
      "en": "Tree selection control."
    },
    "whenToUse": {
      "zh": [
        "类似 Select 的选择控件，可选择的数据结构是一个树形结构时，可以使用 TreeSelect，例如公司层级、学科系统、分类目录等等。"
      ],
      "en": [
        "TreeSelect is similar to Select, but the values are provided in a tree like structure. Any data whose entries are defined in a hierarchical manner is fit to use this control. Examples of such case may include a corporate hierarchy, a directory structure, and so on."
      ]
    },
    "api": [
      {
        "name": "allowClear",
        "description": {
          "zh": "是否显示清除按钮",
          "en": "Whether to show a clear button"
        },
        "type": "boolean | AllowClearConfig",
        "defaultValue": "false"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props }) => Record<SemanticDOM, string>"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props }) => Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "rootClass",
        "description": {
          "zh": "根节点 class",
          "en": "Root container class"
        },
        "type": "string"
      },
      {
        "name": "defaultOpen",
        "description": {
          "zh": "是否默认展开下拉菜单",
          "en": "Initial open state of dropdown"
        },
        "type": "boolean"
      },
      {
        "name": "defaultValue",
        "description": {
          "zh": "指定默认选中的条目",
          "en": "To set the initial selected treeNode(s)"
        },
        "type": "string | string[]"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "是否禁用",
          "en": "Disabled or not"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "popupMatchSelectWidth",
        "description": {
          "zh": "下拉菜单和选择器同宽。默认将设置 min-width，当值小于选择框宽度时会被忽略。false 时会关闭虚拟滚动",
          "en": "Determine whether the popup menu and the select input are the same width. Default set min-width same as input. Will ignore when value less than select width. false will disable virtual scroll"
        },
        "type": "boolean | number",
        "defaultValue": "true"
      },
      {
        "name": "popupRender",
        "description": {
          "zh": "自定义下拉框内容",
          "en": "Customize dropdown content"
        },
        "type": "(menu: VNode) => VueNode"
      },
      {
        "name": "fieldNames",
        "description": {
          "zh": "自定义节点 label、value、children 的字段",
          "en": "Customize node label, value, children field name"
        },
        "type": "object",
        "defaultValue": "{ label: label, value: value, children: children }"
      },
      {
        "name": "getPopupContainer",
        "description": {
          "zh": "菜单渲染父节点。默认渲染到 body 上，如果你遇到菜单滚动定位问题，试试修改为滚动的区域，并相对其定位。示例",
          "en": "To set the container of the dropdown menu"
        },
        "type": "(triggerNode: HTMLElement) => HTMLElement",
        "defaultValue": "() => document.body"
      },
      {
        "name": "labelInValue",
        "description": {
          "zh": "是否把每个选项的 label 包装到 value 中，会把 value 类型从 string 变为 { value: string, label: VueNode, halfChecked: boolean } 的格式",
          "en": "Whether to embed label in value, turn the format of value from string to { value: string, label: VueNode, halfChecked: boolean }"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "listHeight",
        "description": {
          "zh": "设置弹窗滚动高度",
          "en": "Config popup height"
        },
        "type": "number",
        "defaultValue": "256"
      },
      {
        "name": "loadData",
        "description": {
          "zh": "异步加载数据",
          "en": "Load data asynchronously"
        },
        "type": "(node: DataNode) => Promise<void>"
      },
      {
        "name": "maxTagCount",
        "description": {
          "zh": "最多显示多少个 tag，响应式模式会对性能产生损耗",
          "en": "Max tag count to show. responsive will cost render performance"
        },
        "type": "number | 'responsive'"
      },
      {
        "name": "maxCount",
        "description": {
          "zh": "指定可选中的最多 items 数量，仅在 multiple=true 时生效。如果此时 (showCheckedStrategy = 'SHOW_ALL' 且未开启 treeCheckStrictly)，或使用 showCheckedStrategy = 'SHOW_PARENT'，则 maxCount 无效。",
          "en": "The maximum number of items that can be selected. Only takes effect when multiple=true. If (showCheckedStrategy = 'SHOW_ALL' and treeCheckStrictly is disabled) or showCheckedStrategy = 'SHOW_PARENT' is used, maxCount will not take effect."
        },
        "type": "number"
      },
      {
        "name": "maxTagPlaceholder",
        "description": {
          "zh": "隐藏 tag 时显示的内容",
          "en": "Placeholder for not showing tags"
        },
        "type": "VueNode | ((omittedValues: LabeledValue[]) => VueNode)"
      },
      {
        "name": "maxTagTextLength",
        "description": {
          "zh": "最大显示的 tag 文本长度",
          "en": "Max tag text length to show"
        },
        "type": "number"
      },
      {
        "name": "multiple",
        "description": {
          "zh": "支持多选（当设置 treeCheckable 时自动变为 true）",
          "en": "Support multiple or not, will be true when enable treeCheckable"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "notFoundContent",
        "description": {
          "zh": "当下拉列表为空时显示的内容",
          "en": "Specify content to show when no result matches"
        },
        "type": "VueNode",
        "defaultValue": "暂无数据"
      },
      {
        "name": "open",
        "description": {
          "zh": "是否展开下拉菜单",
          "en": "Controlled open state of dropdown"
        },
        "type": "boolean"
      },
      {
        "name": "placeholder",
        "description": {
          "zh": "选择框默认文字",
          "en": "Placeholder of the select input"
        },
        "type": "string"
      },
      {
        "name": "placement",
        "description": {
          "zh": "选择框弹出的位置",
          "en": "The position where the selection box pops up"
        },
        "type": "bottomLeft | bottomRight | topLeft | topRight",
        "defaultValue": "bottomLeft"
      },
      {
        "name": "prefix",
        "description": {
          "zh": "自定义前缀",
          "en": "The custom prefix"
        },
        "type": "VueNode"
      },
      {
        "name": "showCheckedStrategy",
        "description": {
          "zh": "配置 treeCheckable 时，定义选中项回填的方式。TreeSelect.SHOW_ALL: 显示所有选中节点（包括父节点）；TreeSelect.SHOW_PARENT: 只显示父节点（当父节点下所有子节点都选中时）；默认只显示子节点",
          "en": "The way show selected item in box when treeCheckable set. **Default:** just show child nodes. **TreeSelect.SHOW_ALL:** show all checked treeNodes (include parent treeNode). **TreeSelect.SHOW_PARENT:** show checked treeNodes (just show parent treeNode)"
        },
        "type": "TreeSelect.SHOW_ALL | TreeSelect.SHOW_PARENT | TreeSelect.SHOW_CHILD",
        "defaultValue": "TreeSelect.SHOW_CHILD"
      },
      {
        "name": "showSearch",
        "description": {
          "zh": "是否支持搜索框",
          "en": "Support search or not"
        },
        "type": "boolean | Object",
        "defaultValue": "单选：false | 多选：true"
      },
      {
        "name": "size",
        "description": {
          "zh": "选择框大小",
          "en": "To set the size of the select input"
        },
        "type": "large | medium | small"
      },
      {
        "name": "status",
        "description": {
          "zh": "设置校验状态",
          "en": "Set validation status"
        },
        "type": "'error' | 'warning'"
      },
      {
        "name": "variant",
        "description": {
          "zh": "形态变体",
          "en": "Variants of selector"
        },
        "type": "outlined | borderless | filled | underlined",
        "defaultValue": "outlined"
      },
      {
        "name": "suffix",
        "description": {
          "zh": "自定义的选择框后缀。以防止后缀被用于其他交互，替换的后缀默认不会响应展开、收缩事件，可以通过添加 pointer-events: none 样式透传",
          "en": "The custom suffix. Custom suffixes will not respond to clicks to open, because the replaced suffix may be designed for other interactions. You can use pointer-events: none style to bypass"
        },
        "type": "VueNode | (info: { open: boolean, searchValue: string, focused: boolean, showSearch?: boolean, loading?: boolean }) => VueNode",
        "defaultValue": "<DownOutlined />"
      },
      {
        "name": "suffixIcon",
        "description": {
          "zh": "自定义的选择框后缀图标。已废弃，请使用 suffix 替代",
          "en": "The custom suffix icon. Deprecated. Use suffix instead"
        },
        "type": "VueNode",
        "defaultValue": "<DownOutlined />"
      },
      {
        "name": "switcherIcon",
        "description": {
          "zh": "自定义树节点的展开/折叠图标",
          "en": "Customize collapse/expand icon of tree node"
        },
        "type": "VueNode | ((props: AntTreeNodeProps) => VueNode)"
      },
      {
        "name": "tagRender",
        "description": {
          "zh": "自定义 tag 内容，多选时生效",
          "en": "Customize tag render when multiple"
        },
        "type": "(props: any) => VueNode"
      },
      {
        "name": "treeCheckable",
        "description": {
          "zh": "显示 Checkbox",
          "en": "Whether to show checkbox on the treeNodes"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "treeCheckStrictly",
        "description": {
          "zh": "checkable 状态下节点选择完全受控（父子节点选中状态不再关联），会使得 labelInValue 强制为 true",
          "en": "Whether to check nodes precisely (in the checkable mode), means parent and child nodes are not associated, and it will make labelInValue be true"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "treeData",
        "description": {
          "zh": "treeNodes 数据，如果设置则不需要手动构造 TreeNode 节点（value 在整个树范围内唯一）",
          "en": "Data of the treeNodes, manual construction work is no longer needed if this property has been set(ensure the Uniqueness of each value)"
        },
        "type": "array<{value, title, children, [disabled, disableCheckbox, selectable, checkable]}>",
        "defaultValue": "[]"
      },
      {
        "name": "treeDataSimpleMode",
        "description": {
          "zh": "使用简单格式的 treeData，具体设置参考可设置的类型 (此时 treeData 应变为这样的数据结构: [{id:1, pId:0, value:'1', title:\"test1\",...},...]， pId 是父节点的 id)",
          "en": "Enable simple mode of treeData. Changes the treeData schema to: [{id:1, pId:0, value:'1', title:\"test1\",...},...] where pId is parent node's id). It is possible to replace the default id and pId keys by providing object to treeDataSimpleMode"
        },
        "type": "boolean | object<{ id: string, pId: string, rootPId: string }>",
        "defaultValue": "false"
      },
      {
        "name": "treeTitleRender",
        "description": {
          "zh": "自定义渲染节点",
          "en": "Customize tree node title render"
        },
        "type": "(nodeData) => VueNode"
      },
      {
        "name": "treeDefaultExpandAll",
        "description": {
          "zh": "默认展开所有树节点",
          "en": "Whether to expand all treeNodes by default"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "treeDefaultExpandedKeys",
        "description": {
          "zh": "默认展开的树节点",
          "en": "Default expanded treeNodes"
        },
        "type": "string[]"
      },
      {
        "name": "treeExpandAction",
        "description": {
          "zh": "点击节点 title 时的展开逻辑，可选：false | click | doubleClick",
          "en": "Tree title open logic when click, optional: false | click | doubleClick"
        },
        "type": "string | boolean",
        "defaultValue": "false"
      },
      {
        "name": "treeExpandedKeys",
        "description": {
          "zh": "设置展开的树节点",
          "en": "Set expanded keys"
        },
        "type": "string[]"
      },
      {
        "name": "treeIcon",
        "description": {
          "zh": "是否展示 TreeNode title 前的图标，没有默认样式，如设置为 true，需要自行定义图标相关样式",
          "en": "Shows the icon before a TreeNode's title"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "treeLine",
        "description": {
          "zh": "是否展示线条样式，请参考 Tree - showLine",
          "en": "Show the line. Ref Tree - showLine"
        },
        "type": "boolean | object",
        "defaultValue": "false"
      },
      {
        "name": "treeLoadedKeys",
        "description": {
          "zh": "（受控）已经加载的节点，需要配合 loadData 使用",
          "en": "(Controlled) Set loaded tree nodes, work with loadData only"
        },
        "type": "Key[]",
        "defaultValue": "[]"
      },
      {
        "name": "treeNodeLabelProp",
        "description": {
          "zh": "作为显示的 prop 设置",
          "en": "Will render as content of select"
        },
        "type": "string",
        "defaultValue": "title"
      },
      {
        "name": "value",
        "description": {
          "zh": "指定当前选中的条目，支持 v-model:value",
          "en": "To set the current selected treeNode(s), support v-model:value"
        },
        "type": "string | string[]"
      },
      {
        "name": "virtual",
        "description": {
          "zh": "设置 false 时关闭虚拟滚动",
          "en": "Disable virtual scroll when set to false"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "bordered",
        "description": {
          "zh": "已废弃。请使用 variant",
          "en": "Deprecated. Use variant instead"
        },
        "type": "boolean"
      },
      {
        "name": "showArrow",
        "description": {
          "zh": "已废弃，设置 suffix 为 null 可隐藏",
          "en": "Deprecated. Set suffix to null to hide"
        },
        "type": "boolean"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "选中树节点时调用此函数",
          "en": "A callback function, can be executed when selected treeNodes or input value change"
        },
        "type": "function(value, label, extra)"
      },
      {
        "name": "clear",
        "description": {
          "zh": "清除内容时回调",
          "en": "Called when clear"
        },
        "type": "() => void"
      },
      {
        "name": "openChange",
        "description": {
          "zh": "展开下拉菜单的回调",
          "en": "Callback when dropdown open state changes"
        },
        "type": "(open: boolean) => void"
      },
      {
        "name": "select",
        "description": {
          "zh": "被选中时调用",
          "en": "A callback function, can be executed when you select a treeNode"
        },
        "type": "function(value, node, extra)"
      },
      {
        "name": "treeExpand",
        "description": {
          "zh": "展示节点时调用",
          "en": "A callback function, can be executed when treeNode expanded"
        },
        "type": "function(expandedKeys)"
      },
      {
        "name": "popupScroll",
        "description": {
          "zh": "下拉列表滚动时的回调",
          "en": "Called when dropdown scrolls"
        },
        "type": "(event: UIEvent) => void"
      }
    ],
    "methods": [
      {
        "name": "blur()",
        "description": {
          "zh": "移除焦点",
          "en": "Remove focus"
        },
        "type": "-"
      },
      {
        "name": "focus()",
        "description": {
          "zh": "获取焦点",
          "en": "Get focus"
        },
        "type": "-"
      },
      {
        "name": "scrollTo()",
        "description": {
          "zh": "滚动到指定像素位置（scrollTo(120)）或指定 key 的树节点（scrollTo({ key: 'xxx', align: 'top' })）；不传参数时仅展示滚动条",
          "en": "Scroll to the given pixel position (scrollTo(120)) or to the tree node with the given key (scrollTo({ key: 'xxx', align: 'top' })); without arguments it only makes the scrollbar visible"
        },
        "type": "-"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "suffix",
            "description": {
              "zh": "自定义的选择框后缀",
              "en": "The custom suffix"
            },
            "type": "(info: { open: boolean, searchValue: string, focused: boolean, showSearch?: boolean, loading?: boolean }) => VueNode"
          },
          {
            "name": "suffixIcon",
            "description": {
              "zh": "自定义的选择框后缀图标。已废弃，请使用 suffix 插槽替代",
              "en": "The custom suffix icon. Deprecated. Use suffix slot instead"
            },
            "type": "() => any"
          },
          {
            "name": "tagRender",
            "description": {
              "zh": "自定义 tag 内容，多选时生效",
              "en": "Customize tag render when multiple"
            },
            "type": "(props: any) => any"
          },
          {
            "name": "notFoundContent",
            "description": {
              "zh": "当下拉列表为空时显示的内容",
              "en": "Specify content to show when no result matches"
            },
            "type": "() => any"
          },
          {
            "name": "switcherIcon",
            "description": {
              "zh": "自定义树节点的展开/折叠图标",
              "en": "Customize collapse/expand icon of tree node"
            },
            "type": "() => any"
          },
          {
            "name": "treeTitleRender",
            "description": {
              "zh": "自定义渲染节点",
              "en": "Customize tree node title render"
            },
            "type": "(nodeData: DataNode) => any"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "prefix",
      "placeholder",
      "content",
      "item",
      "itemContent",
      "itemRemove",
      "input",
      "suffix",
      "popup.root",
      "popup.item",
      "popup.itemTitle",
      "popup.itemSwitcher"
    ]
  },
  "tree": {
    "subtitle": "树形控件",
    "description": {
      "zh": "多层次的结构列表。",
      "en": "Multiple-level structure list."
    },
    "whenToUse": {
      "zh": [
        "文件夹、组织架构、生物分类、国家地区等等，世间万物的大多数结构都是树形结构。使用 树控件 可以完整展现其中的层级关系，并具有展开收起选择等交互功能。"
      ],
      "en": [
        "Almost anything can be represented in a tree structure. Examples include directories, organization hierarchies, biological classifications, countries, etc. The Tree component is a way of representing the hierarchical relationship between these things. You can also expand, collapse, and select a treeNode within a Tree."
      ]
    },
    "api": [
      {
        "name": "allowDrop",
        "description": {
          "zh": "是否允许拖拽时放置在该节点",
          "en": "Whether to allow dropping on the node"
        },
        "type": "({ dropNode, dropPosition }) => boolean"
      },
      {
        "name": "autoExpandParent",
        "description": {
          "zh": "是否自动展开父节点",
          "en": "Whether to automatically expand a parent treeNode"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "blockNode",
        "description": {
          "zh": "是否节点占据一行",
          "en": "Whether treeNode fill remaining horizontal space"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "checkable",
        "description": {
          "zh": "节点前添加 Checkbox 复选框",
          "en": "Add a Checkbox before the treeNodes"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "checkedKeys",
        "description": {
          "zh": "（受控）选中复选框的树节点（注意：父子节点有关联，如果传入父节点 key，则子节点自动选中；相应当子节点 key 都传入，父节点也自动选中。当设置 checkable 和 checkStrictly，它是一个有checked和halfChecked属性的对象，并且父子节点的选中与否不再关联，支持 v-model:checked-keys",
          "en": "(Controlled) Specifies the keys of the checked treeNodes (PS: When this specifies the key of a treeNode which is also a parent treeNode, all the children treeNodes of will be checked; and vice versa, when it specifies the key of a treeNode which is a child treeNode, its parent treeNode will also be checked. When checkable and checkStrictly is true, its object has checked and halfChecked property. Regardless of whether the child or parent treeNode is checked, they won't impact each other, support v-model:checked-keys"
        },
        "type": "string[] | {checked: string[], halfChecked: string[]}",
        "defaultValue": "[]"
      },
      {
        "name": "checkStrictly",
        "description": {
          "zh": "checkable 状态下节点选择完全受控（父子节点选中状态不再关联）",
          "en": "Check treeNode precisely; parent treeNode and children treeNodes are not associated"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
      },
      {
        "name": "defaultCheckedKeys",
        "description": {
          "zh": "默认选中复选框的树节点",
          "en": "Specifies the keys of the default checked treeNodes"
        },
        "type": "string[]",
        "defaultValue": "[]"
      },
      {
        "name": "defaultExpandAll",
        "description": {
          "zh": "默认展开所有树节点",
          "en": "Whether to expand all treeNodes by default"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "defaultExpandedKeys",
        "description": {
          "zh": "默认展开指定的树节点",
          "en": "Specify the keys of the default expanded treeNodes"
        },
        "type": "string[]",
        "defaultValue": "[]"
      },
      {
        "name": "defaultExpandParent",
        "description": {
          "zh": "默认展开父节点",
          "en": "If auto expand parent treeNodes when init"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "defaultSelectedKeys",
        "description": {
          "zh": "默认选中的树节点",
          "en": "Specifies the keys of the default selected treeNodes"
        },
        "type": "string[]",
        "defaultValue": "[]"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "将树禁用",
          "en": "Whether the tree is disabled"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "draggable",
        "description": {
          "zh": "设置节点可拖拽，可以通过 icon: false 关闭拖拽提示图标",
          "en": "Specifies whether this Tree or the node is draggable. Use icon: false to disable drag handler icon"
        },
        "type": "boolean | ((node: DataNode) => boolean) | { icon?: VueNode | false, nodeDraggable?: (node: DataNode) => boolean }",
        "defaultValue": "false"
      },
      {
        "name": "expandedKeys",
        "description": {
          "zh": "（受控）展开指定的树节点，支持 v-model:expanded-keys",
          "en": "(Controlled) Specifies the keys of the expanded treeNodes, support v-model:expanded-keys"
        },
        "type": "string[]",
        "defaultValue": "[]"
      },
      {
        "name": "fieldNames",
        "description": {
          "zh": "自定义节点 title、key、children 的字段",
          "en": "Customize node title, key, children field name"
        },
        "type": "object",
        "defaultValue": "{ title: title, key: key, children: children }"
      },
      {
        "name": "filterTreeNode",
        "description": {
          "zh": "按需筛选树节点（高亮），返回 true",
          "en": "Defines a function to filter (highlight) treeNodes. When the function returns true, the corresponding treeNode will be highlighted"
        },
        "type": "function(node)"
      },
      {
        "name": "height",
        "description": {
          "zh": "height 为正数时，无论 virtual 如何设置，均限制树的纵向滚动区域的最大高度。省略 height 或将其设为 0 时，树的高度随内容增长。",
          "en": "A positive value sets the maximum height of the Tree's vertical scroll area with either virtual setting. The Tree grows with its content when height is omitted or 0."
        },
        "type": "number"
      },
      {
        "name": "icon",
        "description": {
          "zh": "在标题之前插入自定义图标。需要设置 showIcon 为 true",
          "en": "Insert a custom icon before the title"
        },
        "type": "VueNode | (props) => VueNode"
      },
      {
        "name": "loadData",
        "description": {
          "zh": "异步加载数据",
          "en": "Load data asynchronously"
        },
        "type": "function(node)"
      },
      {
        "name": "loadedKeys",
        "description": {
          "zh": "（受控）已经加载的节点，需要配合 loadData 使用",
          "en": "(Controlled) Set loaded tree nodes. Need to work with loadData"
        },
        "type": "string[]",
        "defaultValue": "[]"
      },
      {
        "name": "multiple",
        "description": {
          "zh": "支持点选多个节点（节点本身）",
          "en": "Allows selecting multiple treeNodes"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "~~rootStyle~~",
        "description": {
          "zh": "Tree 最外层样式，请使用 styles.root 替代",
          "en": "Style on the root element, please use styles.root instead"
        },
        "type": "CSSProperties"
      },
      {
        "name": "selectable",
        "description": {
          "zh": "是否可选中",
          "en": "Whether it can be selected"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "selectedKeys",
        "description": {
          "zh": "（受控）设置选中的树节点，多选需设置 multiple 为 true，支持 v-model:selected-keys",
          "en": "(Controlled) Specifies the keys of the selected treeNodes, multiple selection needs to set multiple to true, support v-model:selected-keys"
        },
        "type": "string[]"
      },
      {
        "name": "showIcon",
        "description": {
          "zh": "控制是否展示 icon 节点，没有默认样式",
          "en": "Controls whether to display the icon node (no default style)"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "showLine",
        "description": {
          "zh": "是否展示连接线",
          "en": "Shows a connecting line"
        },
        "type": "boolean | { showLeafIcon: VueNode | ((props: AntTreeNodeProps) => VueNode) }",
        "defaultValue": "false"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props })=> Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "switcherIcon",
        "description": {
          "zh": "自定义树节点的展开/折叠图标（带有默认 rotate 角度样式）",
          "en": "Customize expand/collapse icons for tree nodes"
        },
        "type": "VueNode | ((props: AntTreeNodeProps) => VueNode)"
      },
      {
        "name": "switcherLoadingIcon",
        "description": {
          "zh": "自定义树节点的加载图标",
          "en": "Customize loading icons for tree nodes"
        },
        "type": "VueNode"
      },
      {
        "name": "titleRender",
        "description": {
          "zh": "自定义渲染节点",
          "en": "Customize tree node title render"
        },
        "type": "(nodeData) => VueNode"
      },
      {
        "name": "treeData",
        "description": {
          "zh": "treeNodes 数据，如果设置则不需要手动构造 TreeNode 节点（key 在整个树范围内唯一）",
          "en": "The treeNodes data Array, if set it then you need not to construct children TreeNode. (key should be unique across the whole array)"
        },
        "type": "array<{key, title, children, [disabled, selectable]}>"
      },
      {
        "name": "virtual",
        "description": {
          "zh": "height 为正数时是否启用节点的虚拟渲染",
          "en": "Whether to virtualize node rendering when height is positive"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "事件",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "check",
        "description": {
          "zh": "点击复选框触发",
          "en": "Callback function for when the onCheck event occurs"
        },
        "type": "function(checkedKeys, e:{checked: boolean, checkedNodes, node, event, halfCheckedKeys})"
      },
      {
        "name": "doubleClick",
        "description": {
          "zh": "双击树节点触发",
          "en": "Callback function for when the user double clicks a treeNode"
        },
        "type": "function(event, node)"
      },
      {
        "name": "dragend",
        "description": {
          "zh": "dragend 触发时调用",
          "en": "Callback function for when the dragend event occurs"
        },
        "type": "function({event, node})"
      },
      {
        "name": "dragenter",
        "description": {
          "zh": "dragenter 触发时调用",
          "en": "Callback function for when the dragenter event occurs"
        },
        "type": "function({event, node, expandedKeys})"
      },
      {
        "name": "dragleave",
        "description": {
          "zh": "dragleave 触发时调用",
          "en": "Callback function for when the dragleave event occurs"
        },
        "type": "function({event, node})"
      },
      {
        "name": "dragover",
        "description": {
          "zh": "dragover 触发时调用",
          "en": "Callback function for when the dragover event occurs"
        },
        "type": "function({event, node})"
      },
      {
        "name": "dragstart",
        "description": {
          "zh": "开始拖拽时调用",
          "en": "Callback function for when the dragstart event occurs"
        },
        "type": "function({event, node})"
      },
      {
        "name": "drop",
        "description": {
          "zh": "drop 触发时调用",
          "en": "Callback function for when the onDrop event occurs"
        },
        "type": "function({event, node, dragNode, dragNodesKeys})"
      },
      {
        "name": "expand",
        "description": {
          "zh": "展开/收起节点时触发",
          "en": "Callback function for when a treeNode is expanded or collapsed"
        },
        "type": "function(expandedKeys, {expanded: boolean, node})"
      },
      {
        "name": "load",
        "description": {
          "zh": "节点加载完毕时触发",
          "en": "Callback function for when a treeNode is loaded"
        },
        "type": "function(loadedKeys, {event, node})"
      },
      {
        "name": "rightClick",
        "description": {
          "zh": "响应右键点击",
          "en": "Callback function for when the user right clicks a treeNode"
        },
        "type": "function({event, node})"
      },
      {
        "name": "select",
        "description": {
          "zh": "点击树节点触发",
          "en": "Callback function for when the user clicks a treeNode"
        },
        "type": "function(selectedKeys, e:{selected: boolean, selectedNodes, node, event})"
      },
      {
        "name": "插槽",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "类型",
        "defaultValue": "版本"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "---",
        "defaultValue": "---"
      },
      {
        "name": "switcherLoadingIcon",
        "description": {
          "zh": "自定义树节点的加载图标",
          "en": "Customize loading icons for tree nodes"
        },
        "type": "() => any"
      },
      {
        "name": "switcherIcon",
        "description": {
          "zh": "自定义树节点的展开/折叠图标（带有默认 rotate 角度样式）",
          "en": "Customize expand/collapse icons for tree nodes"
        },
        "type": "(props: AntTreeNodeProps) => any"
      },
      {
        "name": "draggableIcon",
        "description": {
          "zh": "自定义拖拽图标",
          "en": "Custom draggable icon"
        },
        "type": "() => any"
      },
      {
        "name": "icon",
        "description": {
          "zh": "在标题之前插入自定义图标",
          "en": "Insert a custom icon before the title"
        },
        "type": "(props: AntdTreeNodeAttribute) => any"
      },
      {
        "name": "titleRender",
        "description": {
          "zh": "自定义渲染节点",
          "en": "Customize tree node title render"
        },
        "type": "VcTreeProps['titleRender']"
      },
      {
        "name": "名称",
        "description": {
          "zh": "说明",
          "en": "说明"
        },
        "type": "-"
      },
      {
        "name": "---",
        "description": {
          "zh": "---",
          "en": "---"
        },
        "type": "-"
      },
      {
        "name": "scrollTo({ key: Key, align?: 'top' | 'bottom' | 'auto', offset?: number, autoExpand?: boolean })",
        "description": {
          "zh": "虚拟滚动下，滚动到指定 key 条目。非受控模式下可通过 autoExpand 展开目标节点",
          "en": "Scroll to key item in virtual scroll. autoExpand expands the target node in uncontrolled mode"
        },
        "type": "-"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "TreeNode",
          "en": "TreeNode"
        },
        "rows": [
          {
            "name": "checkable",
            "description": {
              "zh": "当树为 checkable 时，设置独立节点是否展示 Checkbox",
              "en": "When Tree is checkable, set TreeNode display Checkbox or not"
            },
            "type": "boolean"
          },
          {
            "name": "disableCheckbox",
            "description": {
              "zh": "禁掉 checkbox",
              "en": "Disables the checkbox of the treeNode"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "禁掉响应",
              "en": "Disables the treeNode"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "icon",
            "description": {
              "zh": "自定义图标。可接收组件，props 为当前节点 props",
              "en": "Customize icon. When you pass component, whose render will receive full TreeNode props as component props"
            },
            "type": "VueNode | (props) => VueNode"
          },
          {
            "name": "isLeaf",
            "description": {
              "zh": "设置为叶子节点 (设置了 loadData 时有效)。为 false 时会强制将其作为父节点",
              "en": "Determines if this is a leaf node (effective when loadData is specified). false will force the TreeNode to be treated as a parent node"
            },
            "type": "boolean"
          },
          {
            "name": "key",
            "description": {
              "zh": "被树的 (default)ExpandedKeys / (default)CheckedKeys / (default)SelectedKeys 属性所用。注意：整个树范围内的所有节点的 key 值不能重复！",
              "en": "Used with (default)ExpandedKeys / (default)CheckedKeys / (default)SelectedKeys. P.S.: It must be unique in all of treeNodes of the tree"
            },
            "type": "string",
            "defaultValue": "(内部计算出的节点位置)"
          },
          {
            "name": "selectable",
            "description": {
              "zh": "设置节点是否可被选中",
              "en": "Set whether the treeNode can be selected"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "title",
            "description": {
              "zh": "标题",
              "en": "Title"
            },
            "type": "VueNode",
            "defaultValue": "---"
          }
        ]
      },
      {
        "title": {
          "zh": "DirectoryTree",
          "en": "DirectoryTree"
        },
        "rows": [
          {
            "name": "blockNode",
            "description": {
              "zh": "是否节点占据一行",
              "en": "Whether treeNode fill remaining horizontal space"
            },
            "type": "boolean",
            "defaultValue": "true"
          },
          {
            "name": "expandAction",
            "description": {
              "zh": "目录展开逻辑，可选：false | click | doubleClick",
              "en": "Directory opening logic, options: false | click | doubleClick"
            },
            "type": "string | boolean",
            "defaultValue": "click"
          },
          {
            "name": "showIcon",
            "description": {
              "zh": "控制是否展示 icon 节点，未设置 icon 时使用内置的文件夹和文件图标",
              "en": "Controls whether to display the icon node. Folder and file icons are used when icon is not set"
            },
            "type": "boolean",
            "defaultValue": "true"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "item",
      "itemIcon",
      "itemTitle",
      "itemSwitcher"
    ]
  },
  "typography": {
    "subtitle": "排版",
    "description": {
      "zh": "文本的基本格式。",
      "en": "Basic text writing, including headings, body text, lists, and more."
    },
    "whenToUse": {
      "zh": [
        "当需要展示标题、段落、列表内容时使用，如文章/博客/日志的文本样式。",
        "当需要一列基于文本的基础操作时，如拷贝/省略/可编辑。"
      ],
      "en": [
        "When you need to display a title or paragraph contents in Articles/Blogs/Notes.",
        "When you need copyable/editable/ellipsis texts."
      ]
    },
    "api": [
      {
        "name": "direction",
        "description": {
          "zh": "方向控制",
          "en": "Direction control"
        },
        "type": "'ltr' | 'rtl'"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "TypographyText",
          "en": "TypographyText"
        },
        "rows": [
          {
            "name": "code",
            "description": {
              "zh": "添加代码样式",
              "en": "Code style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "copyable",
            "description": {
              "zh": "是否可拷贝，为对象时可进行各种自定义",
              "en": "Whether to be copyable, customize it via setting an object"
            },
            "type": "boolean | copyable",
            "defaultValue": "false"
          },
          {
            "name": "delete",
            "description": {
              "zh": "添加删除线样式",
              "en": "Deleted line style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "禁用文本",
              "en": "Disabled content"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "editable",
            "description": {
              "zh": "是否可编辑，为对象时可对编辑进行控制",
              "en": "If editable. Can control edit state when is object"
            },
            "type": "boolean | editable",
            "defaultValue": "false"
          },
          {
            "name": "ellipsis",
            "description": {
              "zh": "自动溢出省略，为对象时可设置省略行数、是否可展开、添加后缀等",
              "en": "Display ellipsis when text overflows, can't configure expandable, rows and onExpand by using object. Diff with Typography.Paragraph, Text do not have 100% width style which means it will fix width on the first ellipsis. If you want to have responsive ellipsis, please set width manually"
            },
            "type": "boolean | ellipsis",
            "defaultValue": "false"
          },
          {
            "name": "keyboard",
            "description": {
              "zh": "键盘样式",
              "en": "Keyboard style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "mark",
            "description": {
              "zh": "添加标记样式",
              "en": "Marked style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "shimmer",
            "description": {
              "zh": "展示闪烁文字效果，为对象时可进行配置",
              "en": "Show a shimmer effect, customizable via an object"
            },
            "type": "boolean | shimmer",
            "defaultValue": "false"
          },
          {
            "name": "strong",
            "description": {
              "zh": "是否加粗",
              "en": "Bold style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "italic",
            "description": {
              "zh": "是否斜体",
              "en": "Italic style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "type",
            "description": {
              "zh": "文本类型",
              "en": "Content type"
            },
            "type": "secondary | success | warning | danger"
          },
          {
            "name": "underline",
            "description": {
              "zh": "添加下划线样式",
              "en": "Underlined style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "TypographyClassNamesType"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
            },
            "type": "TypographyStylesType"
          },
          {
            "name": "事件",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---"
          },
          {
            "name": "click",
            "description": {
              "zh": "点击时的回调",
              "en": "Set the handler to handle click event"
            },
            "type": "(event: MouseEvent) => void"
          }
        ]
      },
      {
        "title": {
          "zh": "TypographyTitle",
          "en": "TypographyTitle"
        },
        "rows": [
          {
            "name": "code",
            "description": {
              "zh": "添加代码样式",
              "en": "Code style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "copyable",
            "description": {
              "zh": "是否可拷贝，为对象时可进行各种自定义",
              "en": "Whether to be copyable, customize it via setting an object"
            },
            "type": "boolean | copyable",
            "defaultValue": "false"
          },
          {
            "name": "delete",
            "description": {
              "zh": "添加删除线样式",
              "en": "Deleted line style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "禁用文本",
              "en": "Disabled content"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "editable",
            "description": {
              "zh": "是否可编辑，为对象时可对编辑进行控制",
              "en": "If editable. Can control edit state when is object"
            },
            "type": "boolean | editable",
            "defaultValue": "false"
          },
          {
            "name": "ellipsis",
            "description": {
              "zh": "自动溢出省略，为对象时可设置省略行数、是否可展开、添加后缀等",
              "en": "Display ellipsis when text overflows, can configure rows and expandable by using object"
            },
            "type": "boolean | ellipsis",
            "defaultValue": "false"
          },
          {
            "name": "level",
            "description": {
              "zh": "重要程度，相当于 h1、h2、h3、h4、h5",
              "en": "Set content importance. Match with h1, h2, h3, h4, h5"
            },
            "type": "number: 1, 2, 3, 4, 5",
            "defaultValue": "1"
          },
          {
            "name": "mark",
            "description": {
              "zh": "添加标记样式",
              "en": "Marked style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "shimmer",
            "description": {
              "zh": "展示闪烁文字效果，为对象时可进行配置",
              "en": "Show a shimmer effect, customizable via an object"
            },
            "type": "boolean | shimmer",
            "defaultValue": "false"
          },
          {
            "name": "italic",
            "description": {
              "zh": "是否斜体",
              "en": "Italic style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "type",
            "description": {
              "zh": "文本类型",
              "en": "Content type"
            },
            "type": "secondary | success | warning | danger"
          },
          {
            "name": "underline",
            "description": {
              "zh": "添加下划线样式",
              "en": "Underlined style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "TypographyClassNamesType"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
            },
            "type": "TypographyStylesType"
          },
          {
            "name": "事件",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---"
          },
          {
            "name": "click",
            "description": {
              "zh": "点击时的回调",
              "en": "Set the handler to handle click event"
            },
            "type": "(event: MouseEvent) => void"
          }
        ]
      },
      {
        "title": {
          "zh": "TypographyParagraph",
          "en": "TypographyParagraph"
        },
        "rows": [
          {
            "name": "code",
            "description": {
              "zh": "添加代码样式",
              "en": "Code style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "copyable",
            "description": {
              "zh": "是否可拷贝，为对象时可进行各种自定义",
              "en": "Whether to be copyable, customize it via setting an object"
            },
            "type": "boolean | copyable",
            "defaultValue": "false"
          },
          {
            "name": "delete",
            "description": {
              "zh": "添加删除线样式",
              "en": "Deleted line style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "disabled",
            "description": {
              "zh": "禁用文本",
              "en": "Disabled content"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "editable",
            "description": {
              "zh": "是否可编辑，为对象时可对编辑进行控制",
              "en": "If editable. Can control edit state when is object"
            },
            "type": "boolean | editable",
            "defaultValue": "false"
          },
          {
            "name": "ellipsis",
            "description": {
              "zh": "自动溢出省略，为对象时可设置省略行数、是否可展开、添加后缀等",
              "en": "Display ellipsis when text overflows, can configure rows and expandable by using object"
            },
            "type": "boolean | ellipsis",
            "defaultValue": "false"
          },
          {
            "name": "mark",
            "description": {
              "zh": "添加标记样式",
              "en": "Marked style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "shimmer",
            "description": {
              "zh": "展示闪烁文字效果，为对象时可进行配置",
              "en": "Show a shimmer effect, customizable via an object"
            },
            "type": "boolean | shimmer",
            "defaultValue": "false"
          },
          {
            "name": "strong",
            "description": {
              "zh": "是否加粗",
              "en": "Bold style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "italic",
            "description": {
              "zh": "是否斜体",
              "en": "Italic style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "type",
            "description": {
              "zh": "文本类型",
              "en": "Content type"
            },
            "type": "secondary | success | warning | danger"
          },
          {
            "name": "underline",
            "description": {
              "zh": "添加下划线样式",
              "en": "Underlined style"
            },
            "type": "boolean",
            "defaultValue": "false"
          },
          {
            "name": "classes",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
              "en": "Customize class for each semantic structure inside the component. Supports object or function."
            },
            "type": "TypographyClassNamesType"
          },
          {
            "name": "styles",
            "description": {
              "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
              "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
            },
            "type": "TypographyStylesType"
          },
          {
            "name": "事件",
            "description": {
              "zh": "说明",
              "en": "说明"
            },
            "type": "类型"
          },
          {
            "name": "---",
            "description": {
              "zh": "---",
              "en": "---"
            },
            "type": "---"
          },
          {
            "name": "click",
            "description": {
              "zh": "点击时的回调",
              "en": "Set the handler to handle click event"
            },
            "type": "(event: MouseEvent) => void"
          },
          {
            "name": "copy",
            "description": {
              "zh": "拷贝成功的回调函数",
              "en": "Called when copied text"
            },
            "type": "(event: MouseEvent) => void"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "actions",
      "action",
      "textarea"
    ]
  },
  "upload": {
    "subtitle": "上传",
    "description": {
      "zh": "文件选择上传和拖拽上传控件。",
      "en": "Used to select and upload files or drag and drop files."
    },
    "whenToUse": {
      "zh": [
        "当需要上传一个或一些文件时。",
        "当需要展现上传的进度时。",
        "当需要使用拖拽交互时。"
      ],
      "en": [
        "When you need to upload one or more files.",
        "When you need to show the process of uploading.",
        "When you need to upload files by dragging and dropping."
      ]
    },
    "api": [
      {
        "name": "accept",
        "description": {
          "zh": "接受上传的文件类型，详见 input accept Attribute",
          "en": "File types that can be accepted. See input accept Attribute"
        },
        "type": "string | AcceptConfig"
      },
      {
        "name": "action",
        "description": {
          "zh": "上传的地址",
          "en": "Uploading URL"
        },
        "type": "string | (file) => Promise<string>"
      },
      {
        "name": "beforeUpload",
        "description": {
          "zh": "上传文件之前的钩子，参数为上传的文件，若返回 false 则停止上传。支持返回一个 Promise 对象，Promise 对象 reject 时则停止上传，resolve 时开始上传（ resolve 传入 File 或 Blob 对象则上传 resolve 传入对象）；也可以返回 Upload.LIST_IGNORE，此时列表中将不展示此文件。 **注意：IE9 不支持该方法**",
          "en": "Hook function which will be executed before uploading. Uploading will be stopped with false or a rejected Promise returned. When returned value is Upload.LIST_IGNORE, the list of files that have been uploaded will ignore it. **Warning：this function is not supported in IE9**"
        },
        "type": "(file: VcFile, fileList: [VcFile[]](#vcfile)) => boolean | Promise<File> | Upload.LIST_IGNORE"
      },
      {
        "name": "customRequest",
        "description": {
          "zh": "通过覆盖默认的上传行为，可以自定义自己的上传实现",
          "en": "Override for the default xhr behavior allowing for additional customization and the ability to implement your own XMLHttpRequest"
        },
        "type": "( options: RequestOptions, info: { defaultRequest: (option: RequestOptions) => void | { abort: () => void }; } ) => void | { abort: () => void }"
      },
      {
        "name": "classes",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的 class，支持对象或函数",
          "en": "Customize class for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, string> | (info: { props })=> Record<SemanticDOM, string>"
      },
      {
        "name": "data",
        "description": {
          "zh": "上传所需额外参数或返回上传额外参数的方法",
          "en": "Uploading extra params or function which can return uploading extra params"
        },
        "type": "object|(file) => object | Promise<object>"
      },
      {
        "name": "directory",
        "description": {
          "zh": "支持上传文件夹（caniuse）",
          "en": "Support upload whole directory (caniuse)"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "disabled",
        "description": {
          "zh": "是否禁用。对于自定义 Upload children 时，请同时将 disabled 属性传给 child node，以确保禁用状态的渲染效果保持一致",
          "en": "Disable upload button. When customizing Upload children, please pass the disabled attribute to the child node at the same time to ensure the disabled rendering effect is consistent."
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "fileList",
        "description": {
          "zh": "已经上传的文件列表（受控），使用此参数时，如果遇到 onChange 只调用一次的问题，请参考 #2423，支持 v-model:file-list",
          "en": "List of files that have been uploaded (controlled). Here is a common issue #2423 when using it, support v-model:file-list"
        },
        "type": "UploadFile[]"
      },
      {
        "name": "headers",
        "description": {
          "zh": "设置上传的请求头部，IE10 以上有效",
          "en": "Set request headers, valid above IE10"
        },
        "type": "object"
      },
      {
        "name": "iconRender",
        "description": {
          "zh": "自定义显示 icon",
          "en": "Custom show icon"
        },
        "type": "(file: UploadFile, listType?: UploadListType) => VueNode"
      },
      {
        "name": "isImageUrl",
        "description": {
          "zh": "自定义缩略图是否使用 <img /> 标签进行显示",
          "en": "Customize if render <img /> in thumbnail"
        },
        "type": "(file: UploadFile) => boolean",
        "defaultValue": "(内部实现)"
      },
      {
        "name": "itemRender",
        "description": {
          "zh": "自定义上传列表项",
          "en": "Custom item of uploadList"
        },
        "type": "(originNode: VueNode, file: UploadFile, fileList: object[], actions: { download: function, preview: function, remove: function }) => VueNode"
      },
      {
        "name": "listType",
        "description": {
          "zh": "上传列表的内建样式，支持四种基本样式 text, picture, picture-card 和 picture-circle",
          "en": "Built-in stylesheets, support for four types: text, picture, picture-card or picture-circle"
        },
        "type": "string",
        "defaultValue": "text"
      },
      {
        "name": "maxCount",
        "description": {
          "zh": "限制上传数量。当为 1 时，始终用最新上传的文件代替当前文件",
          "en": "Limit the number of uploaded files. Will replace current one when maxCount is 1"
        },
        "type": "number"
      },
      {
        "name": "method",
        "description": {
          "zh": "上传请求的 http method",
          "en": "The http method of upload request"
        },
        "type": "string",
        "defaultValue": "post"
      },
      {
        "name": "multiple",
        "description": {
          "zh": "是否支持多选文件，ie10+ 支持。开启后按住 ctrl 可选择多个文件",
          "en": "Whether to support selected multiple files. IE10+ supported. You can select multiple files with CTRL holding down while multiple is set to be true"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "name",
        "description": {
          "zh": "发到后台的文件参数名",
          "en": "The name of uploading file"
        },
        "type": "string",
        "defaultValue": "file"
      },
      {
        "name": "onRemove",
        "description": {
          "zh": "点击移除文件时的回调，返回值为 false 时不移除。支持返回一个 Promise 对象，Promise 对象 resolve(false) 或 reject 时不移除",
          "en": "A callback function, will be executed when removing file button is clicked, remove event will be prevented when the return value is false or a Promise which resolve(false) or reject"
        },
        "type": "function(file): boolean | Promise"
      },
      {
        "name": "openFileDialogOnClick",
        "description": {
          "zh": "点击打开文件对话框",
          "en": "Click open file dialog"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "pastable",
        "description": {
          "zh": "是否支持粘贴文件",
          "en": "Support paste file"
        },
        "type": "boolean",
        "defaultValue": "false"
      },
      {
        "name": "previewFile",
        "description": {
          "zh": "自定义文件预览逻辑",
          "en": "Customize preview file logic"
        },
        "type": "(file: File | Blob) => Promise<dataURL: string>"
      },
      {
        "name": "progress",
        "description": {
          "zh": "自定义进度条样式",
          "en": "Custom progress bar"
        },
        "type": "ProgressProps（仅支持 type=\"line\"）",
        "defaultValue": "{ strokeWidth: 2, showInfo: false }"
      },
      {
        "name": "showUploadList",
        "description": {
          "zh": "是否展示文件列表, 可设为一个对象，用于单独设定 extra, showPreviewIcon, showRemoveIcon, showDownloadIcon, removeIcon 和 downloadIcon",
          "en": "Whether to show default upload list, could be an object to specify extra, showPreviewIcon, showRemoveIcon, showDownloadIcon, removeIcon and downloadIcon individually"
        },
        "type": "boolean | { extra?: VueNode | (file: UploadFile) => VueNode, showPreviewIcon?: boolean | (file: UploadFile) => boolean, showDownloadIcon?: boolean | (file: UploadFile) => boolean, showRemoveIcon?: boolean | (file: UploadFile) => boolean, previewIcon?: VueNode | (file: UploadFile) => VueNode, removeIcon?: VueNode | (file: UploadFile) => VueNode, downloadIcon?: VueNode | (file: UploadFile) => VueNode }",
        "defaultValue": "true"
      },
      {
        "name": "styles",
        "description": {
          "zh": "用于自定义组件内部各语义化结构的行内 style，支持对象或函数",
          "en": "Customize inline style for each semantic structure inside the component. Supports object or function."
        },
        "type": "Record<SemanticDOM, CSSProperties> | (info: { props })=> Record<SemanticDOM, CSSProperties>"
      },
      {
        "name": "withCredentials",
        "description": {
          "zh": "上传请求时是否携带 cookie",
          "en": "The ajax upload with cookie sent"
        },
        "type": "boolean",
        "defaultValue": "false"
      }
    ],
    "events": [
      {
        "name": "change",
        "description": {
          "zh": "上传文件改变时的回调，上传每个阶段都会触发该事件。详见 onChange",
          "en": "A callback function, can be executed when uploading state is changing. It will trigger by every uploading phase. see onChange"
        },
        "type": "function"
      },
      {
        "name": "drop",
        "description": {
          "zh": "当文件被拖入上传区域时执行的回调功能",
          "en": "A callback function executed when files are dragged and dropped into the upload area"
        },
        "type": "(event: DragEvent) => void"
      },
      {
        "name": "focus",
        "description": {
          "zh": "焦点进入 Upload 组件时的回调",
          "en": "Called when focus enters the Upload component"
        },
        "type": "(event: FocusEvent) => void"
      },
      {
        "name": "download",
        "description": {
          "zh": "点击下载文件时的回调，如果没有指定，则默认跳转到文件 url 对应的标签页",
          "en": "Click the method to download the file, pass the method to perform the method logic, and do not pass the default jump to the new TAB"
        },
        "type": "function(file): void",
        "defaultValue": "(跳转新标签页)"
      },
      {
        "name": "preview",
        "description": {
          "zh": "点击文件链接或预览图标时的回调",
          "en": "A callback function, will be executed when the file link or preview icon is clicked"
        },
        "type": "function(file)"
      }
    ],
    "extraApiSections": [
      {
        "title": {
          "zh": "插槽",
          "en": "Slots"
        },
        "rows": [
          {
            "name": "itemRender",
            "description": {
              "zh": "自定义上传列表项",
              "en": "Custom item of uploadList"
            },
            "type": "( ctx:{ originNode: VNode, file: UploadFile, fileList: object[], actions: { download: function, preview: function, remove: function }}) => VueNode"
          },
          {
            "name": "iconRender",
            "description": {
              "zh": "自定义显示 icon",
              "en": "Custom show icon"
            },
            "type": "(ctx:{ file: UploadFile, listType?: UploadListType}) => VueNode"
          }
        ]
      }
    ],
    "semanticNames": [
      "root",
      "list",
      "item"
    ]
  },
  "watermark": {
    "subtitle": "水印",
    "description": {
      "zh": "给页面的某个区域加上水印。",
      "en": "Add specific text or patterns to the page."
    },
    "whenToUse": {
      "zh": [
        "页面需要添加水印标识版权时使用。",
        "适用于防止信息盗用。"
      ],
      "en": [
        "Use when the page needs to be watermarked to identify the copyright.",
        "Suitable for preventing information theft."
      ]
    },
    "api": [
      {
        "name": "width",
        "description": {
          "zh": "水印的宽度，content 的默认值为自身的宽度",
          "en": "The width of the watermark, the default value of content is its own width"
        },
        "type": "number",
        "defaultValue": "120"
      },
      {
        "name": "height",
        "description": {
          "zh": "水印的高度，content 的默认值为自身的高度",
          "en": "The height of the watermark, the default value of content is its own height"
        },
        "type": "number",
        "defaultValue": "64"
      },
      {
        "name": "inherit",
        "description": {
          "zh": "是否将水印传导给弹出组件如 Modal、Drawer",
          "en": "Pass the watermark to the pop-up component such as Modal, Drawer"
        },
        "type": "boolean",
        "defaultValue": "true"
      },
      {
        "name": "rotate",
        "description": {
          "zh": "水印绘制时，旋转的角度，单位 °",
          "en": "When the watermark is drawn, the rotation angle, unit °"
        },
        "type": "number",
        "defaultValue": "-22"
      },
      {
        "name": "zIndex",
        "description": {
          "zh": "追加的水印元素的 z-index",
          "en": "The z-index of the appended watermark element"
        },
        "type": "number",
        "defaultValue": "9"
      },
      {
        "name": "image",
        "description": {
          "zh": "图片源，建议导出 2 倍或 3 倍图，优先级高 (支持 base64 格式)",
          "en": "Image source, it is recommended to export 2x or 3x image, high priority (support base64 format)"
        },
        "type": "string"
      },
      {
        "name": "content",
        "description": {
          "zh": "水印文字内容，传入 WatermarkText 对象可为每行单独设置字体样式",
          "en": "Watermark text content. Pass a WatermarkText object to set per-line font styles"
        },
        "type": "string | WatermarkText | (string | WatermarkText)[]"
      },
      {
        "name": "font",
        "description": {
          "zh": "文字样式",
          "en": "Text style"
        },
        "type": "Font",
        "defaultValue": "Font"
      },
      {
        "name": "gap",
        "description": {
          "zh": "水印之间的间距",
          "en": "The spacing between watermarks"
        },
        "type": "[number, number]",
        "defaultValue": "[100, 100]"
      },
      {
        "name": "offset",
        "description": {
          "zh": "水印距离容器左上角的偏移量，默认为 gap/2",
          "en": "The offset of the watermark from the upper left corner of the container. The default is gap/2"
        },
        "type": "[number, number]",
        "defaultValue": "[gap[0]/2, gap[1]/2]"
      }
    ],
    "events": [
      {
        "name": "remove",
        "description": {
          "zh": "水印因 DOM 变更被移除时触发的回调",
          "en": "Callback when the watermark is removed by DOM mutation"
        },
        "type": "() => void"
      }
    ],
    "semanticNames": []
  }
};
