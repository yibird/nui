import { Animated, cleanup, createAnimatedValue, effect, Image, Overlay, signal, View } from "nsh";
import type { Align, JSX, OverlayPosition, Placement, Point, StyleProp, ViewRef, ViewStyle } from "nsh";
import { useToken } from "../../theme";
import { useConfig } from "../config-provider";
import {
  getTransformOrigin,
  mapAntdPlacement,
  resolveFloatingSurfaceColors,
  type AntdPlacement,
} from "../_utils/floating";
import { cachedSvgUri, createSvgUriCache } from "../_utils/svg";
import { EASE_IN_OUT, EASE_OUT, EASE_OUT_CIRC, EASE_OUT_QUINT } from "../_constant/motion";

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
  arrowPointAtCenter?: boolean;
  arrowClass?: string;
  arrowStyle?: StyleProp<ViewStyle>;
  motion?: "slide" | "zoom" | "fade";
  duration?: number;
  easing?: "outQuint" | "outCirc" | "out";
  onPosition?: (pos: OverlayPosition) => void;
  onPressOutside?: () => void;
  onCancel?: () => void;
  onEntered?: () => void;
  onExited?: () => void;
  destroyOnHidden?: boolean;
  children?: JSX.Element;
  style?: StyleProp<ViewStyle>;
  zIndex?: number;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

const ARROW_URI_CACHE = createSvgUriCache(64);

function buildArrowSvgUri(placement: Placement, color: string): string {
  return cachedSvgUri(ARROW_URI_CACHE, `${placement}:${color}`, () => {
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
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${path}" fill="${color}"${transform}/></svg>`;
  });
}

