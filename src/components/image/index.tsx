import { Animated, batch, cleanup, computed, context, createAnimatedValue, effect, Image as NshImage, Overlay, signal, Text, View } from "nsh";
import type { ImageAsset, JSX, StyleProp, ViewRef, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { EASE_OUT } from "../_constant/motion";
import { useMergedState } from "../_hooks";
import { genUid, renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNames, type SemanticStyles } from "../_utils/semantic";
import { clamp, cx, mergeStyles, parseSize } from "../_utils/style";
import { useToken } from "../../theme";
import { useLocale } from "../config-provider";
import { Close, Eye, Left, Loading, Reload, Right, RotateLeft, RotateRight, SwapHorizontal, SwapVertical, ZoomIn, ZoomOut } from "../_icons";
import type { ImagePopupSemanticName, PreviewConfig, GroupPreviewConfig, ImageProps, ImagePreviewGroupProps } from "./types";

export type { ImageSemanticName, ImagePopupSemanticName, PreviewToolbarInfo, PreviewConfig, GroupPreviewConfig, ImageProps, PreviewGroupItem, ImagePreviewGroupProps } from "./types";

interface PreviewEntry {
  id: string;
  src: string | ImageAsset;
  alt?: string;
  fallback?: string | ImageAsset;
}

interface PreviewGroupContextValue {
  inGroup: boolean;
  previewEnabled: () => boolean;
  mask: () => PreviewConfig["mask"];
  register: (entry: PreviewEntry) => void;
  unregister: (id: string) => void;
  update: (entry: PreviewEntry) => void;
  openAt: (id: string) => void;
}

const PreviewGroupContext = context<PreviewGroupContextValue>({
  inGroup: false,
  previewEnabled: () => true,
  mask: () => undefined,
  register: () => {},
  unregister: () => {},
  update: () => {},
  openAt: () => {},
});

interface LightboxProps {
  open: boolean;
  items: PreviewEntry[];
  current: number;
  fallback?: string | ImageAsset;
  minScale?: number;
  maxScale?: number;
  scaleStep?: number;
  zIndex?: number;
  onClose: () => void;
  onChangeCurrent: (next: number) => void;
  actionsRender?: PreviewConfig["actionsRender"];
  countRender?: PreviewConfig["countRender"];
  imageRender?: PreviewConfig["imageRender"];
  popupClasses?: Partial<SemanticClassNames<ImagePopupSemanticName>>;
  popupStyles?: Partial<SemanticStyles<ImagePopupSemanticName>>;
}

function LightboxOverlay(props: LightboxProps): JSX.Element {
  const { token } = useToken();
  const scale = signal(1);
  const rotate = signal(0);
  const flipX = signal(false);
  const flipY = signal(false);
  const failedSet = signal<Record<number, boolean>>({});
  effect(() => {
    void props.items;
    failedSet.set({});
  });
  const overlayRootRef = signal<ViewRef | null>(null);
  const mounted = signal(Boolean(props.open));
  const maskOpacity = createAnimatedValue(props.open ? 1 : 0);
  const enterScale = createAnimatedValue(props.open ? 1 : 0.92);
  let enterAnim: { start: (cb?: (r: { finished: boolean }) => void) => void; stop: () => void } | null = null;
  let animGen = 0;
  let wasOpen = Boolean(props.open);
  effect(() => {
    const isOpen = Boolean(props.open);
    animGen += 1;
    const gen = animGen;
    enterAnim?.stop();
    enterAnim = null;
    if (isOpen) {
      const openingFresh = !mounted();
      mounted.set(true);
      wasOpen = true;
      if (token().motion === false) {
        maskOpacity.set(1);
        enterScale.set(1);
        return;
      }
      if (openingFresh) {
        maskOpacity.set(0);
        enterScale.set(0.92);
      }
      enterAnim = Animated.parallel([
        Animated.timing(maskOpacity, { toValue: 1, duration: 200, easing: EASE_OUT }),
        Animated.timing(enterScale, { toValue: 1, duration: 200, easing: EASE_OUT }),
      ]);
      enterAnim.start();
    } else if (wasOpen || mounted()) {
      wasOpen = false;
      if (token().motion === false) {
        maskOpacity.set(0);
        enterScale.set(0.92);
        mounted.set(false);
        return;
      }
      enterAnim = Animated.parallel([
        Animated.timing(maskOpacity, { toValue: 0, duration: 150, easing: EASE_OUT }),
        Animated.timing(enterScale, { toValue: 0.92, duration: 150, easing: EASE_OUT }),
      ]);
      enterAnim.start(({ finished }) => {
        if (finished && gen === animGen && !props.open) {
          mounted.set(false);
        }
      });
    }
  });
  cleanup(() => {
    animGen += 1;
    enterAnim?.stop();
  });

  const resetTransform = () => {
    batch(() => {
      scale.set(1);
      rotate.set(0);
      flipX.set(false);
      flipY.set(false);
    });
  };

  effect(() => {
    void props.open;
    void props.current;
    resetTransform();
  });

  const minS = () => props.minScale ?? 1;
  const maxS = () => props.maxScale ?? 50;
  const stepS = () => props.scaleStep ?? 0.5;

  const zoomIn = () => scale.set(clamp(Math.round((scale() + stepS()) * 100) / 100, minS(), maxS()));
  const zoomOut = () => scale.set(clamp(Math.round((scale() - stepS()) * 100) / 100, minS(), maxS()));
  const rotateLeft = () => rotate.update((r) => r - 90);
  const rotateRight = () => rotate.update((r) => r + 90);
  const toggleFlipX = () => flipX.update((v) => !v);
  const toggleFlipY = () => flipY.update((v) => !v);

  const total = () => props.items.length;
  const safeIndex = () => (total() === 0 ? 0 : clamp(props.current, 0, total() - 1));
  const activeItem = () => props.items[safeIndex()];

  const switchBy = (offset: number) => {
    if (total() <= 1) return;
    const next = (safeIndex() + offset + total()) % total();
    resetTransform();
    props.onChangeCurrent(next);
  };

  const handleClose = () => {
    resetTransform();
    props.onClose();
  };

  const dur = () => (token().motion === false ? 0 : 300);

  const toolBtnStyle = (): ViewStyle => ({
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transitionProperty: "background-color",
    transitionDuration: dur(),
  });

  const navBtnStyle = (side: "left" | "right"): ViewStyle => ({
    position: "absolute",
    top: "50%",
    marginTop: -21,
    left: side === "left" ? 12 : undefined,
    right: side === "right" ? 12 : undefined,
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.1)",
    zIndex: 5,
    cursor: "pointer",
    transitionProperty: "background-color",
    transitionDuration: dur(),
  });

  return (
    <If when={mounted() && total() > 0}>
      {() => {
        const actions = {
          onFlipY: toggleFlipY,
          onFlipX: toggleFlipX,
          onRotateLeft: rotateLeft,
          onRotateRight: rotateRight,
          onZoomOut: zoomOut,
          onZoomIn: zoomIn,
          onReset: resetTransform,
          onClose: handleClose,
          onActive: switchBy,
        };

        const renderToolbar = () => {
          const defaultToolbar = (
            <View
              class={props.popupClasses?.actions}
              style={mergeStyles(
                {
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  paddingHorizontal: 24,
                  paddingVertical: 0,
                  borderRadius: 100,
                  backgroundColor: "rgba(0,0,0,0.1)",
                },
                props.popupStyles?.actions,
              )}
            >
              <Button accessibilityLabel="Flip vertical" hoverStyle={{ backgroundColor: "rgba(255,255,255,0.12)" }} onPress={toggleFlipY} style={toolBtnStyle()}>
                <SwapVertical size={18} color="rgba(255,255,255,0.65)" />
              </Button>
              <Button accessibilityLabel="Flip horizontal" hoverStyle={{ backgroundColor: "rgba(255,255,255,0.12)" }} onPress={toggleFlipX} style={toolBtnStyle()}>
                <SwapHorizontal size={18} color="rgba(255,255,255,0.65)" />
              </Button>
              <Button accessibilityLabel="Rotate left" hoverStyle={{ backgroundColor: "rgba(255,255,255,0.12)" }} onPress={rotateLeft} style={toolBtnStyle()}>
                <RotateLeft size={18} color="rgba(255,255,255,0.65)" />
              </Button>
              <Button accessibilityLabel="Rotate right" hoverStyle={{ backgroundColor: "rgba(255,255,255,0.12)" }} onPress={rotateRight} style={toolBtnStyle()}>
                <RotateRight size={18} color="rgba(255,255,255,0.65)" />
              </Button>
              <Button accessibilityLabel="Zoom out" disabled={scale() <= minS()} hoverStyle={scale() <= minS() ? undefined : { backgroundColor: "rgba(255,255,255,0.12)" }} onPress={zoomOut} style={toolBtnStyle()}>
                <ZoomOut size={18} color={scale() <= minS() ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.65)"} />
              </Button>
              <Button accessibilityLabel="Zoom in" disabled={scale() >= maxS()} hoverStyle={scale() >= maxS() ? undefined : { backgroundColor: "rgba(255,255,255,0.12)" }} onPress={zoomIn} style={toolBtnStyle()}>
                <ZoomIn size={18} color={scale() >= maxS() ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.65)"} />
              </Button>
              <Button accessibilityLabel="Reset" hoverStyle={{ backgroundColor: "rgba(255,255,255,0.12)" }} onPress={resetTransform} style={toolBtnStyle()}>
                <Reload size={18} color="rgba(255,255,255,0.65)" />
              </Button>
            </View>
          );

          if (!props.actionsRender) return defaultToolbar;
          return props.actionsRender(defaultToolbar, {
            transform: { x: 0, y: 0, scale: scale(), rotate: rotate(), flipX: flipX(), flipY: flipY() },
            current: safeIndex(),
            total: total(),
            actions,
          });
        };

        const renderPreviewImage = () => {
          const item = activeItem();
          const itemFallback = item?.fallback ?? props.fallback;
          const useFallback = Boolean(failedSet()[safeIndex()] && itemFallback);
          const resolvedSrc = useFallback ? itemFallback! : item?.src;
          const imgNode = (
            <NshImage
              src={resolvedSrc}
              accessibilityLabel={item?.alt}
              onError={() => {
                if (!useFallback && itemFallback) {
                  failedSet.update((prev) => ({ ...prev, [safeIndex()]: true }));
                }
              }}
              style={{
                width: "82%",
                height: "70%",
                objectFit: "contain",
                transform: [
                  { scaleX: flipX() ? -scale() : scale() },
                  { scaleY: flipY() ? -scale() : scale() },
                  { rotate: `${rotate()}deg` },
                ],
                transitionProperty: "transform",
                transitionDuration: dur(),
              }}
            />
          );
          if (!props.imageRender) return imgNode;
          return props.imageRender(imgNode, {
            transform: { x: 0, y: 0, scale: scale(), rotate: rotate(), flipX: flipX(), flipY: flipY() },
            current: safeIndex(),
          });
        };

        return (
          <Overlay
            onCancel={handleClose}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: props.zIndex ?? token().zIndexPopupBase + 80,
            }}
          >
            <View
              ref={(el) => {
                overlayRootRef.set(el);
                el?.focus();
              }}
              focusable
              onKeyDown={(e) => {
                if (e.key === "Escape") handleClose();
                if (e.key === "ArrowLeft") switchBy(-1);
                if (e.key === "ArrowRight") switchBy(1);
                if (e.key === "+" || e.key === "=") zoomIn();
                if (e.key === "-") zoomOut();
              }}
              class={props.popupClasses?.root}
              style={mergeStyles(
                {
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  alignItems: "center",
                  justifyContent: "center",
                },
                props.popupStyles?.root,
              )}
            >
              {/* Dim backdrop (click to close) */}
              <View
                onPress={handleClose}
                class={props.popupClasses?.mask}
                style={mergeStyles(
                  {
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: token().colorBgMask,
                    opacity: maskOpacity,
                  },
                  props.popupStyles?.mask,
                )}
              />

              {/* Top-right close button */}
              <Button
                accessibilityLabel="Close preview"
                onPress={handleClose}
                hoverStyle={{ backgroundColor: "rgba(0,0,0,0.65)" }}
                class={props.popupClasses?.close}
                style={mergeStyles(
                  {
                    position: "absolute",
                    top: 12,
                    right: 12,
                    width: 42,
                    height: 42,
                    borderRadius: 21,
                    backgroundColor: "rgba(0,0,0,0.45)",
                    borderWidth: 1,
                    borderColor: "rgba(255,255,255,0.28)",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 6,
                    cursor: "pointer",
                    transitionProperty: "background-color",
                    transitionDuration: dur(),
                  },
                  props.popupStyles?.close,
                )}
              >
                <Close size={18} color="#ffffff" />
              </Button>

              {/* Center image stage */}
              <View
                class={props.popupClasses?.body}
                style={mergeStyles(
                  {
                    width: "100%",
                    height: "100%",
                    alignItems: "center",
                    justifyContent: "center",
                    pointerEvents: "box-none",
                    opacity: maskOpacity,
                    transform: [{ scale: enterScale }],
                  },
                  props.popupStyles?.body,
                )}
              >
                {renderPreviewImage}
              </View>

              {/* Group prev / next navigation arrows */}
              <If when={total() > 1}>
                <Button
                  accessibilityLabel="Previous image"
                  onPress={() => switchBy(-1)}
                  hoverStyle={{ backgroundColor: "rgba(0,0,0,0.2)" }}
                  style={navBtnStyle("left")}
                >
                  <Left size={18} color="#ffffff" />
                </Button>
                <Button
                  accessibilityLabel="Next image"
                  onPress={() => switchBy(1)}
                  hoverStyle={{ backgroundColor: "rgba(0,0,0,0.2)" }}
                  style={navBtnStyle("right")}
                >
                  <Right size={18} color="#ffffff" />
                </Button>
              </If>

              {/* Footer: indicator count + toolbar */}
              <View
                class={props.popupClasses?.footer}
                style={mergeStyles(
                  {
                    position: "absolute",
                    bottom: 32,
                    left: 0,
                    right: 0,
                    alignItems: "center",
                    gap: 16,
                    zIndex: 6,
                  },
                  props.popupStyles?.footer,
                )}
              >
                <If when={total() > 1}>
                  <View>
                    {() =>
                      props.countRender ? (
                        props.countRender(safeIndex() + 1, total())
                      ) : (
                        <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.65)", fontWeight: "400" }}>
                          {`${safeIndex() + 1} / ${total()}`}
                        </Text>
                      )
                    }
                  </View>
                </If>
                {renderToolbar}
              </View>
            </View>
          </Overlay>
        );
      }}
    </If>
  );
}

