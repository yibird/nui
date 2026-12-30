import type { DemoItemSpec } from "../../types";
import { BUTTON_DEMOS } from "./button";
import { FLOAT_BUTTON_DEMOS } from "./float-button";
import { ICON_DEMOS } from "./icon";
import { TYPOGRAPHY_DEMOS } from "./typography";
import { DIVIDER_DEMOS } from "./divider";
import { FLEX_DEMOS } from "./flex";
import { GRID_DEMOS } from "./grid";
import { LAYOUT_DEMOS } from "./layout";
import { MASONRY_DEMOS } from "./masonry";
import { SPACE_DEMOS } from "./space";
import { SPLITTER_DEMOS } from "./splitter";
import { AFFIX_DEMOS } from "./affix";
import { ANCHOR_DEMOS } from "./anchor";
import { BREADCRUMB_DEMOS } from "./breadcrumb";
import { DROPDOWN_DEMOS } from "./dropdown";
import { MENU_DEMOS } from "./menu";
import { PAGINATION_DEMOS } from "./pagination";
import { STEPS_DEMOS } from "./steps";
import { AVATAR_DEMOS } from "./avatar";
import { BADGE_DEMOS } from "./badge";
import { BORDER_BEAM_DEMOS } from "./border-beam";
import { CARD_DEMOS } from "./card";
import { CAROUSEL_DEMOS } from "./carousel";
import { COLLAPSE_DEMOS } from "./collapse";
import { DESCRIPTIONS_DEMOS } from "./descriptions";
import { EMPTY_DEMOS } from "./empty";
import { IMAGE_DEMOS } from "./image";
import { LISTY_DEMOS } from "./listy";
import { SEGMENTED_DEMOS } from "./segmented";
import { ALERT_DEMOS } from "./alert";
import { DRAWER_DEMOS } from "./drawer";
import { MESSAGE_DEMOS } from "./message";
import { MODAL_DEMOS } from "./modal";
import { NOTIFICATION_DEMOS } from "./notification";
import { POPCONFIRM_DEMOS } from "./popconfirm";
import { PROGRESS_DEMOS } from "./progress";
import { RESULT_DEMOS } from "./result";
import { SKELETON_DEMOS } from "./skeleton";
import { SPIN_DEMOS } from "./spin";
import { APP_DEMOS } from "./app";
import { CONFIG_PROVIDER_DEMOS } from "./config-provider";
import { WATERMARK_DEMOS } from "./watermark";
import { CALENDAR_DEMOS } from "./calendar";
import { POPOVER_DEMOS } from "./popover";
import { TOOLTIP_DEMOS } from "./tooltip";
import { QRCODE_DEMOS } from "./qrcode";
import { STATISTIC_DEMOS } from "./statistic";
import { TABS_DEMOS } from "./tabs";
import { TAG_DEMOS } from "./tag";
import { TIMELINE_DEMOS } from "./timeline";
import { TOUR_DEMOS } from "./tour";
import { TREE_DEMOS } from "./tree";
import { INPUT_DEMOS } from "./input";
import { INPUT_NUMBER_DEMOS } from "./input-number";
import { CHECKBOX_DEMOS } from "./checkbox";
import { RADIO_DEMOS } from "./radio";
import { SWITCH_DEMOS } from "./switch";
import { RATE_DEMOS } from "./rate";
import { SLIDER_DEMOS } from "./slider";
import { SELECT_DEMOS } from "./select";
import { AUTO_COMPLETE_DEMOS } from "./auto-complete";
import { CASCADER_DEMOS } from "./cascader";
import { TREE_SELECT_DEMOS } from "./tree-select";
import { MENTIONS_DEMOS } from "./mentions";
import { TRANSFER_DEMOS } from "./transfer";
import { DATE_PICKER_DEMOS } from "./date-picker";
import { TIME_PICKER_DEMOS } from "./time-picker";
import { COLOR_PICKER_DEMOS } from "./color-picker";
import { UPLOAD_DEMOS } from "./upload";
import { FORM_DEMOS } from "./form";

