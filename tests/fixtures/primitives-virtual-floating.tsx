import { mount, signal, Text, View } from "nsh";
import {
  App,
  ConfigProvider,
  Listy,
  Masonry,
  Popconfirm,
  Popover,
  Select,
  Tooltip,
  type MasonryItemType,
  type SelectOptionItem,
} from "nui";

const SELECT_OPTIONS: SelectOptionItem[] = Array.from({ length: 1000 }, (_, i) => ({
  value: `opt-${i + 1}`,
  label: `Opt-${i + 1}`,
}));

const MASONRY_ITEMS: MasonryItemType<string>[] = Array.from({ length: 300 }, (_, i) => ({
  key: `m-${i + 1}`,
  height: 60 + (i % 4) * 20,
  data: `Card-${i + 1}`,
}));

const LISTY_ITEMS = Array.from({ length: 200 }, (_, i) => ({
  key: `l-${i + 1}`,
  title: `ListRow-${i + 1}`,
}));

function PrimitivesFixture() {
  const picked = signal<string | undefined>(undefined);
  const confirmed = signal(false);

  return (
    <ConfigProvider>
      <App>
        <View style={{ flex: 1, padding: 16, gap: 14 }}>
          {/* 1. Virtual Select */}
          <View testID="v-select-section" style={{ width: 260, gap: 6 }}>
            <Text testID="v-select-val">{`Picked:${picked() ?? ""}`}</Text>
            <Select
              placeholder="Pick option"
              options={SELECT_OPTIONS}
              value={picked()}
              onChange={(v) => picked.set(v !== undefined ? String(v) : undefined)}
            />
          </View>

          {/* 2. Virtual Masonry */}
          <View testID="v-masonry-section" style={{ width: 520 }}>
            <Masonry<string>
              virtual
              height={220}
              columns={3}
              gutter={[8, 8]}
              items={MASONRY_ITEMS}
              itemRender={(info) => (
                <View style={{ height: info.height, backgroundColor: "#e6f4ff", padding: 6 }}>
                  <Text>{info.data}</Text>
                </View>
              )}
            />
          </View>

          {/* 3. Native-mode VirtualList via Listy */}
          <View testID="v-listy-section" style={{ width: 320 }}>
            <Listy
              bordered
              height={160}
              items={LISTY_ITEMS}
              itemRender={(item) => <Text>{item.title}</Text>}
            />
          </View>

          {/* 4. Floating consumers: Tooltip, Popover, Popconfirm */}
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <Tooltip trigger="click" title="FloatTipText" color="blue">
              <View testID="ft-tooltip" role="button" style={{ padding: 6, borderWidth: 1, borderColor: "#d9d9d9" }}>
                <Text>OpenTip</Text>
              </View>
            </Tooltip>

            <Popover trigger="click" title="FloatPopTitle" content="FloatPopBody">
              <View testID="ft-popover" role="button" style={{ padding: 6, borderWidth: 1, borderColor: "#d9d9d9" }}>
                <Text>OpenPop</Text>
              </View>
            </Popover>

            <Popconfirm title="Confirm action?" onConfirm={() => confirmed.set(true)}>
              <View testID="ft-popconfirm" role="button" style={{ padding: 6, borderWidth: 1, borderColor: "#d9d9d9" }}>
                <Text>OpenConfirm</Text>
              </View>
            </Popconfirm>
            <Text testID="ft-confirm-state">{`Confirmed:${confirmed()}`}</Text>
          </View>
        </View>
      </App>
    </ConfigProvider>
  );
}

mount(() => <PrimitivesFixture />);
