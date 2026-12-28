import { Canvas, PanResponder, View } from "nsh";
import type { JSX, ViewRef } from "nsh";
import { useThrottle } from "../_hooks";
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

function createSurfacePan(
  getRef: () => ViewRef | null,
  setDragging: (v: boolean) => void,
  onMove: (localX: number, localY: number) => void,
  onCommit: (localX: number, localY: number) => void,
  cancelThrottled: () => void,
) {
  let pageOrigin = { x: 0, y: 0 };
  let measuring = false;
  let gen = 0;
  let grantPt: { x: number; y: number } | null = null;
  let pendingPt: { x: number; y: number } | null = null;
  let pendingRelease = false;

  const toLocal = (px: number, py: number) => ({
    x: px - pageOrigin.x,
    y: py - pageOrigin.y,
  });

  return PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onShouldBlockNativeResponder: () => true,
    onPanResponderGrant: (e, g) => {
      const curGen = ++gen;
      setDragging(true);
      grantPt = {
        x: Number.isFinite(e.pageX) ? e.pageX : g.x0,
        y: Number.isFinite(e.pageY) ? e.pageY : g.y0,
      };
      pendingPt = null;
      pendingRelease = false;
      measuring = true;
      const done = (m: { pagePosition: { x: number; y: number } } | null) => {
        if (curGen !== gen) return;
        measuring = false;
        if (m) pageOrigin = m.pagePosition;
        if (grantPt) {
          const p = toLocal(grantPt.x, grantPt.y);
          onMove(p.x, p.y);
        }
        if (pendingPt) {
          const p = toLocal(pendingPt.x, pendingPt.y);
          pendingPt = null;
          if (pendingRelease) {
            pendingRelease = false;
            cancelThrottled();
            setDragging(false);
            onCommit(p.x, p.y);
          } else {
            onMove(p.x, p.y);
          }
        } else if (pendingRelease) {
          pendingRelease = false;
          cancelThrottled();
          setDragging(false);
          if (grantPt) {
            const p = toLocal(grantPt.x, grantPt.y);
            onCommit(p.x, p.y);
          }
        }
      };
      const ref = getRef();
      if (ref) {
        ref.measure().then(done, () => done(null));
      } else {
        done(null);
      }
    },
    onPanResponderMove: (e, g) => {
      const px = Number.isFinite(e.pageX) ? e.pageX : g.moveX;
      const py = Number.isFinite(e.pageY) ? e.pageY : g.moveY;
      if (measuring) {
        pendingPt = { x: px, y: py };
        return;
      }
      const p = toLocal(px, py);
      onMove(p.x, p.y);
    },
    onPanResponderRelease: (e, g) => {
      const px = Number.isFinite(e.pageX) ? e.pageX : g.moveX;
      const py = Number.isFinite(e.pageY) ? e.pageY : g.moveY;
      if (measuring) {
        pendingPt = { x: px, y: py };
        pendingRelease = true;
        return;
      }
      cancelThrottled();
      setDragging(false);
      const p = toLocal(px, py);
      onCommit(p.x, p.y);
    },
    onPanResponderTerminate: () => {
      gen += 1;
      cancelThrottled();
      measuring = false;
      grantPt = null;
      pendingPt = null;
      pendingRelease = false;
      setDragging(false);
    },
  });
}

export function ColorBoard(props: ColorBoardProps): JSX.Element {
  const { token } = useToken();
  let boardRef: ViewRef | null = null;
  let hueRef: ViewRef | null = null;
  let alphaRef: ViewRef | null = null;

  const throttledBoard = useThrottle(
    (x: number, y: number) => props.onBoardChange(x, y, false),
    16,
    { leading: true, trailing: true },
  );
  const throttledHue = useThrottle(
    (x: number) => props.onHueChange(x, false),
    16,
    { leading: true, trailing: true },
  );
  const throttledAlpha = useThrottle(
    (x: number) => props.onAlphaChange(x, false),
    16,
    { leading: true, trailing: true },
  );

  const boardPan = createSurfacePan(
    () => boardRef,
    props.setDraggingBoard,
    (x, y) => throttledBoard(x, y),
    (x, y) => props.onBoardChange(x, y, true),
    () => throttledBoard.cancel(),
  );
  const huePan = createSurfacePan(
    () => hueRef,
    props.setDraggingHue,
    (x) => throttledHue(x),
    (x) => props.onHueChange(x, true),
    () => throttledHue.cancel(),
  );
  const alphaPan = createSurfacePan(
    () => alphaRef,
    props.setDraggingAlpha,
    (x) => throttledAlpha(x),
    (x) => props.onAlphaChange(x, true),
    () => throttledAlpha.cancel(),
  );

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
                  drawCheckerboard(cx, size.width, size.height, 4);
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
              drawCheckerboard(cx, size.width, size.height, 6);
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
