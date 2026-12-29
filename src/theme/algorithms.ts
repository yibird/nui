import {
  PRESET_COLORS,
  type ColorPalettes,
  type MapToken,
  type MappingAlgorithm,
  type SeedToken,
} from "./interface";
import { darkenHex, generatePalette, getAlphaColor, mixColors } from "./palette";
import { defaultPresetColors } from "./seed";

function genRadius(radiusBase: number) {
  let radiusLG = radiusBase;
  let radiusSM = radiusBase;
  let radiusXS = radiusBase;
  let radiusOuter = radiusBase;

  if (radiusBase < 6 && radiusBase >= 5) radiusLG = radiusBase + 1;
  else if (radiusBase < 16 && radiusBase >= 6) radiusLG = radiusBase + 2;
  else if (radiusBase >= 16) radiusLG = 16;

  if (radiusBase < 7 && radiusBase >= 5) radiusSM = 4;
  else if (radiusBase < 8 && radiusBase >= 7) radiusSM = 5;
  else if (radiusBase < 14 && radiusBase >= 8) radiusSM = 6;
  else if (radiusBase < 16 && radiusBase >= 14) radiusSM = 7;
  else if (radiusBase >= 16) radiusSM = 8;

  if (radiusBase < 6 && radiusBase >= 2) radiusXS = 1;
  else if (radiusBase >= 6) radiusXS = 2;

  if (radiusBase > 4 && radiusBase < 8) radiusOuter = 4;
  else if (radiusBase >= 8) radiusOuter = 6;

  return {
    borderRadius: radiusBase,
    borderRadiusXS: radiusXS,
    borderRadiusSM: radiusSM,
    borderRadiusLG: radiusLG,
    borderRadiusOuter: radiusOuter,
  };
}

function getFontSizes(base: number): Array<{ size: number; lineHeight: number }> {
  const fontSizes = Array.from({ length: 10 }, (_, index) => {
    const i = index - 1;
    const baseSize = base * Math.pow(Math.E, i / 5);
    const intSize = index > 1 ? Math.floor(baseSize) : Math.ceil(baseSize);
    return Math.floor(intSize / 2) * 2;
  });
  fontSizes[1] = base;
  return fontSizes.map((size) => ({
    size,
    lineHeight: (size + 8) / size,
  }));
}

function genFontMapToken(fontSize: number) {
  const pairs = getFontSizes(fontSize);
  const sizes = pairs.map((p) => p.size);
  const lhs = pairs.map((p) => p.lineHeight);
  return {
    fontSizeSM: sizes[0],
    fontSize: sizes[1],
    fontSizeLG: sizes[2],
    fontSizeXL: sizes[3],
    fontSizeHeading1: sizes[6],
    fontSizeHeading2: sizes[5],
    fontSizeHeading3: sizes[4],
    fontSizeHeading4: sizes[3],
    fontSizeHeading5: sizes[2],
    lineHeight: lhs[1],
    lineHeightLG: lhs[2],
    lineHeightSM: lhs[0],
    fontHeight: Math.round(lhs[1] * sizes[1]),
    fontHeightLG: Math.round(lhs[2] * sizes[2]),
    fontHeightSM: Math.round(lhs[0] * sizes[0]),
    lineHeightHeading1: lhs[6],
    lineHeightHeading2: lhs[5],
    lineHeightHeading3: lhs[4],
    lineHeightHeading4: lhs[3],
    lineHeightHeading5: lhs[2],
  };
}

function genSizeMapToken(token: SeedToken) {
  const { sizeUnit, sizeStep } = token;
  return {
    sizeXXL: sizeUnit * (sizeStep + 8),
    sizeXL: sizeUnit * (sizeStep + 4),
    sizeLG: sizeUnit * (sizeStep + 2),
    sizeMD: sizeUnit * (sizeStep + 1),
    sizeMS: sizeUnit * sizeStep,
    size: sizeUnit * sizeStep,
    sizeSM: sizeUnit * (sizeStep - 1),
    sizeXS: sizeUnit * (sizeStep - 2),
    sizeXXS: sizeUnit * (sizeStep - 3),
  };
}

