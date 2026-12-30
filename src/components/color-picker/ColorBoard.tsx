import { Canvas, View } from "nsh";
import type { JSX, ViewRef } from "nsh";
import { useMeasurePan } from "../_hooks";
import { clamp } from "../_utils/style";
import { useToken } from "../../theme";
import { hsvToRgb, rgbToHex, type RGB } from "../../theme/palette";
import { BAR_H, BAR_W, BOARD_H, BOARD_W, drawCheckerboard } from "./helpers";

export interface ColorBoardProps {
  hue: () => number;
  sat: () => number;
  bri: () => number;
  alpha: () => number;
  rgbNow: () => RGB;
  disabledAlpha?: boolean;
  draggingBoard: () => boolean;
  setDraggingBoard: (v: boolean) => void;
  draggingHue: () => boolean;
  setDraggingHue: (v: boolean) => void;
  draggingAlpha: () => boolean;
  setDraggingAlpha: (v: boolean) => void;
  onBoardChange: (x: number, y: number, complete: boolean) => void;
  onHueChange: (x: number, complete: boolean) => void;
  onAlphaChange: (x: number, complete: boolean) => void;
}

export function ColorBoard(props: ColorBoardProps): JSX.Element {
  const { token } = useToken();
  let boardRef: ViewRef | null = null;
  let hueRef: ViewRef | null = null;
  let alphaRef: ViewRef | null = null;

  const boardPan = useMeasurePan({
    getRef: () => boardRef,
    onStart: (p) => {
      props.setDraggingBoard(true);
      props.onBoardChange(p.localX, p.localY, false);
    },
    onMove: (p) => props.onBoardChange(p.localX, p.localY, false),
    onEnd: (p) => {
      props.setDraggingBoard(false);
      props.onBoardChange(p.localX, p.localY, true);
    },
    onTerminate: () => props.setDraggingBoard(false),
  });

  const huePan = useMeasurePan({
    getRef: () => hueRef,
    onStart: (p) => {
      props.setDraggingHue(true);
      props.onHueChange(p.localX, false);
    },
    onMove: (p) => props.onHueChange(p.localX, false),
    onEnd: (p) => {
      props.setDraggingHue(false);
      props.onHueChange(p.localX, true);
    },
    onTerminate: () => props.setDraggingHue(false),
  });

  const alphaPan = useMeasurePan({
    getRef: () => alphaRef,
    onStart: (p) => {
      props.setDraggingAlpha(true);
      props.onAlphaChange(p.localX, false);
    },
    onMove: (p) => props.onAlphaChange(p.localX, false),
    onEnd: (p) => {
      props.setDraggingAlpha(false);
      props.onAlphaChange(p.localX, true);
    },
    onTerminate: () => props.setDraggingAlpha(false),
  });

  return (
    <>
      {/* Saturation / Value 2D Board */}
      <View
        ref={(el) => { boardRef = el; }}
        {...boardPan.panHandlers}
        style={{ width: BOARD_W, height: BOARD_H, borderRadius: token().borderRadiusSM, overflow: "hidden", cursor: "pointer" }}
      >
        <Canvas
          style={{ width: BOARD_W, height: BOARD_H, pointerEvents: "none" }}
          draw={(cx, size) => {
            const pureRgb = hsvToRgb({ h: props.hue(), s: 1, v: 1 });
            const hGrad = cx.createLinearGradient(0, 0, size.width, 0);
            hGrad.addColorStop(0, "#ffffff");
            hGrad.addColorStop(1, rgbToHex(pureRgb));
            cx.fillStyle = hGrad;
            cx.fillRect(0, 0, size.width, size.height);

            const vGrad = cx.createLinearGradient(0, 0, 0, size.height);
            vGrad.addColorStop(0, "rgba(0,0,0,0)");
            vGrad.addColorStop(1, "#000000");
            cx.fillStyle = vGrad;
            cx.fillRect(0, 0, size.width, size.height);

            const tx = props.sat() * size.width;
            const ty = (1 - props.bri()) * size.height;
            cx.beginPath();
            cx.arc(tx, ty, 7, 0, Math.PI * 2);
            cx.strokeStyle = "#ffffff";
            cx.lineWidth = 2;
            cx.stroke();
            cx.beginPath();
            cx.arc(tx, ty, 8, 0, Math.PI * 2);
            cx.strokeStyle = "rgba(0,0,0,0.06)";
            cx.lineWidth = 1;
            cx.stroke();
          }}
        />
      </View>

      {/* Hue + Alpha sliders & preview dot */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ flex: 1, gap: 12 }}>
          {/* Hue Bar */}
          <View
            ref={(el) => { hueRef = el; }}
            {...huePan.panHandlers}
            style={{ width: BAR_W, height: BAR_H, borderRadius: 4, overflow: "hidden", cursor: "pointer" }}
          >
            <Canvas
              style={{ width: BAR_W, height: BAR_H, pointerEvents: "none" }}
              draw={(cx, size) => {
                const grad = cx.createLinearGradient(0, 0, size.width, 0);
                grad.addColorStop(0, "#ff0000");
                grad.addColorStop(1 / 6, "#ffff00");
                grad.addColorStop(2 / 6, "#00ff00");
                grad.addColorStop(3 / 6, "#00ffff");
                grad.addColorStop(4 / 6, "#0000ff");
                grad.addColorStop(5 / 6, "#ff00ff");
                grad.addColorStop(1, "#ff0000");
                cx.fillStyle = grad;
                cx.fillRect(0, 0, size.width, size.height);

                const tx = clamp((props.hue() / 360) * size.width, 6, size.width - 6);
                cx.beginPath();
                cx.arc(tx, size.height / 2, 5, 0, Math.PI * 2);
                cx.fillStyle = rgbToHex(hsvToRgb({ h: props.hue(), s: 1, v: 1 }));
                cx.fill();
                cx.strokeStyle = "#ffffff";
                cx.lineWidth = 2;
                cx.stroke();
                cx.beginPath();
                cx.arc(tx, size.height / 2, 6, 0, Math.PI * 2);
                cx.strokeStyle = "rgba(0,0,0,0.06)";
                cx.lineWidth = 1;
                cx.stroke();
              }}
            />
          </View>

          {/* Alpha Bar */}
          <If when={!props.disabledAlpha}>
            <View
              ref={(el) => { alphaRef = el; }}
              {...alphaPan.panHandlers}
              style={{ width: BAR_W, height: BAR_H, borderRadius: 4, overflow: "hidden", cursor: "pointer" }}
            >
              <Canvas
                style={{ width: BAR_W, height: BAR_H, pointerEvents: "none" }}
                draw={(cx, size) => {
                  drawCheckerboard(cx, size.width, size.height, 4, token().isDark);
                  const rgb = props.rgbNow();
                  const grad = cx.createLinearGradient(0, 0, size.width, 0);
                  grad.addColorStop(0, `rgba(${rgb.r},${rgb.g},${rgb.b},0)`);
                  grad.addColorStop(1, `rgba(${rgb.r},${rgb.g},${rgb.b},1)`);
                  cx.fillStyle = grad;
                  cx.fillRect(0, 0, size.width, size.height);

                  const tx = clamp(props.alpha() * size.width, 6, size.width - 6);
                  cx.beginPath();
                  cx.arc(tx, size.height / 2, 5, 0, Math.PI * 2);
                  cx.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${props.alpha()})`;
                  cx.fill();
                  cx.strokeStyle = "#ffffff";
                  cx.lineWidth = 2;
                  cx.stroke();
                  cx.beginPath();
                  cx.arc(tx, size.height / 2, 6, 0, Math.PI * 2);
                  cx.strokeStyle = "rgba(0,0,0,0.06)";
                  cx.lineWidth = 1;
                  cx.stroke();
                }}
              />
            </View>
          </If>
        </View>

        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: token().borderRadiusSM,
            borderWidth: 1,
            borderStyle: "solid",
            borderColor: token().colorBorderSecondary,
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          <Canvas
            style={{ width: 28, height: 28 }}
            draw={(cx, size) => {
              drawCheckerboard(cx, size.width, size.height, 6, token().isDark);
              const rgb = props.rgbNow();
              cx.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${props.disabledAlpha ? 1 : props.alpha()})`;
              cx.fillRect(0, 0, size.width, size.height);
            }}
          />
        </View>
      </View>
    </>
  );
}
