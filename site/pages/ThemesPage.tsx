import { Scroll, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import {
  Badge,
  Button,
  Card,
  Col,
  ColorPicker,
  Divider,
  Progress,
  Row,
  Segmented,
  Slider,
  Space,
  Switch,
  Tag,
  useToken,
  type SizeType,
} from "nui";
import { CodeBlock } from "../components/CodeBlock";
import {
  THEME_PRESETS,
  activePresetId,
  applyPreset,
  borderRadius,
  componentSize,
  fontSize,
  isCompact,
  isDark,
  isRtl,
  primaryColor,
  t,
  toggleDark,
} from "../state";

export function ThemesPage() {
  const { token } = useToken();

  const exportedCode = () => {
    const algos = [isDark() ? "theme.darkAlgorithm" : "theme.defaultAlgorithm"];
    if (isCompact()) algos.push("theme.compactAlgorithm");
    const sizeLine = componentSize() ? `\n  componentSize="${componentSize()}"` : "";
    return `<ConfigProvider
  direction="${isRtl() ? "rtl" : "ltr"}"${sizeLine}
  theme={{
    algorithm: [${algos.join(", ")}],
    token: {
      colorPrimary: "${primaryColor()}",
      borderRadius: ${borderRadius()},
      fontSize: ${fontSize()},
    },
  }}
>
  <App />
</ConfigProvider>`;
  };

  return (
    <Scroll style={{ flex: 1 }} contentStyle={{ paddingHorizontal: 40, paddingVertical: 32, gap: 24, maxWidth: 1080 }}>
      <View style={{ gap: 8 }}>
        <Text role="header" accessibilityLevel={1} style={{ fontSize: 30, fontWeight: "700", color: token().colorTextHeading }}>
          {t("主题定制工坊", "Theme Studio")}
        </Text>
        <Text style={{ fontSize: 14, color: token().colorTextSecondary }}>
          {t(
            "实时调整 Design Token，并导出可直接粘贴至项目的 ConfigProvider 配置。",
            "Customize Design Tokens live and export ready-to-use ConfigProvider code.",
          )}
        </Text>
      </View>

      <Row gutter={[16, 16]} align="stretch">
        <Each of={THEME_PRESETS} key={(p) => p.id}>
          {(preset) => {
            const active = () => activePresetId() === preset().id;
            return (
              <Col span={8}>
                <BaseButton onPress={() => applyPreset(preset())} style={{ width: "100%", height: "100%", cursor: "pointer" }}>
                  <Card
                    hoverable
                    size="small"
                    style={{
                      width: "100%",
                      height: "100%",
                      borderColor: active() ? preset().primary : token().colorBorderSecondary,
                      borderWidth: active() ? 2 : 1,
                    }}
                  >
                    <View style={{ gap: 8 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                          <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: preset().primary }} />
                          <Text style={{ fontSize: 14.5, fontWeight: "600", color: token().colorTextHeading }}>
                            {t(preset().name.zh, preset().name.en)}
                          </Text>
                        </View>
                        <If when={active()}>
                          <Badge status="processing" text={t("使用中", "Active")} />
                        </If>
                      </View>
                      <Text style={{ fontSize: 12.5, color: token().colorTextSecondary }}>
                        {t(preset().description.zh, preset().description.en)}
                      </Text>
                    </View>
                  </Card>
                </BaseButton>
              </Col>
            );
          }}
        </Each>
      </Row>

      <Row gutter={[16, 16]} align="stretch">
        <Col span={12}>
          <Card title={t("变量调节面板", "Token Controls")} style={{ height: "100%" }}>
            <View style={{ gap: 18 }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <Text style={{ fontSize: 13.5, color: token().colorText }}>
                  {t("品牌主色 colorPrimary", "colorPrimary")}
                </Text>
                <ColorPicker
                  value={primaryColor()}
                  showText
                  disabledAlpha
                  onChange={(_c, css) => {
                    activePresetId.set("custom");
                    primaryColor.set(css);
                  }}
                />
              </View>

              <View style={{ gap: 6 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ fontSize: 13.5, color: token().colorText }}>
                    {t("圆角大小 (borderRadius)", "Border Radius")}
                  </Text>
                  <Tag color="blue">{`${borderRadius()}px`}</Tag>
                </View>
                <Slider
                  min={0}
                  max={20}
                  value={borderRadius()}
                  onChange={(v) => {
                    activePresetId.set("custom");
                    borderRadius.set(typeof v === "number" ? v : v[0]);
                  }}
                />
              </View>

              <View style={{ gap: 6 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ fontSize: 13.5, color: token().colorText }}>
                    {t("基础字号 (fontSize)", "Font Size")}
                  </Text>
                  <Tag color="blue">{`${fontSize()}px`}</Tag>
                </View>
                <Slider
                  min={12}
                  max={18}
                  value={fontSize()}
                  onChange={(v) => {
                    activePresetId.set("custom");
                    fontSize.set(typeof v === "number" ? v : v[0]);
                  }}
                />
              </View>

              <View style={{ gap: 8 }}>
                <Text style={{ fontSize: 13.5, color: token().colorText }}>
                  {t("组件尺寸 (componentSize)", "Component Size")}
                </Text>
                <Segmented
                  block
                  value={componentSize() ?? "middle"}
                  options={[
                    { label: t("小", "Small"), value: "small" },
                    { label: t("中", "Middle"), value: "middle" },
                    { label: t("大", "Large"), value: "large" },
                  ]}
                  onChange={(v) => {
                    activePresetId.set("custom");
                    componentSize.set(v as SizeType);
                  }}
                />
              </View>

              <Divider style={{ marginVertical: 4 }} />

              <Space wrap size="large">
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text style={{ fontSize: 13, color: token().colorText }}>
                    {t("暗黑模式", "Dark")}
                  </Text>
                  <Switch
                    checked={isDark()}
                    onChange={(v) => {
                      activePresetId.set("custom");
                      toggleDark(Boolean(v));
                    }}
                  />
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text style={{ fontSize: 13, color: token().colorText }}>
                    {t("紧凑模式", "Compact")}
                  </Text>
                  <Switch
                    checked={isCompact()}
                    onChange={(v) => {
                      activePresetId.set("custom");
                      isCompact.set(Boolean(v));
                    }}
                  />
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text style={{ fontSize: 13, color: token().colorText }}>
                    {t("从右向左 (RTL)", "RTL")}
                  </Text>
                  <Switch
                    checked={isRtl()}
                    onChange={(v) => {
                      activePresetId.set("custom");
                      isRtl.set(Boolean(v));
                    }}
                  />
                </View>
              </Space>
            </View>
          </Card>
        </Col>

        <Col span={12}>
          <Card title={t("实时预览", "Live Preview")} style={{ height: "100%" }}>
            <View style={{ gap: 16 }}>
              <Space wrap size="small">
                <Button type="primary">{t("主按钮", "Primary")}</Button>
                <Button>{t("次按钮", "Default")}</Button>
                <Button type="dashed">{t("虚线", "Dashed")}</Button>
                <Button danger>{t("危险", "Danger")}</Button>
              </Space>
              <Progress percent={78} strokeColor={token().colorPrimary} />
              <Space wrap size="small">
                <Tag color="blue">{token().colorPrimary}</Tag>
                <Tag color="success">{token().colorSuccess}</Tag>
                <Tag color="warning">{token().colorWarning}</Tag>
                <Tag color="error">{token().colorError}</Tag>
              </Space>
              <CodeBlock code={exportedCode()} language="TSX" />
            </View>
          </Card>
        </Col>
      </Row>
    </Scroll>
  );
}