function genCompactSizeMapToken(token: SeedToken) {
  const { sizeUnit, sizeStep } = token;
  const compactStep = sizeStep - 2;
  return {
    sizeXXL: sizeUnit * (compactStep + 10),
    sizeXL: sizeUnit * (compactStep + 6),
    sizeLG: sizeUnit * (compactStep + 2),
    sizeMD: sizeUnit * (compactStep + 2),
    sizeMS: sizeUnit * (compactStep + 1),
    size: sizeUnit * compactStep,
    sizeSM: sizeUnit * compactStep,
    sizeXS: sizeUnit * Math.max(1, compactStep - 1),
    sizeXXS: sizeUnit * Math.max(1, compactStep - 1),
  };
}

function genControlHeight(token: { controlHeight: number }) {
  const { controlHeight } = token;
  return {
    controlHeightSM: controlHeight * 0.75,
    controlHeightXS: controlHeight * 0.5,
    controlHeightLG: controlHeight * 1.25,
  };
}

function genCommonMapToken(token: SeedToken) {
  const { motionUnit, motionBase, borderRadius, lineWidth } = token;
  return {
    motionDurationFast: `${(motionBase + motionUnit).toFixed(1)}s`,
    motionDurationMid: `${(motionBase + motionUnit * 2).toFixed(1)}s`,
    motionDurationSlow: `${(motionBase + motionUnit * 3).toFixed(1)}s`,
    lineWidthBold: lineWidth + 1,
    ...genRadius(borderRadius),
  };
}

function genLightColorPalettes(baseColor: string) {
  const c = generatePalette(baseColor);
  return { 1: c[0], 2: c[1], 3: c[2], 4: c[3], 5: c[4], 6: c[5], 7: c[6], 8: c[4], 9: c[5], 10: c[6] };
}

function genDarkColorPalettes(baseColor: string) {
  const c = generatePalette(baseColor, { theme: "dark" });
  return { 1: c[0], 2: c[1], 3: c[2], 4: c[3], 5: c[6], 6: c[5], 7: c[4], 8: c[6], 9: c[5], 10: c[4] };
}

function genLightNeutral(bgBaseColor: string, textBaseColor: string, shadowColor?: string) {
  const colorBgBase = bgBaseColor || "#fff";
  const colorTextBase = textBaseColor || "#000";
  return {
    colorBgBase,
    colorTextBase,
    colorShadow: shadowColor || "#000",
    colorText: getAlphaColor(colorTextBase, 0.88),
    colorTextSecondary: getAlphaColor(colorTextBase, 0.65),
    colorTextTertiary: getAlphaColor(colorTextBase, 0.45),
    colorTextQuaternary: getAlphaColor(colorTextBase, 0.25),
    colorFill: getAlphaColor(colorTextBase, 0.15),
    colorFillSecondary: getAlphaColor(colorTextBase, 0.06),
    colorFillTertiary: getAlphaColor(colorTextBase, 0.04),
    colorFillQuaternary: getAlphaColor(colorTextBase, 0.02),
    colorBgSolid: getAlphaColor(colorTextBase, 1),
    colorBgSolidHover: getAlphaColor(colorTextBase, 0.75),
    colorBgSolidActive: getAlphaColor(colorTextBase, 0.95),
    colorBgLayout: darkenHex(colorBgBase, 4),
    colorBgContainer: darkenHex(colorBgBase, 0),
    colorBgElevated: darkenHex(colorBgBase, 0),
    colorBgSpotlight: getAlphaColor(colorTextBase, 0.85),
    colorBgBlur: "transparent",
    colorBorder: darkenHex(colorBgBase, 15),
    colorBorderDisabled: darkenHex(colorBgBase, 15),
    colorBorderSecondary: darkenHex(colorBgBase, 6),
  };
}

