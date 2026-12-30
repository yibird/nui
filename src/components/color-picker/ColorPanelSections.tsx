import { Button, Input as BaseInput } from "nsh/base";
import { Animated, Canvas, cleanup, createAnimatedValue, effect, signal, Text, View } from "nsh";
import type { JSX } from "nsh";
import { EASE_OUT } from "../_constant/motion";
import { AggregationColor, type GradientColorStop } from "../_utils/color";
import { renderNode } from "../_utils/render";
import { clamp } from "../_utils/style";
import { useToken } from "../../theme";
import type { RGB } from "../../theme/palette";
import { Close, Down, Plus } from "../_icons";
import { BOARD_W, drawCheckerboard, toAggregationColor } from "./helpers";
import type { ColorFormatType, ColorPresetItem } from "./types";

export function GradientStopsBar(props: {
  stops: () => GradientColorStop[];
  activeStopIdx: () => number;
  onAddStop: () => void;
  onSelectStop: (idx: number, stop: GradientColorStop) => void;
  onRemoveStop: (idx: number) => void;
}): JSX.Element {
  const { token } = useToken();

  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Canvas
          style={{ width: BOARD_W - 28, height: 14, borderRadius: 7, overflow: "hidden" }}
          draw={(cx, size) => {
            drawCheckerboard(cx, size.width, size.height, 4, token().isDark);
            const g = cx.createLinearGradient(0, 0, size.width, 0);
            for (const st of props.stops()) {
              g.addColorStop(clamp(st.percent / 100, 0, 1), st.color);
            }
            cx.fillStyle = g;
            cx.fillRect(0, 0, size.width, size.height);
            props.stops().forEach((st, idx) => {
              const x = clamp(st.percent / 100, 0, 1) * (size.width - 10) + 5;
              cx.beginPath();
              cx.arc(x, size.height / 2, idx === props.activeStopIdx() ? 5 : 4, 0, Math.PI * 2);
              cx.fillStyle = st.color;
              cx.fill();
              cx.lineWidth = idx === props.activeStopIdx() ? 2 : 1.5;
              cx.strokeStyle = "#ffffff";
              cx.stroke();
            });
          }}
        />
        <View
          onPress={props.onAddStop}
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
          <Plus size={12} color={token().colorTextSecondary} />
        </View>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
        <Each of={props.stops()} key="index">
          {(st, idx) => {
            let removePressed = false;
            return (
              <View
                onPress={() => {
                  if (removePressed) {
                    removePressed = false;
                    return;
                  }
                  props.onSelectStop(idx(), st());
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
                  borderColor: props.activeStopIdx() === idx() ? token().colorPrimary : token().colorBorder,
                  cursor: "pointer",
                }}
              >
                <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: st().color }} />
                <Text style={{ fontSize: 11, color: token().colorText }}>{`${Math.round(st().percent)}%`}</Text>
                <If when={props.stops().length > 2}>
                  <View
                    onPress={() => {
                      removePressed = true;
                      props.onRemoveStop(idx());
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    <Close size={9} color={token().colorTextSecondary} />
                  </View>
                </If>
              </View>
            );
          }}
        </Each>
      </View>
    </View>
  );
}

