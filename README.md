# nui — Ant Design (antdv-next) for Native Shell (NSH)

**nui** is an enterprise-class UI component library built natively for **Native Shell (`nsh.dev`, v0.9.0 TSX)** with **100% component parity** against **`antdv-next` v1.8.7** (all **70** components + `Icon` = **71** components).

## Highlights

- **100% Component Parity**: Every single component from `antdv-next` v1.8.7 across General, Layout, Navigation, Data Entry, Data Display, Feedback, and Other categories.
- **Zero DOM & Fine-Grained Reactivity**: Runs natively on NSH's QuickJS + Rust layout engine (`View`, `Text`, `Scroll`, `List`, `Overlay`, `Canvas`, `Animated`, `Picker`, `Clipboard`, `signal`, `computed`, `effect`).
- **3-Tier Design Token Engine**: Exact `seedToken`, 10-step HSV palette generator, and composable `defaultAlgorithm`, `darkAlgorithm`, and `compactAlgorithm`.
- **Full Internationalization**: Built-in `zhCN` and `enUS` locales matching `antdv-next` verbatim.
- **Interactive Docs App**: Built 100% with `nui`, featuring live demos, expandable TSX source code, API/Semantic/Token tables, `Ctrl+K` command search, bilingual ZH/EN toggle, Light/Dark/Compact/RTL toggles, and a live Theme Editor Drawer.

## Commands

```sh
nsh dev               # Run interactive docs app in native Windows/macOS/Linux host
nsh run --target web  # Preview docs app in browser
nsh check             # TypeScript 7 strict type check
nsh build             # Bundle and compile to QuickJS bytecode (.nsh/out/bundle.nshc)
nsh test              # Run headless automated test suites
```

## Quick Start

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

## Complete Component Index (71/71)

- **General (4)**: `Button`, `FloatButton` (`Group`, `BackTop`), `Icon` (150+ SVG icons + `createFromIconfontCN`), `Typography` (`Text`, `Title`, `Paragraph`, `Link`)
- **Layout (7)**: `Divider`, `Flex`, `Grid` (`Row`, `Col`, `useBreakpoint`), `Layout` (`Header`, `Footer`, `Content`, `Sider`, `useLayoutSider`), `Masonry`, `Space` (`Compact`, `Addon`), `Splitter` (`Panel`)
- **Navigation (7)**: `Affix`, `Anchor` (`Link`), `Breadcrumb` (`Item`, `Separator`), `Dropdown` (`Button`), `Menu` (`Item`, `SubMenu`, `ItemGroup`, `Divider`), `Pagination`, `Steps`
- **Data Entry (18)**: `AutoComplete`, `Cascader` (`Panel`), `Checkbox` (`Group`), `ColorPicker`, `DatePicker` (`RangePicker`, `WeekPicker`, `MonthPicker`, `QuarterPicker`, `YearPicker`), `Form` (`Item`, `List`, `ErrorList`, `Provider`, `useForm`, `useFormInstance`, `useWatch`), `Input` (`TextArea`, `Password`, `Search`, `OTP`, `Group`), `InputNumber`, `Mentions`, `Radio` (`Group`, `Button`), `Rate`, `Select` (`Option`, `OptGroup`), `Slider`, `Switch`, `TimePicker` (`RangePicker`), `Transfer`, `TreeSelect`, `Upload` (`Dragger`, `LIST_IGNORE`)
- **Data Display (22)**: `Avatar` (`Group`), `Badge` (`Ribbon`), `BorderBeam`, `Calendar`, `Card` (`Meta`, `Grid`), `Carousel`, `Collapse` (`Panel`), `Descriptions` (`Item`), `Empty`, `Image` (`PreviewGroup`), `Listy`, `Popover`, `QRCode`, `Segmented`, `Statistic` (`Timer`, `Countdown`), `Table` (`Column`, `ColumnGroup`, `Summary`, `SELECTION_*`), `Tabs` (`TabPane`), `Tag` (`CheckableTag`, `CheckableTagGroup`), `Timeline` (`Item`), `Tooltip` (`UniqueProvider`), `Tour`, `Tree` (`DirectoryTree`, `useTree`)
- **Feedback (10)**: `Alert`, `Drawer` (`PurePanel`), `message` (`useMessage`), `Modal` (`info`/`success`/`error`/`warning`/`confirm`/`destroyAll`, `useModal`), `notification` (`useNotification`), `Popconfirm`, `Progress`, `Result`, `Skeleton` (`Avatar`, `Button`, `Input`, `Image`, `Node`), `Spin`
- **Other (3)**: `App` (`useApp`), `ConfigProvider`, `Watermark`

## License

MIT
