import { Text, View } from "nsh";
import {
  Button,
  Card,
  Col,
  Flex,
  Icon,
  Row,
  Statistic,
  StatisticTimer,
  useToken,
  type StatisticProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

export const STATISTIC_DEMOS: DemoItemSpec[] = [
  {
    id: "statistic-demo-basic",
    title: { zh: "基本", en: "Basic" },
    description: { zh: "简单的展示。", en: "Simplest Usage." },
    code: `import { Button, Col, Row, Statistic } from "nui";

<Row gutter={[16, 16]}>
  <Col span={12}>
    <Statistic title="Active Users" value={112893} />
  </Col>
  <Col span={12}>
    <Statistic title="Account Balance (CNY)" value={112893} precision={2} />
    <Button style={{ marginTop: 16 }} type="primary">Recharge</Button>
  </Col>
  <Col span={12}>
    <Statistic title="Active Users" value={112893} loading />
  </Col>
</Row>`,
    render: () => (
      <Row gutter={[16, 16]}>
        <Col span={12}>
          <Statistic title="Active Users" value={112893} />
        </Col>
        <Col span={12}>
          <Statistic title="Account Balance (CNY)" value={112893} precision={2} />
          <Button style={{ marginTop: 16 }} type="primary">
            Recharge
          </Button>
        </Col>
        <Col span={12}>
          <Statistic title="Active Users" value={112893} loading />
        </Col>
      </Row>
    ),
  },
  {
    id: "statistic-demo-unit",
    title: { zh: "单位", en: "Unit" },
    description: {
      zh: "通过前缀和后缀添加单位。",
      en: "Add unit through `prefix` and `suffix`.",
    },
    code: `import { Col, Icon, Row, Statistic } from "nui";

<Row gutter={16}>
  <Col span={12}>
    <Statistic title="Feedback" value={1128} prefix={<Icon name="like" size={20} />} />
  </Col>
  <Col span={12}>
    <Statistic title="Unmerged" value={93} suffix="/ 100" />
  </Col>
</Row>`,
    render: () => (
      <Row gutter={16}>
        <Col span={12}>
          <Statistic title="Feedback" value={1128} prefix={<Icon name="like" size={20} />} />
        </Col>
        <Col span={12}>
          <Statistic title="Unmerged" value={93} suffix="/ 100" />
        </Col>
      </Row>
    ),
  },
  {
    id: "statistic-demo-card",
    title: { zh: "在卡片中使用", en: "In Card" },
    description: {
      zh: "在卡片中展示统计数值。",
      en: "Display statistic data in Card.",
    },
    code: `import { View } from "nsh";
import { Card, Col, Icon, Row, Statistic, useToken } from "nui";

const { token } = useToken();

<View style={{ padding: 16, backgroundColor: token().colorBgLayout, borderRadius: 8 }}>
  <Row gutter={16}>
    <Col span={12}>
      <Card variant="borderless">
        <Statistic
          title="Active"
          value={11.28}
          precision={2}
          valueStyle={{ color: "#3f8600" }}
          prefix={<Icon name="arrow-up" size={18} color="#3f8600" />}
          suffix="%"
        />
      </Card>
    </Col>
    <Col span={12}>
      <Card variant="borderless">
        <Statistic
          title="Idle"
          value={9.3}
          precision={2}
          valueStyle={{ color: "#cf1322" }}
          prefix={<Icon name="arrow-down" size={18} color="#cf1322" />}
          suffix="%"
        />
      </Card>
    </Col>
  </Row>
</View>`,
    render: () => {
      const { token } = useToken();
      return (
        <View
          style={{
            padding: 16,
            backgroundColor: token().colorBgLayout,
            borderRadius: token().borderRadiusLG,
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Card variant="borderless">
                <Statistic
                  title="Active"
                  value={11.28}
                  precision={2}
                  valueStyle={{ color: "#3f8600" }}
                  prefix={<Icon name="arrow-up" size={18} color="#3f8600" />}
                  suffix="%"
                />
              </Card>
            </Col>
            <Col span={12}>
              <Card variant="borderless">
                <Statistic
                  title="Idle"
                  value={9.3}
                  precision={2}
                  valueStyle={{ color: "#cf1322" }}
                  prefix={<Icon name="arrow-down" size={18} color="#cf1322" />}
                  suffix="%"
                />
              </Card>
            </Col>
          </Row>
        </View>
      );
    },
  },
  {
    id: "statistic-demo-timer",
    title: { zh: "计时器", en: "Timer" },
    description: { zh: "计时器组件。", en: "Timer component." },
    span: 2,
    code: `import { Col, Row, StatisticTimer } from "nui";

const deadline = Date.now() + 1000 * 60 * 60 * 24 * 2 + 1000 * 30;
const before = Date.now() - 1000 * 60 * 60 * 24 * 2 + 1000 * 30;
const tenSecondsLater = Date.now() + 10 * 1000;

<Row gutter={[16, 24]}>
  <Col span={12}>
    <StatisticTimer type="countdown" value={deadline} onFinish={() => console.log("finished!")} />
  </Col>
  <Col span={12}>
    <StatisticTimer type="countdown" title="Milliseconds" value={deadline} format="HH:mm:ss:SSS" />
  </Col>
  <Col span={12}>
    <StatisticTimer type="countdown" title="Countdown" value={tenSecondsLater} onChange={onChange} />
  </Col>
  <Col span={12}>
    <StatisticTimer type="countup" title="Countup" value={before} onChange={onChange} />
  </Col>
  <Col span={24}>
    <StatisticTimer type="countdown" title="Day Level (Countdown)" value={deadline} format="D 天 H 时 m 分 s 秒" />
  </Col>
  <Col span={24}>
    <StatisticTimer type="countup" title="Day Level (Countup)" value={before} format="D 天 H 时 m 分 s 秒" />
  </Col>
</Row>`,
    render: () => {
      const deadline = Date.now() + 1000 * 60 * 60 * 24 * 2 + 1000 * 30;
      const before = Date.now() - 1000 * 60 * 60 * 24 * 2 + 1000 * 30;
      const tenSecondsLater = Date.now() + 10 * 1000;
      const onFinish = () => {
        console.log("finished!");
      };
      const onChange = (val: number) => {
        if (4.95 * 1000 < val && val < 5 * 1000) {
          console.log("changed!");
        }
      };
      return (
        <Row gutter={[16, 24]}>
          <Col span={12}>
            <StatisticTimer type="countdown" value={deadline} onFinish={onFinish} />
          </Col>
          <Col span={12}>
            <StatisticTimer type="countdown" title="Milliseconds" value={deadline} format="HH:mm:ss:SSS" />
          </Col>
          <Col span={12}>
            <StatisticTimer type="countdown" title="Countdown" value={tenSecondsLater} onChange={onChange} />
          </Col>
          <Col span={12}>
            <StatisticTimer type="countup" title="Countup" value={before} onChange={onChange} />
          </Col>
          <Col span={24}>
            <StatisticTimer
              type="countdown"
              title="Day Level (Countdown)"
              value={deadline}
              format="D 天 H 时 m 分 s 秒"
            />
          </Col>
          <Col span={24}>
            <StatisticTimer
              type="countup"
              title="Day Level (Countup)"
              value={before}
              format="D 天 H 时 m 分 s 秒"
            />
          </Col>
        </Row>
      );
    },
  },
  {
    id: "statistic-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Statistic 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of the Statistic by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Text } from "nsh";
import { Flex, Icon, Statistic, type StatisticProps } from "nui";

const classes: StatisticProps["classes"] = { root: "custom-statistic-root" };
const rootStyle = {
  borderWidth: 2,
  borderStyle: "dashed" as const,
  borderColor: "#ccc",
  padding: 16,
  borderRadius: 8,
};

const styleFn: StatisticProps["styles"] = ({ props }) => {
  const numValue = Number(props.value ?? 0);
  const isNegative = Number.isFinite(numValue) && numValue < 0;
  return isNegative
    ? { root: rootStyle, content: { borderRadius: 4 } }
    : { root: rootStyle };
};

<Flex vertical gap={16}>
  <Statistic
    value={93241}
    title={<Text style={{ color: "#1890ff", fontWeight: "600" }}>Monthly Active Users</Text>}
    valueStyle={{ fontSize: 24 }}
    classes={classes}
    styles={{ root: rootStyle }}
    prefix={<Icon name="arrow-up" size={20} />}
    suffix="users"
  />
  <Statistic
    value={-18.7}
    title={<Text style={{ color: "#ff4d4f" }}>Yearly Loss</Text>}
    precision={1}
    valueStyle={{ color: "#ff7875" }}
    classes={classes}
    styles={styleFn}
    prefix={<Icon name="arrow-down" size={20} color="#ff7875" />}
    suffix="%"
  />
</Flex>`,
    render: () => {
      const classes: StatisticProps["classes"] = {
        root: "custom-statistic-root",
      };
      const rootStyle = {
        borderWidth: 2,
        borderStyle: "dashed" as const,
        borderColor: "#ccc",
        padding: 16,
        borderRadius: 8,
      };
      const styleFn: StatisticProps["styles"] = ({ props }) => {
        const numValue = Number(props.value ?? 0);
        const isNegative = Number.isFinite(numValue) && numValue < 0;
        if (isNegative) {
          return {
            root: rootStyle,
            content: { borderRadius: 4 },
          };
        }
        return { root: rootStyle };
      };
      return (
        <Flex vertical gap={16}>
          <Statistic
            value={93241}
            title={<Text style={{ color: "#1890ff", fontWeight: "600" }}>Monthly Active Users</Text>}
            valueStyle={{ fontSize: 24 }}
            classes={classes}
            styles={{ root: rootStyle }}
            prefix={<Icon name="arrow-up" size={20} />}
            suffix="users"
          />
          <Statistic
            value={-18.7}
            title={<Text style={{ color: "#ff4d4f" }}>Yearly Loss</Text>}
            precision={1}
            valueStyle={{ color: "#ff7875" }}
            classes={classes}
            styles={styleFn}
            prefix={<Icon name="arrow-down" size={20} color="#ff7875" />}
            suffix="%"
          />
        </Flex>
      );
    },
  },
];
