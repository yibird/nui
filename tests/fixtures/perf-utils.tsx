import { computed, mount, signal, Text, View } from "nsh";
import { Button, ConfigProvider, Form, useToken, darkAlgorithm } from "nui";

function TokenProbe(props: { onToken: (tok: object) => void; label: string }) {
  const { token } = useToken();
  props.onToken(token());
  return <Text>{props.label}</Text>;
}

function PerfUtilsFixture() {
  const rootTok = signal<object | null>(null);
  const nestedTok = signal<object | null>(null);
  const darkTok = signal<object | null>(null);
  const [form] = Form.useForm();
  const watchA = Form.useWatch("a", form);
  const watchB = Form.useWatch("b", form);
  const watchUser = Form.useWatch("user", form);
  let watchBComputeCount = 0;
  const watchBTracked = computed(() => {
    watchBComputeCount += 1;
    const v = watchB();
    return `${String(v ?? "")}|${watchBComputeCount}`;
  });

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
        <Form form={form}>
          <Button onPress={() => form.setFieldValue("a", "changed")}>UpdateA</Button>
          <Button onPress={() => form.setFieldValue(["user", "name"], "Alice")}>UpdateNested</Button>
        </Form>
        <Text>{() => `watchA:${String(watchA() ?? "")}`}</Text>
        <Text>{() => `watchBCount:${watchBTracked().split("|")[1]}`}</Text>
        <Text>{() => `watchUserName:${String((watchUser() as { name?: string } | undefined)?.name ?? "")}`}</Text>
      </View>
    </ConfigProvider>
  );
}

mount(PerfUtilsFixture);
