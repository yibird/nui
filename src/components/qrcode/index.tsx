import { Canvas, computed, Image, Text, View } from "nsh";
import type { JSX } from "nsh";
import { generateQRMatrix, type QRErrorLevel } from "../_utils/qrcode";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useLocale } from "../config-provider";
import { CheckCircleFilled, Reload } from "../_icons";
import { Spin } from "../spin";
import { useToken } from "../../theme";
import type { QRStatus, QRCodeProps } from "./types";

export type { QRStatus, QRCodeSemanticName, StatusRenderInfo, QRCodeProps, QRCodeRef } from "./types";

function buildQRSvgUri(
  matrix: boolean[][],
  size: number,
  fgColor: string,
  bgColor: string,
  marginModules: number,
): string {
  const n = matrix.length;
  const total = n + marginModules * 2;
  const rects: string[] = [];
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (matrix[r][c]) {
        rects.push(`<rect x="${c + marginModules}" y="${r + marginModules}" width="1" height="1"/>`);
      }
    }
  }
  const bg = bgColor && bgColor !== "transparent" ? `<rect width="${total}" height="${total}" fill="${bgColor}"/>` : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}" shape-rendering="crispEdges">${bg}<g fill="${fgColor}">${rects.join("")}</g></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function QRCode(props: QRCodeProps): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const qrSize = () => props.size ?? 160;
  const bordered = () => props.bordered !== false;
  const pad = () => 12;
  const innerSize = () => Math.max(40, qrSize() - pad() * 2 - (bordered() ? 2 : 0));
  const fgColor = () => props.color ?? (token().isDark ? "#ffffff" : "#000000");
  const bgColor = () => props.bgColor ?? "transparent";
  const marginModules = () => Math.max(0, props.marginSize ?? 0);
  const effectiveLevel = computed<QRErrorLevel>(() => {
    const raw = props.errorLevel ?? "M";
    if (props.icon && props.boostLevel !== false && (raw === "L" || raw === "M")) {
      return "H";
    }
    return raw;
  });
  const matrix = computed(() => generateQRMatrix(props.value, effectiveLevel()));
  const svgUri = computed(() =>
    props.type === "svg"
      ? buildQRSvgUri(matrix(), innerSize(), fgColor(), bgColor(), marginModules())
      : "",
  );
  const status = (): QRStatus => props.status ?? "active";

  const iconDims = () => {
    const s = props.iconSize;
    if (typeof s === "number") return { width: s, height: s };
    if (s && typeof s === "object") return { width: s.width, height: s.height };
    return { width: 40, height: 40 };
  };

  const coverBg = () => (token().isDark ? "rgba(20, 20, 20, 0.96)" : "rgba(255, 255, 255, 0.96)");

  const renderStatusOverlay = (): JSX.Element => {
    const st = status();
    if (st === "active") return null;
    if (props.statusRender) {
      return renderNode(
        props.statusRender({
          status: st,
          locale: locale().QRCode,
          onRefresh: props.onRefresh,
        }),
      );
    }
    if (st === "loading") {
      return <Spin spinning />;
    }
    if (st === "scanned") {
      return (
        <View style={{ alignItems: "center", gap: 6 }}>
          <CheckCircleFilled size={22} color={token().colorSuccess} />
          <Text style={{ fontSize: token().fontSizeSM, color: token().colorText, fontWeight: "500" }}>
            {locale().QRCode.scanned}
          </Text>
        </View>
      );
    }
    // expired
    return (
      <View style={{ alignItems: "center", gap: 8, paddingHorizontal: 8 }}>
        <Text
          style={{
            fontSize: token().fontSize,
            color: token().colorText,
            fontWeight: "500",
            textAlign: "center",
          }}
        >
          {locale().QRCode.expired}
        </Text>
        <If when={Boolean(props.onRefresh)}>
          <View
            role="button"
            focusable
            focusVisibleStyle={{
              outlineWidth: 2,
              outlineOffset: 1,
              outlineColor: token().colorPrimaryBorder,
              outlineStyle: "solid",
            }}
            hoverStyle={{ backgroundColor: token().colorBgTextHover }}
            onPress={() => props.onRefresh?.()}
            style={{
              flexDirection: "row",
              alignItems: "center",
              height: token().controlHeight,
              gap: 8,
              paddingHorizontal: 15,
              borderRadius: token().borderRadiusSM,
              cursor: "pointer",
              transitionProperty: "background-color",
              transitionDuration: token().motion === false ? 0 : 200,
            }}
          >
            <Reload size={14} color={token().colorPrimary} />
            <Text style={{ fontSize: token().fontSize, color: token().colorPrimary }}>
              {locale().QRCode.refresh}
            </Text>
          </View>
        </If>
      </View>
    );
  };

  return (
    <View
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      style={mergeStyles(
        {
          position: "relative",
          width: qrSize(),
          height: qrSize(),
          padding: pad(),
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          borderRadius: token().borderRadiusLG,
          backgroundColor: bgColor() === "transparent" ? token().colorBgContainer : bgColor(),
          borderWidth: bordered() ? 1 : 0,
          borderColor: bordered() ? token().colorSplit : "transparent",
        },
        semantic().styles.root,
        props.style,
      )}
    >
      <If
        when={props.type === "svg"}
        else={
          <Canvas
            style={{ width: innerSize(), height: innerSize() }}
            draw={(ctx, size) => {
              const mat = matrix();
              const n = mat.length;
              const m = marginModules();
              const total = n + m * 2;
              const w = size.width;
              const h = size.height;
              if (w <= 0 || h <= 0 || n === 0) return;

              ctx.clearRect(0, 0, w, h);
              if (bgColor() && bgColor() !== "transparent") {
                ctx.fillStyle = bgColor();
                ctx.fillRect(0, 0, w, h);
              }
              ctx.fillStyle = fgColor();
              const cellW = w / total;
              const cellH = h / total;
              for (let r = 0; r < n; r += 1) {
                for (let c = 0; c < n; c += 1) {
                  if (mat[r][c]) {
                    const x0 = Math.floor((c + m) * cellW);
                    const y0 = Math.floor((r + m) * cellH);
                    const x1 = Math.ceil((c + m + 1) * cellW);
                    const y1 = Math.ceil((r + m + 1) * cellH);
                    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
                  }
                }
              }
            }}
          />
        }
      >
        <Image
          src={svgUri()}
          style={{ width: innerSize(), height: innerSize(), objectFit: "contain" }}
        />
      </If>

      <If when={Boolean(props.icon)}>
        <View
          style={{
            position: "absolute",
            width: iconDims().width + 4,
            height: iconDims().height + 4,
            padding: 2,
            borderRadius: token().borderRadiusSM,
            backgroundColor: bgColor() === "transparent" ? token().colorBgContainer : bgColor(),
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Image
            src={props.icon!}
            style={{
              width: iconDims().width,
              height: iconDims().height,
              borderRadius: token().borderRadiusXS,
              objectFit: "contain",
            }}
          />
        </View>
      </If>

      <If when={status() !== "active"}>
        <View
          class={semantic().classes.cover}
          style={mergeStyles(
            {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: coverBg(),
              alignItems: "center",
              justifyContent: "center",
            },
            semantic().styles.cover,
          )}
        >
          {() => renderStatusOverlay()}
        </View>
      </If>
    </View>
  );
}

export default QRCode;
