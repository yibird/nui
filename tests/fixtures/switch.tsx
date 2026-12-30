import { mount, signal, Text, View } from "nsh";
import { ConfigProvider, Flex, Switch } from "nui";

function SwitchFixture() {
  const kbdVal = signal(false);
  const kbdChangeCount = signal(0);
  const kbdClickCount = signal(0);
  const kbdFocused = signal(false);
  const disabledClicks = signal(0);
  const loadingClicks = signal(0);
  const customVal = signal<string>("manual");

  return (
    <ConfigProvider>
      <View style={{ padding: 24, gap: 16, backgroundColor: "#ffffff" }}>
        <Flex gap={12} align="center">
          <Switch
            testID="sw-kbd"
            autoFocus
            checked={kbdVal()}
            checkedChildren="ON"
            unCheckedChildren="OFF"
            onFocus={() => kbdFocused.set(true)}
            onBlur={() => kbdFocused.set(false)}
            onChange={(v) => {
              kbdVal.set(Boolean(v));
              kbdChangeCount.set(kbdChangeCount() + 1);
            }}
            onClick={() => {
              kbdClickCount.set(kbdClickCount() + 1);
            }}
          />
          <Text testID="sw-kbd-state">
            {`kbd:${String(kbdVal())}|ch:${kbdChangeCount()}|ck:${kbdClickCount()}|foc:${String(kbdFocused())}`}
          </Text>
        </Flex>

        <Flex gap={12} align="center">
          <Switch
            testID="sw-disabled"
            disabled
            defaultChecked
            onChange={() => disabledClicks.set(disabledClicks() + 1)}
            onClick={() => disabledClicks.set(disabledClicks() + 1)}
          />
          <Switch
            testID="sw-loading"
            loading
            defaultChecked
            onChange={() => loadingClicks.set(loadingClicks() + 1)}
            onClick={() => loadingClicks.set(loadingClicks() + 1)}
          />
          <Text testID="sw-blocked-state">{`blocked:${disabledClicks()}:${loadingClicks()}`}</Text>
        </Flex>

        <Flex gap={12} align="center">
          <Switch
            testID="sw-custom"
            checked={customVal()}
            checkedValue="auto"
            unCheckedValue="manual"
            checkedChildren="AUTO"
            unCheckedChildren="MAN"
            onChange={(v) => customVal.set(String(v))}
          />
          <Text testID="sw-custom-state">{`custom:${customVal()}`}</Text>
        </Flex>

        <Flex gap={12} align="center">
          <Switch testID="sw-default" defaultChecked />
          <Switch testID="sw-small" size="small" defaultChecked />
        </Flex>
      </View>
    </ConfigProvider>
  );
}

mount(SwitchFixture);
