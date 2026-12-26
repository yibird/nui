export type PresetColorKey =
  | "blue"
  | "purple"
  | "cyan"
  | "green"
  | "magenta"
  | "pink"
  | "red"
  | "orange"
  | "yellow"
  | "volcano"
  | "geekblue"
  | "gold"
  | "lime";

export const PRESET_COLORS: PresetColorKey[] = [
  "blue",
  "purple",
  "cyan",
  "green",
  "magenta",
  "pink",
  "red",
  "orange",
  "yellow",
  "volcano",
  "geekblue",
  "gold",
  "lime",
];

export type ColorPalettes = {
  [K in `${PresetColorKey}-${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10}`]: string;
} & {
  [K in `${PresetColorKey}${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10}`]: string;
} & {
  [K in `${PresetColorKey}Hover` | `${PresetColorKey}Active`]: string;
};

export interface SeedToken extends Record<PresetColorKey, string> {
  colorPrimary: string;
  colorSuccess: string;
  colorWarning: string;
  colorError: string;
  colorInfo: string;
  colorLink: string;
  colorTextBase: string;
  colorBgBase: string;
  colorShadow?: string;
  fontFamily: string;
  fontFamilyCode: string;
  fontSize: number;
  lineWidth: number;
  lineType: "solid" | "dashed" | "dotted";
  motionUnit: number;
  motionBase: number;
  motionEaseOutCirc: string;
  motionEaseInOutCirc: string;
  motionEaseOut: string;
  motionEaseInOut: string;
  motionEaseOutBack: string;
  motionEaseInBack: string;
  motionEaseInQuint: string;
  motionEaseOutQuint: string;
  borderRadius: number;
  sizeUnit: number;
  sizeStep: number;
  sizePopupArrow: number;
  controlHeight: number;
  zIndexBase: number;
  zIndexPopupBase: number;
  opacityImage: number;
  wireframe: boolean;
  focusOutline: boolean;
  motion: boolean;
  [key: string]: unknown;
}

export interface MapToken extends SeedToken, ColorPalettes {
  colorShadow: string;
  colorText: string;
  colorTextSecondary: string;
  colorTextTertiary: string;
  colorTextQuaternary: string;
  colorFill: string;
  colorFillSecondary: string;
  colorFillTertiary: string;
  colorFillQuaternary: string;
  colorBgSolid: string;
  colorBgSolidHover: string;
  colorBgSolidActive: string;
  colorBgLayout: string;
  colorBgContainer: string;
  colorBgElevated: string;
  colorBgSpotlight: string;
  colorBgBlur: string;
  colorBgMask: string;
  colorWhite: string;
  colorBorder: string;
  colorBorderDisabled: string;
  colorBorderSecondary: string;

  colorPrimaryBg: string;
  colorPrimaryBgHover: string;
  colorPrimaryBorder: string;
  colorPrimaryBorderHover: string;
  colorPrimaryHover: string;
  colorPrimaryActive: string;
  colorPrimaryTextHover: string;
  colorPrimaryText: string;
  colorPrimaryTextActive: string;

  colorSuccessBg: string;
  colorSuccessBgHover: string;
  colorSuccessBorder: string;
  colorSuccessBorderHover: string;
  colorSuccessHover: string;
  colorSuccessActive: string;
  colorSuccessTextHover: string;
  colorSuccessText: string;
  colorSuccessTextActive: string;

  colorErrorBg: string;
  colorErrorBgHover: string;
  colorErrorBgFilledHover: string;
  colorErrorBgActive: string;
  colorErrorBorder: string;
  colorErrorBorderHover: string;
  colorErrorHover: string;
  colorErrorActive: string;
  colorErrorTextHover: string;
  colorErrorText: string;
  colorErrorTextActive: string;
  colorErrorAffix: string;

  colorWarningBg: string;
  colorWarningBgHover: string;
  colorWarningBorder: string;
  colorWarningBorderHover: string;
  colorWarningHover: string;
  colorWarningActive: string;
  colorWarningTextHover: string;
  colorWarningText: string;
  colorWarningTextActive: string;
  colorWarningAffix: string;

  colorInfoBg: string;
  colorInfoBgHover: string;
  colorInfoBorder: string;
  colorInfoBorderHover: string;
  colorInfoHover: string;
  colorInfoActive: string;
  colorInfoTextHover: string;
  colorInfoText: string;
  colorInfoTextActive: string;

  colorLinkHover: string;
  colorLinkActive: string;

