export interface PaginationLocale {
  items_per_page: string;
  jump_to: string;
  jump_to_confirm: string;
  page: string;
  prev_page: string;
  next_page: string;
  prev_5: string;
  next_5: string;
  prev_3: string;
  next_3: string;
  page_size: string;
}

export interface DatePickerLocale {
  placeholder: string;
  yearPlaceholder: string;
  quarterPlaceholder: string;
  monthPlaceholder: string;
  weekPlaceholder: string;
  rangePlaceholder: [string, string];
  rangeYearPlaceholder: [string, string];
  rangeMonthPlaceholder: [string, string];
  rangeWeekPlaceholder: [string, string];
  rangeQuarterPlaceholder: [string, string];
  today: string;
  now: string;
  ok: string;
  clear: string;
  month: string;
  year: string;
  months: string[];
  shortMonths: string[];
  weekdays: string[];
  shortWeekdays: string[];
  yearFormat: string;
  monthFormat: string;
}

export interface TimePickerLocale {
  placeholder: string;
  rangePlaceholder: [string, string];
  now: string;
  ok: string;
}

export interface CalendarLocale {
  year: string;
  month: string;
  today: string;
  months: string[];
  shortMonths: string[];
  weekdays: string[];
  shortWeekdays: string[];
}

export interface Locale {
  locale: string;
  Pagination: PaginationLocale;
  DatePicker: DatePickerLocale;
  TimePicker: TimePickerLocale;
  Calendar: CalendarLocale;
  global: {
    placeholder: string;
    close: string;
    sortable: string;
    clear: string;
    show: string;
    hide: string;
  };
  Table: {
    filterTitle: string;
    filterConfirm: string;
    filterReset: string;
    filterEmptyText: string;
    filterCheckAll: string;
    filterSearchPlaceholder: string;
    emptyText: string;
    selectAll: string;
    selectInvert: string;
    selectNone: string;
    selectionAll: string;
    selectRow: string;
    selectedRow: string;
    selectionMenu: string;
    sortTitle: string;
    expand: string;
    collapse: string;
    expandAll: string;
    collapseAll: string;
    triggerDesc: string;
    triggerAsc: string;
    cancelSort: string;
  };
  Modal: {
    okText: string;
    cancelText: string;
    justOkText: string;
  };
  Tour: {
    Next: string;
    Previous: string;
    Finish: string;
  };
  Popconfirm: {
    cancelText: string;
    okText: string;
  };
  Splitter: {
    toggleStartPanel: string;
    toggleEndPanel: string;
  };
  Transfer: {
    titles: [string, string];
    searchPlaceholder: string;
    itemUnit: string;
    itemsUnit: string;
    remove: string;
    selectCurrent: string;
    removeCurrent: string;
    selectAll: string;
    deselectAll: string;
    removeAll: string;
    selectInvert: string;
  };
  Upload: {
    uploading: string;
    removeFile: string;
    uploadError: string;
    previewFile: string;
    downloadFile: string;
  };
  Empty: {
    description: string;
  };
  Icon: {
    icon: string;
  };
  Text: {
    edit: string;
    copy: string;
    copied: string;
    expand: string;
    collapse: string;
  };
  Carousel: {
    prevSlide: string;
    nextSlide: string;
  };
  Form: {
    optional: string;
    defaultValidateMessages: {
      default: string;
      required: string;
      enum: string;
      whitespace: string;
      date: {
        format: string;
        parse: string;
        invalid: string;
      };
      types: Record<string, string>;
      string: { len: string; min: string; max: string; range: string };
      number: { len: string; min: string; max: string; range: string };
      array: { len: string; min: string; max: string; range: string };
      pattern: { mismatch: string };
    };
  };
  Image: {
    preview: string;
  };
  QRCode: {
    expired: string;
    refresh: string;
    scanned: string;
  };
  ColorPicker: {
    presetEmpty: string;
    transparent: string;
    singleColor: string;
    gradientColor: string;
  };
  Input: {
    otpCell: string;
  };
}
