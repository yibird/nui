import { computed, signal, Text, View } from "nsh";
import {
  Button,
  ColorPicker,
  Drawer,
  Flex,
  Form,
  FormItem,
  Image,
  Input,
  InputNumber,
  Modal,
  Slider,
  Typography,
  TypographyParagraph,
  useToken,
  Watermark,
  type WatermarkProps,
} from "nui";
import { t } from "../../state";
import type { DemoItemSpec } from "../../types";

function makeSvgUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// 2x SVG logo mark (260x60 for width=130, height=30) so canvas drawImage renders crisp lines offline.
const WATERMARK_LOGO_URI = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="60" viewBox="0 0 260 60">` +
    `<polygon points="30,6 52,18 52,42 30,54 8,42 8,18" fill="none" stroke="rgba(0,0,0,0.22)" stroke-width="4"/>` +
    `<circle cx="30" cy="30" r="8" fill="rgba(0,0,0,0.22)"/>` +
    `<text x="66" y="38" fill="rgba(0,0,0,0.24)" font-family="sans-serif" font-size="28" font-weight="700">Antdv Next</text>` +
    `</svg>`,
);

const SAMPLE_BANNER_URI = makeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220">` +
    `<defs><linearGradient id="wmbg" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="#e6f4ff"/><stop offset="55%" stop-color="#bae0ff"/><stop offset="100%" stop-color="#91caff"/>` +
    `</linearGradient></defs>` +
    `<rect width="640" height="220" rx="8" fill="url(#wmbg)"/>` +
    `<circle cx="520" cy="68" r="46" fill="rgba(22,119,255,0.16)"/>` +
    `<circle cx="110" cy="175" r="70" fill="rgba(22,119,255,0.12)"/>` +
    `<path d="M0 170 Q160 110 340 150 T640 128 L640 220 L0 220 Z" fill="rgba(22,119,255,0.18)"/>` +
    `<text x="40" y="96" fill="#0958d9" font-family="sans-serif" font-size="28" font-weight="700">Ant Design Pattern</text>` +
    `<text x="40" y="130" fill="#1677ff" font-family="sans-serif" font-size="16">Natural interaction &amp; visual hierarchy</text>` +
    `</svg>`,
);