  fontSizeSM: number;
  fontSizeLG: number;
  fontSizeXL: number;
  fontSizeHeading1: number;
  fontSizeHeading2: number;
  fontSizeHeading3: number;
  fontSizeHeading4: number;
  fontSizeHeading5: number;
  lineHeight: number;
  lineHeightLG: number;
  lineHeightSM: number;
  fontHeight: number;
  fontHeightLG: number;
  fontHeightSM: number;
  lineHeightHeading1: number;
  lineHeightHeading2: number;
  lineHeightHeading3: number;
  lineHeightHeading4: number;
  lineHeightHeading5: number;

  sizeXXL: number;
  sizeXL: number;
  sizeLG: number;
  sizeMD: number;
  sizeMS: number;
  size: number;
  sizeSM: number;
  sizeXS: number;
  sizeXXS: number;

  controlHeightXS: number;
  controlHeightSM: number;
  controlHeightLG: number;

  lineWidthBold: number;
  borderRadiusXS: number;
  borderRadiusSM: number;
  borderRadiusLG: number;
  borderRadiusOuter: number;

  motionDurationFast: string;
  motionDurationMid: string;
  motionDurationSlow: string;
}

export interface AliasToken extends MapToken {
  colorFillContent: string;
  colorFillContentHover: string;
  colorFillAlter: string;
  colorBgContainerDisabled: string;
  colorBgTextHover: string;
  colorBgTextActive: string;
  colorBorderBg: string;
  colorSplit: string;
  colorTextPlaceholder: string;
  colorTextDisabled: string;
  colorTextHeading: string;
  colorTextLabel: string;
  colorTextDescription: string;
  colorTextLightSolid: string;
  colorHighlight: string;
  colorIcon: string;
  colorIconHover: string;
  colorErrorOutline: string;
  colorWarningOutline: string;
  controlItemBgHover: string;
  controlItemBgActive: string;
  controlItemBgActiveHover: string;
  controlItemBgActiveDisabled: string;
  controlInteractiveSize: number;
  controlOutline: string;
  controlOutlineWidth: number;
  controlPaddingHorizontal: number;
  controlPaddingHorizontalSM: number;
  fontWeightStrong: number;
  fontSizeIcon: number;
  lineWidthFocus: number;
  opacityLoading: number;
  paddingXXS: number;
  paddingXS: number;
  paddingSM: number;
  padding: number;
  paddingMD: number;
  paddingLG: number;
  paddingXL: number;
  paddingContentHorizontalLG: number;
  paddingContentHorizontal: number;
  paddingContentHorizontalSM: number;
  paddingContentVerticalLG: number;
  paddingContentVertical: number;
  paddingContentVerticalSM: number;
  marginXXS: number;
  marginXS: number;
  marginSM: number;
  margin: number;
  marginMD: number;
  marginLG: number;
  marginXL: number;
  marginXXL: number;
  boxShadow: string;
  boxShadowSecondary: string;
  boxShadowTertiary: string;
  boxShadowCard: string;
  boxShadowPopoverArrow: string;
  boxShadowDrawerRight: string;
  boxShadowDrawerLeft: string;
  boxShadowDrawerUp: string;
  boxShadowDrawerDown: string;
  dropShadowPopover: string;
  screenXS: number;
  screenXSMax: number;
  screenSM: number;
  screenSMMin: number;
  screenSMMax: number;
  screenMD: number;
  screenMDMin: number;
  screenMDMax: number;
  screenLG: number;
  screenLGMin: number;
  screenLGMax: number;
  screenXL: number;
  screenXLMin: number;
  screenXLMax: number;
  screenXXL: number;
  screenXXLMin: number;
  /** Convenience flag inferred by darkAlgorithm */
  isDark?: boolean;
  /** Convenience flag inferred by compactAlgorithm */
  isCompact?: boolean;
}

export type GlobalToken = AliasToken;

export type MappingAlgorithm = (token: SeedToken, mapToken?: MapToken) => MapToken;

export interface ComponentTokenConfig {
  algorithm?: boolean | MappingAlgorithm | MappingAlgorithm[];
  [key: string]: unknown;
}

export interface ThemeConfig {
  token?: Partial<AliasToken>;
  components?: Record<string, ComponentTokenConfig | undefined>;
  algorithm?: MappingAlgorithm | MappingAlgorithm[];
  inherit?: boolean;
  hashed?: boolean;
  cssVar?: boolean | Record<string, unknown>;
}
