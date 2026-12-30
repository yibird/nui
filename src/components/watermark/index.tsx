import { Canvas, computed, View } from "nsh";
import type { JSX } from "nsh";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import type { WatermarkProps } from "./types";

export type { WatermarkFont, WatermarkText, WatermarkContent, WatermarkProps, WatermarkRef } from "./types";

export function Watermark(props: WatermarkProps): JSX.Element {
  const { token } = useToken();

  const lines = computed<string[]>(() => {
    if (!props.content) return [];
    return Array.isArray(props.content) ? props.content : [props.content];
  });

  return (
    <View
      class={cx(props.rootClass, props.class)}
      style={mergeStyles({ position: "relative", overflow: "hidden" }, props.style)}
    >
      {props.children}
      <Canvas
        accessibilityElementsHidden
        importantForAccessibility="no"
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
          cx.clearRect(0, 0, w, h);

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
          const fFamily = fontCfg.fontFamily ?? token().fontFamily ?? "sans-serif";
          const rotateDeg = props.rotate ?? -22;
          const rad = (rotateDeg * Math.PI) / 180;
          const gapX = props.gap?.[0] ?? 100;
          const gapY = props.gap?.[1] ?? 100;
          cx.font = `${fStyle} ${fWeight} ${fSize}px ${fFamily}`;
          const measuredW =
            props.width ??
            (textLines.length > 0
              ? Math.max(120, ...textLines.map((l) => (cx.measureText ? cx.measureText(l).width : l.length * fSize * 0.6)))
              : 120);
          const markW = Math.ceil(measuredW);
          const markH = props.height ?? Math.max(64, textLines.length * (fSize + 8));
          const offsetX = props.offset?.[0] ?? gapX / 2;
          const offsetY = props.offset?.[1] ?? gapY / 2;
          const stepX = markW + gapX;
          const stepY = markH + gapY;

          const align = fontCfg.textAlign ?? "center";
          cx.fillStyle = fColor;
          cx.textAlign = align;
          cx.textBaseline = "middle";
          const textX =
            align === "left" || align === "start"
              ? -markW / 2
              : align === "right" || align === "end"
                ? markW / 2
                : 0;

          const lineStep = fSize + 6;
          const startY = -((textLines.length - 1) * lineStep) / 2;
          for (let y = offsetY - stepY; y < h + stepY; y += stepY) {
            const row = Math.round((y - offsetY) / stepY);
            const stagger = Math.abs(row) % 2 === 1 ? stepX / 2 : 0;
            for (let x = offsetX - stepX + stagger; x < w + stepX; x += stepX) {
              cx.save();
              cx.translate(x + markW / 2, y + markH / 2);
              cx.rotate(rad);
              if (props.image) {
                cx.drawImage(props.image, -markW / 2, -markH / 2, markW, markH);
              } else {
                for (let idx = 0; idx < textLines.length; idx += 1) {
                  cx.fillText(textLines[idx]!, textX, startY + idx * lineStep);
                }
              }
              cx.restore();
            }
          }
        }}
      />
    </View>
  );
}

export default Watermark;
