<p align="center">
  <img src="./assets/logo.svg" width="96" height="96" alt="nui logo" />
</p>

<h1 align="center">nui</h1>

<p align="center">
  Enterprise-class Ant Design (<code>antdv-next</code> v1.9.0) UI component library for Native Shell (NSH).
</p>

<p align="center">
  English | <a href="./README.zh-CN.md">简体中文</a>
</p>

---

**nui** is an enterprise-class UI component library built natively for **Native Shell (`nsh.dev`, v0.9.0 TSX)** with **100% component parity** against **`antdv-next` v1.9.0** (all **70** components + `Icon` = **71** components).

## Highlights

- **100% Component Parity**: Every single component from `antdv-next` v1.9.0 across General, Layout, Navigation, Data Entry, Data Display, Feedback, and Other categories.
- **Zero DOM & Fine-Grained Reactivity**: Runs natively on NSH's QuickJS + Rust layout engine (`View`, `Text`, `Scroll`, `List`, `Overlay`, `Canvas`, `Animated`, `Picker`, `Clipboard`, `signal`, `computed`, `effect`).
- **3-Tier Design Token Engine**: Exact `seedToken`, 10-step HSV palette generator, and composable `defaultAlgorithm`, `darkAlgorithm`, and `compactAlgorithm`.
- **Full Internationalization**: Built-in `zhCN` and `enUS` locales matching `antdv-next` verbatim.
- **Independent Web Docs Site**: Located in [`./site`](./site), built 100% with `nui`, featuring live demos, expandable TSX source code, API/Semantic/Token tables, `Ctrl+K` command search, bilingual ZH/EN toggle, Light/Dark/Compact/RTL toggles, and a live Theme Editor Drawer.

## Project Structure

```text
nui/
├── assets/          # Brand logo & shared static assets
├── src/             # nui component library (components, theme, locale)
├── tests/           # Library automated tests & fixtures
├── site/            # Independent web documentation project (NSH app)
├── index.ts         # Root library entry for nsh check / test
├── nsh.json         # Root NSH & TSX nshm manifest (exports & library verification)
├── README.md        # English README (default)
└── README.zh-CN.md  # Chinese README
```

## Installation

`nui` is distributed as a pure-TSX **NSH module (`nshm`)** — no Node.js or `npm` required.

- **Requirement**: Native Shell (`nsh`) **`>= 0.9.0`**

```sh
# Install latest release tag from GitHub
nsh add github:yibird/nui

# Install a specific version tag
nsh add github:yibird/nui@0.0.1

# Or link a local checkout during development
nsh add --path ../nui
```

### Package Exports

| Specifier | Description |
| --- | --- |
| `nui` | All 71 components, hooks, theme helpers, locales, and TypeScript types |
| `nui/theme` | `seedToken`, `getDesignToken`, `useToken`, `defaultAlgorithm`, `darkAlgorithm`, `compactAlgorithm`, palette utilities |
| `nui/locale` | All built-in locales (`zhCN`, `enUS`) |
| `nui/locale/zh_CN` | Simplified Chinese locale pack |
| `nui/locale/en_US` | English (US) locale pack |

### Optional Capabilities

Some components rely on NSH host capabilities. Enable them in your consuming app's `nsh.json` when used:

```json
{
  "capabilities": {
    "clipboard": true,
    "picker": true
  }
}
```

- `"clipboard": true`: required for `Typography` `copyable` actions.
- `"picker": true`: required for `Upload` native file picking.

## Quick Start

```tsx
import { mount, signal } from "nsh";
import { App, Button, ConfigProvider, Space, message, enUS } from "nui";

function MyApp() {
  const count = signal(0);
  return (
    <ConfigProvider locale={enUS}>
      <App>
        <Space>
          <Button
            type="primary"
            onClick={() => {
              count.update((n) => n + 1);
              message.success(`Clicked ${count()} times`);
            }}
          >
            Count: {count()}
          </Button>
        </Space>
      </App>
    </ConfigProvider>
  );
}

mount(MyApp);
```

## Commands

### Component Library (`nui`)

```sh
nsh check  # TypeScript 7 strict type check for the library
nsh test   # Run headless automated test suites (library + site)
```

### Web Documentation Site (`site/`)

Run inside `site/`:

```sh
cd site
nsh run --target web      # Start web docs dev server in browser
nsh dev                   # Optional: preview docs in native desktop host
nsh check                 # Type check docs project
nsh test                  # Run docs site tests
nsh package --target web  # Build static web site output
```

Or from the repository root:

```sh
npm run docs:dev          # Run web docs dev server
npm run docs:check        # Type check docs site
npm run docs:test         # Run docs site tests
npm run docs:build        # Package static web docs site
```

## Complete Component Index (71/71)

- **General (4)**: `Button`, `FloatButton` (`Group`, `BackTop`), `Icon` (150+ SVG icons + `createFromIconfontCN`), `Typography` (`Text`, `Title`, `Paragraph`, `Link`)
- **Layout (7)**: `Divider`, `Flex`, `Grid` (`Row`, `Col`, `useBreakpoint`), `Layout` (`Header`, `Footer`, `Content`, `Sider`, `useLayoutSider`), `Masonry`, `Space` (`Compact`, `Addon`), `Splitter` (`Panel`)
- **Navigation (7)**: `Affix`, `Anchor` (`Link`), `Breadcrumb` (`Item`, `Separator`), `Dropdown` (`Button`), `Menu` (`Item`, `SubMenu`, `ItemGroup`, `Divider`), `Pagination`, `Steps`
- **Data Entry (18)**: `AutoComplete`, `Cascader` (`Panel`), `Checkbox` (`Group`), `ColorPicker`, `DatePicker` (`RangePicker`, `WeekPicker`, `MonthPicker`, `QuarterPicker`, `YearPicker`), `Form` (`Item`, `List`, `ErrorList`, `Provider`, `useForm`, `useFormInstance`, `useWatch`), `Input` (`TextArea`, `Password`, `Search`, `OTP`, `Group`), `InputNumber`, `Mentions`, `Radio` (`Group`, `Button`), `Rate`, `Select` (`Option`, `OptGroup`), `Slider`, `Switch`, `TimePicker` (`RangePicker`), `Transfer`, `TreeSelect`, `Upload` (`Dragger`, `LIST_IGNORE`)
- **Data Display (22)**: `Avatar` (`Group`), `Badge` (`Ribbon`), `BorderBeam`, `Calendar`, `Card` (`Meta`, `Grid`), `Carousel`, `Collapse` (`Panel`), `Descriptions` (`Item`), `Empty`, `Image` (`PreviewGroup`), `Listy`, `Popover`, `QRCode`, `Segmented`, `Statistic` (`Timer`, `Countdown`), `Table` (`Column`, `ColumnGroup`, `Summary`, `SELECTION_*`), `Tabs` (`TabPane`), `Tag` (`CheckableTag`, `CheckableTagGroup`), `Timeline` (`Item`), `Tooltip` (`UniqueProvider`), `Tour`, `Tree` (`DirectoryTree`, `useTree`)
- **Feedback (10)**: `Alert`, `Drawer` (`PurePanel`), `message` (`useMessage`), `Modal` (`info`/`success`/`error`/`warning`/`confirm`/`destroyAll`, `useModal`), `notification` (`useNotification`), `Popconfirm`, `Progress`, `Result`, `Skeleton` (`Avatar`, `Button`, `Input`, `Image`, `Node`), `Spin`
- **Other (3)**: `App` (`useApp`), `ConfigProvider`, `Watermark`

## License

[MIT](./LICENSE)
