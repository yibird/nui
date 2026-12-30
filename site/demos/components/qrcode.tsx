import { signal, Text, View } from "nsh";
import {
  Button,
  Flex,
  Icon,
  Input,
  message,
  Popover,
  QRCode,
  Segmented,
  Space,
  SpaceCompact,
  Spin,
  useToken,
  type QRCodeProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const ANTDV_LOGO_URI = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1677ff"/><path d="M32 14L49 32L32 50L15 32Z" fill="none" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/><circle cx="32" cy="32" r="7" fill="#ffffff"/></svg>`,
)}`;

const MIN_SIZE = 48;
const MAX_SIZE = 300;

export const QRCODE_DEMOS: DemoItemSpec[] = [
  {
    id: "qrcode-demo-base",
    title: { zh: "基本使用", en: "base" },
    description: { zh: "基本用法。", en: "Basic Usage." },
    code: `import { signal } from "nsh";
import { Input, QRCode, Space } from "nui";

const text = signal("https://www.antdv-next.com");

<Space orientation="vertical" align="center">
  <QRCode value={text() || "-"} />
  <Input value={text()} placeholder="-" maxLength={60} onChange={(e) => text.set(e.value)} />
</Space>`,
    render: () => {
      const text = signal("https://www.antdv-next.com");
      return (
        <Space orientation="vertical" align="center">
          <QRCode value={text() || "-"} />
          <Input
            value={text()}
            placeholder="-"
            maxLength={60}
            style={{ width: 220 }}
            onChange={(e) => text.set(e.value)}
          />
        </Space>
      );
    },
  },
  {
    id: "qrcode-demo-icon",
    title: { zh: "带 Icon 的例子", en: "With Icon" },
    description: { zh: "带 Icon 的二维码。", en: "QRCode with Icon." },
    code: `import { QRCode } from "nui";

<QRCode
  errorLevel="H"
  value="https://www.antdv-next.com"
  icon={logoDataUri}
/>`,
    render: () => (
      <QRCode
        errorLevel="H"
        value="https://www.antdv-next.com"
        icon={ANTDV_LOGO_URI}
      />
    ),
  },
  {
    id: "qrcode-demo-status",
    title: { zh: "不同的状态", en: "other status" },
    description: {
      zh: "可以通过 `status` 的值控制二维码的状态，提供了 `active`、`expired`、`loading`、`scanned` 四个值。",
      en: "The `status` can be controlled by the value status, four values \u200b\u200bof `active`, `expired`, `loading`, `scanned` are provided.",
    },
    code: `import { Flex, QRCode } from "nui";

const value = "https://www.antdv-next.com";

<Flex gap={16} wrap>
  <QRCode value={value} status="loading" />
  <QRCode value={value} status="expired" onRefresh={() => console.log("refresh")} />
  <QRCode value={value} status="scanned" />
</Flex>`,
    render: () => {
      const value = "https://www.antdv-next.com";
      return (
        <Flex gap={16} wrap>
          <QRCode value={value} status="loading" />
          <QRCode
            value={value}
            status="expired"
            onRefresh={() => {
              console.log("refresh");
              message.info("QRCode refresh clicked");
            }}
          />
          <QRCode value={value} status="scanned" />
        </Flex>
      );
    },
  },
  {
    id: "qrcode-demo-customStatusRender",
    title: { zh: "自定义状态渲染器", en: "custom status render" },
    description: {
      zh: "可以通过 `statusRender` 的值控制二维码不同状态的渲染逻辑。",
      en: "You can control the rendering logic of the QR code in different states through the value of `statusRender`.",
    },
    code: `import { Text, View } from "nsh";
import { Button, Flex, Icon, QRCode, Space, Spin } from "nui";

const value = "https://antdv-next.com";