export function ImagePreviewGroup(props: ImagePreviewGroupProps): JSX.Element {
  const registered = signal<PreviewEntry[]>([]);
  const fallbackIdx = signal(0);

  const previewCfg = (): GroupPreviewConfig =>
    typeof props.preview === "object" && props.preview !== null ? props.preview : {};

  const isPreviewEnabled = () => props.preview !== false;

  const [open, setOpen] = useMergedState<boolean>(false, {
    value: () => previewCfg().open ?? previewCfg().visible,
    onChange: (next, prev) => {
      previewCfg().onOpenChange?.(next, prev, { current: current() });
      previewCfg().onVisibleChange?.(next, prev, current());
    },
  });

  const [current, setCurrent] = useMergedState<number>(0, {
    value: () => previewCfg().current,
    onChange: (next, prev) => previewCfg().onChange?.(next, prev),
  });

  const items = computed<PreviewEntry[]>(() => {
    if (props.items && props.items.length > 0) {
      return props.items.map((it, idx) =>
        typeof it === "string"
          ? { id: `item-${idx}`, src: it }
          : { id: `item-${idx}`, src: it.src, alt: it.alt },
      );
    }
    return registered();
  });

  const ctxValue: PreviewGroupContextValue = {
    inGroup: true,
    previewEnabled: isPreviewEnabled,
    mask: () => previewCfg().mask,
    register: (entry) => {
      registered.update((list) =>
        list.some((item) => item.id === entry.id) ? list : [...list, entry],
      );
    },
    unregister: (id) => {
      registered.update((list) => list.filter((item) => item.id !== id));
    },
    update: (entry) => {
      registered.update((list) =>
        list.map((item) => (item.id === entry.id ? entry : item)),
      );
    },
    openAt: (id) => {
      if (!isPreviewEnabled()) return;
      const list = items();
      let idx = list.findIndex((item) => item.id === id);
      if (idx < 0) {
        const regIdx = registered().findIndex((item) => item.id === id);
        if (regIdx >= 0 && regIdx < list.length) idx = regIdx;
      }
      const targetIdx = idx >= 0 ? idx : fallbackIdx();
      setCurrent(targetIdx);
      setOpen(true);
    },
  };

  return (
    <PreviewGroupContext.Provider value={ctxValue}>
      {props.children}
      <LightboxOverlay
        open={open() && isPreviewEnabled()}
        items={items()}
        current={current()}
        fallback={props.fallback}
        minScale={previewCfg().minScale}
        maxScale={previewCfg().maxScale}
        scaleStep={previewCfg().scaleStep}
        zIndex={previewCfg().zIndex}
        onClose={() => setOpen(false)}
        onChangeCurrent={(idx) => {
          fallbackIdx.set(idx);
          setCurrent(idx);
        }}
        actionsRender={previewCfg().actionsRender ?? previewCfg().toolbarRender}
        countRender={previewCfg().countRender}
        imageRender={previewCfg().imageRender}
        popupClasses={previewCfg().classes}
        popupStyles={previewCfg().styles}
      />
    </PreviewGroupContext.Provider>
  );
}

