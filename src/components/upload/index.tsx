import { Button } from "nsh/base";
import { cleanup, effect, Image, Picker, Text, View, computed, signal } from "nsh";
import type { JSX, PickFileFilter, ViewRef } from "nsh";
import { useMergedState } from "../_hooks";
import { motionDuration, useWave } from "../_internal";
import { TriggerActionContext } from "../_internal/TriggerContext";
import { genUid } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { clamp, cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig, useLocale } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { Delete, Download, Eye, File as FileIcon, Inbox, Loading, PaperClip, Plus, renderTintedNode, Upload as UploadIcon } from "../_icons";
import type { UploadListType, UploadFile, ShowUploadListInterface, UploadProps, UploadDraggerProps } from "./types";

export type { UploadFileStatus, UploadListType, UploadFile, UploadChangeParam, UploadRequestOption, ShowUploadListInterface, UploadSemanticName, UploadProps, UploadDraggerProps } from "./types";

export const LIST_IGNORE = "__LIST_IGNORE__";

function defaultIsImage(file: UploadFile): boolean {
  if (file.type?.startsWith("image/")) return true;
  return /\.(png|jpe?g|gif|webp|svg|bmp|ico|avif)(\?.*)?$/i.test(file.name);
}

function isImageAccept(accept?: string): boolean {
  if (!accept) return false;
  const parts = accept.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (parts.length === 0) return false;
  return parts.every((p) => p.startsWith("image/") || /^\.(png|jpe?g|gif|webp|heic|heif|bmp|svg)$/.test(p));
}

function parseAcceptFilters(accept?: string): PickFileFilter[] | undefined {
  if (!accept) return undefined;
  const exts = accept
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (s.startsWith(".") ? s.slice(1) : s.includes("/") ? "" : s))
    .filter(Boolean);
  if (exts.length === 0) return undefined;
  return [{ name: "Accepted files", extensions: exts }];
}

function createThumbUrl(file: File | null | undefined, type?: string): string | undefined {
  if (!file || !type?.startsWith("image/")) return undefined;
  try {
    return typeof URL !== "undefined" && typeof URL.createObjectURL === "function"
      ? URL.createObjectURL(file)
      : undefined;
  } catch {
    return undefined;
  }
}

