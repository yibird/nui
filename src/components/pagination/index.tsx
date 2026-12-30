import { batch, computed, signal, Text, View } from "nsh";
import type { JSX, ViewStyle } from "nsh";
import { Button, Input } from "nsh/base";
import { useBreakpoint, useMergedState } from "../_hooks";
import { motionDuration, useWave } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import type { PaginationLocale as BasePaginationLocale } from "../../locale/interface";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, useLocale } from "../config-provider";
import { DoubleLeft, DoubleRight, Left, renderTintedNode, Right } from "../_icons";
import { Select } from "../select";
import type { PaginationOnChangeInfo, PaginationProps } from "./types";

export type { PaginationLocale, PaginationPosition, PaginationSize, PaginationOnChangeInfo, PaginationSemanticClassNames, PaginationSemanticStyles, PaginationClassNamesType, PaginationStylesType, ItemRenderFn, PaginationSizeChangerProps, PaginationEmits, PaginationEmitsProps, PaginationProps, PaginationConfig, InternalPaginationProps } from "./types";

type PageToken =
  | { kind: "page"; page: number }
  | { kind: "jump-prev"; target: number }
  | { kind: "jump-next"; target: number };

function buildPageList(current: number, totalPages: number, showLessItems: boolean): PageToken[] {
  if (totalPages <= 0) return [];
  const buffer = showLessItems ? 1 : 2;
  const jumpStep = showLessItems ? 3 : 5;
  const maxFull = 3 + buffer * 2;

  if (totalPages <= maxFull) {
    return Array.from({ length: totalPages }, (_, i) => ({ kind: "page", page: i + 1 }));
  }

  let left = Math.max(1, current - buffer);
  let right = Math.min(totalPages, current + buffer);

  if (current - 1 <= buffer) {
    right = 1 + buffer * 2;
  }
  if (totalPages - current <= buffer) {
    left = totalPages - buffer * 2;
  }

  const out: PageToken[] = [];
  if (left > 1) {
    out.push({ kind: "page", page: 1 });
    if (left > 2) {
      out.push({ kind: "jump-prev", target: Math.max(1, current - jumpStep) });
    }
  }
  for (let p = left; p <= right; p += 1) {
    out.push({ kind: "page", page: p });
  }
  if (right < totalPages) {
    if (right < totalPages - 1) {
      out.push({ kind: "jump-next", target: Math.min(totalPages, current + jumpStep) });
    }
    out.push({ kind: "page", page: totalPages });
  }
  return out;
}

const DIGITS_ONLY_RE = /[^0-9]/g;

