import { Animated, createAnimatedValue, Easing, Overlay, signal, View } from "nsh";
import type { Align, JSX, Placement, Point, StyleProp, ViewRef, ViewStyle } from "nsh";

export type AntdPlacement =
  | "top"
  | "topLeft"
  | "topRight"
  | "bottom"
  | "bottomLeft"
  | "bottomRight"
  | "left"
  | "leftTop"
  | "leftBottom"
  | "right"
  | "rightTop"
  | "rightBottom";

export function mapAntdPlacement(p: AntdPlacement = "top"): {
  placement: Placement;
  align: Align;
} {
  switch (p) {
    case "topLeft": return { placement: "top", align: "start" };
    case "topRight": return { placement: "top", align: "end" };
    case "top": return { placement: "top", align: "center" };
    case "bottomLeft": return { placement: "bottom", align: "start" };
    case "bottomRight": return { placement: "bottom", align: "end" };
    case "bottom": return { placement: "bottom", align: "center" };
    case "leftTop": return { placement: "left", align: "start" };
    case "leftBottom": return { placement: "left", align: "end" };
    case "left": return { placement: "left", align: "center" };
    case "rightTop": return { placement: "right", align: "start" };
    case "rightBottom": return { placement: "right", align: "end" };
    case "right": return { placement: "right", align: "center" };
  }
}

export interface PopupOverlayProps {
  open: boolean;
  anchor?: ViewRef | Point | null;
  placement?: AntdPlacement;
  offset?: number;
  margin?: number;
  arrow?: boolean;
  arrowColor?: string;
  onPressOutside?: () => void;
  onCancel?: () => void;
  children?: JSX.Element;
  style?: StyleProp<ViewStyle>;
  zIndex?: number;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

/**
 * Shared 12-placement anchored `<Overlay>` with optional arrow and subtle fade/slide entrance.
 */
export function PopupOverlay(props: PopupOverlayProps) {
  const mapped = () => mapAntdPlacement(props.placement ?? "bottomLeft");
  return (
    <If when={props.open}>
      {() => {
        const actualPlacement = signal<Placement>(mapped().placement);
        const opacity = createAnimatedValue(0);
        const offsetY = createAnimatedValue(
          mapped().placement === "top" ? 4 : mapped().placement === "bottom" ? -4 : 0,
        );
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 150,
            easing: Easing.bezier(0.215, 0.61, 0.355, 1),
          }),
          Animated.timing(offsetY, {
            toValue: 0,
            duration: 150,
            easing: Easing.bezier(0.215, 0.61, 0.355, 1),
          }),
        ]).start();

        return (
          <Overlay
            anchor={props.anchor ?? undefined}
            placement={mapped().placement}
            align={mapped().align}
            offset={props.offset ?? (props.arrow ? 8 : 4)}
            margin={props.margin ?? 8}
            style={{ zIndex: props.zIndex ?? 1050 }}
            onPosition={(e) => actualPlacement.set(e.placement)}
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
                  transform: [{ translateY: offsetY }],
                },
                props.style,
              ]}
            >
              <If when={props.arrow && props.arrowColor}>
                <View
                  style={getArrowStyle(actualPlacement(), mapped().align, props.arrowColor!)}
                />
              </If>
              {props.children}
            </View>
          </Overlay>
        );
      }}
    </If>
  );
}

function getArrowStyle(placement: Placement, align: Align, color: string): ViewStyle {
  const base: ViewStyle = {
    position: "absolute",
    width: 8,
    height: 8,
    backgroundColor: color,
    transform: [{ rotate: "45deg" }],
    pointerEvents: "none",
  };
  const hPos: ViewStyle =
    align === "start" ? { left: 12 } : align === "end" ? { right: 12 } : { left: "50%", marginLeft: -4 };
  const vPos: ViewStyle =
    align === "start" ? { top: 12 } : align === "end" ? { bottom: 12 } : { top: "50%", marginTop: -4 };

  if (placement === "top") return { ...base, ...hPos, bottom: -4 };
  if (placement === "bottom") return { ...base, ...hPos, top: -4 };
  if (placement === "left") return { ...base, ...vPos, right: -4 };
  return { ...base, ...vPos, left: -4 };
}