function UploadComponent<T = unknown>(props: UploadProps<T>): JSX.Element {
  const { token } = useToken();
  const config = useConfig();
  const locale = useLocale();
  const formCtx = useFormItemInputContext();

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const mergedDisabled = () => Boolean(props.disabled ?? config.componentDisabled());
  const listType = (): UploadListType => props.listType ?? "text";
  const showList = () => props.showUploadList !== false;
  const listCfg = (): ShowUploadListInterface<T> =>
    typeof props.showUploadList === "object" ? props.showUploadList : {};
  const triggerWave = useWave();
  const lastPercents = new Map<string, number>();
  const createdUrls = new Set<string>();
  const trackThumbUrl = (file: File | null | undefined, type?: string): string | undefined => {
    const url = createThumbUrl(file, type);
    if (url) createdUrls.add(url);
    return url;
  };
  const revokeIfOwned = (url?: string) => {
    if (url && createdUrls.has(url) && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
      try {
        URL.revokeObjectURL(url);
      } catch {}
      createdUrls.delete(url);
    }
  };
  cleanup(() => {
    for (const url of Array.from(createdUrls)) revokeIfOwned(url);
  });

  const formStatusBorderColor = (fallback: string) => {
    const st = formCtx.status();
    if (st === "error") return token().colorError;
    if (st === "warning") return token().colorWarning;
    return fallback;
  };

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [fileList, setFileList] = useMergedState<UploadFile<T>[]>([], {
    value: () => {
      if (props.fileList !== undefined) return props.fileList;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return Array.isArray(fv) ? (fv as UploadFile<T>[]) : [];
      }
      return undefined;
    },
    defaultValue: () => props.defaultFileList,
  });

  let latestList = fileList();
  effect(() => {
    latestList = fileList();
  });

  const emitList = (next: UploadFile<T>[], changed: UploadFile<T>, event?: { percent: number }) => {
    latestList = next;
    setFileList(next);
    props.onChange?.({ file: changed, fileList: next, event });
    formCtx.onFieldChange?.(next);
  };

  const patchFile = (uid: string, patch: Partial<UploadFile<T>>, event?: { percent: number }) => {
    const cur = latestList;
    let target: UploadFile<T> | null = null;
    const next = cur.map((f) => {
      if (f.uid === uid) {
        target = { ...f, ...patch };
        return target;
      }
      return f;
    });
    if (target) emitList(next, target, event);
  };

  const runUpload = async (item: UploadFile<T>) => {
    const onProgress = (event: { percent: number }) => {
      patchFile(item.uid, { status: "uploading", percent: clamp(event.percent, 0, 100) }, event);
    };
    const onSuccess = (response: T) => {
      patchFile(item.uid, { status: "done", percent: 100, response });
    };
    const onError = (error: unknown) => {
      patchFile(item.uid, { status: "error", error });
    };

    const resolvedData =
      typeof props.data === "function" ? await props.data(item) : props.data;

    if (props.customRequest) {
      const actionUrl = typeof props.action === "function" ? props.action(item) : props.action;
      props.customRequest({
        file: item,
        filename: props.name ?? "file",
        action: actionUrl,
        method: props.method ?? "POST",
        headers: props.headers,
        data: resolvedData,
        withCredentials: props.withCredentials,
        onProgress,
        onSuccess,
        onError,
      });
      return;
    }

    if (props.action && item.originFileObj && typeof fetch === "function") {
      const url = typeof props.action === "function" ? props.action(item) : props.action;
      const fd = new FormData();
      fd.append(props.name ?? "file", item.originFileObj, item.name);
      if (resolvedData) {
        for (const [k, v] of Object.entries(resolvedData)) {
          fd.append(k, String(v));
        }
      }
      fetch(url, {
        method: props.method ?? "POST",
        headers: props.headers,
        credentials: props.withCredentials ? "include" : undefined,
        body: fd,
      })
        .then(async (res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          let body: unknown = undefined;
          try {
            body = await res.json();
          } catch {
            body = await res.text().catch(() => undefined);
          }
          onSuccess(body as T);
        })
        .catch((err) => onError(err));
      return;
    }

    // No backend configured -> mark immediately done
    onSuccess(undefined as unknown as T);
  };

  const ingestFiles = async (incoming: UploadFile<T>[]) => {
    if (mergedDisabled() || incoming.length === 0) return;

    const accepted: UploadFile<T>[] = [];
    const shouldUpload: UploadFile<T>[] = [];

    for (const f of incoming) {
      let currentFile = f;
      if (props.beforeUpload) {
        let res: unknown;
        try {
          res = await props.beforeUpload(f, incoming);
        } catch {
          continue;
        }
        if (res === LIST_IGNORE) continue;
        if (res === false) {
          accepted.push({ ...f, status: f.status === "error" ? "error" : undefined });
          continue;
        }
        if (typeof Blob !== "undefined" && res instanceof Blob) {
          const maybeFile = res as File;
          const nextType = res.type || f.type;
          revokeIfOwned(f.thumbUrl);
          currentFile = {
            ...f,
            originFileObj: res as File,
            size: res.size,
            type: nextType,
            name: typeof maybeFile.name === "string" && maybeFile.name ? maybeFile.name : f.name,
            thumbUrl: trackThumbUrl(res as File, nextType) ?? f.thumbUrl,
          };
        }
      }
      if (currentFile.status === "error") {
        accepted.push(currentFile);
        continue;
      }
      const nextItem: UploadFile<T> = { ...currentFile, status: props.customRequest || props.action ? "uploading" : "done", percent: props.customRequest || props.action ? 0 : 100 };
      accepted.push(nextItem);
      if (props.customRequest || props.action) shouldUpload.push(nextItem);
    }

    if (accepted.length === 0) return;

    const cur = fileList();
    let merged: UploadFile<T>[];
    if (props.maxCount === 1) {
      merged = [accepted[accepted.length - 1]];
    } else {
      merged = [...cur, ...accepted];
      if (props.maxCount !== undefined && props.maxCount > 0) {
        merged = merged.slice(-props.maxCount);
      }
    }

    emitList(merged, accepted[accepted.length - 1]);
    formCtx.onFieldBlur?.();
    for (const u of shouldUpload) {
      if (merged.some((m) => m.uid === u.uid)) void runUpload(u);
    }
  };

  const openPicker = async () => {
    if (mergedDisabled() || props.openFileDialogOnClick === false) return;
    try {
      const useImages =
        isImageAccept(props.accept) ||
        (!props.accept && (listType() === "picture-card" || listType() === "picture-circle"));
      if (useImages) {
        const imgs = await Picker.pickImages({
          multiple: props.multiple ?? false,
          limit: props.maxCount ?? undefined,
        });
        const mapped: UploadFile<T>[] = imgs.map((img) => ({
          uid: genUid("upload"),
          name: img.file.name,
          size: img.file.size,
          type: img.file.type || "image/jpeg",
          thumbUrl: trackThumbUrl(img.file, img.file.type || "image/jpeg"),
          originFileObj: img.file,
          percent: 0,
        }));
        await ingestFiles(mapped);
      } else {
        const picked = await Picker.pickFiles({
          multiple: props.multiple ?? false,
          limit: props.maxCount ?? undefined,
          filters: parseAcceptFilters(props.accept),
        });
        const mapped: UploadFile<T>[] = picked.map((pf) => ({
          uid: genUid("upload"),
          name: pf.name,
          size: pf.size,
          type: pf.type,
          thumbUrl: trackThumbUrl(pf.file, pf.type),
          originFileObj: pf.file,
          status: pf.status === "tooLarge" ? "error" : undefined,
          percent: 0,
        }));
        await ingestFiles(mapped);
      }
    } catch {
      // Cancelled or capability unavailable
      formCtx.onFieldBlur?.();
    }
  };

  const handleRemove = async (file: UploadFile<T>) => {
    if (mergedDisabled()) return;
    if (props.onRemove) {
      const ok = await props.onRemove(file);
      if (ok === false) return;
    }
    const next = fileList().filter((f) => f.uid !== file.uid);
    revokeIfOwned(file.thumbUrl);
    emitList(next, { ...file, status: "removed" });
  };

  const handleFileDrop = (e: {
    uris: string[];
    mimeTypes: string[];
    files: Array<{ file: File | null; name: string; type: string; size: number; status: "read" | "tooLarge" }>;
  }) => {
    if (mergedDisabled()) return;
    const mapped: UploadFile<T>[] =
      e.files.length > 0
        ? e.files.map((pf) => ({
            uid: genUid("upload"),
            name: pf.name,
            size: pf.size,
            type: pf.type,
            thumbUrl: trackThumbUrl(pf.file, pf.type),
            originFileObj: pf.file,
            status: pf.status === "tooLarge" ? "error" : undefined,
            percent: 0,
          }))
        : e.uris.map((uri, i) => ({
            uid: genUid("upload"),
            name: uri.split("/").pop() ?? `file-${i + 1}`,
            url: uri,
            type: e.mimeTypes[i] ?? "",
            percent: 0,
          }));
    props.onDrop?.(mapped);
    void ingestFiles(mapped);
  };

  const canShowRemove = (f: UploadFile<T>) => {
    const sr = listCfg().showRemoveIcon;
    if (typeof sr === "function") return sr(f);
    return sr ?? true;
  };
  const canShowPreview = (f: UploadFile<T>) => {
    const sp = listCfg().showPreviewIcon;
    if (typeof sp === "function") return sp(f);
    return sp ?? Boolean(props.onPreview);
  };
  const canShowDownload = (f: UploadFile<T>) => {
    const sd = listCfg().showDownloadIcon;
    if (typeof sd === "function") return sd(f);
    return sd ?? Boolean(props.onDownload);
  };

  const isCardMode = () => listType() === "picture-card" || listType() === "picture-circle";
  const showTriggerTile = () =>
    props.children !== null &&
    props.children !== false &&
    (!isCardMode() ||
      !showList() ||
      props.maxCount === undefined ||
      props.maxCount === 1 ||
      fileList().length < props.maxCount);
  const parentTrigger = TriggerActionContext();
  let triggerFiredThisTurn = false;
  const fireUploadTrigger = () => {
    if (mergedDisabled() || triggerFiredThisTurn) return;
    triggerFiredThisTurn = true;
    queueMicrotask(() => {
      triggerFiredThisTurn = false;
    });
    void openPicker();
  };

  const renderCardTile = (file: UploadFile<T>) => {
    const isCircle = listType() === "picture-circle";
    const imgSrc = file.thumbUrl ?? file.url;
    const isImg = (props.isImageUrl ?? defaultIsImage)(file) && Boolean(imgSrc);
    const isUploading = file.status === "uploading";
    const tileHovered = signal(false);
    const tileRadius = isCircle ? 51 : token().borderRadiusLG;
    const borderColor = file.status === "error" ? token().colorError : token().colorBorder;
    const actions = {
      remove: () => void handleRemove(file),
      preview: () => props.onPreview?.(file),
      download: () => props.onDownload?.(file),
    };

    const node = (
      <View
        class={semantic().classes.item}
        onMouseEnter={() => tileHovered.set(true)}
        onMouseLeave={() => tileHovered.set(false)}
        style={mergeStyles(
          {
            width: 102,
            height: 102,
            padding: 8,
            borderRadius: tileRadius,
            borderWidth: 1,
            borderStyle: isUploading ? "dashed" : "solid",
            borderColor,
            backgroundColor: isUploading ? token().colorFillAlter : token().colorBgContainer,
            position: "relative",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          },
          semantic().styles.item,
        )}
      >
        <If
          when={isUploading}
          else={
            isImg ? (
              <Image
                src={imgSrc!}
                style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: isCircle ? 43 : token().borderRadiusSM }}
              />
            ) : (
              <View style={{ alignItems: "center", gap: 4, padding: 4 }}>
                <FileIcon size={24} color={file.status === "error" ? token().colorError : token().colorPrimary} />
                <Text style={{ fontSize: 11, color: file.status === "error" ? token().colorError : token().colorText, textAlign: "center", numberOfLines: 2 }}>
                  {file.name}
                </Text>
              </View>
            )
          }
        >
          <View style={{ width: "100%", paddingHorizontal: 8, gap: 6, alignItems: "center" }}>
            <Text style={{ fontSize: 11, color: token().colorTextSecondary }}>{locale().Upload.uploading}</Text>
            <View style={{ width: "100%", height: 2, borderRadius: 1, backgroundColor: token().colorFillSecondary, overflow: "hidden" }}>
              <View
                ref={(r: ViewRef | null) => {
                  const pct = clamp(file.percent ?? 0, 0, 100);
                  const prev = lastPercents.get(file.uid);
                  lastPercents.set(file.uid, pct);
                  if (r && prev !== undefined && prev !== pct && token().motion !== false) {
                    r.animateLayout({ type: "bezier", bezier: [0.4, 0, 0.2, 1], duration: 200 });
                  }
                }}
                style={{ width: `${clamp(file.percent ?? 0, 0, 100)}%`, height: 2, backgroundColor: token().colorPrimary }}
              />
            </View>
          </View>
        </If>

        {/* Full mask hover actions overlay */}
        <If when={(!isUploading && file.status !== "error" && (canShowPreview(file) || canShowDownload(file))) || (canShowRemove(file) && !mergedDisabled())}>
          <View
            style={{
              position: "absolute",
              top: 8,
              left: 8,
              right: 8,
              bottom: 8,
              borderRadius: isCircle ? 43 : token().borderRadiusSM,
              backgroundColor: token().colorBgMask,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              opacity: tileHovered() ? 1 : 0,
              pointerEvents: tileHovered() ? "auto" : "none",
              transitionProperty: "opacity",
              transitionDuration: motionDuration(token(), 300),
            }}
          >
            <If when={!isUploading && file.status !== "error" && canShowPreview(file)}>
              <View
                focusable
                focusVisibleStyle={{
                  outlineWidth: 2,
                  outlineOffset: 1,
                  outlineColor: token().colorPrimaryBorder,
                  outlineStyle: "solid",
                }}
                onPress={() => actions.preview()}
                style={{ cursor: "pointer", padding: 2, borderRadius: token().borderRadiusXS }}
              >
                {(() => {
                  const custom = listCfg().previewIcon;
                  const node = typeof custom === "function" ? custom(file) : custom;
                  return node !== undefined
                    ? renderTintedNode(node, () => token().colorTextLightSolid)
                    : <Eye size={16} color={token().colorTextLightSolid} />;
                })()}
              </View>
            </If>
            <If when={!isUploading && file.status !== "error" && canShowDownload(file)}>
              <View
                focusable
                focusVisibleStyle={{
                  outlineWidth: 2,
                  outlineOffset: 1,
                  outlineColor: token().colorPrimaryBorder,
                  outlineStyle: "solid",
                }}
                onPress={() => actions.download()}
                style={{ cursor: "pointer", padding: 2, borderRadius: token().borderRadiusXS }}
              >
                {(() => {
                  const custom = listCfg().downloadIcon;
                  const node = typeof custom === "function" ? custom(file) : custom;
                  return node !== undefined
                    ? renderTintedNode(node, () => token().colorTextLightSolid)
                    : <Download size={16} color={token().colorTextLightSolid} />;
                })()}
              </View>
            </If>
            <If when={canShowRemove(file) && !mergedDisabled()}>
              <View
                focusable
                focusVisibleStyle={{
                  outlineWidth: 2,
                  outlineOffset: 1,
                  outlineColor: token().colorPrimaryBorder,
                  outlineStyle: "solid",
                }}
                onPress={() => actions.remove()}
                style={{ cursor: "pointer", padding: 2, borderRadius: token().borderRadiusXS }}
              >
                {(() => {
                  const custom = listCfg().removeIcon;
                  const node = typeof custom === "function" ? custom(file) : custom;
                  return node !== undefined
                    ? renderTintedNode(node, () => token().colorTextLightSolid)
                    : <Delete size={16} color={token().colorTextLightSolid} />;
                })()}
              </View>
            </If>
          </View>
        </If>
      </View>
    );

    return props.itemRender ? props.itemRender(node, file, fileList(), actions) : node;
  };

  const renderRowItem = (file: UploadFile<T>) => {
    const isPic = listType() === "picture";
    const imgSrc = file.thumbUrl ?? file.url;
    const isImg = (props.isImageUrl ?? defaultIsImage)(file) && Boolean(imgSrc);
    const isErr = file.status === "error";
    const isUploading = file.status === "uploading";
    const rowHovered = signal(false);
    const actions = {
      remove: () => void handleRemove(file),
      preview: () => props.onPreview?.(file),
      download: () => props.onDownload?.(file),
    };

    const node = (
      <View
        class={semantic().classes.item}
        onMouseEnter={() => rowHovered.set(true)}
        onMouseLeave={() => rowHovered.set(false)}
        hoverStyle={{ backgroundColor: token().controlItemBgHover }}
        style={mergeStyles(
          {
            borderRadius: isPic ? token().borderRadiusLG : token().borderRadiusSM,
            borderWidth: isPic ? 1 : 0,
            borderStyle: isPic && isUploading ? "dashed" : "solid",
            borderColor: isErr ? token().colorError : token().colorBorder,
            paddingHorizontal: isPic ? 8 : 4,
            paddingVertical: isPic ? 8 : 0,
            minHeight: isPic ? 66 : 22,
            justifyContent: "center",
            marginTop: 8,
            gap: 2,
            transitionProperty: "background-color",
            transitionDuration: 300,
          },
          semantic().styles.item,
        )}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <If
            when={isPic}
            else={
              props.iconRender ? (
                renderTintedNode(
                  props.iconRender(file, listType()),
                  () => (isErr ? token().colorError : token().colorIcon),
                )
              ) : (
                isUploading
                  ? <Loading size={14} spin color={isErr ? token().colorError : token().colorIcon} />
                  : <PaperClip size={14} color={isErr ? token().colorError : token().colorIcon} />
              )
            }
          >
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: token().borderRadiusSM,
                overflow: "hidden",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: token().colorFillTertiary,
              }}
            >
              {isImg ? (
                <Image src={imgSrc!} style={{ width: 48, height: 48, objectFit: "cover" }} />
              ) : (
                <FileIcon size={24} color={isErr ? token().colorError : token().colorPrimary} />
              )}
            </View>
          </If>

          <View
            onPress={() => props.onPreview?.(file)}
            style={{ flex: 1, cursor: props.onPreview ? "pointer" : "default" }}
          >
            <Text
              style={{
                fontSize: token().fontSize,
                lineHeight: 22,
                numberOfLines: 1,
                color: isErr ? token().colorError : props.onPreview || file.url ? token().colorPrimary : token().colorText,
              }}
            >
              {file.name}
            </Text>
          </View>

          <If when={listCfg().extra !== undefined}>
            <View style={{ flexShrink: 0 }}>
              {(() => {
                const ex = listCfg().extra;
                const node = typeof ex === "function" ? ex(file) : ex;
                return renderTintedNode(node, () => token().colorTextDescription, { fontSize: token().fontSizeSM, color: token().colorTextDescription });
              })()}
            </View>
          </If>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              opacity: isErr || rowHovered() ? 1 : 0,
              pointerEvents: isErr || rowHovered() ? "auto" : "none",
              transitionProperty: "opacity",
              transitionDuration: motionDuration(token(), 300),
            }}
          >
            <If when={canShowDownload(file)}>
              <View
                focusable
                focusVisibleStyle={{
                  outlineWidth: 2,
                  outlineOffset: 1,
                  outlineColor: token().colorPrimaryBorder,
                  outlineStyle: "solid",
                }}
                onPress={() => actions.download()}
                style={{ cursor: "pointer", padding: 2, borderRadius: token().borderRadiusXS }}
              >
                {(() => {
                  const custom = listCfg().downloadIcon;
                  const node = typeof custom === "function" ? custom(file) : custom;
                  return node !== undefined
                    ? renderTintedNode(node, () => (isErr ? token().colorError : token().colorTextDescription))
                    : <Download size={14} color={isErr ? token().colorError : token().colorTextDescription} />;
                })()}
              </View>
            </If>
            <If when={canShowRemove(file) && !mergedDisabled()}>
              <View
                focusable
                focusVisibleStyle={{
                  outlineWidth: 2,
                  outlineOffset: 1,
                  outlineColor: token().colorPrimaryBorder,
                  outlineStyle: "solid",
                }}
                onPress={() => actions.remove()}
                style={{ cursor: "pointer", padding: 2, borderRadius: token().borderRadiusXS }}
              >
                {(() => {
                  const custom = listCfg().removeIcon;
                  const node = typeof custom === "function" ? custom(file) : custom;
                  return node !== undefined
                    ? renderTintedNode(node, () => (isErr ? token().colorError : token().colorTextDescription))
                    : <Delete size={14} color={isErr ? token().colorError : token().colorTextDescription} />;
                })()}
              </View>
            </If>
          </View>
        </View>

        <If when={isUploading}>
          <View style={{ height: 2, backgroundColor: token().colorFillSecondary, borderRadius: 1, overflow: "hidden", marginLeft: isPic ? 56 : 22 }}>
            <View
              ref={(r: ViewRef | null) => {
                const pct = clamp(file.percent ?? 0, 0, 100);
                const prev = lastPercents.get(file.uid);
                lastPercents.set(file.uid, pct);
                if (r && prev !== undefined && prev !== pct && token().motion !== false) {
                  r.animateLayout({ type: "bezier", bezier: [0.4, 0, 0.2, 1], duration: 200 });
                }
              }}
              style={{ width: `${clamp(file.percent ?? 0, 0, 100)}%`, height: 2, backgroundColor: token().colorPrimary }}
            />
          </View>
        </If>
      </View>
    );

    return props.itemRender ? props.itemRender(node, file, fileList(), actions) : node;
  };

  return (
    <View
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      onFileDrop={handleFileDrop}
      style={mergeStyles(
        {
          flexDirection: isCardMode() ? "row" : "column",
          flexWrap: isCardMode() ? "wrap" : "nowrap",
          gap: isCardMode() ? 8 : 0,
        },
        props.style,
        semantic().styles.root,
      )}
    >
      <If when={isCardMode() && showList()}>
        <Each of={fileList()} key={(f) => f.uid}>
          {(file) => renderCardTile(file())}
        </Each>
      </If>

      <If when={showTriggerTile()}>
        <View
          class={semantic().classes.trigger}
          onPress={fireUploadTrigger}
          style={mergeStyles(
            {
              cursor: mergedDisabled() ? "not-allowed" : "pointer",
            },
            semantic().styles.trigger,
          )}
        >
          <TriggerActionContext.Provider
            value={{
              onTriggerPress: () => {
                fireUploadTrigger();
                parentTrigger.onTriggerPress?.();
              },
            }}
          >
            {isCardMode() ? (
              <View
                focusable={!mergedDisabled()}
                focusVisibleStyle={{
                  outlineWidth: 2,
                  outlineOffset: 1,
                  outlineColor: token().colorPrimaryBorder,
                  outlineStyle: "solid",
                }}
                hoverStyle={mergedDisabled() ? undefined : { borderColor: token().colorPrimary }}
                style={{
                  width: 102,
                  height: 102,
                  borderRadius: listType() === "picture-circle" ? 51 : token().borderRadiusLG,
                  borderWidth: 1,
                  borderStyle: "dashed",
                  borderColor: mergedDisabled() ? token().colorBorderDisabled : formStatusBorderColor(token().colorBorder),
                  backgroundColor: mergedDisabled() ? token().colorBgContainerDisabled : token().colorFillAlter,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  transitionProperty: "border-color",
                  transitionDuration: 300,
                }}
              >
                {props.children !== undefined ? props.children : (
                  <>
                    <Plus size={18} color={mergedDisabled() ? token().colorTextDisabled : token().colorTextSecondary} />
                    <Text style={{ fontSize: token().fontSizeSM, color: mergedDisabled() ? token().colorTextDisabled : token().colorTextSecondary }}>Upload</Text>
                  </>
                )}
              </View>
            ) : (
              props.children !== undefined ? props.children : (
              <Button
                disabled={mergedDisabled()}
                focusVisibleStyle={{
                  outlineWidth: 2,
                  outlineOffset: 1,
                  outlineColor: token().colorPrimaryBorder,
                  outlineStyle: "solid",
                }}
                hoverStyle={mergedDisabled() ? undefined : { borderColor: token().colorPrimaryHover }}
                onPress={() => {
                  if (!mergedDisabled()) triggerWave.trigger(token().colorPrimary);
                  fireUploadTrigger();
                }}
                style={{
                  position: "relative",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  height: token().controlHeight,
                  paddingHorizontal: 14,
                  borderRadius: token().borderRadius,
                  borderWidth: 1,
                  borderStyle: "solid",
                  borderColor: mergedDisabled() ? token().colorBorderDisabled : formStatusBorderColor(token().colorBorder),
                  backgroundColor: mergedDisabled() ? token().colorBgContainerDisabled : token().colorBgContainer,
                  width: "fit-content",
                  cursor: mergedDisabled() ? "not-allowed" : "pointer",
                  transitionProperty: "colors",
                  transitionDuration: 200,
                }}
              >
                {triggerWave.view({ borderRadius: token().borderRadius, borderWidth: 1 })}
                <UploadIcon size={14} color={mergedDisabled() ? token().colorTextDisabled : token().colorText} />
                <Text style={{ fontSize: token().fontSize, color: mergedDisabled() ? token().colorTextDisabled : token().colorText }}>Click to Upload</Text>
              </Button>
              )
            )}
          </TriggerActionContext.Provider>
        </View>
      </If>

      <If when={!isCardMode() && showList() && fileList().length > 0}>
        <View class={semantic().classes.list} style={semantic().styles.list}>
          <Each of={fileList()} key={(f) => f.uid}>
            {(file) => renderRowItem(file())}
          </Each>
        </View>
      </If>
    </View>
  );
}

