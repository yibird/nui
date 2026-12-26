import { View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles, parseSize } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, type SizeType } from "../config-provider";
import { Icon } from "../icon";

export interface SkeletonSemanticClassNames {
  root?: string;
  header?: string;
  section?: string;
  avatar?: string;
  title?: string;
  paragraph?: string;
}

export interface SkeletonSemanticStyles {
  root?: StyleProp<ViewStyle>;
  header?: StyleProp<ViewStyle>;
  section?: StyleProp<ViewStyle>;
  avatar?: StyleProp<ViewStyle>;
  title?: StyleProp<ViewStyle>;
  paragraph?: StyleProp<ViewStyle>;
}

export type SkeletonClassNamesType = SemanticClassNamesType<SkeletonProps, keyof SkeletonSemanticClassNames>;
export type SkeletonStylesType = SkeletonSemanticStyles | ((info: { props: SkeletonProps }) => SkeletonSemanticStyles);

export interface SkeletonElementSemanticClassNames {
  root?: string;
  content?: string;
}

export interface SkeletonElementSemanticStyles {
  root?: StyleProp<ViewStyle>;
  content?: StyleProp<ViewStyle>;
}

export interface SkeletonElementProps {
  size?: SizeType | number | "default";
  shape?: "circle" | "square" | "round" | "default";
  active?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SkeletonElementSemanticClassNames;
  styles?: SkeletonElementSemanticStyles;
}

export interface SkeletonAvatarProps extends Omit<SkeletonElementProps, "shape"> {
  shape?: "circle" | "square";
}

export interface SkeletonButtonProps extends Omit<SkeletonElementProps, "size"> {
  size?: SizeType | "default";
  block?: boolean;
}

export interface SkeletonInputProps extends Omit<SkeletonElementProps, "size" | "shape"> {
  size?: SizeType | "default";
  block?: boolean;
}

export interface SkeletonNodeProps extends Omit<SkeletonElementProps, "size" | "shape"> {
  fullSize?: boolean;
  children?: JSX.Element;
}

export interface SkeletonImageProps extends Omit<SkeletonNodeProps, "children"> {}

export interface SkeletonTitleProps {
  width?: number | string;
  style?: StyleProp<ViewStyle>;
  class?: string;
}

export interface SkeletonParagraphProps {
  rows?: number;
  width?: number | string | Array<number | string>;
  style?: StyleProp<ViewStyle>;
  class?: string;
}

export interface SkeletonProps {
  active?: boolean;
  loading?: boolean;
  avatar?: Omit<SkeletonAvatarProps, "active"> | boolean;
  title?: SkeletonTitleProps | boolean;
  paragraph?: SkeletonParagraphProps | boolean;
  round?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SkeletonClassNamesType;
  styles?: SkeletonStylesType;
  children?: JSX.Element;
}

function pulseStyle(active: boolean | undefined): Partial<ViewStyle> {
  if (!active) return {};
  return {
    animationName: "pulse",
    animationDuration: 1500,
    animationTimingFunction: "ease-in-out",
    animationIterationCount: "infinite",
  };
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
            backgroundColor: token().colorFill,
            ...pulseStyle(props.active),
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
            backgroundColor: token().colorFill,
            ...pulseStyle(props.active),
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
            backgroundColor: token().colorFill,
            ...pulseStyle(props.active),
          },
          props.styles?.content,
        )}
      />
    </View>
  );
}

export function SkeletonNode(props: SkeletonNodeProps): JSX.Element {
  const { token } = useToken();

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
            backgroundColor: token().colorFill,
            alignItems: "center",
            justifyContent: "center",
            ...pulseStyle(props.active),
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
      <Icon name="picture" size={40} color={token().colorTextQuaternary} />
    </SkeletonNode>
  );
}

function SkeletonComponent(props: SkeletonProps): JSX.Element {
  const { token } = useToken();
  const sem = (): { classes: SkeletonSemanticClassNames; styles: SkeletonSemanticStyles } => ({
    classes: resolveSemantic(props, props.classes).classes,
    styles: typeof props.styles === "function" ? props.styles({ props }) : (props.styles ?? {}),
  });

  const isLoading = () => (props.loading === undefined ? true : Boolean(props.loading));
  const hasAvatar = () => Boolean(props.avatar);
  const hasTitle = () => (props.title === undefined ? true : Boolean(props.title));
  const hasParagraph = () => (props.paragraph === undefined ? true : Boolean(props.paragraph));

  const avatarCfg = () => (typeof props.avatar === "object" && props.avatar ? props.avatar : {});
  const titleCfg = () => (typeof props.title === "object" && props.title ? props.title : {});
  const paragraphCfg = () => (typeof props.paragraph === "object" && props.paragraph ? props.paragraph : {});

  const barRadius = () => (props.round ? 999 : token().borderRadiusXS);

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
    if (index === total - 1) return parseSize(w, "61%") ?? "61%";
    return "100%";
  };

  const rowIndices = () => Array.from({ length: paragraphRows() }, (_, i) => i);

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
                    backgroundColor: token().colorFill,
                    marginTop: hasAvatar() ? 4 : 0,
                    ...pulseStyle(props.active),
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
                    marginTop: hasTitle() ? token().marginLG : 0,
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
                        backgroundColor: token().colorFill,
                        ...pulseStyle(props.active),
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
