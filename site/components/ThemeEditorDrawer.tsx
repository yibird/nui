import { Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import {
  Button,
  ColorPicker,
  Divider,
  Drawer,
  Segmented,
  Slider,
  Switch,
  Tag,
  useToken,
  type SizeType,
} from "nui";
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
  resetTheme,
  t,
  themeDrawerOpen,
  toggleDark,
} from "../state";
import { CodeBlock } from "./CodeBlock";

export function ThemeEditorDrawer() {
  const { token } = useToken();

  const generatedSnippet = () => {
    const algos: string[] = [isDark() ? "theme.darkAlgorithm" : "theme.defaultAlgorithm"];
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
    <Drawer
      open={themeDrawerOpen()}
      title={t("实时主题编辑器", "Live Theme Editor")}
      width={380}
      placement={isRtl() ? "left" : "right"}
      onClose={() => themeDrawerOpen.set(false)}
      extra={
        <Button
          size="small"
          onPress={resetTheme}
        >
          {t("重置", "Reset")}
        </Button>
      }
    >
      <View style={{ gap: 20 }}>
        {/* Preset swatches */}
        <View style={{ gap: 10 }}>
          <Text style={{ fontSize: 13.5, fontWeight: "600", color: token().colorTextHeading }}>
            {t("主题预设", "Theme Presets")}
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            <Each of={THEME_PRESETS} key={(p) => p.id}>
              {(p) => {
                const active = () => activePresetId() === p().id;
                return (
                  <BaseButton
                    onPress={() => applyPreset(p())}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: token().borderRadius,
                      borderWidth: 1,
                      borderColor: active() ? p().primary : token().colorBorder,
                      backgroundColor: active() ? token().colorPrimaryBg : token().colorBgContainer,
                      cursor: "pointer",
                    }}
                  >
                    <View
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 6,
                        backgroundColor: p().primary,
                      }}
                    />
                    <Text style={{ fontSize: 12.5, color: token().colorText }}>
                      {t(p().name.zh, p().name.en)}
                    </Text>
                  </BaseButton>
                );
              }}
            </Each>
          </View>
        </View>

        <Divider style={{ marginVertical: 4 }} />

        {/* Brand color */}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 13.5, fontWeight: "500", color: token().colorText }}>
            {t("品牌主色 (colorPrimary)", "Primary Color")}
          </Text>
          <ColorPicker
            value={primaryColor()}
            showText
            disabledAlpha
            placement={isRtl() ? "bottomLeft" : "bottomRight"}
            onChange={(_c, css) => {
              activePresetId.set("custom");
              primaryColor.set(css);
            }}
          />
        </View>

        {/* Border radius */}
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ fontSize: 13.5, fontWeight: "500", color: token().colorText }}>
              {t("圆角大小 (borderRadius)", "Border Radius")}
            </Text>
            <Tag color="blue">{`${borderRadius()}px`}</Tag>
          </View>
          <Slider
            min={0}
            max={20}
            value={borderRadius()}
            onChange={(val) => {
              activePresetId.set("custom");
              borderRadius.set(typeof val === "number" ? val : val[0]);
            }}
          />
        </View>

        {/* Font size */}
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ fontSize: 13.5, fontWeight: "500", color: token().colorText }}>
              {t("基础字号 (fontSize)", "Font Size")}
            </Text>
            <Tag color="blue">{`${fontSize()}px`}</Tag>
          </View>
          <Slider
            min={12}
            max={18}
            value={fontSize()}
            onChange={(val) => {
              activePresetId.set("custom");
              fontSize.set(typeof val === "number" ? val : val[0]);
            }}
          />
        </View>

        {/* Component size */}
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 13.5, fontWeight: "500", color: token().colorText }}>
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
            onChange={(val) => {
              activePresetId.set("custom");
              componentSize.set(val as SizeType);
            }}
          />
        </View>

        <Divider style={{ marginVertical: 4 }} />

        {/* Modes */}
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ fontSize: 13.5, color: token().colorText }}>
              {t("暗黑模式 (darkAlgorithm)", "Dark Algorithm")}
            </Text>
            <Switch
              checked={isDark()}
              onChange={(checked) => {
                activePresetId.set("custom");
                toggleDark(Boolean(checked));
              }}
            />
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ fontSize: 13.5, color: token().colorText }}>
              {t("紧凑模式 (compactAlgorithm)", "Compact Algorithm")}
            </Text>
            <Switch
              checked={isCompact()}
              onChange={(checked) => {
                activePresetId.set("custom");
                isCompact.set(Boolean(checked));
              }}
            />
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ fontSize: 13.5, color: token().colorText }}>
              {t("从右向左 (RTL)", "Right-to-Left (RTL)")}
            </Text>
            <Switch
              checked={isRtl()}
              onChange={(checked) => {
                activePresetId.set("custom");
                isRtl.set(Boolean(checked));
              }}
            />
          </View>
        </View>

        <Divider style={{ marginVertical: 4 }} />

        {/* Exported config code */}
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 13.5, fontWeight: "600", color: token().colorTextHeading }}>
            {t("导出配置代码", "Export Theme Config")}
          </Text>
          <CodeBlock code={generatedSnippet()} language="TSX" />
        </View>
      </View>
    </Drawer>
  );
}
