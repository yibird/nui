import { mount, Scroll, signal, Text, View } from "nsh";
import {
  App,
  Avatar,
  Badge,
  Cascader,
  ConfigProvider,
  DatePicker,
  enUS,
  Mentions,
  TimePicker,
  Transfer,
  Upload,
} from "nui";

const OPTS = [
  {
    value: "zj",
    label: "ZJProv",
    children: [
      { value: "hz", label: "HZCity", children: [{ value: "xh", label: "XHDist" }] },
    ],
  },
];

const TRANSFER_ITEMS = [
  { key: "k1", title: "ItemOne" },
  { key: "k2", title: "ItemTwo" },
  { key: "k3", title: "ItemThree", disabled: true },
];

function ParityWave3Fixture() {
  const casVal = signal<(string | number)[]>(["zj", "hz", "xh"]);
  const mentionVal = signal("");
  const targetKeys = signal<(string | number)[]>(["k2"]);

  return (
    <ConfigProvider locale={enUS}>
      <App>
        <Scroll style={{ flex: 1, backgroundColor: "#ffffff" }}>
          <View style={{ padding: 20, gap: 18 }}>
            {/* 1. Cascader: exact minWidth 184, sizes 24/32/40, clear without opening */}
            <View style={{ flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <View testID="w3-cas-sm">
                <Cascader size="small" options={OPTS} placeholder="CasSm" />
              </View>
              <View testID="w3-cas-md">
                <Cascader
                  size="middle"
                  options={OPTS}
                  value={casVal()}
                  allowClear
                  onChange={(v) => casVal.set(Array.isArray(v) && !Array.isArray(v[0]) ? (v as (string | number)[]) : [])}
                />
              </View>
              <View testID="w3-cas-lg">
                <Cascader size="large" options={OPTS} placeholder="CasLg" />
              </View>
              <Text>{`w3-cas:${casVal().join("/") || "empty"}`}</Text>
            </View>

            {/* 2. DatePicker & RangePicker exact sizes */}
            <View style={{ flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <View testID="w3-dp-sm">
                <DatePicker size="small" placeholder="DpSm" />
              </View>
              <View testID="w3-dp-md">
                <DatePicker size="middle" variant="filled" placeholder="DpMd" />
              </View>
              <View testID="w3-dp-lg">
                <DatePicker size="large" placeholder="DpLg" />
              </View>
              <View testID="w3-dpr">
                <DatePicker.RangePicker placeholder={["StartD", "EndD"]} />
              </View>
            </View>

            {/* 3. TimePicker & TimeRangePicker exact sizes */}
            <View style={{ flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <View testID="w3-tp-sm">
                <TimePicker size="small" placeholder="TpSm" />
              </View>
              <View testID="w3-tp-md">
                <TimePicker size="middle" status="error" placeholder="TpMd" />
              </View>
              <View testID="w3-tpr">
                <TimePicker.RangePicker placeholder={["StartT", "EndT"]} />
              </View>
            </View>

            {/* 4. Mentions exact sizes (1 row small=24, mid=32, lg=40) + @ trigger */}
            <View style={{ gap: 8, width: 320 }}>
              <View testID="w3-men-sm">
                <Mentions size="small" placeholder="MenSm" options={[{ value: "alice", label: "AliceM" }]} />
              </View>
              <View testID="w3-men-md">
                <Mentions
                  size="middle"
                  value={mentionVal()}
                  placeholder="MenMd"
                  options={[{ value: "bob", label: "BobM" }]}
                  onChange={(v) => mentionVal.set(v)}
                />
              </View>
              <View testID="w3-men-lg">
                <Mentions size="large" placeholder="MenLg" options={[{ value: "carol", label: "CarolM" }]} />
              </View>
            </View>

            {/* 5. Transfer exact default 180x200 & paginated 250 width */}
            <View style={{ gap: 10, alignItems: "flex-start" }}>
              <View testID="w3-tf-basic">
                <Transfer
                  dataSource={TRANSFER_ITEMS}
                  targetKeys={targetKeys()}
                  render={(it) => it.title ?? ""}
                  onChange={(keys) => targetKeys.set(keys)}
                />
              </View>
              <View testID="w3-tf-pg">
                <Transfer
                  pagination={{ pageSize: 2 }}
                  dataSource={TRANSFER_ITEMS}
                  targetKeys={[]}
                  render={(it) => it.title ?? ""}
                />
              </View>
            </View>

            {/* 6. Upload Dragger minHeight 163 & picture-card 102x102 */}
            <View style={{ gap: 10, width: 420 }}>
              <View testID="w3-up-drag">
                <Upload.Dragger />
              </View>
              <View testID="w3-up-card">
                <Upload
                  listType="picture-card"
                  defaultFileList={[{ uid: "f1", name: "photo.png", status: "done" }]}
                />
              </View>
            </View>

            {/* 7. Avatar sizes & Avatar.Group exact height (32px, border inside box!) */}
            <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
              <View testID="w3-av-group">
                <Avatar.Group>
                  <Avatar>A</Avatar>
                  <Avatar>B</Avatar>
                </Avatar.Group>
              </View>
              <View testID="w3-av-lg">
                <Avatar size="large">L</Avatar>
              </View>
            </View>

            {/* 8. Badge counts 20 / 14 & Ribbon */}
            <View style={{ flexDirection: "row", gap: 20, alignItems: "center" }}>
              <View testID="w3-bg-md">
                <Badge count={5} />
              </View>
              <View testID="w3-bg-sm">
                <Badge size="small" count={5} />
              </View>
              <View testID="w3-bg-dot">
                <Badge dot />
              </View>
              <View testID="w3-bg-rib" style={{ width: 120, height: 48 }}>
                <Badge.Ribbon text="VIP">
                  <View style={{ width: 120, height: 48 }} />
                </Badge.Ribbon>
              </View>
            </View>
          </View>
        </Scroll>
      </App>
    </ConfigProvider>
  );
}

mount(ParityWave3Fixture);
