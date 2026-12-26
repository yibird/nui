import { mount, Scroll, signal, Text, View } from "nsh";
import {
  App,
  BackTop,
  Button,
  Col,
  ConfigProvider,
  Divider,
  enUS,
  Flex,
  FloatButton,
  FloatButtonGroup,
  Layout,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  LayoutSider,
  Masonry,
  Row,
  Space,
  SpaceAddon,
  SpaceCompact,
  Splitter,
  SplitterPanel,
  Typography,
  TypographyLink,
  TypographyParagraph,
  TypographyText,
  TypographyTitle,
} from "nui";

function GeneralLayoutFixture() {
  const btnClicks = signal(0);
  const floatClicks = signal(0);
  const floatGroupClicks = signal(0);
  const floatGroupOpen = signal(false);
  const backTopClicks = signal(0);
  const scrollTopVal = signal(0);

  const copiedCount = signal(0);
  const editableVal = signal("Editable Hello");
  const ellipsisExpanded = signal(false);

  const siderCollapsed = signal(false);
  const siderCollapseType = signal("none");
  const masonryLayoutCount = signal(0);
  const masonryCols = signal("");
  const compactClicks = signal(0);

  return (
    <ConfigProvider locale={enUS}>
      <App>
        <Scroll testID="root-scroll" style={{ flex: 1, backgroundColor: "#ffffff" }}>
          <View style={{ padding: 16, gap: 16, paddingBottom: 140 }}>
            {/* 1. Button */}
            <View testID="section-button" style={{ gap: 8 }}>
              <Text style={{ fontWeight: 600 }}>Button Section</Text>
              <Flex gap={8} align="center" wrap>
                <Button
                  testID="btn-primary"
                  type="primary"
                  onClick={() => btnClicks.update((n) => n + 1)}
                >
                  Primary Action
                </Button>
                <Button
                  testID="btn-disabled"
                  disabled
                  onClick={() => btnClicks.update((n) => n + 100)}
                >
                  Disabled Action
                </Button>
                <Button
                  testID="btn-loading"
                  loading
                  onClick={() => btnClicks.update((n) => n + 100)}
                >
                  Loading Action
                </Button>
                <Button testID="btn-danger" color="danger" variant="filled">
                  Danger Filled
                </Button>
                <Button testID="btn-round" shape="round" type="dashed">
                  Round Dashed
                </Button>
                <Text testID="btn-count">{`btn-clicks:${btnClicks()}`}</Text>
              </Flex>
            </View>

            {/* 2. FloatButton / FloatButtonGroup / BackTop controls */}
            <View testID="section-float" style={{ gap: 8 }}>
              <Text style={{ fontWeight: 600 }}>FloatButton Section</Text>
              <Flex gap={8} align="center" wrap>
                <Button
                  testID="btn-scroll-down"
                  onClick={() => scrollTopVal.set(350)}
                >
                  Simulate Scroll Down
                </Button>
                <Button
                  testID="btn-scroll-reset"
                  onClick={() => scrollTopVal.set(0)}
                >
                  Simulate Scroll Top
                </Button>
                <Text testID="float-count">{`float-clicks:${floatClicks()}`}</Text>
                <Text testID="float-group-count">{`float-group-clicks:${floatGroupClicks()}`}</Text>
                <Text testID="float-group-state">{`float-group-open:${String(floatGroupOpen())}`}</Text>
                <Text testID="backtop-count">{`backtop-clicks:${backTopClicks()}`}</Text>
              </Flex>
            </View>

            {/* 3. Typography */}
            <View testID="section-typography" style={{ gap: 6 }}>
              <Typography testID="typo-root">
                <TypographyTitle level={4} testID="typo-title">
                  Wave One Title
                </TypographyTitle>
                <TypographyText
                  testID="typo-copy"
                  copyable={{
                    text: "nui-copied-text",
                    onCopy: () => copiedCount.update((n) => n + 1),
                    icon: [
                      <Text>CopyNow</Text>,
                      <Text>CopiedDone</Text>,
                    ],
                  }}
                >
                  Copyable source text
                </TypographyText>
                <View testID="typo-edit-wrap">
                  <TypographyText
                    testID="typo-edit"
                    editable={{
                      text: editableVal(),
                      icon: <Text>EditNow</Text>,
                      enterIcon: <Text>CommitEdit</Text>,
                      onChange: (next) => editableVal.set(next),
                    }}
                  >
                    {editableVal()}
                  </TypographyText>
                </View>
                <TypographyParagraph
                  testID="typo-ellipsis"
                  ellipsis={{
                    rows: 1,
                    expandable: "collapsible",
                    symbol: (exp) => (exp ? "CollapseBio" : "ExpandBio"),
                    onExpand: (_e, info) => ellipsisExpanded.set(info.expanded),
                  }}
                >
                  This is a long paragraph used to verify collapsible ellipsis toggling behavior in headless NSH tests.
                </TypographyParagraph>
                <TypographyLink testID="typo-link" href="https://nsh.dev">
                  Docs Link
                </TypographyLink>
                <Flex gap={12}>
                  <Text testID="typo-copied-count">{`copied:${copiedCount()}`}</Text>
                  <Text testID="typo-edited-val">{`edited:${editableVal()}`}</Text>
                  <Text testID="typo-expanded-val">{`expanded:${String(ellipsisExpanded())}`}</Text>
                </Flex>
              </Typography>
            </View>

            {/* 4. Divider */}
            <View testID="section-divider" style={{ gap: 4 }}>
              <Divider testID="divider-solid">Section Split</Divider>
              <Divider testID="divider-dashed" dashed titlePlacement="left">
                Dashed Left
              </Divider>
              <Flex align="center" gap={4}>
                <Text>Alpha</Text>
                <Divider testID="divider-vertical" orientation="vertical" />
                <Text>Beta</Text>
              </Flex>
            </View>

            {/* 5. Flex */}
            <Flex testID="flex-horizontal" gap={12} justify="space-between" align="center">
              <Text testID="flex-item-1">Flex One</Text>
              <Text testID="flex-item-2">Flex Two</Text>
            </Flex>
            <Flex testID="flex-vertical" vertical gap={6}>
              <Text testID="flex-v-1">Vert A</Text>
              <Text testID="flex-v-2">Vert B</Text>
            </Flex>

            {/* 6. Row / Col */}
            <View testID="section-grid" style={{ width: 600 }}>
              <Row testID="grid-row" gutter={16}>
                <Col testID="grid-col-a" span={12}>
                  <View style={{ backgroundColor: "#e6f4ff", padding: 6 }}>
                    <Text>Col A</Text>
                  </View>
                </Col>
                <Col testID="grid-col-b" span={12}>
                  <View style={{ backgroundColor: "#bae0ff", padding: 6 }}>
                    <Text>Col B</Text>
                  </View>
                </Col>
              </Row>
              <Row testID="grid-row-offset">
                <Col testID="grid-col-offset" span={12} offset={6}>
                  <View style={{ backgroundColor: "#f0f5ff", padding: 6 }}>
                    <Text>Col Offset</Text>
                  </View>
                </Col>
              </Row>
            </View>

            {/* 7. Layout / LayoutSider */}
            <View testID="section-layout" style={{ height: 150, borderWidth: 1, borderColor: "#d9d9d9" }}>
              <Layout testID="layout-root">
                <LayoutSider
                  testID="layout-sider"
                  collapsible
                  width={200}
                  collapsedWidth={80}
                  collapsed={siderCollapsed()}
                  onCollapse={(next, type) => {
                    siderCollapsed.set(next);
                    siderCollapseType.set(type);
                  }}
                  trigger={<Text>ToggleSider</Text>}
                >
                  <View style={{ padding: 8 }}>
                    <Text>Sider Body</Text>
                  </View>
                </LayoutSider>
                <Layout>
                  <LayoutHeader style={{ height: 36, paddingHorizontal: 12 }}>
                    <Text>App Header</Text>
                  </LayoutHeader>
                  <LayoutContent style={{ padding: 8 }}>
                    <Text testID="sider-state">
                      {`sider:${siderCollapsed() ? "collapsed" : "expanded"}:${siderCollapseType()}`}
                    </Text>
                  </LayoutContent>
                  <LayoutFooter style={{ paddingVertical: 6, paddingHorizontal: 12 }}>
                    <Text>App Footer</Text>
                  </LayoutFooter>
                </Layout>
              </Layout>
            </View>

            {/* 8. Masonry */}
            <View testID="section-masonry" style={{ width: 600 }}>
              <Masonry
                testID="masonry-root"
                columns={3}
                gutter={12}
                items={[
                  { key: "m1", height: 40, data: { label: "Card 1" } },
                  { key: "m2", height: 80, data: { label: "Card 2" } },
                  { key: "m3", height: 50, data: { label: "Card 3" } },
                  { key: "m4", height: 30, data: { label: "Card 4" } },
                ]}
                onLayoutChange={(info) => {
                  masonryLayoutCount.update((n) => n + 1);
                  masonryCols.set(info.map((i) => `${i.key}@${i.column}`).join(","));
                }}
                itemRender={(info) => (
                  <View style={{ height: info.height, backgroundColor: "#f5f5f5", padding: 6 }}>
                    <Text>{String((info.data as { label: string }).label)}</Text>
                  </View>
                )}
              />
              <Text testID="masonry-meta">{`masonry:${masonryCols()}:${masonryLayoutCount()}`}</Text>
            </View>

            {/* 9. Space / SpaceCompact / SpaceAddon */}
            <View testID="section-space" style={{ gap: 8 }}>
              <Space testID="space-sep" size="middle" separator={<Text>|</Text>}>
                <Text>Item One</Text>
                <Text>Item Two</Text>
              </Space>
              <SpaceCompact testID="space-compact">
                <SpaceAddon testID="space-addon">https://</SpaceAddon>
                <Button
                  testID="compact-go"
                  type="primary"
                  onClick={() => compactClicks.update((n) => n + 1)}
                >
                  Compact Go
                </Button>
              </SpaceCompact>
              <Text testID="compact-count">{`compact-clicks:${compactClicks()}`}</Text>
            </View>

            {/* 10. Splitter / SplitterPanel */}
            <View testID="section-splitter" style={{ gap: 8 }}>
              <View style={{ width: 600, height: 80, borderWidth: 1, borderColor: "#d9d9d9" }}>
                <Splitter testID="splitter-h" orientation="horizontal">
                  <SplitterPanel testID="panel-left" defaultSize="40%" collapsible>
                    <View style={{ padding: 8 }}>
                      <Text>Left Pane</Text>
                    </View>
                  </SplitterPanel>
                  <SplitterPanel testID="panel-right">
                    <View style={{ padding: 8 }}>
                      <Text>Right Pane</Text>
                    </View>
                  </SplitterPanel>
                </Splitter>
              </View>
              <View style={{ width: 600, height: 90, borderWidth: 1, borderColor: "#d9d9d9" }}>
                <Splitter testID="splitter-v" orientation="vertical">
                  <SplitterPanel testID="panel-top" defaultSize="50%">
                    <View style={{ padding: 6 }}>
                      <Text>Top Pane</Text>
                    </View>
                  </SplitterPanel>
                  <SplitterPanel testID="panel-bottom">
                    <View style={{ padding: 6 }}>
                      <Text>Bottom Pane</Text>
                    </View>
                  </SplitterPanel>
                </Splitter>
              </View>
            </View>
          </View>
        </Scroll>

        {/* Fixed float buttons placed along the right edge away from main column content */}
        <FloatButton
          testID="fb-single"
          accessibilityLabel="Quick Help"
          style={{ right: 24, bottom: 24 }}
          onClick={() => floatClicks.update((n) => n + 1)}
        />
        <FloatButtonGroup
          testID="fb-group"
          trigger="click"
          accessibilityLabel="Float Actions"
          open={floatGroupOpen()}
          onOpenChange={(o) => floatGroupOpen.set(o)}
          style={{ right: 80, bottom: 24 }}
        >
          <FloatButton
            testID="fb-group-item"
            accessibilityLabel="Group Action Item"
            onClick={() => floatGroupClicks.update((n) => n + 1)}
          />
        </FloatButtonGroup>
        <BackTop
          testID="fb-backtop"
          visibilityHeight={200}
          scrollTop={scrollTopVal()}
          style={{ right: 136, bottom: 24 }}
          onClick={() => {
            backTopClicks.update((n) => n + 1);
            scrollTopVal.set(0);
          }}
        />
      </App>
    </ConfigProvider>
  );
}

mount(GeneralLayoutFixture);
