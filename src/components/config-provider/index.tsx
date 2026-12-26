import { computed, context, signal, View } from "nsh";
import type { JSX } from "nsh";
import { enUS, zhCN, type Locale } from "../../locale";
import {
  DesignTokenContext,
  getDesignToken,
  useToken,
  type GlobalToken,
  type ThemeConfig,
} from "../../theme";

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

export const defaultPrefixCls = "n";
export const defaultIconPrefixCls = "nuiicon";

const globalPrefixCls = signal(defaultPrefixCls);
const globalIconPrefixCls = signal(defaultIconPrefixCls);
const globalTheme = signal<ThemeConfig>({});
const globalLocale = signal<Locale>(zhCN);

export function createGetPrefixCls(rootPrefixCls: () => string) {
  return (suffixCls?: string, customizePrefixCls?: string): string => {
    if (customizePrefixCls) return customizePrefixCls;
    const base = rootPrefixCls() || defaultPrefixCls;
    return suffixCls ? `${base}-${suffixCls}` : base;
  };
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

const fallbackToken = getDesignToken();

export const defaultConfig: ConfigContextValue = {
  getPrefixCls: createGetPrefixCls(() => globalPrefixCls()),
  iconPrefixCls: () => globalIconPrefixCls(),
  locale: () => globalLocale(),
  direction: () => "ltr",
  componentSize: () => undefined,
  componentDisabled: () => false,
  variant: () => undefined,
  theme: () => globalTheme(),
  token: () => fallbackToken,
  csp: () => undefined,
  wave: () => undefined,
  renderEmpty: () => undefined,
  components: () => ({}),
};

export const ConfigContext = context<ConfigContextValue>(defaultConfig);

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

export function normalizeSize(size: SizeType): "small" | "middle" | "large" {
  if (size === "small") return "small";
  if (size === "large") return "large";
  return "middle";
}

function ConfigProviderComponent(props: ConfigProviderProps): JSX.Element {
  const parent = ConfigContext();

  const mergedPrefix = () => props.prefixCls ?? undefined;
  const getPrefixCls = (suffixCls?: string, customizePrefixCls?: string) => {
    if (customizePrefixCls) return customizePrefixCls;
    const base = mergedPrefix();
    if (base) return suffixCls ? `${base}-${suffixCls}` : base;
    return parent.getPrefixCls(suffixCls);
  };

  const mergedTheme = computed<ThemeConfig>(() => {
    const parentTheme = parent.theme();
    const cur = props.theme;
    if (!cur) return parentTheme;
    if (cur.inherit === false) return cur;
    return {
      ...parentTheme,
      ...cur,
      token: {
        ...(parentTheme.token ?? {}),
        ...(cur.token ?? {}),
      },
      components: {
        ...(parentTheme.components ?? {}),
        ...(cur.components ?? {}),
      },
      algorithm: cur.algorithm ?? parentTheme.algorithm,
    };
  });

  const mergedToken = computed<GlobalToken>(() => getDesignToken(mergedTheme()));

  const value: ConfigContextValue = {
    getPrefixCls,
    iconPrefixCls: () => props.iconPrefixCls ?? parent.iconPrefixCls(),
    locale: () => props.locale ?? parent.locale(),
    direction: () => props.direction ?? parent.direction(),
    componentSize: () => props.componentSize ?? parent.componentSize(),
    componentDisabled: () =>
      props.componentDisabled !== undefined ? props.componentDisabled : parent.componentDisabled(),
    variant: () => props.variant ?? parent.variant(),
    theme: mergedTheme,
    token: mergedToken,
    csp: () => props.csp ?? parent.csp(),
    wave: () => props.wave ?? parent.wave(),
    renderEmpty: () => props.renderEmpty ?? parent.renderEmpty(),
    components: () => ({
      ...parent.components(),
      ...(props.components ?? {}),
    }),
  };

  const tokenValue = {
    token: mergedToken,
    themeConfig: mergedTheme,
    hashId: () => "nui",
  };

  return (
    <ConfigContext.Provider value={value}>
      <DesignTokenContext.Provider value={tokenValue}>
        <If
          when={props.direction !== undefined}
          else={props.children}
        >
          <View
            style={{
              flex: 1,
              direction: value.direction() === "rtl" ? "rtl" : "ltr",
            }}
          >
            {props.children}
          </View>
        </If>
      </DesignTokenContext.Provider>
    </ConfigContext.Provider>
  );
}

export function globalConfig() {
  return {
    getPrefixCls: createGetPrefixCls(() => globalPrefixCls()),
    getIconPrefixCls: () => globalIconPrefixCls(),
    getRootPrefixCls: () => globalPrefixCls(),
    getTheme: () => globalTheme(),
    locale: globalLocale(),
  };
}

export const ConfigProvider = Object.assign(ConfigProviderComponent, {
  config(opts: GlobalConfigOptions) {
    if (opts.prefixCls) globalPrefixCls.set(opts.prefixCls);
    if (opts.iconPrefixCls) globalIconPrefixCls.set(opts.iconPrefixCls);
    if (opts.theme) globalTheme.set(opts.theme);
    if (opts.locale) globalLocale.set(opts.locale);
  },
  useConfig() {
    return useConfig();
  },
});

export function useConfig(): ConfigContextValue {
  return ConfigContext();
}

export function usePrefixCls(suffixCls?: string, customizePrefixCls?: string): () => string {
  const cfg = ConfigContext();
  return () => cfg.getPrefixCls(suffixCls, customizePrefixCls);
}

export function useComponentConfig<K extends string>(name: K) {
  const cfg = ConfigContext();
  return {
    getPrefixCls: cfg.getPrefixCls,
    direction: cfg.direction,
    componentSize: cfg.componentSize,
    componentDisabled: cfg.componentDisabled,
    variant: cfg.variant,
    locale: cfg.locale,
    token: cfg.token,
    config: () => (cfg.components()[name] ?? {}) as Record<string, unknown>,
  };
}

export function useLocale(): () => Locale {
  const cfg = ConfigContext();
  return cfg.locale;
}

export { useToken, zhCN, enUS };
export default ConfigProvider;