function genDarkNeutral(bgBaseColor: string, textBaseColor: string, shadowColor?: string) {
  const colorBgBase = bgBaseColor || "#000";
  const colorTextBase = textBaseColor || "#fff";
  return {
    colorBgBase,
    colorTextBase,
    colorShadow: shadowColor || "rgba(255, 255, 255, 0.2)",
    colorText: getAlphaColor(colorTextBase, 0.85),
    colorTextSecondary: getAlphaColor(colorTextBase, 0.65),
    colorTextTertiary: getAlphaColor(colorTextBase, 0.45),
    colorTextQuaternary: getAlphaColor(colorTextBase, 0.25),
    colorFill: getAlphaColor(colorTextBase, 0.18),
    colorFillSecondary: getAlphaColor(colorTextBase, 0.12),
    colorFillTertiary: getAlphaColor(colorTextBase, 0.08),
    colorFillQuaternary: getAlphaColor(colorTextBase, 0.04),
    colorBgSolid: getAlphaColor(colorTextBase, 0.95),
    colorBgSolidHover: getAlphaColor(colorTextBase, 1),
    colorBgSolidActive: getAlphaColor(colorTextBase, 0.9),
    colorBgElevated: darkenHex(colorBgBase, -12),
    colorBgContainer: darkenHex(colorBgBase, -8),
    colorBgLayout: darkenHex(colorBgBase, 0),
    colorBgSpotlight: darkenHex(colorBgBase, -26),
    colorBgBlur: getAlphaColor(colorTextBase, 0.04),
    colorBorder: darkenHex(colorBgBase, -26),
    colorBorderDisabled: darkenHex(colorBgBase, -26),
    colorBorderSecondary: darkenHex(colorBgBase, -19),
  };
}

function genColorMapToken(
  seed: SeedToken,
  genPalettes: typeof genLightColorPalettes,
  genNeutral: typeof genLightNeutral,
) {
  const primaryColors = genPalettes(seed.colorPrimary);
  const successColors = genPalettes(seed.colorSuccess);
  const warningColors = genPalettes(seed.colorWarning);
  const errorColors = genPalettes(seed.colorError);
  const infoColors = genPalettes(seed.colorInfo);
  const neutralColors = genNeutral(seed.colorBgBase, seed.colorTextBase, seed.colorShadow);
  const linkColors = genPalettes(seed.colorLink || seed.colorInfo);
  const colorErrorBgFilledHover = mixColors(errorColors[1], errorColors[3], 50);

  const presetTokens: Record<string, string> = {};
  PRESET_COLORS.forEach((key) => {
    const base = seed[key];
    if (base) {
      const p = genPalettes(base);
      presetTokens[`${key}Hover`] = p[5];
      presetTokens[`${key}Active`] = p[7];
    }
  });

  return {
    ...neutralColors,
    colorPrimaryBg: primaryColors[1],
    colorPrimaryBgHover: primaryColors[2],
    colorPrimaryBorder: primaryColors[3],
    colorPrimaryBorderHover: primaryColors[4],
    colorPrimaryHover: primaryColors[5],
    colorPrimary: primaryColors[6],
    colorPrimaryActive: primaryColors[7],
    colorPrimaryTextHover: primaryColors[8],
    colorPrimaryText: primaryColors[9],
    colorPrimaryTextActive: primaryColors[10],

    colorSuccessBg: successColors[1],
    colorSuccessBgHover: successColors[2],
    colorSuccessBorder: successColors[3],
    colorSuccessBorderHover: successColors[4],
    colorSuccessHover: successColors[4],
    colorSuccess: successColors[6],
    colorSuccessActive: successColors[7],
    colorSuccessTextHover: successColors[8],
    colorSuccessText: successColors[9],
    colorSuccessTextActive: successColors[10],

    colorErrorBg: errorColors[1],
    colorErrorBgHover: errorColors[2],
    colorErrorBgFilledHover,
    colorErrorBgActive: errorColors[3],
    colorErrorBorder: errorColors[3],
    colorErrorBorderHover: errorColors[4],
    colorErrorHover: errorColors[5],
    colorError: errorColors[6],
    colorErrorActive: errorColors[7],
    colorErrorTextHover: errorColors[8],
    colorErrorText: errorColors[9],
    colorErrorTextActive: errorColors[10],
    colorErrorAffix: errorColors[6],

    colorWarningBg: warningColors[1],
    colorWarningBgHover: warningColors[2],
    colorWarningBorder: warningColors[3],
    colorWarningBorderHover: warningColors[4],
    colorWarningHover: warningColors[4],
    colorWarning: warningColors[6],
    colorWarningActive: warningColors[7],
    colorWarningTextHover: warningColors[8],
    colorWarningText: warningColors[9],
    colorWarningTextActive: warningColors[10],
    colorWarningAffix: warningColors[6],

    colorInfoBg: infoColors[1],
    colorInfoBgHover: infoColors[2],
    colorInfoBorder: infoColors[3],
    colorInfoBorderHover: infoColors[4],
    colorInfoHover: infoColors[4],
    colorInfo: infoColors[6],
    colorInfoActive: infoColors[7],
    colorInfoTextHover: infoColors[8],
    colorInfoText: infoColors[9],
    colorInfoTextActive: infoColors[10],

    colorLinkHover: linkColors[4],
    colorLink: linkColors[6],
    colorLinkActive: linkColors[7],
    ...presetTokens,
    colorBgMask: "rgba(0, 0, 0, 0.45)",
    colorWhite: "#fff",
  };
}

