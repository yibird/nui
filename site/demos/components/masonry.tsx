import { Image, signal, Text, View } from "nsh";
import type { JSX } from "nsh";
import {
  Button,
  Card,
  CardMeta,
  Divider,
  Flex,
  Icon,
  Masonry,
  TypographyTitle,
  useToken,
  type MasonryItemType,
  type MasonryKey,
  type MasonryProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

function makeArtworkUri(label: string, w: number, h: number, bgA: string, bgB: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bgA}"/><stop offset="100%" stop-color="${bgB}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${Math.round(w * 0.78)}" cy="${Math.round(h * 0.28)}" r="${Math.round(Math.min(w, h) * 0.18)}" fill="rgba(255,255,255,0.22)"/><circle cx="${Math.round(w * 0.22)}" cy="${Math.round(h * 0.76)}" r="${Math.round(Math.min(w, h) * 0.24)}" fill="rgba(255,255,255,0.12)"/><text x="${Math.round(w * 0.5)}" y="${Math.round(h * 0.54)}" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="16" font-weight="600">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const FALLBACK_PALETTE = [
  ["#1677ff", "#69b1ff"],
  ["#00b96b", "#5cdbd3"],
  ["#fa541c", "#ffbb96"],
  ["#722ed1", "#b37feb"],
];

const BASIC_COVER_URL =
  "https://images.unsplash.com/photo-1491961865842-98f7befd1a60?w=523&auto=format";

const IMAGE_LIST: Array<{ url: string; ratio: number }> = [
  { url: "https://images.unsplash.com/photo-1510001618818-4b4e3d86bf0f", ratio: 523 / 349 },
  { url: "https://images.unsplash.com/photo-1507513319174-e556268bb244", ratio: 523 / 785 },
  { url: "https://images.unsplash.com/photo-1474181487882-5abf3f0ba6c2", ratio: 523 / 349 },
  { url: "https://images.unsplash.com/photo-1492778297155-7be4c83960c7", ratio: 523 / 349 },
  { url: "https://images.unsplash.com/photo-1508062878650-88b52897f298", ratio: 523 / 930 },
  { url: "https://images.unsplash.com/photo-1506158278516-d720e72406fc", ratio: 523 / 785 },
  { url: "https://images.unsplash.com/photo-1552203274-e3c7bd771d26", ratio: 523 / 349 },
  { url: "https://images.unsplash.com/photo-1528163186890-de9b86b54b51", ratio: 523 / 349 },
  { url: "https://images.unsplash.com/photo-1727423304224-6d2fd99b864c", ratio: 523 / 294 },
  { url: "https://images.unsplash.com/photo-1675090391405-432434e23595", ratio: 523 / 349 },
  { url: "https://images.unsplash.com/photo-1554196967-97a8602084d9", ratio: 523 / 697 },
  { url: "https://images.unsplash.com/photo-1491961865842-98f7befd1a60", ratio: 523 / 349 },
  { url: "https://images.unsplash.com/photo-1721728613411-d56d2ddda959", ratio: 523 / 732 },
  { url: "https://images.unsplash.com/photo-1731901245099-20ac7f85dbaa", ratio: 523 / 784 },
  { url: "https://images.unsplash.com/photo-1617694455303-59af55af7e58", ratio: 523 / 349 },
  { url: "https://images.unsplash.com/photo-1709198165282-1dab551df890", ratio: 523 / 349 },
];

function MasonryPhotoTile(props: { src: string; initialRatio: number; index: number }): JSX.Element {
  const { token } = useToken();
  const ratio = signal(props.initialRatio);
  const failed = signal(false);
  const pair = FALLBACK_PALETTE[props.index % FALLBACK_PALETTE.length]!;
  return (
    <View
      style={{
        width: "100%",
        borderRadius: token().borderRadius,
        overflow: "hidden",
        backgroundColor: token().colorFillQuaternary,
      }}
    >
      <Image
        src={
          failed()
            ? makeArtworkUri(
                `Photo ${props.index + 1}`,
                240,
                180 + (props.index % 3) * 40,
                pair[0]!,
                pair[1]!,
              )
            : props.src
        }
        onLoad={(e) => {
          if (!failed() && e.size.width > 0 && e.size.height > 0) {
            ratio.set(e.size.width / e.size.height);
          }
        }}
        onError={() => failed.set(true)}
        style={{
          width: "100%",
          aspectRatio: ratio(),
          objectFit: "cover",
        }}
      />
    </View>
  );
}

