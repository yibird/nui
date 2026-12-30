import { computed, Image, signal, Text, View } from "nsh";
import {
  Avatar,
  Button,
  Card,
  Col,
  encodeSvgUri,
  Flex,
  Icon,
  Row,
  Space,
  Switch,
  useToken,
  type CardProps,
  type CardTabListType,
} from "nui";
import type { DemoItemSpec } from "../../types";

function makePortraitUri(bg: string, hair: string, skin: string, shirt: string): string {
  return encodeSvgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${bg}"/><circle cx="32" cy="56" r="18" fill="${shirt}"/><circle cx="32" cy="28" r="13" fill="${skin}"/><path d="M19 27c0-9 5.5-15 13-15s13 6 13 15c-2.5-4-6-6-13-6s-10.5 2-13 6z" fill="${hair}"/><circle cx="27" cy="29" r="1.8" fill="#1f2937"/><circle cx="37" cy="29" r="1.8" fill="#1f2937"/><path d="M28 34c1.3 1.4 2.7 2 4 2s2.7-.6 4-2" fill="none" stroke="#92400e" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  );
}

const AVATAR_1 = makePortraitUri("#e0f2fe", "#334155", "#fde68a", "#0284c7");
const AVATAR_2 = makePortraitUri("#fce7f3", "#7c2d12", "#fed7aa", "#db2777");
const AVATAR_8 = makePortraitUri("#dcfce7", "#1e293b", "#fde68a", "#16a34a");

const STREET_COVER_URI = encodeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="55%" stop-color="#fb923c"/><stop offset="100%" stop-color="#7c2d12"/></linearGradient></defs><rect width="240" height="280" fill="url(#sky)"/><circle cx="170" cy="78" r="28" fill="#fef3c7" opacity="0.9"/><rect x="0" y="138" width="76" height="142" fill="#431407"/><rect x="86" y="112" width="66" height="168" fill="#78350f"/><rect x="160" y="148" width="80" height="132" fill="#292524"/><rect x="16" y="160" width="14" height="20" fill="#fde68a" opacity="0.8"/><rect x="44" y="160" width="14" height="20" fill="#fde68a" opacity="0.65"/><rect x="16" y="196" width="14" height="20" fill="#fed7aa" opacity="0.7"/><rect x="102" y="134" width="14" height="20" fill="#fef3c7" opacity="0.85"/><rect x="124" y="134" width="14" height="20" fill="#fde68a" opacity="0.7"/><rect x="102" y="170" width="36" height="28" rx="18" fill="#fb923c" opacity="0.45"/><path d="M0 248l120-26 120 26v32H0z" fill="#1c1917"/><path d="M88 280l32-58 32 58z" fill="#f59e0b" opacity="0.22"/></svg>`,
);

const ABSTRACT_COVER_URI = encodeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 180"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#6366f1"/></linearGradient><linearGradient id="m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.7"/><stop offset="100%" stop-color="#0284c7" stop-opacity="0.4"/></linearGradient></defs><rect width="300" height="180" fill="url(#bg)"/><circle cx="232" cy="48" r="24" fill="#fef9c3" opacity="0.88"/><path d="M0 142l78-68 66 56 54-42 102 68v24H0z" fill="url(#m1)"/><path d="M0 180l104-64 78 46 60-36 58 54z" fill="#1e3a8a" opacity="0.45"/><circle cx="72" cy="42" r="10" fill="#ffffff" opacity="0.3"/><rect x="52" y="42" width="46" height="10" rx="5" fill="#ffffff" opacity="0.3"/></svg>`,
);

const TAB_LIST_1: CardTabListType[] = [
  { key: "tab1", tab: "tab1" },
  { key: "tab2", tab: "tab2" },
];

const CONTENT_LIST_1: Record<string, string> = {
  tab1: "content1",
  tab2: "content2",
};

const TAB_LIST_NO_TITLE: CardTabListType[] = [
  { key: "article", label: "article" },
  { key: "app", label: "app" },
  { key: "project", label: "project" },
];

const CONTENT_LIST_NO_TITLE: Record<string, string> = {
  article: "article content",
  app: "app content",
  project: "project content",
};

const GRID_ITEMS = [0, 1, 2, 3, 4, 5, 6];

function MoreLink() {
  const { token } = useToken();
  return (
    <View role="link" style={{ cursor: "pointer" }}>
      <Text style={{ color: token().colorLink, fontSize: token().fontSize }}>More</Text>
    </View>
  );
}

