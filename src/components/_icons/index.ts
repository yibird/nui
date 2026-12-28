export {
  SvgIcon,
  IconColorContext,
  bindIconColor,
  registerIconColorSetter,
  encodeSvgUri,
  strokeSvg,
  fillSvg,
  createSvgIcon,
  type InternalIconProps,
  type SvgIconProps,
} from "./IconBase";

export { BarsIcon, buildBarsSvg } from "./BarsIcon";
export { CalendarIcon, buildCalendarSvg } from "./CalendarIcon";
export { CaretDownIcon, buildCaretDownSvg } from "./CaretDownIcon";
export { CaretUpIcon, buildCaretUpSvg } from "./CaretUpIcon";
export { CheckIcon, buildCheckSvg } from "./CheckIcon";
export { CheckCircleFilledIcon, buildCheckCircleFilledSvg } from "./CheckCircleFilledIcon";
export { ClockCircleIcon, buildClockCircleSvg } from "./ClockCircleIcon";
export { CloseIcon, buildCloseSvg } from "./CloseIcon";
export { CloseCircleFilledIcon, buildCloseCircleFilledSvg } from "./CloseCircleFilledIcon";
export { CopyIcon, buildCopySvg } from "./CopyIcon";
export { DeleteIcon, buildDeleteSvg } from "./DeleteIcon";
export { DoubleLeftIcon, buildDoubleLeftSvg } from "./DoubleLeftIcon";
export { DoubleRightIcon, buildDoubleRightSvg } from "./DoubleRightIcon";
export { DownIcon, buildDownSvg } from "./DownIcon";
export { DownloadIcon, buildDownloadSvg } from "./DownloadIcon";
export { EditIcon, buildEditSvg } from "./EditIcon";
export { EllipsisIcon, buildEllipsisSvg } from "./EllipsisIcon";
export { EnterIcon, buildEnterSvg } from "./EnterIcon";
export { ExclamationCircleFilledIcon, buildExclamationCircleFilledSvg } from "./ExclamationCircleFilledIcon";
export { EyeIcon, buildEyeSvg } from "./EyeIcon";
export { EyeInvisibleIcon, buildEyeInvisibleSvg } from "./EyeInvisibleIcon";
export { FileIcon, buildFileSvg } from "./FileIcon";
export { FileTextIcon, buildFileTextSvg } from "./FileTextIcon";
export { FilterIcon, buildFilterSvg } from "./FilterIcon";
export { FolderIcon, buildFolderSvg } from "./FolderIcon";
export { FolderOpenIcon, buildFolderOpenSvg } from "./FolderOpenIcon";
export { InboxIcon, buildInboxSvg } from "./InboxIcon";
export { InfoCircleFilledIcon, buildInfoCircleFilledSvg } from "./InfoCircleFilledIcon";
export { LeftIcon, buildLeftSvg } from "./LeftIcon";
export { LoadingIcon, buildLoadingSvg } from "./LoadingIcon";
export { MinusIcon, buildMinusSvg } from "./MinusIcon";
export { MinusSquareIcon, buildMinusSquareSvg } from "./MinusSquareIcon";
export { PaperClipIcon, buildPaperClipSvg } from "./PaperClipIcon";
export { PictureIcon, buildPictureSvg } from "./PictureIcon";
export { PlusIcon, buildPlusSvg } from "./PlusIcon";
export { PlusSquareIcon, buildPlusSquareSvg } from "./PlusSquareIcon";
export { QuestionCircleIcon, buildQuestionCircleSvg } from "./QuestionCircleIcon";
export { ReloadIcon, buildReloadSvg } from "./ReloadIcon";
export { RightIcon, buildRightSvg } from "./RightIcon";
export { RotateLeftIcon, buildRotateLeftSvg } from "./RotateLeftIcon";
export { RotateRightIcon, buildRotateRightSvg } from "./RotateRightIcon";
export { SearchIcon, buildSearchSvg } from "./SearchIcon";
export { StarFilledIcon, buildStarFilledSvg } from "./StarFilledIcon";
export { SwapHorizontalIcon, buildSwapHorizontalSvg } from "./SwapHorizontalIcon";
export { SwapRightIcon, buildSwapRightSvg } from "./SwapRightIcon";
export { SwapVerticalIcon, buildSwapVerticalSvg } from "./SwapVerticalIcon";
export { UpIcon, buildUpSvg } from "./UpIcon";
export { UploadIcon, buildUploadSvg } from "./UploadIcon";
export { VerticalAlignTopIcon, buildVerticalAlignTopSvg } from "./VerticalAlignTopIcon";
export { ZoomInIcon, buildZoomInSvg } from "./ZoomInIcon";
export { ZoomOutIcon, buildZoomOutSvg } from "./ZoomOutIcon";

