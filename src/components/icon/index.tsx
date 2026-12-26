import { context, Image, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";

/**
 * Inherited color context for `<Icon>` so buttons, tags, menus, avatars, and alerts
 * automatically tint child icons without requiring manual `color` props.
 */
export const IconColorContext = context<(() => string | undefined) | null>(null);

export type IconName =
  | "check"
  | "check-circle"
  | "check-circle-filled"
  | "close"
  | "close-circle"
  | "close-circle-filled"
  | "info-circle"
  | "info-circle-filled"
  | "exclamation-circle"
  | "exclamation-circle-filled"
  | "warning"
  | "warning-filled"
  | "loading"
  | "search"
  | "plus"
  | "minus"
  | "plus-circle"
  | "minus-circle"
  | "plus-square"
  | "minus-square"
  | "edit"
  | "delete"
  | "copy"
  | "check-square"
  | "eye"
  | "eye-invisible"
  | "up"
  | "down"
  | "left"
  | "right"
  | "double-left"
  | "double-right"
  | "caret-up"
  | "caret-down"
  | "arrow-up"
  | "arrow-down"
  | "arrow-left"
  | "arrow-right"
  | "swap"
  | "swap-right"
  | "vertical-align-top"
  | "menu-fold"
  | "menu-unfold"
  | "bars"
  | "ellipsis"
  | "more"
  | "setting"
  | "user"
  | "team"
  | "home"
  | "mail"
  | "bell"
  | "calendar"
  | "clock-circle"
  | "star"
  | "star-filled"
  | "heart"
  | "heart-filled"
  | "like"
  | "dislike"
  | "lock"
  | "unlock"
  | "key"
  | "safety"
  | "shield"
  | "link"
  | "paper-clip"
  | "upload"
  | "download"
  | "cloud-upload"
  | "inbox"
  | "file"
  | "file-text"
  | "file-image"
  | "folder"
  | "folder-open"
  | "picture"
  | "camera"
  | "video"
  | "zoom-in"
  | "zoom-out"
  | "rotate-left"
  | "rotate-right"
  | "swap-horizontal"
  | "swap-vertical"
  | "fullscreen"
  | "fullscreen-exit"
  | "reload"
  | "sync"
  | "filter"
  | "sort-ascending"
  | "sort-descending"
  | "question-circle"
  | "sun"
  | "moon"
  | "global"
  | "skin"
  | "bg-colors"
  | "appstore"
  | "unordered-list"
  | "code"
  | "bulb"
  | "thunderbolt"
  | "rocket"
  | "github"
  | "compass"
  | "dashboard"
  | "table"
  | "form"
  | "layout"
  | "message"
  | "notification"
  | "tag"
  | "tags"
  | "smile"
  | "environment"
  | "phone"
  | "laptop"
  | "mobile"
  | "shopping-cart"
  | "dollar"
  | "trophy"
  | "fire"
  | "crown"
  | "gift"
  | "pushpin"
  | "export"
  | "import"
  | "logout"
  | "login"
  | "clear"
  | "holder"
  | "column-height"
  | "border"
  | "play-circle"
  | "pause-circle"
  | "sound"
  | "qrcode"
  | "scan"
  | "api"
  | "bug"
  | "experiment"
  | "sliders"
  | "pie-chart"
  | "bar-chart"
  | "line-chart"
  | "branches"
  | "apartment"
  | "block"
  | "customer-service"
  | "comment"
  | "send"
  | "share-alt"
  | "book"
  | "read"
  | "safety-certificate"
  | "verified"
  | "compass-filled"
  | "tool"
  | "highlight"
  | "enter"
  | "undo"
  | "redo";

const STROKE_ICON_PATHS: Partial<Record<IconName, string>> = {
  check: `<path d="M5 12.5l4.5 4.5L19 7"/>`,
  close: `<path d="M6 6l12 12M18 6L6 18"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  minus: `<path d="M5 12h14"/>`,
  search: `<circle cx="11" cy="11" r="6.5"/><path d="M19.5 19.5L16 16"/>`,
  "check-circle": `<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16.5 9.5"/>`,
  "close-circle": `<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>`,
  "info-circle": `<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r="0.7" fill="CURRENT"/>`,
  "exclamation-circle": `<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5"/><circle cx="12" cy="16.2" r="0.7" fill="CURRENT"/>`,
  "question-circle": `<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.9.7c0 1.7-2.4 2-2.4 3.5"/><circle cx="12" cy="16.6" r="0.7" fill="CURRENT"/>`,
  warning: `<path d="M12 4L3 19.5h18L12 4z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="16.6" r="0.65" fill="CURRENT"/>`,
  "plus-circle": `<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>`,
  "minus-circle": `<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>`,
  "plus-square": `<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/>`,
  "minus-square": `<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12h8"/>`,
  "check-square": `<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8.5 12.2l2.3 2.3L15.8 9.5"/>`,
  loading: `<path d="M12 3a9 9 0 1 0 9 9" stroke-linecap="round"/>`,
  edit: `<path d="M14 5l5 5L8 21H3v-5L14 5z"/><path d="M12 7l5 5"/>`,
  delete: `<path d="M4 7h16M9 7V4.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V7M6.5 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5L17.5 7"/>`,
  copy: `<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M5 15.5H4.5a1.5 1.5 0 0 1-1.5-1.5V4.5A1.5 1.5 0 0 1 4.5 3H14a1.5 1.5 0 0 1 1.5 1.5V5"/>`,
  eye: `<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>`,
  "eye-invisible": `<path d="M3 3l18 18"/><path d="M10.6 6.1A9.8 9.8 0 0 1 12 5.9c6 0 9.5 6.1 9.5 6.1a17 17 0 0 1-3.1 3.8M6.5 8.5A16 16 0 0 0 2.5 12S6 18.1 12 18.1c1.2 0 2.3-.2 3.3-.6"/>`,
  up: `<path d="M6 15l6-6 6 6"/>`,
  down: `<path d="M6 9l6 6 6-6"/>`,
  left: `<path d="M15 6l-6 6 6 6"/>`,
  right: `<path d="M9 6l6 6-6 6"/>`,
  "double-left": `<path d="M13 6l-6 6 6 6M19 6l-6 6 6 6"/>`,
  "double-right": `<path d="M5 6l6 6-6 6M11 6l6 6-6 6"/>`,
  "arrow-up": `<path d="M12 19V5M6 11l6-6 6 6"/>`,
  "arrow-down": `<path d="M12 5v14M6 13l6 6 6-6"/>`,
  "arrow-left": `<path d="M19 12H5M11 6l-6 6 6 6"/>`,
  "arrow-right": `<path d="M5 12h14M13 6l6 6-6 6"/>`,
  swap: `<path d="M4 9h16l-3.5-3.5M20 15H4l3.5 3.5"/>`,
  "swap-right": `<path d="M4 13h16l-4-4"/>`,
  "vertical-align-top": `<path d="M5 5h14M12 20V9M7.5 13.5L12 9l4.5 4.5"/>`,
  "menu-fold": `<path d="M4 6h16M10 12h10M4 18h16M8 9.5L5.5 12 8 14.5"/>`,
  "menu-unfold": `<path d="M4 6h16M10 12h10M4 18h16M5.5 9.5L8 12l-2.5 2.5"/>`,
  bars: `<path d="M4 6h16M4 12h16M4 18h16"/>`,
  setting: `<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>`,
  user: `<circle cx="12" cy="8" r="4"/><path d="M4.5 20c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/>`,
  team: `<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c0-3 2.7-5 6-5s6 2 6 5"/><circle cx="17" cy="9.5" r="2.3"/><path d="M17 14.5c2.2.3 4 1.8 4 4.5"/>`,
  home: `<path d="M3.5 10.5L12 3.5l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-5.5h5V20"/>`,
  mail: `<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5L12 13l8.5-6.5"/>`,
  bell: `<path d="M6.5 16.5v-5a5.5 5.5 0 0 1 11 0v5l1.5 2H5l1.5-2z"/><path d="M10 18.5a2 2 0 0 0 4 0"/>`,
  calendar: `<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3.2v3.5M16 3.2v3.5"/>`,
  "clock-circle": `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>`,
  star: `<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5z"/>`,
  heart: `<path d="M12 20s-7.5-4.7-7.5-10a4.3 4.3 0 0 1 7.5-2.8A4.3 4.3 0 0 1 19.5 10c0 5.3-7.5 10-7.5 10z"/>`,
  like: `<path d="M7 11v9H4v-9h3zm0 0l4-7a2 2 0 0 1 3 1.8V10h4.5a2 2 0 0 1 1.9 2.5l-1.5 5.5a2 2 0 0 1-1.9 1.5H7"/>`,
  dislike: `<path d="M17 13V4h3v9h-3zm0 0l-4 7a2 2 0 0 1-3-1.8V14H5.5a2 2 0 0 1-1.9-2.5L5.1 6a2 2 0 0 1 1.9-1.5H17"/>`,
  lock: `<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>`,
  unlock: `<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.5-1.8"/>`,
  key: `<circle cx="8" cy="14" r="4"/><path d="M11 11l8.5-7.5M16 6.5l3 3M13.5 9l2.5 2.5"/>`,
  safety: `<path d="M12 3l8 3.5V12c0 4.8-3.4 8-8 9-4.6-1-8-4.2-8-9V6.5L12 3z"/><path d="M8.5 12l2.3 2.3 4.7-4.6"/>`,
  shield: `<path d="M12 3l8 3.5V12c0 4.8-3.4 8-8 9-4.6-1-8-4.2-8-9V6.5L12 3z"/>`,
  link: `<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7L11.5 6.8M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>`,
  "paper-clip": `<path d="M20 11.5l-8.5 8.5a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.6 1.6 0 0 1-2.3-2.3l7.8-7.8"/>`,
  upload: `<path d="M12 16V4M7.5 8.5L12 4l4.5 4.5M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"/>`,
  download: `<path d="M12 4v12M7.5 11.5L12 16l4.5-4.5M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"/>`,
  "cloud-upload": `<path d="M6.5 18a4.5 4.5 0 0 1-.5-8.9A6 6 0 0 1 17.5 8a4.5 4.5 0 0 1 1 8.9M12 11v8M8.5 14L12 10.5l3.5 3.5"/>`,
  inbox: `<path d="M4 13l3-8h10l3 8v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6z"/><path d="M4 13h4.5l1.5 2.5h4l1.5-2.5H20"/>`,
  file: `<path d="M6 3.5h8.5L19 8v12.5H6V3.5z"/><path d="M14 3.5V8h5"/>`,
  "file-text": `<path d="M6 3.5h8.5L19 8v12.5H6V3.5z"/><path d="M14 3.5V8h5M9 12h6M9 16h6"/>`,
  "file-image": `<path d="M6 3.5h8.5L19 8v12.5H6V3.5z"/><path d="M14 3.5V8h5"/><circle cx="10" cy="12" r="1.2"/><path d="M8.5 18l3-3 2 2 2-2.5 1.5 3.5"/>`,
  folder: `<path d="M3 7a2 2 0 0 1 2-2h4.2l2 2.2H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>`,
  "folder-open": `<path d="M3 7a2 2 0 0 1 2-2h4.2l2 2.2H19a2 2 0 0 1 2 2v1H6l-3 9V7z"/><path d="M3 19l2.5-8h16l-2.5 8H3z"/>`,
  picture: `<rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15l-4.5-4.5L7 19.5"/>`,
  camera: `<path d="M4 8.5a2 2 0 0 1 2-2h2l1.5-2h5l1.5 2h2a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8.5z"/><circle cx="12" cy="13" r="3.5"/>`,
  video: `<rect x="3" y="6" width="13.5" height="12" rx="2"/><path d="M16.5 10l4.5-2.5v9L16.5 14"/>`,
  "zoom-in": `<circle cx="11" cy="11" r="6.5"/><path d="M19.5 19.5L16 16M11 8v6M8 11h6"/>`,
  "zoom-out": `<circle cx="11" cy="11" r="6.5"/><path d="M19.5 19.5L16 16M8 11h6"/>`,
  "rotate-left": `<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>`,
  "rotate-right": `<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5"/><path d="M20 4v4.5h-4.5"/>`,
  "swap-horizontal": `<path d="M16 4l4 4-4 4M20 8H4M8 20l-4-4 4-4M4 16h16"/>`,
  "swap-vertical": `<path d="M4 8l4-4 4 4M8 4v16M20 16l-4 4-4-4M16 20V4"/>`,
  fullscreen: `<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>`,
  "fullscreen-exit": `<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>`,
  reload: `<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>`,
  sync: `<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5"/><path d="M20 4v4.5h-4.5M4 20v-4.5h4.5"/>`,
  filter: `<path d="M4 5h16l-6.2 7.2V19l-3.6-1.8v-5L4 5z"/>`,
  "sort-ascending": `<path d="M4 7h10M4 12h7M4 17h4M18 19V5M15 8l3-3 3 3"/>`,
  "sort-descending": `<path d="M4 7h10M4 12h7M4 17h4M18 5v14M15 16l3 3 3-3"/>`,
  sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>`,
  moon: `<path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z"/>`,
  global: `<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 2.6 4.2 5.6 4.2 9s-1.4 6.4-4.2 9c-2.8-2.6-4.2-5.6-4.2-9s1.4-6.4 4.2-9z"/>`,
  skin: `<path d="M16 4l4 3-2 4-2-1v10H8V10l-2 1-2-4 4-3 4 2 4-2z"/>`,
  "bg-colors": `<path d="M12 3l6 6-8 8-6-6 8-8z"/><path d="M18.5 13s2.5 3 2.5 4.8a2.5 2.5 0 0 1-5 0c0-1.8 2.5-4.8 2.5-4.8z"/>`,
  appstore: `<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>`,
  "unordered-list": `<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4.5" cy="6" r="1" fill="CURRENT"/><circle cx="4.5" cy="12" r="1" fill="CURRENT"/><circle cx="4.5" cy="18" r="1" fill="CURRENT"/>`,
  code: `<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4.5l-4 15"/>`,
  bulb: `<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.6 1.5 1.5 1.5 2.6h4c0-1.1.8-2 1.5-2.6A6 6 0 0 0 12 3z"/>`,
  thunderbolt: `<path d="M13 3L5 13.5h6l-1 7.5L19 10.5h-6l0-7.5z"/>`,
  rocket: `<path d="M12 3c4 2 6 6.5 6 11l-3 2v4l-3-2-3 2v-4l-3-2c0-4.5 2-9 6-11z"/><circle cx="12" cy="10" r="1.5"/>`,
  github: `<path d="M9 19c-4 1.2-4-2-5.5-2.5m11 4.5v-3.2a2.8 2.8 0 0 0-.8-2.2c2.7-.3 5.5-1.3 5.5-6a4.7 4.7 0 0 0-1.2-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.2a11.7 11.7 0 0 0-6.2 0C5.9 2.9 4.9 3.2 4.9 3.2a4.3 4.3 0 0 0-.1 3.2 4.7 4.7 0 0 0-1.2 3.2c0 4.6 2.8 5.6 5.5 6a2.8 2.8 0 0 0-.8 2.2V21"/>`,
  compass: `<circle cx="12" cy="12" r="9"/><path d="M16 8l-2.5 5.5L8 16l2.5-5.5L16 8z"/>`,
  dashboard: `<path d="M4.5 16.5a8.5 8.5 0 1 1 15 0"/><path d="M12 13l4-4"/><circle cx="12" cy="13.5" r="1.3"/>`,
  table: `<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10"/>`,
  form: `<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>`,
  layout: `<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M9 9.5v10"/>`,
  message: `<path d="M4 5.5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-5 3.5V6.5a1 1 0 0 1 1-1z"/><path d="M8 10h8M8 13.5h5"/>`,
  notification: `<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9.5h8M8 13h5"/>`,
  tag: `<path d="M4 11V4.5h6.5L20 14l-6 6-10-9z"/><circle cx="8" cy="8.5" r="1.2" fill="CURRENT"/>`,
  tags: `<path d="M3.5 10.5V4.5h6l8.5 8.5-5.5 5.5-9-8z"/><path d="M13 4.5l7.5 7.5-4 4"/>`,
  smile: `<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4 4 0 0 0 7 0"/><circle cx="9" cy="10" r="0.8" fill="CURRENT"/><circle cx="15" cy="10" r="0.8" fill="CURRENT"/>`,
  environment: `<path d="M12 21s-6.5-5.8-6.5-10.8a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z"/><circle cx="12" cy="10" r="2.2"/>`,
  phone: `<path d="M6.5 4h3.2l1.3 4-2.2 1.8a13 13 0 0 0 5.4 5.4L16 13l4 1.3v3.2a2 2 0 0 1-2 2C10.8 19.5 4.5 13.2 4.5 6a2 2 0 0 1 2-2z"/>`,
  laptop: `<rect x="4" y="5.5" width="16" height="11" rx="1.5"/><path d="M2 18.5h20"/>`,
  mobile: `<rect x="7" y="3" width="10" height="18" rx="2"/><circle cx="12" cy="17.5" r="0.8" fill="CURRENT"/>`,
  "shopping-cart": `<path d="M3.5 5h2.5l2.2 9.5h10l2-7H7"/><circle cx="9.5" cy="18.5" r="1.3"/><circle cx="17" cy="18.5" r="1.3"/>`,
  dollar: `<path d="M12 3v18M16 7.5c0-1.7-1.8-2.8-4-2.8s-4 1.1-4 2.8c0 3.6 8 1.9 8 5.8 0 1.7-1.8 3-4 3s-4-1.3-4-3"/>`,
  trophy: `<path d="M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v5M8.5 19h7"/>`,
  fire: `<path d="M12.5 3.5c2.5 3 6 5.5 6 10a6.5 6.5 0 0 1-13 0c0-2.5 1.5-5 3-6.5.2 2 1.2 2.8 2 3 .3-2.5 1-4.8 2-6.5z"/>`,
  crown: `<path d="M3.5 17.5l1.5-9 4.5 4 2.5-6 2.5 6 4.5-4 1.5 9H3.5z"/>`,
  gift: `<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18v3H3zM12 9v11M12 9c-1.5-4-5.5-4-5.5-1.5S12 9 12 9zm0 0c1.5-4 5.5-4 5.5-1.5S12 9 12 9z"/>`,
  pushpin: `<path d="M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6zM12 15v6"/>`,
  export: `<path d="M12 16V4M8 8l4-4 4 4M5 17v3h14v-3"/>`,
  import: `<path d="M12 4v12M8 12l4 4 4-4M5 17v3h14v-3"/>`,
  logout: `<path d="M9 4H5v16h4M15 8l4 4-4 4M19 12H9"/>`,
  login: `<path d="M15 4h4v16h-4M9 8l4 4-4 4M13 12H3"/>`,
  clear: `<path d="M5 19l4-4M14 4l6 6-8.5 8.5-6-6L14 4z"/>`,
  holder: `<circle cx="9" cy="6" r="1.2" fill="CURRENT"/><circle cx="15" cy="6" r="1.2" fill="CURRENT"/><circle cx="9" cy="12" r="1.2" fill="CURRENT"/><circle cx="15" cy="12" r="1.2" fill="CURRENT"/><circle cx="9" cy="18" r="1.2" fill="CURRENT"/><circle cx="15" cy="18" r="1.2" fill="CURRENT"/>`,
  "column-height": `<path d="M5 4h14M5 20h14M12 7v10M9 9.5L12 7l3 2.5M9 14.5l3 2.5 3-2.5"/>`,
  border: `<rect x="4" y="4" width="16" height="16" rx="1.5"/>`,
  "play-circle": `<circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5v-7z" fill="CURRENT"/>`,
  "pause-circle": `<circle cx="12" cy="12" r="9"/><path d="M9.5 8.5v7M14.5 8.5v7"/>`,
  sound: `<path d="M5 9.5h3.5l4.5-4v13l-4.5-4H5v-5zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>`,
  qrcode: `<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5H14zM18 14h2.5v2.5H18zM14 18h2.5v2.5H14zM18 18h2.5v2.5H18z"/>`,
  scan: `<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5M4 12h16"/>`,
  api: `<path d="M9 4v4M15 4v4M6 8h12v4a6 6 0 0 1-12 0V8zM12 18v3"/>`,
  bug: `<rect x="8" y="8" width="8" height="10" rx="4"/><path d="M9.5 8a2.5 2.5 0 0 1 5 0M4 10h4M16 10h4M4 14h4M16 14h4M5.5 18l2.5-2M18.5 18L16 16"/>`,
  experiment: `<path d="M9 4h6M10 4v6l-5 8a1.5 1.5 0 0 0 1.3 2.2h11.4A1.5 1.5 0 0 0 19 18l-5-8V4"/>`,
  sliders: `<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="BGCOLOR"/><circle cx="15" cy="12" r="2" fill="BGCOLOR"/><circle cx="10" cy="17" r="2" fill="BGCOLOR"/>`,
  "pie-chart": `<path d="M12 3a9 9 0 1 0 9 9h-9V3z"/><path d="M14.5 3.3A9 9 0 0 1 20.7 9.5H14.5V3.3z"/>`,
  "bar-chart": `<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>`,
  "line-chart": `<path d="M4 4v16h16M7 15l4-4 3 3 5-6"/>`,
  branches: `<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><path d="M6 8v8M8 6h4a6 6 0 0 1 6 6v4"/>`,
  apartment: `<path d="M5 20V5h8v15M13 10h6v10M8 8h2M8 12h2M8 16h2M15.5 13h1M15.5 16h1M3 20h18"/>`,
  block: `<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8.5 8.5h7v7h-7z"/>`,
  "customer-service": `<path d="M4.5 13a7.5 7.5 0 0 1 15 0v4a2 2 0 0 1-2 2h-1.5v-5h3.5M4.5 14H8v5H6.5a2 2 0 0 1-2-2v-3z"/>`,
  comment: `<path d="M4 5.5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-5 3.5V6.5a1 1 0 0 1 1-1z"/>`,
  send: `<path d="M21 3L10 14M21 3l-6.5 18-4-7.5L3 9.5 21 3z"/>`,
  "share-alt": `<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>`,
  book: `<path d="M5 4.5h12a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2V4.5z"/><path d="M5 18h14"/>`,
  read: `<path d="M2.5 6.5c3.5-1 6.5 0 9.5 2 3-2 6-3 9.5-2v12c-3.5-1-6.5 0-9.5 2-3-2-6-3-9.5-2v-12zM12 8.5v12"/>`,
  "safety-certificate": `<path d="M12 3l7.5 3v6c0 4.5-3.2 7.8-7.5 9-4.3-1.2-7.5-4.5-7.5-9V6L12 3z"/><path d="M9 12l2 2 4-4"/>`,
  verified: `<circle cx="12" cy="12" r="9"/><path d="M8.5 12.2l2.3 2.3L15.8 9.5"/>`,
  tool: `<path d="M14.7 6.3a4 4 0 0 0 3 6.2l3.8 3.8a2 2 0 0 1-2.8 2.8l-3.8-3.8a4 4 0 0 0-6.2-3l2.2 2.2-2.4 2.4-2.2-2.2a4 4 0 0 0 5.5 5.5"/>`,
  highlight: `<path d="M14 4l6 6-9 9H5v-6l9-9zM4 20h16"/>`,
  enter: `<path d="M19 6v7H5M9 9l-4 4 4 4"/>`,
  undo: `<path d="M5 9h10a4.5 4.5 0 0 1 0 9H9M8 5L4 9l4 4"/>`,
  redo: `<path d="M19 9H9a4.5 4.5 0 0 0 0 9h6M16 5l4 4-4 4"/>`,
};

function buildSvgUri(name: IconName, color: string, strokeWidth = 1.8, bgColor = "#ffffff"): string {
  // Filled variants
  if (name === "check-circle-filled") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="${color}"/><path d="M8 12.4l2.7 2.7L16.4 9.4" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  if (name === "close-circle-filled") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="${color}"/><path d="M9 9l6 6M15 9l-6 6" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  if (name === "info-circle-filled") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="${color}"/><circle cx="12" cy="8" r="1.1" fill="#ffffff"/><path d="M12 11.2v5.3" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  if (name === "exclamation-circle-filled") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="${color}"/><path d="M12 7.2v5.6" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.2" r="1.1" fill="#ffffff"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  if (name === "warning-filled") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M12 3.5L2.5 20h19L12 3.5z" fill="${color}"/><path d="M12 9.5v4.5" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.8" r="1" fill="#ffffff"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  if (name === "star-filled") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5z" fill="${color}"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  if (name === "heart-filled") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.7-7.5-10a4.3 4.3 0 0 1 7.5-2.8A4.3 4.3 0 0 1 19.5 10c0 5.3-7.5 10-7.5 10z" fill="${color}"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  if (name === "compass-filled") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="${color}"/><path d="M16 8l-2.5 5.5L8 16l2.5-5.5L16 8z" fill="#ffffff"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  if (name === "caret-up") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 7l7 9H5l7-9z" fill="${color}"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  if (name === "caret-down") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 17L5 8h14l-7 9z" fill="${color}"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  if (name === "ellipsis") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="1.8" fill="${color}"/><circle cx="12" cy="12" r="1.8" fill="${color}"/><circle cx="18.5" cy="12" r="1.8" fill="${color}"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  if (name === "more") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="5.5" r="1.8" fill="${color}"/><circle cx="12" cy="12" r="1.8" fill="${color}"/><circle cx="12" cy="18.5" r="1.8" fill="${color}"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  const body = (STROKE_ICON_PATHS[name] ?? STROKE_ICON_PATHS["info-circle"]!)
    .replace(/CURRENT/g, color)
    .replace(/BGCOLOR/g, bgColor);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export interface IconProps {
  name?: IconName;
  /** Custom raw SVG string (used by createFromIconfontCN or custom icons) */
  svg?: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
  spin?: boolean;
  rotate?: number;
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  onClick?: () => void;
  onPress?: () => void;
}

export function Icon(props: IconProps): JSX.Element {
  const { token } = useToken();
  const inheritedColor = IconColorContext();
  const size = () => props.size ?? 16;
  const color = () => props.color ?? inheritedColor?.() ?? token().colorText;
  const src = () => {
    if (props.svg) {
      return `data:image/svg+xml;utf8,${encodeURIComponent(props.svg.trim())}`;
    }
    return buildSvgUri(props.name ?? "info-circle", color(), props.strokeWidth ?? 1.8, token().colorBgContainer);
  };
  const clickable = () => Boolean(props.onClick || props.onPress);

  const img = (
    <Image
      src={src()}
      style={{
        width: size(),
        height: size(),
        objectFit: "contain",
        animationName: props.spin ? "spin" : undefined,
        animationDuration: props.spin ? 1000 : undefined,
        animationTimingFunction: props.spin ? "linear" : undefined,
        animationIterationCount: props.spin ? "infinite" : undefined,
        transform: props.rotate ? [{ rotate: `${props.rotate}deg` }] : undefined,
      }}
    />
  );

  return (
    <View
      class={props.class}
      accessibilityLabel={props.accessibilityLabel}
      onPress={clickable() ? () => { props.onClick?.(); props.onPress?.(); } : undefined}
      style={mergeStyles(
        {
          width: size(),
          height: size(),
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          cursor: clickable() ? "pointer" : undefined,
        },
        props.style,
      )}
    >
      {img}
    </View>
  );
}

/**
 * Ant Design `createFromIconfontCN` compatible factory accepting a map of SVG definitions.
 */
export function createFromIconfontCN(options: {
  scriptUrl?: string | string[];
  extraCommonProps?: Partial<IconProps>;
  symbols?: Record<string, string>;
}): (props: Omit<IconProps, "name"> & { type: string }) => JSX.Element {
  const map = options.symbols ?? {};
  return (props) => {
    const svg = map[props.type];
    return (
      <Icon
        {...options.extraCommonProps}
        {...props}
        svg={svg}
        name={svg ? undefined : (props.type as IconName)}
      />
    );
  };
}

export const ALL_ICON_NAMES: IconName[] = [
  "check", "check-circle", "check-circle-filled", "close", "close-circle", "close-circle-filled",
  "info-circle", "info-circle-filled", "exclamation-circle", "exclamation-circle-filled",
  "warning", "warning-filled", "loading", "search", "plus", "minus", "plus-circle", "minus-circle",
  "plus-square", "minus-square", "edit", "delete", "copy", "check-square", "eye", "eye-invisible",
  "up", "down", "left", "right", "double-left", "double-right", "caret-up", "caret-down",
  "arrow-up", "arrow-down", "arrow-left", "arrow-right", "swap", "swap-right", "vertical-align-top",
  "menu-fold", "menu-unfold", "bars", "ellipsis", "more", "setting", "user", "team", "home",
  "mail", "bell", "calendar", "clock-circle", "star", "star-filled", "heart", "heart-filled",
  "like", "dislike", "lock", "unlock", "key", "safety", "shield", "link", "paper-clip", "upload",
  "download", "cloud-upload", "inbox", "file", "file-text", "file-image", "folder", "folder-open",
  "picture", "camera", "video", "zoom-in", "zoom-out", "rotate-left", "rotate-right",
  "swap-horizontal", "swap-vertical", "fullscreen", "fullscreen-exit", "reload", "sync", "filter",
  "sort-ascending", "sort-descending", "question-circle", "sun", "moon", "global", "skin",
  "bg-colors", "appstore", "unordered-list", "code", "bulb", "thunderbolt", "rocket", "github",
  "compass", "dashboard", "table", "form", "layout", "message", "notification", "tag", "tags",
  "smile", "environment", "phone", "laptop", "mobile", "shopping-cart", "dollar", "trophy", "fire",
  "crown", "gift", "pushpin", "export", "import", "logout", "login", "clear", "holder",
  "column-height", "border", "play-circle", "pause-circle", "sound", "qrcode", "scan", "api",
  "bug", "experiment", "sliders", "pie-chart", "bar-chart", "line-chart", "branches", "apartment",
  "block", "customer-service", "comment", "send", "share-alt", "book", "read",
  "safety-certificate", "verified", "compass-filled", "tool", "highlight", "enter", "undo", "redo",
];

export default Icon;