/**
 * Per-component 100% parity demo overrides (mirroring antdv-next official docs demos).
 */
export const DEMO_OVERRIDES: Record<string, DemoItemSpec[]> = {
  // Wave 1: General & Layout (11)
  button: BUTTON_DEMOS,
  "float-button": FLOAT_BUTTON_DEMOS,
  icon: ICON_DEMOS,
  typography: TYPOGRAPHY_DEMOS,
  divider: DIVIDER_DEMOS,
  flex: FLEX_DEMOS,
  grid: GRID_DEMOS,
  layout: LAYOUT_DEMOS,
  masonry: MASONRY_DEMOS,
  space: SPACE_DEMOS,
  splitter: SPLITTER_DEMOS,

  // Wave 2: Navigation (7)
  affix: AFFIX_DEMOS,
  anchor: ANCHOR_DEMOS,
  breadcrumb: BREADCRUMB_DEMOS,
  dropdown: DROPDOWN_DEMOS,
  menu: MENU_DEMOS,
  pagination: PAGINATION_DEMOS,
  steps: STEPS_DEMOS,

  // Wave 3: Data Display A (11)
  avatar: AVATAR_DEMOS,
  badge: BADGE_DEMOS,
  "border-beam": BORDER_BEAM_DEMOS,
  card: CARD_DEMOS,
  carousel: CAROUSEL_DEMOS,
  collapse: COLLAPSE_DEMOS,
  descriptions: DESCRIPTIONS_DEMOS,
  empty: EMPTY_DEMOS,
  image: IMAGE_DEMOS,
  listy: LISTY_DEMOS,
  segmented: SEGMENTED_DEMOS,

  // Wave 5: Feedback & Other (13)
  alert: ALERT_DEMOS,
  drawer: DRAWER_DEMOS,
  message: MESSAGE_DEMOS,
  modal: MODAL_DEMOS,
  notification: NOTIFICATION_DEMOS,
  popconfirm: POPCONFIRM_DEMOS,
  progress: PROGRESS_DEMOS,
  result: RESULT_DEMOS,
  skeleton: SKELETON_DEMOS,
  spin: SPIN_DEMOS,
  app: APP_DEMOS,
  "config-provider": CONFIG_PROVIDER_DEMOS,
  watermark: WATERMARK_DEMOS,

  // Wave 4: Data Display B (10; table is already 46/46 in tableDoc.tsx)
  calendar: CALENDAR_DEMOS,
  popover: POPOVER_DEMOS,
  tooltip: TOOLTIP_DEMOS,
  qrcode: QRCODE_DEMOS,
  statistic: STATISTIC_DEMOS,
  tabs: TABS_DEMOS,
  tag: TAG_DEMOS,
  timeline: TIMELINE_DEMOS,
  tour: TOUR_DEMOS,
  tree: TREE_DEMOS,

  // Wave 6: Data Entry A (9)
  input: INPUT_DEMOS,
  "input-number": INPUT_NUMBER_DEMOS,
  checkbox: CHECKBOX_DEMOS,
  radio: RADIO_DEMOS,
  switch: SWITCH_DEMOS,
  rate: RATE_DEMOS,
  slider: SLIDER_DEMOS,
  select: SELECT_DEMOS,
  "auto-complete": AUTO_COMPLETE_DEMOS,

  // Wave 7: Data Entry B (9)
  cascader: CASCADER_DEMOS,
  "tree-select": TREE_SELECT_DEMOS,
  mentions: MENTIONS_DEMOS,
  transfer: TRANSFER_DEMOS,
  "date-picker": DATE_PICKER_DEMOS,
  "time-picker": TIME_PICKER_DEMOS,
  "color-picker": COLOR_PICKER_DEMOS,
  upload: UPLOAD_DEMOS,
  form: FORM_DEMOS,
};
