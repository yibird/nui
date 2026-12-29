import { mount, signal, Text, View } from "nsh";
import { ConfigProvider, useToken, darkAlgorithm } from "nui";

function TokenProbe(props: { onToken: (tok: object) => void; label: string }) {
  const { token } = useToken();
  props.onToken(token());
  return <Text>{props.label}</Text>;
}

function PerfUtilsFixture() {
  const rootTok = signal<object | null>(null);
  const nestedTok = signal<object | null>(null);
  const darkTok = signal<object | null>(null);

  return (
    <ConfigProvider>
      <View style={{ padding: 16, gap: 8 }}>
        <TokenProbe onToken={(t) => rootTok.set(t)} label="root" />
        <ConfigProvider componentDisabled={true}>
          <TokenProbe onToken={(t) => nestedTok.set(t)} label="nested" />
        </ConfigProvider>
        <ConfigProvider theme={{ algorithm: darkAlgorithm }}>
          <TokenProbe onToken={(t) => darkTok.set(t)} label="dark" />
        </ConfigProvider>
        <Text>{() => `sameTokenRef:${rootTok() !== null && rootTok() === nestedTok()}`}</Text>
        <Text>{() => `diffTokenRef:${rootTok() !== null && darkTok() !== null && rootTok() !== darkTok()}`}</Text>
      </View>
    </ConfigProvider>
  );
}

mount(PerfUtilsFixture);
