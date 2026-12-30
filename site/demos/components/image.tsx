import { signal, Text, View } from "nsh";
import {
  Button,
  Divider,
  encodeSvgUri,
  Flex,
  Icon,
  Image,
  InputNumber,
  message,
  Modal,
  Space,
  useToken,
} from "nui";
import type { DemoItemSpec } from "../../types";

function makeScenicSvg(opts: {
  top: string;
  mid: string;
  sun: string;
  hill1: string;
  hill2: string;
  water: string;
  blur?: boolean;
  seed?: string;
}): string {
  const filterDef = opts.blur
    ? `<defs><filter id="b"><feGaussianBlur stdDeviation="8"/></filter></defs>`
    : "";
  const groupAttr = opts.blur ? ` filter="url(#b)"` : "";
  const desc = opts.seed ? `<desc>${opts.seed}</desc>` : "";
  return encodeSvgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">` +
      `${desc}${filterDef}` +
      `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="${opts.top}"/><stop offset="100%" stop-color="${opts.mid}"/></linearGradient>` +
      `<g${groupAttr}>` +
      `<rect width="400" height="400" fill="url(#sky)"/>` +
      `<circle cx="290" cy="112" r="46" fill="${opts.sun}" fill-opacity="0.92"/>` +
      `<path d="M0 260 L95 160 L190 250 L285 150 L400 245 L400 400 L0 400 Z" fill="${opts.hill1}"/>` +
      `<path d="M0 295 L125 205 L240 285 L340 215 L400 270 L400 400 L0 400 Z" fill="${opts.hill2}"/>` +
      `<rect y="305" width="400" height="95" fill="${opts.water}"/>` +
      `<ellipse cx="290" cy="336" rx="54" ry="8" fill="${opts.sun}" fill-opacity="0.45"/>` +
      `<ellipse cx="290" cy="356" rx="36" ry="5" fill="${opts.sun}" fill-opacity="0.28"/>` +
      `</g></svg>`,
  );
}

const SCENIC_SHARP = makeScenicSvg({
  top: "#1d3557",
  mid: "#457b9d",
  sun: "#ffd166",
  hill1: "#2a4d69",
  hill2: "#1b3a4b",
  water: "#0f2940",
});

const SCENIC_BLUR = makeScenicSvg({
  top: "#1d3557",
  mid: "#457b9d",
  sun: "#ffd166",
  hill1: "#2a4d69",
  hill2: "#1b3a4b",
  water: "#0f2940",
  blur: true,
});

const ALBUM_FOREST = makeScenicSvg({
  top: "#d8f3dc",
  mid: "#74c69d",
  sun: "#fff3b0",
  hill1: "#40916c",
  hill2: "#1b4332",
  water: "#081c15",
});

const ALBUM_SUNSET = makeScenicSvg({
  top: "#3c096c",
  mid: "#e07a5f",
  sun: "#f4d35e",
  hill1: "#6d597a",
  hill2: "#355070",
  water: "#22223b",
});

const ALBUM_COAST = makeScenicSvg({
  top: "#caf0f8",
  mid: "#48cae4",
  sun: "#ffea00",
  hill1: "#0096c7",
  hill2: "#0077b6",
  water: "#023e8a",
});

const BRAND_MARK_SVG = encodeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">` +
    `<rect width="240" height="240" rx="28" fill="#e6f4ff"/>` +
    `<polygon points="120,38 192,79 192,161 120,202 48,161 48,79" fill="#1677ff"/>` +
    `<polygon points="120,66 168,94 120,122 72,94" fill="#69b1ff"/>` +
    `<polygon points="120,122 168,94 168,148 120,176" fill="#0958d9"/>` +
    `<polygon points="72,94 120,122 120,176 72,148" fill="#4096ff"/>` +
    `</svg>`,
);

const FRAMEWORK_MARK_SVG = encodeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">` +
    `<rect width="240" height="240" rx="28" fill="#f6ffed"/>` +
    `<polygon points="40,56 88,56 120,112 152,56 200,56 120,196" fill="#41b883"/>` +
    `<polygon points="88,56 120,112 152,56 132,56 120,78 108,56" fill="#35495e"/>` +
    `</svg>`,
);

const GEOMETRIC_DRAW_SVG = encodeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">` +
    `<rect width="240" height="240" rx="28" fill="#fff0f6"/>` +
    `<circle cx="96" cy="98" r="46" fill="#ff85c0"/>` +
    `<rect x="98" y="96" width="84" height="84" rx="14" fill="#722ed1" fill-opacity="0.82"/>` +
    `<polygon points="62,184 118,128 174,184" fill="#13c2c2" fill-opacity="0.72"/>` +
    `</svg>`,
);

