import { computed, context, Image, signal, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { mergeStyles } from "../_utils/style";
import { encodeSvgUri } from "../_utils/svg";
import { useToken } from "../../theme";

/**
 * Inherited color context for icons so buttons, tags, menus, avatars, and alerts
 * automatically tint child icons without requiring manual `color` props.
 */
export const IconColorContext = context<(() => string | undefined) | null>(null);

const iconColorSetters = new WeakMap<object, (get: () => string | undefined) => void>();

export function registerIconColorSetter(node: unknown, setter: (get: () => string | undefined) => void): void {
  if (node && typeof node === "object") {
    iconColorSetters.set(node, setter);
  }
}

/**
 * Re-binds the tint color getter on an already-constructed icon element
 * (for example, icons created eagerly inside data arrays like `Menu` `items`).
 * Explicit `color` props always take precedence.
 */
export function bindIconColor(node: unknown, get: () => string | undefined): void {
  if (!node || typeof node !== "object") return;
  const setter = iconColorSetters.get(node);
  if (setter) {
    setter(get);
    return;
  }
  if (Array.isArray(node)) {
    for (const child of node) bindIconColor(child, get);
  }
}

export interface InternalIconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
  spin?: boolean;
  rotate?: number;
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  onClick?: () => void;
  onPress?: () => void;
}

export interface SvgIconProps extends InternalIconProps {
  buildSvg: (color: string, strokeWidth: number, bgColor: string) => string;
}

export { encodeSvgUri };

export function strokeSvg(body: string, color: string, strokeWidth = 1.8): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

export function fillSvg(body: string, fillNone = false): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"${fillNone ? ' fill="none"' : ""}>${body}</svg>`;
}

export function createSvgIcon(
  buildSvg: (color: string, strokeWidth: number, bgColor: string) => string,
): (props: InternalIconProps) => JSX.Element {
  return (props) => <SvgIcon {...props} buildSvg={buildSvg} />;
}

export function SvgIcon(props: SvgIconProps): JSX.Element {
  const { token } = useToken();
  const inheritedColor = IconColorContext();
  const overrideBox = signal<{ get: () => string | undefined } | null>(null);
  const size = () => props.size ?? 16;
  const color = () => props.color ?? overrideBox()?.get() ?? inheritedColor?.() ?? token().colorText;
  const src = computed(() =>
    encodeSvgUri(props.buildSvg(color(), props.strokeWidth ?? 1.8, token().colorBgContainer)),
  );
  const clickable = () => Boolean(props.onClick || props.onPress);

  const img = (
    <Image
      src={src()}
      style={{
        width: size(),
        height: size(),
        objectFit: "contain",
        animationName: props.spin ? "spin" : undefined,
        animationDuration: props.spin ? 1000 : undefined,
        animationTimingFunction: props.spin ? "linear" : undefined,
        animationIterationCount: props.spin ? "infinite" : undefined,
        transform: props.rotate ? [{ rotate: `${props.rotate}deg` }] : undefined,
      }}
    />
  );

  const el = (
    <View
      class={props.class}
      accessibilityLabel={props.accessibilityLabel}
      onPress={clickable() ? () => { props.onClick?.(); props.onPress?.(); } : undefined}
      style={mergeStyles(
        {
          width: size(),
          height: size(),
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          cursor: clickable() ? "pointer" : undefined,
        },
        props.style,
      )}
    >
      {img}
    </View>
  );
  if (el && typeof el === "object") {
    iconColorSetters.set(el, (get) => overrideBox.set({ get }));
  }
  return el;
}
