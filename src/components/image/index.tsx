import { cleanup, computed, context, effect, Image as NshImage, Overlay, signal, Text, View } from "nsh";
import type { ImageAsset, JSX, StyleProp, ViewRef, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { useMergedState } from "../_hooks";
import { genUid, renderNode } from "../_utils/render";
import {
  resolveSemantic,
  type SemanticClassNames,
  type SemanticClassNamesType,
  type SemanticStyles,
  type SemanticStylesType,
} from "../_utils/semantic";
import { clamp, cx, mergeStyles, parseSize } from "../_utils/style";
import { useToken } from "../../theme";
import { useLocale } from "../config-provider";
import { Icon } from "../icon";

export type ImageSemanticName = "root" | "image" | "cover";
export type ImagePopupSemanticName = "root" | "mask" | "body" | "footer" | "actions" | "close";

export interface PreviewToolbarInfo {
  transform: { x: number; y: number; scale: number; rotate: number; flipX: boolean; flipY: boolean };
  current: number;
  total: number;
  actions: {
    onFlipY: () => void;
    onFlipX: () => void;
    onRotateLeft: () => void;
    onRotateRight: () => void;
    onZoomOut: () => void;
    onZoomIn: () => void;
    onReset: () => void;
    onClose: () => void;
    onActive: (offset: number) => void;
  };
}

export interface PreviewConfig {
  open?: boolean;
  /** @deprecated Use `open` instead */
  visible?: boolean;
  src?: string;
  mask?: boolean | JSX.Element;
  maskClassName?: string;
  minScale?: number;
  maxScale?: number;
  scaleStep?: number;
  zIndex?: number;
  onOpenChange?: (open: boolean, prevOpen: boolean) => void;
  /** @deprecated Use `onOpenChange` instead */
  onVisibleChange?: (visible: boolean, prevVisible: boolean) => void;
  actionsRender?: (originalNode: JSX.Element, info: PreviewToolbarInfo) => JSX.Element;
  /** @deprecated Use `actionsRender` instead */
  toolbarRender?: (originalNode: JSX.Element, info: PreviewToolbarInfo) => JSX.Element;
  countRender?: (current: number, total: number) => JSX.Element;
  imageRender?: (originalNode: JSX.Element, info: { transform: PreviewToolbarInfo["transform"]; current?: number }) => JSX.Element;
}

export interface GroupPreviewConfig extends Omit<PreviewConfig, "onOpenChange" | "onVisibleChange"> {
  current?: number;
  onChange?: (current: number, prevCurrent: number) => void;
  onOpenChange?: (open: boolean, prevOpen: boolean, info: { current: number }) => void;
  /** @deprecated Use `onOpenChange` instead */
  onVisibleChange?: (visible: boolean, prevVisible: boolean, current: number) => void;
}

export interface ImageProps {
  src?: string | ImageAsset;
  fallback?: string | ImageAsset;
  placeholder?: JSX.Element;
  alt?: string;
  width?: number | string;
  height?: number | string;
  preview?: boolean | PreviewConfig;
  objectFit?: "cover" | "contain" | "fill" | "none" | "scale-down";
  wrapperStyle?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<ImageProps, ImageSemanticName>;
  styles?: SemanticStylesType<ImageProps, ImageSemanticName>;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  onError?: (e: { message: string; code?: string }) => void;
  onClick?: () => void;
  onPress?: () => void;
}

export type PreviewGroupItem = string | { src: string | ImageAsset; alt?: string };

export interface ImagePreviewGroupProps {
  items?: PreviewGroupItem[];
  preview?: boolean | GroupPreviewConfig;
  fallback?: string | ImageAsset;
  classes?: SemanticClassNamesType<ImagePreviewGroupProps, ImageSemanticName>;
  styles?: SemanticStylesType<ImagePreviewGroupProps, ImageSemanticName>;
  children?: JSX.Element;
}

interface PreviewEntry {
  id: string;
  src: string | ImageAsset;
  alt?: string;
}

interface PreviewGroupContextValue {
  inGroup: boolean;
  register: (entry: PreviewEntry) => void;
  unregister: (id: string) => void;
  update: (entry: PreviewEntry) => void;
  openAt: (id: string) => void;
}

const PreviewGroupContext = context<PreviewGroupContextValue>({
  inGroup: false,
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
  const scale = signal(1);
  const rotate = signal(0);
  const flipX = signal(false);
  const flipY = signal(false);
  const failedSet = signal<Record<number, boolean>>({});
  const overlayRootRef = signal<ViewRef | null>(null);

  const resetTransform = () => {
    scale.set(1);
    rotate.set(0);
    flipX.set(false);
    flipY.set(false);
  };

  const minS = () => props.minScale ?? 0.25;
  const maxS = () => props.maxScale ?? 8;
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

  const toolBtnStyle: ViewStyle = {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  };

  const navBtnStyle = (side: "left" | "right"): ViewStyle => ({
    position: "absolute",
    top: "50%",
    marginTop: -22,
    left: side === "left" ? 20 : undefined,
    right: side === "right" ? 20 : undefined,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
    zIndex: 5,
    cursor: "pointer",
  });

  return (
    <If when={props.open && total() > 0}>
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
                  gap: 6,
                  paddingHorizontal: 14,
                  paddingVertical: 6,
                  borderRadius: 999,
                  backgroundColor: "rgba(0,0,0,0.45)",
                },
                props.popupStyles?.actions,
              )}
            >
              <Button accessibilityLabel="Flip vertical" hoverStyle={{ backgroundColor: "rgba(255,255,255,0.16)" }} onPress={toggleFlipY} style={toolBtnStyle}>
                <Icon name="swap-vertical" size={18} color="#ffffff" />
              </Button>
              <Button accessibilityLabel="Flip horizontal" hoverStyle={{ backgroundColor: "rgba(255,255,255,0.16)" }} onPress={toggleFlipX} style={toolBtnStyle}>
                <Icon name="swap-horizontal" size={18} color="#ffffff" />
              </Button>
              <Button accessibilityLabel="Rotate left" hoverStyle={{ backgroundColor: "rgba(255,255,255,0.16)" }} onPress={rotateLeft} style={toolBtnStyle}>
                <Icon name="rotate-left" size={18} color="#ffffff" />
              </Button>
              <Button accessibilityLabel="Rotate right" hoverStyle={{ backgroundColor: "rgba(255,255,255,0.16)" }} onPress={rotateRight} style={toolBtnStyle}>
                <Icon name="rotate-right" size={18} color="#ffffff" />
              </Button>
              <Button accessibilityLabel="Zoom out" disabled={scale() <= minS()} hoverStyle={{ backgroundColor: "rgba(255,255,255,0.16)" }} onPress={zoomOut} style={mergeStyles(toolBtnStyle, { opacity: scale() <= minS() ? 0.35 : 1 })}>
                <Icon name="zoom-out" size={18} color="#ffffff" />
              </Button>
              <Button accessibilityLabel="Zoom in" disabled={scale() >= maxS()} hoverStyle={{ backgroundColor: "rgba(255,255,255,0.16)" }} onPress={zoomIn} style={mergeStyles(toolBtnStyle, { opacity: scale() >= maxS() ? 0.35 : 1 })}>
                <Icon name="zoom-in" size={18} color="#ffffff" />
              </Button>
              <Button accessibilityLabel="Reset" hoverStyle={{ backgroundColor: "rgba(255,255,255,0.16)" }} onPress={resetTransform} style={toolBtnStyle}>
                <Icon name="reload" size={17} color="#ffffff" />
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
          const useFallback = Boolean(failedSet()[safeIndex()] && props.fallback);
          const resolvedSrc = useFallback ? props.fallback! : item?.src;
          const imgNode = (
            <NshImage
              src={resolvedSrc}
              accessibilityLabel={item?.alt}
              onError={() => {
                if (!useFallback && props.fallback) {
                  failedSet.update((prev) => ({ ...prev, [safeIndex()]: true }));
                }
              }}
              style={{
                width: "82%",
                height: "76%",
                objectFit: "contain",
                transform: [
                  { scaleX: flipX() ? -scale() : scale() },
                  { scaleY: flipY() ? -scale() : scale() },
                  { rotate: `${rotate()}deg` },
                ],
                transitionProperty: "transform",
                transitionDuration: 180,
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
              zIndex: props.zIndex ?? 1080,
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
                    backgroundColor: "rgba(0,0,0,0.6)",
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
                    top: 20,
                    right: 20,
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: "rgba(0,0,0,0.35)",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 6,
                    cursor: "pointer",
                  },
                  props.popupStyles?.close,
                )}
              >
                <Icon name="close" size={20} color="#ffffff" />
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
                    pointerEvents: "none",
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
                  hoverStyle={{ backgroundColor: "rgba(0,0,0,0.65)" }}
                  style={navBtnStyle("left")}
                >
                  <Icon name="left" size={20} color="#ffffff" />
                </Button>
                <Button
                  accessibilityLabel="Next image"
                  onPress={() => switchBy(1)}
                  hoverStyle={{ backgroundColor: "rgba(0,0,0,0.65)" }}
                  style={navBtnStyle("right")}
                >
                  <Icon name="right" size={20} color="#ffffff" />
                </Button>
              </If>

              {/* Footer: indicator count + toolbar */}
              <View
                class={props.popupClasses?.footer}
                style={mergeStyles(
                  {
                    position: "absolute",
                    bottom: 24,
                    left: 0,
                    right: 0,
                    alignItems: "center",
                    gap: 10,
                    zIndex: 6,
                  },
                  props.popupStyles?.footer,
                )}
              >
                <If when={total() > 1}>
                  <View
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 2,
                      borderRadius: 999,
                      backgroundColor: "rgba(0,0,0,0.45)",
                    }}
                  >
                    {() =>
                      props.countRender ? (
                        props.countRender(safeIndex() + 1, total())
                      ) : (
                        <Text style={{ fontSize: 13, color: "#ffffff", fontWeight: "500" }}>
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
      const idx = list.findIndex((item) => item.id === id);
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

  const previewEnabled = () => props.preview !== false;
  const previewCfg = (): PreviewConfig =>
    typeof props.preview === "object" && props.preview !== null ? props.preview : {};

  const [localOpen, setLocalOpen] = useMergedState<boolean>(false, {
    value: () => previewCfg().open ?? previewCfg().visible,
    onChange: (next, prev) => {
      previewCfg().onOpenChange?.(next, prev);
      previewCfg().onVisibleChange?.(next, prev);
    },
  });

  if (groupCtx.inGroup && props.src !== undefined) {
    groupCtx.register({ id: uid, src: props.src, alt: props.alt });
    cleanup(() => groupCtx.unregister(uid));
  }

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
  const showMask = () => previewEnabled() && previewCfg().mask !== false && hovered();

  return (
    <View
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
          {props.placeholder}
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

      <If when={showMask()}>
        <View
          class={cx(previewCfg().maskClassName, sem().classes.cover)}
          style={mergeStyles(
            {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0,0,0,0.48)",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 6,
            },
            sem().styles.cover,
          )}
        >
          {() => {
            const custom = previewCfg().mask;
            if (custom !== undefined && custom !== true && custom !== false) {
              return renderNode(custom, { fontSize: 13, color: "#ffffff" });
            }
            return (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Icon name="eye" size={16} color="#ffffff" />
                <Text style={{ fontSize: 13, color: "#ffffff" }}>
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
        />
      </If>
    </View>
  );
}

export const Image = Object.assign(ImageBase, {
  PreviewGroup: ImagePreviewGroup,
});

export default Image;