export function Pagination(props: PaginationProps): JSX.Element {
  const { componentSize, direction } = useConfig();
  const isRtl = () => direction() === "rtl";
  const globalLocale = useLocale();
  const { token } = useToken();
  const screens = useBreakpoint();

  const jumpInput = signal("");
  const jumpHover = signal(false);
  const jumpFocus = signal(false);
  const simpleInput = signal<string | null>(null);
  const simpleHover = signal(false);
  const simpleFocus = signal(false);

  const [rawPageSize, setPageSize] = useMergedState<number>(10, {
    value: () => props.pageSize,
    defaultValue: () => props.defaultPageSize,
  });

  const total = () => Math.max(0, props.total ?? 0);
  const pageSize = () => Math.max(1, rawPageSize());
  const totalPages = () => (total() === 0 ? 0 : Math.ceil(total() / pageSize()));

  const [rawCurrent, setCurrent] = useMergedState<number>(1, {
    value: () => props.current,
    defaultValue: () => props.defaultCurrent,
  });

  const current = () => (totalPages() === 0 ? 1 : Math.min(Math.max(1, rawCurrent()), totalPages()));

  const mergedLocale = computed<BasePaginationLocale>(() => ({
    ...globalLocale().Pagination,
    ...(props.locale ?? {}),
  }));

  const isCompactResp = () => Boolean(props.responsive && !screens().sm);

  const sizeKey = () => {
    if (isCompactResp()) return "small";
    const s = props.size === "default" ? "middle" : (props.size ?? componentSize());
    return normalizeSize(s);
  };

  const isSimple = () => Boolean(props.simple);
  const simpleReadOnly = () =>
    typeof props.simple === "object" && props.simple !== null && Boolean(props.simple.readOnly);

  const itemSize = () => {
    if (isSimple() && sizeKey() !== "large") return token().controlHeightSM;
    return sizeKey() === "small"
      ? token().controlHeightSM
      : sizeKey() === "large"
        ? token().controlHeightLG
        : token().controlHeight;
  };
  const itemRadius = () =>
    sizeKey() === "small"
      ? token().borderRadiusSM
      : sizeKey() === "large"
        ? token().borderRadiusLG
        : token().borderRadius;
  const fontSize = () => (sizeKey() === "small" ? token().fontSizeSM : sizeKey() === "large" ? token().fontSizeLG : token().fontSize);
  const gap = () => (sizeKey() === "small" ? 4 : sizeKey() === "large" ? 12 : 8);
  const inputWidth = () => (sizeKey() === "small" ? 44 : 50);

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));

  const pageSizeOptions = computed<number[]>(() => {
    const opts = props.pageSizeOptions ?? [10, 20, 50, 100];
    const list = opts.map((o) => Number(o)).filter((n) => Number.isFinite(n) && n > 0);
    const cur = pageSize();
    if (!list.includes(cur)) {
      list.push(cur);
      list.sort((a, b) => a - b);
    }
    return list;
  });

  const showSizeChanger = () => {
    if (props.showSizeChanger !== undefined) return Boolean(props.showSizeChanger);
    if (isSimple()) return false;
    return total() > (props.totalBoundaryShowSizeChanger ?? 50);
  };

  const goTo = (nextPage: number, type: PaginationOnChangeInfo["type"] = "page") => {
    if (props.disabled || totalPages() === 0) return;
    const clamped = Math.min(Math.max(1, Math.floor(nextPage)), totalPages());
    simpleInput.set(null);
    if (clamped !== current()) {
      setCurrent(clamped);
      props.onChange?.(clamped, pageSize(), { type });
    }
  };

  const handlePageSizeChange = (nextSize: number) => {
    if (props.disabled || nextSize === pageSize()) return;
    const newTotalPages = total() === 0 ? 0 : Math.ceil(total() / nextSize);
    const nextPage = newTotalPages === 0 ? 1 : Math.min(current(), newTotalPages);
    batch(() => {
      setPageSize(nextSize);
      setCurrent(nextPage);
      simpleInput.set(null);
    });
    props.onShowSizeChange?.(nextPage, nextSize);
    props.onChange?.(nextPage, nextSize, { type: "page-size" });
  };

  const commitJump = (raw: string, type: "quick-jumper" | "page") => {
    const num = parseInt(raw.trim(), 10);
    batch(() => {
      if (Number.isFinite(num)) {
        goTo(num, type);
      }
      jumpInput.set("");
      simpleInput.set(null);
    });
  };

  const itemBaseStyle = (active = false, disabled = false): ViewStyle => ({
    minWidth: itemSize(),
    height: itemSize(),
    paddingHorizontal: sizeKey() === "small" ? 4 : 6,
    borderRadius: itemRadius(),
    borderWidth: 1,
    borderColor: active
      ? disabled
        ? "transparent"
        : token().colorPrimary
      : "transparent",
    backgroundColor: active
      ? disabled
        ? token().colorFill
        : token().colorBgContainer
      : "transparent",
    alignItems: "center",
    justifyContent: "center",
    cursor: disabled ? "not-allowed" : "pointer",
    transitionProperty: "background-color, border-color, color",
    transitionDuration: motionDuration(token(), 200),
  });

  const focusStyle = () => ({
    outlineWidth: 2,
    outlineOffset: 1,
    outlineColor: token().colorPrimaryBorder,
    outlineStyle: "solid" as const,
  });

  const justifyContent = () => {
    if (props.align === "center") return "center";
    if (props.align === "end") return "flex-end";
    return "flex-start";
  };

  const wrapItemRender = (
    page: number,
    type: "page" | "prev" | "next" | "jump-prev" | "jump-next",
    el: JSX.Element,
  ) => (props.itemRender ? props.itemRender(page, type, el) : el);

  const range = (): [number, number] => {
    const t = total();
    if (t === 0) return [0, 0];
    return [(current() - 1) * pageSize() + 1, Math.min(t, current() * pageSize())];
  };

  const prevDisabled = () => Boolean(props.disabled || totalPages() === 0 || current() <= 1);
  const nextDisabled = () => Boolean(props.disabled || totalPages() === 0 || current() >= totalPages());

  const prevBtn = () => {
    const iconColor = () => (prevDisabled() ? token().colorTextDisabled : token().colorText);
    const iconEl =
      props.prevIcon !== undefined
        ? renderTintedNode(props.prevIcon, iconColor)
        : isRtl()
          ? <Right size={12} color={iconColor()} />
          : <Left size={12} color={iconColor()} />;
    return (
      <Button
        disabled={prevDisabled()}
        accessibilityLabel={mergedLocale().prev_page}
        tooltip={props.showTitle === false ? undefined : mergedLocale().prev_page}
        focusVisibleStyle={focusStyle()}
        onPress={() => goTo(current() - 1, "prev")}
        class={semantic().classes.item}
        style={mergeStyles(itemBaseStyle(false, prevDisabled()), semantic().styles.item)}
        hoverStyle={prevDisabled() ? undefined : { backgroundColor: token().colorBgTextHover }}
        activeStyle={prevDisabled() ? undefined : { backgroundColor: token().colorBgTextActive }}
      >
        {wrapItemRender(Math.max(1, current() - 1), "prev", iconEl)}
      </Button>
    );
  };

  const nextBtn = () => {
    const iconColor = () => (nextDisabled() ? token().colorTextDisabled : token().colorText);
    const iconEl =
      props.nextIcon !== undefined
        ? renderTintedNode(props.nextIcon, iconColor)
        : isRtl()
          ? <Left size={12} color={iconColor()} />
          : <Right size={12} color={iconColor()} />;
    return (
      <Button
        disabled={nextDisabled()}
        accessibilityLabel={mergedLocale().next_page}
        tooltip={props.showTitle === false ? undefined : mergedLocale().next_page}
        focusVisibleStyle={focusStyle()}
        onPress={() => goTo(current() + 1, "next")}
        class={semantic().classes.item}
        style={mergeStyles(itemBaseStyle(false, nextDisabled()), semantic().styles.item)}
        hoverStyle={nextDisabled() ? undefined : { backgroundColor: token().colorBgTextHover }}
        activeStyle={nextDisabled() ? undefined : { backgroundColor: token().colorBgTextActive }}
      >
        {wrapItemRender(Math.max(1, Math.min(totalPages(), current() + 1)), "next", iconEl)}
      </Button>
    );
  };

  const showLess = () => Boolean(props.showLessItems || isCompactResp());

  const shouldHide = () => Boolean(props.hideOnSinglePage && totalPages() <= 1);

  return (
    <If when={!shouldHide()}>
      <View
        class={cx(
          props.rootClass,
          props.class,
          semantic().classes.root,
        )}
        style={mergeStyles(
          {
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: justifyContent(),
            gap: gap(),
          },
          semantic().styles.root,
          props.style,
        )}
      >
        <If when={props.showTotal}>
          {() => (
            <View style={{ marginRight: 0 }}>
              {renderNode(props.showTotal!(total(), range()), {
                color: props.disabled ? token().colorTextDisabled : token().colorText,
                fontSize: fontSize(),
              })}
            </View>
          )}
        </If>

        <If when={isSimple()}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 0 }}>
            {prevBtn()}
            <If when={simpleReadOnly()}>
              <Text style={{ color: props.disabled ? token().colorTextDisabled : token().colorText, fontSize: fontSize(), marginLeft: 4 }}>
                {`${totalPages() === 0 ? 0 : current()}/${totalPages()}`}
              </Text>
            </If>
            <If when={!simpleReadOnly()}>
              <>
                <View style={{ marginLeft: 4 }}>
                  <Input
                    value={simpleInput() !== null ? simpleInput()! : String(totalPages() === 0 ? 0 : current())}
                    disabled={props.disabled}
                    keyboardType="numeric"
                    onMouseEnter={() => simpleHover.set(true)}
                    onMouseLeave={() => simpleHover.set(false)}
                    onFocus={() => simpleFocus.set(true)}
                    onChange={(e) => simpleInput.set(e.value.replace(DIGITS_ONLY_RE, ""))}
                    onSubmit={(e) => commitJump(e.text, "page")}
                    onBlur={() => {
                      simpleFocus.set(false);
                      const v = simpleInput();
                      if (v !== null) commitJump(v, "page");
                    }}
                    style={{
                      width: inputWidth(),
                      height: itemSize(),
                      textAlign: "center",
                      paddingHorizontal: 4,
                      borderRadius: itemRadius(),
                      borderWidth: 1,
                      borderColor: props.disabled
                        ? token().colorBorder
                        : simpleFocus()
                          ? token().colorPrimary
                          : simpleHover()
                            ? token().colorPrimaryHover
                            : token().colorBorder,
                      boxShadow:
                        simpleFocus() && !props.disabled && token().focusOutline
                          ? `0 0 0 ${token().controlOutlineWidth}px ${token().controlOutline}`
                          : undefined,
                      backgroundColor: props.disabled ? token().colorBgContainerDisabled : token().colorBgContainer,
                      color: props.disabled ? token().colorTextDisabled : token().colorText,
                      fontSize: fontSize(),
                      cursor: props.disabled ? "not-allowed" : "text",
                      transitionProperty: "border-color",
                      transitionDuration: motionDuration(token(), 200),
                    }}
                  />
                </View>
                <Text style={{ color: props.disabled ? token().colorTextDisabled : token().colorTextDescription, fontSize: fontSize(), marginHorizontal: 12 }}>/</Text>
                <Text style={{ color: props.disabled ? token().colorTextDisabled : token().colorText, fontSize: fontSize(), marginRight: 4 }}>
                  {String(totalPages())}
                </Text>
              </>
            </If>
            {nextBtn()}
            <If when={showSizeChanger()}>
              {() => {
                const changerCfg =
                  typeof props.showSizeChanger === "object" && props.showSizeChanger !== null
                    ? props.showSizeChanger
                    : undefined;
                const allowSearch = changerCfg && "showSearch" in changerCfg ? Boolean(changerCfg.showSearch) : true;
                const changerDisabled = Boolean(props.disabled || changerCfg?.disabled);
                return (
                  <View style={{ marginLeft: 8 }}>
                    <Select
                      size={sizeKey() === "large" ? "large" : "small"}
                      showSearch={allowSearch}
                      disabled={changerDisabled}
                      popupMatchSelectWidth={false}
                      value={pageSize()}
                      options={pageSizeOptions().map((opt) => ({
                        value: opt,
                        label: `${opt} ${mergedLocale().items_per_page}`,
                      }))}
                      onChange={(val) => {
                        const next = Number(val);
                        if (Number.isFinite(next) && next > 0) handlePageSizeChange(next);
                      }}
                    />
                  </View>
                );
              }}
            </If>
          </View>
        </If>

        <If when={!isSimple()}>
          <>
            {prevBtn()}

            <Each
              of={buildPageList(current(), totalPages(), showLess())}
              key={(tok) => (tok.kind === "page" ? `p-${tok.page}` : tok.kind)}
            >
              {(tok) => {
                const t = tok();
                if (t.kind === "jump-prev") {
                  const jumpPrevHover = signal(false);
                  return (
                    <Button
                      disabled={props.disabled}
                      accessibilityLabel={showLess() ? mergedLocale().prev_3 : mergedLocale().prev_5}
                      tooltip={props.showTitle === false ? undefined : (showLess() ? mergedLocale().prev_3 : mergedLocale().prev_5)}
                      focusVisibleStyle={focusStyle()}
                      onPress={() => {
                        jumpPrevHover.set(false);
                        const cur = tok();
                        goTo(cur.kind === "jump-prev" ? cur.target : Math.max(1, current() - (showLess() ? 3 : 5)), "jump-prev");
                      }}
                      onMouseEnter={() => jumpPrevHover.set(true)}
                      onMouseLeave={() => jumpPrevHover.set(false)}
                      class={semantic().classes.item}
                      style={mergeStyles(itemBaseStyle(false, props.disabled), semantic().styles.item)}
                    >
                      {() => {
                        const cur = tok();
                        const target = cur.kind === "jump-prev" ? cur.target : t.target;
                        const iconEl =
                          props.jumpPrevIcon !== undefined
                            ? renderTintedNode(props.jumpPrevIcon, () => (props.disabled ? token().colorTextDisabled : token().colorPrimary))
                            : jumpPrevHover() && !props.disabled
                              ? (isRtl() ? <DoubleRight size={12} color={token().colorPrimary} /> : <DoubleLeft size={12} color={token().colorPrimary} />)
                              : <Text style={{ color: token().colorTextQuaternary, fontSize: fontSize(), letterSpacing: 2, transitionProperty: "color", transitionDuration: motionDuration(token(), 200) }}>•••</Text>;
                        return wrapItemRender(target, "jump-prev", iconEl);
                      }}
                    </Button>
                  );
                }
                if (t.kind === "jump-next") {
                  const jumpNextHover = signal(false);
                  return (
                    <Button
                      disabled={props.disabled}
                      accessibilityLabel={showLess() ? mergedLocale().next_3 : mergedLocale().next_5}
                      tooltip={props.showTitle === false ? undefined : (showLess() ? mergedLocale().next_3 : mergedLocale().next_5)}
                      focusVisibleStyle={focusStyle()}
                      onPress={() => {
                        jumpNextHover.set(false);
                        const cur = tok();
                        goTo(cur.kind === "jump-next" ? cur.target : Math.min(totalPages(), current() + (showLess() ? 3 : 5)), "jump-next");
                      }}
                      onMouseEnter={() => jumpNextHover.set(true)}
                      onMouseLeave={() => jumpNextHover.set(false)}
                      class={semantic().classes.item}
                      style={mergeStyles(itemBaseStyle(false, props.disabled), semantic().styles.item)}
                    >
                      {() => {
                        const cur = tok();
                        const target = cur.kind === "jump-next" ? cur.target : t.target;
                        const iconEl =
                          props.jumpNextIcon !== undefined
                            ? renderTintedNode(props.jumpNextIcon, () => (props.disabled ? token().colorTextDisabled : token().colorPrimary))
                            : jumpNextHover() && !props.disabled
                              ? (isRtl() ? <DoubleLeft size={12} color={token().colorPrimary} /> : <DoubleRight size={12} color={token().colorPrimary} />)
                              : <Text style={{ color: token().colorTextQuaternary, fontSize: fontSize(), letterSpacing: 2, transitionProperty: "color", transitionDuration: motionDuration(token(), 200) }}>•••</Text>;
                        return wrapItemRender(target, "jump-next", iconEl);
                      }}
                    </Button>
                  );
                }
                const active = () => current() === t.page;
                const itemHover = signal(false);
                const wave = useWave();
                const textEl = (
                  <Text
                    style={{
                      color: props.disabled
                        ? token().colorTextDisabled
                        : active()
                          ? itemHover()
                            ? token().colorPrimaryHover
                            : token().colorPrimary
                          : token().colorText,
                      fontSize: fontSize(),
                      fontWeight: active() ? 600 : 400,
                      transitionProperty: "color",
                      transitionDuration: motionDuration(token(), 200),
                    }}
                  >
                    {String(t.page)}
                  </Text>
                );
                return (
                  <Button
                    disabled={props.disabled}
                    selected={active()}
                    tooltip={props.showTitle === false ? undefined : String(t.page)}
                    focusVisibleStyle={focusStyle()}
                    onPress={() => {
                      if (!props.disabled) wave.trigger(token().colorPrimary);
                      goTo(t.page, "page");
                    }}
                    onMouseEnter={() => itemHover.set(true)}
                    onMouseLeave={() => itemHover.set(false)}
                    class={semantic().classes.item}
                    style={mergeStyles(
                      { position: "relative" },
                      itemBaseStyle(active(), props.disabled),
                      active() && !props.disabled && itemHover() ? { borderColor: token().colorPrimaryHover } : undefined,
                      semantic().styles.item,
                    )}
                    hoverStyle={
                      props.disabled || active() ? undefined : { backgroundColor: token().colorBgTextHover }
                    }
                    activeStyle={
                      props.disabled || active() ? undefined : { backgroundColor: token().colorBgTextActive }
                    }
                  >
                    {wave.view({ borderRadius: itemRadius(), borderWidth: 1 })}
                    {wrapItemRender(t.page, "page", textEl)}
                  </Button>
                );
              }}
            </Each>

            {nextBtn()}

            <If when={showSizeChanger() || Boolean(props.showQuickJumper)}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginLeft: sizeKey() === "small" ? 0 : 8,
                  gap: sizeKey() === "small" ? 4 : 8,
                }}
              >
                <If when={showSizeChanger()}>
                  {() => {
                    const changerCfg =
                      typeof props.showSizeChanger === "object" && props.showSizeChanger !== null
                        ? props.showSizeChanger
                        : undefined;
                    const allowSearch = changerCfg && "showSearch" in changerCfg ? Boolean(changerCfg.showSearch) : true;
                    const changerDisabled = Boolean(props.disabled || changerCfg?.disabled);
                    return (
                      <Select
                        size={sizeKey() === "large" ? "large" : sizeKey() === "small" ? "small" : "middle"}
                        showSearch={allowSearch}
                        disabled={changerDisabled}
                        popupMatchSelectWidth={false}
                        value={pageSize()}
                        options={pageSizeOptions().map((opt) => ({
                          value: opt,
                          label: `${opt} ${mergedLocale().items_per_page}`,
                        }))}
                        onChange={(val) => {
                          const next = Number(val);
                          if (Number.isFinite(next) && next > 0) handlePageSizeChange(next);
                        }}
                      />
                    );
                  }}
                </If>

                <If when={props.showQuickJumper}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        color: props.disabled ? token().colorTextDisabled : token().colorText,
                        fontSize: fontSize(),
                      }}
                    >
                      {mergedLocale().jump_to}
                    </Text>
                    <View style={{ marginHorizontal: sizeKey() === "small" ? 4 : 8 }}>
                      <Input
                        value={jumpInput()}
                        disabled={props.disabled}
                        keyboardType="numeric"
                        onMouseEnter={() => jumpHover.set(true)}
                        onMouseLeave={() => jumpHover.set(false)}
                        onFocus={() => jumpFocus.set(true)}
                        onChange={(e) => jumpInput.set(e.value.replace(DIGITS_ONLY_RE, ""))}
                        onSubmit={(e) => commitJump(e.text, "quick-jumper")}
                        onBlur={() => {
                          jumpFocus.set(false);
                          const hasGoButton =
                            typeof props.showQuickJumper === "object" &&
                            props.showQuickJumper !== null &&
                            props.showQuickJumper.goButton !== undefined &&
                            props.showQuickJumper.goButton !== false;
                          if (!hasGoButton) {
                            commitJump(jumpInput(), "quick-jumper");
                          }
                        }}
                        style={{
                          width: inputWidth(),
                          height: itemSize(),
                          textAlign: "center",
                          paddingHorizontal: 6,
                          borderRadius: itemRadius(),
                          borderWidth: 1,
                          borderColor: props.disabled
                            ? token().colorBorder
                            : jumpFocus()
                              ? token().colorPrimary
                              : jumpHover()
                                ? token().colorPrimaryHover
                                : token().colorBorder,
                          boxShadow:
                            jumpFocus() && !props.disabled && token().focusOutline
                              ? `0 0 0 ${token().controlOutlineWidth}px ${token().controlOutline}`
                              : undefined,
                          backgroundColor: props.disabled ? token().colorBgContainerDisabled : token().colorBgContainer,
                          color: props.disabled ? token().colorTextDisabled : token().colorText,
                          fontSize: fontSize(),
                          transitionProperty: "border-color, box-shadow",
                          transitionDuration: motionDuration(token(), 200),
                        }}
                      />
                    </View>
                    <Text
                      style={{
                        color: props.disabled ? token().colorTextDisabled : token().colorText,
                        fontSize: fontSize(),
                      }}
                    >
                      {mergedLocale().page}
                    </Text>
                    <If
                      when={
                        typeof props.showQuickJumper === "object" &&
                        props.showQuickJumper !== null &&
                        props.showQuickJumper.goButton !== undefined &&
                        props.showQuickJumper.goButton !== false
                      }
                    >
                      {() => {
                        const goWave = useWave();
                        const goBtnContent = () => {
                          const raw = (props.showQuickJumper as { goButton?: JSX.Element }).goButton;
                          return raw === true ? mergedLocale().jump_to_confirm : raw;
                        };
                        return (
                          <Button
                            disabled={props.disabled}
                            focusVisibleStyle={focusStyle()}
                            hoverStyle={props.disabled ? undefined : { borderColor: token().colorPrimaryHover }}
                            activeStyle={props.disabled ? undefined : { borderColor: token().colorPrimaryActive, backgroundColor: token().colorFillAlter }}
                            onPress={() => {
                              if (!props.disabled) goWave.trigger(token().colorPrimary);
                              commitJump(jumpInput(), "quick-jumper");
                            }}
                            style={{
                              position: "relative",
                              height: itemSize(),
                              marginLeft: sizeKey() === "small" ? 4 : 8,
                              paddingHorizontal: 8,
                              borderRadius: itemRadius(),
                              borderWidth: 1,
                              borderColor: props.disabled ? token().colorBorderDisabled : token().colorBorder,
                              backgroundColor: props.disabled ? token().colorBgContainerDisabled : token().colorBgContainer,
                              justifyContent: "center",
                              alignItems: "center",
                              cursor: props.disabled ? "not-allowed" : "pointer",
                              transitionProperty: "background-color, border-color, color",
                              transitionDuration: motionDuration(token(), 200),
                            }}
                          >
                            {goWave.view({ borderRadius: itemRadius(), borderWidth: 1 })}
                            {renderTintedNode(
                              goBtnContent(),
                              () => (props.disabled ? token().colorTextDisabled : token().colorText),
                              { color: props.disabled ? token().colorTextDisabled : token().colorText, fontSize: fontSize() },
                            )}
                          </Button>
                        );
                      }}
                    </If>
                  </View>
                </If>
              </View>
            </If>
          </>
        </If>
      </View>
    </If>
  );
}

export default Pagination;
