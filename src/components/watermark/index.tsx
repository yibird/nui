import { Canvas, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";

export interface WatermarkFont {
  color?: string;
  fontSize?: number | string;
  fontWeight?: "normal" | "light" | "weight" | number;
  fontFamily?: string;
  fontStyle?: "none" | "normal" | "italic" | "oblique";
  textAlign?: "start" | "end" | "left" | "right" | "center";
}

export type WatermarkText = string;
export type WatermarkContent = string | string[];

export interface WatermarkProps {
  zIndex?: number;
  rotate?: number;
  width?: number;
  height?: number;
  image?: string;
  content?: WatermarkContent;
  font?: WatermarkFont;
  gap?: [number, number];
  offset?: [number, number];
  inherit?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface WatermarkRef {
  nativeElement?: unknown;
}

export function Watermark(props: WatermarkProps): JSX.Element {
  const { token } = useToken();

  const lines = (): string[] => {
    if (!props.content) return [];
    return Array.isArray(props.content) ? props.content : [props.content];
  };

  return (
    <View
      class={props.class ?? props.rootClass}
      style={mergeStyles({ position: "relative", overflow: "hidden" }, props.style)}
    >
      {props.children}
      <Canvas
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: props.zIndex ?? 9,
          pointerEvents: "none",
        }}
        draw={(cx, size) => {
          const w = size.width;
          const h = size.height;
          if (w <= 0 || h <= 0) return;

          const textLines = lines();
          const fontCfg = props.font ?? {};
          const fSize = Number(fontCfg.fontSize ?? 16) || 16;
          const fColor = fontCfg.color ?? (token().isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.15)");
          const fWeight =
            fontCfg.fontWeight === "light"
              ? "300"
              : fontCfg.fontWeight === "weight"
                ? "700"
                : String(fontCfg.fontWeight ?? "normal");
          const fStyle = fontCfg.fontStyle && fontCfg.fontStyle !== "none" ? fontCfg.fontStyle : "normal";
          const fFamily = fontCfg.fontFamily ?? "sans-serif";
          const rotateDeg = props.rotate ?? -22;
          const rad = (rotateDeg * Math.PI) / 180;
          const gapX = props.gap?.[0] ?? 100;
          const gapY = props.gap?.[1] ?? 100;
          const markW = props.width ?? 120;
          const markH = props.height ?? Math.max(64, textLines.length * (fSize + 8));
          const offsetX = props.offset?.[0] ?? gapX / 2;
          const offsetY = props.offset?.[1] ?? gapY / 2;
          const stepX = markW + gapX;
          const stepY = markH + gapY;

          cx.font = `${fStyle} ${fWeight} ${fSize}px ${fFamily}`;
          cx.fillStyle = fColor;
          cx.textAlign = "center";
          cx.textBaseline = "middle";

          let row = 0;
          for (let y = offsetY - stepY; y < h + stepY; y += stepY) {
            const stagger = row % 2 === 1 ? stepX / 2 : 0;
            for (let x = offsetX - stepX + stagger; x < w + stepX; x += stepX) {
              cx.save();
              cx.translate(x + markW / 2, y + markH / 2);
              cx.rotate(rad);
              if (props.image) {
                cx.drawImage(props.image, -markW / 2, -markH / 2, markW, markH);
              } else {
                const startY = -((textLines.length - 1) * (fSize + 6)) / 2;
                textLines.forEach((line, idx) => {
                  cx.fillText(line, 0, startY + idx * (fSize + 6));
                });
              }
              cx.restore();
            }
            row += 1;
          }
        }}
      />
    </View>
  );
}

export default Watermark;
