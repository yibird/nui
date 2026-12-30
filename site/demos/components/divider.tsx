import { Text, View } from "nsh";
import { Divider, useToken, type DividerProps } from "nui";
import type { DemoItemSpec } from "../../types";

const LOREM =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed nonne merninisti licere mihi ista probare, quae sunt a te dicta? Refert tamen, quo modo.";

const classesObject: DividerProps["classes"] = {
  root: "demo-divider-root",
  content: "demo-divider-content",
  rail: "demo-divider-rail",
};

const classesFn: DividerProps["classes"] = (info) => {
  if (info?.props?.titlePlacement === "start") {
    return {
      root: "demo-divider-root--start",
    };
  }
  return {
    root: "demo-divider-root--default",
  };
};

const stylesObject: DividerProps["styles"] = {
  root: { borderWidth: 2, borderStyle: "dashed" },
  content: { fontStyle: "italic" },
  rail: { opacity: 0.85 },
};

const stylesFn: DividerProps["styles"] = (info) => {
  if (info?.props?.size === "small") {
    return {
      root: { opacity: 0.6 },
    };
  }
  return {
    root: { backgroundColor: "#fafafa", borderColor: "#d9d9d9" },
  };
};

export const DIVIDER_DEMOS: DemoItemSpec[] = [
  {
    id: "divider-demo-horizontal",
    title: { zh: "水平分割线", en: "Horizontal" },
    description: {
      zh: "默认为水平分割线，可在中间加入文字。",
      en: "Divider is horizontal by default. You can add text within Divider.",
    },
    code: `import { Text, View } from "nsh";
import { Divider } from "nui";

<View>
  <Text>
    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed nonne merninisti licere mihi ista
    probare, quae sunt a te dicta? Refert tamen, quo modo.
  </Text>
  <Divider />
  <Text>
    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed nonne merninisti licere mihi ista
    probare, quae sunt a te dicta? Refert tamen, quo modo.
  </Text>
  <Divider dashed />
  <Text>
    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed nonne merninisti licere mihi ista
    probare, quae sunt a te dicta? Refert tamen, quo modo.
  </Text>
</View>`,
    render: () => {
      const { token } = useToken();
      const pStyle = () => ({ color: token().colorText, fontSize: token().fontSize, lineHeight: 22 });
      return (
        <View>
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider />
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider dashed />
          <Text style={pStyle()}>{LOREM}</Text>
        </View>
      );
    },
  },
  {
    id: "divider-demo-with-text",
    title: { zh: "带文字的分割线", en: "Divider with title" },
    description: {
      zh: "分割线中带有文字，可以用 `title-placement` 指定文字位置。",
      en: "Divider with inner text, use `title-placement` to align it.",
    },
    code: `import { Text, View } from "nsh";
import { Divider } from "nui";

<View>
  <Text>Lorem ipsum dolor sit amet...</Text>
  <Divider>Text</Divider>
  <Text>Lorem ipsum dolor sit amet...</Text>
  <Divider titlePlacement="start">Left Text</Divider>
  <Text>Lorem ipsum dolor sit amet...</Text>
  <Divider titlePlacement="end">Right Text</Divider>
  <Text>Lorem ipsum dolor sit amet...</Text>
  <Divider titlePlacement="start" styles={{ content: { margin: 0 } }}>
    Left Text margin with 0
  </Divider>
  <Text>Lorem ipsum dolor sit amet...</Text>
  <Divider titlePlacement="end" styles={{ content: { marginHorizontal: 50 } }}>
    Right Text margin with 50px
  </Divider>
  <Text>Lorem ipsum dolor sit amet...</Text>
</View>`,
    render: () => {
      const { token } = useToken();
      const pStyle = () => ({ color: token().colorText, fontSize: token().fontSize, lineHeight: 22 });
      return (
        <View>
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider>Text</Divider>
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider titlePlacement="start">Left Text</Divider>
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider titlePlacement="end">Right Text</Divider>
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider titlePlacement="start" styles={{ content: { margin: 0 } }}>
            Left Text margin with 0
          </Divider>
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider titlePlacement="end" styles={{ content: { marginHorizontal: 50 } }}>
            Right Text margin with 50px
          </Divider>
          <Text style={pStyle()}>{LOREM}</Text>
        </View>
      );
    },
  },
  {
    id: "divider-demo-vertical",
    title: { zh: "垂直分割线", en: "Vertical" },
    description: {
      zh: "使用 `orientation=\"vertical\"` 或者 `vertical` 设置为行内的垂直分割线。",
      en: "Use `orientation=\"vertical\"` or `vertical` to make the divider vertical.",
    },
    code: `import { Text, View } from "nsh";
import { Divider } from "nui";

<View style={{ flexDirection: "row", alignItems: "center" }}>
  <Text>Text</Text>
  <Divider orientation="vertical" />
  <Text style={{ color: "#1677ff", cursor: "pointer" }}>Link</Text>
  <Divider vertical />
  <Text style={{ color: "#1677ff", cursor: "pointer" }}>Link</Text>
</View>`,
    render: () => {
      const { token } = useToken();
      return (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={{ color: token().colorText, fontSize: token().fontSize }}>Text</Text>
          <Divider orientation="vertical" />
          <Text style={{ color: token().colorLink, fontSize: token().fontSize, cursor: "pointer" }}>
            Link
          </Text>
          <Divider vertical />
          <Text style={{ color: token().colorLink, fontSize: token().fontSize, cursor: "pointer" }}>
            Link
          </Text>
        </View>
      );
    },
  },
  {
    id: "divider-demo-plain",
    title: { zh: "分割文字使用正文样式", en: "Text without heading style" },
    description: {
      zh: "使用 `plain` 可以设置为更轻量的分割文字样式。",
      en: "You can use `plain` prop to set a lighter style of text.",
    },
    code: `import { Text, View } from "nsh";
import { Divider } from "nui";

<View>
  <Text>Lorem ipsum dolor sit amet...</Text>
  <Divider plain>Text</Divider>
  <Text>Lorem ipsum dolor sit amet...</Text>
  <Divider titlePlacement="start" plain>Left Text</Divider>
  <Text>Lorem ipsum dolor sit amet...</Text>
  <Divider titlePlacement="end" plain>Right Text</Divider>
  <Text>Lorem ipsum dolor sit amet...</Text>
</View>`,
    render: () => {
      const { token } = useToken();
      const pStyle = () => ({ color: token().colorText, fontSize: token().fontSize, lineHeight: 22 });
      return (
        <View>
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider plain>Text</Divider>
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider titlePlacement="start" plain>
            Left Text
          </Divider>
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider titlePlacement="end" plain>
            Right Text
          </Divider>
          <Text style={pStyle()}>{LOREM}</Text>
        </View>
      );
    },
  },
  {
    id: "divider-demo-variant",
    title: { zh: "变体", en: "Variant" },
    description: {
      zh: "通过 `variant` 设置分割线的样式,可选 `solid`、`dashed` 和 `dotted`。",
      en: "You can use `variant` to set the style of Divider, options are `solid`, `dashed` and `dotted`.",
    },
    code: `import { Text, View } from "nsh";
import { Divider } from "nui";

<View>
  <Text>Lorem ipsum dolor sit amet...</Text>
  <Divider styles={{ rail: { borderColor: "#7cb305" } }}>Solid</Divider>
  <Text>Lorem ipsum dolor sit amet...</Text>
  <Divider variant="dotted" styles={{ rail: { borderColor: "#7cb305" } }}>Dotted</Divider>
  <Text>Lorem ipsum dolor sit amet...</Text>
  <Divider variant="dashed" styles={{ rail: { borderColor: "#7cb305" } }} dashed>Dashed</Divider>
  <Text>Lorem ipsum dolor sit amet...</Text>
</View>`,
    render: () => {
      const { token } = useToken();
      const pStyle = () => ({ color: token().colorText, fontSize: token().fontSize, lineHeight: 22 });
      return (
        <View>
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider styles={{ rail: { borderColor: "#7cb305" } }}>Solid</Divider>
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider variant="dotted" styles={{ rail: { borderColor: "#7cb305" } }}>
            Dotted
          </Divider>
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider variant="dashed" styles={{ rail: { borderColor: "#7cb305" } }} dashed>
            Dashed
          </Divider>
          <Text style={pStyle()}>{LOREM}</Text>
        </View>
      );
    },
  },
  {
    id: "divider-demo-size",
    title: { zh: "设置分割线的间距大小", en: "Set the spacing size of the divider" },
    description: {
      zh: "通过 `size` 控制分割线的间距大小，仅对水平分割线有效。",
      en: "Control the size of divider by `size`, only works for horizontal layout.",
    },
    code: `import { Text, View } from "nsh";
import { Divider } from "nui";

<View>
  <Text>Lorem ipsum dolor sit amet...</Text>
  <Divider size="small" />
  <Text>Lorem ipsum dolor sit amet...</Text>
  <Divider size="middle" />
  <Text>Lorem ipsum dolor sit amet...</Text>
  <Divider size="large" />
  <Text>Lorem ipsum dolor sit amet...</Text>
</View>`,
    render: () => {
      const { token } = useToken();
      const pStyle = () => ({ color: token().colorText, fontSize: token().fontSize, lineHeight: 22 });
      return (
        <View>
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider size="small" />
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider size="middle" />
          <Text style={pStyle()}>{LOREM}</Text>
          <Divider size="large" />
          <Text style={pStyle()}>{LOREM}</Text>
        </View>
      );
    },
  },
  {
    id: "divider-demo-customize-style",
    title: { zh: "样式自定义", en: "Style Customization" },
    description: {
      zh: "自定义分割线的样式。",
      en: "Customize the style of the divider.",
    },
    code: `import { View } from "nsh";
import { Divider } from "nui";

<View>
  <Divider style={{ borderWidth: 2, borderColor: "#7cb305" }} />
  <Divider style={{ borderColor: "#7cb305" }} dashed />
  <Divider styles={{ rail: { borderColor: "#7cb305" } }} dashed>Text</Divider>
  <View style={{ flexDirection: "row", alignItems: "center", marginVertical: 8 }}>
    <Divider vertical style={{ height: 60, borderColor: "#7cb305" }} />
    <Divider vertical style={{ height: 60, borderColor: "#7cb305" }} dashed />
  </View>
  <View
    style={{
      display: "flex",
      flexDirection: "column",
      height: 50,
      borderWidth: 1,
      borderColor: "red",
    }}
  >
    <Divider style={{ backgroundColor: "rgba(0,255,0,0.05)" }} titlePlacement="start">
      Text
    </Divider>
  </View>
</View>`,
    render: () => (
      <View>
        <Divider style={{ borderWidth: 2, borderColor: "#7cb305" }} />
        <Divider style={{ borderColor: "#7cb305" }} dashed />
        <Divider styles={{ rail: { borderColor: "#7cb305" } }} dashed>
          Text
        </Divider>
        <View style={{ flexDirection: "row", alignItems: "center", marginVertical: 8 }}>
          <Divider vertical style={{ height: 60, borderColor: "#7cb305" }} />
          <Divider vertical style={{ height: 60, borderColor: "#7cb305" }} dashed />
        </View>
        <View
          style={{
            display: "flex",
            flexDirection: "column",
            height: 50,
            boxShadow: "0 0 1px red",
          }}
        >
          <Divider style={{ backgroundColor: "rgba(0,255,0,0.05)" }} titlePlacement="start">
            Text
          </Divider>
        </View>
      </View>
    ),
  },
  {
    id: "divider-demo-style-calss",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义分割线的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of divider by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { View } from "nsh";
import { Divider, type DividerProps } from "nui";

const classesObject: DividerProps["classes"] = {
  root: "demo-divider-root",
  content: "demo-divider-content",
  rail: "demo-divider-rail",
};

const classesFn: DividerProps["classes"] = (info) =>
  info?.props?.titlePlacement === "start"
    ? { root: "demo-divider-root--start" }
    : { root: "demo-divider-root--default" };

const stylesObject: DividerProps["styles"] = {
  root: { borderWidth: 2, borderStyle: "dashed" },
  content: { fontStyle: "italic" },
  rail: { opacity: 0.85 },
};

const stylesFn: DividerProps["styles"] = (info) =>
  info?.props?.size === "small"
    ? { root: { opacity: 0.6 } }
    : { root: { backgroundColor: "#fafafa", borderColor: "#d9d9d9" } };

<View>
  <Divider classes={classesObject}>classes Object</Divider>
  <Divider titlePlacement="start" classes={classesFn}>classes Function</Divider>
  <Divider styles={stylesObject}>styles Object</Divider>
  <Divider size="small" styles={stylesFn}>styles Function</Divider>
</View>`,
    render: () => (
      <View>
        <Divider classes={classesObject}>classes Object</Divider>
        <Divider titlePlacement="start" classes={classesFn}>
          classes Function
        </Divider>
        <Divider styles={stylesObject}>styles Object</Divider>
        <Divider size="small" styles={stylesFn}>
          styles Function
        </Divider>
      </View>
    ),
  },
];