function ImageBase(props: ImageProps): JSX.Element {
  const locale = useLocale();
  const { token } = useToken();
  const groupCtx = PreviewGroupContext();

  const uid = genUid("nui-img");
  const hovered = signal(false);
  const failed = signal(false);
  const loaded = signal(false);

  effect(() => {
    void props.src;
    failed.set(false);
    loaded.set(false);
  });

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const previewEnabled = () => props.preview !== false && (!groupCtx.inGroup || groupCtx.previewEnabled());
  const previewCfg = (): PreviewConfig =>
    typeof props.preview === "object" && props.preview !== null ? props.preview : {};

  const [localOpen, setLocalOpen] = useMergedState<boolean>(false, {
    value: () => previewCfg().open ?? previewCfg().visible,
    onChange: (next, prev) => {
      previewCfg().onOpenChange?.(next, prev);
      previewCfg().onVisibleChange?.(next, prev);
    },
  });

  let registeredInGroup = false;
  effect(() => {
    const src = previewCfg().src ?? props.src;
    if (!groupCtx.inGroup) return;
    if (src !== undefined) {
      if (!registeredInGroup) {
        registeredInGroup = true;
        groupCtx.register({ id: uid, src, alt: props.alt, fallback: props.fallback });
      } else {
        groupCtx.update({ id: uid, src, alt: props.alt, fallback: props.fallback });
      }
    } else if (registeredInGroup) {
      registeredInGroup = false;
      groupCtx.unregister(uid);
    }
  });
  cleanup(() => {
    if (registeredInGroup && groupCtx.inGroup) {
      groupCtx.unregister(uid);
      registeredInGroup = false;
    }
  });

  const effectiveSrc = computed(() => {
    if (failed() && props.fallback) return props.fallback;
    return props.src;
  });

  const previewSrc = computed(() => previewCfg().src ?? effectiveSrc());

  const handlePress = () => {
    props.onClick?.();
    props.onPress?.();
    if (!previewEnabled()) return;
    if (groupCtx.inGroup) {
      groupCtx.openAt(uid);
    } else {
      setLocalOpen(true);
    }
  };

  const w = () => parseSize(props.width);
  const h = () => parseSize(props.height);
  const effectiveMask = () => (previewCfg().mask !== undefined ? previewCfg().mask : groupCtx.inGroup ? groupCtx.mask() : undefined);
  const maskEnabled = () => previewEnabled() && effectiveMask() !== false;

  return (
    <View
      role={previewEnabled() ? "button" : undefined}
      focusable={previewEnabled() ? true : undefined}
      focusVisibleStyle={
        previewEnabled()
          ? {
              outlineWidth: 2,
              outlineOffset: 1,
              outlineColor: token().colorPrimaryBorder,
              outlineStyle: "solid",
            }
          : undefined
      }
      class={cx(props.rootClass, props.class, sem().classes.root)}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onPress={handlePress}
      style={mergeStyles(
        {
          position: "relative",
          width: w(),
          height: h(),
          overflow: "hidden",
          cursor: previewEnabled() ? "pointer" : undefined,
        },
        props.wrapperStyle,
        sem().styles.root,
        props.style,
      )}
    >
      <If when={Boolean(props.placeholder) && !loaded() && !failed()}>
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: token().colorFillAlter,
          }}
        >
          {props.placeholder === true ? <Loading size={18} color={token().colorPrimary} spin /> : props.placeholder}
        </View>
      </If>

      <NshImage
        src={effectiveSrc()}
        accessibilityLabel={props.alt}
        onLoad={() => loaded.set(true)}
        onError={(e) => {
          props.onError?.(e);
          if (!failed() && props.fallback) {
            failed.set(true);
          }
        }}
        class={sem().classes.image}
        style={mergeStyles(
          {
            width: w() ?? "100%",
            height: h() ?? "100%",
            objectFit: props.objectFit ?? "cover",
          },
          sem().styles.image as StyleProp<ViewStyle>,
        )}
      />

      <If when={maskEnabled()}>
        <View
          class={cx(previewCfg().maskClassName, sem().classes.cover)}
          style={mergeStyles(
            {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0,0,0,0.3)",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 6,
              opacity: hovered() ? 1 : 0,
              pointerEvents: "none",
              transitionProperty: "opacity",
              transitionDuration: token().motion === false ? 0 : 300,
            },
            sem().styles.cover,
          )}
        >
          {() => {
            const custom = effectiveMask();
            if (custom !== undefined && custom !== true && custom !== false) {
              return renderNode(custom, { fontSize: 14, color: "#ffffff" });
            }
            return (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Eye size={16} color="#ffffff" />
                <Text style={{ fontSize: 14, color: "#ffffff" }}>
                  {locale().Image.preview}
                </Text>
              </View>
            );
          }}
        </View>
      </If>

      <If when={!groupCtx.inGroup && previewEnabled() && previewSrc() !== undefined}>
        <LightboxOverlay
          open={localOpen()}
          items={[{ id: uid, src: previewSrc()!, alt: props.alt }]}
          current={0}
          fallback={props.fallback}
          minScale={previewCfg().minScale}
          maxScale={previewCfg().maxScale}
          scaleStep={previewCfg().scaleStep}
          zIndex={previewCfg().zIndex}
          onClose={() => setLocalOpen(false)}
          onChangeCurrent={() => {}}
          actionsRender={previewCfg().actionsRender ?? previewCfg().toolbarRender}
          countRender={previewCfg().countRender}
          imageRender={previewCfg().imageRender}
          popupClasses={previewCfg().classes}
          popupStyles={previewCfg().styles}
        />
      </If>
    </View>
  );
}

export const Image = Object.assign(ImageBase, {
  PreviewGroup: ImagePreviewGroup,
});

export default Image;
