import type { JSX } from "nsh";
import type { Locale } from "../../locale";
import type { GlobalToken, ThemeConfig } from "../../theme";

export type SizeType = "small" | "medium" | "middle" | "large" | undefined;

export type VariantType = "outlined" | "filled" | "borderless" | "underlined";

export type DirectionType = "ltr" | "rtl" | undefined;

export interface WaveConfig {
  disabled?: boolean;
}

export interface CSPConfig {
  nonce?: string;
}

export interface ButtonGlobalConfig {
  autoInsertSpace?: boolean;
  classes?: Record<string, string>;
  styles?: Record<string, unknown>;
}

export type ComponentConfigMap = Record<string, Record<string, unknown> | undefined> & {
  button?: ButtonGlobalConfig;
};

export interface GlobalConfigOptions {
  prefixCls?: string;
  iconPrefixCls?: string;
  theme?: ThemeConfig;
  locale?: Locale;
}

export interface ConfigContextValue {
  getPrefixCls: (suffixCls?: string, customizePrefixCls?: string) => string;
  iconPrefixCls: () => string;
  locale: () => Locale;
  direction: () => DirectionType;
  componentSize: () => SizeType;
  componentDisabled: () => boolean;
  variant: () => VariantType | undefined;
  theme: () => ThemeConfig;
  token: () => GlobalToken;
  csp: () => CSPConfig | undefined;
  wave: () => WaveConfig | undefined;
  renderEmpty: () => ((componentName?: string) => JSX.Element) | undefined;
  components: () => ComponentConfigMap;
}

export interface ConfigProviderProps {
  prefixCls?: string;
  iconPrefixCls?: string;
  locale?: Locale;
  direction?: DirectionType;
  componentSize?: SizeType;
  componentDisabled?: boolean;
  variant?: VariantType;
  theme?: ThemeConfig;
  csp?: CSPConfig;
  wave?: WaveConfig;
  renderEmpty?: (componentName?: string) => JSX.Element;
  components?: ComponentConfigMap;
  children?: JSX.Element;
}
