import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { QRErrorLevel } from "../_utils/qrcode";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { Locale } from "../../locale";

export type QRStatus = "active" | "expired" | "loading" | "scanned";

export type QRCodeSemanticName = "root" | "cover";

export interface StatusRenderInfo {
  status: Exclude<QRStatus, "active">;
  locale: Locale["QRCode"];
  onRefresh?: () => void;
}

export interface QRCodeProps {
  value: string;
  type?: "canvas" | "svg";
  icon?: string;
  iconSize?: number | { width: number; height: number };
  size?: number;
  color?: string;
  bgColor?: string;
  bordered?: boolean;
  errorLevel?: QRErrorLevel;
  status?: QRStatus;
  statusRender?: (info: StatusRenderInfo) => JSX.Element;
  onRefresh?: () => void;
  marginSize?: number;
  boostLevel?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<QRCodeProps, QRCodeSemanticName>;
  styles?: SemanticStylesType<QRCodeProps, QRCodeSemanticName>;
}

export interface QRCodeRef {
  nativeElement?: unknown;
}
