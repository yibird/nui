import { Animated, cleanup, computed, createAnimatedValue, effect, View } from "nsh";
import type { JSX, ViewStyle } from "nsh";
import { EASE_IN_OUT } from "../_constant/motion";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles, parseSize } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, type SizeType } from "../config-provider";
import { Picture } from "../_icons";
import type { SkeletonSemanticClassNames, SkeletonSemanticStyles, SkeletonAvatarProps, SkeletonButtonProps, SkeletonInputProps, SkeletonNodeProps, SkeletonImageProps, SkeletonProps } from "./types";

export type { SkeletonSemanticClassNames, SkeletonSemanticStyles, SkeletonClassNamesType, SkeletonStylesType, SkeletonElementSemanticClassNames, SkeletonElementSemanticStyles, SkeletonElementProps, SkeletonAvatarProps, SkeletonButtonProps, SkeletonInputProps, SkeletonNodeProps, SkeletonImageProps, SkeletonTitleProps, SkeletonParagraphProps, SkeletonProps } from "./types";

function usePulseOpacity(active: () => boolean | undefined, motionEnabled: () => boolean): Partial<ViewStyle> {
  const op = createAnimatedValue(1);
  let anim: { start: () => void; stop: () => void } | null = null;
  effect(() => {
    const run = Boolean(active()) && motionEnabled();
    anim?.stop();
    anim = null;
    if (!run) {
      op.set(1);
      return;
    }
    op.set(1);
    anim = Animated.loop(
      Animated.sequence([
        Animated.timing(op, { toValue: 0.45, duration: 700, easing: EASE_IN_OUT }),
        Animated.timing(op, { toValue: 1, duration: 700, easing: EASE_IN_OUT }),
      ]),
    );
    anim.start();
  });
  cleanup(() => {
    anim?.stop();
    anim = null;
  });
  return { opacity: op };
}

function resolveControlHeight(size: SizeType | "default" | undefined, token: ReturnType<ReturnType<typeof useToken>["token"]>): number {
  const norm = size === "default" ? "middle" : normalizeSize(size);
  if (norm === "small") return token.controlHeightSM;
  if (norm === "large") return token.controlHeightLG;
  return token.controlHeight;
}

export function SkeletonAvatar(props: SkeletonAvatarProps): JSX.Element {
  const { token } = useToken();

  const sizePx = () => {
    if (typeof props.size === "number") return props.size;
    return resolveControlHeight(props.size, token());
  };

  const pulse = usePulseOpacity(() => props.active, () => token().motion !== false);
  const shape = () => props.shape ?? "circle";
  const radius = () => (shape() === "circle" ? sizePx() / 2 : token().borderRadiusSM);

  return (
    <View
      class={cx(
        props.class,
        props.rootClass,
        props.classes?.root,
      )}
      style={mergeStyles(props.styles?.root, props.style)}
    >
      <View
        class={props.classes?.content}
        style={mergeStyles(
          {
            width: sizePx(),
            height: sizePx(),
            borderRadius: radius(),
            backgroundColor: token().colorFillSecondary,
            ...pulse,
          },
          props.styles?.content,
        )}
      />
    </View>
  );
}

export function SkeletonButton(props: SkeletonButtonProps): JSX.Element {
  const { token } = useToken();

  const h = () => resolveControlHeight(props.size, token());
  const w = () => (props.block ? "100%" : props.shape === "circle" ? h() : h() * 2);
  const pulse = usePulseOpacity(() => props.active, () => token().motion !== false);
  const radius = () => {
    if (props.shape === "circle" || props.shape === "round") return h() / 2;
    return token().borderRadiusSM;
  };

  return (
    <View
      class={cx(
        props.class,
        props.rootClass,
        props.classes?.root,
      )}
      style={mergeStyles(props.block ? { width: "100%" } : undefined, props.styles?.root, props.style)}
    >
      <View
        class={props.classes?.content}
        style={mergeStyles(
          {
            width: w(),
            height: h(),
            minWidth: props.block ? undefined : h() * (props.shape === "circle" ? 1 : 2),
            borderRadius: radius(),
            backgroundColor: token().colorFillSecondary,
            ...pulse,
          },
          props.styles?.content,
        )}
      />
    </View>
  );
}

export function SkeletonInput(props: SkeletonInputProps): JSX.Element {
  const { token } = useToken();

  const h = () => resolveControlHeight(props.size, token());
  const w = () => (props.block ? "100%" : h() * 5);
  const pulse = usePulseOpacity(() => props.active, () => token().motion !== false);

  return (
    <View
      class={cx(
        props.class,
        props.rootClass,
        props.classes?.root,
      )}
      style={mergeStyles(props.block ? { width: "100%" } : undefined, props.styles?.root, props.style)}
    >
      <View
        class={props.classes?.content}
        style={mergeStyles(
          {
            width: w(),
            height: h(),
            borderRadius: token().borderRadiusSM,
            backgroundColor: token().colorFillSecondary,
            ...pulse,
          },
          props.styles?.content,
        )}
      />
    </View>
  );
}

export function SkeletonNode(props: SkeletonNodeProps): JSX.Element {
  const { token } = useToken();
  const pulse = usePulseOpacity(() => props.active, () => token().motion !== false);

  return (
    <View
      class={cx(
        props.class,
        props.rootClass,
        props.classes?.root,
      )}
      style={mergeStyles(
        props.fullSize ? { width: "100%", height: "100%" } : undefined,
        props.styles?.root,
        props.style,
      )}
    >
      <View
        class={props.classes?.content}
        style={mergeStyles(
          {
            width: props.fullSize ? "100%" : 96,
            height: props.fullSize ? "100%" : 96,
            borderRadius: token().borderRadiusSM,
            backgroundColor: token().colorFillSecondary,
            alignItems: "center",
            justifyContent: "center",
            ...pulse,
          },
          props.styles?.content,
        )}
      >
        {renderNode(props.children, { color: token().colorTextQuaternary, fontSize: token().fontSize })}
      </View>
    </View>
  );
}

