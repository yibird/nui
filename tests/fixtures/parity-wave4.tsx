import { mount, Scroll, signal, Text, View } from "nsh";
import {
  App,
  Button,
  Carousel,
  ConfigProvider,
  enUS,
  Listy,
  Masonry,
  Tour,
  Tree,
  TreeSelect,
} from "nui";

const TREE_DATA = [
  {
    key: "p",
    title: "ParentNode",
    children: [
      { key: "c1", title: "ChildOne", value: "c1" },
      { key: "c2", title: "ChildTwo", value: "c2" },
    ],
  },
];

function ParityWave4Fixture() {
  const tourOpen = signal(false);
  const tsVal = signal<string | undefined>("c1");
  const carIdx = signal(0);

  return (
    <ConfigProvider locale={enUS}>
      <App>
        <Scroll style={{ flex: 1, backgroundColor: "#ffffff" }}>
          <View style={{ padding: 20, gap: 18 }}>
            {/* 1. Carousel: vertical arrows & 24x3/16x3 dots */}
            <View testID="w4-car" style={{ width: 320, height: 120 }}>
              <Carousel arrows dotPlacement="start" afterChange={(i) => carIdx.set(i)}>
                <View style={{ height: 120, backgroundColor: "#1677ff" }}><Text>SlideA</Text></View>
                <View style={{ height: 120, backgroundColor: "#722ed1" }}><Text>SlideB</Text></View>
              </Carousel>
            </View>
            <Text>{`w4-car:${carIdx()}`}</Text>

            {/* 2. Tour: primary card + 24px action buttons */}
            <View>
              <Button testID="w4-tour-open" onPress={() => tourOpen.set(true)}>StartW4Tour</Button>
              <Tour
                open={tourOpen()}
                type="primary"
                onClose={() => tourOpen.set(false)}
                steps={[
                  { title: "W4Step1", description: "Primary desc" },
                  { title: "W4Step2", description: "Step two desc" },
                ]}
              />
            </View>

            {/* 3. Tree: 24px row minHeight */}
            <View testID="w4-tree" style={{ width: 260 }}>
              <Tree defaultExpandAll treeData={TREE_DATA} />
            </View>

            {/* 4. Listy: 12/16 item padding */}
            <View testID="w4-listy" style={{ width: 320 }}>
              <Listy items={[{ key: "1", label: "RowAlpha" }]} itemRender={(it) => <Text>{it.label}</Text>} />
            </View>

            {/* 5. TreeSelect: exact 24/32/40 heights & clear without opening */}
            <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
              <View testID="w4-ts-sm">
                <TreeSelect size="small" treeData={TREE_DATA} placeholder="TsSm" />
              </View>
              <View testID="w4-ts-md">
                <TreeSelect
                  size="middle"
                  allowClear
                  treeData={TREE_DATA}
                  value={tsVal()}
                  onChange={(v) => tsVal.set(typeof v === "string" ? v : undefined)}
                />
              </View>
              <View testID="w4-ts-lg">
                <TreeSelect size="large" treeData={TREE_DATA} placeholder="TsLg" />
              </View>
              <Text>{`w4-ts:${tsVal() ?? "empty"}`}</Text>
            </View>

            {/* 6. Masonry: item.children takes priority over itemRender */}
            <View testID="w4-masonry" style={{ width: 360 }}>
              <Masonry
                columns={2}
                gutter={[12, 12]}
                items={[
                  { key: "m1", height: 40, data: null, children: <Text>ChildrenWins</Text> },
                  { key: "m2", height: 40, data: null },
                ]}
                itemRender={(info) => <Text>{`Render-${info.key}`}</Text>}
              />
            </View>
          </View>
        </Scroll>
      </App>
    </ConfigProvider>
  );
}

mount(ParityWave4Fixture);
