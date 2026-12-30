import { createLruCache } from "../components/_utils/lruCache";
import { defaultAlgorithm } from "./algorithms";
import type { AliasToken, GlobalToken, MapToken, MappingAlgorithm, ThemeConfig } from "./interface";
import { computeAlphaColor } from "./palette";
import { seedToken } from "./seed";

function formatAliasTokens(map: MapToken): AliasToken {
  const isDark = Boolean((map as { isDark?: boolean }).isDark);
  const screenXS = 480;
  const screenSM = 576;
  const screenMD = 768;
  const screenLG = 992;
  const screenXL = 1200;
  const screenXXL = 1600;

  return {
    ...map,
    colorFillContent: map.colorFillSecondary,
    colorFillContentHover: map.colorFill,
    colorFillAlter: map.colorFillQuaternary,
    colorBgContainerDisabled: map.colorFillTertiary,
    colorBgTextHover: map.colorFillSecondary,
    colorBgTextActive: map.colorFill,
    colorBorderBg: map.colorBgContainer,
    colorSplit: computeAlphaColor(map.colorBorderSecondary, map.colorBgContainer),
    colorTextPlaceholder: map.colorTextQuaternary,
    colorTextDisabled: map.colorTextQuaternary,
    colorTextHeading: map.colorText,
    colorTextLabel: map.colorTextSecondary,
    colorTextDescription: map.colorTextTertiary,
    colorTextLightSolid: map.colorWhite,
    colorHighlight: map.colorError,
    colorIcon: map.colorTextTertiary,
    colorIconHover: map.colorText,
    colorErrorOutline: computeAlphaColor(map.colorErrorBg, map.colorBgContainer),
    colorWarningOutline: computeAlphaColor(map.colorWarningBg, map.colorBgContainer),
    controlItemBgHover: map.colorFillTertiary,
    controlItemBgActive: map.colorPrimaryBg,
    controlItemBgActiveHover: map.colorPrimaryBgHover,
    controlItemBgActiveDisabled: map.colorFill,
    controlInteractiveSize: map.controlHeight / 2,
    controlOutline: computeAlphaColor(map.colorPrimaryBg, map.colorBgContainer),
    controlOutlineWidth: map.lineWidth * 2,
    controlPaddingHorizontal: 12,
    controlPaddingHorizontalSM: 8,
    fontWeightStrong: 600,
    fontSizeIcon: map.fontSizeSM,
    lineWidthFocus: map.focusOutline === false ? 0 : map.lineWidth * 3,
    opacityLoading: 0.65,
    paddingXXS: map.sizeXXS,
    paddingXS: map.sizeXS,
    paddingSM: map.sizeSM,
    padding: map.size,
    paddingMD: map.sizeMD,
    paddingLG: map.sizeLG,
    paddingXL: map.sizeXL,
    paddingContentHorizontalLG: map.sizeLG,
    paddingContentHorizontal: map.sizeMS,
    paddingContentHorizontalSM: map.size,
    paddingContentVerticalLG: map.sizeMS,
    paddingContentVertical: map.sizeSM,
    paddingContentVerticalSM: map.sizeXS,
    marginXXS: map.sizeXXS,
    marginXS: map.sizeXS,
    marginSM: map.sizeSM,
    margin: map.size,
    marginMD: map.sizeMD,
    marginLG: map.sizeLG,
    marginXL: map.sizeXL,
    marginXXL: map.sizeXXL,
    boxShadow: isDark
      ? "0 6px 16px 0 rgba(0, 0, 0, 0.32), 0 3px 6px -4px rgba(0, 0, 0, 0.48), 0 9px 28px 8px rgba(0, 0, 0, 0.2)"
      : "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
    boxShadowSecondary: isDark
      ? "0 6px 16px 0 rgba(0, 0, 0, 0.32), 0 3px 6px -4px rgba(0, 0, 0, 0.48), 0 9px 28px 8px rgba(0, 0, 0, 0.2)"
      : "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
    boxShadowTertiary: isDark
      ? "0 1px 2px 0 rgba(0, 0, 0, 0.24), 0 1px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px 0 rgba(0, 0, 0, 0.2)"
      : "0 1px 2px 0 rgba(0, 0, 0, 0.05), 0 1px 6px -1px rgba(0, 0, 0, 0.03), 0 2px 4px 0 rgba(0, 0, 0, 0.03)",
    boxShadowCard: isDark
      ? "0 1px 2px -2px rgba(0, 0, 0, 0.4), 0 3px 6px 0 rgba(0, 0, 0, 0.32), 0 5px 12px 4px rgba(0, 0, 0, 0.24)"
      : "0 1px 2px -2px rgba(0, 0, 0, 0.16), 0 3px 6px 0 rgba(0, 0, 0, 0.12), 0 5px 12px 4px rgba(0, 0, 0, 0.09)",
    boxShadowPopoverArrow: isDark
      ? "2px 2px 5px rgba(0, 0, 0, 0.2)"
      : "2px 2px 5px rgba(0, 0, 0, 0.05)",
    boxShadowDrawerRight: isDark
      ? "-6px 0 16px 0 rgba(0, 0, 0, 0.32), -3px 0 6px -4px rgba(0, 0, 0, 0.48), -9px 0 28px 8px rgba(0, 0, 0, 0.2)"
      : "-6px 0 16px 0 rgba(0, 0, 0, 0.08), -3px 0 6px -4px rgba(0, 0, 0, 0.12), -9px 0 28px 8px rgba(0, 0, 0, 0.05)",
    boxShadowDrawerLeft: isDark
      ? "6px 0 16px 0 rgba(0, 0, 0, 0.32), 3px 0 6px -4px rgba(0, 0, 0, 0.48), 9px 0 28px 8px rgba(0, 0, 0, 0.2)"
      : "6px 0 16px 0 rgba(0, 0, 0, 0.08), 3px 0 6px -4px rgba(0, 0, 0, 0.12), 9px 0 28px 8px rgba(0, 0, 0, 0.05)",
    boxShadowDrawerUp: isDark
      ? "0 6px 16px 0 rgba(0, 0, 0, 0.32), 0 3px 6px -4px rgba(0, 0, 0, 0.48), 0 9px 28px 8px rgba(0, 0, 0, 0.2)"
      : "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
    boxShadowDrawerDown: isDark
      ? "0 -6px 16px 0 rgba(0, 0, 0, 0.32), 0 -3px 6px -4px rgba(0, 0, 0, 0.48), 0 -9px 28px 8px rgba(0, 0, 0, 0.2)"
      : "0 -6px 16px 0 rgba(0, 0, 0, 0.08), 0 -3px 6px -4px rgba(0, 0, 0, 0.12), 0 -9px 28px 8px rgba(0, 0, 0, 0.05)",
    dropShadowPopover: isDark
      ? "0 6px 16px rgba(0, 0, 0, 0.32)"
      : "0 6px 16px rgba(0, 0, 0, 0.08)",
    screenXS,
    screenXSMax: screenSM - 1,
    screenSM,
    screenSMMin: screenSM,
    screenSMMax: screenMD - 1,
    screenMD,
    screenMDMin: screenMD,
    screenMDMax: screenLG - 1,
    screenLG,
    screenLGMin: screenLG,
    screenLGMax: screenXL - 1,
    screenXL,
    screenXLMin: screenXL,
    screenXLMax: screenXXL - 1,
    screenXXL,
    screenXXLMin: screenXXL,
  };
}