function SpecialCoverCard(): JSX.Element {
  const failed = signal(false);
  return (
    <Card
      size="small"
      cover={
        <Image
          src={failed() ? makeArtworkUri("Special", 260, 173, "#fa541c", "#ffbb96") : BASIC_COVER_URL}
          onError={() => failed.set(true)}
          style={{ width: "100%", aspectRatio: 523 / 349, objectFit: "cover" }}
        />
      }
    >
      <CardMeta title="I'm Special" description="Let's have a meal" />
    </Card>
  );
}

function RandomHeightCard(props: { index: number; defaultHeight: number }): JSX.Element {
  const { token } = useToken();
  const height = signal(props.defaultHeight);
  const handlePress = () => {
    height.set(Math.floor(Math.random() * 100) + 50);
  };
  return (
    <View onPress={handlePress} style={{ cursor: "pointer" }}>
      <Card
        size="small"
        style={{
          height: height(),
          transitionProperty: "height",
          transitionDuration: 300,
        }}
      >
        <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
          {props.index + 1} - Click
        </Text>
      </Card>
    </View>
  );
}

export const MASONRY_DEMOS: DemoItemSpec[] = [
  {
    id: "masonry-demo-basic",
    title: { zh: "基础用法", en: "Basic" },
    description: { zh: "基础用法。", en: "Basic usage." },
    span: 2,
    code: `import { Image, Text } from "nsh";
import { Card, CardMeta, Masonry } from "nui";

const items = [150, 50, 90, 70, 110, 150, 130, 80, 50, 90, 100, 150, 60, 50, 80].map(
  (height, index) => ({ key: \`item-\${index}\`, data: height }),
);

<Masonry
  columns={4}
  gutter={16}
  items={items}
  itemRender={({ index, data }) =>
    index === 4 ? (
      <Card
        size="small"
        cover={
          <Image
            src="https://images.unsplash.com/photo-1491961865842-98f7befd1a60?w=523&auto=format"
            style={{ width: "100%", aspectRatio: 523 / 349, objectFit: "cover" }}
          />
        }
      >
        <CardMeta title="I'm Special" description="Let's have a meal" />
      </Card>
    ) : (
      <Card size="small" style={{ height: data }}>
        <Text>{index + 1}</Text>
      </Card>
    )
  }
/>`,
    render: () => {
      const { token } = useToken();
      const heights = [150, 50, 90, 70, 110, 150, 130, 80, 50, 90, 100, 150, 60, 50, 80];
      const items: MasonryItemType<number>[] = heights.map((height, index) => ({
        key: `item-${index}`,
        data: height,
      }));
      return (
        <Masonry
          columns={4}
          gutter={16}
          items={items}
          itemRender={({ index, data }) =>
            index === 4 ? (
              <SpecialCoverCard />
            ) : (
              <Card size="small" style={{ height: data }}>
                <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
                  {index + 1}
                </Text>
              </Card>
            )
          }
        />
      );
    },
  },
  {
    id: "masonry-demo-responsive",
    title: { zh: "响应式", en: "Responsive" },
    description: {
      zh: "通过设置 `columns` 和 `gutter` 属性为响应式配置对象，实现不同屏幕尺寸下的瀑布流布局。",
      en: "Achieve responsive masonry layout for different screen sizes by setting `columns` and `gutter` properties to responsive configuration objects.",
    },
    span: 2,
    code: `import { Text } from "nsh";
import { Card, Masonry } from "nui";

const heights = [120, 55, 85, 160, 95, 140, 75, 110, 65, 130, 90, 145, 55, 100, 80];
const items = heights.map((height, index) => ({ key: \`item-\${index}\`, data: height }));

<Masonry
  columns={{ xs: 1, sm: 2, md: 3, lg: 4 }}
  gutter={{ xs: 8, sm: 12, md: 16 }}
  items={items}
  itemRender={({ data, index }) => (
    <Card size="small" style={{ height: data }}>
      <Text>{index + 1}</Text>
    </Card>
  )}
/>`,
    render: () => {
      const { token } = useToken();
      const heights = [120, 55, 85, 160, 95, 140, 75, 110, 65, 130, 90, 145, 55, 100, 80];
      const items: MasonryItemType<number>[] = heights.map((height, index) => ({
        key: `item-${index}`,
        data: height,
      }));
      return (
        <Masonry
          columns={{ xs: 1, sm: 2, md: 3, lg: 4 }}
          gutter={{ xs: 8, sm: 12, md: 16 }}
          items={items}
          itemRender={({ data, index }) => (
            <Card size="small" style={{ height: data }}>
              <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
                {index + 1}
              </Text>
            </Card>
          )}
        />
      );
    },
  },
  {
    id: "masonry-demo-image",
    title: { zh: "图片", en: "Image" },
    description: { zh: "使用瀑布流展示图片列表。", en: "Display image list using masonry layout." },
    span: 2,
    code: `import { Image } from "nsh";
import { Masonry } from "nui";

const items = imageList.map((img, index) => ({ key: \`item-\${index}\`, data: img }));

<Masonry
  columns={4}
  gutter={16}
  items={items}
  itemRender={({ data }) => (
    <Image src={\`\${data}?w=523&auto=format\`} style={{ width: "100%", objectFit: "cover" }} />
  )}
/>`,
    render: () => {
      const items: MasonryItemType<{ url: string; ratio: number }>[] = IMAGE_LIST.map(
        (img, index) => ({
          key: `item-${index}`,
          data: img,
        }),
      );
      return (
        <Masonry
          columns={4}
          gutter={16}
          items={items}
          itemRender={({ data, index }) => (
            <MasonryPhotoTile
              src={`${data.url}?w=523&auto=format`}
              initialRatio={data.ratio}
              index={index}
            />
          )}
        />
      );
    },
  },
  {
    id: "masonry-demo-dynamic",
    title: { zh: "动态更新", en: "Dynamic" },
    description: {
      zh: "动态添加和删除项。通过 `layoutChange` 事件可以获取到每个项的列信息。",
      en: "Dynamically add and remove items. The `layoutChange` event provides column information for each item.",
    },
    span: 2,
    code: `import { signal, Text } from "nsh";
import { Button, Card, Flex, Icon, Masonry } from "nui";

const items = signal(heights.map((height, index) => ({ key: index, column: index % 4, data: height })));

const addItem = () => {
  const list = items();
  const last = list[list.length - 1];
  items.set([...list, { key: last ? Number(last.key) + 1 : 0, data: Math.floor(Math.random() * 100) + 50 }]);
};

const removeItem = (removeKey: number) => {
  items.set(items().filter((it) => it.key !== removeKey));
};

<Flex vertical gap={16}>
  <Masonry
    columns={4}
    gutter={16}
    items={items()}
    onLayoutChange={(sorted) => {
      /* sync column assignments */
    }}
    itemRender={({ data, key }) => (
      <Card size="small" style={{ height: data, position: "relative" }}>
        <Text>{Number(key) + 1}</Text>
        <Button size="small" icon={<Icon name="close" size={12} />} onClick={() => removeItem(Number(key))} />
      </Card>
    )}
  />
  <Button block onClick={addItem}>Add Item</Button>
</Flex>`,
    render: () => {
      const { token } = useToken();
      const heights = [150, 50, 90, 70, 110, 150, 130, 80, 50, 90, 100, 150, 70, 50, 80];
      const items = signal<MasonryItemType<number>[]>(
        heights.map((height, index) => ({
          key: index,
          column: index % 4,
          data: height,
        })),
      );

      const removeItem = (removeKey: MasonryKey) => {
        items.set(items().filter(({ key }) => key !== removeKey));
      };

      const addItem = () => {
        const list = items();
        const lastItem = list[list.length - 1];
        items.set([
          ...list,
          {
            key: lastItem ? Number(lastItem.key) + 1 : 0,
            data: Math.floor(Math.random() * 100) + 50,
          },
        ]);
      };

      const handleLayoutChange = (sortedItems: Array<{ key: MasonryKey; column: number }>) => {
        const current = items();
        let changed = false;
        const next = current.map((item) => {
          const match = sortedItems.find((s) => s.key === item.key);
          if (match && match.column !== item.column) {
            changed = true;
            return { ...item, column: match.column };
          }
          return item;
        });
        if (changed) items.set(next);
      };

      return (
        <Flex vertical gap={16}>
          <Masonry
            columns={4}
            gutter={16}
            items={items()}
            onLayoutChange={handleLayoutChange}
            itemRender={({ data, key }) => (
              <Card size="small" style={{ height: data, position: "relative" }}>
                <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
                  {Number(key) + 1}
                </Text>
                <Button
                  size="small"
                  style={{
                    position: "absolute",
                    top: token().paddingSM,
                    right: token().paddingSM,
                  }}
                  icon={<Icon name="close" size={12} />}
                  onClick={() => removeItem(key)}
                />
              </Card>
            )}
          />
          <Button block onClick={addItem}>
            Add Item
          </Button>
        </Flex>
      );
    },
  },
  {
    id: "masonry-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "自定义语义化结构的样式和类名。支持对象和函数两种形式。",
      en: "Customize semantic structure styles and class names. Supports both object and function forms.",
    },
    span: 2,
    code: `import { Text, View } from "nsh";
import { Card, Divider, Flex, Masonry, TypographyTitle, type MasonryProps } from "nui";

const classes = { root: "custom-masonry-root", item: "custom-masonry-item" };
const styles: MasonryProps<number>["styles"] = {
  root: { borderRadius: 12, padding: 20, height: 260, backgroundColor: "rgba(250,250,250,0.5)" },
  item: { borderWidth: 1, borderColor: "#ccc", borderRadius: 12, overflow: "hidden" },
};
const stylesFn: MasonryProps<number>["styles"] = ({ props }) => ({
  root: {
    borderWidth: 2,
    borderColor: typeof props.columns === "number" && props.columns > 2 ? "#1890ff" : "#52c41a",
    padding: 20,
    height: 280,
    backgroundColor: "rgba(240,248,255,0.6)",
  },
  item: { borderWidth: 1, borderColor: "#1890ff", borderRadius: 12, overflow: "hidden" },
});`,
    render: () => {
      const { token } = useToken();
      const items: MasonryItemType<number>[] = [120, 80, 100, 60, 140, 90, 110, 70].map(
        (height, index) => ({
          key: `item-${index}`,
          data: height,
        }),
      );
      const classes = {
        root: "custom-masonry-root",
        item: "custom-masonry-item",
      };
      const styles: MasonryProps<number>["styles"] = {
        root: {
          borderRadius: 12,
          padding: 20,
          height: 260,
          backgroundColor: "rgba(250,250,250,0.5)",
          borderWidth: 1,
          borderColor: "#d9d9d9",
        },
        item: {
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 12,
          overflow: "hidden",
        },
      };
      const stylesFn: MasonryProps<number>["styles"] = (info) => {
        const { props } = info;
        return {
          root: {
            borderWidth: 2,
            borderColor:
              typeof props.columns === "number" && props.columns > 2 ? "#1890ff" : "#52c41a",
            borderRadius: 8,
            padding: 20,
            height: 280,
            backgroundColor: "rgba(240,248,255,0.6)",
          },
          item: {
            borderWidth: 1,
            borderColor: "#1890ff",
            borderRadius: 12,
            overflow: "hidden",
          },
        };
      };

      return (
        <Flex vertical gap={24}>
          <View>
            <TypographyTitle level={4}>classes and styles Object</TypographyTitle>
            <Masonry
              columns={4}
              gutter={16}
              items={items}
              classes={classes}
              styles={styles}
              itemRender={({ data, index }) => (
                <Card size="small" style={{ height: data }}>
                  <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
                    {index + 1}
                  </Text>
                </Card>
              )}
            />
          </View>
          <Divider />
          <View>
            <TypographyTitle level={4}>classes and styles Function</TypographyTitle>
            <Masonry
              columns={3}
              gutter={12}
              items={items.slice(0, 6)}
              classes={classes}
              styles={stylesFn}
              itemRender={({ data, index }) => (
                <Card size="small" style={{ height: data }}>
                  <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
                    {index + 1}
                  </Text>
                </Card>
              )}
            />
          </View>
        </Flex>
      );
    },
  },
  {
    id: "masonry-demo-fresh",
    title: { zh: "持续监听尺寸变化", en: "Fresh" },
    description: {
      zh: "开启 `fresh` 属性后，瀑布流会持续监听子项的尺寸变化并自动重新布局。点击卡片可以改变其高度。",
      en: "When `fresh` is enabled, the masonry will continuously monitor size changes of child items and automatically re-layout. Click on cards to change their height.",
    },
    span: 2,
    code: `import { signal, Text, View } from "nsh";
import { Card, Masonry } from "nui";

function RandomHeightCard(props: { index: number; defaultHeight: number }) {
  const height = signal(props.defaultHeight);
  return (
    <View onPress={() => height.set(Math.floor(Math.random() * 100) + 50)}>
      <Card size="small" style={{ height: height() }}>
        <Text>{props.index + 1} - Click</Text>
      </Card>
    </View>
  );
}

<Masonry
  fresh
  columns={4}
  gutter={16}
  items={items}
  itemRender={({ data, index }) => <RandomHeightCard index={index} defaultHeight={data} />}
/>`,
    render: () => {
      const heights = [150, 50, 90, 70, 110, 150, 130, 80, 50, 90, 100, 150, 60, 50, 80];
      const items: MasonryItemType<number>[] = heights.map((height, index) => {
        const item: MasonryItemType<number> = {
          key: `item-${index}`,
          data: height,
        };
        if (index === 4) {
          item.column = 0;
        }
        return item;
      });
      return (
        <Masonry
          fresh
          columns={4}
          gutter={16}
          items={items}
          itemRender={({ data, index }) => <RandomHeightCard index={index} defaultHeight={data} />}
        />
      );
    },
  },
];
