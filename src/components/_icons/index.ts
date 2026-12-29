export {
  SvgIcon,
  IconColorContext,
  bindIconColor,
  renderTintedNode,
  registerIconColorSetter,
  encodeSvgUri,
  strokeSvg,
  fillSvg,
  createSvgIcon,
  type InternalIconProps,
  type SvgIconProps,
} from "./IconBase";

export { Bars, buildBarsSvg } from "./Bars";
export { Calendar, buildCalendarSvg } from "./Calendar";
export { CaretDown, buildCaretDownSvg } from "./CaretDown";
export { CaretUp, buildCaretUpSvg } from "./CaretUp";
export { Check, buildCheckSvg } from "./Check";
export { CheckCircleFilled, buildCheckCircleFilledSvg } from "./CheckCircleFilled";
export { ClockCircle, buildClockCircleSvg } from "./ClockCircle";
export { Close, buildCloseSvg } from "./Close";
export { CloseCircleFilled, buildCloseCircleFilledSvg } from "./CloseCircleFilled";
export { Copy, buildCopySvg } from "./Copy";
export { Delete, buildDeleteSvg } from "./Delete";
export { DoubleLeft, buildDoubleLeftSvg } from "./DoubleLeft";
export { DoubleRight, buildDoubleRightSvg } from "./DoubleRight";
export { Down, buildDownSvg } from "./Down";
export { Download, buildDownloadSvg } from "./Download";
export { Edit, buildEditSvg } from "./Edit";
export { Ellipsis, buildEllipsisSvg } from "./Ellipsis";
export { Enter, buildEnterSvg } from "./Enter";
export { ExclamationCircleFilled, buildExclamationCircleFilledSvg } from "./ExclamationCircleFilled";
export { Eye, buildEyeSvg } from "./Eye";
export { EyeInvisible, buildEyeInvisibleSvg } from "./EyeInvisible";
export { File, buildFileSvg } from "./File";
export { FileText, buildFileTextSvg } from "./FileText";
export { Filter, buildFilterSvg } from "./Filter";
export { Folder, buildFolderSvg } from "./Folder";
export { FolderOpen, buildFolderOpenSvg } from "./FolderOpen";
export { Inbox, buildInboxSvg } from "./Inbox";
export { InfoCircleFilled, buildInfoCircleFilledSvg } from "./InfoCircleFilled";
export { Left, buildLeftSvg } from "./Left";
export { Loading, buildLoadingSvg } from "./Loading";
export { Minus, buildMinusSvg } from "./Minus";
export { MinusSquare, buildMinusSquareSvg } from "./MinusSquare";
export { PaperClip, buildPaperClipSvg } from "./PaperClip";
export { Picture, buildPictureSvg } from "./Picture";
export { Plus, buildPlusSvg } from "./Plus";
export { PlusSquare, buildPlusSquareSvg } from "./PlusSquare";
export { QuestionCircle, buildQuestionCircleSvg } from "./QuestionCircle";
export { Reload, buildReloadSvg } from "./Reload";
export { Right, buildRightSvg } from "./Right";
export { RotateLeft, buildRotateLeftSvg } from "./RotateLeft";
export { RotateRight, buildRotateRightSvg } from "./RotateRight";
export { Search, buildSearchSvg } from "./Search";
export { StarFilled, buildStarFilledSvg } from "./StarFilled";
export { SwapHorizontal, buildSwapHorizontalSvg } from "./SwapHorizontal";
export { SwapRight, buildSwapRightSvg } from "./SwapRight";
export { SwapVertical, buildSwapVerticalSvg } from "./SwapVertical";
export { Up, buildUpSvg } from "./Up";
export { Upload, buildUploadSvg } from "./Upload";
export { VerticalAlignTop, buildVerticalAlignTopSvg } from "./VerticalAlignTop";
export { ZoomIn, buildZoomInSvg } from "./ZoomIn";
export { ZoomOut, buildZoomOutSvg } from "./ZoomOut";

