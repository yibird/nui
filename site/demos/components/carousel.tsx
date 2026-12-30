import { signal, Text, View } from "nsh";
import { Carousel, Radio, type DotPlacement } from "nui";
import type { DemoItemSpec } from "../../types";

function CarouselSlide(props: { label: string }) {
  return (
    <View
      style={{
        height: 160,
        backgroundColor: "#364d79",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: "#ffffff", fontSize: 20, fontWeight: "600" }}>
        {props.label}
      </Text>
    </View>
  );
}

export const CAROUSEL_DEMOS: DemoItemSpec[] = [
  {
    id: "carousel-demo-basic",
    title: {
      zh: "基本",
      en: "Basic",
    },
    description: {
      zh: "最简单的用法。",
      en: "Basic usage.",
    },
    code: `import { Text, View } from "nsh";
import { Carousel } from "nui";

const slideStyle = {
  height: 160,
  backgroundColor: "#364d79",
  alignItems: "center" as const,
  justifyContent: "center" as const,
};

<Carousel afterChange={(current) => console.log("current slide is", current)}>
  <View style={slideStyle}><Text style={{ color: "#fff" }}>1</Text></View>
  <View style={slideStyle}><Text style={{ color: "#fff" }}>2</Text></View>
  <View style={slideStyle}><Text style={{ color: "#fff" }}>3</Text></View>
  <View style={slideStyle}><Text style={{ color: "#fff" }}>4</Text></View>
</Carousel>`,
    render: () => {
      const onChange = (currentSlide: number) => {
        void currentSlide;
      };
      return (
        <Carousel afterChange={onChange}>
          <CarouselSlide label="1" />
          <CarouselSlide label="2" />
          <CarouselSlide label="3" />
          <CarouselSlide label="4" />
        </Carousel>
      );
    },
  },
  {
    id: "carousel-demo-placement",
    title: {
      zh: "位置",
      en: "Position",
    },
    description: {
      zh: "位置有 4 个方向。",
      en: "There are 4 position options available.",
    },
    code: `import { signal, View } from "nsh";
import { Carousel, Radio, type DotPlacement } from "nui";

const dotPlacement = signal<DotPlacement>("top");

<View style={{ gap: 8 }}>
  <Radio.Group
    value={dotPlacement()}
    onChange={(val) => dotPlacement.set(val as DotPlacement)}
  >
    <Radio.Button value="top">Top</Radio.Button>
    <Radio.Button value="bottom">Bottom</Radio.Button>
    <Radio.Button value="start">Start</Radio.Button>
    <Radio.Button value="end">End</Radio.Button>
  </Radio.Group>
  <Carousel dotPlacement={dotPlacement()}>
    <CarouselSlide label="1" />
    <CarouselSlide label="2" />
    <CarouselSlide label="3" />
    <CarouselSlide label="4" />
  </Carousel>
</View>`,
    render: () => {
      const dotPlacement = signal<DotPlacement>("top");
      return (
        <View style={{ gap: 8 }}>
          <Radio.Group
            value={dotPlacement()}
            onChange={(val) => dotPlacement.set(val as DotPlacement)}
          >
            <Radio.Button value="top">Top</Radio.Button>
            <Radio.Button value="bottom">Bottom</Radio.Button>
            <Radio.Button value="start">Start</Radio.Button>
            <Radio.Button value="end">End</Radio.Button>
          </Radio.Group>
          <Carousel dotPlacement={dotPlacement()}>
            <CarouselSlide label="1" />
            <CarouselSlide label="2" />
            <CarouselSlide label="3" />
            <CarouselSlide label="4" />
          </Carousel>
        </View>
      );
    },
  },
  {
    id: "carousel-demo-autoplay",
    title: {
      zh: "自动切换",
      en: "Scroll automatically",
    },
    description: {
      zh: "定时切换下一张。",
      en: "Timing of scrolling to the next card/picture.",
    },
    code: `import { Carousel } from "nui";

<Carousel autoplay>
  <CarouselSlide label="1" />
  <CarouselSlide label="2" />
  <CarouselSlide label="3" />
  <CarouselSlide label="4" />
</Carousel>`,
    render: () => (
      <Carousel autoplay>
        <CarouselSlide label="1" />
        <CarouselSlide label="2" />
        <CarouselSlide label="3" />
        <CarouselSlide label="4" />
      </Carousel>
    ),
  },
  {
    id: "carousel-demo-fade",
    title: {
      zh: "渐显",
      en: "Fade in",
    },
    description: {
      zh: "切换效果为渐显。",
      en: "Slides use fade for transition.",
    },
    code: `import { Carousel } from "nui";

<Carousel effect="fade">
  <CarouselSlide label="1" />
  <CarouselSlide label="2" />
  <CarouselSlide label="3" />
  <CarouselSlide label="4" />
</Carousel>`,
    render: () => (
      <Carousel effect="fade">
        <CarouselSlide label="1" />
        <CarouselSlide label="2" />
        <CarouselSlide label="3" />
        <CarouselSlide label="4" />
      </Carousel>
    ),
  },
  {
    id: "carousel-demo-arrows",
    title: {
      zh: "切换箭头",
      en: "Arrows for switching",
    },
    description: {
      zh: "显示切换箭头。",
      en: "Show the arrows for switching.",
    },
    code: `import { View } from "nsh";
import { Carousel } from "nui";

<View style={{ gap: 16 }}>
  <Carousel arrows infinite={false}>
    <CarouselSlide label="1" />
    <CarouselSlide label="2" />
    <CarouselSlide label="3" />
    <CarouselSlide label="4" />
  </Carousel>
  <Carousel arrows dotPlacement="start" infinite={false}>
    <CarouselSlide label="1" />
    <CarouselSlide label="2" />
    <CarouselSlide label="3" />
    <CarouselSlide label="4" />
  </Carousel>
</View>`,
    render: () => (
      <View style={{ gap: 16 }}>
        <Carousel arrows infinite={false}>
          <CarouselSlide label="1" />
          <CarouselSlide label="2" />
          <CarouselSlide label="3" />
          <CarouselSlide label="4" />
        </Carousel>
        <Carousel arrows dotPlacement="start" infinite={false}>
          <CarouselSlide label="1" />
          <CarouselSlide label="2" />
          <CarouselSlide label="3" />
          <CarouselSlide label="4" />
        </Carousel>
      </View>
    ),
  },
  {
    id: "carousel-demo-dot-duration",
    title: {
      zh: "进度条",
      en: "Progress of dots",
    },
    description: {
      zh: "展示指示点的进度。",
      en: "Show progress of dots.",
    },
    code: `import { Carousel } from "nui";

<Carousel autoplay={{ dotDuration: true }} autoplaySpeed={5000}>
  <CarouselSlide label="1" />
  <CarouselSlide label="2" />
  <CarouselSlide label="3" />
  <CarouselSlide label="4" />
</Carousel>`,
    render: () => (
      <Carousel autoplay={{ dotDuration: true }} autoplaySpeed={5000}>
        <CarouselSlide label="1" />
        <CarouselSlide label="2" />
        <CarouselSlide label="3" />
        <CarouselSlide label="4" />
      </Carousel>
    ),
  },
];