const SEED_KEYS = Object.keys(seedToken);

let defaultGlobalToken: GlobalToken | null = null;
const configRefCache = new WeakMap<ThemeConfig, GlobalToken>();
const tokenValueCache = createLruCache<string, GlobalToken>(24);
const algoIds = new WeakMap<MappingAlgorithm, number>();
let nextAlgoId = 1;

function getAlgoId(algo: MappingAlgorithm): number {
  let id = algoIds.get(algo);
  if (id === undefined) {
    id = nextAlgoId++;
    algoIds.set(algo, id);
  }
  return id;
}

function buildThemeCacheKey(config: ThemeConfig): string | null {
  const algos: MappingAlgorithm[] = !config.algorithm
    ? [defaultAlgorithm]
    : Array.isArray(config.algorithm)
      ? config.algorithm
      : [config.algorithm];
  let key = algos.map(getAlgoId).join(",");
  key += `|h:${config.hashed ?? ""}|c:${String(config.cssVar ?? "")}|i:${String(config.inherit ?? "")}`;
  const tok = config.token as Record<string, unknown> | undefined;
  if (tok) {
    const keys = Object.keys(tok).sort();
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i]!;
      const v = tok[k];
      if (v !== null && (typeof v === "object" || typeof v === "function")) {
        return null;
      }
      key += `|${k}=${typeof v}:${String(v)}`;
    }
  }
  return key;
}

function deriveDesignToken(config?: ThemeConfig): GlobalToken {
  const mergedSeed = {
    ...seedToken,
    ...(config?.token ?? {}),
  };

  const algos: MappingAlgorithm[] = !config?.algorithm
    ? [defaultAlgorithm]
    : Array.isArray(config.algorithm)
      ? config.algorithm
      : [config.algorithm];

  let mapToken: MapToken | undefined;
  for (const algo of algos) {
    mapToken = algo(mergedSeed, mapToken);
  }
  const finalMap = mapToken ?? defaultAlgorithm(mergedSeed);
  if (finalMap.motion === false) {
    finalMap.motionDurationFast = "0s";
    finalMap.motionDurationMid = "0s";
    finalMap.motionDurationSlow = "0s";
  }

  // Strip seed keys before merging non-seed map overrides so derived dark/compact seed values aren't reverted
  if (config?.token) {
    const overrideTokens: Record<string, unknown> = { ...config.token };
    for (let i = 0; i < SEED_KEYS.length; i += 1) {
      delete overrideTokens[SEED_KEYS[i]!];
    }
    const mapWithOverrides = { ...finalMap, ...overrideTokens } as MapToken;
    const alias = formatAliasTokens(mapWithOverrides);
    return { ...alias, ...overrideTokens } as GlobalToken;
  }
  return formatAliasTokens(finalMap);
}

export function getDesignToken(config?: ThemeConfig): GlobalToken {
  if (!config) {
    if (!defaultGlobalToken) defaultGlobalToken = deriveDesignToken();
    return defaultGlobalToken;
  }
  const refHit = configRefCache.get(config);
  if (refHit) return refHit;

  const key = buildThemeCacheKey(config);
  if (key !== null) {
    const hit = tokenValueCache.get(key);
    if (hit) {
      configRefCache.set(config, hit);
      return hit;
    }
    const derived = deriveDesignToken(config);
    tokenValueCache.set(key, derived);
    configRefCache.set(config, derived);
    return derived;
  }

  const derived = deriveDesignToken(config);
  configRefCache.set(config, derived);
  return derived;
}

export default getDesignToken;
