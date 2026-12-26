import { mount, Scroll, signal, Text, View } from "nsh";
import {
  App,
  AutoComplete,
  Checkbox,
  CheckboxGroup,
  ConfigProvider,
  enUS,
  Flex,
  Input,
  InputNumber,
  InputOTP,
  InputPassword,
  InputSearch,
  Radio,
  RadioButton,
  RadioGroup,
  Rate,
  Select,
  Slider,
  Switch,
  TextArea,
} from "nui";

const FRUIT_OPTIONS = [
  { value: "apple", label: "AppleFruit" },
  { value: "banana", label: "BananaFruit" },
  { value: "cherry", label: "CherryFruit" },
  { value: "date", label: "DateFruit" },
];

const ALL_TOPICS = ["AlphaTopic", "BetaTopic", "GammaTopic"];

function DataEntryAFixture() {
  const basicVal = signal("");
  const areaVal = signal("");
  const pwdVal = signal("");
  const searchQuery = signal("");
  const searchSubmitted = signal("");
  const otpVal = signal("");

  const numVal = signal<number | string | null>(2);

  const checkedTopics = signal<unknown[]>(["AlphaTopic"]);
  const checkAll = () => checkedTopics().length === ALL_TOPICS.length;
  const indeterminate = () => checkedTopics().length > 0 && checkedTopics().length < ALL_TOPICS.length;

  const radioVal = signal<unknown>("optA");
  const radioBtnVal = signal<unknown>("day");

  const switchOn = signal<boolean>(false);
  const rateVal = signal(2);
  const sliderVal = signal<number | number[]>(20);

  const singleSel = signal<string | undefined>(undefined);
  const multiSel = signal<string[]>([]);
  const searchSel = signal<string | undefined>(undefined);

  const autoVal = signal("");

  return (
    <ConfigProvider locale={enUS}>
      <App>
        <Scroll testID="dea-scroll" style={{ flex: 1, backgroundColor: "#ffffff" }}>
          <View style={{ padding: 16, gap: 16, paddingBottom: 120 }}>
            {/* 1. Input / TextArea / Password / Search / OTP */}
            <View testID="section-input" style={{ gap: 8, maxWidth: 420 }}>
              <Text style={{ fontWeight: 600 }}>Input Section</Text>
              <View testID="inp-basic">
                <Input
                  value={basicVal()}
                  placeholder="Basic text"
                  allowClear
                  onChange={(e) => basicVal.set(e.value)}
                />
              </View>
              <View testID="inp-area">
                <TextArea
                  value={areaVal()}
                  placeholder="Notes area"
                  rows={2}
                  showCount
                  maxLength={50}
                  onChange={(e) => areaVal.set(e.value)}
                />
              </View>
              <View testID="inp-password">
                <InputPassword
                  value={pwdVal()}
                  placeholder="Secret"
                  onChange={(e) => pwdVal.set(e.value)}
                />
              </View>
              <View testID="inp-search">
                <InputSearch
                  value={searchQuery()}
                  placeholder="Find item"
                  enterButton
                  onChange={(e) => searchQuery.set(e.value)}
                  onSearch={(v) => searchSubmitted.set(v)}
                />
              </View>
              <View testID="inp-otp">
                <InputOTP
                  length={4}
                  value={otpVal()}
                  onChange={(v) => otpVal.set(v)}
                />
              </View>
              <Text testID="input-readout">
                {`inputs:${basicVal()}|${areaVal()}|${pwdVal()}|${searchSubmitted()}|${otpVal()}`}
              </Text>
            </View>

            {/* 2. InputNumber */}
            <View testID="section-input-number" style={{ gap: 6, maxWidth: 200 }}>
              <Text style={{ fontWeight: 600 }}>InputNumber Section</Text>
              <View testID="inp-num">
                <InputNumber
                  min={0}
                  max={4}
                  step={2}
                  value={numVal()}
                  onChange={(v) => numVal.set(v)}
                />
              </View>
              <Text testID="num-readout">{`num:${String(numVal())}`}</Text>
            </View>

            {/* 3. Checkbox / CheckboxGroup */}
            <View testID="section-checkbox" style={{ gap: 6 }}>
              <Text style={{ fontWeight: 600 }}>Checkbox Section</Text>
              <View testID="cb-all">
                <Checkbox
                  indeterminate={indeterminate()}
                  checked={checkAll()}
                  onChange={(e) => {
                    checkedTopics.set(e.checked ? [...ALL_TOPICS] : []);
                  }}
                >
                  Select All Topics
                </Checkbox>
              </View>
              <View testID="cb-group">
                <CheckboxGroup
                  options={ALL_TOPICS}
                  value={checkedTopics()}
                  onChange={(vals) => checkedTopics.set(vals)}
                />
              </View>
              <Text testID="cb-readout">{`cb:${checkedTopics().join(",")}`}</Text>
            </View>

            {/* 4. Radio / RadioGroup / RadioButton */}
            <View testID="section-radio" style={{ gap: 6 }}>
              <Text style={{ fontWeight: 600 }}>Radio Section</Text>
              <RadioGroup
                value={radioVal()}
                onChange={(v) => radioVal.set(v)}
              >
                <Radio value="optA">Radio Opt A</Radio>
                <Radio value="optB">Radio Opt B</Radio>
                <Radio value="optC" disabled>Radio Opt C</Radio>
              </RadioGroup>
              <RadioGroup
                buttonStyle="solid"
                value={radioBtnVal()}
                onChange={(v) => radioBtnVal.set(v)}
              >
                <RadioButton value="day">Day Mode</RadioButton>
                <RadioButton value="week">Week Mode</RadioButton>
                <RadioButton value="month">Month Mode</RadioButton>
              </RadioGroup>
              <Text testID="radio-readout">{`radio:${String(radioVal())}:${String(radioBtnVal())}`}</Text>
            </View>

            {/* 5. Switch */}
            <View testID="section-switch" style={{ gap: 6 }}>
              <Flex gap={12} align="center">
                <View testID="switch-wrap">
                  <Switch
                    checked={switchOn()}
                    checkedChildren="ON"
                    unCheckedChildren="OFF"
                    onChange={(v) => switchOn.set(Boolean(v))}
                  />
                </View>
                <Text testID="switch-readout">{`switch:${String(switchOn())}`}</Text>
              </Flex>
            </View>

            {/* 6. Rate */}
            <View testID="section-rate" style={{ gap: 6 }}>
              <Flex gap={12} align="center">
                <View testID="rate-wrap">
                  <Rate
                    count={5}
                    value={rateVal()}
                    onChange={(v) => rateVal.set(v)}
                  />
                </View>
                <Text testID="rate-readout">{`rate:${rateVal()}`}</Text>
              </Flex>
            </View>

            {/* 7. Slider */}
            <View testID="section-slider" style={{ gap: 6, width: 260 }}>
              <Text style={{ fontWeight: 600 }}>Slider Section</Text>
              <View testID="slider-wrap" style={{ width: 240 }}>
                <Slider
                  min={0}
                  max={100}
                  step={10}
                  marks={{ 0: "M0", 50: "M50", 100: "M100" }}
                  value={sliderVal()}
                  onChange={(v) => sliderVal.set(v)}
                />
              </View>
              <Slider range defaultValue={[20, 70]} />
              <Text testID="slider-readout">{`slider:${String(sliderVal())}`}</Text>
            </View>

            {/* 8. Select (single / multiple / search) */}
            <View testID="section-select" style={{ gap: 8, width: 320 }}>
              <Text style={{ fontWeight: 600 }}>Select Section</Text>
              <View testID="sel-single">
                <Select
                  placeholder="Pick single"
                  options={FRUIT_OPTIONS}
                  value={singleSel()}
                  onChange={(v) => singleSel.set(typeof v === "string" ? v : undefined)}
                />
              </View>
              <View testID="sel-multi">
                <Select
                  mode="multiple"
                  placeholder="Pick multiple"
                  options={[
                    { value: "red", label: "RedTag" },
                    { value: "green", label: "GreenTag" },
                    { value: "blue", label: "BlueTag" },
                  ]}
                  value={multiSel()}
                  onChange={(v) => multiSel.set(Array.isArray(v) ? v.map(String) : [])}
                />
              </View>
              <View testID="sel-search">
                <Select
                  showSearch
                  placeholder="Search city"
                  options={[
                    { value: "tokyo", label: "TokyoCity" },
                    { value: "berlin", label: "BerlinCity" },
                    { value: "zurich", label: "ZurichCity" },
                  ]}
                  value={searchSel()}
                  onChange={(v) => searchSel.set(typeof v === "string" ? v : undefined)}
                />
              </View>
              <Text testID="select-readout">
                {`select:${singleSel() ?? ""}|${multiSel().join(",")}|${searchSel() ?? ""}`}
              </Text>
            </View>

            {/* 9. AutoComplete */}
            <View testID="section-autocomplete" style={{ gap: 6, width: 280 }}>
              <Text style={{ fontWeight: 600 }}>AutoComplete Section</Text>
              <View testID="ac-wrap">
                <AutoComplete
                  value={autoVal()}
                  placeholder="Type domain"
                  options={["react.dev", "solidjs.com", "nsh.dev", "rust-lang.org"]}
                  onChange={(v) => autoVal.set(v)}
                />
              </View>
              <Text testID="ac-readout">{`ac:${autoVal()}`}</Text>
            </View>
          </View>
        </Scroll>
      </App>
    </ConfigProvider>
  );
}

mount(DataEntryAFixture);