<Flex gap={16} wrap>
  <QRCode
    value={value}
    status="loading"
    statusRender={() => (
      <Space orientation="vertical" align="center" size={6}>
        <Spin />
        <Text>Loading...</Text>
      </Space>
    )}
  />
  <QRCode
    value={value}
    status="expired"
    onRefresh={() => console.log("refresh")}
    statusRender={(info) => (
      <View style={{ alignItems: "center", gap: 4 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Icon name="close-circle-filled" color="#ff4d4f" size={14} />
          <Text>{info.locale.expired}</Text>
        </View>
        <Button type="link" icon={<Icon name="reload" size={14} />} onClick={info.onRefresh}>
          {info.locale.refresh}
        </Button>
      </View>
    )}
  />
  <QRCode
    value={value}
    status="scanned"
    statusRender={(info) => (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        <Icon name="check-circle-filled" color="#52c41a" size={14} />
        <Text>{info.locale.scanned}</Text>
      </View>
    )}
  />
</Flex>`,
    render: () => {
      const value = "https://antdv-next.com";
      return (
        <Flex gap={16} wrap>
          <QRCode
            value={value}
            status="loading"
            statusRender={() => (
              <Space orientation="vertical" align="center" size={6}>
                <Spin />
                <Text>Loading...</Text>
              </Space>
            )}
          />
          <QRCode
            value={value}
            status="expired"
            onRefresh={() => {
              console.log("refresh");
              message.info("QRCode refreshed");
            }}
            statusRender={(info) => (
              <View style={{ alignItems: "center", gap: 4 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <Icon name="close-circle-filled" color="#ff4d4f" size={14} />
                  <Text>{info.locale.expired}</Text>
                </View>
                <Button
                  type="link"
                  icon={<Icon name="reload" size={14} />}
                  onClick={info.onRefresh}
                >
                  {info.locale.refresh}
                </Button>
              </View>
            )}
          />
          <QRCode
            value={value}
            status="scanned"
            statusRender={(info) => (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Icon name="check-circle-filled" color="#52c41a" size={14} />
                <Text>{info.locale.scanned}</Text>
              </View>
            )}
          />
        </Flex>
      );
    },
  },
  {
    id: "qrcode-demo-type",
    title: { zh: "自定义渲染类型", en: "Custom Render Type" },
    description: {
      zh: "通过设置 `type` 自定义渲染结果，提供 `canvas` 和 `svg` 两个选项。",
      en: "Customize the rendering results by `type`, provide options `canvas` and `svg`.",
    },
    code: `import { QRCode, Space } from "nui";

<Space>
  <QRCode type="canvas" value="https://www.antdv-next.com" />
  <QRCode type="svg" value="https://www.antdv-next.com" />
</Space>`,
    render: () => (
      <Space wrap>
        <QRCode type="canvas" value="https://www.antdv-next.com" />
        <QRCode type="svg" value="https://www.antdv-next.com" />
      </Space>
    ),
  },
  {
    id: "qrcode-demo-customSize",
    title: { zh: "自定义尺寸", en: "Custom Size" },
    description: { zh: "自定义尺寸。", en: "Custom Size." },
    code: `import { signal, View } from "nsh";
import { Button, Icon, QRCode, SpaceCompact } from "nui";

const size = signal(160);
const MIN_SIZE = 48;
const MAX_SIZE = 300;

<View style={{ gap: 16 }}>
  <SpaceCompact>
    <Button disabled={size() <= MIN_SIZE} icon={<Icon name="minus" size={14} />} onClick={() => size.set(Math.max(MIN_SIZE, size() - 10))}>
      Smaller
    </Button>
    <Button disabled={size() >= MAX_SIZE} icon={<Icon name="plus" size={14} />} onClick={() => size.set(Math.min(MAX_SIZE, size() + 10))}>
      Larger
    </Button>
  </SpaceCompact>
  <QRCode errorLevel="H" size={size()} iconSize={size() / 4} value="https://antdv-next.com/" icon={logoDataUri} />
</View>`,
    render: () => {
      const size = signal(160);
      return (
        <View style={{ gap: 16, alignItems: "flex-start" }}>
          <SpaceCompact>
            <Button
              disabled={size() <= MIN_SIZE}
              icon={<Icon name="minus" size={14} />}
              onClick={() => size.set(Math.max(MIN_SIZE, size() - 10))}
            >
              Smaller
            </Button>
            <Button
              disabled={size() >= MAX_SIZE}
              icon={<Icon name="plus" size={14} />}
              onClick={() => size.set(Math.min(MAX_SIZE, size() + 10))}
            >
              Larger
            </Button>
          </SpaceCompact>
          <QRCode
            errorLevel="H"
            size={size()}
            iconSize={size() / 4}
            value="https://antdv-next.com/"
            icon={ANTDV_LOGO_URI}
          />
        </View>
      );
    },
  },
  {
    id: "qrcode-demo-customColor",
    title: { zh: "自定义颜色", en: "Custom Color" },
    description: {
      zh: "通过设置 `color` 自定义二维码颜色，通过设置 `bgColor` 自定义背景颜色。",
      en: "Custom Color.",
    },
    code: `import { QRCode, Space, useToken } from "nui";

const { token } = useToken();

<Space wrap>
  <QRCode value="https://www.antdv-next.com" color={token().colorSuccessText} />
  <QRCode value="https://www.antdv-next.com" color={token().colorInfoText} bgColor={token().colorBgLayout} />
</Space>`,
    render: () => {
      const { token } = useToken();
      return (
        <Space wrap>
          <QRCode value="https://www.antdv-next.com" color={token().colorSuccessText} />
          <QRCode
            value="https://www.antdv-next.com"
            color={token().colorInfoText}
            bgColor={token().colorBgLayout}
          />
        </Space>
      );
    },
  },
  {
    id: "qrcode-demo-download",
    title: { zh: "下载二维码", en: "Download QRCode" },
    description: {
      zh: "下载二维码的简单实现。",
      en: "A way to download QRCode.",
    },
    code: `import { signal, View } from "nsh";
import { Button, message, QRCode, Segmented, Space, type QRCodeProps } from "nui";

const renderType = signal<NonNullable<QRCodeProps["type"]>>("canvas");

<Space orientation="vertical">
  <Segmented
    value={renderType()}
    options={["canvas", "svg"]}
    onChange={(val) => renderType.set(val as NonNullable<QRCodeProps["type"]>)}
  />
  <View style={{ gap: 16, alignItems: "flex-start" }}>
    <QRCode
      type={renderType()}
      value="https://ant.design"
      bgColor="rgba(255,255,255,0.5)"
      icon={logoDataUri}
    />
    <Button
      type="primary"
      onClick={() => message.info(\`Prepared QRCode.\${renderType() === "canvas" ? "png" : "svg"} (\${renderType()})\`)}
    >
      download
    </Button>
  </View>
</Space>`,
    render: () => {
      const renderType = signal<NonNullable<QRCodeProps["type"]>>("canvas");
      return (
        <Space orientation="vertical">
          <Segmented
            value={renderType()}
            options={["canvas", "svg"]}
            onChange={(val) => renderType.set(val as NonNullable<QRCodeProps["type"]>)}
          />
          <View style={{ gap: 16, alignItems: "flex-start" }}>
            <QRCode
              type={renderType()}
              value="https://ant.design"
              bgColor="rgba(255,255,255,0.5)"
              icon={ANTDV_LOGO_URI}
            />
            <Button
              type="primary"
              onClick={() => {
                const fileName = renderType() === "canvas" ? "QRCode.png" : "QRCode.svg";
                message.info(`Export ready: ${fileName} (${renderType()}) — browser download requires DOM canvas/svg ref.`);
              }}
            >
              download
            </Button>
          </View>
        </Space>
      );
    },
  },
  {
    id: "qrcode-demo-errorLevel",
    title: { zh: "纠错比例", en: "Error Level" },
    description: {
      zh: "通过设置 errorLevel 调整不同的容错等级。",
      en: "set Error Level.",
    },
    code: `import { signal, View } from "nsh";
import { QRCode, Segmented, type QRCodeProps } from "nui";

const level = signal<NonNullable<QRCodeProps["errorLevel"]>>("M");

<View style={{ gap: 16, alignItems: "flex-start" }}>
  <QRCode
    errorLevel={level()}
    value="https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg"
  />
  <Segmented
    value={level()}
    options={["L", "M", "Q", "H"]}
    onChange={(val) => level.set(val as NonNullable<QRCodeProps["errorLevel"]>)}
  />
</View>`,
    render: () => {
      const level = signal<NonNullable<QRCodeProps["errorLevel"]>>("M");
      return (
        <View style={{ gap: 16, alignItems: "flex-start" }}>
          <QRCode
            errorLevel={level()}
            value="https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg"
          />
          <Segmented
            value={level()}
            options={["L", "M", "Q", "H"]}
            onChange={(val) => level.set(val as NonNullable<QRCodeProps["errorLevel"]>)}
          />
        </View>
      );
    },
  },
  {
    id: "qrcode-demo-Popover",
    title: { zh: "高级用法", en: "Advanced Usage" },
    description: {
      zh: "带气泡卡片的例子。",
      en: "With Popover.",
    },
    code: `import { Button, Popover, QRCode } from "nui";

<Popover content={<QRCode value="https://ant.design" bordered={false} />}>
  <Button type="primary">Hover me</Button>
</Popover>`,
    render: () => (
      <Popover content={<QRCode value="https://ant.design" bordered={false} />}>
        <Button type="primary">Hover me</Button>
      </Popover>
    ),
  },
];