export function ColorValueInputs(props: {
  format: () => ColorFormatType;
  disabledFormat?: boolean;
  disabledAlpha?: boolean;
  hexDraft: () => string;
  rgbNow: () => RGB;
  hue: () => number;
  sat: () => number;
  bri: () => number;
  alpha: () => number;
  onCycleFormat: () => void;
  onHexChange: (raw: string) => void;
  onHexBlur: () => void;
  onHexSubmit: () => void;
  onRgbCommit: (c: AggregationColor) => void;
  onHsvChange: (h: number, s: number, v: number, a: number, complete: boolean) => void;
}): JSX.Element {
  const { token } = useToken();
  const drafts = signal<Record<string, string>>({});
  const getNumVal = (key: string, fallback: string) => drafts()[key] ?? fallback;
  const clearDraft = (key: string) => {
    const cur = drafts();
    if (key in cur) {
      const next = { ...cur };
      delete next[key];
      drafts.set(next);
    }
  };
  const onNumChange = (key: string, raw: string, apply: (n: number) => void) => {
    drafts.set({ ...drafts(), [key]: raw });
    if (raw.trim() === "") return;
    const n = parseInt(raw, 10);
    if (Number.isFinite(n)) apply(n);
  };

  const numInputBase = () => ({
    height: 24,
    paddingHorizontal: 4,
    fontSize: 12,
    textAlign: "center" as const,
    color: token().colorText,
    backgroundColor: token().colorBgContainer,
    borderWidth: 1,
    borderStyle: "solid" as const,
    borderColor: token().colorBorder,
    borderRadius: token().borderRadiusSM,
  });

  const numInputStyle = () => ({
    ...numInputBase(),
    flex: 1,
  });

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <View
        onPress={props.onCycleFormat}
        hoverStyle={props.disabledFormat ? undefined : { backgroundColor: token().controlItemBgHover }}
        style={{
          height: 24,
          paddingHorizontal: 4,
          marginRight: 4,
          borderRadius: token().borderRadiusSM,
          borderWidth: 0,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          gap: 2,
          cursor: props.disabledFormat ? "default" : "pointer",
        }}
      >
        <Text style={{ fontSize: 12, fontWeight: "500", color: token().colorText }}>
          {props.format().toUpperCase()}
        </Text>
        <If when={!props.disabledFormat}>
          <Down size={10} color={token().colorTextSecondary} />
        </If>
      </View>

      <If when={props.format() === "hex"}>
        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 2 }}>
          <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextDisabled }}>#</Text>
          <BaseInput
            value={props.hexDraft()}
            onChange={(e) => props.onHexChange(e.value)}
            onBlur={props.onHexBlur}
            onSubmit={props.onHexSubmit}
            style={{
              flex: 1,
              height: 24,
              paddingHorizontal: 8,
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

      <If when={props.format() === "rgb"}>
        <View style={{ flex: 1, flexDirection: "row", gap: 4 }}>
          {(["r", "g", "b"] as const).map((ch) => (
            <BaseInput
              value={getNumVal(`rgb-${ch}`, String(props.rgbNow()[ch]))}
              onChange={(e) =>
                onNumChange(`rgb-${ch}`, e.value, (n) => {
                  const nextRgb = { ...props.rgbNow(), [ch]: clamp(n, 0, 255), a: props.disabledAlpha ? 1 : props.alpha() };
                  props.onRgbCommit(new AggregationColor(nextRgb));
                })
              }
              onBlur={() => clearDraft(`rgb-${ch}`)}
              style={numInputStyle()}
            />
          ))}
        </View>
      </If>

      <If when={props.format() === "hsb"}>
        <View style={{ flex: 1, flexDirection: "row", gap: 4 }}>
          <BaseInput
            value={getNumVal("h", String(Math.round(props.hue())))}
            onChange={(e) =>
              onNumChange("h", e.value, (n) => props.onHsvChange(n, props.sat(), props.bri(), props.alpha(), true))
            }
            onBlur={() => clearDraft("h")}
            style={numInputStyle()}
          />
          <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 1 }}>
            <BaseInput
              value={getNumVal("s", String(Math.round(props.sat() * 100)))}
              onChange={(e) =>
                onNumChange("s", e.value, (n) => props.onHsvChange(props.hue(), clamp(n, 0, 100) / 100, props.bri(), props.alpha(), true))
              }
              onBlur={() => clearDraft("s")}
              style={numInputStyle()}
            />
            <Text style={{ fontSize: 11, color: token().colorTextDescription }}>%</Text>
          </View>
          <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 1 }}>
            <BaseInput
              value={getNumVal("b", String(Math.round(props.bri() * 100)))}
              onChange={(e) =>
                onNumChange("b", e.value, (n) => props.onHsvChange(props.hue(), props.sat(), clamp(n, 0, 100) / 100, props.alpha(), true))
              }
              onBlur={() => clearDraft("b")}
              style={numInputStyle()}
            />
            <Text style={{ fontSize: 11, color: token().colorTextDescription }}>%</Text>
          </View>
        </View>
      </If>

      <If when={!props.disabledAlpha}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 1 }}>
          <BaseInput
            value={getNumVal("a", String(Math.round(props.alpha() * 100)))}
            onChange={(e) =>
              onNumChange("a", e.value, (n) => props.onHsvChange(props.hue(), props.sat(), props.bri(), clamp(n, 0, 100) / 100, true))
            }
            onBlur={() => clearDraft("a")}
            style={{ ...numInputBase(), width: 38 }}
          />
          <Text style={{ fontSize: 11, color: token().colorTextDescription }}>%</Text>
        </View>
      </If>
    </View>
  );
}