export function SkeletonImage(props: SkeletonImageProps): JSX.Element {
  const { token } = useToken();

  return (
    <SkeletonNode
      active={props.active}
      fullSize={props.fullSize}
      class={props.class}
      rootClass={props.rootClass}
      style={props.style}
      classes={props.classes}
      styles={props.styles}
    >
      <Picture size={40} color={token().colorTextQuaternary} />
    </SkeletonNode>
  );
}

function SkeletonComponent(props: SkeletonProps): JSX.Element {
  const { token } = useToken();
  const sem = computed((): { classes: SkeletonSemanticClassNames; styles: SkeletonSemanticStyles } => ({
    classes: resolveSemantic(props, props.classes).classes,
    styles: typeof props.styles === "function" ? props.styles({ props }) : (props.styles ?? {}),
  }));

  const isLoading = () => (props.loading === undefined ? true : Boolean(props.loading));
  const hasAvatar = () => Boolean(props.avatar);
  const hasTitle = () => (props.title === undefined ? true : Boolean(props.title));
  const hasParagraph = () => (props.paragraph === undefined ? true : Boolean(props.paragraph));

  const avatarCfg = () => (typeof props.avatar === "object" && props.avatar ? props.avatar : {});
  const titleCfg = () => (typeof props.title === "object" && props.title ? props.title : {});
  const paragraphCfg = () => (typeof props.paragraph === "object" && props.paragraph ? props.paragraph : {});

  const barRadius = () => (props.round ? 100 : token().borderRadiusSM);

  const titleWidth = () => {
    if (titleCfg().width !== undefined) return parseSize(titleCfg().width, "38%");
    if (!hasAvatar() && hasParagraph()) return "38%";
    if (hasAvatar() && hasParagraph()) return "50%";
    return "100%";
  };

  const paragraphRows = () => {
    const p = paragraphCfg();
    if (p.rows !== undefined) return Math.max(0, p.rows);
    if (!hasAvatar() && hasTitle()) return 3;
    return 2;
  };

  const rowWidth = (index: number, total: number): number | `${number}%` => {
    const w = paragraphCfg().width;
    if (Array.isArray(w)) return parseSize(w[index], "100%") ?? "100%";
    if (index === total - 1 && (w !== undefined || total >= 3)) {
      return parseSize(w, "61%") ?? "61%";
    }
    return "100%";
  };

  const rowIndices = computed(() => Array.from({ length: paragraphRows() }, (_, i) => i));
  const pulse = usePulseOpacity(() => props.active, () => token().motion !== false);

  return (
    <If when={isLoading()} else={props.children}>
      <View
        class={cx(
          props.class,
          props.rootClass,
          sem().classes.root,
        )}
        style={mergeStyles(
          {
            flexDirection: "row",
            width: "100%",
            gap: token().marginMD,
          },
          sem().styles.root,
          props.style,
        )}
      >
        <If when={hasAvatar()}>
          <View
            class={sem().classes.header}
            style={mergeStyles({ flexShrink: 0 }, sem().styles.header)}
          >
            <SkeletonAvatar
              size={avatarCfg().size ?? "large"}
              shape={avatarCfg().shape ?? "circle"}
              active={props.active}
              class={cx(avatarCfg().class, sem().classes.avatar)}
              style={mergeStyles(avatarCfg().style, sem().styles.avatar)}
            />
          </View>
        </If>

        <If when={hasTitle() || hasParagraph()}>
          <View
            class={sem().classes.section}
            style={mergeStyles({ flex: 1, minWidth: 0 }, sem().styles.section)}
          >
            <If when={hasTitle()}>
              <View
                class={cx(titleCfg().class, sem().classes.title)}
                style={mergeStyles(
                  {
                    height: 16,
                    width: titleWidth(),
                    borderRadius: barRadius(),
                    backgroundColor: token().colorFillSecondary,
                    marginTop: hasAvatar() ? 12 : 0,
                    ...pulse,
                  },
                  sem().styles.title,
                  titleCfg().style,
                )}
              />
            </If>

            <If when={hasParagraph()}>
              <View
                class={cx(paragraphCfg().class, sem().classes.paragraph)}
                style={mergeStyles(
                  {
                    marginTop: hasTitle() ? (hasAvatar() ? 28 : token().marginLG) : 0,
                    gap: token().margin,
                  },
                  sem().styles.paragraph,
                  paragraphCfg().style,
                )}
              >
                <Each of={rowIndices()} key="index">
                  {(idx) => (
                    <View
                      style={{
                        height: 16,
                        width: rowWidth(idx(), paragraphRows()),
                        borderRadius: barRadius(),
                        backgroundColor: token().colorFillSecondary,
                        ...pulse,
                      }}
                    />
                  )}
                </Each>
              </View>
            </If>
          </View>
        </If>
      </View>
    </If>
  );
}

export const Skeleton = Object.assign(SkeletonComponent, {
  Avatar: SkeletonAvatar,
  Button: SkeletonButton,
  Input: SkeletonInput,
  Image: SkeletonImage,
  Node: SkeletonNode,
});

export default Skeleton;