const FALLBACK_SVG = encodeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">` +
    `<rect width="200" height="200" fill="#f5f5f5"/>` +
    `<rect x="38" y="48" width="124" height="104" rx="8" fill="#e8e8e8" stroke="#d9d9d9" stroke-width="2"/>` +
    `<circle cx="76" cy="84" r="10" fill="#bfbfbf"/>` +
    `<path d="M52 136 L86 98 L112 124 L130 106 L150 136 Z" fill="#bfbfbf"/>` +
    `<line x1="48" y1="58" x2="152" y2="142" stroke="#8c8c8c" stroke-width="4" stroke-linecap="round"/>` +
    `<text x="100" y="176" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#8c8c8c">Image unavailable</text>` +
    `</svg>`,
);

const ALBUM_ITEMS = [ALBUM_FOREST, ALBUM_SUNSET, ALBUM_COAST];

function MockVideoPreview(props: { label: string }) {
  return (
    <View
      style={{
        width: 520,
        maxWidth: "86%",
        borderRadius: 12,
        overflow: "hidden",
        backgroundColor: "#141414",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.16)",
      }}
    >
      <View
        style={{
          height: 290,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#1f2937",
          gap: 12,
        }}
      >
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: "rgba(255,255,255,0.18)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name="play-circle" size={38} color="#ffffff" />
        </View>
        <Text style={{ color: "#ffffff", fontSize: 16, fontWeight: "600" }}>{props.label}</Text>
        <Text style={{ color: "rgba(255,255,255,0.65)", fontSize: 12 }}>
          Custom NSH preview element (replaces HTML video)
        </Text>
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          paddingVertical: 10,
          paddingHorizontal: 16,
          backgroundColor: "rgba(0,0,0,0.45)",
        }}
      >
        <Icon name="pause-circle" size={18} color="#ffffff" />
        <View style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.25)" }}>
          <View style={{ width: "38%", height: 4, borderRadius: 2, backgroundColor: "#1677ff" }} />
        </View>
        <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: 12 }}>00:12 / 00:32</Text>
      </View>
    </View>
  );
}

