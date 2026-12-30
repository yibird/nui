import { batch, computed, context, signal, View } from "nsh";
import type { JSX } from "nsh";
import { enUS, zhCN, type Locale } from "../../locale";
import { DesignTokenContext, getDesignToken, setGlobalThemeConfig, useToken, type GlobalToken, type ThemeConfig } from "../../theme";
import type { SizeType, ComponentConfigMap, GlobalConfigOptions, ConfigContextValue, ConfigProviderProps } from "./types";

export type { SizeType, VariantType, DirectionType, WaveConfig, CSPConfig, ButtonGlobalConfig, ComponentConfigMap, GlobalConfigOptions, ConfigContextValue, ConfigProviderProps } from "./types";

export const defaultPrefixCls = "n";
export const defaultIconPrefixCls = "nuiicon";

const globalPrefixCls = signal(defaultPrefixCls);
const globalIconPrefixCls = signal(defaultIconPrefixCls);
const EMPTY_THEME: ThemeConfig = {};
const globalTheme = signal<ThemeConfig>(EMPTY_THEME);
const globalLocale = signal<Locale>(zhCN);

export function createGetPrefixCls(rootPrefixCls: () => string) {
  return (suffixCls?: string, customizePrefixCls?: string): string => {
    if (customizePrefixCls) return customizePrefixCls;
    const base = rootPrefixCls() || defaultPrefixCls;
    return suffixCls ? `${base}-${suffixCls}` : base;
  };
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
  token: () => {
    const t = globalTheme();
    return t === EMPTY_THEME ? fallbackToken : getDesignToken(t);
  },
  csp: () => undefined,
  wave: () => undefined,
  renderEmpty: () => undefined,
  components: () => ({}),
};

export const ConfigContext = context<ConfigContextValue>(defaultConfig);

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

  const mergedToken = computed<GlobalToken>(() => {
    const nextTheme = mergedTheme();
    if (nextTheme === parent.theme()) return parent.token();
    return getDesignToken(nextTheme);
  });

  const mergedComponents = computed<ComponentConfigMap>(() => {
    if (!props.components) return parent.components();
    return {
      ...parent.components(),
      ...props.components,
    };
  });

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
    components: mergedComponents,
  };

  const tokenValue = {
    token: mergedToken,
    themeConfig: mergedTheme,
    hashId: () => "nui",
  };

  const isRootProvider = parent === defaultConfig;

  return (
    <ConfigContext.Provider value={value}>
      <DesignTokenContext.Provider value={tokenValue}>
        <If
          when={props.direction !== undefined}
          else={props.children}
        >
          <View
            style={{
              flex: isRootProvider ? 1 : undefined,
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
    batch(() => {
      if (opts.prefixCls) globalPrefixCls.set(opts.prefixCls);
      if (opts.iconPrefixCls) globalIconPrefixCls.set(opts.iconPrefixCls);
      if (opts.theme) {
        globalTheme.set(opts.theme);
        setGlobalThemeConfig(opts.theme);
      }
      if (opts.locale) globalLocale.set(opts.locale);
    });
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