function PresetArrow(props: { expanded: () => boolean; color: string }): JSX.Element {
  const { token } = useToken();
  const rot = createAnimatedValue(props.expanded() ? 0 : -90);
  let anim: { start: () => void; stop: () => void } | null = null;
  let initialized = false;

  effect(() => {
    const target = props.expanded() ? 0 : -90;
    if (!initialized || token().motion === false) {
      initialized = true;
      anim?.stop();
      anim = null;
      rot.set(target);
      return;
    }
    anim?.stop();
    const next = Animated.timing(rot, { toValue: target, duration: 200, easing: EASE_OUT });
    anim = next;
    next.start();
  });

  cleanup(() => {
    anim?.stop();
    anim = null;
  });

  return (
    <View style={{ transform: [{ rotate: rot.interpolate({ inputRange: [-90, 0], outputRange: ["-90deg", "0deg"] }) }], alignItems: "center", justifyContent: "center" }}>
      <Down size={10} color={props.color} />
    </View>
  );
}

export function ColorPresets(props: {
  presets: () => ColorPresetItem[];
  activeColor: () => AggregationColor;
  isExpanded: (key: string, defaultOpen: boolean) => boolean;
  onToggle: (key: string, defaultOpen: boolean) => void;
  onPickColor: (c: AggregationColor) => void;
}): JSX.Element {
  const { token } = useToken();

  return (
    <View
      style={{
        borderTopWidth: 1,
        borderTopColor: token().colorSplit,
        paddingTop: 12,
        gap: 8,
      }}
    >
      <Each of={props.presets()} key={(p, i) => String(p.key ?? i)}>
        {(preset, pIdx) => {
          const pKey = () => String(preset().key ?? pIdx());
          const expanded = () => props.isExpanded(pKey(), preset().defaultOpen ?? true);
          return (
            <View style={{ gap: 6 }}>
              <View
                onPress={() => props.onToggle(pKey(), preset().defaultOpen ?? true)}
                style={{ flexDirection: "row", alignItems: "center", gap: 4, cursor: "pointer" }}
              >
                <PresetArrow expanded={expanded} color={token().colorTextSecondary} />
                {renderNode(preset().label, { fontSize: token().fontSizeSM, color: token().colorTextSecondary })}
              </View>
              <If when={expanded()}>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                  <Each of={preset().colors} key="index">
                    {(colItem) => {
                      const c = () => toAggregationColor(colItem());
                      const isActive = () => c().toCssString() === props.activeColor().toCssString();
                      return (
                        <Button
                          onPress={() => props.onPickColor(c())}
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: token().borderRadiusSM,
                            overflow: "hidden",
                            backgroundColor: c().isGradient() ? "transparent" : c().toCssString(),
                            borderWidth: isActive() ? 2 : 1,
                            borderStyle: "solid",
                            borderColor: isActive() ? token().colorPrimary : token().colorBorderSecondary,
                            cursor: "pointer",
                          }}
                        >
                          <If when={c().isGradient() || c().toRgb().a < 1}>
                            <Canvas
                              style={{ width: 24, height: 24, pointerEvents: "none" }}
                              draw={(cx, size) => {
                                drawCheckerboard(cx, size.width, size.height, 4, token().isDark);
                                if (c().isGradient()) {
                                  const grad = cx.createLinearGradient(0, 0, size.width, 0);
                                  for (const st of c().getColors()) {
                                    grad.addColorStop(clamp(st.percent / 100, 0, 1), st.color);
                                  }
                                  cx.fillStyle = grad;
                                } else {
                                  cx.fillStyle = c().toCssString();
                                }
                                cx.fillRect(0, 0, size.width, size.height);
                              }}
                            />
                          </If>
                        </Button>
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
  );
}
