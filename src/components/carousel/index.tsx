import { Animated, cleanup, computed, createAnimatedValue, effect, signal, untracked, View } from "nsh";
import type { JSX, ViewRef, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { EASE_OUT } from "../_constant/motion";
import { isArray, isFiniteNumber, isFunc, isNullish, isObject } from "../_utils/is";
import { clamp, cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig, useLocale } from "../config-provider";
import { Down, Left, Right, Up } from "../_icons";
import type { CarouselEffect, DotPlacement, CarouselRef, CarouselProps } from "./types";

export type { CarouselEffect, DotPlacement, CarouselRef, CarouselProps } from "./types";

function flattenSlides(node: JSX.Element): JSX.Element[] {
  if (isNullish(node) || node === false || node === true) return [];
  if (isArray(node)) {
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
  const cfg = useConfig();
  const locale = useLocale();
  const { token } = useToken();
  const isRtl = () => Boolean(props.rtl ?? (cfg.direction() === "rtl"));

  const slides = computed(() => flattenSlides(props.children));
  const slideCount = computed(() => slides().length);

  const current = signal(
    Math.max(0, Math.min(props.initialSlide ?? 0, Math.max(0, slides().length - 1))),
  );
  const containerWidth = signal(0);
  const containerHeight = signal(0);
  const hovered = signal(false);
  const isAnimating = signal(false);
  const dotsRef = signal<ViewRef | null>(null);
  let dotsMounted = false;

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
    isObject(props.autoplay) && Boolean(props.autoplay.dotDuration);

  const placement = computed(() => normalizeDotPlacement(props.dotPlacement, props.dotPosition));
  const isVerticalDots = computed(() => placement() === "start" || placement() === "end");
  const showDots = () => props.dots !== false && slideCount() > 0;
  const dotsCustomClass = () =>
    isObject(props.dots) ? props.dots.class : undefined;

  let dotAnimHandle: { stop: () => void } | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let animGen = 0;
  let activeSlideAnim: { stop: () => void } | null = null;
  const shouldPauseOnHover = () => props.pauseOnHover !== false;

  const clearAutoplayTimer = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };

  const scheduleAutoplayNext = () => {
    clearAutoplayTimer();
    const count = slideCount();
    if (!isAutoplay() || count <= 1 || (shouldPauseOnHover() && hovered())) return;
    if (!isInfinite() && current() >= count - 1) return;
    timer = setTimeout(() => {
      goTo(current() + 1);
    }, autoplaySpeed());
  };

  const restartDotProgress = () => {
    dotAnimHandle?.stop();
    const count = slideCount();
    if (
      !isAutoplay() ||
      !showDotDuration() ||
      (shouldPauseOnHover() && hovered()) ||
      (!isInfinite() && current() >= count - 1) ||
      token().motion === false
    ) {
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
    if (dotsMounted && !dontAnimate && token().motion !== false) {
      dotsRef()?.animateLayout?.({
        type: "bezier",
        bezier: [0.215, 0.61, 0.355, 1],
        duration: 300,
      });
    }
    dotsMounted = true;
    current.set(nextIdx);

    const skipAnim = dontAnimate || token().motion === false;
    animGen += 1;
    const gen = animGen;
    activeSlideAnim?.stop();
    activeSlideAnim = null;

    if (effectMode() === "fade") {
      const anims: ReturnType<typeof Animated.timing>[] = [];
      for (let i = 0; i < count; i++) {
        const a = getFadeAnim(i);
        if (skipAnim) {
          a.set(i === nextIdx ? 1 : 0);
        } else {
          anims.push(
            Animated.timing(a, {
              toValue: i === nextIdx ? 1 : 0,
              duration: speed(),
              easing: EASE_OUT,
            }),
          );
        }
      }
      if (skipAnim || anims.length === 0) {
        isAnimating.set(false);
        props.afterChange?.(nextIdx);
      } else {
        isAnimating.set(true);
        const anim = Animated.parallel(anims);
        activeSlideAnim = anim;
        anim.start(() => {
          if (gen !== animGen) return;
          activeSlideAnim = null;
          isAnimating.set(false);
          props.afterChange?.(nextIdx);
        });
      }
      return;
    }

    const targetX = -nextIdx * containerWidth();
    if (skipAnim || containerWidth() <= 0) {
      translateX.set(targetX);
      isAnimating.set(false);
      props.afterChange?.(nextIdx);
    } else {
      isAnimating.set(true);
      const anim = Animated.timing(translateX, {
        toValue: targetX,
        duration: speed(),
        easing: EASE_OUT,
      });
      activeSlideAnim = anim;
      anim.start(() => {
        if (gen !== animGen) return;
        activeSlideAnim = null;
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

  // Sync scrollx offset only when container width changes (don't snap active slide animation)
  effect(() => {
    const w = containerWidth();
    if (effectMode() === "scrollx" && w > 0 && !untracked(() => isAnimating())) {
      translateX.set(-untracked(() => current()) * w);
    }
  });

  // React to controlled slickGoTo prop
  effect(() => {
    const target = props.slickGoTo;
    if (isFiniteNumber(target)) {
      untracked(() => goTo(target));
    }
  });

  // Expose imperative CarouselRef
  const api: CarouselRef = {
    goTo,
    next,
    prev,
    autoPlay: () => {
      restartDotProgress();
      scheduleAutoplayNext();
    },
  };
  if (isFunc(props.ref)) {
    props.ref(api);
  } else if (isObject(props.ref)) {
    Object.assign(props.ref, api);
  }

  // Lifecycle init callback
  props.onInit?.();

  // Autoplay timer with proper cleanup
  effect(() => {
    clearAutoplayTimer();
    const cur = current();
    const count = slideCount();
    // Prune stale animation entries when slides are removed
    if (fadeMap.size > count) {
      for (const idx of fadeMap.keys()) {
        if (idx >= count) fadeMap.delete(idx);
      }
    }
    const paused = shouldPauseOnHover() && hovered();
    if (isAutoplay() && count > 1 && !paused && (isInfinite() || cur < count - 1)) {
      restartDotProgress();
      scheduleAutoplayNext();
    } else {
      dotAnimHandle?.stop();
      dotProgress.set(0);
    }
  });

  cleanup(() => {
    animGen += 1;
    activeSlideAnim?.stop();
    activeSlideAnim = null;
    clearAutoplayTimer();
    dotAnimHandle?.stop();
    fadeMap.clear();
  });

  const arrowBtnStyle = (side: "left" | "right"): ViewStyle => {
    if (isVerticalDots()) {
      return {
        position: "absolute",
        left: "50%",
        marginLeft: -8,
        top: side === "left" ? 8 : undefined,
        bottom: side === "right" ? 8 : undefined,
        width: 16,
        height: 16,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "transparent",
        opacity: 0.4,
        zIndex: 3,
        cursor: "pointer",
        transitionProperty: "opacity",
        transitionDuration: 300,
      };
    }
    return {
      position: "absolute",
      top: "50%",
      marginTop: -8,
      left: side === "left" ? 8 : undefined,
      right: side === "right" ? 8 : undefined,
      width: 16,
      height: 16,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "transparent",
      opacity: 0.4,
      zIndex: 3,
      cursor: "pointer",
      transitionProperty: "opacity",
      transitionDuration: 300,
    };
  };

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
        gap: 8,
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
        gap: 8,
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
        gap: 8,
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
      gap: 8,
      zIndex: 3,
    };
  });

  return (
    <View
      focusable
      focusVisibleStyle={{
        outlineWidth: 2,
        outlineOffset: 1,
        outlineColor: token().colorPrimaryBorder,
        outlineStyle: "solid",
      }}
      onKeyDown={(e) => {
        if (isVerticalDots()) {
          if (e.key === "ArrowDown") next();
          else if (e.key === "ArrowUp") prev();
        } else {
          if (e.key === (isRtl() ? "ArrowLeft" : "ArrowRight")) next();
          else if (e.key === (isRtl() ? "ArrowRight" : "ArrowLeft")) prev();
        }
      }}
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
        <View style={{ position: "relative", width: "100%" }}>
          <Each of={slides()}>
            {(slide, idx) => {
              const isActive = () => current() === idx();
              const opacity = getFadeAnim(idx());
              return (
                <View
                  style={{
                    position: isActive() ? "relative" : "absolute",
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
          hoverStyle={!isInfinite() && current() === 0 ? undefined : { opacity: 1 }}
          style={mergeStyles(arrowBtnStyle("left"), {
            opacity: !isInfinite() && current() === 0 ? 0 : 0.4,
            pointerEvents: !isInfinite() && current() === 0 ? "none" : "auto",
          })}
        >
          {() =>
            props.prevArrow ?? (isVerticalDots()
              ? <Up size={16} color="#ffffff" strokeWidth={2} />
              : <Left size={16} color="#ffffff" strokeWidth={2} />)
          }
        </Button>
        <Button
          accessibilityLabel={locale().Carousel.nextSlide}
          disabled={!isInfinite() && current() === slideCount() - 1}
          onPress={next}
          hoverStyle={!isInfinite() && current() === slideCount() - 1 ? undefined : { opacity: 1 }}
          style={mergeStyles(arrowBtnStyle("right"), {
            opacity: !isInfinite() && current() === slideCount() - 1 ? 0 : 0.4,
            pointerEvents: !isInfinite() && current() === slideCount() - 1 ? "none" : "auto",
          })}
        >
          {() =>
            props.nextArrow ?? (isVerticalDots()
              ? <Down size={16} color="#ffffff" strokeWidth={2} />
              : <Right size={16} color="#ffffff" strokeWidth={2} />)
          }
        </Button>
      </If>

      <If when={showDots()}>
        <View
          ref={(el) => dotsRef.set(el)}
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
                  hoverStyle={isActive() ? undefined : { opacity: 0.75 }}
                  style={{
                    width: w(),
                    height: h(),
                    borderRadius: 3,
                    backgroundColor: isActive() && showDotDuration() ? "rgba(255, 255, 255, 0.3)" : token().colorWhite,
                    opacity: isActive() ? 1 : 0.3,
                    overflow: "hidden",
                    cursor: "pointer",
                    transitionProperty: "opacity, background-color",
                    transitionDuration: token().motion === false ? 0 : 300,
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
                        transformOrigin: isVerticalDots() ? "top" : "left",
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
