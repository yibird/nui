import { cleanup, computed, context, effect, Image, signal, Text, View } from "nsh";
import type { ImageAsset, JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { useBreakpoint } from "../_hooks";
import { PopupOverlay, type AntdPlacement } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveResponsiveValue, type Breakpoint } from "../_utils/responsive";
import { clamp, cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { IconColorContext } from "../icon";

export type AvatarShape = "circle" | "square";

export type ScreenSizeMap = Partial<Record<Breakpoint | "xxxl", number>>;

export type AvatarSize = "small" | "middle" | "medium" | "default" | "large" | number | ScreenSizeMap;

export interface AvatarContextValue {
  size: () => AvatarSize | undefined;
  shape: () => AvatarShape | undefined;
}

const AvatarContext = context<AvatarContextValue>({
  size: () => undefined,
  shape: () => undefined,
});

export interface AvatarProps {
  shape?: AvatarShape;
  size?: AvatarSize;
  gap?: number;
  src?: string | ImageAsset | JSX.Element;
  srcSet?: string;
  draggable?: boolean | "true" | "false";
  icon?: JSX.Element;
  alt?: string;
  crossOrigin?: "" | "anonymous" | "use-credentials";
  onError?: () => boolean | void;
  onClick?: () => void;
  onPress?: () => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface AvatarRef {
  nativeElement?: ViewRef;
}

export interface AvatarGroupPopoverProps {
  title?: JSX.Element;
  content?: JSX.Element;
  trigger?: "hover" | "click";
  placement?: AntdPlacement;
  style?: StyleProp<ViewStyle>;
}

export interface AvatarGroupMaxConfig {
  count?: number;
  style?: StyleProp<ViewStyle>;
  popover?: AvatarGroupPopoverProps;
}

export interface AvatarGroupProps {
  prefixCls?: string;
  max?: AvatarGroupMaxConfig;
  size?: AvatarSize;
  shape?: AvatarShape;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface AvatarGroupRef {
  nativeElement?: ViewRef;
}

function resolveAvatarPixelSize(
  raw: AvatarSize | undefined,
  screens: Record<Breakpoint, boolean>,
): number {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (typeof raw === "object" && raw !== null) {
    const resolved = resolveResponsiveValue<number>(
      raw as Partial<Record<Breakpoint, number>>,
      screens,
      raw.xxxl,
    );
    if (typeof resolved === "number" && Number.isFinite(resolved)) return resolved;
    return 32;
  }
  if (raw === "large") return 40;
  if (raw === "small") return 24;
  return 32;
}

function isImageSource(src: unknown): src is string | ImageAsset {
  if (typeof src === "string" && src.length > 0) return true;
  if (typeof src === "object" && src !== null && "url" in src && typeof (src as ImageAsset).url === "string") {
    return true;
  }
  return false;
}

function AvatarBase(props: AvatarProps): JSX.Element {
  const { token } = useToken();
  const groupCtx = AvatarContext();
  const screens = useBreakpoint();

  const imgFailed = signal(false);
  const textWidth = signal(0);

  effect(() => {
    // Reset error state whenever src changes.
    void props.src;
    imgFailed.set(false);
  });

  const pxSize = computed(() => {
    const raw = props.size ?? groupCtx.size() ?? "default";
    return resolveAvatarPixelSize(raw, screens());
  });

  const shape = (): AvatarShape => props.shape ?? groupCtx.shape() ?? "circle";
  const radius = computed(() => {
    const s = pxSize();
    if (shape() === "circle") return s / 2;
    if (s <= 24) return token().borderRadiusSM;
    if (s >= 40) return token().borderRadiusLG;
    return token().borderRadius;
  });

  const hasImageSrc = computed(() => isImageSource(props.src) && !imgFailed());
  const hasCustomSrcNode = computed(
    () => props.src !== undefined && props.src !== null && props.src !== false && !isImageSource(props.src),
  );
  const hasAnyMedia = computed(() => hasImageSrc() || hasCustomSrcNode());

  const fontSize = computed(() => {
    const s = pxSize();
    if (props.icon && !hasAnyMedia()) return Math.round(s * 0.5);
    return s <= 24 ? 12 : s >= 40 ? 18 : 14;
  });

  const textScale = computed(() => {
    const tw = textWidth();
    const s = pxSize();
    const gap = Math.max(0, props.gap ?? 4);
    if (tw <= 0 || s <= 0) return 1;
    const avail = s - gap * 2;
    if (avail <= 0) return 1;
    return tw > avail ? clamp(avail / tw, 0.35, 1) : 1;
  });

  const clickable = () => Boolean(props.onClick || props.onPress);

  const rootCls = () =>
    cx(props.rootClass, props.class);

  const textStyle = computed<TextStyle>(() => ({
    fontSize: fontSize(),
    lineHeight: Math.round(fontSize() * 1.25),
    color: token().colorTextLightSolid,
    fontWeight: "500",
    textAlign: "center",
  }));

  const handleImgError = () => {
    const res = props.onError?.();
    if (res !== false) {
      imgFailed.set(true);
    }
  };

  return (
    <View
      class={rootCls()}
      accessibilityLabel={props.alt}
      role={clickable() ? "button" : "image"}
      onPress={
        clickable()
          ? () => {
              props.onClick?.();
              props.onPress?.();
            }
          : undefined
      }
      style={mergeStyles(
        {
          width: pxSize(),
          height: pxSize(),
          borderRadius: radius(),
          backgroundColor: hasAnyMedia() ? "transparent" : token().colorTextPlaceholder,
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          flexShrink: 0,
          cursor: clickable() ? "pointer" : undefined,
        },
        props.style,
      )}
    >
      <If when={hasImageSrc()}>
        <Image
          src={props.src as string | ImageAsset}
          accessibilityLabel={props.alt}
          onError={handleImgError}
          style={{
            width: pxSize(),
            height: pxSize(),
            objectFit: "cover",
          }}
        />
      </If>
      <IconColorContext.Provider value={() => token().colorTextLightSolid}>
        <If when={!hasImageSrc() && hasCustomSrcNode()}>
          {() => props.src as JSX.Element}
        </If>
        <If when={!hasAnyMedia() && Boolean(props.icon)}>
          {() => renderNode(props.icon, textStyle())}
        </If>
        <If when={!hasAnyMedia() && !props.icon && props.children !== undefined && props.children !== null}>
          <View
            onLayout={(e) => {
              const w = e.bounds.size.width;
              if (Math.abs(w - textWidth()) > 0.5) {
                textWidth.set(w);
              }
            }}
            style={{
              width: "max-content",
              alignItems: "center",
              justifyContent: "center",
              transform: textScale() < 1 ? [{ scale: textScale() }] : undefined,
            }}
          >
            <If when={typeof props.children === "string" || typeof props.children === "number"}>
              <Text style={{ ...textStyle(), numberOfLines: 1 }}>
                {String(props.children)}
              </Text>
            </If>
            <If when={typeof props.children !== "string" && typeof props.children !== "number"}>
              {() => renderNode(props.children, textStyle())}
            </If>
          </View>
        </If>
      </IconColorContext.Provider>
    </View>
  );
}

function flattenChildren(node: JSX.Element): JSX.Element[] {
  if (node === null || node === undefined || node === false || node === true) return [];
  if (Array.isArray(node)) {
    const out: JSX.Element[] = [];
    for (const item of node) {
      out.push(...flattenChildren(item));
    }
    return out;
  }
  return [node];
}

export function AvatarGroup(props: AvatarGroupProps): JSX.Element {
  const { token } = useToken();
  const screens = useBreakpoint();

  const popoverOpen = signal(false);
  const anchorRef = signal<ViewRef | null>(null);
  let closeTimer: ReturnType<typeof setTimeout> | undefined;

  const clearCloseTimer = () => {
    if (closeTimer !== undefined) {
      clearTimeout(closeTimer);
      closeTimer = undefined;
    }
  };

  const openPopover = () => {
    clearCloseTimer();
    popoverOpen.set(true);
  };

  const scheduleClosePopover = () => {
    clearCloseTimer();
    closeTimer = setTimeout(() => {
      closeTimer = undefined;
      popoverOpen.set(false);
    }, 120);
  };

  cleanup(clearCloseTimer);

  const ctxValue: AvatarContextValue = {
    size: () => props.size,
    shape: () => props.shape,
  };

  const pxSize = computed(() =>
    resolveAvatarPixelSize(props.size ?? "default", screens()),
  );

  const shape = (): AvatarShape => props.shape ?? "circle";
  const ringBorderRadius = computed(() =>
    shape() === "circle" ? pxSize() / 2 + 1 : token().borderRadius + 1,
  );

  const allChildren = computed(() => flattenChildren(props.children));
  const maxCount = () => props.max?.count;
  const visibleChildren = computed(() => {
    const list = allChildren();
    const limit = maxCount();
    if (limit !== undefined && limit >= 0 && list.length > limit) {
      return list.slice(0, limit);
    }
    return list;
  });
  const hiddenChildren = computed(() => {
    const list = allChildren();
    const limit = maxCount();
    if (limit !== undefined && limit >= 0 && list.length > limit) {
      return list.slice(limit);
    }
    return [];
  });

  const triggerMode = () => props.max?.popover?.trigger ?? "hover";

  return (
    <AvatarContext.Provider value={ctxValue}>
      <View
        class={cx(props.rootClass, props.class)}
        style={mergeStyles(
          {
            flexDirection: "row",
            alignItems: "center",
          },
          props.style,
        )}
      >
        <Each of={visibleChildren()}>
          {(child, idx) => (
            <View
              style={{
                marginLeft: idx() > 0 ? -8 : 0,
                borderWidth: 1,
                borderColor: token().colorBgContainer,
                borderRadius: ringBorderRadius(),
              }}
            >
              {child()}
            </View>
          )}
        </Each>
        <If when={hiddenChildren().length > 0}>
          <View
            ref={(el) => anchorRef.set(el)}
            onMouseEnter={() => {
              if (triggerMode() === "hover") openPopover();
            }}
            onMouseLeave={() => {
              if (triggerMode() === "hover") scheduleClosePopover();
            }}
            onPress={() => {
              if (triggerMode() === "click") {
                clearCloseTimer();
                popoverOpen.update((v) => !v);
              }
            }}
            style={{
              marginLeft: visibleChildren().length > 0 ? -8 : 0,
              borderWidth: 1,
              borderColor: token().colorBgContainer,
              borderRadius: ringBorderRadius(),
            }}
          >
            <AvatarBase
              size={props.size}
              shape={props.shape}
              style={mergeStyles(
                {
                  backgroundColor: token().colorFillSecondary,
                  cursor: "pointer",
                },
                props.max?.style,
              )}
            >
              <Text
                style={{
                  fontSize: pxSize() <= 24 ? 11 : 13,
                  color: token().colorText,
                  fontWeight: "500",
                }}
              >
                {`+${hiddenChildren().length}`}
              </Text>
            </AvatarBase>
          </View>
          <PopupOverlay
            open={popoverOpen()}
            anchor={anchorRef()}
            placement={props.max?.popover?.placement ?? "top"}
            arrow
            arrowColor={token().colorBgElevated}
            onPressOutside={() => {
              clearCloseTimer();
              popoverOpen.set(false);
            }}
            onCancel={() => {
              clearCloseTimer();
              popoverOpen.set(false);
            }}
            onMouseEnter={() => {
              if (triggerMode() === "hover") openPopover();
            }}
            onMouseLeave={() => {
              if (triggerMode() === "hover") scheduleClosePopover();
            }}
            style={mergeStyles(
              {
                backgroundColor: token().colorBgElevated,
                borderRadius: token().borderRadiusLG,
                padding: 12,
                boxShadow: token().boxShadowSecondary,
                borderWidth: 1,
                borderColor: token().colorBorderSecondary,
                gap: 8,
              },
              props.max?.popover?.style,
            )}
          >
            <If when={props.max?.popover?.title !== undefined}>
              {() =>
                renderNode(props.max?.popover?.title, {
                  fontSize: token().fontSize,
                  fontWeight: "600",
                  color: token().colorTextHeading,
                })
              }
            </If>
            <If when={props.max?.popover?.content !== undefined}>
              {() => renderNode(props.max?.popover?.content)}
            </If>
            <If when={props.max?.popover?.content === undefined}>
              <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                <Each of={hiddenChildren()}>{(node) => node()}</Each>
              </View>
            </If>
          </PopupOverlay>
        </If>
      </View>
    </AvatarContext.Provider>
  );
}

export const Avatar = Object.assign(AvatarBase, {
  Group: AvatarGroup,
});

export default Avatar;
