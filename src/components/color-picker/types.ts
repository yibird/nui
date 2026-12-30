import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { AntdPlacement } from "../_internal";
import type { AggregationColor, GradientColorStop } from "../_utils/color";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType } from "../config-provider";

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
  panelRender?: (
    panel: JSX.Element,
    info: { components: { Picker: () => JSX.Element; Presets: () => JSX.Element } },
  ) => JSX.Element;
  children?: JSX.Element;
  onChange?: (value: AggregationColor, css: string) => void;
  onChangeComplete?: (value: AggregationColor) => void;
  onFormatChange?: (format: ColorFormatType) => void;
  onClear?: () => void;
  onOpenChange?: (open: boolean) => void;
}
