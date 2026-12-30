import { computed, Image, View } from "nsh";
import type { ImageStyle, JSX, StyleProp, ViewStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { cachedSvgUri, createSvgUriCache } from "../_utils/svg";
import { parseColorToRgb, rgbToHex, useToken } from "../../theme";
import { useLocale } from "../config-provider";
import type { EmptyProps } from "./types";

export type { EmptySemanticName, EmptyProps, EmptyRef } from "./types";

/**
 * Blend a potentially translucent foreground color over a solid background
 * color (matching Ant Design's `getAsSolidColor` helper for SVG data-URIs).
 */
function blendOverBg(fg: string, bg: string): string {
  const f = parseColorToRgb(fg);
  const b = parseColorToRgb(bg);
  const a = Math.max(0, Math.min(1, f.a ?? 1));
  return rgbToHex({
    r: Math.round(f.r * a + b.r * (1 - a)),
    g: Math.round(f.g * a + b.g * (1 - a)),
    b: Math.round(f.b * a + b.b * (1 - a)),
    a: 1,
  });
}

const DEFAULT_EMPTY_CACHE = createSvgUriCache(16);
const SIMPLE_EMPTY_CACHE = createSvgUriCache(16);

function buildDefaultEmptySvg(
  panelBgColor: string,
  borderColor: string,
  detailColor: string,
  shadowColor: string,
  iconColor: string,
): string {
  const key = `${panelBgColor}|${borderColor}|${detailColor}|${shadowColor}|${iconColor}`;
  return cachedSvgUri(
    DEFAULT_EMPTY_CACHE,
    key,
    () =>
      `<svg width="184" height="152" viewBox="0 0 184 152" xmlns="http://www.w3.org/2000/svg">` +
      `<g fill="none" fill-rule="evenodd">` +
      `<g transform="translate(24 31.7)">` +
      `<ellipse fill-opacity=".8" fill="${shadowColor}" cx="67.8" cy="106.9" rx="67.8" ry="12.7"/>` +
      `<path fill="${borderColor}" d="M122 69.7 98.1 40.2a6 6 0 0 0-4.6-2.2H42.1a6 6 0 0 0-4.6 2.2l-24 29.5V85H122z"/>` +
      `<path fill="${panelBgColor}" d="M33.8 0h68a4 4 0 0 1 4 4v93.3a4 4 0 0 1-4 4h-68a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4"/>` +
      `<path fill="${detailColor}" d="M42.7 10h50.2a2 2 0 0 1 2 2v25a2 2 0 0 1-2 2H42.7a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2m.2 39.8h49.8a2.3 2.3 0 1 1 0 4.5H42.9a2.3 2.3 0 0 1 0-4.5m0 11.7h49.8a2.3 2.3 0 1 1 0 4.6H42.9a2.3 2.3 0 0 1 0-4.6m79 43.5a7 7 0 0 1-6.8 5.4H20.5a7 7 0 0 1-6.7-5.4l-.2-1.8V69.7h26.3c2.9 0 5.2 2.4 5.2 5.4s2.4 5.4 5.3 5.4h34.8c2.9 0 5.3-2.4 5.3-5.4s2.3-5.4 5.2-5.4H122v33.5q0 1-.2 1.8"/>` +
      `</g>` +
      `<path fill="${detailColor}" d="m149.1 33.3-6.8 2.6a1 1 0 0 1-1.3-1.2l2-6.2q-4.1-4.5-4.2-10.4c0-10 10.1-18.1 22.6-18.1S184 8.1 184 18.1s-10.1 18-22.6 18q-6.8 0-12.3-2.8"/>` +
      `<g fill="${iconColor}" transform="translate(149.7 15.4)">` +
      `<circle cx="20.7" cy="3.2" r="2.8"/>` +
      `<path d="M5.7 5.6H0L2.9.7zM9.3.7h5v5h-5z"/>` +
      `</g></g></svg>`,
  );
}

function buildSimpleEmptySvg(
  borderColor: string,
  shadowColor: string,
  contentColor: string,
): string {
  const key = `${borderColor}|${shadowColor}|${contentColor}`;
  return cachedSvgUri(
    SIMPLE_EMPTY_CACHE,
    key,
    () =>
      `<svg width="64" height="41" viewBox="0 0 64 41" xmlns="http://www.w3.org/2000/svg">` +
      `<g transform="translate(0 1)" fill="none" fill-rule="evenodd">` +
      `<ellipse fill="${shadowColor}" cx="32" cy="33" rx="32" ry="7"/>` +
      `<g fill-rule="nonzero" stroke="${borderColor}">` +
      `<path d="M55 12.76L44.854 1.258C44.367.474 43.656 0 42.907 0H21.093c-.749 0-1.46.474-1.947 1.257L9 12.761V22h46v-9.24z"/>` +
      `<path d="M41.613 15.931c0-1.605.994-2.93 2.227-2.931H55v18.137C55 33.26 53.68 35 52.05 35h-40.1C10.32 35 9 33.259 9 31.137V13h11.16c1.233 0 2.227 1.323 2.227 2.928v.022c0 1.605 1.005 2.901 2.237 2.901h14.752c1.232 0 2.237-1.308 2.237-2.913v-.007z" fill="${contentColor}"/>` +
      `</g></g></svg>`,
  );
}

function extractNumericHeight(style: unknown): number | undefined {
  if (!style) return undefined;
  if (Array.isArray(style)) {
    for (let i = style.length - 1; i >= 0; i -= 1) {
      const h = extractNumericHeight(style[i]);
      if (h !== undefined) return h;
    }
    return undefined;
  }
  if (typeof style === "object" && "height" in style) {
    const raw = (style as { height?: unknown }).height;
    if (typeof raw === "number" && Number.isFinite(raw) && raw > 0) return raw;
    if (typeof raw === "string") {
      const n = parseFloat(raw);
      if (Number.isFinite(n) && n > 0 && !raw.includes("%")) return n;
    }
  }
  return undefined;
}

function DefaultEmptyImage(props?: { height?: number }): JSX.Element {
  const { token } = useToken();
  const src = computed(() => {
    const t = token();
    return buildDefaultEmptySvg(
      blendOverBg(t.colorFillTertiary, t.colorBgContainer),
      blendOverBg(t.colorTextQuaternary, t.colorBgContainer),
      blendOverBg(t.colorFill, t.colorBgContainer),
      blendOverBg(t.colorFillSecondary, t.colorBgContainer),
      t.colorBgContainer,
    );
  });
  const h = () => props?.height ?? 100;
  const w = () => (props?.height !== undefined ? Math.round(props.height * (184 / 152)) : 120);
  return (
    <Image
      src={src()}
      style={{
        width: w(),
        height: h(),
        objectFit: "contain",
      }}
    />
  );
}

function SimpleEmptyImage(props?: { height?: number }): JSX.Element {
  const { token } = useToken();
  const src = computed(() => {
    const t = token();
    return buildSimpleEmptySvg(
      blendOverBg(t.colorFill, t.colorBgContainer),
      blendOverBg(t.colorFillTertiary, t.colorBgContainer),
      blendOverBg(t.colorFillQuaternary, t.colorBgContainer),
    );
  });
  const h = () => props?.height ?? 40;
  const w = () => (props?.height !== undefined ? Math.round(props.height * (64 / 41)) : 64);
  return (
    <Image
      src={src()}
      style={{
        width: w(),
        height: h(),
        objectFit: "contain",
      }}
    />
  );
}

export const PRESENTED_IMAGE_DEFAULT: JSX.Element = () => <DefaultEmptyImage />;
export const PRESENTED_IMAGE_SIMPLE: JSX.Element = () => <SimpleEmptyImage />;

function EmptyBase(props: EmptyProps): JSX.Element {
  const locale = useLocale();
  const { token } = useToken();
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const isSimple = () => props.image === PRESENTED_IMAGE_SIMPLE;

  const descriptionNode = computed<JSX.Element>(() => {
    if (props.description === null || props.description === false) return null;
    if (props.description !== undefined) return props.description;
    return locale().Empty.description;
  });

  const renderImage = (): JSX.Element => {
    const img = props.image;
    if (img === null || img === false) return null;
    const customH = extractNumericHeight(props.imageStyle) ?? extractNumericHeight(sem().styles.image);
    if (img === undefined || img === PRESENTED_IMAGE_DEFAULT) {
      return customH !== undefined ? <DefaultEmptyImage height={customH} /> : PRESENTED_IMAGE_DEFAULT;
    }
    if (img === PRESENTED_IMAGE_SIMPLE) {
      return customH !== undefined ? <SimpleEmptyImage height={customH} /> : PRESENTED_IMAGE_SIMPLE;
    }
    if (typeof img === "string") {
      return (
        <Image
          src={img}
          style={mergeStyles(
            {
              width: 120,
              height: 100,
              objectFit: "contain",
            },
            sem().styles.image as StyleProp<ImageStyle>,
            props.imageStyle as StyleProp<ImageStyle>,
          )}
        />
      );
    }
    return img;
  };

  return (
    <View
      class={cx(
        props.rootClass,
        props.class,
        sem().classes.root,
      )}
      style={mergeStyles(
        {
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: isSimple() ? token().marginXS : token().marginXL,
          paddingHorizontal: token().padding,
          gap: 8,
        },
        sem().styles.root,
        props.style,
      )}
    >
      <If when={props.image !== null && props.image !== false}>
        <View
          class={sem().classes.image}
          style={mergeStyles(
            {
              alignItems: "center",
              justifyContent: "center",
              marginBottom: isSimple() ? 4 : 8,
            },
            sem().styles.image,
            typeof props.image === "string" ? undefined : (props.imageStyle as StyleProp<ViewStyle>),
          )}
        >
          {renderImage}
        </View>
      </If>

      <If when={descriptionNode() !== null && descriptionNode() !== false}>
        <View
          class={sem().classes.description}
          style={sem().styles.description}
        >
          {() =>
            renderNode(descriptionNode(), {
              fontSize: token().fontSize,
              color: token().colorTextDescription,
              textAlign: "center",
            })
          }
        </View>
      </If>

      <If when={props.children !== undefined && props.children !== null && props.children !== false}>
        <View
          class={sem().classes.footer}
          style={mergeStyles({ marginTop: token().margin }, sem().styles.footer)}
        >
          {props.children}
        </View>
      </If>
    </View>
  );
}

export const Empty = Object.assign(EmptyBase, {
  PRESENTED_IMAGE_DEFAULT,
  PRESENTED_IMAGE_SIMPLE,
});

export default Empty;
