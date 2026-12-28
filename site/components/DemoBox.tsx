import { Clipboard, signal, Text, View, type Bounds } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Icon, Tooltip, useToken } from "nui";
import { t } from "../state";
import type { DemoItemSpec } from "../types";
import { CodeBlock } from "./CodeBlock";

export interface DemoBoxProps {
  demo: DemoItemSpec;
  onLayout?: (e: { bounds: Bounds }) => void;
}

export function DemoBox(props: DemoBoxProps) {
  const { token } = useToken();
  const expanded = signal(false);
  const copied = signal(false);

  const handleCopy = () => {
    void Clipboard.writeText(props.demo.code).catch(() => {});
    copied.set(true);
    setTimeout(() => copied.set(false), 1800);
  };

  return (
    <View
      testID={`demo-${props.demo.id}`}
      onLayout={props.onLayout}
      style={{
        borderWidth: token().lineWidth,
        borderColor: token().colorBorderSecondary,
        borderRadius: token().borderRadiusLG,
        backgroundColor: token().colorBgContainer,
        overflow: "hidden",
        width: "100%",
      }}
    >
      {/* Live preview stage */}
      <View
        style={{
          paddingHorizontal: 24,
          paddingTop: 32,
          paddingBottom: 32,
          gap: 12,
        }}
      >
        {props.demo.render()}
      </View>

      {/* Antdv Next titled divider — title sits astride the hairline */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          width: "100%",
        }}
      >
        <View
          style={{
            width: 16,
            height: 1,
            backgroundColor: token().colorBorderSecondary,
            flexShrink: 0,
          }}
        />
        <View
          style={{
            paddingHorizontal: 8,
            flexShrink: 0,
          }}
        >
          <Text
            style={{
              fontSize: 13.5,
              fontWeight: "600",
              color: token().colorTextHeading,
              lineHeight: 20,
            }}
          >
            {t(props.demo.title.zh, props.demo.title.en)}
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: token().colorBorderSecondary,
          }}
        />
      </View>

      <View
        style={{
          paddingHorizontal: 24,
          paddingTop: 6,
          paddingBottom: 16,
        }}
      >
        <Text
          style={{
            fontSize: 13,
            lineHeight: 21,
            color: token().colorTextSecondary,
          }}
        >
          {t(props.demo.description.zh, props.demo.description.en)}
        </Text>
      </View>

      {/* Action toolbar */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          paddingVertical: 10,
          borderTopWidth: token().lineWidth,
          borderStyle: "dashed",
          borderColor: token().colorBorderSecondary,
          backgroundColor: token().colorBgContainer,
        }}
      >
        <Tooltip title={copied() ? t("复制成功", "Copied") : t("复制代码", "Copy code")}>
          <BaseButton
            accessibilityLabel={`${t("复制代码", "Copy code")}: ${props.demo.id}`}
            onPress={handleCopy}
            hoverStyle={{ backgroundColor: token().colorFillSecondary }}
            style={{
              width: 28,
              height: 28,
              borderRadius: token().borderRadiusSM,
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <Icon
              name={copied() ? "check" : "copy"}
              size={14}
              color={copied() ? token().colorSuccess : token().colorTextSecondary}
            />
          </BaseButton>
        </Tooltip>

        <Tooltip title={expanded() ? t("收起代码", "Hide code") : t("展开代码", "Show code")}>
          <BaseButton
            accessibilityLabel={`${expanded() ? t("收起代码", "Hide code") : t("展开代码", "Show code")}: ${props.demo.id}`}
            onPress={() => expanded.update((v) => !v)}
            hoverStyle={{ backgroundColor: token().colorFillSecondary }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              height: 28,
              paddingHorizontal: 8,
              borderRadius: token().borderRadiusSM,
              backgroundColor: expanded() ? token().colorPrimaryBg : "transparent",
              cursor: "pointer",
            }}
          >
            <Icon
              name="code"
              size={14}
              color={expanded() ? token().colorPrimary : token().colorTextSecondary}
            />
            <Text
              style={{
                fontSize: 12,
                color: expanded() ? token().colorPrimary : token().colorTextSecondary,
              }}
            >
              {expanded() ? t("收起代码", "Hide Code") : t("查看代码", "Show Code")}
            </Text>
          </BaseButton>
        </Tooltip>
      </View>

      {/* Expandable TSX source */}
      <If when={expanded()}>
        <CodeBlock code={props.demo.code} language="TSX" attached />
      </If>
    </View>
  );
}
