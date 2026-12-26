import { Scroll, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import {
  BorderBeam,
  Button,
  Card,
  Col,
  Divider,
  Icon,
  Progress,
  Row,
  Segmented,
  Space,
  Statistic,
  Switch,
  Table,
  Tag,
  useToken,
  type TableColumnsType,
} from "nui";
import {
  THEME_PRESETS,
  activePresetId,
  applyPreset,
  navigateTo,
  t,
  themeDrawerOpen,
} from "../state";

export function HomePage() {
  const { token } = useToken();
  const sampleTab = signal("tokens");
  const sampleSwitch = signal(true);

  const sampleColumns = (): TableColumnsType<Record<string, unknown>> => [
    { title: t("组件", "Component"), dataIndex: "name", key: "name" },
    {
      title: t("状态", "Status"),
      dataIndex: "status",
      key: "status",
      render: (val) => (
        <Tag color={val === "100%" ? "success" : "processing"}>{String(val)}</Tag>
      ),
    },
    { title: t("平台", "Targets"), dataIndex: "targets", key: "targets" },
  ];

  const sampleRows = [
    { key: "1", name: "Button / Form / Table", status: "100%", targets: "Native + Web + TUI" },
    { key: "2", name: "DatePicker / ColorPicker", status: "100%", targets: "Native + Web + GPUI" },
    { key: "3", name: "QRCode / BorderBeam", status: "100%", targets: "NSH Canvas" },
  ];

  const features = [
    {
      icon: "rocket" as const,
      title: { zh: "百分百 API 复刻", en: "100% Antdv Next Parity" },
      desc: {
        zh: "完整复刻 antdv-next v1.8.7 全部 70 个组件及 Icon，统一语义化 classes / styles 与国际化语言包。",
        en: "Faithfully mirrors all 70 antdv-next v1.8.7 components plus Icon, semantic props, and locales.",
      },
    },
    {
      icon: "bg-colors" as const,
      title: { zh: "Design Token 驱动", en: "Design Token Engine" },
      desc: {
        zh: "内置 10 阶 HSV 调色板、default / dark / compact 可组合算法，支持运行时无缝换肤。",
        en: "Built-in 10-step HSV palette generator and composable default, dark, and compact algorithms.",
      },
    },
    {
      icon: "thunderbolt" as const,
      title: { zh: "NSH 原生性能", en: "Native Shell Performance" },
      desc: {
        zh: "基于 NSH 细粒度 Signal 响应式与零 DOM 原生渲染，一套 TSX 代码直通 Windows / macOS / Linux / Web / 终端。",
        en: "Zero-DOM fine-grained signals compiling one TSX codebase to native desktop, mobile, Web, and TUI.",
      },
    },
    {
      icon: "code" as const,
      title: { zh: "严谨 TypeScript 类型", en: "Strict TypeScript 7" },
      desc: {
        zh: "全量导出完整 Props、Events、Methods 与 Token 类型定义，通过 nsh check 严格模式零错误验证。",
        en: "Complete strict TypeScript definitions verified with zero errors via nsh check.",
      },
    },
  ];

  return (
    <Scroll style={{ flex: 1, backgroundColor: token().colorBgLayout }} contentStyle={{ paddingBottom: 64 }}>
      {/* Hero Banner */}
      <View
        style={{
          paddingTop: 64,
          paddingBottom: 56,
          paddingHorizontal: 32,
          alignItems: "center",
          backgroundImage: token().isDark
            ? `linear-gradient(180deg, ${token().colorPrimaryBg} 0%, ${token().colorBgLayout} 100%)`
            : `linear-gradient(180deg, ${token().colorPrimaryBg} 0%, ${token().colorBgContainer} 100%)`,
          borderBottomWidth: token().lineWidth,
          borderColor: token().colorBorderSecondary,
        }}
      >
        <View style={{ maxWidth: 1120, width: "100%", alignItems: "center", gap: 20 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <Tag color="blue" variant="filled">
              {t("基于 NSH 0.9.0 · 对标 antdv-next v1.8.7", "Built on NSH 0.9.0 · antdv-next v1.8.7 Parity")}
            </Tag>
            <Tag color="blue" variant="solid">
              {t("v1.0.0 · 71 个组件", "v1.0.0 · 71 Components")}
            </Tag>
          </View>

          <Text
            role="header"
            accessibilityLevel={1}
            style={{
              fontSize: 48,
              fontWeight: "800",
              textAlign: "center",
              color: token().colorTextHeading,
              letterSpacing: -1,
              lineHeight: 58,
            }}
          >
            {t("nui — Native Shell 企业级组件库", "nui — Ant Design for NSH")}
          </Text>

          <Text
            style={{
              fontSize: 17,
              lineHeight: 28,
              textAlign: "center",
              color: token().colorTextSecondary,
              maxWidth: 720,
            }}
          >
            {t(
              "参考 antdv-next 打造的高质量 NSH 原生 UI 组件库。提供 71 个全功能跨平台组件、完整 Design Token 主题引擎、中英双语国际化与交互式文档。",
              "An enterprise-class UI component library for Native Shell (NSH) with 100% antdv-next parity: 71 components, Design Token theming, i18n, and interactive docs.",
            )}
          </Text>

          <Space size="middle" wrap style={{ marginTop: 8 }}>
            <Button
              type="primary"
              size="large"
              icon={<Icon name="rocket" size={16} color="#ffffff" />}
              onPress={() => navigateTo({ kind: "docs", section: "getting-started" })}
            >
              {t("开始使用", "Get Started")}
            </Button>
            <Button
              size="large"
              icon={<Icon name="appstore" size={16} color={token().colorText} />}
              onPress={() => navigateTo({ kind: "overview" })}
            >
              {t("浏览全部组件 (71)", "Browse Components (71)")}
            </Button>
            <Button
              size="large"
              variant="filled"
              color="primary"
              icon={<Icon name="bg-colors" size={16} color={token().colorPrimary} />}
              onPress={() => themeDrawerOpen.set(true)}
            >
              {t("主题编辑器", "Theme Editor")}
            </Button>
          </Space>

          {/* Live Interactive Showcase Card with BorderBeam */}
          <View style={{ width: "100%", maxWidth: 960, marginTop: 28 }}>
            <BorderBeam duration={7} size={140} lineWidth={2} color={[
              { color: token().colorPrimary, percent: 0 },
              { color: "#36cfc9", percent: 50 },
              { color: "#722ed1", percent: 100 },
            ]}>
              <Card
                title={t("实时主题预览工作台", "Live Theme Showcase")}
                extra={
                  <Space size="small">
                    <Switch
                      checked={sampleSwitch()}
                      checkedChildren="ON"
                      unCheckedChildren="OFF"
                      onChange={(v) => sampleSwitch.set(Boolean(v))}
                    />
                    <Tag color="success">{t("已就绪", "Ready")}</Tag>
                  </Space>
                }
                style={{ width: "100%" }}
              >
                <View style={{ gap: 18 }}>
                  <Row gutter={[16, 16]}>
                    <Col span={8}>
                      <Statistic
                        title={t("组件覆盖", "Components")}
                        value={71}
                        suffix="/ 71"
                        prefix={<Icon name="check-circle-filled" size={18} color={token().colorSuccess} />}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title={t("内置图标", "SVG Icons")}
                        value={150}
                        suffix="+"
                        prefix={<Icon name="star-filled" size={18} color={token().colorWarning} />}
                      />
                    </Col>
                    <Col span={8}>
                      <View style={{ gap: 6 }}>
                        <Text style={{ fontSize: 13, color: token().colorTextSecondary }}>
                          {t("复刻完成度", "Parity Progress")}
                        </Text>
                        <Progress percent={100} strokeColor={token().colorPrimary} />
                      </View>
                    </Col>
                  </Row>

                  <Segmented
                    block
                    value={sampleTab()}
                    options={[
                      { label: t("设计令牌", "Design Tokens"), value: "tokens" },
                      { label: t("原生组件", "Native Controls"), value: "controls" },
                      { label: t("数据表格", "Data Table"), value: "table" },
                    ]}
                    onChange={(v) => sampleTab.set(String(v))}
                  />

                  <If when={sampleTab() === "tokens"}>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                      <Button type="primary">Primary</Button>
                      <Button>Default</Button>
                      <Button type="dashed">Dashed</Button>
                      <Button danger>Danger</Button>
                      <Button type="primary" variant="filled">Filled</Button>
                      <Button type="link">Link</Button>
                      <Tag color="blue">colorPrimary</Tag>
                      <Tag color="green">colorSuccess</Tag>
                      <Tag color="orange">colorWarning</Tag>
                      <Tag color="red">colorError</Tag>
                    </View>
                  </If>

                  <If when={sampleTab() === "controls"}>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
                      <Progress type="circle" percent={75} size={64} strokeColor={token().colorPrimary} />
                      <Progress type="dashboard" percent={92} size={64} strokeColor={token().colorSuccess} />
                      <View style={{ flex: 1, minWidth: 200, gap: 6 }}>
                        <Text style={{ fontSize: 13, color: token().colorText }}>
                          {t(
                            "点击下方主题预设或右上角「定制」，全站 71 个组件即时响应！",
                            "Click any preset below or the Theme button to re-skin all 71 components live!",
                          )}
                        </Text>
                        <Progress percent={sampleSwitch() ? 86 : 42} status="active" />
                      </View>
                    </View>
                  </If>

                  <If when={sampleTab() === "table"}>
                    <Table columns={sampleColumns()} dataSource={sampleRows} pagination={false} size="small" bordered />
                  </If>
                </View>
              </Card>
            </BorderBeam>
          </View>
        </View>
      </View>

      {/* Core Features */}
      <View style={{ maxWidth: 1120, width: "100%", alignSelf: "center", paddingHorizontal: 32, paddingTop: 52, gap: 28 }}>
        <View style={{ alignItems: "center", gap: 6 }}>
          <Text role="header" accessibilityLevel={2} style={{ fontSize: 28, fontWeight: "700", color: token().colorTextHeading }}>
            {t("核心特性", "Core Features")}
          </Text>
          <Text style={{ fontSize: 14, color: token().colorTextSecondary }}>
            {t("专为 Native Shell 打造的企业级研发体验", "Engineered for enterprise Native Shell development")}
          </Text>
        </View>

        <Row gutter={[16, 16]} align="stretch">
          <Each of={features} key={(f) => f.icon}>
            {(feat) => (
              <Col span={12}>
                <Card hoverable style={{ height: "100%" }}>
                  <View style={{ gap: 10 }}>
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: token().borderRadiusLG,
                        backgroundColor: token().colorPrimaryBg,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon name={feat().icon} size={20} color={token().colorPrimary} />
                    </View>
                    <Text style={{ fontSize: 16, fontWeight: "600", color: token().colorTextHeading }}>
                      {t(feat().title.zh, feat().title.en)}
                    </Text>
                    <Text style={{ fontSize: 13.5, lineHeight: 22, color: token().colorTextSecondary }}>
                      {t(feat().desc.zh, feat().desc.en)}
                    </Text>
                  </View>
                </Card>
              </Col>
            )}
          </Each>
        </Row>

        <Divider />

        {/* Clickable Theme Preset Gallery */}
        <View style={{ alignItems: "center", gap: 6 }}>
          <Text role="header" accessibilityLevel={2} style={{ fontSize: 28, fontWeight: "700", color: token().colorTextHeading }}>
            {t("一键切换主题预设", "Interactive Theme Presets")}
          </Text>
          <Text style={{ fontSize: 14, color: token().colorTextSecondary }}>
            {t("点击任意卡片即可实时应用至整个文档站", "Click any card to apply its Design Tokens across the site")}
          </Text>
        </View>

        <Row gutter={[16, 16]} align="stretch">
          <Each of={THEME_PRESETS} key={(p) => p.id}>
            {(preset) => {
              const active = () => activePresetId() === preset().id;
              return (
                <Col span={8}>
                  <BaseButton
                    onPress={() => applyPreset(preset())}
                    style={{ width: "100%", height: "100%", cursor: "pointer" }}
                  >
                    <Card
                      hoverable
                      style={{
                        width: "100%",
                        height: "100%",
                        borderColor: active() ? preset().primary : token().colorBorderSecondary,
                        borderWidth: active() ? 2 : 1,
                      }}
                    >
                      <View style={{ gap: 10 }}>
                        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                            <View
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: 10,
                                backgroundColor: preset().primary,
                              }}
                            />
                            <Text style={{ fontSize: 15, fontWeight: "600", color: token().colorTextHeading }}>
                              {t(preset().name.zh, preset().name.en)}
                            </Text>
                          </View>
                          <If when={active()}>
                            <Tag color="blue">{t("当前", "Active")}</Tag>
                          </If>
                        </View>
                        <Text style={{ fontSize: 12.5, lineHeight: 20, color: token().colorTextSecondary }}>
                          {t(preset().description.zh, preset().description.en)}
                        </Text>
                        <View style={{ flexDirection: "row", gap: 6 }}>
                          <Tag color="default">{`R: ${preset().borderRadius}px`}</Tag>
                          <If when={preset().dark}>
                            <Tag color="purple">Dark</Tag>
                          </If>
                          <If when={preset().compact}>
                            <Tag color="cyan">Compact</Tag>
                          </If>
                        </View>
                      </View>
                    </Card>
                  </BaseButton>
                </Col>
              );
            }}
          </Each>
        </Row>
      </View>
    </Scroll>
  );
}
