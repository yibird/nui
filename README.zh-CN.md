<p align="center">
  <img src="./assets/logo.svg" width="96" height="96" alt="nui logo" />
</p>

<h1 align="center">nui</h1>

<p align="center">
  面向 Native Shell (NSH) 的企业级 Ant Design（<code>antdv-next</code> v1.9.0）风格 UI 组件库。
</p>

<p align="center">
  <a href="./README.md">English</a> | 简体中文
</p>

---

**nui** 是专为 **Native Shell（`nsh.dev`, v0.9.0 TSX）** 原生打造的企业级 UI 组件库，与 **`antdv-next` v1.9.0** 保持 **100% 组件级对齐**（全部 **70** 个组件 + `Icon` = **71** 个组件）。

## 核心特性

- **100% 组件复刻**：完整覆盖 `antdv-next` v1.9.0 的通用、布局、导航、数据录入、数据展示、反馈、其他 7 大分类共 71 个组件。
- **零 DOM 与细粒度响应式**：直接运行于 NSH 的 QuickJS + Rust 渲染引擎（`View`、`Text`、`Scroll`、`List`、`Overlay`、`Canvas`、`Animated`、`Picker`、`Clipboard`、`signal`、`computed`、`effect`）。
- **三层 Design Token 引擎**：内置精确的 `seedToken`、10 阶 HSV 调色板生成器，以及可组合的 `defaultAlgorithm`、`darkAlgorithm`、`compactAlgorithm` 算法。
- **完整国际化支持**：内置与 `antdv-next` 完全一致的 `zhCN` 与 `enUS` 语言包。
- **独立 Web 文档项目**：位于 [`./site`](./site) 目录，100% 基于 `nui` 构建，提供实时演示、可展开 TSX 源码、API / 语义化 / Token 表格、`Ctrl+K` 全局搜索、中英双语切换、亮暗/紧凑/RTL 切换以及实时主题编辑器抽屉。

## 项目结构

```text
nui/
├── assets/          # 品牌 Logo 与公共静态资源
├── src/             # nui 组件库源码（components、theme、locale）
├── tests/           # 组件库自动化测试与测试用例夹具
├── site/            # 独立的 Web 文档站项目（NSH 应用）
├── index.ts         # 根组件库入口（供 nsh check / test 使用）
├── nsh.json         # 根 NSH 与纯 TSX nshm 清单（exports 导出与组件库校验）
├── README.md        # 英文 README（默认展示）
└── README.zh-CN.md  # 中文 README
```

## 安装

`nui` 以纯 TSX **NSH 模块（`nshm`）** 形式通过 GitHub 分发，无需 Node.js 或 `npm`。

- **环境要求**：Native Shell（`nsh`）**`>= 0.9.0`**

```sh
# 从 GitHub 安装最新语义化版本 tag
nsh add github:yibird/nui

# 安装指定版本
nsh add github:yibird/nui@0.0.1

# 本地联调时直接链接本地目录
nsh add --path ../nui
```

### 导出路径

| 导入路径 | 说明 |
| --- | --- |
| `nui` | 全部 71 个组件、Hooks、主题工具、语言包与 TypeScript 类型 |
| `nui/theme` | `seedToken`、`getDesignToken`、`useToken`、`defaultAlgorithm`、`darkAlgorithm`、`compactAlgorithm` 及调色板工具 |
| `nui/locale` | 全部内置语言包（`zhCN`、`enUS`） |
| `nui/locale/zh_CN` | 简体中文语言包 |
| `nui/locale/en_US` | 英文（美国）语言包 |

### 可选权限（Capabilities）

部分组件依赖 NSH 宿主能力，如在业务应用中使用，请按需在应用自身的 `nsh.json` 中开启：

```json
{
  "capabilities": {
    "clipboard": true,
    "picker": true
  }
}
```

- `"clipboard": true`：`Typography` 的 `copyable` 复制功能需要。
- `"picker": true`：`Upload` 的原生文件选择功能需要。

## 快速上手

