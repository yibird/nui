import { computed, signal, Text, View } from "nsh";
import type { JSX } from "nsh";
import { Col, Divider, Row, Slider, Tag, useBreakpoint, useToken } from "nui";
import type { DemoItemSpec } from "../../types";

function GridCell(props: { alt?: boolean; height?: number; children?: JSX.Element }): JSX.Element {
  return (
    <View
      style={{
        height: props.height ?? 44,
        backgroundColor: props.alt ? "rgba(0, 146, 255, 0.75)" : "#0092ff",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: "#ffffff", fontSize: 13 }}>{props.children}</Text>
    </View>
  );
}

function GutterBox(props: { children?: JSX.Element }): JSX.Element {
  return (
    <View
      style={{
        paddingVertical: 8,
        backgroundColor: "#0092ff",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: "#ffffff", fontSize: 13 }}>{props.children}</Text>
    </View>
  );
}

export const GRID_DEMOS: DemoItemSpec[] = [
  {
    id: "grid-demo-basic",
    title: { zh: "基础栅格", en: "Basic Grid" },
    description: {
      zh: "从堆叠到水平排列。 使用一组 `Row` 和 `Col` 创建基础栅格，所有列（Col）必须放在 `Row` 内。",
      en: "From the stack to the horizontal arrangement. Create a basic grid using a single set of `Row` and `Col`. All `Col` must be placed inside a `Row`.",
    },
    span: 2,
    code: `import { Col, Row } from "nui";

<>
  <Row><Col span={24}>col</Col></Row>
  <Row>
    <Col span={12}>col-12</Col>
    <Col span={12}>col-12</Col>
  </Row>
  <Row>
    <Col span={8}>col-8</Col>
    <Col span={8}>col-8</Col>
    <Col span={8}>col-8</Col>
  </Row>
  <Row>
    <Col span={6}>col-6</Col>
    <Col span={6}>col-6</Col>
    <Col span={6}>col-6</Col>
    <Col span={6}>col-6</Col>
  </Row>
</>`,
    render: () => (
      <View style={{ gap: 8 }}>
        <Row>
          <Col span={24}>
            <GridCell>col</GridCell>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <GridCell>col-12</GridCell>
          </Col>
          <Col span={12}>
            <GridCell alt>col-12</GridCell>
          </Col>
        </Row>
        <Row>
          <Col span={8}>
            <GridCell>col-8</GridCell>
          </Col>
          <Col span={8}>
            <GridCell alt>col-8</GridCell>
          </Col>
          <Col span={8}>
            <GridCell>col-8</GridCell>
          </Col>
        </Row>
        <Row>
          <Col span={6}>
            <GridCell>col-6</GridCell>
          </Col>
          <Col span={6}>
            <GridCell alt>col-6</GridCell>
          </Col>
          <Col span={6}>
            <GridCell>col-6</GridCell>
          </Col>
          <Col span={6}>
            <GridCell alt>col-6</GridCell>
          </Col>
        </Row>
      </View>
    ),
  },
  {
    id: "grid-demo-gutter",
    title: { zh: "区块间隔", en: "Grid Gutter" },
    description: {
      zh: "栅格常常需要和间隔进行配合，你可以使用 `Row` 的 `gutter` 属性，我们推荐使用 `(16 + 8n)px` 作为栅格间隔（n 是自然数）。 如果要支持响应式，可以写成 `{ xs: 8, sm: 16, md: 24, lg: 32 }`。 如果需要垂直间距，可以写成数组形式 `[水平间距, 垂直间距]`。 `Row` 的 `gutter` 属性可以设置为[字符串CSS单位](https://developer.mozilla.org/zh-CN/docs/Web/CSS/CSS_Values_and_Units)，例如：`px`、`rem`、`vw`、`vh` 等。 > `string` 类型在 `1.9.0` 之后支持。",
      en: "You can use the `gutter` property of `Row` as grid spacing. We recommend `(16 + 8n)px` (`n` stands for natural number). For responsive spacing, set it as an object like `{ xs: 8, sm: 16, md: 24, lg: 32 }`. For vertical spacing, use an array `[horizontal, vertical]`. You can set `gutter` to a [string CSS units](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Values_and_Units), for example: `px`、`rem`、`vw`、`vh` etc. > `string` type was supported after `1.9.0`.",
    },
    span: 2,
    code: `import { Col, Divider, Row } from "nui";

<>
  <Divider titlePlacement="left">Horizontal</Divider>
  <Row gutter={16}>
    <Col span={6}><GutterBox>col-6</GutterBox></Col>
    <Col span={6}><GutterBox>col-6</GutterBox></Col>
    <Col span={6}><GutterBox>col-6</GutterBox></Col>
    <Col span={6}><GutterBox>col-6</GutterBox></Col>
  </Row>
  <Divider titlePlacement="left">Responsive</Divider>
  <Row gutter={{ xs: 8, sm: 16, md: 24, lg: 32 }}>
    <Col span={6}><GutterBox>col-6</GutterBox></Col>
    <Col span={6}><GutterBox>col-6</GutterBox></Col>
    <Col span={6}><GutterBox>col-6</GutterBox></Col>
    <Col span={6}><GutterBox>col-6</GutterBox></Col>
  </Row>
  <Divider titlePlacement="left">Vertical</Divider>
  <Row gutter={[16, 24]}>
    {Array.from({ length: 8 }).map(() => (
      <Col span={6}><GutterBox>col-6</GutterBox></Col>
    ))}
  </Row>
  <Divider titlePlacement="left">Gutter (2rem = 32)</Divider>
  <Row gutter={32}>
    <Col span={6}><GutterBox>col-6</GutterBox></Col>
    <Col span={6}><GutterBox>col-6</GutterBox></Col>
    <Col span={6}><GutterBox>col-6</GutterBox></Col>
    <Col span={6}><GutterBox>col-6</GutterBox></Col>
  </Row>
</>`,
    render: () => (
      <View>
        <Divider titlePlacement="left">Horizontal</Divider>
        <Row gutter={16}>
          {[0, 1, 2, 3].map(() => (
            <Col span={6}>
              <GutterBox>col-6</GutterBox>
            </Col>
          ))}
        </Row>

        <Divider titlePlacement="left">Responsive</Divider>
        <Row gutter={{ xs: 8, sm: 16, md: 24, lg: 32 }}>
          {[0, 1, 2, 3].map(() => (
            <Col span={6}>
              <GutterBox>col-6</GutterBox>
            </Col>
          ))}
        </Row>

        <Divider titlePlacement="left">Vertical</Divider>
        <Row gutter={[16, 24]}>
          {Array.from({ length: 8 }).map(() => (
            <Col span={6}>
              <GutterBox>col-6</GutterBox>
            </Col>
          ))}
        </Row>

        <Divider titlePlacement="left">Gutter (32px, equivalent to 2rem)</Divider>
        <Row gutter={32}>
          {[0, 1, 2, 3].map(() => (
            <Col span={6}>
              <GutterBox>col-6</GutterBox>
            </Col>
          ))}
        </Row>
      </View>
    ),
  },
  {
    id: "grid-demo-offset",
    title: { zh: "左右偏移", en: "Column offset" },
    description: {
      zh: "列偏移。 使用 `offset` 可以将列向右侧偏。例如，`:offset=\"4\"` 将元素向右侧偏移 4 个列宽。",
      en: "`offset` can set the column to the right side. For example, `:offset=\"4\"` shifts the element to the right by four columns.",
    },
    span: 2,
    code: `import { Col, Row } from "nui";

<>
  <Row>
    <Col span={8}>col-8</Col>
    <Col span={8} offset={8}>col-8</Col>
  </Row>
  <Row>
    <Col span={6} offset={6}>col-6 col-offset-6</Col>
    <Col span={6} offset={6}>col-6 col-offset-6</Col>
  </Row>
  <Row>
    <Col span={12} offset={6}>col-12 col-offset-6</Col>
  </Row>
</>`,
    render: () => (
      <View style={{ gap: 8 }}>
        <Row>
          <Col span={8}>
            <GridCell>col-8</GridCell>
          </Col>
          <Col span={8} offset={8}>
            <GridCell alt>col-8</GridCell>
          </Col>
        </Row>
        <Row>
          <Col span={6} offset={6}>
            <GridCell>col-6 col-offset-6</GridCell>
          </Col>
          <Col span={6} offset={6}>
            <GridCell alt>col-6 col-offset-6</GridCell>
          </Col>
        </Row>
        <Row>
          <Col span={12} offset={6}>
            <GridCell>col-12 col-offset-6</GridCell>
          </Col>
        </Row>
      </View>
    ),
  },
  {
    id: "grid-demo-sort",
    title: { zh: "栅格排序", en: "Grid sort" },
    description: {
      zh: "列排序。 通过使用 `push` 和 `pull` 可以很容易地改变列的顺序。",
      en: "By using `push` and `pull`, you can easily change column order.",
    },
    span: 2,
    code: `import { Col, Row } from "nui";

<Row>
  <Col span={18} push={6}>col-18 col-push-6</Col>
  <Col span={6} pull={18}>col-6 col-pull-18</Col>
</Row>`,
    render: () => (
      <Row>
        <Col span={18} push={6}>
          <GridCell>col-18 col-push-6</GridCell>
        </Col>
        <Col span={6} pull={18}>
          <GridCell alt>col-6 col-pull-18</GridCell>
        </Col>
      </Row>
    ),
  },
  {
    id: "grid-demo-flex",
    title: { zh: "排版", en: "Typesetting" },
    description: {
      zh: "布局基础。 子元素根据 `start`、`center`、`end`、`space-between`、`space-around` 和 `space-evenly` 在父节点内进行排版。",
      en: "Basic layout. Child elements are aligned in the parent by `start`, `center`, `end`, `space-between`, `space-around`, and `space-evenly`.",
    },
    span: 2,
    code: `import { Col, Divider, Row } from "nui";

<>
  <Divider titlePlacement="left">sub-element align left</Divider>
  <Row justify="start">
    <Col span={4}>col-4</Col>
    <Col span={4}>col-4</Col>
    <Col span={4}>col-4</Col>
    <Col span={4}>col-4</Col>
  </Row>
  <Divider titlePlacement="left">sub-element align center</Divider>
  <Row justify="center">...</Row>
  <Divider titlePlacement="left">sub-element align right</Divider>
  <Row justify="end">...</Row>
  <Divider titlePlacement="left">sub-element monospaced arrangement</Divider>
  <Row justify="space-between">...</Row>
  <Divider titlePlacement="left">sub-element align full</Divider>
  <Row justify="space-around">...</Row>
  <Divider titlePlacement="left">sub-element align evenly</Divider>
  <Row justify="space-evenly">...</Row>
</>`,
    render: () => {
      const sections: Array<{
        title: string;
        justify: "start" | "center" | "end" | "space-between" | "space-around" | "space-evenly";
      }> = [
        { title: "sub-element align left", justify: "start" },
        { title: "sub-element align center", justify: "center" },
        { title: "sub-element align right", justify: "end" },
        { title: "sub-element monospaced arrangement", justify: "space-between" },
        { title: "sub-element align full", justify: "space-around" },
        { title: "sub-element align evenly", justify: "space-evenly" },
      ];
      return (
        <View>
          {sections.map((sec) => (
            <View>
              <Divider titlePlacement="left">{sec.title}</Divider>
              <Row justify={sec.justify} style={{ backgroundColor: "rgba(128,128,128,0.08)", paddingVertical: 8 }}>
                {[0, 1, 2, 3].map((idx) => (
                  <Col span={4}>
                    <GridCell alt={idx % 2 === 1}>col-4</GridCell>
                  </Col>
                ))}
              </Row>
            </View>
          ))}
        </View>
      );
    },
  },
  {
    id: "grid-demo-flex-align",
    title: { zh: "对齐", en: "Alignment" },
    description: { zh: "子元素垂直对齐。", en: "Child elements vertically aligned." },
    span: 2,
    code: `import { Col, Divider, Row } from "nui";

<>
  <Divider titlePlacement="left">Align Top</Divider>
  <Row justify="center" align="top">...</Row>
  <Divider titlePlacement="left">Align Middle</Divider>
  <Row justify="space-around" align="middle">...</Row>
  <Divider titlePlacement="left">Align Bottom</Divider>
  <Row justify="space-between" align="bottom">...</Row>
</>`,
    render: () => {
      const rows: Array<{
        title: string;
        justify: "center" | "space-around" | "space-between";
        align: "top" | "middle" | "bottom";
      }> = [
        { title: "Align Top", justify: "center", align: "top" },
        { title: "Align Middle", justify: "space-around", align: "middle" },
        { title: "Align Bottom", justify: "space-between", align: "bottom" },
      ];
      const heights = [100, 50, 120, 80];
      return (
        <View>
          {rows.map((r) => (
            <View>
              <Divider titlePlacement="left">{r.title}</Divider>
              <Row
                justify={r.justify}
                align={r.align}
                style={{ paddingVertical: 8, backgroundColor: "rgba(128, 128, 128, 0.08)" }}
              >
                {heights.map((h, i) => (
                  <Col span={4}>
                    <GridCell alt={i % 2 === 1} height={h}>
                      col-4
                    </GridCell>
                  </Col>
                ))}
              </Row>
            </View>
          ))}
        </View>
      );
    },
  },
  {
    id: "grid-demo-flex-order",
    title: { zh: "排序", en: "Order" },
    description: {
      zh: "通过 `order` 来改变元素的排序。",
      en: "To change the element order by `order`.",
    },
    span: 2,
    code: `import { Col, Divider, Row } from "nui";

<>
  <Divider titlePlacement="left">Normal</Divider>
  <Row>
    <Col span={6} order={4}>1 col-order-4</Col>
    <Col span={6} order={3}>2 col-order-3</Col>
    <Col span={6} order={2}>3 col-order-2</Col>
    <Col span={6} order={1}>4 col-order-1</Col>
  </Row>
  <Divider titlePlacement="left">Responsive</Divider>
  <Row>
    <Col span={6} xs={{ order: 1 }} sm={{ order: 2 }} md={{ order: 3 }} lg={{ order: 4 }}>
      1 col-order-responsive
    </Col>
    <Col span={6} xs={{ order: 2 }} sm={{ order: 1 }} md={{ order: 4 }} lg={{ order: 3 }}>
      2 col-order-responsive
    </Col>
    <Col span={6} xs={{ order: 3 }} sm={{ order: 4 }} md={{ order: 2 }} lg={{ order: 1 }}>
      3 col-order-responsive
    </Col>
    <Col span={6} xs={{ order: 4 }} sm={{ order: 3 }} md={{ order: 1 }} lg={{ order: 2 }}>
      4 col-order-responsive
    </Col>
  </Row>
</>`,
    render: () => (
      <View>
        <Divider titlePlacement="left">Normal</Divider>
        <Row style={{ paddingVertical: 8, backgroundColor: "rgba(128, 128, 128, 0.08)" }}>
          <Col span={6} order={4}>
            <GridCell>1 col-order-4</GridCell>
          </Col>
          <Col span={6} order={3}>
            <GridCell alt>2 col-order-3</GridCell>
          </Col>
          <Col span={6} order={2}>
            <GridCell>3 col-order-2</GridCell>
          </Col>
          <Col span={6} order={1}>
            <GridCell alt>4 col-order-1</GridCell>
          </Col>
        </Row>

        <Divider titlePlacement="left">Responsive</Divider>
        <Row style={{ paddingVertical: 8, backgroundColor: "rgba(128, 128, 128, 0.08)" }}>
          <Col
            span={6}
            xs={{ order: 1 }}
            sm={{ order: 2 }}
            md={{ order: 3 }}
            lg={{ order: 4 }}
          >
            <GridCell>1 col-order-responsive</GridCell>
          </Col>
          <Col
            span={6}
            xs={{ order: 2 }}
            sm={{ order: 1 }}
            md={{ order: 4 }}
            lg={{ order: 3 }}
          >
            <GridCell alt>2 col-order-responsive</GridCell>
          </Col>
          <Col
            span={6}
            xs={{ order: 3 }}
            sm={{ order: 4 }}
            md={{ order: 2 }}
            lg={{ order: 1 }}
          >
            <GridCell>3 col-order-responsive</GridCell>
          </Col>
          <Col
            span={6}
            xs={{ order: 4 }}
            sm={{ order: 3 }}
            md={{ order: 1 }}
            lg={{ order: 2 }}
          >
            <GridCell alt>4 col-order-responsive</GridCell>
          </Col>
        </Row>
      </View>
    ),
  },
  {
    id: "grid-demo-flex-stretch",
    title: { zh: "Flex 填充", en: "Flex Stretch" },
    description: {
      zh: "Col 提供 `flex` 属性以支持填充。",
      en: "Col provides `flex` to support filling the rest space.",
    },
    span: 2,
    code: `import { Col, Divider, Row } from "nui";

<>
  <Divider titlePlacement="left">Percentage columns</Divider>
  <Row>
    <Col flex={2}>2 / 5</Col>
    <Col flex={3}>3 / 5</Col>
  </Row>
  <Divider titlePlacement="left">Fill rest</Divider>
  <Row>
    <Col flex="100px">100px</Col>
    <Col flex="auto">Fill Rest</Col>
  </Row>
  <Divider titlePlacement="left">Raw flex style</Divider>
  <Row>
    <Col flex="1 1 200px">1 1 200px</Col>
    <Col flex="0 1 300px">0 1 300px</Col>
  </Row>
  <Row wrap={false}>
    <Col flex="none">none</Col>
    <Col flex="auto">auto with no-wrap</Col>
  </Row>
</>`,
    render: () => (
      <View style={{ gap: 8 }}>
        <Divider titlePlacement="left">Percentage columns</Divider>
        <Row>
          <Col flex={2}>
            <GridCell>2 / 5</GridCell>
          </Col>
          <Col flex={3}>
            <GridCell alt>3 / 5</GridCell>
          </Col>
        </Row>

        <Divider titlePlacement="left">Fill rest</Divider>
        <Row>
          <Col flex="100px">
            <GridCell>100px</GridCell>
          </Col>
          <Col flex="auto">
            <GridCell alt>Fill Rest</GridCell>
          </Col>
        </Row>

        <Divider titlePlacement="left">Raw flex style</Divider>
        <Row>
          <Col flex="1 1 200px">
            <GridCell>1 1 200px</GridCell>
          </Col>
          <Col flex="0 1 300px">
            <GridCell alt>0 1 300px</GridCell>
          </Col>
        </Row>

        <Row wrap={false}>
          <Col flex="none">
            <View
              style={{
                height: 44,
                paddingHorizontal: 16,
                backgroundColor: "#0092ff",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: "#ffffff", fontSize: 13 }}>none</Text>
            </View>
          </Col>
          <Col flex="auto">
            <GridCell alt>auto with no-wrap</GridCell>
          </Col>
        </Row>
      </View>
    ),
  },
  {
    id: "grid-demo-responsive",
    title: { zh: "响应式布局", en: "Responsive" },
    description: {
      zh: "参照 Bootstrap 的 [响应式设计](http://getbootstrap.com/css/#grid-media-queries)，预设七个响应尺寸：`xs` `sm` `md` `lg` `xl` `xxl` `xxxl`。",
      en: "Referring to the Bootstrap [responsive design](http://getbootstrap.com/css/#grid-media-queries), here preset seven dimensions: `xs` `sm` `md` `lg` `xl` `xxl` `xxxl`.",
    },
    span: 2,
    code: `import { Col, Row } from "nui";

<Row>
  <Col xs={2} sm={4} md={6} lg={8} xl={10}>Col</Col>
  <Col xs={20} sm={16} md={12} lg={8} xl={4}>Col</Col>
  <Col xs={2} sm={4} md={6} lg={8} xl={10}>Col</Col>
</Row>`,
    render: () => (
      <Row>
        <Col xs={2} sm={4} md={6} lg={8} xl={10}>
          <GridCell>Col</GridCell>
        </Col>
        <Col xs={20} sm={16} md={12} lg={8} xl={4}>
          <GridCell alt>Col</GridCell>
        </Col>
        <Col xs={2} sm={4} md={6} lg={8} xl={10}>
          <GridCell>Col</GridCell>
        </Col>
      </Row>
    ),
  },
  {
    id: "grid-demo-responsive-flex",
    title: { zh: "Flex 响应式布局", en: "Flex Responsive" },
    description: {
      zh: "支持更灵活的响应式下的任意 flex 比例，该功能需要浏览器支持 CSS Variables。",
      en: "Support flexible responsive flex ratios, which require CSS Variables support in the browser.",
    },
    span: 2,
    code: `import { Col, Row } from "nui";

<Row>
  {Array.from({ length: 10 }).map((_, index) => (
    <Col
      xs={{ flex: "100%" }}
      sm={{ flex: "50%" }}
      md={{ flex: "40%" }}
      lg={{ flex: "20%" }}
      xl={{ flex: "10%" }}
    >
      Col
    </Col>
  ))}
</Row>`,
    render: () => (
      <Row>
        {Array.from({ length: 10 }).map((_, index) => (
          <Col
            xs={{ flex: "100%" }}
            sm={{ flex: "50%" }}
            md={{ flex: "40%" }}
            lg={{ flex: "20%" }}
            xl={{ flex: "10%" }}
          >
            <GridCell alt={index % 2 === 1}>Col</GridCell>
          </Col>
        ))}
      </Row>
    ),
  },
  {
    id: "grid-demo-responsive-more",
    title: { zh: "其他属性的响应式", en: "More responsive" },
    description: {
      zh: "`span` `pull` `push` `offset` `order` 属性可以通过内嵌到 `xs` `sm` `md` `lg` `xl` `xxl` 属性中来使用。 其中 `:xs=\"6\"` 相当于 `:xs=\"{ span: 6 }\"`。",
      en: "`span` `pull` `push` `offset` `order` can be embedded into `xs` `sm` `md` `lg` `xl` `xxl` properties to use, where `:xs=\"6\"` equals to `:xs=\"{ span: 6 }\"`.",
    },
    span: 2,
    code: `import { Col, Row } from "nui";

<Row>
  <Col xs={{ span: 5, offset: 1 }} lg={{ span: 6, offset: 2 }}>Col</Col>
  <Col xs={{ span: 11, offset: 1 }} lg={{ span: 6, offset: 2 }}>Col</Col>
  <Col xs={{ span: 5, offset: 1 }} lg={{ span: 6, offset: 2 }}>Col</Col>
</Row>`,
    render: () => (
      <Row>
        <Col xs={{ span: 5, offset: 1 }} lg={{ span: 6, offset: 2 }}>
          <GridCell>Col</GridCell>
        </Col>
        <Col xs={{ span: 11, offset: 1 }} lg={{ span: 6, offset: 2 }}>
          <GridCell alt>Col</GridCell>
        </Col>
        <Col xs={{ span: 5, offset: 1 }} lg={{ span: 6, offset: 2 }}>
          <GridCell>Col</GridCell>
        </Col>
      </Row>
    ),
  },
  {
    id: "grid-demo-playground",
    title: { zh: "栅格配置器", en: "Playground" },
    description: {
      zh: "可以简单配置几种等分栅格和间距。",
      en: "A simple playground for column count and gutter.",
    },
    span: 2,
    code: `import { computed, signal, Text, View } from "nsh";
import { Col, Row, Slider } from "nui";

const gutterValues = [8, 16, 24, 32, 40, 48];
const vGutterValues = [8, 16, 24, 32, 40, 48];
const colCountValues = [2, 3, 4, 6, 8, 12];

const gutterKey = signal(1);
const vGutterKey = signal(1);
const colCountKey = signal(2);
const gutterValue = computed(() => gutterValues[gutterKey()]!);
const vGutterValue = computed(() => vGutterValues[vGutterKey()]!);
const colCount = computed(() => colCountValues[colCountKey()]!);
const colSpan = computed(() => 24 / colCount());

<View style={{ gap: 8 }}>
  <Text>Horizontal Gutter (px):</Text>
  <Slider value={gutterKey()} min={0} max={5} step={null} marks={gutterMarks} onChange={(v) => gutterKey.set(Number(v))} />
  <Text>Vertical Gutter (px):</Text>
  <Slider value={vGutterKey()} min={0} max={5} step={null} marks={vGutterMarks} onChange={(v) => vGutterKey.set(Number(v))} />
  <Text>Column Count:</Text>
  <Slider value={colCountKey()} min={0} max={5} step={null} marks={colCountMarks} onChange={(v) => colCountKey.set(Number(v))} />
  <Row gutter={[gutterValue(), vGutterValue()]}>
    {Array.from({ length: colCount() * 2 }).map(() => (
      <Col span={colSpan()}><View style={{ height: 120, backgroundColor: "#0092ff" }}><Text>Column</Text></View></Col>
    ))}
  </Row>
</View>`,
    render: () => {
      const { token } = useToken();
      const gutterValues = [8, 16, 24, 32, 40, 48];
      const vGutterValues = [8, 16, 24, 32, 40, 48];
      const colCountValues = [2, 3, 4, 6, 8, 12];

      const gutterKey = signal(1);
      const vGutterKey = signal(1);
      const colCountKey = signal(2);

      const gutterMarks = gutterValues.reduce<Record<number, JSX.Element>>((acc, value, index) => {
        acc[index] = String(value);
        return acc;
      }, {});
      const vGutterMarks = vGutterValues.reduce<Record<number, JSX.Element>>((acc, value, index) => {
        acc[index] = String(value);
        return acc;
      }, {});
      const colCountMarks = colCountValues.reduce<Record<number, JSX.Element>>((acc, value, index) => {
        acc[index] = String(value);
        return acc;
      }, {});

      const gutterValue = computed(() => gutterValues[gutterKey()] ?? 16);
      const vGutterValue = computed(() => vGutterValues[vGutterKey()] ?? 16);
      const colCount = computed(() => colCountValues[colCountKey()] ?? 4);
      const colSpan = computed(() => 24 / colCount());

      const colSnippet = computed(() =>
        Array.from({ length: colCount() })
          .map(() => `  <Col span={${colSpan()}}><View>Column</View></Col>`)
          .join("\n"),
      );

      const rowCode = computed(
        () =>
          `<Row gutter={[${gutterValue()}, ${vGutterValue()}]}>\n${colSnippet()}\n${colSnippet()}\n</Row>`,
      );

      const rowCodeSingle = computed(
        () => `<Row gutter={[${gutterValue()}, ${vGutterValue()}]}>\n${colSnippet()}\n</Row>`,
      );

      const boxStyle = {
        height: 120,
        backgroundColor: "#0092ff",
        borderRadius: 4,
        alignItems: "center" as const,
        justifyContent: "center" as const,
      };

      return (
        <View style={{ gap: 8 }}>
          <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
            Horizontal Gutter (px):
          </Text>
          <View style={{ width: "50%", minWidth: 260 }}>
            <Slider
              value={gutterKey()}
              min={0}
              max={gutterValues.length - 1}
              marks={gutterMarks}
              step={null}
              tooltip={{ formatter: (value) => String(gutterValues[value ?? 0]) }}
              onChange={(v) => gutterKey.set(Number(v))}
            />
          </View>

          <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
            Vertical Gutter (px):
          </Text>
          <View style={{ width: "50%", minWidth: 260 }}>
            <Slider
              value={vGutterKey()}
              min={0}
              max={vGutterValues.length - 1}
              marks={vGutterMarks}
              step={null}
              tooltip={{ formatter: (value) => String(vGutterValues[value ?? 0]) }}
              onChange={(v) => vGutterKey.set(Number(v))}
            />
          </View>

          <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
            Column Count:
          </Text>
          <View style={{ width: "50%", minWidth: 260, marginBottom: 32 }}>
            <Slider
              value={colCountKey()}
              min={0}
              max={colCountValues.length - 1}
              marks={colCountMarks}
              step={null}
              tooltip={{ formatter: (value) => String(colCountValues[value ?? 0]) }}
              onChange={(v) => colCountKey.set(Number(v))}
            />
          </View>

          <Row gutter={[gutterValue(), vGutterValue()]}>
            <Each of={Array.from({ length: colCount() * 2 }, (_, i) => i)} key={(i) => `ab-${i}`}>
              {() => (
                <Col span={colSpan()}>
                  <View style={boxStyle}>
                    <Text style={{ color: "#ffffff", fontSize: 14 }}>Column</Text>
                  </View>
                </Col>
              )}
            </Each>
          </Row>

          <Text style={{ color: token().colorText, fontSize: token().fontSize, marginTop: 8 }}>
            Another Row:
          </Text>
          <Row gutter={[gutterValue(), vGutterValue()]}>
            <Each of={Array.from({ length: colCount() }, (_, i) => i)} key={(i) => `c-${i}`}>
              {() => (
                <Col span={colSpan()}>
                  <View style={boxStyle}>
                    <Text style={{ color: "#ffffff", fontSize: 14 }}>Column</Text>
                  </View>
                </Col>
              )}
            </Each>
          </Row>

          <View
            style={{
              paddingVertical: 8,
              paddingHorizontal: 16,
              backgroundColor: token().colorFillAlter,
              borderRadius: 6,
            }}
          >
            <Text style={{ color: token().colorText, fontSize: 13, fontFamily: "monospace" }}>
              {rowCode()}
            </Text>
          </View>
          <View
            style={{
              paddingVertical: 8,
              paddingHorizontal: 16,
              backgroundColor: token().colorFillAlter,
              borderRadius: 6,
            }}
          >
            <Text style={{ color: token().colorText, fontSize: 13, fontFamily: "monospace" }}>
              {rowCodeSingle()}
            </Text>
          </View>
        </View>
      );
    },
  },
  {
    id: "grid-demo-useBreakpoint",
    title: { zh: "useBreakpoint Hook", en: "useBreakpoint Hook" },
    description: {
      zh: "使用 `useBreakpoint` Hook 实现个性化布局，其中 `xs` 仅当满足最小宽度时生效。",
      en: "Use the `useBreakpoint` hook to build personalized layouts. `xs` only takes effect when the screen matches the minimum width.",
    },
    code: `import { computed, Text, View } from "nsh";
import { Tag, useBreakpoint } from "nui";

const screens = useBreakpoint();
const screenKeys = computed(() =>
  Object.entries(screens() ?? {}).filter((entry) => Boolean(entry[1])),
);

<View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
  <Text>Current break point:</Text>
  <Each of={screenKeys()} key={(item) => item[0]}>
    {(item) => <Tag color="blue">{item()[0]}</Tag>}
  </Each>
</View>`,
    render: () => {
      const { token } = useToken();
      const screens = useBreakpoint();
      const screenKeys = computed(() =>
        Object.entries(screens() ?? {}).filter((entry) => Boolean(entry[1])),
      );
      return (
        <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <Text style={{ color: token().colorText, fontSize: token().fontSize }}>
            Current break point:
          </Text>
          <Each of={screenKeys()} key={(item) => item[0]}>
            {(item) => <Tag color="blue">{item()[0]}</Tag>}
          </Each>
        </View>
      );
    },
  },
];