export function UploadDragger<T = unknown>(props: UploadDraggerProps<T>): JSX.Element {
  const { token } = useToken();
  const config = useConfig();
  const formCtx = useFormItemInputContext();
  const dragOver = signal(false);
  const draggerDisabled = () => Boolean(props.disabled ?? config.componentDisabled());
  const borderColor = () => {
    if (draggerDisabled()) return token().colorBorderDisabled;
    if (dragOver()) return token().colorPrimary;
    const st = formCtx.status();
    if (st === "error") return token().colorError;
    if (st === "warning") return token().colorWarning;
    return token().colorBorder;
  };

  return (
    <View
      onFileDragEnter={() => {
        if (!draggerDisabled()) dragOver.set(true);
      }}
      onFileDragLeave={() => dragOver.set(false)}
      onFileDrop={() => dragOver.set(false)}
    >
      <UploadComponent
        {...props}
        onDrop={(files) => {
          dragOver.set(false);
          props.onDrop?.(files);
        }}
      >
        <View
          role="button"
          focusable={!draggerDisabled()}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineOffset: 1,
            outlineColor: token().colorPrimaryBorder,
            outlineStyle: "solid",
          }}
          hoverStyle={draggerDisabled() ? undefined : { borderColor: token().colorPrimaryHover }}
          style={{
            width: "100%",
            minHeight: props.height ?? 163,
            paddingVertical: 16,
            paddingHorizontal: 16,
            borderRadius: token().borderRadiusLG,
            borderWidth: 1,
            borderStyle: "dashed",
            borderColor: borderColor(),
            backgroundColor: draggerDisabled() ? token().colorBgContainerDisabled : dragOver() ? token().colorPrimaryBg : token().colorFillAlter,
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            transitionProperty: "border-color",
            transitionDuration: motionDuration(token(), 300),
          }}
        >
          {props.children ?? (
            <View style={{ alignItems: "center" }}>
              <View style={{ marginBottom: 16 }}>
                <Inbox size={48} color={draggerDisabled() ? token().colorTextDisabled : token().colorPrimary} />
              </View>
              <Text style={{ fontSize: token().fontSizeLG, color: draggerDisabled() ? token().colorTextDisabled : token().colorTextHeading, marginBottom: 4 }}>
                Click or drag file to this area to upload
              </Text>
              <Text style={{ fontSize: token().fontSize, color: draggerDisabled() ? token().colorTextDisabled : token().colorTextDescription }}>
                Support for a single or bulk upload.
              </Text>
            </View>
          )}
        </View>
      </UploadComponent>
    </View>
  );
}

export const Upload = Object.assign(UploadComponent, {
  Dragger: UploadDragger,
  LIST_IGNORE,
});

export default Upload;
