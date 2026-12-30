import { cleanup, computed, effect, signal, Text, View } from "nsh";
import { Alert, Button, Flex, Icon, Spin, Switch, useToken } from "nui";
import type { SpinProps } from "nui";
import type { DemoItemSpec } from "../../types";

export const SPIN_DEMOS: DemoItemSpec[] = [
  {
    id: "spin-demo-basic",
    title: { zh: "基本用法", en: "Basic Usage" },
    description: { zh: "一个简单的 loading 状态。", en: "A simple loading status." },
    code: `import { Spin } from "nui";

<Spin />`,
    render: () => <Spin />,
  },
  {
    id: "spin-demo-size",
    title: { zh: "各种大小", en: "Size" },
    description: {
      zh: "小的用于文本加载，默认用于卡片容器级加载，大的用于**页面级**加载。",
      en: "A small `Spin` is used for loading text, default sized `Spin` for loading a card-level block, and large `Spin` used for loading a **page**.",
    },
    code: `import { Flex, Spin } from "nui";

<Flex align="center" gap="medium">
  <Spin size="small" />
  <Spin />
  <Spin size="large" />
</Flex>`,
    render: () => (
      <Flex align="center" gap="medium">
        <Spin size="small" />
        <Spin />
        <Spin size="large" />
      </Flex>
    ),
  },
  {
    id: "spin-demo-nested",
    title: { zh: "卡片加载中", en: "Embedded mode" },
    description: {
      zh: "可以直接把内容内嵌到 `Spin` 中，将现有容器变为加载状态。",
      en: "Embedding content into `Spin` will set it into loading state.",
    },
    code: `import { signal, Text } from "nsh";
import { Alert, Flex, Spin, Switch } from "nui";

const loading = signal(false);

<Flex gap="medium" vertical>
  <Spin spinning={loading()}>
    <Alert
      title="Alert message title"
      description="Further details about the context of this alert."
      type="info"
    />
  </Spin>
  <Flex align="center" gap="small">
    <Text>Loading state:</Text>
    <Switch checked={loading()} onChange={(v) => loading.set(Boolean(v))} />
  </Flex>
</Flex>`,
    render: () => {
      const loading = signal(false);
      const { token } = useToken();

      return (
        <Flex gap="medium" vertical>
          <Spin spinning={loading()}>
            <Alert
              title="Alert message title"
              description="Further details about the context of this alert."
              type="info"
            />
          </Spin>
          <Flex align="center" gap="small">
            <Text style={{ fontSize: 14, color: token().colorText }}>Loading state:</Text>
            <Switch checked={loading()} onChange={(v) => loading.set(Boolean(v))} />
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "spin-demo-tip",
    title: { zh: "自定义描述文案", en: "Customized description" },
    description: { zh: "自定义描述文案。", en: "Customize the description text." },
    code: `import { View } from "nsh";
import { Alert, Flex, Spin } from "nui";

const contentStyle = {
  padding: 50,
  backgroundColor: "rgba(0, 0, 0, 0.05)",
  borderRadius: 4,
};

<Flex gap="medium" vertical>
  <Flex gap="medium" wrap>
    <Spin description="Loading" size="small">
      <View style={contentStyle} />
    </Spin>
    <Spin description="Loading">
      <View style={contentStyle} />
    </Spin>
    <Spin description="Loading" size="large">
      <View style={contentStyle} />
    </Spin>
  </Flex>
  <Spin description="Loading...">
    <Alert
      title="Alert message title"
      description="Further details about the context of this alert."
      type="info"
    />
  </Spin>
</Flex>`,
    render: () => {
      const { token } = useToken();
      const boxStyle = () => ({
        padding: 50,
        backgroundColor: token().colorFillQuaternary,
        borderRadius: 4,
      });

      return (
        <Flex gap="medium" vertical>
          <Flex gap="medium" wrap>
            <Spin description="Loading" size="small">
              <View style={boxStyle()} />
            </Spin>
            <Spin description="Loading">
              <View style={boxStyle()} />
            </Spin>
            <Spin description="Loading" size="large">
              <View style={boxStyle()} />
            </Spin>
          </Flex>
          <Spin description="Loading...">
            <Alert
              title="Alert message title"
              description="Further details about the context of this alert."
              type="info"
            />
          </Spin>
        </Flex>
      );
    },
  },
  {
    id: "spin-demo-delay-and-debounce",
    title: { zh: "延迟", en: "Delay" },
    description: {
      zh: "延迟显示 loading 效果。当 spinning 状态在 `delay` 时间内结束，则不显示 loading 状态。",
      en: "Specifies a delay for loading state. If `spinning` ends during delay, loading status won't appear.",
    },
    code: `import { signal, Text } from "nsh";
import { Alert, Flex, Spin, Switch } from "nui";

const loading = signal(false);

<Flex gap="medium" vertical>
  <Spin spinning={loading()} delay={500}>
    <Alert
      title="Alert message title"
      description="Further details about the context of this alert."
      type="info"
    />
  </Spin>
  <Flex align="center" gap="small">
    <Text>Loading state:</Text>
    <Switch checked={loading()} onChange={(v) => loading.set(Boolean(v))} />
  </Flex>
</Flex>`,
    render: () => {
      const loading = signal(false);
      const { token } = useToken();

      return (
        <Flex gap="medium" vertical>
          <Spin spinning={loading()} delay={500}>
            <Alert
              title="Alert message title"
              description="Further details about the context of this alert."
              type="info"
            />
          </Spin>
          <Flex align="center" gap="small">
            <Text style={{ fontSize: 14, color: token().colorText }}>Loading state:</Text>
            <Switch checked={loading()} onChange={(v) => loading.set(Boolean(v))} />
          </Flex>
        </Flex>
      );
    },
  },
  {
    id: "spin-demo-custom-indicator",
    title: { zh: "自定义指示符", en: "Custom spinning indicator" },
    description: { zh: "使用自定义指示符。", en: "Use custom loading indicator." },
    code: `import { Flex, Icon, Spin } from "nui";

<Flex align="center" gap="medium">
  <Spin size="small" indicator={<Icon name="loading" spin size={14} />} />
  <Spin indicator={<Icon name="loading" spin size={20} />} />
  <Spin size="large" indicator={<Icon name="loading" spin size={32} />} />
  <Spin indicator={<Icon name="loading" spin size={48} />} />
</Flex>`,
    render: () => (
      <Flex align="center" gap="medium">
        <Spin size="small" indicator={<Icon name="loading" spin size={14} />} />
        <Spin indicator={<Icon name="loading" spin size={20} />} />
        <Spin size="large" indicator={<Icon name="loading" spin size={32} />} />
        <Spin indicator={<Icon name="loading" spin size={48} />} />
      </Flex>
    ),
  },
  {
    id: "spin-demo-percent",
    title: { zh: "进度", en: "Progress" },
    description: {
      zh: '展示进度，当设置 `percent="auto"` 时会预估一个永远不会停止的进度条。',
      en: 'Show the progress. When `percent="auto"` is set, an indeterminate progress will be displayed.',
    },
    code: `import { cleanup, computed, effect, signal } from "nsh";
import { Flex, Spin, Switch } from "nui";

const auto = signal(false);
const percent = signal(-50);
const mergedPercent = computed<number | "auto">(() => (auto() ? "auto" : percent()));

let timer: ReturnType<typeof setTimeout> | null = null;
effect(() => {
  const _ = percent();
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    const next = percent() + 5;
    percent.set(next > 150 ? -50 : next);
  }, 100);
});

cleanup(() => {
  if (timer) clearTimeout(timer);
});

<Flex align="center" gap="medium">
  <Switch
    checked={auto()}
    checkedChildren="Auto"
    unCheckedChildren="Auto"
    onChange={(v) => {
      auto.set(Boolean(v));
      percent.set(-50);
    }}
  />
  <Spin percent={mergedPercent()} size="small" />
  <Spin percent={mergedPercent()} />
  <Spin percent={mergedPercent()} size="large" />
</Flex>`,
    render: () => {
      const auto = signal(false);
      const percent = signal(-50);
      const mergedPercent = computed<number | "auto">(() => (auto() ? "auto" : percent()));

      let timer: ReturnType<typeof setTimeout> | null = null;
      effect(() => {
        const cur = percent();
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
        if (auto()) return;
        timer = setTimeout(() => {
          const next = cur + 5;
          percent.set(next > 150 ? -50 : next);
        }, 100);
      });

      cleanup(() => {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
      });

      return (
        <Flex align="center" gap="medium">
          <Switch
            checked={auto()}
            checkedChildren="Auto"
            unCheckedChildren="Auto"
            onChange={(v) => {
              auto.set(Boolean(v));
              percent.set(-50);
            }}
          />
          <Spin percent={mergedPercent()} size="small" />
          <Spin percent={mergedPercent()} />
          <Spin percent={mergedPercent()} size="large" />
        </Flex>
      );
    },
  },
  {
    id: "spin-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Spin 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Spin by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Flex, Spin } from "nui";
import type { SpinProps } from "nui";

const classes: SpinProps["classes"] = {
  root: "demo-spin-root",
};

const stylesObject: SpinProps["styles"] = {
  root: { padding: 8 },
  indicator: { borderRadius: 999, backgroundColor: "rgba(0, 212, 255, 0.14)" },
};

const stylesFn: SpinProps["styles"] = (info) => {
  if (info?.props?.size === "small") {
    return {
      root: { padding: 8 },
      indicator: { borderRadius: 999, backgroundColor: "rgba(114, 46, 209, 0.14)" },
    };
  }
  return { root: { padding: 8 } };
};

<Flex align="center" gap="medium">
  <Spin spinning percent={0} classes={classes} styles={stylesObject} />
  <Spin spinning percent={0} classes={classes} styles={stylesFn} size="small" />
</Flex>`,
    render: () => {
      const classes: SpinProps["classes"] = {
        root: "demo-spin-root",
      };

      const stylesObject: SpinProps["styles"] = {
        root: {
          padding: 8,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: "rgba(0, 212, 255, 0.35)",
        },
        indicator: {
          padding: 4,
          borderRadius: 999,
          backgroundColor: "rgba(0, 212, 255, 0.14)",
        },
      };

      const stylesFn: SpinProps["styles"] = (info) => {
        if (info?.props?.size === "small") {
          return {
            root: {
              padding: 8,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: "rgba(114, 46, 209, 0.35)",
            },
            indicator: {
              padding: 4,
              borderRadius: 999,
              backgroundColor: "rgba(114, 46, 209, 0.14)",
            },
          };
        }
        return { root: { padding: 8 } };
      };

      return (
        <Flex align="center" gap="medium">
          <Spin spinning percent={0} classes={classes} styles={stylesObject} />
          <Spin spinning percent={0} classes={classes} styles={stylesFn} size="small" />
        </Flex>
      );
    },
  },
  {
    id: "spin-demo-fullscreen",
    title: { zh: "全屏", en: "Fullscreen" },
    description: {
      zh: "`fullscreen` 属性非常适合创建流畅的页面加载器。它添加了半透明覆盖层，并在其中心放置了一个旋转加载符号。",
      en: "The `fullscreen` mode is perfect for creating page loaders. It adds a dimmed overlay with a centered spinner.",
    },
    code: `import { cleanup, signal, View } from "nsh";
import { Button, Spin } from "nui";

const spinning = signal(false);
const percent = signal(0);
let interval: ReturnType<typeof setInterval> | null = null;

const showLoader = () => {
  if (interval) clearInterval(interval);
  spinning.set(true);
  let ptg = -10;
  percent.set(0);

  interval = setInterval(() => {
    ptg += 5;
    percent.set(ptg);

    if (ptg > 120) {
      if (interval) {
        clearInterval(interval);
        interval = null;
      }
      spinning.set(false);
      percent.set(0);
    }
  }, 100);
};

cleanup(() => {
  if (interval) clearInterval(interval);
});

<View>
  <Button onPress={showLoader}>Show fullscreen</Button>
  <Spin spinning={spinning()} percent={percent()} fullscreen />
</View>`,
    render: () => {
      const spinning = signal(false);
      const percent = signal(0);
      let interval: ReturnType<typeof setInterval> | null = null;

      const showLoader = () => {
        if (interval) clearInterval(interval);
        spinning.set(true);
        let ptg = -10;
        percent.set(0);

        interval = setInterval(() => {
          ptg += 5;
          percent.set(ptg);

          if (ptg > 120) {
            if (interval) {
              clearInterval(interval);
              interval = null;
            }
            spinning.set(false);
            percent.set(0);
          }
        }, 100);
      };

      cleanup(() => {
        if (interval) {
          clearInterval(interval);
          interval = null;
        }
      });

      return (
        <View>
          <Button onPress={showLoader}>Show fullscreen</Button>
          <Spin spinning={spinning()} percent={percent()} fullscreen />
        </View>
      );
    },
  },
];
