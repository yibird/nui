import { Scroll, Text, View } from "nsh";
import {
  Alert,
  Card,
  Divider,
  Steps,
  Table,
  Tag,
  Timeline,
  useToken,
  type TableColumnsType,
} from "nui";
import { CodeBlock } from "../components/CodeBlock";
import { navigateTo, t, type DocsSection } from "../state";

export interface DocsGuidePageProps {
  section: DocsSection;
}

export function DocsGuidePage(props: DocsGuidePageProps) {
  const { token } = useToken();

  const heading = (zh: string, en: string) => (
    <Text
      role="header"
      accessibilityLevel={1}
      style={{ fontSize: 30, fontWeight: "700", color: token().colorTextHeading }}
    >
      {t(zh, en)}
    </Text>
  );

  const subHeading = (zh: string, en: string) => (
    <Text
      role="header"
      accessibilityLevel={2}
      style={{ fontSize: 20, fontWeight: "600", color: token().colorTextHeading, marginTop: 8 }}
    >
      {t(zh, en)}
    </Text>
  );

  const para = (zh: string, en: string) => (
    <Text style={{ fontSize: 14.5, lineHeight: 24, color: token().colorText }}>
      {t(zh, en)}
    </Text>
  );

  return (
    <Each of={[props.section]} key={(s) => s}>
      {(sec) => (
    <Scroll style={{ flex: 1 }} contentStyle={{ paddingHorizontal: 40, paddingVertical: 32, maxWidth: 960, gap: 18 }}>
      <If when={sec() === "introduce"}>
        <View style={{ gap: 16 }}>
          {heading("nui 介绍", "Introduction to nui")}
          {para(
            "nui 是面向 Native Shell (NSH) 的企业级跨平台 UI 组件库，严格参考 antdv-next (v1.9.0) 规范设计并实现百分百组件级复刻。它完全运行于零 DOM 的 NSH 细粒度响应式引擎之上，一套 TSX 代码可直接渲染为 Windows、macOS、Linux、iOS、Android、Web、GPUI 与终端应用。",
            "nui is an enterprise-grade cross-platform UI component library for Native Shell (NSH), mirroring antdv-next v1.9.0 across all 70 components plus Icon. Powered by NSH's zero-DOM fine-grained reactive engine, a single TSX codebase renders natively across desktop, mobile, Web, GPUI, and terminal.",
          )}

          <Alert
            type="info"
            showIcon
            title={t("100% 组件复刻承诺", "100% Component Parity")}
            description={t(
              "覆盖全部 7 大分类共 71 个组件：通用 (4)、布局 (7)、导航 (7)、数据录入 (18)、数据展示 (22)、反馈 (10)、其他 (3)。",
              "Covers all 71 components across 7 categories: General (4), Layout (7), Navigation (7), Data Entry (18), Data Display (22), Feedback (10), and Other (3).",
            )}
          />

          {subHeading("设计原则", "Design Principles")}
          <Card>
            <View style={{ gap: 10 }}>
              <Text style={{ fontSize: 14, color: token().colorText }}>
                {`• ${t("一致的 API 契约：Props、Events、Semantic classes/styles 与 antdv-next 高度对齐。", "Consistent API: Props, events, and semantic classes/styles aligned with antdv-next.")}`}
              </Text>
              <Text style={{ fontSize: 14, color: token().colorText }}>
                {`• ${t("原生级性能：零虚拟 DOM、零浏览器依赖，QRCode/Progress/ColorPicker/BorderBeam 均基于 NSH Canvas 绘制。", "Native performance: Zero DOM, fine-grained signals, Canvas-accelerated QRCode, Progress, ColorPicker, and BorderBeam.")}`}
              </Text>
              <Text style={{ fontSize: 14, color: token().colorText }}>
                {`• ${t("动态主题令牌：内置 10 阶 HSV 调色板和 default/dark/compact 可组合算法。", "Dynamic Design Tokens: 10-step HSV palettes with composable default, dark, and compact algorithms.")}`}
              </Text>
            </View>
          </Card>
        </View>
      </If>

      <If when={sec() === "getting-started"}>
        <View style={{ gap: 16 }}>
          {heading("快速上手", "Getting Started")}
          {para(
            "nui 以纯 TSX NSH 模块（nshm）形式通过 GitHub 分发，无需 Node.js 或 npm。确保本机已安装 nsh CLI (v0.9.0+)，即可在数秒内安装并运行 nui 应用。",
            "nui is distributed as a pure-TSX NSH module (nshm) via GitHub with no Node.js or npm required. With nsh CLI (v0.9.0+) installed, you can install and run nui apps in seconds.",
          )}

          <Alert
            type="info"
            showIcon
            title={t("纯 TSX nshm 分发", "Pure-TSX nshm Distribution")}
            description={t(
              "nsh add 会将 nui 安装到 ~/.nsh/nshms 并锁定至项目 nsh.lock，消费方无需 Rust 工具链即可全平台构建与热更新。",
              "nsh add installs nui into ~/.nsh/nshms and pins it in nsh.lock — no Rust toolchain is required to build or ship OTA updates across platforms.",
            )}
          />

          <Steps
            current={0}
            items={[
              { title: t("安装 nui", "Install nui"), description: "nsh add github:yibird/nui" },
              { title: t("配置权限与页面", "Capabilities & App"), description: "nsh.json / App.tsx" },
              { title: t("运行检查与构建", "Check & Build"), description: "nsh dev / build" },
            ]}
          />

          {subHeading("1. 安装 nui（推荐 nsh add）", "1. Install nui via nsh add")}
          {para(
            "在你的 NSH 应用目录（包含 nsh.json）中执行以下命令：",
            "Run one of the commands below inside your NSH app directory (next to nsh.json):",
          )}
          <CodeBlock
            language="SH"
            code={`# 从 GitHub 安装最新语义化版本 tag
nsh add github:yibird/nui

# 安装指定版本
nsh add github:yibird/nui@0.0.1

# 本地联调时直接链接本地目录
nsh add --path ../nui`}
          />

          {subHeading("2. 导出路径（Package Exports）", "2. Package Exports")}
          {para(
            "安装完成后，nsh.json 会自动记录依赖并启用以下 5 个导出入口，nsh check 会直接针对源码提供完整的 TypeScript 7 类型检查：",
            "Once added, nsh registers the dependency in nsh.json and exposes 5 import specifiers with full TypeScript 7 type checking:",
          )}
          <Table
            size="small"
            bordered
            pagination={false}
            columns={
              [
                {
                  title: t("导入路径", "Specifier"),
                  dataIndex: "specifier",
                  key: "specifier",
                  width: 200,
                  render: (val) => <Tag color="blue">{String(val)}</Tag>,
                },
                {
                  title: t("说明", "Description"),
                  dataIndex: "desc",
                  key: "desc",
                },
              ] as TableColumnsType<Record<string, unknown>>
            }
            dataSource={[
              {
                key: "root",
                specifier: "nui",
                desc: t(
                  "全部 71 个组件、Hooks、主题工具、语言包与 TypeScript 类型",
                  "All 71 components, hooks, theme helpers, locales, and TypeScript types",
                ),
              },
              {
                key: "theme",
                specifier: "nui/theme",
                desc: t(
                  "seedToken、getDesignToken、useToken、defaultAlgorithm / darkAlgorithm / compactAlgorithm 与调色板工具",
                  "seedToken, getDesignToken, useToken, defaultAlgorithm / darkAlgorithm / compactAlgorithm, and palette helpers",
                ),
              },
              {
                key: "locale",
                specifier: "nui/locale",
                desc: t("全部内置语言包（zhCN、enUS）", "All built-in locales (zhCN, enUS)"),
              },
              {
                key: "zh",
                specifier: "nui/locale/zh_CN",
                desc: t("简体中文语言包", "Simplified Chinese locale pack"),
              },
              {
                key: "en",
                specifier: "nui/locale/en_US",
                desc: t("英文（美国）语言包", "English (US) locale pack"),
              },
            ]}
          />

          {subHeading("3. 配置可选权限（Capabilities）", "3. Optional Capabilities")}
          {para(
            "部分组件依赖 NSH 宿主能力（Typography 的 copyable 需要 clipboard，Upload 的原生文件选择需要 picker）。按需在应用自身的 nsh.json 中启用：",
            "Some components use NSH host capabilities (clipboard for Typography copyable, picker for Upload). Enable them in your app's nsh.json as needed:",
          )}
          <CodeBlock
            language="JSON"
            code={`{
  "name": "my-app",
  "id": "com.example.myapp",
  "version": "1.0.0",
  "dependencies": {
    "nui": { "github": "yibird/nui", "version": "^0.0.1" }
  },
  "capabilities": {
    "clipboard": true,
    "picker": true
  }
}`}
          />

          {subHeading("4. 编写你的第一个页面", "4. Render your first component")}
          <CodeBlock
            language="TSX"
            code={`import { mount, signal } from "nsh";
import { App, Button, ConfigProvider, Space, message, zhCN } from "nui";

function MyApp() {
  const count = signal(0);
  return (
    <ConfigProvider locale={zhCN}>
      <App>
        <Space>
          <Button type="primary" onClick={() => {
            count.update((n) => n + 1);
            message.success(\`点击了 \${count()} 次\`);
          }}>
            点击计数: {count()}
          </Button>
        </Space>
      </App>
    </ConfigProvider>
  );
}

mount(MyApp);`}
          />

          {subHeading("5. 常用 CLI 命令", "5. CLI Commands")}
          <CodeBlock
            language="SH"
            code={`nsh dev                # 启动本地原生热更新窗口
nsh run --target web   # 启动浏览器预览
nsh check              # TypeScript 7 严格类型检查
nsh build              # 打包并编译为 QuickJS 字节码
nsh test               # 运行全部无头自动化测试
nsh update nui         # 升级 nui 至满足版本范围的最新 tag`}
          />

          <Card size="small" title={t("源码仓库本地开发提示", "Developing inside the nui repository")}>
            <Text style={{ fontSize: 13.5, lineHeight: 22, color: token().colorTextSecondary }}>
              {t(
                "如果你直接 clone 了 nui 仓库开发组件或文档站，根目录已预置 nsh.json（resolve.alias）与 tsconfig.json 路径映射，无需再手动执行 nsh add。",
                "When contributing directly inside a cloned nui repository, the root nsh.json (resolve.alias) and tsconfig.json path mappings are preconfigured — no nsh add step is needed.",
              )}
            </Text>
          </Card>
        </View>
      </If>

      <If when={sec() === "customize-theme"}>
        <View style={{ gap: 16 }}>
          {heading("定制主题", "Customize Theme")}
          {para(
            "nui 完整实现了 antdv-next 的三层 Design Token 体系：Seed Token（基础种子）、Map Token（梯度映射）与 Alias Token（语义别名）。通过 ConfigProvider 的 theme 属性即可在运行时实时切换品牌色、圆角、字号与明暗/紧凑算法。",
            "nui implements antdv-next's 3-tier Design Token system (Seed, Map, Alias). Pass a theme config to ConfigProvider to dynamically switch colors, radius, font sizes, and dark/compact algorithms at runtime.",
          )}

          <CodeBlock
            language="TSX"
            code={`import { ConfigProvider, theme } from "nui";

<ConfigProvider
  theme={{
    algorithm: [theme.darkAlgorithm, theme.compactAlgorithm],
    token: {
      colorPrimary: "#00b96b",
      borderRadius: 8,
      fontSize: 14,
    },
  }}
>
  <MyApp />
</ConfigProvider>`}
          />

          {subHeading("当前激活的核心 Token", "Active Core Tokens")}
          <Card>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              <Tag color="blue">{`colorPrimary: ${token().colorPrimary}`}</Tag>
              <Tag color="green">{`colorSuccess: ${token().colorSuccess}`}</Tag>
              <Tag color="orange">{`colorWarning: ${token().colorWarning}`}</Tag>
              <Tag color="red">{`colorError: ${token().colorError}`}</Tag>
              <Tag color="default">{`borderRadius: ${token().borderRadius}px`}</Tag>
              <Tag color="default">{`controlHeight: ${token().controlHeight}px`}</Tag>
              <Tag color="default">{`fontSize: ${token().fontSize}px`}</Tag>
              <Tag color="purple">{`isDark: ${String(Boolean(token().isDark))}`}</Tag>
              <Tag color="cyan">{`isCompact: ${String(Boolean(token().isCompact))}`}</Tag>
            </View>
          </Card>

          <Divider />
          <Text style={{ fontSize: 13.5, color: token().colorPrimary, cursor: "pointer" }} onPress={() => navigateTo({ kind: "themes" })}>
            {t("前往「主题工坊」体验更多预设 →", "Explore more presets in Theme Studio →")}
          </Text>
        </View>
      </If>

      <If when={sec() === "i18n"}>
        <View style={{ gap: 16 }}>
          {heading("国际化", "Internationalization")}
          {para(
            "nui 内置与 antdv-next 完全一致的 zhCN 与 enUS 语言包，覆盖 Pagination、DatePicker、TimePicker、Calendar、Table、Modal、Popconfirm、Tour、Transfer、Upload、Empty、QRCode、ColorPicker、Form 等所有内置文案。",
            "nui ships with zhCN and enUS locales matching antdv-next verbatim across Pagination, DatePicker, TimePicker, Calendar, Table, Modal, Popconfirm, Tour, Transfer, Upload, Empty, QRCode, ColorPicker, and Form.",
          )}
          <CodeBlock
            language="TSX"
            code={`import { ConfigProvider, zhCN, enUS } from "nui";

<ConfigProvider locale={zhCN}>
  <MyApp />
</ConfigProvider>`}
          />
        </View>
      </If>

      <If when={sec() === "semantic-dom"}>
        <View style={{ gap: 16 }}>
          {heading("语义化 DOM (classes / styles)", "Semantic DOM (classes / styles)")}
          {para(
            "遵循 antdv-next v6 规范，nui 各组件统一支持 classes 和 styles 语义化属性（支持静态对象或 ({ props }) => ... 动态函数），让你精准定制组件内部每个结构层级的样式，无需依赖脆弱的 CSS 选择器。",
            "Following antdv-next conventions, nui components expose semantic classes and styles props (plain object or function receiving { props }) to style every internal region cleanly without DOM selector hacks.",
          )}
          <CodeBlock
            language="TSX"
            code={`<Card
  title="语义化卡片"
  styles={{
    header: { backgroundColor: "#e6f4ff" },
    body: { padding: 20 },
  }}
>
  精确控制每一个语义区域样式。
</Card>`}
          />
        </View>
      </If>

      <If when={sec() === "changelog"}>
        <View style={{ gap: 16 }}>
          {heading("更新日志", "Changelog")}
          <Timeline
            items={[
              {
                color: "green",
                title: "antdv-next v1.9.0 Parity — 2026-12-28",
                content: t(
                  "完成 71 个组件亮色/暗色/紧凑模式精修：统一 zIndexPopupBase 层级令牌、token().motion === false 动效守卫、disabled 覆盖语义，对齐 Form 设值清校验与 useInjectFormItemContext、Tag/Modal/Drawer/Notification 全局 closable 及 Popconfirm 空文案回退。",
                  "Completed Light/Dark/Compact parity polish across 71/71 components: tokenized zIndexPopupBase, token().motion === false guards, disabled override semantics, Form setFieldValue validation clearing & useInjectFormItemContext, global closable inheritance (Tag/Modal/Drawer/Notification), and Popconfirm empty label fallback.",
                ),
              },
              {
                color: "green",
                title: "v0.0.1 — 2026-12-25",
                content: t(
                  "首个正式版本发布：100% 复刻 antdv-next v1.8.7 全部 70 个组件及 Icon（共 71 个），内置完整 Design Token 引擎、中英双语语言包、纯 TS ISO QRCode 编码器与交互式文档站。",
                  "Initial release with 100% antdv-next v1.8.7 parity (70 components + Icon = 71), full Design Token engine, zh_CN/en_US locales, pure-TS ISO QRCode encoder, and interactive docs site.",
                ),
              },
              {
                color: "blue",
                title: "Architecture",
                content: t(
                  "全面适配 NSH 0.9.0 细粒度 Signal 响应式、12 方位 Overlay 定位与 Canvas 硬件加速绘制。",
                  "Engineered natively on NSH 0.9.0 fine-grained signals, 12-placement Overlay positioning, and Canvas rendering.",
                ),
              },
            ]}
          />
        </View>
      </If>
    </Scroll>
      )}
    </Each>
  );
}