export const CARD_DEMOS: DemoItemSpec[] = [
  {
    id: "card-demo-basic",
    title: {
      zh: "典型卡片",
      en: "Basic card",
    },
    description: {
      zh: "包含标题、内容、操作区域。",
      en: "A basic card containing a title, content and an extra corner content. Supports two sizes: `default` and `small`.",
    },
    code: `import { Text } from "nsh";
import { Card, Space } from "nui";

<Space vertical size={16}>
  <Card title="Default size card" extra={<Text>More</Text>} style={{ width: 300 }}>
    <Text>Card content</Text>
    <Text>Card content</Text>
    <Text>Card content</Text>
  </Card>
  <Card size="small" title="Small size card" extra={<Text>More</Text>} style={{ width: 300 }}>
    <Text>Card content</Text>
    <Text>Card content</Text>
    <Text>Card content</Text>
  </Card>
</Space>`,
    render: () => (
      <Space vertical size={16}>
        <Card title="Default size card" extra={<MoreLink />} style={{ width: 300 }}>
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 14 }}>Card content</Text>
            <Text style={{ fontSize: 14 }}>Card content</Text>
            <Text style={{ fontSize: 14 }}>Card content</Text>
          </View>
        </Card>
        <Card size="small" title="Small size card" extra={<MoreLink />} style={{ width: 300 }}>
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 14 }}>Card content</Text>
            <Text style={{ fontSize: 14 }}>Card content</Text>
            <Text style={{ fontSize: 14 }}>Card content</Text>
          </View>
        </Card>
      </Space>
    ),
  },
  {
    id: "card-demo-border-less",
    title: {
      zh: "无边框",
      en: "No border",
    },
    description: {
      zh: "在灰色背景上使用无边框的卡片。",
      en: "A borderless card on a gray background.",
    },
    code: `import { Text, View } from "nsh";
import { Card } from "nui";

<View style={{ width: "100%", padding: 30, backgroundColor: "rgb(240, 242, 245)" }}>
  <Card title="Card title" variant="borderless" style={{ width: 300 }}>
    <Text>Card content</Text>
    <Text>Card content</Text>
    <Text>Card content</Text>
  </Card>
</View>`,
    render: () => (
      <View style={{ width: "100%", padding: 30, backgroundColor: "rgb(240, 242, 245)" }}>
        <Card title="Card title" variant="borderless" style={{ width: 300 }}>
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 14 }}>Card content</Text>
            <Text style={{ fontSize: 14 }}>Card content</Text>
            <Text style={{ fontSize: 14 }}>Card content</Text>
          </View>
        </Card>
      </View>
    ),
  },
  {
    id: "card-demo-simple",
    title: {
      zh: "简洁卡片",
      en: "Simple card",
    },
    description: {
      zh: "只包含内容区域。",
      en: "A simple card only containing a content area.",
    },
    code: `import { Text, View } from "nsh";
import { Card } from "nui";

<Card style={{ width: 300 }}>
  <View style={{ gap: 4 }}>
    <Text>Card content</Text>
    <Text>Card content</Text>
    <Text>Card content</Text>
  </View>
</Card>`,
    render: () => (
      <Card style={{ width: 300 }}>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 14 }}>Card content</Text>
          <Text style={{ fontSize: 14 }}>Card content</Text>
          <Text style={{ fontSize: 14 }}>Card content</Text>
        </View>
      </Card>
    ),
  },
  {
    id: "card-demo-flexible-content",
    title: {
      zh: "更灵活的内容展示",
      en: "Customized content",
    },
    description: {
      zh: "可以利用 `a-card-meta` 支持更灵活的内容。",
      en: "You can use `a-card-meta` to support more flexible content.",
    },
    code: `import { Image } from "nsh";
import { Card } from "nui";

<Card
  hoverable
  variant="borderless"
  style={{ width: 240 }}
  cover={<Image src={streetCoverUri} accessibilityLabel="example" style={{ width: 240, height: 280, objectFit: "cover" }} />}
>
  <Card.Meta title="Europe Street beat" description="www.instagram.com" />
</Card>`,
    render: () => (
      <Card
        hoverable
        variant="borderless"
        style={{ width: 240 }}
        cover={
          <Image
            src={STREET_COVER_URI}
            accessibilityLabel="example"
            style={{ width: 240, height: 280, objectFit: "cover" }}
          />
        }
      >
        <Card.Meta title="Europe Street beat" description="www.instagram.com" />
      </Card>
    ),
  },
  {
    id: "card-demo-in-column",
    title: {
      zh: "栅格卡片",
      en: "Card in column",
    },
    description: {
      zh: "在系统概览页面常常和栅格进行配合。",
      en: "Cards usually cooperate with grid column layout in overview page.",
    },
    span: 2,
    code: `import { View } from "nsh";
import { Card, Col, Row } from "nui";

<View style={{ width: "100%", padding: 30, backgroundColor: "rgb(240, 242, 245)" }}>
  <Row gutter={16}>
    <Col span={8}>
      <Card title="Card title" variant="borderless">Card content</Card>
    </Col>
    <Col span={8}>
      <Card title="Card title" variant="borderless">Card content</Card>
    </Col>
    <Col span={8}>
      <Card title="Card title" variant="borderless">Card content</Card>
    </Col>
  </Row>
</View>`,
    render: () => (
      <View style={{ width: "100%", padding: 30, backgroundColor: "rgb(240, 242, 245)" }}>
        <Row gutter={16}>
          <Col span={8}>
            <Card title="Card title" variant="borderless">
              Card content
            </Card>
          </Col>
          <Col span={8}>
            <Card title="Card title" variant="borderless">
              Card content
            </Card>
          </Col>
          <Col span={8}>
            <Card title="Card title" variant="borderless">
              Card content
            </Card>
          </Col>
        </Row>
      </View>
    ),
  },
  {
    id: "card-demo-loading",
    title: {
      zh: "预加载的卡片",
      en: "Loading card",
    },
    description: {
      zh: "数据读入前会有文本块样式。",
      en: "Shows a loading indicator while the contents of the card is being fetched.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Avatar, Card, Flex, Icon, Switch } from "nui";

const loading = signal(true);

<Flex gap="medium" align="start" vertical>
  <Switch checked={!loading()} onChange={(checked) => loading.set(!checked)} />
  <Card
    loading={loading()}
    style={{ minWidth: 300 }}
    actions={[
      <Icon name="edit" />,
      <Icon name="setting" />,
      <Icon name="ellipsis" />,
    ]}
  >
    <Card.Meta
      avatar={<Avatar src={avatar1} />}
      title="Card title"
      description={
        <View style={{ gap: 2 }}>
          <Text>This is the description</Text>
          <Text>This is the description</Text>
        </View>
      }
    />
  </Card>
</Flex>`,
    render: () => {
      const loading = signal(true);
      const { token } = useToken();
      return (
        <Flex gap="medium" align="start" vertical>
          <Switch
            accessibilityLabel="Show card content"
            checked={!loading()}
            onChange={(checked) => loading.set(!checked)}
          />
          <Card
            loading={loading()}
            style={{ width: "100%", minWidth: 300 }}
            actions={[
              <Icon name="edit" />,
              <Icon name="setting" />,
              <Icon name="ellipsis" />,
            ]}
          >
            <Card.Meta
              title="Card title"
              avatar={<Avatar src={AVATAR_1} alt="Avatar 1" />}
              description={
                <View style={{ gap: 2 }}>
                  <Text style={{ fontSize: token().fontSize, color: token().colorTextDescription }}>
                    This is the description
                  </Text>
                  <Text style={{ fontSize: token().fontSize, color: token().colorTextDescription }}>
                    This is the description
                  </Text>
                </View>
              }
            />
          </Card>
          <Card
            loading={loading()}
            style={{ width: "100%", minWidth: 300 }}
            actions={[
              <Icon name="edit" />,
              <Icon name="setting" />,
              <Icon name="ellipsis" />,
            ]}
          >
            <Card.Meta
              title="Card title"
              avatar={<Avatar src={AVATAR_2} alt="Avatar 2" />}
              description={
                <View style={{ gap: 2 }}>
                  <Text style={{ fontSize: token().fontSize, color: token().colorTextDescription }}>
                    This is the description
                  </Text>
                  <Text style={{ fontSize: token().fontSize, color: token().colorTextDescription }}>
                    This is the description
                  </Text>
                </View>
              }
            />
          </Card>
        </Flex>
      );
    },
  },
  {
    id: "card-demo-grid-card",
    title: {
      zh: "网格型内嵌卡片",
      en: "Grid card",
    },
    description: {
      zh: "一种常见的卡片内容区隔模式。",
      en: "Grid style card content.",
    },
    span: 2,
    code: `import { Card } from "nui";

const gridStyle = { width: "25%", alignItems: "center" as const };

<Card title="Card Title">
  <Card.Grid style={gridStyle}>Content</Card.Grid>
  <Card.Grid hoverable={false} style={gridStyle}>Content</Card.Grid>
  <Card.Grid style={gridStyle}>Content</Card.Grid>
  <Card.Grid style={gridStyle}>Content</Card.Grid>
  <Card.Grid style={gridStyle}>Content</Card.Grid>
  <Card.Grid style={gridStyle}>Content</Card.Grid>
  <Card.Grid style={gridStyle}>Content</Card.Grid>
</Card>`,
    render: () => {
      const gridStyle = {
        width: "25%" as const,
        alignItems: "center" as const,
      };
      return (
        <Card title="Card Title">
          <Each of={GRID_ITEMS} key={(i) => String(i)}>
            {(idx) => (
              <Card.Grid hoverable={idx() !== 1} style={gridStyle}>
                Content
              </Card.Grid>
            )}
          </Each>
        </Card>
      );
    },
  },
  {
    id: "card-demo-inner",
    title: {
      zh: "内部卡片",
      en: "Inner card",
    },
    description: {
      zh: "可以放在普通卡片内部，展示多层级结构的信息。",
      en: "It can be placed inside the ordinary card to display the information of the multilevel structure.",
    },
    span: 2,
    code: `import { Card } from "nui";

<Card title="Card title">
  <Card type="inner" title="Inner Card title" extra={<MoreLink />}>
    Inner Card content
  </Card>
  <Card style={{ marginTop: 16 }} type="inner" title="Inner Card title" extra={<MoreLink />}>
    Inner Card content
  </Card>
</Card>`,
    render: () => (
      <Card title="Card title">
        <Card type="inner" title="Inner Card title" extra={<MoreLink />}>
          Inner Card content
        </Card>
        <Card style={{ marginTop: 16 }} type="inner" title="Inner Card title" extra={<MoreLink />}>
          Inner Card content
        </Card>
      </Card>
    ),
  },
  {
    id: "card-demo-tabs",
    title: {
      zh: "带页签的卡片",
      en: "With tabs",
    },
    description: {
      zh: "可承载更多内容。",
      en: "More content can be hosted.",
    },
    span: 2,
    code: `import { computed, signal, Text, View } from "nsh";
import { Card } from "nui";

const activeTabKey1 = signal("tab1");
const activeTabKey2 = signal("app");

<View style={{ gap: 16 }}>
  <Card
    style={{ width: "100%" }}
    title="Card title"
    extra={<MoreLink />}
    tabList={TAB_LIST_1}
    activeTabKey={activeTabKey1()}
    onTabChange={(key) => activeTabKey1.set(key)}
  >
    <Text>{CONTENT_LIST_1[activeTabKey1()]}</Text>
  </Card>
  <Card
    style={{ width: "100%" }}
    tabList={TAB_LIST_NO_TITLE}
    activeTabKey={activeTabKey2()}
    tabBarExtraContent={<MoreLink />}
    onTabChange={(key) => activeTabKey2.set(key)}
  >
    <Text>{CONTENT_LIST_NO_TITLE[activeTabKey2()]}</Text>
  </Card>
</View>`,
    render: () => {
      const activeTabKey1 = signal("tab1");
      const activeTabKey2 = signal("app");
      const content1 = computed(() => CONTENT_LIST_1[activeTabKey1()] ?? "");
      const content2 = computed(() => CONTENT_LIST_NO_TITLE[activeTabKey2()] ?? "");
      return (
        <View style={{ gap: 16, width: "100%" }}>
          <Card
            style={{ width: "100%" }}
            title="Card title"
            extra={<MoreLink />}
            tabList={TAB_LIST_1}
            activeTabKey={activeTabKey1()}
            onTabChange={(key) => activeTabKey1.set(key)}
          >
            <Text style={{ fontSize: 14 }}>{content1()}</Text>
          </Card>
          <Card
            style={{ width: "100%" }}
            tabList={TAB_LIST_NO_TITLE}
            activeTabKey={activeTabKey2()}
            tabBarExtraContent={<MoreLink />}
            onTabChange={(key) => activeTabKey2.set(key)}
          >
            <Text style={{ fontSize: 14 }}>{content2()}</Text>
          </Card>
        </View>
      );
    },
  },
  {
    id: "card-demo-meta",
    title: {
      zh: "支持更多内容配置",
      en: "Support more content configuration",
    },
    description: {
      zh: "一种支持封面、头像、标题和描述信息的卡片。",
      en: "A Card that supports `cover`, `avatar`, `title` and `description`.",
    },
    code: `import { Image } from "nsh";
import { Avatar, Card, Icon } from "nui";

<Card
  style={{ width: 300 }}
  cover={<Image src={abstractCoverUri} accessibilityLabel="example" style={{ width: 300, height: 180, objectFit: "cover" }} />}
  actions={[
    <Icon name="setting" />,
    <Icon name="edit" />,
    <Icon name="ellipsis" />,
  ]}
>
  <Card.Meta
    avatar={<Avatar src={avatar8} />}
    title="Card title"
    description="This is the description"
  />
</Card>`,
    render: () => (
      <Card
        style={{ width: 300 }}
        cover={
          <Image
            src={ABSTRACT_COVER_URI}
            accessibilityLabel="example"
            style={{ width: 300, height: 180, objectFit: "cover" }}
          />
        }
        actions={[
          <Icon name="setting" />,
          <Icon name="edit" />,
          <Icon name="ellipsis" />,
        ]}
      >
        <Card.Meta
          avatar={<Avatar src={AVATAR_8} alt="Avatar 8" />}
          title="Card title"
          description="This is the description"
        />
      </Card>
    ),
  },
  {
    id: "card-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Card 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Card by passing objects/functions through `classes` and `styles`.",
    },
    span: 2,
    code: `import { Avatar, Button, Card, Flex, Icon, type CardProps } from "nui";

const stylesCard: CardProps["styles"] = {
  root: { width: 300, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", borderRadius: 8 },
  header: { borderBottomWidth: 0, paddingBottom: 8 },
  body: { paddingTop: 0 },
};

const stylesCardFn: CardProps["styles"] = ({ props }) =>
  props.variant !== "borderless"
    ? {
        root: { width: 300, borderColor: "#696FC7", boxShadow: "0 2px 8px #A7AAE1", borderRadius: 8 },
        header: { borderBottomWidth: 0, paddingBottom: 8 },
        body: { paddingTop: 0 },
      }
    : {};

<Flex gap="medium" wrap>
  <Card title="Object Card" variant="borderless" styles={stylesCard} extra={<Button type="link">More</Button>}>
    <Card.Meta avatar={<Avatar src={avatar1} />} title="Object Card Meta title" description="This is the description" />
  </Card>
  <Card title="Function Card" styles={stylesCardFn} extra={<Button type="link">More</Button>}>
    <Card.Meta avatar={<Avatar src={avatar1} />} title="Function Card Meta title" description="This is the description" />
  </Card>
</Flex>`,
    render: () => {
      const { token } = useToken();
      const classes = {
        root: "custom-card-root",
        header: "custom-card-header",
        body: "custom-card-body",
      };
      const stylesCard: CardProps["styles"] = {
        root: {
          width: 300,
          backgroundColor: token().colorBgContainer,
          borderRadius: 8,
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        },
        header: {
          borderBottomWidth: 0,
          paddingBottom: 8,
        },
        body: {
          paddingTop: 0,
        },
      };
      const stylesCardFn: CardProps["styles"] = ({ props }) => {
        if (props.variant !== "borderless") {
          return {
            root: {
              width: 300,
              backgroundColor: token().colorBgContainer,
              borderColor: "#696FC7",
              boxShadow: "0 2px 8px #A7AAE1",
              borderRadius: 8,
            },
            header: {
              borderBottomWidth: 0,
              paddingBottom: 8,
            },
            body: {
              paddingTop: 0,
            },
          };
        }
        return {};
      };

      return (
        <Flex gap="medium" wrap>
          <Card
            title={<Text style={{ fontSize: 16, fontWeight: "500", color: token().colorTextHeading }}>Object Card</Text>}
            classes={classes}
            styles={stylesCard}
            variant="borderless"
            extra={<Button type="link">More</Button>}
            actions={[
              <Icon name="heart" color="#ff6b6b" />,
              <Icon name="share-alt" color="#4ecdc4" />,
              <Icon name="edit" color="#45b7d1" />,
            ]}
          >
            <Card.Meta
              title="Object Card Meta title"
              description="This is the description"
              avatar={<Avatar src={AVATAR_1} alt="Avatar 1" />}
            />
          </Card>
          <Card
            title={<Text style={{ fontSize: 16, fontWeight: "500", color: "#A7AAE1" }}>Function Card</Text>}
            classes={classes}
            styles={stylesCardFn}
            extra={
              <Button type="link">
                <Text style={{ color: "#A7AAE1", fontSize: token().fontSize }}>More</Text>
              </Button>
            }
            actions={[
              <Icon name="heart" color="#ff6b6b" />,
              <Icon name="share-alt" color="#4ecdc4" />,
              <Icon name="edit" color="#45b7d1" />,
            ]}
          >
            <Card.Meta
              title={<Text style={{ fontSize: 16, fontWeight: "600", color: "#A7AAE1" }}>Function Card Meta title</Text>}
              description={<Text style={{ fontSize: token().fontSize, color: "#A7AAE1" }}>This is the description</Text>}
              avatar={<Avatar src={AVATAR_1} alt="Avatar 1" />}
            />
          </Card>
        </Flex>
      );
    },
  },
];
