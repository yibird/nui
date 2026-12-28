import { mount, Scroll, signal, Text, View } from "nsh";
import {
  App,
  AutoComplete,
  Button,
  Calendar,
  Collapse,
  ConfigProvider,
  enUS,
  Image,
  InputNumber,
  Slider,
  Tabs,
  Tooltip,
} from "nui";

const TINY_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="60"><rect width="80" height="60" fill="#1677ff"/></svg>');

function ParityWave5Fixture() {
  const numVal = signal<number | string | null>(5);
  const acVal = signal("");
  const sliderVal = signal(25);
  const calMode = signal<"month" | "year">("month");
  const activeTab = signal("t1");

  return (
    <ConfigProvider locale={enUS}>
      <App>
        <Scroll style={{ flex: 1, backgroundColor: "#ffffff" }}>
          <View style={{ padding: 20, gap: 18 }}>
            {/* 1. InputNumber: 24/32/40 heights + spinner mode + clear */}
            <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
              <View testID="w5-in-sm"><InputNumber size="small" defaultValue={1} /></View>
              <View testID="w5-in-md"><InputNumber size="middle" defaultValue={2} /></View>
              <View testID="w5-in-lg"><InputNumber size="large" defaultValue={3} /></View>
              <View testID="w5-in-spin">
                <InputNumber
                  mode="spinner"
                  allowClear
                  min={0}
                  max={10}
                  value={numVal()}
                  onChange={(v) => numVal.set(v)}
                />
              </View>
              <Text>{`w5-in:${numVal() ?? "empty"}`}</Text>
            </View>

            {/* 2. AutoComplete: 32px height, borderless popup, select & clear */}
            <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
              <View testID="w5-ac" style={{ width: 220 }}>
                <AutoComplete
                  allowClear
                  value={acVal()}
                  options={["AlphaItem", "BetaItem", "GammaItem"]}
                  placeholder="AcHint"
                  onChange={(v) => acVal.set(v)}
                />
              </View>
              <Text>{`w5-ac:${acVal() || "empty"}`}</Text>
            </View>

            {/* 3. Slider: horizontal marks + orientation="vertical" */}
            <View style={{ flexDirection: "row", gap: 20, alignItems: "center" }}>
              <View testID="w5-sl-h" style={{ width: 220 }}>
                <Slider
                  value={sliderVal()}
                  marks={{ 0: "S0", 50: "S50", 100: "S100" }}
                  onChange={(v) => { if (typeof v === "number") sliderVal.set(v); }}
                />
              </View>
              <View testID="w5-sl-v" style={{ height: 120 }}>
                <Slider orientation="vertical" vertical={false} defaultValue={40} style={{ height: 120 }} />
              </View>
              <Text>{`w5-sl:${sliderVal()}`}</Text>
            </View>

            {/* 4. Collapse: small/middle/large header metrics & toggle */}
            <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
              <View testID="w5-col-sm" style={{ flex: 1 }}>
                <Collapse size="small" items={[{ key: "1", label: "ColSmHdr", children: <Text>ColSmBody</Text> }]} />
              </View>
              <View testID="w5-col-md" style={{ flex: 1 }}>
                <Collapse items={[{ key: "1", label: "ColMdHdr", children: <Text>ColMdBody</Text> }]} />
              </View>
              <View testID="w5-col-lg" style={{ flex: 1 }}>
                <Collapse size="large" items={[{ key: "1", label: "ColLgHdr", children: <Text>ColLgBody</Text> }]} />
              </View>
            </View>

            {/* 5. Image: lightbox open & close */}
            <View testID="w5-img-wrap" style={{ width: 80, height: 60 }}>
              <Image width={80} height={60} src={TINY_IMG} alt="W5Sample" />
            </View>

            {/* 6. Tooltip: click trigger, minHeight 32, zoom-fast */}
            <View style={{ flexDirection: "row", gap: 12 }}>
              <Tooltip title="W5TipText" trigger="click" placement="top">
                <Button testID="w5-tip-btn">OpenW5Tip</Button>
              </Tooltip>
            </View>

            {/* 7. Calendar: card mode month/year */}
            <View testID="w5-cal" style={{ width: 300 }}>
              <Calendar
                fullscreen={false}
                defaultValue={new Date(2026, 11, 15)}
                mode={calMode()}
                onPanelChange={(_d, m) => calMode.set(m)}
              />
            </View>

            {/* 8. Tabs: line sm/md/lg + editable-card */}
            <View style={{ gap: 10 }}>
              <View testID="w5-tabs-sm">
                <Tabs size="small" items={[{ key: "a", label: "SmTab", children: <Text>SmBody</Text> }]} />
              </View>
              <View testID="w5-tabs-md">
                <Tabs
                  activeKey={activeTab()}
                  onChange={(k) => activeTab.set(k)}
                  items={[
                    { key: "t1", label: "MdTab1", children: <Text>MdBody1</Text> },
                    { key: "t2", label: "MdTab2", children: <Text>MdBody2</Text> },
                  ]}
                />
              </View>
              <View testID="w5-tabs-card">
                <Tabs
                  type="editable-card"
                  items={[{ key: "c1", label: "CardTab1", children: <Text>CardBody1</Text> }]}
                />
              </View>
            </View>
          </View>
        </Scroll>
      </App>
    </ConfigProvider>
  );
}

mount(ParityWave5Fixture);
