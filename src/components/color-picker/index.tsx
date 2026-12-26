import { Button, Input as BaseInput } from "nsh/base";
import { Canvas, cleanup, Text, View, computed, effect, signal } from "nsh";
import type { CanvasRenderingContext2D, JSX, StyleProp, ViewRef, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { PopupOverlay, type AntdPlacement } from "../_internal";
import { AggregationColor, type GradientColorStop } from "../_utils/color";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { clamp, cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { hsvToRgb, rgbToHex } from "../../theme/palette";
import { normalizeSize, useConfig, useLocale, type SizeType } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { Icon } from "../icon";

export type ColorFormatType = "hex" | "rgb" | "hsb";
export type ColorModeType = "single" | "gradient";
export type ColorValueType = string | AggregationColor | GradientColorStop[] | null;

export interface ColorPresetItem {
  label: JSX.Element;
  colors: Array<string | AggregationColor | GradientColorStop[]>;
  defaultOpen?: boolean;
  key?: string | number;
}

export type ColorPickerSemanticName = "root" | "body" | "content" | "description";

export interface ColorPickerProps {
  value?: ColorValueType;
  defaultValue?: ColorValueType;
  format?: ColorFormatType;
  defaultFormat?: ColorFormatType;
  mode?: ColorModeType | ColorModeType[];
  allowClear?: boolean;
  disabled?: boolean;
  disabledAlpha?: boolean;
  disabledFormat?: boolean;
  showText?: boolean | ((info: { color: AggregationColor }) => JSX.Element);
  presets?: ColorPresetItem[];
  size?: SizeType;
  placement?: AntdPlacement;
  trigger?: "click" | "hover";
  open?: boolean;
  defaultOpen?: boolean;
  arrow?: boolean;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<ColorPickerProps, ColorPickerSemanticName>;
  styles?: SemanticStylesType<ColorPickerProps, ColorPickerSemanticName, ViewStyle>;
  onChange?: (value: AggregationColor, css: string) => void;
  onChangeComplete?: (value: AggregationColor) => void;
  onFormatChange?: (format: ColorFormatType) => void;
  onClear?: () => void;
  onOpenChange?: (open: boolean) => void;
}

const BOARD_W = 234;
const BOARD_H = 152;
const BAR_W = 200;
const BAR_H = 12;

function toAggregationColor(val: ColorValueType | undefined): AggregationColor {
  if (val instanceof AggregationColor) return val;
  if (Array.isArray(val)) return new AggregationColor(val);
  if (typeof val === "string" && val.trim()) return new AggregationColor(val);
  return new AggregationColor("#1677ff");
}

function formatColorText(c: AggregationColor, fmt: ColorFormatType): string {
  if (fmt === "rgb") return c.toRgbString();
  if (fmt === "hsb") return c.toHsbString();
  return c.toHexString().toUpperCase();
}

function drawCheckerboard(cx: CanvasRenderingContext2D, w: number, h: number, cell = 6) {
  cx.fillStyle = "#ffffff";
  cx.fillRect(0, 0, w, h);
  cx.fillStyle = "rgba(0,0,0,0.08)";
  for (let y = 0; y < h; y += cell) {
    for (let x = 0; x < w; x += cell) {
      if ((Math.floor(x / cell) + Math.floor(y / cell)) % 2 === 1) {
        cx.fillRect(x, y, cell, cell);
      }
    }
  }
}

export function ColorPicker(props: ColorPickerProps): JSX.Element {
  const { token } = useToken();
  const config = useConfig();
  const locale = useLocale();
  const formCtx = useFormItemInputContext();

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const mergedSize = () => normalizeSize(props.size ?? config.componentSize());
  const mergedDisabled = () => Boolean(props.disabled ?? config.componentDisabled());

  const allowedModes = computed<ColorModeType[]>(() => {
    if (Array.isArray(props.mode) && props.mode.length > 0) return props.mode;
    if (props.mode === "gradient") return ["gradient"];
    return ["single"];
  });

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [mergedValue, setMergedValue] = useMergedState<ColorValueType>("#1677ff", {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return fv === undefined ? null : (fv as ColorValueType);
      }
      return undefined;
    },
    defaultValue: () => props.defaultValue,
  });

  const [format, setFormat] = useMergedState<ColorFormatType>("hex", {
    value: () => props.format,
    defaultValue: () => props.defaultFormat ?? "hex",
    onChange: (next) => props.onFormatChange?.(next),
  });

  const [open, setOpenState] = useMergedState<boolean>(false, {
    value: () => props.open,
    defaultValue: () => props.defaultOpen,
    onChange: (next) => props.onOpenChange?.(next),
  });

  const activeColor = computed(() => toAggregationColor(mergedValue()));
  const activeMode = signal<ColorModeType>(
    allowedModes().includes("gradient") && activeColor().isGradient()
      ? "gradient"
      : allowedModes()[0] ?? "single",
  );

  // Local HSV state keeps hue stable when s=0 or v=0
  const initHsb = activeColor().toHsb();
  const hue = signal(initHsb.h);
  const sat = signal(initHsb.s);
  const bri = signal(initHsb.b);
  const alpha = signal(initHsb.a);

  const stops = signal<GradientColorStop[]>(
    activeColor().isGradient()
      ? activeColor().getColors()
      : [
          { color: activeColor().toHexString(), percent: 0 },
          { color: "#0958d9", percent: 100 },
        ],
  );
  const activeStopIdx = signal(0);
  const hexDraft = signal(activeColor().toHex());
  const openPresets = signal<Record<string, boolean>>({});
  const hovered = signal(false);
  const draggingBoard = signal(false);
  const draggingHue = signal(false);
  const draggingAlpha = signal(false);
  let triggerRef: ViewRef | null = null;
  let hoverTimer: ReturnType<typeof setTimeout> | undefined;

  cleanup(() => {
    if (hoverTimer !== undefined) clearTimeout(hoverTimer);
  });

  const syncFromColor = (c: AggregationColor) => {
    const hsb = c.toHsb();
    hue.set(hsb.h);
    sat.set(hsb.s);
    bri.set(hsb.b);
    alpha.set(hsb.a);
    hexDraft.set(c.toHex());
  };

  effect(() => {
    const c = activeColor();
    if (!draggingBoard() && !draggingHue() && !draggingAlpha()) {
      syncFromColor(c);
    }
  });

  const emitColor = (c: AggregationColor, complete = false) => {
    setMergedValue(c);
    props.onChange?.(c, c.toCssString());
    formCtx.onFieldChange?.(c.toCssString());
    if (complete) props.onChangeComplete?.(c);
  };

  const applyHsvChange = (h: number, s: number, v: number, a: number, complete = false) => {
    hue.set(clamp(h, 0, 360));
    sat.set(clamp(s, 0, 1));
    bri.set(clamp(v, 0, 1));
    alpha.set(clamp(a, 0, 1));
    const solid = AggregationColor.fromHsb(hue(), sat(), bri(), props.disabledAlpha ? 1 : alpha());
    hexDraft.set(solid.toHex());

    if (activeMode() === "gradient") {
      const nextStops = stops().map((st, idx) =>
        idx === activeStopIdx() ? { ...st, color: solid.toCssString() } : st,
      );
      stops.set(nextStops);
      emitColor(new AggregationColor(nextStops), complete);
    } else {
      emitColor(solid, complete);
    }
  };

  const updateBoardAt = (x: number, y: number, complete = false) => {
    const s = clamp(x / BOARD_W, 0, 1);
    const v = clamp(1 - y / BOARD_H, 0, 1);
    applyHsvChange(hue(), s, v, alpha(), complete);
  };

  const updateHueAt = (x: number, complete = false) => {
    const h = clamp(x / BAR_W, 0, 1) * 360;
    applyHsvChange(h, sat(), bri(), alpha(), complete);
  };

  const updateAlphaAt = (x: number, complete = false) => {
    const a = clamp(x / BAR_W, 0, 1);
    applyHsvChange(hue(), sat(), bri(), a, complete);
  };

  const swatchColor = () => {
    const c = activeColor();
    return c.isGradient() ? (c.getColors()[0]?.color ?? "#1677ff") : c.toCssString();
  };

  const isCleared = () => activeColor().cleared;

  const triggerHeight = () => {
    const s = mergedSize();
    if (s === "small") return token().controlHeightSM;
    if (s === "large") return token().controlHeightLG;
    return token().controlHeight;
  };
  const swatchSize = () => (mergedSize() === "small" ? 16 : mergedSize() === "large" ? 28 : 22);

  const setOpen = (next: boolean) => {
    if (mergedDisabled() && next) return;
    setOpenState(next);
    if (!next) formCtx.onFieldBlur?.();
  };

  const handleHexCommit = (raw: string) => {
    const cleaned = raw.trim().replace(/^#/, "");
    hexDraft.set(cleaned);
    if (/^[0-9a-fA-F]{6}$/.test(cleaned) || /^[0-9a-fA-F]{3}$/.test(cleaned) || /^[0-9a-fA-F]{8}$/.test(cleaned)) {
      const c = new AggregationColor(`#${cleaned}`);
      syncFromColor(c);
      if (activeMode() === "gradient") {
        const nextStops = stops().map((st, idx) =>
          idx === activeStopIdx() ? { ...st, color: c.toCssString() } : st,
        );
        stops.set(nextStops);
        emitColor(new AggregationColor(nextStops), true);
      } else {
        emitColor(c, true);
      }
    }
  };

  const handleSwitchMode = (nextMode: ColorModeType) => {
    activeMode.set(nextMode);
    if (nextMode === "gradient") {
      emitColor(new AggregationColor(stops()), true);
    } else {
      const first = new AggregationColor(stops()[0]?.color ?? activeColor().toHexString());
      syncFromColor(first);
      emitColor(first, true);
    }
  };

  const presetExpanded = (key: string, defaultOpen = true) => {
    const state = openPresets()[key];
    return state !== undefined ? state : defaultOpen;
  };

  const togglePreset = (key: string, defaultOpen = true) => {
    openPresets.set({ ...openPresets(), [key]: !presetExpanded(key, defaultOpen) });
  };

  const rgbNow = computed(() => hsvToRgb({ h: hue(), s: sat(), v: bri() }));

  return (
    <View
      ref={(r) => {
        triggerRef = r;
      }}
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      onMouseEnter={() => {
        hovered.set(true);
        if (props.trigger === "hover" && !mergedDisabled()) {
          if (hoverTimer) clearTimeout(hoverTimer);
          setOpen(true);
        }
      }}
      onMouseLeave={() => {
        hovered.set(false);
        if (props.trigger === "hover") {
          hoverTimer = setTimeout(() => setOpen(false), 180);
        }
      }}
      onPress={() => {
        if ((props.trigger ?? "click") === "click") setOpen(!open());
      }}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "center",
          height: triggerHeight(),
          paddingHorizontal: 5,
          gap: 8,
          borderRadius: token().borderRadius,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: open()
            ? token().colorPrimary
            : hovered() && !mergedDisabled()
              ? token().colorPrimaryHover
              : token().colorBorder,
          backgroundColor: mergedDisabled() ? token().colorBgContainerDisabled : token().colorBgContainer,
          cursor: mergedDisabled() ? "not-allowed" : "pointer",
          width: "fit-content",
        },
        props.style,
        semantic().styles.root,
      )}
    >
      {/* Trigger Swatch */}
      <View
        style={{
          width: swatchSize(),
          height: swatchSize(),
          borderRadius: token().borderRadiusSM,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: token().colorBorderSecondary,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <Canvas
          style={{ width: swatchSize(), height: swatchSize() }}
          draw={(cx, size) => {
            drawCheckerboard(cx, size.width, size.height, 5);
            if (activeColor().isGradient()) {
              const grad = cx.createLinearGradient(0, 0, size.width, 0);
              for (const st of activeColor().getColors()) {
                grad.addColorStop(clamp(st.percent / 100, 0, 1), st.color);
              }
              cx.fillStyle = grad;
              cx.fillRect(0, 0, size.width, size.height);
            } else if (!isCleared()) {
              cx.fillStyle = swatchColor();
              cx.fillRect(0, 0, size.width, size.height);
            } else {
              cx.strokeStyle = "#f5222d";
              cx.lineWidth = 2;
              cx.beginPath();
              cx.moveTo(size.width, 0);
              cx.lineTo(0, size.height);
              cx.stroke();
            }
          }}
        />
      </View>

      <If when={props.showText}>
        <View style={{ paddingRight: 4 }}>
          {typeof props.showText === "function" ? (
            renderNode(props.showText({ color: activeColor() }), {
              fontSize: token().fontSize,
              color: mergedDisabled() ? token().colorTextDisabled : token().colorText,
            })
          ) : (
            <Text style={{ fontSize: token().fontSize, color: mergedDisabled() ? token().colorTextDisabled : token().colorText }}>
              {isCleared()
                ? locale().ColorPicker.transparent
                : activeColor().isGradient()
                  ? locale().ColorPicker.gradientColor
                  : formatColorText(activeColor(), format())}
            </Text>
          )}
        </View>
      </If>

      <PopupOverlay
        open={open()}
        anchor={triggerRef}
        placement={props.placement ?? "bottomLeft"}
        arrow={props.arrow}
        arrowColor={token().colorBgElevated}
        onPressOutside={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        onMouseEnter={() => {
          if (hoverTimer) clearTimeout(hoverTimer);
        }}
        onMouseLeave={() => {
          if (props.trigger === "hover") {
            hoverTimer = setTimeout(() => setOpen(false), 180);
          }
        }}
      >
        <View
          class={semantic().classes.body}
          style={mergeStyles(
            {
              width: BOARD_W + 24,
              padding: 12,
              gap: 10,
              backgroundColor: token().colorBgElevated,
              borderRadius: token().borderRadiusLG,
              boxShadow: token().boxShadowSecondary,
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: token().colorBorderSecondary,
            },
            semantic().styles.body,
          )}
        >
          {/* Mode Toggle (single / gradient) & Clear */}
          <If when={allowedModes().length > 1 || props.allowClear}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <If when={allowedModes().length > 1} else={<View />}>
                <View
                  style={{
                    flexDirection: "row",
                    backgroundColor: token().colorFillTertiary,
                    borderRadius: token().borderRadiusSM,
                    padding: 2,
                    gap: 2,
                  }}
                >
                  <Each of={allowedModes()} key={(m) => m}>
                    {(m) => {
                      const active = () => activeMode() === m();
                      return (
                        <View
                          onPress={() => handleSwitchMode(m())}
                          style={{
                            paddingHorizontal: 8,
                            paddingVertical: 3,
                            borderRadius: token().borderRadiusSM,
                            backgroundColor: active() ? token().colorBgElevated : "transparent",
                            cursor: "pointer",
                          }}
                        >
                          <Text style={{ fontSize: token().fontSizeSM, color: active() ? token().colorText : token().colorTextSecondary }}>
                            {m() === "gradient" ? locale().ColorPicker.gradientColor : locale().ColorPicker.singleColor}
                          </Text>
                        </View>
                      );
                    }}
                  </Each>
                </View>
              </If>
              <If when={props.allowClear}>
                <View
                  onPress={() => {
                    const cleared = activeColor().setAlpha(0);
                    alpha.set(0);
                    emitColor(cleared, true);
                    props.onClear?.();
                  }}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: token().borderRadiusSM,
                    borderWidth: 1,
                    borderStyle: "solid",
                    borderColor: token().colorBorder,
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <View style={{ width: 18, height: 2, backgroundColor: "#f5222d", transform: [{ rotate: "-45deg" }] }} />
                </View>
              </If>
            </View>
          </If>

          {/* Gradient Stops Bar */}
          <If when={activeMode() === "gradient"}>
            <View style={{ gap: 6 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Canvas
                  style={{ width: BOARD_W - 28, height: 14, borderRadius: 7, overflow: "hidden" }}
                  draw={(cx, size) => {
                    drawCheckerboard(cx, size.width, size.height, 4);
                    const g = cx.createLinearGradient(0, 0, size.width, 0);
                    for (const st of stops()) {
                      g.addColorStop(clamp(st.percent / 100, 0, 1), st.color);
                    }
                    cx.fillStyle = g;
                    cx.fillRect(0, 0, size.width, size.height);
                    stops().forEach((st, idx) => {
                      const x = clamp(st.percent / 100, 0, 1) * (size.width - 10) + 5;
                      cx.beginPath();
                      cx.arc(x, size.height / 2, idx === activeStopIdx() ? 5 : 4, 0, Math.PI * 2);
                      cx.fillStyle = st.color;
                      cx.fill();
                      cx.lineWidth = idx === activeStopIdx() ? 2 : 1.5;
                      cx.strokeStyle = "#ffffff";
                      cx.stroke();
                    });
                  }}
                />
                <View
                  onPress={() => {
                    const next = [...stops(), { color: AggregationColor.fromHsb(hue(), sat(), bri(), alpha()).toHexString(), percent: 50 }];
                    stops.set(next);
                    activeStopIdx.set(next.length - 1);
                    emitColor(new AggregationColor(next), true);
                  }}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: token().borderRadiusSM,
                    borderWidth: 1,
                    borderStyle: "solid",
                    borderColor: token().colorBorder,
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <Icon name="plus" size={12} color={token().colorTextSecondary} />
                </View>
              </View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
                <Each of={stops()} key="index">
                  {(st, idx) => (
                    <View
                      onPress={() => {
                        activeStopIdx.set(idx());
                        syncFromColor(new AggregationColor(st().color));
                      }}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 4,
                        paddingHorizontal: 6,
                        paddingVertical: 2,
                        borderRadius: token().borderRadiusSM,
                        borderWidth: 1,
                        borderStyle: "solid",
                        borderColor: activeStopIdx() === idx() ? token().colorPrimary : token().colorBorder,
                        cursor: "pointer",
                      }}
                    >
                      <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: st().color }} />
                      <Text style={{ fontSize: 11, color: token().colorText }}>{`${Math.round(st().percent)}%`}</Text>
                      <If when={stops().length > 2}>
                        <View
                          onPress={() => {
                            const next = stops().filter((_, i) => i !== idx());
                            stops.set(next);
                            activeStopIdx.set(0);
                            emitColor(new AggregationColor(next), true);
                          }}
                          style={{ cursor: "pointer" }}
                        >
                          <Icon name="close" size={9} color={token().colorTextSecondary} />
                        </View>
                      </If>
                    </View>
                  )}
                </Each>
              </View>
            </View>
          </If>

          {/* Saturation / Value 2D Board */}
          <Canvas
            style={{ width: BOARD_W, height: BOARD_H, borderRadius: token().borderRadius, overflow: "hidden", cursor: "pointer" }}
            onPressDown={(e) => {
              draggingBoard.set(true);
              updateBoardAt(e.position.x, e.position.y, false);
            }}
            onMouseMove={(e) => {
              if (draggingBoard() || e.pressedButton === "left") {
                updateBoardAt(e.position.x, e.position.y, false);
              }
            }}
            onMouseUp={(e) => {
              if (draggingBoard()) {
                draggingBoard.set(false);
                updateBoardAt(e.position.x, e.position.y, true);
              }
            }}
            onPress={(e) => updateBoardAt(e.position.x, e.position.y, true)}
            draw={(cx, size) => {
              const pureRgb = hsvToRgb({ h: hue(), s: 1, v: 1 });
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

              const tx = sat() * size.width;
              const ty = (1 - bri()) * size.height;
              cx.beginPath();
              cx.arc(tx, ty, 6, 0, Math.PI * 2);
              cx.strokeStyle = "#ffffff";
              cx.lineWidth = 2;
              cx.stroke();
              cx.beginPath();
              cx.arc(tx, ty, 7, 0, Math.PI * 2);
              cx.strokeStyle = "rgba(0,0,0,0.25)";
              cx.lineWidth = 1;
              cx.stroke();
            }}
          />

          {/* Hue + Alpha sliders & preview dot */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={{ flex: 1, gap: 8 }}>
              {/* Hue Bar */}
              <Canvas
                style={{ width: BAR_W, height: BAR_H, borderRadius: 6, overflow: "hidden", cursor: "pointer" }}
                onPressDown={(e) => {
                  draggingHue.set(true);
                  updateHueAt(e.position.x, false);
                }}
                onMouseMove={(e) => {
                  if (draggingHue() || e.pressedButton === "left") {
                    updateHueAt(e.position.x, false);
                  }
                }}
                onMouseUp={(e) => {
                  if (draggingHue()) {
                    draggingHue.set(false);
                    updateHueAt(e.position.x, true);
                  }
                }}
                onPress={(e) => updateHueAt(e.position.x, true)}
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

                  const tx = clamp((hue() / 360) * size.width, 5, size.width - 5);
                  cx.beginPath();
                  cx.arc(tx, size.height / 2, 5, 0, Math.PI * 2);
                  cx.fillStyle = rgbToHex(hsvToRgb({ h: hue(), s: 1, v: 1 }));
                  cx.fill();
                  cx.strokeStyle = "#ffffff";
                  cx.lineWidth = 2;
                  cx.stroke();
                }}
              />

              {/* Alpha Bar */}
              <If when={!props.disabledAlpha}>
                <Canvas
                  style={{ width: BAR_W, height: BAR_H, borderRadius: 6, overflow: "hidden", cursor: "pointer" }}
                  onPressDown={(e) => {
                    draggingAlpha.set(true);
                    updateAlphaAt(e.position.x, false);
                  }}
                  onMouseMove={(e) => {
                    if (draggingAlpha() || e.pressedButton === "left") {
                      updateAlphaAt(e.position.x, false);
                    }
                  }}
                  onMouseUp={(e) => {
                    if (draggingAlpha()) {
                      draggingAlpha.set(false);
                      updateAlphaAt(e.position.x, true);
                    }
                  }}
                  onPress={(e) => updateAlphaAt(e.position.x, true)}
                  draw={(cx, size) => {
                    drawCheckerboard(cx, size.width, size.height, 4);
                    const rgb = rgbNow();
                    const grad = cx.createLinearGradient(0, 0, size.width, 0);
                    grad.addColorStop(0, `rgba(${rgb.r},${rgb.g},${rgb.b},0)`);
                    grad.addColorStop(1, `rgba(${rgb.r},${rgb.g},${rgb.b},1)`);
                    cx.fillStyle = grad;
                    cx.fillRect(0, 0, size.width, size.height);

                    const tx = clamp(alpha() * size.width, 5, size.width - 5);
                    cx.beginPath();
                    cx.arc(tx, size.height / 2, 5, 0, Math.PI * 2);
                    cx.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha()})`;
                    cx.fill();
                    cx.strokeStyle = "#ffffff";
                    cx.lineWidth = 2;
                    cx.stroke();
                  }}
                />
              </If>
            </View>

            <View
              style={{
                width: 24,
                height: 24,
                borderRadius: token().borderRadiusSM,
                borderWidth: 1,
                borderStyle: "solid",
                borderColor: token().colorBorderSecondary,
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              <Canvas
                style={{ width: 24, height: 24 }}
                draw={(cx, size) => {
                  drawCheckerboard(cx, size.width, size.height, 6);
                  const rgb = rgbNow();
                  cx.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${props.disabledAlpha ? 1 : alpha()})`;
                  cx.fillRect(0, 0, size.width, size.height);
                }}
              />
            </View>
          </View>

          {/* Format + Value Inputs */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View
              onPress={() => {
                if (props.disabledFormat) return;
                const order: ColorFormatType[] = ["hex", "rgb", "hsb"];
                const next = order[(order.indexOf(format()) + 1) % order.length];
                setFormat(next);
              }}
              hoverStyle={props.disabledFormat ? undefined : { backgroundColor: token().controlItemBgHover }}
              style={{
                height: 26,
                paddingHorizontal: 6,
                borderRadius: token().borderRadiusSM,
                borderWidth: 1,
                borderStyle: "solid",
                borderColor: token().colorBorder,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 2,
                cursor: props.disabledFormat ? "default" : "pointer",
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "600", color: token().colorText }}>
                {format().toUpperCase()}
              </Text>
              <If when={!props.disabledFormat}>
                <Icon name="down" size={10} color={token().colorTextSecondary} />
              </If>
            </View>

            <If when={format() === "hex"}>
              <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 2 }}>
                <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>#</Text>
                <BaseInput
                  value={hexDraft()}
                  onChange={(e) => handleHexCommit(e.value)}
                  style={{
                    flex: 1,
                    height: 26,
                    paddingHorizontal: 6,
                    fontSize: token().fontSizeSM,
                    color: token().colorText,
                    backgroundColor: token().colorBgContainer,
                    borderWidth: 1,
                    borderStyle: "solid",
                    borderColor: token().colorBorder,
                    borderRadius: token().borderRadiusSM,
                  }}
                />
              </View>
            </If>

            <If when={format() === "rgb"}>
              <View style={{ flex: 1, flexDirection: "row", gap: 4 }}>
                {(["r", "g", "b"] as const).map((ch) => (
                  <BaseInput
                    value={String(rgbNow()[ch])}
                    onChange={(e) => {
                      const n = clamp(parseInt(e.value, 10) || 0, 0, 255);
                      const nextRgb = { ...rgbNow(), [ch]: n, a: props.disabledAlpha ? 1 : alpha() };
                      const c = new AggregationColor(nextRgb);
                      syncFromColor(c);
                      emitColor(c, true);
                    }}
                    style={{
                      flex: 1,
                      height: 26,
                      paddingHorizontal: 4,
                      fontSize: 11,
                      textAlign: "center",
                      color: token().colorText,
                      backgroundColor: token().colorBgContainer,
                      borderWidth: 1,
                      borderStyle: "solid",
                      borderColor: token().colorBorder,
                      borderRadius: token().borderRadiusSM,
                    }}
                  />
                ))}
              </View>
            </If>

            <If when={format() === "hsb"}>
              <View style={{ flex: 1, flexDirection: "row", gap: 4 }}>
                <BaseInput
                  value={String(Math.round(hue()))}
                  onChange={(e) => applyHsvChange(parseInt(e.value, 10) || 0, sat(), bri(), alpha(), true)}
                  style={{
                    flex: 1,
                    height: 26,
                    paddingHorizontal: 4,
                    fontSize: 11,
                    textAlign: "center",
                    color: token().colorText,
                    backgroundColor: token().colorBgContainer,
                    borderWidth: 1,
                    borderStyle: "solid",
                    borderColor: token().colorBorder,
                    borderRadius: token().borderRadiusSM,
                  }}
                />
                <BaseInput
                  value={String(Math.round(sat() * 100))}
                  onChange={(e) => applyHsvChange(hue(), (parseInt(e.value, 10) || 0) / 100, bri(), alpha(), true)}
                  style={{
                    flex: 1,
                    height: 26,
                    paddingHorizontal: 4,
                    fontSize: 11,
                    textAlign: "center",
                    color: token().colorText,
                    backgroundColor: token().colorBgContainer,
                    borderWidth: 1,
                    borderStyle: "solid",
                    borderColor: token().colorBorder,
                    borderRadius: token().borderRadiusSM,
                  }}
                />
                <BaseInput
                  value={String(Math.round(bri() * 100))}
                  onChange={(e) => applyHsvChange(hue(), sat(), (parseInt(e.value, 10) || 0) / 100, alpha(), true)}
                  style={{
                    flex: 1,
                    height: 26,
                    paddingHorizontal: 4,
                    fontSize: 11,
                    textAlign: "center",
                    color: token().colorText,
                    backgroundColor: token().colorBgContainer,
                    borderWidth: 1,
                    borderStyle: "solid",
                    borderColor: token().colorBorder,
                    borderRadius: token().borderRadiusSM,
                  }}
                />
              </View>
            </If>

            <If when={!props.disabledAlpha}>
              <BaseInput
                value={String(Math.round(alpha() * 100))}
                onChange={(e) => applyHsvChange(hue(), sat(), bri(), (parseInt(e.value, 10) || 0) / 100, true)}
                style={{
                  width: 38,
                  height: 26,
                  paddingHorizontal: 4,
                  fontSize: 11,
                  textAlign: "center",
                  color: token().colorText,
                  backgroundColor: token().colorBgContainer,
                  borderWidth: 1,
                  borderStyle: "solid",
                  borderColor: token().colorBorder,
                  borderRadius: token().borderRadiusSM,
                }}
              />
            </If>
          </View>

          {/* Presets */}
          <If when={props.presets && props.presets.length > 0}>
            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: token().colorSplit,
                paddingTop: 8,
                gap: 6,
              }}
            >
              <Each of={props.presets ?? []} key={(p, i) => String(p.key ?? i)}>
                {(preset, pIdx) => {
                  const pKey = () => String(preset().key ?? pIdx());
                  const expanded = () => presetExpanded(pKey(), preset().defaultOpen ?? true);
                  return (
                    <View style={{ gap: 6 }}>
                      <View
                        onPress={() => togglePreset(pKey(), preset().defaultOpen ?? true)}
                        style={{ flexDirection: "row", alignItems: "center", gap: 4, cursor: "pointer" }}
                      >
                        <Icon
                          name="down"
                          size={10}
                          color={token().colorTextSecondary}
                          rotate={expanded() ? 0 : -90}
                        />
                        {renderNode(preset().label, { fontSize: token().fontSizeSM, color: token().colorTextSecondary })}
                      </View>
                      <If when={expanded()}>
                        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                          <Each of={preset().colors} key="index">
                            {(colItem) => {
                              const c = () => toAggregationColor(colItem());
                              const isActive = () => c().toCssString() === activeColor().toCssString();
                              return (
                                <Button
                                  onPress={() => {
                                    const next = c();
                                    syncFromColor(next);
                                    if (next.isGradient()) {
                                      activeMode.set("gradient");
                                      stops.set(next.getColors());
                                    } else {
                                      activeMode.set("single");
                                    }
                                    emitColor(next, true);
                                  }}
                                  style={{
                                    width: 18,
                                    height: 18,
                                    borderRadius: token().borderRadiusSM,
                                    backgroundColor: c().isGradient() ? (c().getColors()[0]?.color ?? "#1677ff") : c().toCssString(),
                                    borderWidth: isActive() ? 2 : 1,
                                    borderStyle: "solid",
                                    borderColor: isActive() ? token().colorPrimary : token().colorBorderSecondary,
                                    cursor: "pointer",
                                  }}
                                />
                              );
                            }}
                          </Each>
                        </View>
                      </If>
                    </View>
                  );
                }}
              </Each>
            </View>
          </If>
        </View>
      </PopupOverlay>
    </View>
  );
}

export default ColorPicker;
