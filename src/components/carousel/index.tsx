import { Animated, cleanup, computed, createAnimatedValue, Easing, effect, signal, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { clamp, cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useLocale } from "../config-provider";
import { Icon } from "../icon";

export type CarouselEffect = "scrollx" | "fade";
export type DotPlacement = "top" | "bottom" | "start" | "end";

export interface CarouselRef {
  goTo: (slide: number, dontAnimate?: boolean) => void;
  next: () => void;
  prev: () => void;
  autoPlay: (playType?: "update" | "leave" | "blur") => void;
}

export interface CarouselProps {
  autoplay?: boolean | { dotDuration?: boolean };
  autoplaySpeed?: number;
  dotPlacement?: DotPlacement;
  /** @deprecated Please use `dotPlacement` instead */
  dotPosition?: DotPlacement | "left" | "right";
  dots?: boolean | { class?: string };
  arrows?: boolean;
  prevArrow?: JSX.Element;
  nextArrow?: JSX.Element;
  effect?: CarouselEffect;
  infinite?: boolean;
  initialSlide?: number;
  speed?: number;
  slickGoTo?: number;
  waitForAnimate?: boolean;
  beforeChange?: (current: number, next: number) => void;
  afterChange?: (current: number) => void;
  onSwipe?: (direction: string) => void;
  onInit?: () => void;
  onReInit?: () => void;
  onEdge?: (direction: string) => void;
  ref?: CarouselRef | ((api: CarouselRef) => void);
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

function flattenSlides(node: JSX.Element): JSX.Element[] {
  if (node === null || node === undefined || node === false || node === true) return [];
  if (Array.isArray(node)) {
    const out: JSX.Element[] = [];
    for (const item of node) {
      out.push(...flattenSlides(item));
    }
    return out;
  }
  return [node];
}

function normalizeDotPlacement(
  placement: DotPlacement | undefined,
  position: (DotPlacement | "left" | "right") | undefined,
): DotPlacement {
  const raw = placement ?? position ?? "bottom";
  if (raw === "left") return "start";
  if (raw === "right") return "end";
  return raw;
}

export function Carousel(props: CarouselProps): JSX.Element {
  const locale = useLocale();
  const { token } = useToken();

  const slides = computed(() => flattenSlides(props.children));
  const slideCount = computed(() => slides().length);

  const current = signal(
    Math.max(0, Math.min(props.initialSlide ?? 0, Math.max(0, slides().length - 1))),
  );
  const containerWidth = signal(0);
  const containerHeight = signal(0);
  const hovered = signal(false);
  const isAnimating = signal(false);

  const translateX = createAnimatedValue(0);
  const dotProgress = createAnimatedValue(0);
  const fadeMap = new Map<number, ReturnType<typeof createAnimatedValue>>();

  const getFadeAnim = (idx: number) => {
    let val = fadeMap.get(idx);
    if (!val) {
      val = createAnimatedValue(idx === current() ? 1 : 0);
      fadeMap.set(idx, val);
    }
    return val;
  };

  const effectMode = (): CarouselEffect => props.effect ?? "scrollx";
  const isInfinite = () => props.infinite !== false;
  const speed = () => props.speed ?? 500;
  const autoplaySpeed = () => props.autoplaySpeed ?? 3000;
  const isAutoplay = () => Boolean(props.autoplay);
  const showDotDuration = () =>
    typeof props.autoplay === "object" && props.autoplay !== null && Boolean(props.autoplay.dotDuration);

  const placement = computed(() => normalizeDotPlacement(props.dotPlacement, props.dotPosition));
  const isVerticalDots = computed(() => placement() === "start" || placement() === "end");
  const showDots = () => props.dots !== false && slideCount() > 0;
  const dotsCustomClass = () =>
    typeof props.dots === "object" && props.dots !== null ? props.dots.class : undefined;

  let dotAnimHandle: { stop: () => void } | null = null;

  const restartDotProgress = () => {
    dotAnimHandle?.stop();
    if (!isAutoplay() || !showDotDuration() || hovered()) {
      dotProgress.set(0);
      return;
    }
    dotProgress.set(0);
    const anim = Animated.timing(dotProgress, {
      toValue: 1,
      duration: autoplaySpeed(),
      easing: "linear",
    });
    dotAnimHandle = anim;
    anim.start();
  };

  const goTo = (target: number, dontAnimate = false) => {
    const count = slideCount();
    if (count === 0) return;
    if (props.waitForAnimate && isAnimating() && !dontAnimate) return;

    let nextIdx = target;
    if (isInfinite()) {
      nextIdx = ((target % count) + count) % count;
    } else {
      if (target < 0) props.onEdge?.("left");
      if (target >= count) props.onEdge?.("right");
      nextIdx = clamp(target, 0, count - 1);
    }

    const prevIdx = current();
    if (nextIdx === prevIdx && !dontAnimate) return;

    props.beforeChange?.(prevIdx, nextIdx);
    current.set(nextIdx);
    restartDotProgress();

    const ease = Easing.bezier(0.215, 0.61, 0.355, 1);

    if (effectMode() === "fade") {
      const anims: ReturnType<typeof Animated.timing>[] = [];
      for (let i = 0; i < count; i++) {
        const a = getFadeAnim(i);
        if (dontAnimate) {
          a.set(i === nextIdx ? 1 : 0);
        } else {
          anims.push(
            Animated.timing(a, {
              toValue: i === nextIdx ? 1 : 0,
              duration: speed(),
              easing: ease,
            }),
          );
        }
      }
      if (dontAnimate || anims.length === 0) {
        props.afterChange?.(nextIdx);
      } else {
        isAnimating.set(true);
        Animated.parallel(anims).start(() => {
          isAnimating.set(false);
          props.afterChange?.(nextIdx);
        });
      }
      return;
    }

    const targetX = -nextIdx * containerWidth();
    if (dontAnimate || containerWidth() <= 0) {
      translateX.set(targetX);
      props.afterChange?.(nextIdx);
    } else {
      isAnimating.set(true);
      Animated.timing(translateX, {
        toValue: targetX,
        duration: speed(),
        easing: ease,
      }).start(() => {
        isAnimating.set(false);
        props.afterChange?.(nextIdx);
      });
    }
  };

  const next = () => {
    props.onSwipe?.("left");
    goTo(current() + 1);
  };

  const prev = () => {
    props.onSwipe?.("right");
    goTo(current() - 1);
  };

  // Sync scrollx offset when container width updates
  effect(() => {
    const w = containerWidth();
    if (effectMode() === "scrollx" && w > 0) {
      translateX.set(-current() * w);
    }
  });

  // React to controlled slickGoTo prop
  effect(() => {
    const target = props.slickGoTo;
    if (typeof target === "number" && Number.isFinite(target)) {
      goTo(target);
    }
  });

  // Expose imperative CarouselRef
  const api: CarouselRef = {
    goTo,
    next,
    prev,
    autoPlay: () => restartDotProgress(),
  };
  if (typeof props.ref === "function") {
    props.ref(api);
  } else if (props.ref && typeof props.ref === "object") {
    Object.assign(props.ref, api);
  }

  // Lifecycle init callback
  props.onInit?.();

  // Autoplay timer with proper cleanup
  let timer: ReturnType<typeof setInterval> | null = null;
  effect(() => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    const count = slideCount();
    if (isAutoplay() && count > 1 && !hovered()) {
      restartDotProgress();
      timer = setInterval(() => {
        goTo(current() + 1);
      }, autoplaySpeed());
    } else {
      dotAnimHandle?.stop();
      dotProgress.set(0);
    }
  });

  cleanup(() => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    dotAnimHandle?.stop();
  });

  const arrowBtnStyle = (side: "left" | "right"): ViewStyle => ({
    position: "absolute",
    top: "50%",
    marginTop: -14,
    left: side === "left" ? 12 : undefined,
    right: side === "right" ? 12 : undefined,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.28)",
    zIndex: 3,
    cursor: "pointer",
  });

  const dotsContainerStyle = computed<ViewStyle>(() => {
    const p = placement();
    if (p === "top") {
      return {
        position: "absolute",
        top: 12,
        left: 0,
        right: 0,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 6,
        zIndex: 3,
      };
    }
    if (p === "start") {
      return {
        position: "absolute",
        left: 12,
        top: 0,
        bottom: 0,
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 6,
        zIndex: 3,
      };
    }
    if (p === "end") {
      return {
        position: "absolute",
        right: 12,
        top: 0,
        bottom: 0,
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 6,
        zIndex: 3,
      };
    }
    return {
      position: "absolute",
      bottom: 12,
      left: 0,
      right: 0,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 6,
      zIndex: 3,
    };
  });

  return (
    <View
      class={cx(props.rootClass, props.class)}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onLayout={(e) => {
        const w = e.bounds.size.width;
        const h = e.bounds.size.height;
        if (Math.abs(w - containerWidth()) > 0.5) containerWidth.set(w);
        if (Math.abs(h - containerHeight()) > 0.5) containerHeight.set(h);
      }}
      style={mergeStyles(
        {
          position: "relative",
          overflow: "hidden",
          width: "100%",
        },
        props.style,
      )}
    >
      <If when={effectMode() === "scrollx"}>
        <View
          style={{
            flexDirection: "row",
            width: containerWidth() > 0 ? containerWidth() * Math.max(1, slideCount()) : "100%",
            transform: [{ translateX }],
          }}
        >
          <Each of={slides()}>
            {(slide) => (
              <View
                style={{
                  width: containerWidth() > 0 ? containerWidth() : "100%",
                  flexShrink: 0,
                }}
              >
                {slide()}
              </View>
            )}
          </Each>
        </View>
      </If>

      <If when={effectMode() === "fade"}>
        <View style={{ position: "relative", width: "100%", minHeight: Math.max(1, containerHeight()) }}>
          <Each of={slides()}>
            {(slide, idx) => {
              const isActive = () => current() === idx();
              const opacity = getFadeAnim(idx());
              return (
                <View
                  style={{
                    position: idx() === 0 ? "relative" : "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    opacity,
                    zIndex: isActive() ? 1 : 0,
                    pointerEvents: isActive() ? "auto" : "none",
                  }}
                >
                  {slide()}
                </View>
              );
            }}
          </Each>
        </View>
      </If>

      <If when={Boolean(props.arrows) && slideCount() > 1}>
        <Button
          accessibilityLabel={locale().Carousel.prevSlide}
          disabled={!isInfinite() && current() === 0}
          onPress={prev}
          hoverStyle={{ backgroundColor: "rgba(0,0,0,0.48)" }}
          style={mergeStyles(arrowBtnStyle("left"), {
            opacity: !isInfinite() && current() === 0 ? 0.35 : 1,
          })}
        >
          {() => props.prevArrow ?? <Icon name="left" size={14} color="#ffffff" />}
        </Button>
        <Button
          accessibilityLabel={locale().Carousel.nextSlide}
          disabled={!isInfinite() && current() === slideCount() - 1}
          onPress={next}
          hoverStyle={{ backgroundColor: "rgba(0,0,0,0.48)" }}
          style={mergeStyles(arrowBtnStyle("right"), {
            opacity: !isInfinite() && current() === slideCount() - 1 ? 0.35 : 1,
          })}
        >
          {() => props.nextArrow ?? <Icon name="right" size={14} color="#ffffff" />}
        </Button>
      </If>

      <If when={showDots()}>
        <View
          class={dotsCustomClass()}
          style={dotsContainerStyle()}
        >
          <Each of={slides()}>
            {(_, idx) => {
              const isActive = () => current() === idx();
              const w = () => (isVerticalDots() ? 3 : isActive() ? 24 : 16);
              const h = () => (isVerticalDots() ? (isActive() ? 24 : 16) : 3);
              return (
                <Button
                  accessibilityLabel={`Slide ${idx() + 1}`}
                  onPress={() => goTo(idx())}
                  style={{
                    width: w(),
                    height: h(),
                    borderRadius: 2,
                    backgroundColor: isActive() && !showDotDuration()
                      ? "#ffffff"
                      : "rgba(255,255,255,0.42)",
                    overflow: "hidden",
                    cursor: "pointer",
                    transitionProperty: "all",
                    transitionDuration: 220,
                  }}
                >
                  <If when={isActive() && showDotDuration()}>
                    <View
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: token().colorWhite,
                        transform: isVerticalDots()
                          ? [{ scaleY: dotProgress }]
                          : [{ scaleX: dotProgress }],
                      }}
                    />
                  </If>
                </Button>
              );
            }}
          </Each>
        </View>
      </If>
    </View>
  );
}

export default Carousel;