import { buildBarsSvg } from "./Bars";
import { buildCalendarSvg } from "./Calendar";
import { buildCaretDownSvg } from "./CaretDown";
import { buildCaretUpSvg } from "./CaretUp";
import { buildCheckSvg } from "./Check";
import { buildCheckCircleFilledSvg } from "./CheckCircleFilled";
import { buildClockCircleSvg } from "./ClockCircle";
import { buildCloseSvg } from "./Close";
import { buildCloseCircleFilledSvg } from "./CloseCircleFilled";
import { buildCopySvg } from "./Copy";
import { buildDeleteSvg } from "./Delete";
import { buildDoubleLeftSvg } from "./DoubleLeft";
import { buildDoubleRightSvg } from "./DoubleRight";
import { buildDownSvg } from "./Down";
import { buildDownloadSvg } from "./Download";
import { buildEditSvg } from "./Edit";
import { buildEllipsisSvg } from "./Ellipsis";
import { buildEnterSvg } from "./Enter";
import { buildExclamationCircleFilledSvg } from "./ExclamationCircleFilled";
import { buildEyeSvg } from "./Eye";
import { buildEyeInvisibleSvg } from "./EyeInvisible";
import { buildFileSvg } from "./File";
import { buildFileTextSvg } from "./FileText";
import { buildFilterSvg } from "./Filter";
import { buildFolderSvg } from "./Folder";
import { buildFolderOpenSvg } from "./FolderOpen";
import { buildInboxSvg } from "./Inbox";
import { buildInfoCircleFilledSvg } from "./InfoCircleFilled";
import { buildLeftSvg } from "./Left";
import { buildLoadingSvg } from "./Loading";
import { buildMinusSvg } from "./Minus";
import { buildMinusSquareSvg } from "./MinusSquare";
import { buildPaperClipSvg } from "./PaperClip";
import { buildPictureSvg } from "./Picture";
import { buildPlusSvg } from "./Plus";
import { buildPlusSquareSvg } from "./PlusSquare";
import { buildQuestionCircleSvg } from "./QuestionCircle";
import { buildReloadSvg } from "./Reload";
import { buildRightSvg } from "./Right";
import { buildRotateLeftSvg } from "./RotateLeft";
import { buildRotateRightSvg } from "./RotateRight";
import { buildSearchSvg } from "./Search";
import { buildStarFilledSvg } from "./StarFilled";
import { buildSwapHorizontalSvg } from "./SwapHorizontal";
import { buildSwapRightSvg } from "./SwapRight";
import { buildSwapVerticalSvg } from "./SwapVertical";
import { buildUpSvg } from "./Up";
import { buildUploadSvg } from "./Upload";
import { buildVerticalAlignTopSvg } from "./VerticalAlignTop";
import { buildZoomInSvg } from "./ZoomIn";
import { buildZoomOutSvg } from "./ZoomOut";

export const INTERNAL_ICON_BUILDERS: Record<string, (color: string, strokeWidth?: number) => string> = {
  "bars": buildBarsSvg,
  "calendar": buildCalendarSvg,
  "caret-down": buildCaretDownSvg,
  "caret-up": buildCaretUpSvg,
  "check": buildCheckSvg,
  "check-circle-filled": buildCheckCircleFilledSvg,
  "clock-circle": buildClockCircleSvg,
  "close": buildCloseSvg,
  "close-circle-filled": buildCloseCircleFilledSvg,
  "copy": buildCopySvg,
  "delete": buildDeleteSvg,
  "double-left": buildDoubleLeftSvg,
  "double-right": buildDoubleRightSvg,
  "down": buildDownSvg,
  "download": buildDownloadSvg,
  "edit": buildEditSvg,
  "ellipsis": buildEllipsisSvg,
  "enter": buildEnterSvg,
  "exclamation-circle-filled": buildExclamationCircleFilledSvg,
  "eye": buildEyeSvg,
  "eye-invisible": buildEyeInvisibleSvg,
  "file": buildFileSvg,
  "file-text": buildFileTextSvg,
  "filter": buildFilterSvg,
  "folder": buildFolderSvg,
  "folder-open": buildFolderOpenSvg,
  "inbox": buildInboxSvg,
  "info-circle-filled": buildInfoCircleFilledSvg,
  "left": buildLeftSvg,
  "loading": buildLoadingSvg,
  "minus": buildMinusSvg,
  "minus-square": buildMinusSquareSvg,
  "paper-clip": buildPaperClipSvg,
  "picture": buildPictureSvg,
  "plus": buildPlusSvg,
  "plus-square": buildPlusSquareSvg,
  "question-circle": buildQuestionCircleSvg,
  "reload": buildReloadSvg,
  "right": buildRightSvg,
  "rotate-left": buildRotateLeftSvg,
  "rotate-right": buildRotateRightSvg,
  "search": buildSearchSvg,
  "star-filled": buildStarFilledSvg,
  "swap-horizontal": buildSwapHorizontalSvg,
  "swap-right": buildSwapRightSvg,
  "swap-vertical": buildSwapVerticalSvg,
  "up": buildUpSvg,
  "upload": buildUploadSvg,
  "vertical-align-top": buildVerticalAlignTopSvg,
  "zoom-in": buildZoomInSvg,
  "zoom-out": buildZoomOutSvg,
};