```tsx
import { mount, signal } from "nsh";
import { App, Button, ConfigProvider, Space, message, zhCN } from "nui";

function MyApp() {
  const count = signal(0);
  return (
    <ConfigProvider locale={zhCN}>
      <App>
        <Space>
          <Button
            type="primary"
            onClick={() => {
              count.update((n) => n + 1);
              message.success(`点击了 ${count()} 次`);
            }}
          >
            点击计数: {count()}
          </Button>
        </Space>
      </App>
    </ConfigProvider>
  );
}

mount(MyApp);
```

## 常用命令

### 组件库（`nui`）

```sh
nsh check  # 对组件库执行 TypeScript 7 严格类型检查
nsh test   # 运行全部无头自动化测试（组件库 + 文档站）
```

### Web 文档站（`site/`）

进入 `site/` 目录独立运行：

```sh
cd site
nsh run --target web      # 启动 Web 文档开发预览（浏览器）
nsh dev                   # 可选：在原生桌面宿主中预览文档站
nsh check                 # 类型检查文档站项目
nsh test                  # 运行文档站测试
nsh package --target web  # 构建静态 Web 文档站点
```

也可在仓库根目录直接调用：

```sh
npm run docs:dev          # 启动 Web 文档开发预览
npm run docs:check        # 类型检查文档站
npm run docs:test         # 运行文档站测试
npm run docs:build        # 构建静态 Web 文档站点
```

## 完整组件索引（71/71）

- **通用 (4)**：`Button`、`FloatButton`（`Group`、`BackTop`）、`Icon`（150+ SVG 图标 + `createFromIconfontCN`）、`Typography`（`Text`、`Title`、`Paragraph`、`Link`）
- **布局 (7)**：`Divider`、`Flex`、`Grid`（`Row`、`Col`、`useBreakpoint`）、`Layout`（`Header`、`Footer`、`Content`、`Sider`、`useLayoutSider`）、`Masonry`、`Space`（`Compact`、`Addon`）、`Splitter`（`Panel`）
- **导航 (7)**：`Affix`、`Anchor`（`Link`）、`Breadcrumb`（`Item`、`Separator`）、`Dropdown`（`Button`）、`Menu`（`Item`、`SubMenu`、`ItemGroup`、`Divider`）、`Pagination`、`Steps`
- **数据录入 (18)**：`AutoComplete`、`Cascader`（`Panel`）、`Checkbox`（`Group`）、`ColorPicker`、`DatePicker`（`RangePicker`、`WeekPicker`、`MonthPicker`、`QuarterPicker`、`YearPicker`）、`Form`（`Item`、`List`、`ErrorList`、`Provider`、`useForm`、`useFormInstance`、`useWatch`）、`Input`（`TextArea`、`Password`、`Search`、`OTP`、`Group`）、`InputNumber`、`Mentions`、`Radio`（`Group`、`Button`）、`Rate`、`Select`（`Option`、`OptGroup`）、`Slider`、`Switch`、`TimePicker`（`RangePicker`）、`Transfer`、`TreeSelect`、`Upload`（`Dragger`、`LIST_IGNORE`）
- **数据展示 (22)**：`Avatar`（`Group`）、`Badge`（`Ribbon`）、`BorderBeam`、`Calendar`、`Card`（`Meta`、`Grid`）、`Carousel`、`Collapse`（`Panel`）、`Descriptions`（`Item`）、`Empty`、`Image`（`PreviewGroup`）、`Listy`、`Popover`、`QRCode`、`Segmented`、`Statistic`（`Timer`、`Countdown`）、`Table`（`Column`、`ColumnGroup`、`Summary`、`SELECTION_*`）、`Tabs`（`TabPane`）、`Tag`（`CheckableTag`、`CheckableTagGroup`）、`Timeline`（`Item`）、`Tooltip`（`UniqueProvider`）、`Tour`、`Tree`（`DirectoryTree`、`useTree`）
- **反馈 (10)**：`Alert`、`Drawer`（`PurePanel`）、`message`（`useMessage`）、`Modal`（`info`/`success`/`error`/`warning`/`confirm`/`destroyAll`、`useModal`）、`notification`（`useNotification`）、`Popconfirm`、`Progress`、`Result`、`Skeleton`（`Avatar`、`Button`、`Input`、`Image`、`Node`）、`Spin`
- **其他 (3)**：`App`（`useApp`）、`ConfigProvider`、`Watermark`

## 开源协议

[MIT](./LICENSE)
