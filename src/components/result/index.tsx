import { computed, Image, View } from "nsh";
import type { JSX, StyleProp, TextStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { cachedSvgUri, createSvgUriCache } from "../_utils/svg";
import { useToken } from "../../theme";
import type { IconName } from "../icon";
import { CheckCircleFilled, CloseCircleFilled, ExclamationCircleFilled, InfoCircleFilled, renderTintedNode } from "../_icons";
import type { ExceptionStatusType, ResultStatusType, ResultSemanticClassNames, ResultSemanticStyles, ResultProps } from "./types";

export type { ExceptionStatusType, ResultStatusType, ResultSemanticClassNames, ResultSemanticStyles, ResultClassNamesType, ResultStylesType, ResultProps } from "./types";

const EXCEPTION_SVG_CACHE = createSvgUriCache(16);

function cachedSvgDataUri(cacheKey: string, svg: string): string {
  return cachedSvgUri(EXCEPTION_SVG_CACHE, cacheKey, () => svg.trim());
}

function buildSvg403(isDark = false, primary = "#1677FF"): string {
  const shadow = isDark ? "#262626" : "#F2F4F8";
  const halo = isDark ? "#111a2c" : "#E6F4FF";
  const surface = isDark ? "#1f1f1f" : "#FFFFFF";
  const border = isDark ? "#424242" : "#91CAFF";
  const inner = isDark ? "#162336" : "#F0F7FF";
  const dotGold = isDark ? "#d89614" : "#FFD666";
  const dotBlueLg = isDark ? "#15325b" : "#BAE0FF";
  const dotBlueSm = isDark ? "#15417e" : "#91CAFF";
  const bar = isDark ? "#262626" : "#D9E8FF";
  const barAlt = isDark ? "#111a2c" : "#E6F4FF";

  return cachedSvgDataUri(`403:${isDark ? 1 : 0}:${primary}`, `<svg xmlns="http://www.w3.org/2000/svg" width="252" height="294" viewBox="0 0 252 294" fill="none"><ellipse cx="126" cy="248" rx="92" ry="18" fill="${shadow}"/><circle cx="126" cy="136" r="88" fill="${halo}" opacity="0.65"/><path d="M126 62l64 26v50c0 41-27 72-64 86-37-14-64-45-64-86V88l64-26z" fill="${surface}" stroke="${border}" stroke-width="2.5"/><path d="M126 76l50 20v39c0 33-21 57-50 69-29-12-50-36-50-69V96l50-20z" fill="${inner}"/><rect x="100" y="126" width="52" height="42" rx="8" fill="${primary}"/><path d="M111 126v-12a15 15 0 0 1 30 0v12" stroke="${primary}" stroke-width="6" stroke-linecap="round"/><circle cx="126" cy="144" r="5" fill="#FFFFFF"/><path d="M126 149v8" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/><circle cx="52" cy="86" r="6" fill="${dotGold}"/><circle cx="204" cy="108" r="8" fill="${dotBlueLg}"/><circle cx="192" cy="68" r="4" fill="${dotBlueSm}"/><path d="M40 166h24M188 182h20" stroke="${bar}" stroke-width="4" stroke-linecap="round"/><rect x="172" y="206" width="34" height="10" rx="5" fill="${bar}"/><rect x="48" y="206" width="22" height="8" rx="4" fill="${barAlt}"/></svg>`);
}

function buildSvg404(isDark = false, primary = "#1677FF"): string {
  const shadow = isDark ? "#262626" : "#F2F4F8";
  const halo = isDark ? "#111a2c" : "#F0F5FF";
  const surface = isDark ? "#1f1f1f" : "#FFFFFF";
  const border = isDark ? "#424242" : "#ADC6FF";
  const header = isDark ? "#262626" : "#E6F4FF";
  const line = isDark ? "#303030" : "#D6E4FF";
  const accentBlue = isDark ? "#15417e" : "#91CAFF";
  const dotGold = isDark ? "#d89614" : "#FFD666";
  const barAlt = isDark ? "#262626" : "#E6F4FF";

  return cachedSvgDataUri(`404:${isDark ? 1 : 0}:${primary}`, `<svg xmlns="http://www.w3.org/2000/svg" width="252" height="294" viewBox="0 0 252 294" fill="none"><ellipse cx="126" cy="248" rx="96" ry="18" fill="${shadow}"/><circle cx="126" cy="136" r="88" fill="${halo}" opacity="0.8"/><rect x="52" y="78" width="148" height="118" rx="12" fill="${surface}" stroke="${border}" stroke-width="2.5"/><rect x="52" y="78" width="148" height="28" rx="12" fill="${header}"/><rect x="52" y="94" width="148" height="12" fill="${header}"/><circle cx="70" cy="92" r="4" fill="#FF7875"/><circle cx="84" cy="92" r="4" fill="#FFC53D"/><circle cx="98" cy="92" r="4" fill="#73D13D"/><path d="M78 134h36M78 152h24" stroke="${line}" stroke-width="6" stroke-linecap="round"/><circle cx="144" cy="144" r="24" fill="${surface}" stroke="${primary}" stroke-width="6"/><path d="M161 162l19 19" stroke="${primary}" stroke-width="8" stroke-linecap="round"/><text x="144" y="150" text-anchor="middle" fill="${primary}" font-family="sans-serif" font-size="20" font-weight="700">?</text><circle cx="38" cy="128" r="5" fill="${accentBlue}"/><circle cx="212" cy="84" r="7" fill="${dotGold}"/><path d="M204 196l10 10M214 196l-10 10" stroke="${accentBlue}" stroke-width="3" stroke-linecap="round"/><rect x="74" y="218" width="104" height="10" rx="5" fill="${barAlt}"/></svg>`);
}

function buildSvg500(isDark = false, errorColor = "#FF4D4F"): string {
  const shadow = isDark ? "#262626" : "#F2F4F8";
  const halo = isDark ? "#2a1215" : "#FFF1F0";
  const surface = isDark ? "#1f1f1f" : "#FFFFFF";
  const border = isDark ? "#424242" : "#FFA39E";
  const barRed = isDark ? "#3b1d1f" : "#FFD8D6";
  const barAmber = isDark ? "#3d2e14" : "#FFE7BA";
  const zigzag = isDark ? "#58181c" : "#FFA39E";
  const dotRed = isDark ? "#58181c" : "#FFCCC7";
  const dotGold = isDark ? "#614700" : "#FFE58F";

  return cachedSvgDataUri(`500:${isDark ? 1 : 0}:${errorColor}`, `<svg xmlns="http://www.w3.org/2000/svg" width="252" height="294" viewBox="0 0 252 294" fill="none"><ellipse cx="126" cy="248" rx="94" ry="18" fill="${shadow}"/><circle cx="126" cy="138" r="88" fill="${halo}" opacity="0.7"/><rect x="64" y="74" width="124" height="40" rx="8" fill="${surface}" stroke="${border}" stroke-width="2.5"/><circle cx="84" cy="94" r="6" fill="#FF7875"/><rect x="102" y="90" width="66" height="8" rx="4" fill="${barRed}"/><rect x="64" y="122" width="124" height="40" rx="8" fill="${surface}" stroke="${border}" stroke-width="2.5"/><circle cx="84" cy="142" r="6" fill="#FFC53D"/><rect x="102" y="138" width="54" height="8" rx="4" fill="${barAmber}"/><rect x="64" y="170" width="124" height="40" rx="8" fill="${surface}" stroke="${border}" stroke-width="2.5"/><circle cx="84" cy="190" r="6" fill="${errorColor}"/><rect x="102" y="186" width="68" height="8" rx="4" fill="${barRed}"/><circle cx="182" cy="186" r="24" fill="${errorColor}" stroke="${surface}" stroke-width="4"/><path d="M182 174v14" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/><circle cx="182" cy="196" r="2.6" fill="#FFFFFF"/><path d="M40 94l10-12 6 8 8-10" stroke="${zigzag}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="206" cy="92" r="5" fill="${dotRed}"/><circle cx="46" cy="176" r="7" fill="${dotGold}"/></svg>`);
}

function ExceptionImage(src: string, size = 250): JSX.Element {
  return (
    <Image
      src={src}
      style={{
        width: size,
        height: Math.round((size * 294) / 252),
        objectFit: "contain",
      }}
    />
  );
}

export const ExceptionMap = {
  "403": (isDark = false, primary = "#1677FF") => ExceptionImage(buildSvg403(isDark, primary)),
  "404": (isDark = false, primary = "#1677FF") => ExceptionImage(buildSvg404(isDark, primary)),
  "500": (isDark = false, errorColor = "#FF4D4F") => ExceptionImage(buildSvg500(isDark, errorColor)),
};

export const IconMap: Record<Exclude<ResultStatusType, ExceptionStatusType>, IconName> = {
  success: "check-circle-filled",
  error: "close-circle-filled",
  info: "info-circle-filled",
  warning: "exclamation-circle-filled",
};

function ResultComponent(props: ResultProps): JSX.Element {
  const { token } = useToken();

  const sem = computed((): { classes: ResultSemanticClassNames; styles: ResultSemanticStyles } => ({
    classes: resolveSemantic(props, props.classes).classes,
    styles: typeof props.styles === "function" ? props.styles({ props }) : (props.styles ?? {}),
  }));
  const statusStr = () => String(props.status ?? "info") as "403" | "404" | "500" | "success" | "error" | "info" | "warning";

  const statusColor = () => {
    const t = token();
    switch (statusStr()) {
      case "success":
        return t.colorSuccess;
      case "error":
        return t.colorError;
      case "warning":
        return t.colorWarning;
      default:
        return t.colorInfo;
    }
  };

  const renderIcon = (): JSX.Element => {
    if (props.icon !== undefined && props.icon !== null && props.icon !== false) {
      return renderTintedNode(props.icon, statusColor, { fontSize: 72, color: statusColor() });
    }
    const s = statusStr();
    if (s === "403" || s === "404") {
      return ExceptionMap[s](token().isDark, token().colorPrimary);
    }
    if (s === "500") {
      return ExceptionMap["500"](token().isDark, token().colorError);
    }
    const name = IconMap[s] ?? "info-circle-filled";
    switch (name) {
      case "check-circle-filled": return <CheckCircleFilled size={72} color={statusColor()} />;
      case "close-circle-filled": return <CloseCircleFilled size={72} color={statusColor()} />;
      case "exclamation-circle-filled": return <ExclamationCircleFilled size={72} color={statusColor()} />;
      default: return <InfoCircleFilled size={72} color={statusColor()} />;
    }
  };

  return (
    <View
      class={cx(props.class, props.rootClass, sem().classes.root)}
      style={mergeStyles(
        {
          paddingVertical: 48,
          paddingHorizontal: 32,
          alignItems: "center",
          justifyContent: "center",
        },
        sem().styles.root,
        props.style,
      )}
    >
      <If when={props.icon !== null && props.icon !== false}>
        <View
          class={sem().classes.icon}
          style={mergeStyles(
            {
              marginBottom: token().marginLG,
              alignItems: "center",
              justifyContent: "center",
            },
            sem().styles.icon,
          )}
        >
          {() => renderIcon()}
        </View>
      </If>

      <If when={props.title !== undefined && props.title !== null && props.title !== false}>
        {renderNode(
          props.title,
          mergeStyles(
            {
              color: token().colorTextHeading,
              fontSize: 24,
              lineHeight: 32,
              textAlign: "center",
              marginVertical: 8,
            },
            sem().styles.title as StyleProp<TextStyle>,
          ),
          sem().classes.title,
        )}
      </If>

      <If when={props.subTitle !== undefined && props.subTitle !== null && props.subTitle !== false}>
        {renderNode(
          props.subTitle,
          mergeStyles(
            {
              color: token().colorTextDescription,
              fontSize: token().fontSize,
              lineHeight: Math.round(token().fontSize * 1.6),
              textAlign: "center",
              marginTop: 0,
            },
            sem().styles.subTitle as StyleProp<TextStyle>,
          ),
          sem().classes.subTitle,
        )}
      </If>

      <If when={props.extra !== undefined && props.extra !== null && props.extra !== false}>
        <View
          class={sem().classes.extra}
          style={mergeStyles(
            {
              marginTop: token().marginLG,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: token().marginXS,
            },
            sem().styles.extra,
          )}
        >
          {renderNode(props.extra, { fontSize: token().fontSize, color: token().colorText })}
        </View>
      </If>

      <If when={props.children !== undefined && props.children !== null && props.children !== false}>
        <View
          class={sem().classes.body}
          style={mergeStyles(
            {
              marginTop: token().marginLG,
              paddingVertical: 24,
              paddingHorizontal: 40,
              backgroundColor: token().colorFillAlter,
              borderRadius: token().borderRadiusLG,
              alignSelf: "stretch",
            },
            sem().styles.body,
          )}
        >
          {renderNode(props.children, { fontSize: token().fontSize, color: token().colorText })}
        </View>
      </If>
    </View>
  );
}

export const Result = Object.assign(ResultComponent, {
  PRESENTED_IMAGE_403: ExceptionMap["403"],
  PRESENTED_IMAGE_404: ExceptionMap["404"],
  PRESENTED_IMAGE_500: ExceptionMap["500"],
});

export default Result;
