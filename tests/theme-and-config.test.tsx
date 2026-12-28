import { mount, signal, Text, View } from "nsh";
import { expect, test } from "nsh/test";
import {
  AggregationColor,
  ConfigProvider,
  Icon,
  Watermark,
  compactAlgorithm,
  darkAlgorithm,
  defaultAlgorithm,
  defaultPrefixCls,
  enUS,
  generatePalette,
  generateQRMatrix,
  getDesignToken,
  globalConfig,
  theme,
  useConfig,
  useToken,
  zhCN,
} from "nui";

// Export a minimal test harness? Wait: nsh/test open() takes a file path.
// Let's test pure TS logic directly and also verify rendering via a small scratch app!
test("theme seed, palettes, dark and compact algorithms match antdv-next", () => {
  const light = getDesignToken();
  expect(light.colorPrimary).toBe("#1677ff");
  expect(light.controlHeight).toBe(32);
  expect(light.borderRadius).toBe(6);
  expect(light.fontSize).toBe(14);
  expect(light.colorBgContainer).toBe("#ffffff");

  const dark = getDesignToken({ algorithm: darkAlgorithm });
  expect(dark.isDark).toBe(true);
  expect(dark.colorBgLayout).toBe("#000000");

  const compact = getDesignToken({ algorithm: [defaultAlgorithm, compactAlgorithm] });
  expect(compact.isCompact).toBe(true);
  expect(compact.controlHeight).toBe(28);
  expect(compact.fontSize).toBe(12);

  const custom = getDesignToken({ token: { colorPrimary: "#00b96b", borderRadius: 10 } });
  expect(custom.colorPrimary).toBe("#00b96b");
  expect(custom.borderRadius).toBe(10);

  // Composite alpha colorSplit & tertiary shadow match antdv-next v1.8.7
  expect(light.colorSplit).toBe("rgba(5, 5, 5, 0.06)");
  expect(light.boxShadowTertiary).toBe(
    "0 1px 2px 0 rgba(0, 0, 0, 0.05), 0 1px 6px -1px rgba(0, 0, 0, 0.03), 0 2px 4px 0 rgba(0, 0, 0, 0.03)",
  );
  expect(dark.colorPrimaryBg).toBe("#15325b");
  expect(compact.controlInteractiveSize).toBe(14);
  expect(compact.controlHeightSM).toBe(21);
  expect(compact.controlHeightLG).toBe(35);

  // Derived dark/compact seed values are NOT overwritten by raw seed keys in config.token
  const darkWithSeed = getDesignToken({
    algorithm: darkAlgorithm,
    token: { colorPrimary: "#1677ff" },
  });
  expect(darkWithSeed.colorPrimary).not.toBe("#1677ff");
  const compactWithSeed = getDesignToken({
    algorithm: [defaultAlgorithm, compactAlgorithm],
    token: { fontSize: 14, controlHeight: 32 },
  });
  expect(compactWithSeed.fontSize).toBe(12);
  expect(compactWithSeed.controlHeight).toBe(28);

  const palette = generatePalette("#1677ff");
  expect(palette.length).toBe(10);
  expect(palette[5].toLowerCase()).toBe("#1677ff");

  expect(theme.defaultSeed.colorSuccess).toBe("#52c41a");
});

test("AggregationColor, locales, and QR matrix encoder work accurately", () => {
  const c = new AggregationColor("#1677ff");
  expect(c.toHexString()).toBe("#1677ff");
  expect(c.toRgb().r).toBe(22);
  expect(c.setAlpha(0.5).toRgbString()).toContain("0.5");

  const g = new AggregationColor("linear-gradient(90deg, #1677ff 0%, #52c41a 100%)");
  expect(g.isGradient()).toBe(true);
  expect(g.getColors().length).toBe(2);

  expect(zhCN.Modal.okText).toBe("确定");
  expect(enUS.Modal.okText).toBe("OK");
  expect(zhCN.Pagination.items_per_page).toBe("条/页");
  expect(enUS.Empty.description).toBe("No data");

  expect(defaultPrefixCls).toBe("n");
  expect(globalConfig().getPrefixCls("btn")).toBe("n-btn");
  expect(globalConfig().getPrefixCls("btn", "custom-btn")).toBe("custom-btn");

  const matrix = generateQRMatrix("https://nsh.dev", "M");
  expect(matrix.length).toBeGreaterThanOrEqual(21);
  expect(matrix[0].length).toBe(matrix.length);
  // Top-left finder corners are dark
  expect(matrix[0][0]).toBe(true);
  expect(matrix[0][6]).toBe(true);
  expect(matrix[6][0]).toBe(true);
});

// Keep imported JSX symbols referenced so check verifies compilation cleanly
export function _FoundationSmoke() {
  const primary = signal("#1677ff");
  function Inner() {
    const { token } = useToken();
    const cfg = useConfig();
    return (
      <View>
        <Text>{token().colorPrimary}</Text>
        <Text>{cfg.locale().Modal.okText}</Text>
        <Icon name="check-circle-filled" size={20} color="#52c41a" />
      </View>
    );
  }
  return (
    <ConfigProvider locale={zhCN} theme={{ token: { colorPrimary: primary() } }}>
      <Watermark content="nui">
        <Inner />
      </Watermark>
    </ConfigProvider>
  );
}
void mount;