const PRESET_COLOR_KEYS = Object.keys(defaultPresetColors) as Array<keyof typeof defaultPresetColors>;

function buildPresetPalettesMap(token: SeedToken, isDark: boolean): ColorPalettes {
  const out: Record<string, string> = {};
  for (let idx = 0; idx < PRESET_COLOR_KEYS.length; idx += 1) {
    const key = PRESET_COLOR_KEYS[idx]!;
    const base = token[key] || defaultPresetColors[key];
    const colors = generatePalette(base, isDark ? { theme: "dark" } : undefined);
    for (let i = 0; i < colors.length; i += 1) {
      const c = colors[i]!;
      out[`${key}-${i + 1}`] = c;
      out[`${key}${i + 1}`] = c;
    }
  }
  return out as ColorPalettes;
}

export const defaultAlgorithm: MappingAlgorithm = (token) => {
  const palettes = buildPresetPalettesMap(token, false);
  return {
    ...token,
    ...palettes,
    ...genColorMapToken(token, genLightColorPalettes, genLightNeutral),
    ...genFontMapToken(token.fontSize),
    ...genSizeMapToken(token),
    ...genControlHeight(token),
    ...genCommonMapToken(token),
    isDark: false,
  } as MapToken;
};

export const darkAlgorithm: MappingAlgorithm = (token, mapToken) => {
  const merged =
    mapToken ??
    ({
      ...token,
      ...genFontMapToken(token.fontSize),
      ...genSizeMapToken(token),
      ...genControlHeight(token),
      ...genCommonMapToken(token),
    } as MapToken);
  const palettes = buildPresetPalettesMap(token, true);
  const colorMap = genColorMapToken(token, genDarkColorPalettes, genDarkNeutral);
  const presetHoverActive: Record<string, string> = {};
  PRESET_COLORS.forEach((key) => {
    const base = token[key];
    if (base) {
      const p = genDarkColorPalettes(base);
      presetHoverActive[`${key}Hover`] = p[7];
      presetHoverActive[`${key}Active`] = p[5];
    }
  });
  return {
    ...merged,
    ...palettes,
    ...colorMap,
    ...presetHoverActive,
    colorPrimaryBg: colorMap.colorPrimaryBorder,
    colorPrimaryBgHover: colorMap.colorPrimaryBorderHover,
    isDark: true,
  } as MapToken;
};

export const compactAlgorithm: MappingAlgorithm = (token, mapToken) => {
  const merged = mapToken ?? defaultAlgorithm(token);
  const fontSize = merged.fontSizeSM;
  const controlHeight = Math.max(24, merged.controlHeight - 4);
  return {
    ...merged,
    ...genCompactSizeMapToken(mapToken ?? token),
    ...genFontMapToken(fontSize),
    controlHeight,
    ...genControlHeight({ controlHeight }),
    isCompact: true,
  } as MapToken;
};
