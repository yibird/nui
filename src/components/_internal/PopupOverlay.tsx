import { Animated, cleanup, createAnimatedValue, Image, Overlay, signal, View } from "nsh";
import type { Align, JSX, OverlayPosition, Placement, Point, StyleProp, ViewRef, ViewStyle } from "nsh";
import { useToken } from "../../theme";
import {
  getTransformOrigin,
  mapAntdPlacement,
  resolveFloatingSurfaceColors,
  type AntdPlacement,
} from "../_utils/floating";
import { EASE_OUT, EASE_OUT_CIRC, EASE_OUT_QUINT } from "../_constant/motion";

export {
  mapAntdPlacement,
  resolveFloatingSurfaceColors,
  type AntdPlacement,
};

export interface PopupOverlayProps {
  open: boolean;
  anchor?: ViewRef | Point | null;
  placement?: AntdPlacement;
  offset?: number;
  margin?: number;
  arrow?: boolean;
  arrowColor?: string;
  arrowOffset?: number;
  motion?: "slide" | "zoom" | "fade";
  duration?: number;
  easing?: "outQuint" | "outCirc" | "out";
  onPosition?: (pos: OverlayPosition) => void;
  onPressOutside?: () => void;
  onCancel?: () => void;
  children?: JSX.Element;
  style?: StyleProp<ViewStyle>;
  zIndex?: number;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

const ARROW_URI_CACHE = new Map<string, string>();
const ARROW_URI_CACHE_MAX = 64;

function buildArrowSvgUri(placement: Placement, color: string): string {
  const key = `${placement}:${color}`;
  const cached = ARROW_URI_CACHE.get(key);
  if (cached) return cached;
  // Exact antdv-next rounded pointer arrow geometry (16x8 silhouette rotated per placement)
  const path = "M 0 8 A 4 4 0 0 0 2.8284 6.8284 L 6.5858 3.0711 A 2 2 0 0 1 9.4142 3.0711 L 13.1716 6.8284 A 4 4 0 0 0 16 8 Z";
  let w = 16;
  let h = 8;
  let transform = "";
  if (placement === "top") {
    transform = ` transform="rotate(180 8 4)"`;
  } else if (placement === "left") {
    w = 8;
    h = 16;
    transform = ` transform="translate(8 0) rotate(90)"`;
  } else if (placement === "right") {
    w = 8;
    h = 16;
    transform = ` transform="translate(0 16) rotate(-90)"`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${path}" fill="${color}"${transform}/></svg>`;
  const uri = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  if (ARROW_URI_CACHE.size >= ARROW_URI_CACHE_MAX) {
    const oldest = ARROW_URI_CACHE.keys().next().value;
    if (oldest !== undefined) ARROW_URI_CACHE.delete(oldest);
  }
  ARROW_URI_CACHE.set(key, uri);
  return uri;
}

function getArrowStyle(placement: Placement, align: Align, arrowOffset?: number): ViewStyle {
  const isHoriz = placement === "top" || placement === "bottom";
  const base: ViewStyle = {
    position: "absolute",
    width: isHoriz ? 16 : 8,
    height: isHoriz ? 8 : 16,
    pointerEvents: "none",
    zIndex: 1,
  };
  const hPos: ViewStyle =
    arrowOffset !== undefined
      ? { left: arrowOffset - 8 }
      : align === "start"
        ? { left: 12 }
        : align === "end"
          ? { right: 12 }
          : { left: "50%", marginLeft: -8 };
  const vPos: ViewStyle =
    arrowOffset !== undefined
      ? { top: arrowOffset - 8 }
      : align === "start"
        ? { top: 8 }
        : align === "end"
          ? { bottom: 8 }
          : { top: "50%", marginTop: -8 };

  if (placement === "top") return { ...base, ...hPos, bottom: -8 };
  if (placement === "bottom") return { ...base, ...hPos, top: -8 };
  if (placement === "left") return { ...base, ...vPos, right: -8 };
  return { ...base, ...vPos, left: -8 };
}

/**
 * Shared 12-placement anchored `<Overlay>` matching antdv-next arrow geometry
 * and `slide-up`/`slide-down`/`slide-left`/`slide-right`/`zoom-big` entrance motion.
 */
export function PopupOverlay(props: PopupOverlayProps) {
  const { token } = useToken();
  const mapped = () => mapAntdPlacement(props.placement ?? "bottomLeft");

  return (
    <If when={props.open}>
      {() => {
        const init = mapped();
        const motion = props.motion ?? "slide";
        const useMotion = token().motion !== false;
        const dur = useMotion ? (props.duration ?? 200) : 0;
        const isHoriz = init.placement === "top" || init.placement === "bottom";
        const actualPlacement = signal<Placement>(init.placement);

        const animScaleX = useMotion && (motion === "zoom" || (motion === "slide" && !isHoriz));
        const animScaleY = useMotion && (motion === "zoom" || (motion === "slide" && isHoriz));
        const opacity = createAnimatedValue(useMotion ? 0 : 1);
        const scaleX = createAnimatedValue(animScaleX ? 0.8 : 1);
        const scaleY = createAnimatedValue(animScaleY ? 0.8 : 1);

        if (useMotion) {
          const ease =
            props.easing === "outCirc" || (props.easing === undefined && motion === "zoom")
              ? EASE_OUT_CIRC
              : props.easing === "out"
                ? EASE_OUT
                : EASE_OUT_QUINT;
          const anims = [Animated.timing(opacity, { toValue: 1, duration: dur, easing: ease })];
          if (animScaleX) anims.push(Animated.timing(scaleX, { toValue: 1, duration: dur, easing: ease }));
          if (animScaleY) anims.push(Animated.timing(scaleY, { toValue: 1, duration: dur, easing: ease }));
          const anim = anims.length === 1 ? anims[0] : Animated.parallel(anims);
          anim.start();
          cleanup(() => anim.stop());
        }

        return (
          <Overlay
            anchor={props.anchor ?? undefined}
            placement={init.placement}
            align={init.align}
            offset={props.offset ?? (props.arrow ? 10 : 4)}
            margin={props.margin ?? 8}
            style={{ zIndex: props.zIndex ?? token().zIndexPopupBase + 50 }}
            onPosition={(e) => {
              actualPlacement.set(e.placement);
              props.onPosition?.(e);
            }}
            onPressOutside={() => props.onPressOutside?.()}
            onCancel={() => props.onCancel?.()}
          >
            <View
              onMouseEnter={() => props.onMouseEnter?.()}
              onMouseLeave={() => props.onMouseLeave?.()}
              style={[
                {
                  position: "relative",
                  opacity,
                  transformOrigin: getTransformOrigin(actualPlacement(), init.align),
                  transform: [{ scaleX }, { scaleY }],
                },
                props.style,
              ]}
            >
              <If when={props.arrow && props.arrowColor}>
                <View style={getArrowStyle(actualPlacement(), init.align, props.arrowOffset)}>
                  <Image
                    src={buildArrowSvgUri(actualPlacement(), props.arrowColor!)}
                    style={{ width: "100%", height: "100%", pointerEvents: "none" }}
                  />
                </View>
              </If>
              {props.children}
            </View>
          </Overlay>
        );
      }}
    </If>
  );
}
