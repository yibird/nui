import { Clipboard, computed, Scroll, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Icon, useToken } from "nui";
import { t } from "../state";
import {
  DARK_HIGHLIGHT_PALETTE,
  highlightCode,
  LIGHT_HIGHLIGHT_PALETTE,
  type HighlightTokenType,
} from "./highlightCode";

export interface CodeBlockProps {
  code: string;
  language?: string;
  attached?: boolean;
}

export function CodeBlock(props: CodeBlockProps) {
  const { token } = useToken();
  const copied = signal(false);

  const palette = computed(() =>
    token().isDark ? DARK_HIGHLIGHT_PALETTE : LIGHT_HIGHLIGHT_PALETTE,
  );

  const highlighted = computed(() => highlightCode(props.code.trim(), props.language));

  const spanStyle = (type: HighlightTokenType) => ({
    color: palette()[type],
    ...(type === "comment" ? { fontStyle: "italic" as const } : {}),
  });

  const handleCopy = () => {
    void Clipboard.writeText(props.code).catch(() => {});
    copied.set(true);
    setTimeout(() => copied.set(false), 1800);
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
              <Text style={spanStyle(tok().type)}>{tok().value}</Text>
            )}
          </Each>
        </Text>
      </Scroll>
    </View>
  );
}