export const IMAGE_DEMOS: DemoItemSpec[] = [
  {
    id: "image-demo-basic",
    title: {
      zh: "基本用法",
      en: "Basic Usage",
    },
    description: {
      zh: "单击图像可以放大显示。",
      en: "Click the image to zoom in.",
    },
    code: `import { Image } from "nui";

<Image width={200} height={200} alt="basic" src={SCENIC_SHARP} />`,
    render: () => <Image width={200} height={200} alt="basic" src={SCENIC_SHARP} />,
  },
  {
    id: "image-demo-fallback",
    title: {
      zh: "容错处理",
      en: "Fault tolerant",
    },
    description: {
      zh: "加载失败显示图像占位符。",
      en: "Load failed to display image placeholder.",
    },
    code: `import { Image } from "nui";

<Image
  alt="basic image"
  width={200}
  height={200}
  src="error"
  fallback={FALLBACK_SVG}
/>`,
    render: () => (
      <Image
        alt="basic image"
        width={200}
        height={200}
        src="error"
        fallback={FALLBACK_SVG}
      />
    ),
  },
  {
    id: "image-demo-placeholder",
    title: {
      zh: "渐进加载",
      en: "Progressive Loading",
    },
    description: {
      zh: "大图使用 placeholder 渐进加载。",
      en: "Progressive when large image loading.",
    },
    code: `import { signal } from "nsh";
import { Button, Image, Space } from "nui";

const seed = signal(Date.now());

<Space size={12}>
  <Image
    width={200}
    height={200}
    alt="basic image"
    src={makeScenicSvg({ ..., seed: String(seed()) })}
    placeholder={
      <Image
        preview={false}
        alt="placeholder image"
        src={SCENIC_BLUR}
        width={200}
        height={200}
      />
    }
  />
  <Button type="primary" onClick={() => seed.set(Date.now())}>
    Reload
  </Button>
</Space>`,
    render: () => {
      const seed = signal(Date.now());
      const src = () =>
        makeScenicSvg({
          top: "#1d3557",
          mid: "#457b9d",
          sun: "#ffd166",
          hill1: "#2a4d69",
          hill2: "#1b3a4b",
          water: "#0f2940",
          seed: String(seed()),
        });
      return (
        <Space size={12} align="center">
          <Image
            width={200}
            height={200}
            alt="basic image"
            src={src()}
            placeholder={
              <Image
                preview={false}
                alt="placeholder image"
                src={SCENIC_BLUR}
                width={200}
                height={200}
              />
            }
          />
          <Button type="primary" onClick={() => seed.set(Date.now())}>
            Reload
          </Button>
        </Space>
      );
    },
  },
  {
    id: "image-demo-preview-group",
    title: {
      zh: "多张图片预览",
      en: "Multiple image preview",
    },
    description: {
      zh: "点击左右切换按钮可以预览多张图片。",
      en: "Click the left and right switch buttons to preview multiple images.",
    },
    code: `import { Image, Space } from "nui";

<Image.PreviewGroup>
  <Space size={12}>
    <Image alt="brand mark" width={160} height={160} src={BRAND_MARK_SVG} />
    <Image alt="framework mark" width={160} height={160} src={FRAMEWORK_MARK_SVG} />
  </Space>
</Image.PreviewGroup>`,
    render: () => (
      <Image.PreviewGroup>
        <Space size={12} wrap>
          <Image alt="brand mark" width={160} height={160} src={BRAND_MARK_SVG} />
          <Image alt="framework mark" width={160} height={160} src={FRAMEWORK_MARK_SVG} />
        </Space>
      </Image.PreviewGroup>
    ),
  },
  {
    id: "image-demo-preview-group-visible",
    title: {
      zh: "相册模式",
      en: "Preview from one image",
    },
    description: {
      zh: "从一张图片点开相册。",
      en: "Preview a collection from one image.",
    },
    code: `import { Image } from "nui";

const items = [ALBUM_FOREST, ALBUM_SUNSET, ALBUM_COAST];

<Image.PreviewGroup items={items}>
  <Image alt="album cover" width={200} height={200} src={items[0]} />
</Image.PreviewGroup>`,
    render: () => (
      <Image.PreviewGroup items={ALBUM_ITEMS}>
        <Image alt="album cover" width={200} height={200} src={ALBUM_ITEMS[0]} />
      </Image.PreviewGroup>
    ),
  },
  {
    id: "image-demo-previewSrc",
    title: {
      zh: "自定义预览图片",
      en: "Custom preview image",
    },
    description: {
      zh: "可以设置不同的预览图片。",
      en: "You can set different preview image.",
    },
    code: `import { Image } from "nui";

<Image
  width={200}
  height={200}
  alt="basic image"
  src={SCENIC_BLUR}
  preview={{ src: SCENIC_SHARP }}
/>`,
    render: () => (
      <Image
        width={200}
        height={200}
        alt="basic image"
        src={SCENIC_BLUR}
        preview={{ src: SCENIC_SHARP }}
      />
    ),
  },
  {
    id: "image-demo-controlled-preview",
    title: {
      zh: "受控的预览",
      en: "Controlled Preview",
    },
    description: {
      zh: "可以使预览受控。",
      en: "You can make preview controlled.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Button, Image, InputNumber } from "nui";

const open = signal(false);
const scaleStep = signal(0.5);

<View style={{ gap: 12, alignItems: "flex-start" }}>
  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
    <Text>scaleStep: {scaleStep()}</Text>
    <InputNumber
      value={scaleStep()}
      min={0.1}
      max={5}
      step={0.1}
      onChange={(val) => {
        if (typeof val === "number") scaleStep.set(val);
      }}
    />
  </View>
  <Button type="primary" onClick={() => open.set(true)}>
    show image preview
  </Button>
  <Image
    alt="basic image"
    width={200}
    height={200}
    style={{ display: "none" }}
    src={SCENIC_BLUR}
    preview={{
      open: open(),
      scaleStep: scaleStep(),
      src: SCENIC_SHARP,
      onOpenChange: (nextOpen) => open.set(nextOpen),
    }}
  />
</View>`,
    render: () => {
      const { token } = useToken();
      const open = signal(false);
      const scaleStep = signal(0.5);
      return (
        <View style={{ gap: 12, alignItems: "flex-start" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
              {() => `scaleStep: ${scaleStep()}`}
            </Text>
            <InputNumber
              value={scaleStep()}
              min={0.1}
              max={5}
              step={0.1}
              onChange={(val) => {
                if (typeof val === "number" && Number.isFinite(val)) {
                  scaleStep.set(val);
                }
              }}
            />
          </View>
          <Button type="primary" onClick={() => open.set(true)}>
            show image preview
          </Button>
          <Image
            alt="basic image"
            width={200}
            height={200}
            style={{ display: "none" }}
            src={SCENIC_BLUR}
            preview={{
              open: open(),
              scaleStep: scaleStep(),
              src: SCENIC_SHARP,
              onOpenChange: (nextOpen) => open.set(nextOpen),
            }}
          />
        </View>
      );
    },
  },
  {
    id: "image-demo-toolbarRender",
    title: {
      zh: "自定义工具栏",
      en: "Custom toolbar render",
    },
    description: {
      zh: "可以自定义工具栏并添加下载原图或翻转旋转后图片的按钮。",
      en: "You can customize the toolbar and add a button for downloading the original image or downloading the flipped and rotated image.",
    },
    code: `import { signal, View } from "nsh";
import { Icon, Image, message, Space } from "nui";

const imageList = [BRAND_MARK_SVG, FRAMEWORK_MARK_SVG];
const current = signal(0);

<Image.PreviewGroup
  preview={{
    onChange: (val) => current.set(val),
    actionsRender: (_, { transform, actions }) => (
      <Space
        size={12}
        style={{
          paddingHorizontal: 24,
          paddingVertical: 10,
          backgroundColor: "rgba(0,0,0,0.45)",
          borderRadius: 100,
        }}
      >
        <Icon name="left" size={18} color="#fff" onClick={() => actions.onActive(-1)} />
        <Icon name="right" size={18} color="#fff" onClick={() => actions.onActive(1)} />
        <Icon name="download" size={18} color="#fff" onClick={() => message.success("Download triggered")} />
        <Icon name="swap" size={18} color="#fff" rotate={90} onClick={actions.onFlipX} />
        <Icon name="swap" size={18} color="#fff" onClick={actions.onFlipY} />
        <Icon name="rotate-left" size={18} color="#fff" onClick={actions.onRotateLeft} />
        <Icon name="rotate-right" size={18} color="#fff" onClick={actions.onRotateRight} />
        <Icon name="zoom-out" size={18} color={transform.scale <= 1 ? "rgba(255,255,255,0.3)" : "#fff"} onClick={actions.onZoomOut} />
        <Icon name="zoom-in" size={18} color={transform.scale >= 50 ? "rgba(255,255,255,0.3)" : "#fff"} onClick={actions.onZoomIn} />
        <Icon name="undo" size={18} color="#fff" onClick={actions.onReset} />
      </Space>
    ),
  }}
>
  <Space size={12}>
    {imageList.map((src, index) => (
      <Image alt={\`image-\${index}\`} src={src} width={160} height={160} />
    ))}
  </Space>
</Image.PreviewGroup>`,
    render: () => {
      const imageList = [BRAND_MARK_SVG, FRAMEWORK_MARK_SVG];
      const current = signal(0);
      return (
        <Image.PreviewGroup
          preview={{
            onChange: (val) => current.set(val),
            actionsRender: (_, { transform, actions }) => (
              <Space
                size={16}
                align="center"
                style={{
                  paddingHorizontal: 24,
                  paddingVertical: 10,
                  backgroundColor: "rgba(0,0,0,0.45)",
                  borderRadius: 100,
                }}
              >
                <Icon
                  name="left"
                  size={18}
                  color={current() === 0 ? "rgba(255,255,255,0.3)" : "#ffffff"}
                  onClick={() => actions.onActive(-1)}
                />
                <Icon
                  name="right"
                  size={18}
                  color={current() === imageList.length - 1 ? "rgba(255,255,255,0.3)" : "#ffffff"}
                  onClick={() => actions.onActive(1)}
                />
                <Icon
                  name="download"
                  size={18}
                  color="#ffffff"
                  onClick={() => message.success(`Download image-${current() + 1}.svg`)}
                />
                <Icon
                  name="swap"
                  size={18}
                  color="#ffffff"
                  rotate={90}
                  onClick={actions.onFlipX}
                />
                <Icon
                  name="swap"
                  size={18}
                  color="#ffffff"
                  onClick={actions.onFlipY}
                />
                <Icon
                  name="rotate-left"
                  size={18}
                  color="#ffffff"
                  onClick={actions.onRotateLeft}
                />
                <Icon
                  name="rotate-right"
                  size={18}
                  color="#ffffff"
                  onClick={actions.onRotateRight}
                />
                <Icon
                  name="zoom-out"
                  size={18}
                  color={transform.scale <= 1 ? "rgba(255,255,255,0.3)" : "#ffffff"}
                  onClick={actions.onZoomOut}
                />
                <Icon
                  name="zoom-in"
                  size={18}
                  color={transform.scale >= 50 ? "rgba(255,255,255,0.3)" : "#ffffff"}
                  onClick={actions.onZoomIn}
                />
                <Icon
                  name="undo"
                  size={18}
                  color="#ffffff"
                  onClick={actions.onReset}
                />
              </Space>
            ),
          }}
        >
          <Space size={12} wrap>
            {imageList.map((src, index) => (
              <Image alt={`image-${index}`} src={src} width={160} height={160} />
            ))}
          </Space>
        </Image.PreviewGroup>
      );
    },
  },
  {
    id: "image-demo-imageRender",
    title: {
      zh: "自定义预览内容",
      en: "Custom preview render",
    },
    description: {
      zh: "可以自定义预览内容。",
      en: "You can customize the preview content.",
    },
    code: `import { Image, Space } from "nui";

<Space size={12} wrap>
  <Image
    width={180}
    height={180}
    alt="video preview"
    src={SCENIC_SHARP}
    preview={{
      imageRender: () => <MockVideoPreview label="Demo Reel Preview" />,
      actionsRender: () => null,
    }}
  />
  <Image
    width={180}
    height={180}
    alt="custom card preview"
    src={ALBUM_SUNSET}
    preview={{
      imageRender: () => <MockVideoPreview label="Sunset Timelapse" />,
      actionsRender: () => null,
    }}
  />
</Space>`,
    render: () => (
      <Space size={12} wrap>
        <Image
          width={180}
          height={180}
          alt="video preview"
          src={SCENIC_SHARP}
          preview={{
            imageRender: () => <MockVideoPreview label="Demo Reel Preview" />,
            actionsRender: () => null,
          }}
        />
        <Image
          width={180}
          height={180}
          alt="custom card preview"
          src={ALBUM_SUNSET}
          preview={{
            imageRender: () => <MockVideoPreview label="Sunset Timelapse" />,
            actionsRender: () => null,
          }}
        />
      </Space>
    ),
  },
  {
    id: "image-demo-mask",
    title: {
      zh: "预览遮罩",
      en: "preview mask",
    },
    description: {
      zh: "遮罩效果，默认 `blur`。",
      en: "mask effect, default `blur`.",
    },
    code: `import { Text, View } from "nsh";
import { Image, Space } from "nui";

<Space size={16} wrap>
  <View style={{ alignItems: "center", gap: 6 }}>
    <Image
      width={100}
      height={100}
      alt="Default mask"
      src={SCENIC_SHARP}
      preview={{ mask: true }}
    />
    <Text>Default blur</Text>
  </View>
  <View style={{ alignItems: "center", gap: 6 }}>
    <Image
      width={100}
      height={100}
      alt="Dimmed mask"
      src={BRAND_MARK_SVG}
      preview={{ mask: <Text style={{ color: "#ffffff", fontSize: 12 }}>Dimmed mask</Text> }}
    />
    <Text>Dimmed mask</Text>
  </View>
  <View style={{ alignItems: "center", gap: 6 }}>
    <Image
      width={100}
      height={100}
      alt="No mask"
      src={FRAMEWORK_MARK_SVG}
      preview={{ mask: false }}
    />
    <Text>No mask</Text>
  </View>
</Space>`,
    render: () => {
      const { token } = useToken();
      const capStyle = () => ({ fontSize: token().fontSizeSM, color: token().colorTextSecondary });
      return (
        <Space size={16} wrap>
          <View style={{ alignItems: "center", gap: 6 }}>
            <Image
              width={100}
              height={100}
              alt="Default blur"
              src={SCENIC_SHARP}
              preview={{ mask: true }}
            />
            <Text style={capStyle()}>Default blur</Text>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <Image
              width={100}
              height={100}
              alt="Dimmed mask"
              src={BRAND_MARK_SVG}
              preview={{
                mask: <Text style={{ color: "#ffffff", fontSize: 12 }}>Dimmed mask</Text>,
              }}
            />
            <Text style={capStyle()}>Dimmed mask</Text>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <Image
              width={100}
              height={100}
              alt="No mask"
              src={FRAMEWORK_MARK_SVG}
              preview={{ mask: false }}
            />
            <Text style={capStyle()}>No mask</Text>
          </View>
        </Space>
      );
    },
  },
  {
    id: "image-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Image 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Image by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Flex, Image } from "nui";

const imageStyles = {
  root: { padding: 4, borderRadius: 8, overflow: "hidden" as const },
  image: { borderRadius: 4 },
};

const previewImageStyles = {
  root: {
    borderWidth: 2,
    borderColor: "#A594F9",
    borderRadius: 8,
    padding: 4,
  },
  image: {
    borderRadius: 4,
    opacity: 0.85,
  },
};

<Flex gap="middle" wrap>
  <Image src={SCENIC_SHARP} width={160} height={160} alt="Example image" styles={imageStyles} />
  <Image
    src={SCENIC_SHARP}
    width={160}
    height={160}
    alt="Example image"
    styles={previewImageStyles}
    preview={{ open: false }}
  />
</Flex>`,
    render: () => {
      const imageStyles = {
        root: {
          padding: 4,
          borderRadius: 8,
          overflow: "hidden" as const,
        },
        image: {
          borderRadius: 4,
        },
      };
      const previewImageStyles = {
        root: {
          borderWidth: 2,
          borderColor: "#A594F9",
          borderRadius: 8,
          padding: 4,
        },
        image: {
          borderRadius: 4,
          opacity: 0.85,
        },
      };
      return (
        <Flex gap="middle" wrap>
          <Image
            src={SCENIC_SHARP}
            width={160}
            height={160}
            alt="Example image"
            styles={imageStyles}
          />
          <Image
            src={SCENIC_SHARP}
            width={160}
            height={160}
            alt="Example image"
            styles={previewImageStyles}
            preview={{ open: false }}
          />
        </Flex>
      );
    },
  },
  {
    id: "image-demo-nested",
    title: {
      zh: "嵌套",
      en: "nested",
    },
    description: {
      zh: "嵌套在弹框当中使用。",
      en: "Nested in the modal.",
    },
    code: `import { signal } from "nsh";
import { Button, Divider, Image, Modal, Space } from "nui";

const show1 = signal(false);
const show2 = signal(false);
const show3 = signal(false);

<Button onClick={() => show1.set(true)}>showModal</Button>
<Modal open={show1()} onCancel={() => show1.set(false)} onOk={() => show1.set(false)}>
  <Button onClick={() => show2.set(true)}>test2</Button>
  <Modal open={show2()} onCancel={() => show2.set(false)} onOk={() => show2.set(false)}>
    <Button onClick={() => show3.set(true)}>test3</Button>
    <Modal open={show3()} onCancel={() => show3.set(false)} onOk={() => show3.set(false)}>
      <Image width={160} height={160} alt="svg image" src={BRAND_MARK_SVG} />
      <Divider />
      <Image.PreviewGroup>
        <Space size={12}>
          <Image width={140} height={140} alt="brand" src={BRAND_MARK_SVG} />
          <Image width={140} height={140} alt="draw" src={GEOMETRIC_DRAW_SVG} />
        </Space>
      </Image.PreviewGroup>
    </Modal>
  </Modal>
</Modal>`,
    render: () => {
      const show1 = signal(false);
      const show2 = signal(false);
      const show3 = signal(false);
      return (
        <View>
          <Button onClick={() => show1.set(true)}>showModal</Button>
          <Modal
            title="Modal 1"
            open={show1()}
            onCancel={() => show1.set(false)}
            onOk={() => show1.set(false)}
          >
            <Button onClick={() => show2.set(true)}>test2</Button>
            <Modal
              title="Modal 2"
              open={show2()}
              onCancel={() => show2.set(false)}
              onOk={() => show2.set(false)}
            >
              <Button onClick={() => show3.set(true)}>test3</Button>
              <Modal
                title="Modal 3"
                open={show3()}
                onCancel={() => show3.set(false)}
                onOk={() => show3.set(false)}
              >
                <Image width={160} height={160} alt="brand image" src={BRAND_MARK_SVG} />
                <Divider />
                <Image.PreviewGroup
                  preview={{
                    onChange: (current, prev) => {
                      console.log(`current index: ${current}, prev index: ${prev}`);
                    },
                  }}
                >
                  <Space size={12} wrap>
                    <Image width={140} height={140} alt="brand image" src={BRAND_MARK_SVG} />
                    <Image width={140} height={140} alt="geometric art" src={GEOMETRIC_DRAW_SVG} />
                  </Space>
                </Image.PreviewGroup>
              </Modal>
            </Modal>
          </Modal>
        </View>
      );
    },
  },
];