function getArrowStyle(placement: Placement, align: Align, arrowOffset?: number, isRtl = false): ViewStyle {
  const isHoriz = placement === "top" || placement === "bottom";
  const base: ViewStyle = {
    position: "absolute",
    width: isHoriz ? 16 : 8,
    height: isHoriz ? 8 : 16,
    pointerEvents: "none",
    zIndex: 1,
  };
  const effectiveHAlign = isRtl ? (align === "start" ? "end" : align === "end" ? "start" : "center") : align;
  const hPos: ViewStyle =
    arrowOffset !== undefined
      ? { left: arrowOffset - 8 }
      : effectiveHAlign === "start"
        ? { left: 12 }
        : effectiveHAlign === "end"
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

function PopupOverlayActive(props: PopupOverlayProps & { onExitedInternal: () => void; hidden?: boolean }) {
  const { token } = useToken();
  const cfg = useConfig();
  const isRtl = () => cfg.direction() === "rtl";
  const mapped = () => mapAntdPlacement(props.placement ?? "bottomLeft");
  const init0 = mapped();
  const motion0 = props.motion ?? "slide";
  const useMotion0 = token().motion !== false;
  const isHoriz0 = init0.placement === "top" || init0.placement === "bottom";
  const initScaleX = useMotion0 && (motion0 === "zoom" || (motion0 === "slide" && !isHoriz0));
  const initScaleY = useMotion0 && (motion0 === "zoom" || (motion0 === "slide" && isHoriz0));

  const actualPlacement = signal<Placement>(init0.placement);
  const measuredArrowOffset = signal<number | undefined>(undefined);
  const opacity = createAnimatedValue(useMotion0 ? 0 : 1);
  const scaleX = createAnimatedValue(initScaleX ? 0.8 : 1);
  const scaleY = createAnimatedValue(initScaleY ? 0.8 : 1);

  let animGen = 0;
  let activeAnim: { stop: () => void } | null = null;
  let hasEntered = false;

  cleanup(() => {
    animGen += 1;
    activeAnim?.stop();
    activeAnim = null;
  });

  effect(() => {
    const isOpen = Boolean(props.open);
    const init = mapped();
    const motion = props.motion ?? "slide";
    const useMotion = token().motion !== false;
    const dur = useMotion ? (props.duration ?? 200) : 0;
    const isHoriz = init.placement === "top" || init.placement === "bottom";
    const animScaleX = useMotion && (motion === "zoom" || (motion === "slide" && !isHoriz));
    const animScaleY = useMotion && (motion === "zoom" || (motion === "slide" && isHoriz));

    if (isOpen) {
      actualPlacement.set(init.placement);
      if (props.arrow && props.arrowPointAtCenter && props.anchor && "measure" in props.anchor && typeof props.anchor.measure === "function") {
        props.anchor.measure().then((m) => {
          if (!m) return;
          const isH = init.placement === "top" || init.placement === "bottom";
          const aLen = isH ? m.bounds.size.width : m.bounds.size.height;
          if (aLen > 0 && init.align === "start") {
            measuredArrowOffset.set(Math.max(12, Math.round(aLen / 2)));
          } else {
            measuredArrowOffset.set(undefined);
          }
        }).catch(() => {});
      } else {
        measuredArrowOffset.set(undefined);
      }
      animGen += 1;
      const gen = animGen;
      activeAnim?.stop();
      activeAnim = null;
      if (!useMotion || dur <= 0) {
        opacity.set(1);
        scaleX.set(1);
        scaleY.set(1);
        props.onEntered?.();
      } else {
        if (!hasEntered) {
          opacity.set(0);
          scaleX.set(animScaleX ? 0.8 : 1);
          scaleY.set(animScaleY ? 0.8 : 1);
        }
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
        activeAnim = anim;
        anim.start(({ finished }) => {
          if (finished && gen === animGen && props.open) {
            activeAnim = null;
            props.onEntered?.();
          }
        });
      }
      hasEntered = true;
    } else {
      animGen += 1;
      const gen = animGen;
      activeAnim?.stop();
      activeAnim = null;
      if (!useMotion || dur <= 0) {
        opacity.set(0);
        props.onExitedInternal();
        props.onExited?.();
        return;
      }
      const leaveDur = Math.min(dur, 120);
      const anims = [Animated.timing(opacity, { toValue: 0, duration: leaveDur, easing: EASE_IN_OUT })];
      if (animScaleX) anims.push(Animated.timing(scaleX, { toValue: 0.8, duration: leaveDur, easing: EASE_IN_OUT }));
      if (animScaleY) anims.push(Animated.timing(scaleY, { toValue: 0.8, duration: leaveDur, easing: EASE_IN_OUT }));
      const anim = anims.length === 1 ? anims[0] : Animated.parallel(anims);
      activeAnim = anim;
      anim.start(({ finished }) => {
        if (finished && gen === animGen && !props.open) {
          activeAnim = null;
          props.onExitedInternal();
          props.onExited?.();
        }
      });
    }
  });

  const init = () => mapped();
  return (
    <Overlay
      anchor={props.anchor ?? undefined}
      placement={init().placement}
      align={init().align}
      offset={props.offset ?? (props.arrow ? 10 : 4)}
      margin={props.margin ?? 8}
      style={{
        display: props.hidden ? "none" : "flex",
        zIndex: props.zIndex ?? token().zIndexPopupBase + 50,
      }}
      onPosition={(e) => {
        actualPlacement.set(e.placement);
        props.onPosition?.(e);
      }}
      onPressOutside={() => {
        if (props.open) props.onPressOutside?.();
      }}
      onCancel={() => {
        if (props.open) props.onCancel?.();
      }}
    >
      <View
        onMouseEnter={() => {
          if (props.open) props.onMouseEnter?.();
        }}
        onMouseLeave={() => {
          if (props.open) props.onMouseLeave?.();
        }}
        style={[
          {
            position: "relative",
            direction: isRtl() ? "rtl" : "ltr",
            opacity,
            pointerEvents: props.open ? "auto" : "none",
            transformOrigin: getTransformOrigin(actualPlacement(), init().align),
            transform: [{ scaleX }, { scaleY }],
          },
          props.style,
        ]}
      >
        <If when={props.arrow && props.arrowColor}>
          <View
            class={props.arrowClass}
            style={[
              getArrowStyle(
                actualPlacement(),
                init().align,
                props.arrowOffset ?? measuredArrowOffset(),
                isRtl(),
              ),
              props.arrowStyle,
            ]}
          >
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
}

/**
 * Shared 12-placement anchored `<Overlay>` matching antdv-next arrow geometry
 * and `slide-up`/`slide-down`/`slide-left`/`slide-right`/`zoom-big` enter/leave motion.
 * Lazy-mounts animation resources only while open or playing its exit transition.
 */
export function PopupOverlay(props: PopupOverlayProps) {
  const active = signal<boolean>(Boolean(props.open));
  const hasOpened = signal<boolean>(Boolean(props.open));
  effect(() => {
    if (props.open) {
      hasOpened.set(true);
      if (!active()) active.set(true);
    }
  });
  const keepAlive = () => props.destroyOnHidden === false;

  return (
    <If when={keepAlive() ? hasOpened() : active()}>
      {() => (
        <PopupOverlayActive
          {...props}
          hidden={keepAlive() && !active()}
          onExitedInternal={() => {
            if (!props.open) active.set(false);
          }}
        />
      )}
    </If>
  );
}
