import { Button, Input as BaseInput } from "nsh/base";
import { Canvas, Text, View } from "nsh";
import type { JSX } from "nsh";
import { AggregationColor, type GradientColorStop } from "../_utils/color";
import { renderNode } from "../_utils/render";
import { clamp } from "../_utils/style";
import { useToken } from "../../theme";
import type { RGB } from "../../theme/palette";
import { CloseIcon, DownIcon, PlusIcon } from "../_icons";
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
            drawCheckerboard(cx, size.width, size.height, 4);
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
          <PlusIcon size={12} color={token().colorTextSecondary} />
        </View>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
        <Each of={props.stops()} key="index">
          {(st, idx) => (
            <View
              onPress={() => props.onSelectStop(idx(), st())}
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
                <View onPress={() => props.onRemoveStop(idx())} style={{ cursor: "pointer" }}>
                  <CloseIcon size={9} color={token().colorTextSecondary} />
                </View>
              </If>
            </View>
          )}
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
  onRgbCommit: (c: AggregationColor) => void;
  onHsvChange: (h: number, s: number, v: number, a: number, complete: boolean) => void;
}): JSX.Element {
  const { token } = useToken();

  const numInputStyle = () => ({
    flex: 1,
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
          <DownIcon size={10} color={token().colorTextSecondary} />
        </If>
      </View>

      <If when={props.format() === "hex"}>
        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 2 }}>
          <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextDisabled }}>#</Text>
          <BaseInput
            value={props.hexDraft()}
            onChange={(e) => props.onHexChange(e.value)}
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
              value={String(props.rgbNow()[ch])}
              onChange={(e) => {
                const n = clamp(parseInt(e.value, 10) || 0, 0, 255);
                const nextRgb = { ...props.rgbNow(), [ch]: n, a: props.disabledAlpha ? 1 : props.alpha() };
                props.onRgbCommit(new AggregationColor(nextRgb));
              }}
              style={numInputStyle()}
            />
          ))}
        </View>
      </If>

      <If when={props.format() === "hsb"}>
        <View style={{ flex: 1, flexDirection: "row", gap: 4 }}>
          <BaseInput
            value={String(Math.round(props.hue()))}
            onChange={(e) => props.onHsvChange(parseInt(e.value, 10) || 0, props.sat(), props.bri(), props.alpha(), true)}
            style={numInputStyle()}
          />
          <BaseInput
            value={String(Math.round(props.sat() * 100))}
            onChange={(e) => props.onHsvChange(props.hue(), (parseInt(e.value, 10) || 0) / 100, props.bri(), props.alpha(), true)}
            style={numInputStyle()}
          />
          <BaseInput
            value={String(Math.round(props.bri() * 100))}
            onChange={(e) => props.onHsvChange(props.hue(), props.sat(), (parseInt(e.value, 10) || 0) / 100, props.alpha(), true)}
            style={numInputStyle()}
          />
        </View>
      </If>

      <If when={!props.disabledAlpha}>
        <BaseInput
          value={String(Math.round(props.alpha() * 100))}
          onChange={(e) => props.onHsvChange(props.hue(), props.sat(), props.bri(), (parseInt(e.value, 10) || 0) / 100, true)}
          style={{ ...numInputStyle(), flex: undefined, width: 44 }}
        />
      </If>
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
                <DownIcon size={10} color={token().colorTextSecondary} rotate={expanded() ? 0 : -90} />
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
  );
}
