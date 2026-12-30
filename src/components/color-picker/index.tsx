import { batch, Canvas, cleanup, Text, View, computed, effect, signal } from "nsh";
import type { JSX, ViewRef } from "nsh";
import { useMergedState } from "../_hooks";
import { motionDuration, PopupOverlay } from "../_internal";
import { AggregationColor, type GradientColorStop } from "../_utils/color";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { clamp, cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { hsvToRgb } from "../../theme/palette";
import { normalizeSize, useConfig, useLocale } from "../config-provider";
import { ColorBoard } from "./ColorBoard";
import { ColorPresets, ColorValueInputs, GradientStopsBar } from "./ColorPanelSections";
import { BAR_W, BOARD_H, BOARD_W, drawCheckerboard, formatColorText, toAggregationColor } from "./helpers";
import { useFormItemInputContext } from "../form/context";
import type { ColorFormatType, ColorModeType, ColorValueType, ColorPickerProps } from "./types";

export type { ColorFormatType, ColorModeType, ColorValueType, ColorPresetItem, ColorPickerSemanticName, ColorPickerProps } from "./types";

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
    batch(() => {
      if (hsb.s > 0 && hsb.b > 0) {
        hue.set(hsb.h);
      }
      sat.set(hsb.s);
      bri.set(hsb.b);
      alpha.set(props.disabledAlpha ? 1 : hsb.a);
      hexDraft.set(c.toHex());
    });
  };

  effect(() => {
    const c = activeColor();
    if (!draggingBoard() && !draggingHue() && !draggingAlpha()) {
      syncFromColor(c);
      if (allowedModes().includes("gradient") && c.isGradient()) {
        if (activeMode() !== "gradient") activeMode.set("gradient");
        const nextStops = c.getColors();
        const curStops = stops();
        const same =
          curStops.length === nextStops.length &&
          curStops.every((st, i) => st.color === nextStops[i]?.color && st.percent === nextStops[i]?.percent);
        if (!same) stops.set(nextStops);
      } else if (allowedModes().includes("single") && !c.isGradient()) {
        if (activeMode() !== "single") activeMode.set("single");
      }
    }
  });

  const emitColor = (c: AggregationColor, complete = false) => {
    setMergedValue(c);
    props.onChange?.(c, c.toCssString());
    formCtx.onFieldChange?.(c.toCssString());
    if (complete) props.onChangeComplete?.(c);
  };

  const applyHsvChange = (h: number, s: number, v: number, a: number, complete = false) => {
    const nextH = clamp(h, 0, 360);
    const nextS = clamp(s, 0, 1);
    const nextV = clamp(v, 0, 1);
    const nextA = props.disabledAlpha ? 1 : clamp(a, 0, 1);
    const solid = AggregationColor.fromHsb(nextH, nextS, nextV, nextA);
    batch(() => {
      hue.set(nextH);
      sat.set(nextS);
      bri.set(nextV);
      alpha.set(nextA);
      hexDraft.set(solid.toHex());
    });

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
  const swatchSize = () => Math.max(12, triggerHeight() - 8);

  const triggerRadius = () => {
    const s = mergedSize();
    if (s === "small") return token().borderRadiusSM;
    if (s === "large") return token().borderRadiusLG;
    return token().borderRadius;
  };
  const swatchRadius = () => {
    const s = mergedSize();
    if (s === "small") return token().borderRadiusXS;
    if (s === "large") return token().borderRadius;
    return token().borderRadiusSM;
  };
  const triggerTextSize = () => (mergedSize() === "large" ? token().fontSizeLG : token().fontSize);

  const setOpen = (next: boolean) => {
    if (mergedDisabled() && next) return;
    setOpenState(next);
    if (!next) formCtx.onFieldBlur?.();
  };

  const HEX_RE = /^([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

  const handleHexCommit = (raw: string, complete = false) => {
    const cleaned = raw.trim().replace(/^#/, "");
    hexDraft.set(cleaned);
    if (HEX_RE.test(cleaned)) {
      const parsed = new AggregationColor(`#${cleaned}`);
      const c = cleaned.length <= 6
        ? new AggregationColor({ ...parsed.toRgb(), a: alpha() })
        : parsed;
      syncFromColor(c);
      if (activeMode() === "gradient") {
        const nextStops = stops().map((st, idx) =>
          idx === activeStopIdx() ? { ...st, color: c.toCssString() } : st,
        );
        stops.set(nextStops);
        emitColor(new AggregationColor(nextStops), complete);
      } else {
        emitColor(c, complete);
      }
    }
  };

  const handleHexBlur = () => {
    const cleaned = hexDraft().trim().replace(/^#/, "");
    if (HEX_RE.test(cleaned)) {
      handleHexCommit(cleaned, true);
    } else {
      hexDraft.set(activeColor().toHex());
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

  const PickerSection = () => (
    <View style={{ gap: 12 }}>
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
                activeMode.set("single");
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
              <View style={{ width: 18, height: 2, backgroundColor: token().colorError, transform: [{ rotate: "-45deg" }] }} />
            </View>
          </If>
        </View>
      </If>

      <If when={activeMode() === "gradient"}>
        <GradientStopsBar
          stops={stops}
          activeStopIdx={activeStopIdx}
          onAddStop={() => {
            const next = [...stops(), { color: AggregationColor.fromHsb(hue(), sat(), bri(), alpha()).toHexString(), percent: 50 }];
            stops.set(next);
            activeStopIdx.set(next.length - 1);
            emitColor(new AggregationColor(next), true);
          }}
          onSelectStop={(idx, st) => {
            activeStopIdx.set(idx);
            syncFromColor(new AggregationColor(st.color));
          }}
          onRemoveStop={(idx) => {
            const next = stops().filter((_, i) => i !== idx);
            stops.set(next);
            activeStopIdx.set(0);
            emitColor(new AggregationColor(next), true);
          }}
        />
      </If>

      <ColorBoard
        hue={hue}
        sat={sat}
        bri={bri}
        alpha={alpha}
        rgbNow={rgbNow}
        disabledAlpha={props.disabledAlpha}
        draggingBoard={draggingBoard}
        setDraggingBoard={(v) => draggingBoard.set(v)}
        draggingHue={draggingHue}
        setDraggingHue={(v) => draggingHue.set(v)}
        draggingAlpha={draggingAlpha}
        setDraggingAlpha={(v) => draggingAlpha.set(v)}
        onBoardChange={(x, y, complete) => applyHsvChange(hue(), clamp(x / BOARD_W, 0, 1), clamp(1 - y / BOARD_H, 0, 1), alpha(), complete)}
        onHueChange={(x, complete) => applyHsvChange(clamp(x / BAR_W, 0, 1) * 360, sat(), bri(), alpha(), complete)}
        onAlphaChange={(x, complete) => applyHsvChange(hue(), sat(), bri(), clamp(x / BAR_W, 0, 1), complete)}
      />

      <ColorValueInputs
        format={format}
        disabledFormat={props.disabledFormat}
        disabledAlpha={props.disabledAlpha}
        hexDraft={hexDraft}
        rgbNow={rgbNow}
        hue={hue}
        sat={sat}
        bri={bri}
        alpha={alpha}
        onCycleFormat={() => {
          if (props.disabledFormat) return;
          const order: ColorFormatType[] = ["hex", "rgb", "hsb"];
          setFormat(order[(order.indexOf(format()) + 1) % order.length]);
        }}
        onHexChange={(raw) => handleHexCommit(raw, false)}
        onHexBlur={handleHexBlur}
        onHexSubmit={handleHexBlur}
        onRgbCommit={(c) => {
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
        }}
        onHsvChange={applyHsvChange}
      />
    </View>
  );

  const PresetsSection = () =>
    props.presets && props.presets.length > 0 ? (
      <ColorPresets
        presets={() => props.presets ?? []}
        activeColor={activeColor}
        isExpanded={presetExpanded}
        onToggle={togglePreset}
        onPickColor={(next) => {
          syncFromColor(next);
          if (next.isGradient()) {
            activeMode.set("gradient");
            stops.set(next.getColors());
          } else {
            activeMode.set("single");
          }
          emitColor(next, true);
        }}
      />
    ) : null;

  const panelBody = () => {
    const defaultPanel = (
      <View style={{ gap: 12 }}>
        <PickerSection />
        <PresetsSection />
      </View>
    );
    return props.panelRender
      ? props.panelRender(defaultPanel, { components: { Picker: PickerSection, Presets: PresetsSection } })
      : defaultPanel;
  };

  const focused = signal(false);

  return (
    <View
      ref={(r) => {
        triggerRef = r;
      }}
      role="button"
      focusable={!mergedDisabled()}
      accessibilityState={{ expanded: open(), disabled: mergedDisabled() }}
      onFocus={() => focused.set(true)}
      onBlur={() => focused.set(false)}
      onKeyDown={
        mergedDisabled()
          ? undefined
          : (e) => {
              if (e.key === "Escape" && open()) setOpen(false);
            }
      }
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
        props.children !== undefined
          ? {
              width: "fit-content",
              cursor: mergedDisabled() ? "not-allowed" : "pointer",
            }
          : {
              flexDirection: "row",
              alignItems: "center",
              height: triggerHeight(),
              paddingHorizontal: 3,
              paddingVertical: 3,
              gap: 8,
              borderRadius: triggerRadius(),
              borderWidth: 1,
              borderStyle: "solid",
              borderColor:
                formCtx.status() === "error"
                  ? token().colorError
                  : formCtx.status() === "warning"
                    ? token().colorWarning
                    : open() || focused()
                      ? token().colorPrimary
                      : hovered() && !mergedDisabled()
                        ? token().colorPrimaryHover
                        : token().colorBorder,
              backgroundColor: mergedDisabled() ? token().colorBgContainerDisabled : token().colorBgContainer,
              boxShadow:
                (open() || focused()) && !mergedDisabled() && token().focusOutline
                  ? `0 0 0 ${token().controlOutlineWidth}px ${
                      formCtx.status() === "error"
                        ? token().colorErrorOutline
                        : formCtx.status() === "warning"
                          ? token().colorWarningOutline
                          : token().controlOutline
                    }`
                  : undefined,
              cursor: mergedDisabled() ? "not-allowed" : "pointer",
              width: "fit-content",
              transitionProperty: "colors",
              transitionDuration: motionDuration(token(), 200),
            },
        props.style,
        semantic().styles.root,
      )}
    >
      <If
        when={props.children !== undefined}
        else={
          <>
            {/* Trigger Swatch */}
            <View
              style={{
                width: swatchSize(),
                height: swatchSize(),
                borderRadius: swatchRadius(),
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
                  drawCheckerboard(cx, size.width, size.height, 5, token().isDark);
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
                    cx.strokeStyle = token().colorError;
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
              <View style={{ paddingRight: 5 }}>
                {typeof props.showText === "function" ? (
                  renderNode(props.showText({ color: activeColor() }), {
                    fontSize: triggerTextSize(),
                    color: mergedDisabled() ? token().colorTextDisabled : token().colorText,
                  })
                ) : (
                  <Text style={{ fontSize: triggerTextSize(), color: mergedDisabled() ? token().colorTextDisabled : token().colorText }}>
                    {isCleared()
                      ? locale().ColorPicker.transparent
                      : activeColor().isGradient()
                        ? locale().ColorPicker.gradientColor
                        : formatColorText(activeColor(), format())}
                  </Text>
                )}
              </View>
            </If>
          </>
        }
      >
        {props.children}
      </If>

      <PopupOverlay
        open={open()}
        anchor={triggerRef}
        placement={props.placement ?? "bottomLeft"}
        motion="zoom"
        duration={200}
        easing="outCirc"
        arrow={props.arrow !== false}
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
              backgroundColor: token().colorBgElevated,
              borderRadius: token().borderRadiusLG,
              boxShadow: token().boxShadowSecondary,
            },
            semantic().styles.body,
          )}
        >
          {panelBody}
        </View>
      </PopupOverlay>
    </View>
  );
}

export default ColorPicker;
