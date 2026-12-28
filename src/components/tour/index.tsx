import { cleanup, computed, effect, Overlay, signal, View, windowSize } from "nsh";
import type { JSX, ViewRef } from "nsh";
import { useMergedState } from "../_hooks";
import { renderNode } from "../_utils/render";
import { computeFloatingPosition, type AntdPlacement } from "../_utils/floating";
import { resolveSemantic } from "../_utils/semantic";
import { clamp, cx, mergeStyles } from "../_utils/style";
import { useLocale } from "../config-provider";
import { CloseIcon } from "../_icons";
import { useToken } from "../../theme";
import type { TourStepItem, TourProps } from "./types";

export type { TourLocale, TourSemanticName, TourButtonProps, TourStepItem, TourStepProps, TourProps } from "./types";

interface SpotlightRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

function resolveTarget(target: TourStepItem["target"]): ViewRef | null {
  if (!target) return null;
  const resolved = typeof target === "function" ? target() : target;
  return resolved ?? null;
}

export function Tour(props: TourProps): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();

  const [current, setCurrent] = useMergedState<number>(0, {
    value: () => props.current,
    defaultValue: () => props.defaultCurrent,
    onChange: (next) => props.onChange?.(next),
  });

  const rect = signal<SpotlightRect | null>(null);
  let measureSeq = 0;

  const steps = () => props.steps ?? [];
  const total = () => steps().length;
  const stepIndex = () => clamp(current(), 0, Math.max(0, total() - 1));
  const activeStep = (): TourStepItem | undefined => steps()[stepIndex()];
  const isOpen = () => Boolean(props.open && total() > 0);
  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));

  cleanup(() => {
    measureSeq += 1;
  });

  effect(() => {
    if (!isOpen()) {
      rect.set(null);
      return;
    }
    const step = activeStep();
    const ref = resolveTarget(step?.target);
    const seq = (measureSeq += 1);
    if (!ref) {
      rect.set(null);
      return;
    }
    const gapOffset = props.gap?.offset ?? 6;
    const gx = Array.isArray(gapOffset) ? gapOffset[0] : gapOffset;
    const gy = Array.isArray(gapOffset) ? gapOffset[1] : gapOffset;

    ref
      .measure()
      .then((m) => {
        if (seq !== measureSeq) return;
        if (!m) {
          rect.set(null);
          return;
        }
        rect.set({
          x: Math.max(0, m.pagePosition.x - gx),
          y: Math.max(0, m.pagePosition.y - gy),
          width: m.bounds.size.width + gx * 2,
          height: m.bounds.size.height + gy * 2,
        });
      })
      .catch(() => {
        if (seq === measureSeq) rect.set(null);
      });
  });

  const handleClose = () => {
    props.onClose?.(stepIndex());
  };

  const handlePrev = () => {
    const step = activeStep();
    step?.prevButtonProps?.onClick?.();
    if (stepIndex() > 0) setCurrent(stepIndex() - 1);
  };

  const handleNext = () => {
    const step = activeStep();
    step?.nextButtonProps?.onClick?.();
    if (stepIndex() < total() - 1) {
      setCurrent(stepIndex() + 1);
    } else {
      props.onFinish?.();
      props.onClose?.(stepIndex());
    }
  };

  return (
    <If when={isOpen()}>
      {() => {
        const vw = () => windowSize().width || 800;
        const vh = () => windowSize().height || 600;
        const cardWidth = () => Math.min(340, Math.max(240, vw() - 24));
        const estCardHeight = 176;
        const step = () => activeStep() ?? {};
        const effectiveType = () => step().type ?? props.type ?? "default";
        const isPrimary = () => effectiveType() === "primary";
        const cardBg = () => (isPrimary() ? token().colorPrimary : token().colorBgElevated);
        const headingColor = () => (isPrimary() ? "#ffffff" : token().colorTextHeading);
        const descColor = () => (isPrimary() ? "rgba(255,255,255,0.9)" : token().colorText);

        const maskCfg = () => step().mask ?? props.mask ?? true;
        const showMask = () => maskCfg() !== false;
        const maskColor = () => {
          const m = maskCfg();
          if (typeof m === "object" && m.color) return m.color;
          return token().isDark ? "rgba(0,0,0,0.65)" : "rgba(0,0,0,0.5)";
        };
        const showClosable = () => (step().closable ?? props.closable) !== false;
        const showArrow = () => (step().arrow ?? props.arrow) !== false;
        const placement = (): AntdPlacement => step().placement ?? props.placement ?? "bottom";

        const cardPos = () => {
          const r = rect();
          const cw = cardWidth();
          const W = vw();
          const H = vh();
          if (!r) {
            return { left: Math.max(12, (W - cw) / 2), top: Math.max(24, (H - estCardHeight) / 2) };
          }
          const pos = computeFloatingPosition({
            reference: r,
            floating: { width: cw, height: estCardHeight },
            viewport: { width: W, height: H },
            placement: placement(),
            offset: 12,
            margin: 12,
            flip: true,
            shift: true,
          });
          return { left: pos.x, top: pos.y };
        };

        const defaultActions = (
          <View
            class={cx(semantic().classes.actions, step().classes?.actions)}
            style={mergeStyles({ flexDirection: "row", alignItems: "center", gap: 8 }, semantic().styles.actions, step().styles?.actions)}
          >
            <If when={stepIndex() > 0}>
              <View
                role="button"
                class={step().prevButtonProps?.class}
                onPress={handlePrev}
                hoverStyle={{
                  backgroundColor: isPrimary() ? "rgba(255,255,255,0.15)" : token().colorBgContainer,
                  borderColor: isPrimary() ? "transparent" : token().colorPrimaryHover,
                }}
                style={mergeStyles(
                  {
                    height: 24,
                    paddingHorizontal: 8,
                    borderRadius: token().borderRadiusSM,
                    borderWidth: 1,
                    borderColor: isPrimary() ? "rgba(255,255,255,0.15)" : token().colorBorder,
                    backgroundColor: isPrimary() ? token().colorPrimary : token().colorBgContainer,
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    transitionProperty: "all",
                    transitionDuration: 200,
                  },
                  step().prevButtonProps?.style,
                )}
              >
                {renderNode(step().prevButtonProps?.children ?? locale().Tour.Previous, {
                  fontSize: token().fontSizeSM,
                  color: isPrimary() ? token().colorTextLightSolid : token().colorText,
                })}
              </View>
            </If>
            <View
              role="button"
              class={step().nextButtonProps?.class}
              onPress={handleNext}
              hoverStyle={{
                backgroundColor: isPrimary() ? "rgb(240,240,240)" : token().colorPrimaryHover,
              }}
              style={mergeStyles(
                {
                  height: 24,
                  paddingHorizontal: 8,
                  borderRadius: token().borderRadiusSM,
                  backgroundColor: isPrimary() ? token().colorWhite : token().colorPrimary,
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  transitionProperty: "all",
                  transitionDuration: 200,
                },
                step().nextButtonProps?.style,
              )}
            >
              {renderNode(
                step().nextButtonProps?.children ??
                  (stepIndex() === total() - 1 ? locale().Tour.Finish : locale().Tour.Next),
                {
                  fontSize: token().fontSizeSM,
                  fontWeight: "400",
                  color: isPrimary() ? token().colorPrimary : token().colorTextLightSolid,
                },
              )}
            </View>
          </View>
        );

        return (
          <Overlay
            onCancel={handleClose}
            style={{
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: props.zIndex ?? token().zIndexPopupBase + 1,
              pointerEvents: "box-none",
            }}
          >
            {/* Spotlight mask panels */}
            <If when={showMask()}>
              <If
                when={rect()}
                else={
                  <View
                    class={cx(semantic().classes.mask, step().classes?.mask)}
                    style={mergeStyles(
                      {
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: maskColor(),
                      },
                      semantic().styles.mask,
                      step().styles?.mask,
                    )}
                  />
                }
              >
                {(r) => (
                  <>
                    {/* Top panel */}
                    <View
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: r().y,
                        backgroundColor: maskColor(),
                      }}
                    />
                    {/* Bottom panel */}
                    <View
                      style={{
                        position: "absolute",
                        top: r().y + r().height,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: maskColor(),
                      }}
                    />
                    {/* Left panel */}
                    <View
                      style={{
                        position: "absolute",
                        top: r().y,
                        left: 0,
                        width: r().x,
                        height: r().height,
                        backgroundColor: maskColor(),
                      }}
                    />
                    {/* Right panel */}
                    <View
                      style={{
                        position: "absolute",
                        top: r().y,
                        left: r().x + r().width,
                        right: 0,
                        height: r().height,
                        backgroundColor: maskColor(),
                      }}
                    />
                    {/* Highlight cutout area */}
                    <View
                      style={{
                        position: "absolute",
                        top: r().y,
                        left: r().x,
                        width: r().width,
                        height: r().height,
                        borderRadius: props.gap?.radius ?? 2,
                        pointerEvents: props.disabledInteraction ? "auto" : "none",
                        transitionProperty: "all",
                        transitionDuration: 300,
                      }}
                    />
                  </>
                )}
              </If>
            </If>

            {/* Step card */}
            <View
              class={cx(
                props.rootClass,
                props.class,
                semantic().classes.root,
                semantic().classes.section,
                step().class,
                step().classes?.section,
              )}
              style={mergeStyles(
                {
                  position: "absolute",
                  left: cardPos().left,
                  top: cardPos().top,
                  width: cardWidth(),
                  borderRadius: isPrimary() ? token().borderRadius : token().borderRadiusLG,
                  backgroundColor: cardBg(),
                  boxShadow: token().boxShadowTertiary,
                  padding: 16,
                  borderWidth: !isPrimary() && token().isDark ? 1 : 0,
                  borderColor: token().colorBorderSecondary,
                },
                semantic().styles.root,
                semantic().styles.section,
                props.style,
                step().style,
                step().styles?.section,
              )}
            >
              {/* Small directional arrow when anchored */}
              <If when={showArrow() && Boolean(rect())}>
                <View
                  style={{
                    position: "absolute",
                    width: 10,
                    height: 10,
                    backgroundColor: cardBg(),
                    transform: [{ rotate: "45deg" }],
                    pointerEvents: "none",
                    ...(placement().startsWith("top")
                      ? { bottom: -5, left: "50%", marginLeft: -5 }
                      : placement().startsWith("left")
                        ? { right: -5, top: 24 }
                        : placement().startsWith("right")
                          ? { left: -5, top: 24 }
                          : { top: -5, left: "50%", marginLeft: -5 }),
                  }}
                />
              </If>

              {/* Header */}
              <View
                class={cx(semantic().classes.header, step().classes?.header)}
                style={mergeStyles(
                  {
                    flexDirection: "row",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 8,
                    marginBottom: step().description !== undefined || step().cover !== undefined ? 8 : 12,
                  },
                  semantic().styles.header,
                  step().styles?.header,
                )}
              >
                <View
                  class={cx(semantic().classes.title, step().classes?.title)}
                  style={mergeStyles({ flex: 1 }, semantic().styles.title, step().styles?.title)}
                >
                  {renderNode(step().title, {
                    fontSize: token().fontSizeLG,
                    fontWeight: "600",
                    color: headingColor(),
                  })}
                </View>

                <If when={showClosable()}>
                  <View
                    role="button"
                    class={cx(semantic().classes.close, step().classes?.close)}
                    accessibilityLabel={locale().global.close}
                    onPress={handleClose}
                    hoverStyle={{
                      backgroundColor: isPrimary() ? "rgba(255,255,255,0.15)" : token().colorBgTextHover,
                    }}
                    style={mergeStyles(
                      {
                        width: 22,
                        height: 22,
                        borderRadius: token().borderRadiusSM,
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        transitionProperty: "all",
                        transitionDuration: 200,
                      },
                      semantic().styles.close,
                      step().styles?.close,
                    )}
                  >
                    <If
                      when={step().closeIcon !== undefined || props.closeIcon !== undefined}
                      else={<CloseIcon size={14} color={isPrimary() ? token().colorTextLightSolid : token().colorIcon} />}
                    >
                      {renderNode(step().closeIcon ?? props.closeIcon)}
                    </If>
                  </View>
                </If>
              </View>

              {/* Cover */}
              <If when={step().cover !== undefined && step().cover !== null && step().cover !== false}>
                <View
                  class={cx(semantic().classes.cover, step().classes?.cover)}
                  style={mergeStyles(
                    { marginBottom: 10, borderRadius: token().borderRadiusSM, overflow: "hidden" },
                    semantic().styles.cover,
                    step().styles?.cover,
                  )}
                >
                  {renderNode(step().cover)}
                </View>
              </If>

              {/* Description */}
              <If when={step().description !== undefined && step().description !== null && step().description !== false}>
                <View
                  class={cx(semantic().classes.description, step().classes?.description)}
                  style={mergeStyles({ marginBottom: 16 }, semantic().styles.description, step().styles?.description)}
                >
                  {renderNode(step().description, {
                    fontSize: token().fontSize,
                    lineHeight: Math.round(token().fontSize * token().lineHeight),
                    color: descColor(),
                  })}
                </View>
              </If>

              {/* Footer: indicators + actions */}
              <View
                class={cx(semantic().classes.footer, step().classes?.footer)}
                style={mergeStyles(
                  {
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  },
                  semantic().styles.footer,
                  step().styles?.footer,
                )}
              >
                <View
                  class={cx(semantic().classes.indicators, step().classes?.indicators)}
                  style={mergeStyles(
                    { flexDirection: "row", alignItems: "center", gap: 6 },
                    semantic().styles.indicators,
                    step().styles?.indicators,
                  )}
                >
                  <If
                    when={props.indicatorsRender}
                    else={
                      <Each of={steps()} key={(_, i) => i}>
                        {(_, i) => {
                          const active = () => i() === stepIndex();
                          return (
                            <View
                              class={cx(semantic().classes.indicator, step().classes?.indicator)}
                              style={mergeStyles(
                                {
                                  width: 6,
                                  height: 6,
                                  borderRadius: 3,
                                  backgroundColor: isPrimary()
                                    ? active()
                                      ? token().colorTextLightSolid
                                      : "rgba(255,255,255,0.15)"
                                    : active()
                                      ? token().colorPrimary
                                      : token().colorFill,
                                },
                                semantic().styles.indicator,
                                step().styles?.indicator,
                              )}
                            />
                          );
                        }}
                      </Each>
                    }
                  >
                    {(fn) => renderNode(fn()(stepIndex(), total()))}
                  </If>
                </View>

                {props.actionsRender
                  ? renderNode(props.actionsRender(defaultActions, { current: stepIndex(), total: total() }))
                  : defaultActions}
              </View>
            </View>
          </Overlay>
        );
      }}
    </If>
  );
}

export default Tour;
