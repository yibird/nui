import type { effect } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";

export type CarouselEffect = "scrollx" | "fade";

export type DotPlacement = "top" | "bottom" | "start" | "end";

export interface CarouselRef {
  goTo: (slide: number, dontAnimate?: boolean) => void;
  next: () => void;
  prev: () => void;
  autoPlay: (playType?: "update" | "leave" | "blur") => void;
}

export interface CarouselProps {
  autoplay?: boolean | { dotDuration?: boolean };
  autoplaySpeed?: number;
  pauseOnHover?: boolean;
  dotPlacement?: DotPlacement;
  /** @deprecated Please use `dotPlacement` instead */
  dotPosition?: DotPlacement | "left" | "right";
  dots?: boolean | { class?: string };
  arrows?: boolean;
  prevArrow?: JSX.Element;
  nextArrow?: JSX.Element;
  effect?: CarouselEffect;
  infinite?: boolean;
  rtl?: boolean;
  initialSlide?: number;
  speed?: number;
  slickGoTo?: number;
  waitForAnimate?: boolean;
  beforeChange?: (current: number, next: number) => void;
  afterChange?: (current: number) => void;
  onSwipe?: (direction: string) => void;
  onInit?: () => void;
  onReInit?: () => void;
  onEdge?: (direction: string) => void;
  ref?: CarouselRef | ((api: CarouselRef) => void);
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}
