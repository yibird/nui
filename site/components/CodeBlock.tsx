import { cleanup, Clipboard, computed, Scroll, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Icon, useToken } from "nui";
import { t } from "../state";
import {
  DARK_HIGHLIGHT_PALETTE,
  highlightCode,
  LIGHT_HIGHLIGHT_PALETTE,
  type HighlightPalette,
  type HighlightTokenType,
} from "./highlightCode";

function buildSpanStyleMap(palette: HighlightPalette): Record<HighlightTokenType, { color: string; fontStyle?: "italic" }> {
  const keys = Object.keys(palette) as HighlightTokenType[];
  const out = {} as Record<HighlightTokenType, { color: string; fontStyle?: "italic" }>;
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i]!;
    out[k] = k === "comment" ? { color: palette[k], fontStyle: "italic" } : { color: palette[k] };
  }
  return out;
}

const LIGHT_SPAN_STYLES = buildSpanStyleMap(LIGHT_HIGHLIGHT_PALETTE);
const DARK_SPAN_STYLES = buildSpanStyleMap(DARK_HIGHLIGHT_PALETTE);

export interface CodeBlockProps {
  code: string;
  language?: string;
  attached?: boolean;
}

export function CodeBlock(props: CodeBlockProps) {
  const { token } = useToken();
  const copied = signal(false);
  let copyTimer: ReturnType<typeof setTimeout> | undefined;
  cleanup(() => {
    if (copyTimer !== undefined) {
      clearTimeout(copyTimer);
      copyTimer = undefined;
    }
  });

  const palette = computed(() =>
    token().isDark ? DARK_HIGHLIGHT_PALETTE : LIGHT_HIGHLIGHT_PALETTE,
  );
  const spanStyles = computed(() =>
    token().isDark ? DARK_SPAN_STYLES : LIGHT_SPAN_STYLES,
  );

  const highlighted = computed(() => highlightCode(props.code.trim(), props.language));

  const handleCopy = () => {
    void Clipboard.writeText(props.code).catch(() => {});
    copied.set(true);
    if (copyTimer !== undefined) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyTimer = undefined;
      copied.set(false);
    }, 1800);
  };

  return (
    <View
      style={{
        position: "relative",
        backgroundColor: token().isDark ? "#141414" : "#f8fafc",
        ...(props.attached
          ? {
              borderTopWidth: token().lineWidth,
              borderBottomLeftRadius: token().borderRadiusLG,
              borderBottomRightRadius: token().borderRadiusLG,
            }
          : {
              borderWidth: token().lineWidth,
              borderRadius: token().borderRadiusLG,
            }),
        borderColor: token().colorBorderSecondary,
        padding: 16,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 8,
        }}
      >
        <Text
          style={{
            fontSize: 11,
            fontWeight: "600",
            color: token().colorTextTertiary,
            textTransform: "uppercase",
            letterSpacing: 0.6,
          }}
        >
          {props.language ?? "TSX"}
        </Text>
        <BaseButton
          accessibilityLabel={t("复制代码", "Copy code")}
          onPress={handleCopy}
          hoverStyle={{ backgroundColor: token().colorFillSecondary }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: token().borderRadiusSM,
            borderWidth: token().lineWidth,
            borderColor: token().colorBorderSecondary,
            backgroundColor: token().colorBgContainer,
            cursor: "pointer",
          }}
        >
          <Icon
            name={copied() ? "check" : "copy"}
            size={12}
            color={copied() ? token().colorSuccess : token().colorTextSecondary}
          />
          <Text
            style={{
              fontSize: 12,
              color: copied() ? token().colorSuccess : token().colorTextSecondary,
            }}
          >
            {copied() ? t("已复制", "Copied") : t("复制", "Copy")}
          </Text>
        </BaseButton>
      </View>

      <Scroll horizontal scrollbar={false}>
        <Text
          style={{
            fontFamily: token().fontFamilyCode,
            fontSize: 12.5,
            lineHeight: 20,
            color: palette().plain,
            userSelect: "text",
          }}
        >
          <Each of={highlighted()}>
            {(tok) => (
              <Text style={spanStyles()[tok().type]}>{tok().value}</Text>
            )}
          </Each>
        </Text>
      </Scroll>
    </View>
  );
}
