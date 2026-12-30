import { context, signal } from "nsh";
import { compactAlgorithm, darkAlgorithm, defaultAlgorithm } from "./algorithms";
import { getDesignToken } from "./getDesignToken";
import type { GlobalToken, MappingAlgorithm, PresetColorKey, SeedToken, ThemeConfig } from "./interface";
import { defaultPresetColors, seedToken } from "./seed";

export interface DesignTokenContextValue {
  token: () => GlobalToken;
  themeConfig: () => ThemeConfig;
  hashId: () => string;
}

const EMPTY_GLOBAL_THEME: ThemeConfig = {};
const defaultToken = getDesignToken();
const globalThemeConfig = signal<ThemeConfig>(EMPTY_GLOBAL_THEME);

export function setGlobalThemeConfig(next: ThemeConfig): void {
  globalThemeConfig.set(next);
}

export const DesignTokenContext = context<DesignTokenContextValue>({
  token: () => {
    const t = globalThemeConfig();
    return t === EMPTY_GLOBAL_THEME ? defaultToken : getDesignToken(t);
  },
  themeConfig: () => globalThemeConfig(),
  hashId: () => "nui-default",
});

/**
 * Get current context Design Token (reactive accessors for NSH run-once components).
 */
export function useToken(): {
  token: () => GlobalToken;
  theme: () => ThemeConfig;
  hashId: () => string;
} {
  const ctx = DesignTokenContext();
  return {
    token: ctx.token,
    theme: ctx.themeConfig,
    hashId: ctx.hashId,
  };
}

export const theme = {
  defaultSeed: seedToken,
  useToken,
  defaultAlgorithm,
  darkAlgorithm,
  compactAlgorithm,
  getDesignToken,
  defaultConfig: {
    token: seedToken,
    override: {
      override: seedToken,
    },
    hashed: false,
  },
};

export {
  defaultAlgorithm,
  darkAlgorithm,
  compactAlgorithm,
  defaultPresetColors,
  getDesignToken,
  seedToken,
  type GlobalToken,
  type MappingAlgorithm,
  type PresetColorKey,
  type SeedToken,
  type ThemeConfig,
};
export { generateAntdPalette, generatePalette, getAlphaColor, computeAlphaColor, mixColors, darkenHex, parseColorToRgb, rgbToHex, rgbToHsv, hsvToRgb, rgbToRgbaString } from "./palette";
export type * from "./interface";
export default theme;