export const WATERMARK_DEMOS: DemoItemSpec[] = [
  {
    id: "watermark-demo-basic",
    title: { zh: "基本", en: "Basic" },
    description: { zh: "最简单的用法。", en: "The most basic usage." },
    code: `import { View } from "nsh";
import { Watermark } from "nui";

<Watermark content="Antdv Next">
  <View style={{ height: 320 }} />
</Watermark>`,
    render: () => (
      <Watermark content="Antdv Next">
        <View style={{ height: 320 }} />
      </Watermark>
    ),
  },
  {
    id: "watermark-demo-multi-line",
    title: { zh: "多行水印", en: "Multi-line watermark" },
    description: {
      zh: "通过 `content` 设置字符串数组指定多行文字水印内容。",
      en: "Use `content` to set a string array to specify multi-line text watermark content.",
    },
    code: `import { View } from "nsh";
import { Watermark } from "nui";

<Watermark content={["Antdv Next", "Happy Working"]}>
  <View style={{ height: 320 }} />
</Watermark>`,
    render: () => (
      <Watermark content={["Antdv Next", "Happy Working"]}>
        <View style={{ height: 320 }} />
      </Watermark>
    ),
  },
  {
    id: "watermark-demo-image",
    title: { zh: "图片水印", en: "Image watermark" },
    description: {
      zh: "通过 `image` 指定图片地址。为保证图片高清且不被拉伸，请设置 width 和 height，并上传至少两倍的宽高的 logo 图片地址。",
      en: "Specify the image address via `image`. To ensure that the image is high definition and not stretched, set the width and height, and upload at least twice the width and height of the logo image address.",
    },
    code: `import { View } from "nsh";
import { Watermark } from "nui";

const logoUri = "data:image/svg+xml;utf8,..."; // 2x inline SVG (260x60)

<Watermark height={30} width={130} image={logoUri}>
  <View style={{ height: 320 }} />
</Watermark>`,
    render: () => (
      <Watermark height={30} width={130} image={WATERMARK_LOGO_URI}>
        <View style={{ height: 320 }} />
      </Watermark>
    ),
  },
  {
    id: "watermark-demo-custom",
    span: 2,
    title: { zh: "自定义配置", en: "Custom configuration" },
    description: {
      zh: "通过自定义参数配置预览水印效果。",
      en: "Preview the watermark effect by configuring custom parameters.",
    },
    code: `import { computed, signal, View } from "nsh";
import {
  ColorPicker, Flex, Form, FormItem, Image, Input, InputNumber,
  Slider, Typography, TypographyParagraph, Watermark,
} from "nui";

const content = signal("Antdv Next");
const color = signal("rgba(0, 0, 0, 0.15)");
const fontSize = signal(16);
const zIndex = signal(11);
const rotate = signal(-22);
const gapX = signal(100);
const gapY = signal(100);
const offsetX = signal<number | null>(null);
const offsetY = signal<number | null>(null);

const watermarkProps = computed(() => ({
  content: content(),
  zIndex: zIndex(),
  rotate: rotate(),
  gap: [gapX(), gapY()] as [number, number],
  offset:
    offsetX() != null && offsetY() != null
      ? ([offsetX()!, offsetY()!] as [number, number])
      : undefined,
  font: { color: color(), fontSize: fontSize() },
}));

<Flex gap="medium" wrap>
  <Watermark {...watermarkProps()} style={{ flex: 1, minWidth: 280 }}>
    <Typography>
      <TypographyParagraph>...</TypographyParagraph>
    </Typography>
    <Image src={bannerUri} style={{ zIndex: 10, width: "100%", height: 180 }} preview={false} />
  </Watermark>
  <Form layout="vertical" style={{ width: 220 }}>
    {/* Content, Color, FontSize, zIndex, Rotate, Gap, Offset */}
  </Form>
</Flex>`,
    render: () => {
      const { token } = useToken();
      const content = signal("Antdv Next");
      const color = signal("rgba(0, 0, 0, 0.15)");
      const fontSize = signal(16);
      const zIndex = signal(11);
      const rotate = signal(-22);
      const gapX = signal(100);
      const gapY = signal(100);
      const offsetX = signal<number | null>(null);
      const offsetY = signal<number | null>(null);

      const wmProps = computed<WatermarkProps>(() => ({
        content: content(),
        zIndex: zIndex(),
        rotate: rotate(),
        gap: [gapX(), gapY()],
        offset:
          offsetX() != null && offsetY() != null
            ? [offsetX()!, offsetY()!]
            : undefined,
        font: {
          color: color(),
          fontSize: fontSize(),
        },
      }));

      return (
        <Flex gap="medium" wrap>
          <Watermark
            content={wmProps().content}
            zIndex={wmProps().zIndex}
            rotate={wmProps().rotate}
            gap={wmProps().gap}
            offset={wmProps().offset}
            font={wmProps().font}
            style={{ flex: 1, minWidth: 280 }}
          >
            <View style={{ gap: 12 }}>
              <Typography>
                <TypographyParagraph>
                  The light-speed iteration of the digital world makes products more complex.
                  However, human consciousness and attention resources are limited. Facing this
                  design contradiction, the pursuit of natural interaction will be the consistent
                  direction of Ant Design.
                </TypographyParagraph>
                <TypographyParagraph>
                  Natural user cognition: According to cognitive psychology, about 80% of external
                  information is obtained through visual channels. The most important visual
                  elements in the interface design, including layout, colors, illustrations, icons,
                  etc., should fully absorb the laws of nature, thereby reducing the user&apos;s
                  cognitive cost and bringing authentic and smooth feelings. In some scenarios,
                  opportunely adding other sensory channels such as hearing, touch can create a
                  richer and more natural product experience.
                </TypographyParagraph>
                <TypographyParagraph>
                  Natural user behavior: In the interaction with the system, the designer should
                  fully understand the relationship between users, system roles, and task
                  objectives, and also contextually organize system functions and services. At the
                  same time, a series of methods such as behavior analysis, artificial intelligence
                  and sensors could be applied to assist users to make effective decisions and
                  reduce extra operations of users, to save users&apos; mental and physical
                  resources and make human-computer interaction more natural.
                </TypographyParagraph>
              </Typography>
              <View style={{ position: "relative", zIndex: 10 }}>
                <Image
                  src={SAMPLE_BANNER_URI}
                  alt="Ant Design Pattern"
                  width="100%"
                  height={180}
                  preview={false}
                />
              </View>
            </View>
          </Watermark>

          <Form
            layout="vertical"
            style={{
              width: 220,
              flexShrink: 0,
              borderLeftWidth: 1,
              borderLeftColor: token().colorBorderSecondary,
              paddingLeft: 16,
            }}
          >
            <FormItem label="Content">
              <Input
                value={content()}
                placeholder="Please enter"
                onChange={(e) => content.set(e.value)}
              />
            </FormItem>
            <FormItem label="Color">
              <ColorPicker
                value={color()}
                onChange={(agg, css) => color.set(css || agg.toRgbString())}
              />
            </FormItem>
            <FormItem label="FontSize">
              <Slider
                value={fontSize()}
                step={1}
                min={1}
                max={100}
                onChange={(v) => typeof v === "number" && fontSize.set(v)}
              />
            </FormItem>
            <FormItem label="zIndex">
              <Slider
                value={zIndex()}
                step={1}
                min={0}
                max={100}
                onChange={(v) => typeof v === "number" && zIndex.set(v)}
              />
            </FormItem>
            <FormItem label="Rotate">
              <Slider
                value={rotate()}
                step={1}
                min={-180}
                max={180}
                onChange={(v) => typeof v === "number" && rotate.set(v)}
              />
            </FormItem>
            <FormItem label="Gap" style={{ marginBottom: 12 }}>
              <Flex gap="small">
                <InputNumber
                  value={gapX()}
                  placeholder="gapX"
                  style={{ flex: 1 }}
                  onChange={(v) => {
                    const n = Number(v);
                    if (Number.isFinite(n)) gapX.set(n);
                  }}
                />
                <InputNumber
                  value={gapY()}
                  placeholder="gapY"
                  style={{ flex: 1 }}
                  onChange={(v) => {
                    const n = Number(v);
                    if (Number.isFinite(n)) gapY.set(n);
                  }}
                />
              </Flex>
            </FormItem>
            <FormItem label="Offset" style={{ marginBottom: 0 }}>
              <Flex gap="small">
                <InputNumber
                  value={offsetX()}
                  placeholder="offsetLeft"
                  style={{ flex: 1 }}
                  onChange={(v) => {
                    if (v === null || v === "") {
                      offsetX.set(null);
                      return;
                    }
                    const n = Number(v);
                    if (Number.isFinite(n)) offsetX.set(n);
                  }}
                />
                <InputNumber
                  value={offsetY()}
                  placeholder="offsetTop"
                  style={{ flex: 1 }}
                  onChange={(v) => {
                    if (v === null || v === "") {
                      offsetY.set(null);
                      return;
                    }
                    const n = Number(v);
                    if (Number.isFinite(n)) offsetY.set(n);
                  }}
                />
              </Flex>
            </FormItem>
          </Form>
        </Flex>
      );
    },
  },
  {
    id: "watermark-demo-portal",
    title: { zh: "Modal 与 Drawer", en: "Modal or Drawer" },
    description: {
      zh: "在 Modal 与 Drawer 中使用。",
      en: "Use in Modal and Drawer.",
    },
    code: `import { signal, View } from "nsh";
import { Button, Drawer, Flex, Modal, Watermark } from "nui";

const showModal = signal(false);
const showDrawer = signal(false);
const showDrawer2 = signal(false);

const placeholderStyle = {
  height: 300,
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: "rgba(150, 150, 150, 0.2)",
};

<View>
  <Flex gap="medium" wrap>
    <Button type="primary" onPress={() => showModal.set(true)}>Show in Modal</Button>
    <Button type="primary" onPress={() => showDrawer.set(true)}>Show in Drawer</Button>
    <Button type="primary" onPress={() => showDrawer2.set(true)}>Not Show in Drawer</Button>
  </Flex>
  <Watermark content="Antdv Next">
    <Modal open={showModal()} destroyOnHidden title="Modal" onOk={() => showModal.set(false)} onCancel={() => showModal.set(false)}>
      <Watermark content="Antdv Next">
        <View style={placeholderStyle}><Text>A mock height</Text></View>
      </Watermark>
    </Modal>
    <Drawer open={showDrawer()} destroyOnHidden title="Drawer" onClose={() => showDrawer.set(false)}>
      <Watermark content="Antdv Next">
        <View style={placeholderStyle}><Text>A mock height</Text></View>
      </Watermark>
    </Drawer>
  </Watermark>
  <Watermark content="Antdv Next" inherit={false}>
    <Drawer open={showDrawer2()} destroyOnHidden title="Drawer" onClose={() => showDrawer2.set(false)}>
      <View style={placeholderStyle}><Text>A mock height</Text></View>
    </Drawer>
  </Watermark>
</View>`,
    render: () => {
      const { token } = useToken();
      const showModal = signal(false);
      const showDrawer = signal(false);
      const showDrawer2 = signal(false);

      const placeholderStyle = {
        height: 300,
        justifyContent: "center" as const,
        alignItems: "center" as const,
        backgroundColor: "rgba(150, 150, 150, 0.2)",
      };

      return (
        <Flex vertical gap="small">
          <Flex gap="medium" wrap>
            <Button type="primary" onPress={() => showModal.set(true)}>
              Show in Modal
            </Button>
            <Button type="primary" onPress={() => showDrawer.set(true)}>
              Show in Drawer
            </Button>
            <Button type="primary" onPress={() => showDrawer2.set(true)}>
              Not Show in Drawer
            </Button>
          </Flex>
          <Text style={{ fontSize: 12, color: token().colorTextTertiary }}>
            {t(
              "提示：NSH 弹窗渲染于 Overlay 中，此处在 Modal/Drawer 内容内显式嵌套 Watermark 实现同等水印展示。",
              "Note: On NSH, portals render in Overlay; Watermark is placed inside Modal/Drawer content to mirror inheritance.",
            )}
          </Text>
          <Watermark content="Antdv Next">
            <Modal
              open={showModal()}
              destroyOnHidden
              title="Modal"
              onOk={() => showModal.set(false)}
              onCancel={() => showModal.set(false)}
            >
              <Watermark content="Antdv Next">
                <View style={placeholderStyle}>
                  <Text style={{ color: token().colorText }}>A mock height</Text>
                </View>
              </Watermark>
            </Modal>
            <Drawer
              open={showDrawer()}
              destroyOnHidden
              title="Drawer"
              onClose={() => showDrawer.set(false)}
            >
              <Watermark content="Antdv Next">
                <View style={placeholderStyle}>
                  <Text style={{ color: token().colorText }}>A mock height</Text>
                </View>
              </Watermark>
            </Drawer>
          </Watermark>
          <Watermark content="Antdv Next" inherit={false}>
            <Drawer
              open={showDrawer2()}
              destroyOnHidden
              title="Drawer"
              onClose={() => showDrawer2.set(false)}
            >
              <View style={placeholderStyle}>
                <Text style={{ color: token().colorText }}>A mock height</Text>
              </View>
            </Drawer>
          </Watermark>
        </Flex>
      );
    },
  },
];