import { buildBarsSvg } from "./BarsIcon";
import { buildCalendarSvg } from "./CalendarIcon";
import { buildCaretDownSvg } from "./CaretDownIcon";
import { buildCaretUpSvg } from "./CaretUpIcon";
import { buildCheckSvg } from "./CheckIcon";
import { buildCheckCircleFilledSvg } from "./CheckCircleFilledIcon";
import { buildClockCircleSvg } from "./ClockCircleIcon";
import { buildCloseSvg } from "./CloseIcon";
import { buildCloseCircleFilledSvg } from "./CloseCircleFilledIcon";
import { buildCopySvg } from "./CopyIcon";
import { buildDeleteSvg } from "./DeleteIcon";
import { buildDoubleLeftSvg } from "./DoubleLeftIcon";
import { buildDoubleRightSvg } from "./DoubleRightIcon";
import { buildDownSvg } from "./DownIcon";
import { buildDownloadSvg } from "./DownloadIcon";
import { buildEditSvg } from "./EditIcon";
import { buildEllipsisSvg } from "./EllipsisIcon";
import { buildEnterSvg } from "./EnterIcon";
import { buildExclamationCircleFilledSvg } from "./ExclamationCircleFilledIcon";
import { buildEyeSvg } from "./EyeIcon";
import { buildEyeInvisibleSvg } from "./EyeInvisibleIcon";
import { buildFileSvg } from "./FileIcon";
import { buildFileTextSvg } from "./FileTextIcon";
import { buildFilterSvg } from "./FilterIcon";
import { buildFolderSvg } from "./FolderIcon";
import { buildFolderOpenSvg } from "./FolderOpenIcon";
import { buildInboxSvg } from "./InboxIcon";
import { buildInfoCircleFilledSvg } from "./InfoCircleFilledIcon";
import { buildLeftSvg } from "./LeftIcon";
import { buildLoadingSvg } from "./LoadingIcon";
import { buildMinusSvg } from "./MinusIcon";
import { buildMinusSquareSvg } from "./MinusSquareIcon";
import { buildPaperClipSvg } from "./PaperClipIcon";
import { buildPictureSvg } from "./PictureIcon";
import { buildPlusSvg } from "./PlusIcon";
import { buildPlusSquareSvg } from "./PlusSquareIcon";
import { buildQuestionCircleSvg } from "./QuestionCircleIcon";
import { buildReloadSvg } from "./ReloadIcon";
import { buildRightSvg } from "./RightIcon";
import { buildRotateLeftSvg } from "./RotateLeftIcon";
import { buildRotateRightSvg } from "./RotateRightIcon";
import { buildSearchSvg } from "./SearchIcon";
import { buildStarFilledSvg } from "./StarFilledIcon";
import { buildSwapHorizontalSvg } from "./SwapHorizontalIcon";
import { buildSwapRightSvg } from "./SwapRightIcon";
import { buildSwapVerticalSvg } from "./SwapVerticalIcon";
import { buildUpSvg } from "./UpIcon";
import { buildUploadSvg } from "./UploadIcon";
import { buildVerticalAlignTopSvg } from "./VerticalAlignTopIcon";
import { buildZoomInSvg } from "./ZoomInIcon";
import { buildZoomOutSvg } from "./ZoomOutIcon";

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
