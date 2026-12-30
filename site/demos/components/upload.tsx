import { signal, Text, View } from "nsh";
import {
  Button,
  ConfigProvider,
  Flex,
  Form,
  FormItem,
  Icon,
  Image,
  LIST_IGNORE,
  message,
  Modal,
  Progress,
  Slider,
  Space,
  Upload,
  UploadDragger,
  useToken,
  type UploadFile,
  type UploadListType,
  type UploadProps,
  type UploadRequestOption,
} from "nui";
import type { DemoItemSpec } from "../../types";

function svgDataUri(label: string, bgStart: string, bgEnd: string, accent = "#ffffff"): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bgStart}"/><stop offset="100%" stop-color="${bgEnd}"/></linearGradient></defs><rect width="200" height="200" rx="16" fill="url(#g)"/><circle cx="145" cy="58" r="22" fill="${accent}" fill-opacity="0.32"/><path d="M24 152l46-52 38 40 28-28 40 40z" fill="${accent}" fill-opacity="0.45"/><text x="100" y="182" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="600" fill="${accent}">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const SAMPLE_IMG_1 = svgDataUri("Photo 1", "#1677ff", "#69b1ff");
const SAMPLE_IMG_2 = svgDataUri("Photo 2", "#52c41a", "#95de64");
const SAMPLE_IMG_3 = svgDataUri("Photo 3", "#722ed1", "#b37feb");
const SAMPLE_IMG_4 = svgDataUri("Photo 4", "#fa8c16", "#ffc069");
const SAMPLE_AVATAR = svgDataUri("Avatar", "#13c2c2", "#36cfc9");
const SAMPLE_WATERMARK = svgDataUri("Antdv Next", "#0958d9", "#4096ff");
const SAMPLE_VIDEO_THUMB = svgDataUri("Video", "#262626", "#595959");

function mockCustomRequest<T = { url: string }>(
  options: UploadRequestOption<T>,
  shouldFail = false,
): void {
  const ticks = [25, 65, 95];
  ticks.forEach((pct, idx) => {
    setTimeout(() => {
      options.onProgress?.({ percent: pct });
    }, (idx + 1) * 180);
  });
  setTimeout(() => {
    if (shouldFail) {
      options.onError?.(new Error("Mock upload error"));
    } else {
      options.onSuccess?.({
        url: options.file.thumbUrl ?? SAMPLE_IMG_1,
      } as unknown as T);
    }
  }, 720);
}

const makeDefaultStatusList = (): UploadFile[] => [
  {
    uid: "1",
    name: "xxx.png",
    status: "uploading",
    percent: 33,
  },
  {
    uid: "2",
    name: "yyy.png",
    status: "done",
    url: SAMPLE_IMG_2,
    thumbUrl: SAMPLE_IMG_2,
  },
  {
    uid: "3",
    name: "zzz.png",
    status: "error",
    response: "Server Error 500",
  },
];

export const UPLOAD_DEMOS: DemoItemSpec[] = [
  {
    id: "upload-demo-basic",
    title: { zh: "点击上传", en: "Upload by clicking" },
    description: {
      zh: "经典款式，用户点击按钮弹出文件选择框。",
      en: "Classic mode. File selection dialog pops up when upload button is clicked.",
    },
    code: `import { signal } from "nsh";
import { Button, Icon, message, Upload, type UploadFile } from "nui";

const fileList = signal<UploadFile[]>([]);

<Upload
  fileList={fileList()}
  name="file"
  customRequest={(options) => mockCustomRequest(options)}
  headers={{ authorization: "authorization-text" }}
  onChange={(info) => {
    fileList.set(info.fileList);
    if (info.file.status !== "uploading") console.log(info.file, info.fileList);
    if (info.file.status === "done") message.success(\`\${info.file.name} file uploaded successfully\`);
    else if (info.file.status === "error") message.error(\`\${info.file.name} file upload failed.\`);
  }}
>
  <Button icon={<Icon name="upload" size={14} />}>Click to Upload</Button>
</Upload>`,
    render: () => {
      const fileList = signal<UploadFile[]>([]);
      return (
        <Upload
          fileList={fileList()}
          name="file"
          customRequest={(options) => mockCustomRequest(options)}
          headers={{ authorization: "authorization-text" }}
          onChange={(info) => {
            fileList.set(info.fileList);
            if (info.file.status !== "uploading") {
              console.log(info.file, info.fileList);
            }
            if (info.file.status === "done") {
              message.success(`${info.file.name} file uploaded successfully`);
            } else if (info.file.status === "error") {
              message.error(`${info.file.name} file upload failed.`);
            }
          }}
        >
          <Button icon={<Icon name="upload" size={14} />}>Click to Upload</Button>
        </Upload>
      );
    },
  },
  {
    id: "upload-demo-avatar",
    title: { zh: "用户头像", en: "Avatar" },
    description: {
      zh: "点击上传用户头像，并使用 `beforeUpload` 限制用户上传的图片格式和大小。 > `beforeUpload` 的返回值可以是一个 Promise 以支持异步处理，如服务端校验等：[示例](https://upload-react-component.vercel.app/demo/before-upload#beforeupload)。",
      en: "Click to upload user's avatar, and validate size and format of picture with `beforeUpload`. > The return value of function `beforeUpload` can be a Promise to check asynchronously. [demo](https://upload-react-component.vercel.app/demo/before-upload#beforeupload)",
    },
    code: `import { signal, Text, View } from "nsh";
import { Flex, Icon, Image, message, Upload, type UploadProps } from "nui";

const loading = signal(false);
const imageUrl = signal("");

const beforeUpload: UploadProps["beforeUpload"] = (file) => {
  const isJpgOrPng = file.type === "image/jpeg" || file.type === "image/png" || /\\.(jpe?g|png)$/i.test(file.name);
  if (!isJpgOrPng) message.error("You can only upload JPG/PNG file!");
  const isLt2M = (file.size ?? 0) / 1024 / 1024 < 2;
  if (!isLt2M) message.error("Image must smaller than 2MB!");
  return isJpgOrPng && isLt2M;
};

<Flex gap="medium" wrap>
  <Upload listType="picture-card" showUploadList={false} beforeUpload={beforeUpload} customRequest={mockCustomRequest} onChange={handleChange}>
    <If when={Boolean(imageUrl())} else={<View><Icon name={loading() ? "loading" : "plus"} /><Text>Upload</Text></View>}>
      <Image src={imageUrl()} style={{ width: "100%", height: "100%" }} />
    </If>
  </Upload>
  <Upload listType="picture-circle" showUploadList={false} beforeUpload={beforeUpload} customRequest={mockCustomRequest} onChange={handleChange}>
    ...
  </Upload>
</Flex>`,
    render: () => {
      const { token } = useToken();
      const loading = signal(false);
      const imageUrl = signal("");

      const beforeUpload: UploadProps["beforeUpload"] = (file) => {
        const isJpgOrPng =
          file.type === "image/jpeg" ||
          file.type === "image/png" ||
          /\.(jpe?g|png)$/i.test(file.name);
        if (!isJpgOrPng) {
          message.error("You can only upload JPG/PNG file!");
        }
        const isLt2M = (file.size ?? 0) / 1024 / 1024 < 2;
        if (!isLt2M) {
          message.error("Image must smaller than 2MB!");
        }
        return isJpgOrPng && isLt2M;
      };

      const handleChange: UploadProps["onChange"] = (info) => {
        if (info.file.status === "uploading") {
          loading.set(true);
          return;
        }
        if (info.file.status === "done") {
          imageUrl.set(info.file.thumbUrl ?? SAMPLE_AVATAR);
        }
        loading.set(false);
      };

      const renderTrigger = (isCircle: boolean) => (
        <If
          when={Boolean(imageUrl())}
          else={
            <View style={{ alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Icon
                name={loading() ? "loading" : "plus"}
                size={18}
                spin={loading()}
                color={token().colorTextSecondary}
              />
              <Text style={{ fontSize: token().fontSize, color: token().colorText }}>Upload</Text>
            </View>
          }
        >
          <Image
            src={imageUrl()}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              borderRadius: isCircle ? 43 : token().borderRadiusSM,
            }}
          />
        </If>
      );

      return (
        <Flex gap="medium" wrap>
          <Upload
            name="avatar"
            listType="picture-card"
            showUploadList={false}
            beforeUpload={beforeUpload}
            customRequest={(options) => mockCustomRequest(options)}
            onChange={handleChange}
          >
            {renderTrigger(false)}
          </Upload>
          <Upload
            name="avatar"
            listType="picture-circle"
            showUploadList={false}
            beforeUpload={beforeUpload}
            customRequest={(options) => mockCustomRequest(options)}
            onChange={handleChange}
          >
            {renderTrigger(true)}
          </Upload>
        </Flex>
      );
    },
  },
  {
    id: "upload-demo-defaultFileList",
    title: { zh: "已上传的文件列表", en: "Default Files" },
    description: {
      zh: "使用 `defaultFileList` 设置已上传的内容。",
      en: "Use `defaultFileList` for uploaded files when page init.",
    },
    code: `import { Button, Icon, Upload, type UploadFile } from "nui";

const defaultFileList: UploadFile[] = [
  { uid: "1", name: "xxx.png", status: "uploading", percent: 33 },
  { uid: "2", name: "yyy.png", status: "done", url: SAMPLE_IMG_2 },
  { uid: "3", name: "zzz.png", status: "error", response: "Server Error 500" },
];

<Upload
  defaultFileList={defaultFileList}
  customRequest={(options) => mockCustomRequest(options)}
  onChange={({ file, fileList }) => {
    if (file.status !== "uploading") console.log(file, fileList);
  }}
>
  <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
</Upload>`,
    render: () => (
      <Upload
        defaultFileList={makeDefaultStatusList()}
        customRequest={(options) => mockCustomRequest(options)}
        onChange={({ file, fileList }) => {
          if (file.status !== "uploading") {
            console.log(file, fileList);
          }
        }}
      >
        <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
      </Upload>
    ),
  },
  {
    id: "upload-demo-picture-card",
    title: { zh: "照片墙", en: "Pictures Wall" },
    description: {
      zh: "用户可以上传图片并在列表中显示缩略图。当上传照片数到达限制后，上传按钮消失。",
      en: "After users upload picture, the thumbnail will be shown in list. The upload button will disappear when count meets limitation.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Icon, Image, Upload, type UploadFile } from "nui";

const previewOpen = signal(false);
const previewImage = signal("");
const fileList = signal<UploadFile[]>([
  { uid: "-1", name: "image1.png", status: "done", url: SAMPLE_IMG_1 },
  { uid: "-2", name: "image2.png", status: "done", url: SAMPLE_IMG_2 },
  { uid: "-3", name: "image3.png", status: "done", url: SAMPLE_IMG_3 },
  { uid: "-4", name: "image4.png", status: "done", url: SAMPLE_IMG_4 },
  { uid: "-xxx", percent: 50, name: "image.png", status: "uploading", url: SAMPLE_IMG_1 },
  { uid: "-5", name: "image.png", status: "error" },
]);

<Upload
  fileList={fileList()}
  listType="picture-card"
  maxCount={8}
  customRequest={mockCustomRequest}
  onPreview={(file) => {
    previewImage.set(file.thumbUrl ?? file.url ?? "");
    previewOpen.set(true);
  }}
  onChange={({ fileList: next }) => fileList.set(next)}
>
  <View style={{ alignItems: "center", gap: 6 }}>
    <Icon name="plus" size={18} />
    <Text>Upload</Text>
  </View>
</Upload>`,
    render: () => {
      const { token } = useToken();
      const previewOpen = signal(false);
      const previewImage = signal("");
      const fileList = signal<UploadFile[]>([
        { uid: "-1", name: "image1.png", status: "done", url: SAMPLE_IMG_1, thumbUrl: SAMPLE_IMG_1 },
        { uid: "-2", name: "image2.png", status: "done", url: SAMPLE_IMG_2, thumbUrl: SAMPLE_IMG_2 },
        { uid: "-3", name: "image3.png", status: "done", url: SAMPLE_IMG_3, thumbUrl: SAMPLE_IMG_3 },
        { uid: "-4", name: "image4.png", status: "done", url: SAMPLE_IMG_4, thumbUrl: SAMPLE_IMG_4 },
        { uid: "-xxx", percent: 50, name: "image.png", status: "uploading", url: SAMPLE_IMG_1, thumbUrl: SAMPLE_IMG_1 },
        { uid: "-5", name: "image.png", status: "error" },
      ]);
      return (
        <View>
          <Upload
            fileList={fileList()}
            listType="picture-card"
            maxCount={8}
            customRequest={(options) => mockCustomRequest(options)}
            onPreview={(file) => {
              const src = file.thumbUrl ?? file.url ?? "";
              if (!src) return;
              previewImage.set(src);
              previewOpen.set(true);
            }}
            onChange={({ fileList: next }) => fileList.set(next)}
          >
            <View style={{ alignItems: "center", gap: 6 }}>
              <Icon name="plus" size={18} color={token().colorTextSecondary} />
              <Text style={{ fontSize: token().fontSize, color: token().colorText }}>Upload</Text>
            </View>
          </Upload>
          <If when={Boolean(previewImage())}>
            <Image
              src={previewImage()}
              styles={{ root: { display: "none" } }}
              preview={{
                open: previewOpen(),
                onOpenChange: (open) => {
                  previewOpen.set(open);
                  if (!open) previewImage.set("");
                },
              }}
            />
          </If>
        </View>
      );
    },
  },
  {
    id: "upload-demo-picture-circle",
    title: { zh: "圆形照片墙", en: "Pictures with picture-circle type" },
    description: {
      zh: "图片卡的替代显示。",
      en: "Alternative display for picture-card.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Icon, Image, Upload, type UploadFile } from "nui";

const previewOpen = signal(false);
const previewImage = signal("");
const fileList = signal<UploadFile[]>([
  { uid: "-1", name: "image.png", status: "done", url: SAMPLE_IMG_1 },
  { uid: "-xxx", percent: 50, name: "image.png", status: "uploading", url: SAMPLE_IMG_2 },
  { uid: "-5", name: "image.png", status: "error" },
]);

<Upload listType="picture-circle" fileList={fileList()} maxCount={8} customRequest={mockCustomRequest} onPreview={...} onChange={...}>
  <View style={{ alignItems: "center", gap: 6 }}>
    <Icon name="plus" size={18} />
    <Text>Upload</Text>
  </View>
</Upload>`,
    render: () => {
      const { token } = useToken();
      const previewOpen = signal(false);
      const previewImage = signal("");
      const fileList = signal<UploadFile[]>([
        { uid: "-1", name: "image.png", status: "done", url: SAMPLE_IMG_1, thumbUrl: SAMPLE_IMG_1 },
        { uid: "-xxx", percent: 50, name: "image.png", status: "uploading", url: SAMPLE_IMG_2, thumbUrl: SAMPLE_IMG_2 },
        { uid: "-5", name: "image.png", status: "error" },
      ]);
      return (
        <View>
          <Upload
            fileList={fileList()}
            listType="picture-circle"
            maxCount={8}
            customRequest={(options) => mockCustomRequest(options)}
            onPreview={(file) => {
              const src = file.thumbUrl ?? file.url ?? "";
              if (!src) return;
              previewImage.set(src);
              previewOpen.set(true);
            }}
            onChange={({ fileList: next }) => fileList.set(next)}
          >
            <View style={{ alignItems: "center", gap: 6 }}>
              <Icon name="plus" size={18} color={token().colorTextSecondary} />
              <Text style={{ fontSize: token().fontSize, color: token().colorText }}>Upload</Text>
            </View>
          </Upload>
          <If when={Boolean(previewImage())}>
            <Image
              src={previewImage()}
              styles={{ root: { display: "none" } }}
              preview={{
                open: previewOpen(),
                onOpenChange: (open) => {
                  previewOpen.set(open);
                  if (!open) previewImage.set("");
                },
              }}
            />
          </If>
        </View>
      );
    },
  },
  {
    id: "upload-demo-fileList",
    title: { zh: "完全控制的上传列表", en: "Complete control over file list" },
    description: {
      zh: "使用 `fileList` 对列表进行完全控制，可以实现各种自定义功能，以下演示二种情况： 1. 上传列表数量的限制。 2. 读取远程路径并显示链接。",
      en: "You can gain full control over filelist by configuring `fileList`. You can accomplish all kinds of customized functions. The following shows two circumstances: 1. limit the number of uploaded files. 2. read from response and show file link.",
    },
    code: `import { signal } from "nsh";
import { Button, Icon, Upload, type UploadFile } from "nui";

const fileList = signal<UploadFile[]>([
  { uid: "-1", name: "xxx.png", status: "done", url: SAMPLE_IMG_1 },
]);

<Upload
  multiple
  fileList={fileList()}
  customRequest={mockCustomRequest}
  onChange={(info) => {
    const next = info.fileList.slice(-2).map((file) => {
      if (file.response && typeof file.response === "object" && "url" in file.response) {
        return { ...file, url: String((file.response as { url?: string }).url) };
      }
      return file;
    });
    fileList.set(next);
  }}
>
  <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
</Upload>`,
    render: () => {
      const fileList = signal<UploadFile<{ url?: string }>[]>([
        { uid: "-1", name: "xxx.png", status: "done", url: SAMPLE_IMG_1, thumbUrl: SAMPLE_IMG_1 },
      ]);
      return (
        <Upload<{ url?: string }>
          multiple
          fileList={fileList()}
          customRequest={(options) => mockCustomRequest(options)}
          onChange={(info) => {
            const next = info.fileList.slice(-2).map((file) => {
              if (file.response && typeof file.response === "object" && file.response.url) {
                return { ...file, url: file.response.url };
              }
              return file;
            });
            fileList.set(next);
          }}
        >
          <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
        </Upload>
      );
    },
  },
  {
    id: "upload-demo-drag",
    title: { zh: "拖拽上传", en: "Drag and Drop" },
    description: {
      zh: "把文件拖入指定区域，完成上传，同样支持点击上传。 设置 `multiple` 后，在 `IE10+` 可以一次上传多个文件。",
      en: "You can drag files to a specific area, to upload. Alternatively, you can also upload by selecting. We can upload several files at once in modern browsers by giving the input the `multiple` attribute.",
    },
    code: `import { Text, View } from "nsh";
import { Icon, message, UploadDragger, useToken } from "nui";

const { token } = useToken();

<UploadDragger
  name="file"
  multiple
  customRequest={mockCustomRequest}
  onChange={(info) => {
    const { status } = info.file;
    if (status === "done") message.success(\`\${info.file.name} file uploaded successfully.\`);
    else if (status === "error") message.error(\`\${info.file.name} file upload failed.\`);
  }}
  onDrop={(files) => console.log("Dropped files", files)}
>
  <View style={{ alignItems: "center", gap: 6 }}>
    <Icon name="inbox" size={44} color={token().colorPrimary} />
    <Text style={{ fontSize: token().fontSizeLG }}>Click or drag file to this area to upload</Text>
    <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextDescription }}>
      Support for a single or bulk upload. Strictly prohibited from uploading company data or other banned files.
    </Text>
  </View>
</UploadDragger>`,
    render: () => {
      const { token } = useToken();
      return (
        <UploadDragger
          name="file"
          multiple
          customRequest={(options) => mockCustomRequest(options)}
          onChange={(info) => {
            const { status } = info.file;
            if (status !== "uploading") console.log(info.file, info.fileList);
            if (status === "done") {
              message.success(`${info.file.name} file uploaded successfully.`);
            } else if (status === "error") {
              message.error(`${info.file.name} file upload failed.`);
            }
          }}
          onDrop={(files) => console.log("Dropped files", files)}
        >
          <View style={{ alignItems: "center", gap: 6 }}>
            <Icon name="inbox" size={44} color={token().colorPrimary} />
            <Text style={{ fontSize: token().fontSizeLG, color: token().colorText }}>
              Click or drag file to this area to upload
            </Text>
            <Text
              style={{
                fontSize: token().fontSizeSM,
                color: token().colorTextDescription,
                textAlign: "center",
              }}
            >
              Support for a single or bulk upload. Strictly prohibited from uploading company data or
              other banned files.
            </Text>
          </View>
        </UploadDragger>
      );
    },
  },
  {
    id: "upload-demo-paste",
    title: { zh: "粘贴上传", en: "Paste" },
    description: {
      zh: "复制文件后，在页面任意位置粘贴即可完成上传。",
      en: "Copy the file and paste it anywhere on the page to upload.",
    },
    code: `import { signal } from "nsh";
import { Button, Icon, message, Space, Upload, type UploadFile } from "nui";

const fileList = signal<UploadFile[]>([]);

<Space wrap>
  <Upload fileList={fileList()} customRequest={mockCustomRequest} onChange={...}>
    <Button icon={<Icon name="upload" size={14} />}>Paste or click to upload</Button>
  </Upload>
  <Button onPress={() => simulatePaste()}>Simulate paste</Button>
</Space>`,
    render: () => {
      const fileList = signal<UploadFile[]>([]);
      const simulatePaste = () => {
        const nextItem: UploadFile = {
          uid: `paste-${Date.now()}`,
          name: `pasted-${fileList().length + 1}.png`,
          status: "done",
          url: SAMPLE_IMG_3,
          thumbUrl: SAMPLE_IMG_3,
        };
        fileList.set([...fileList(), nextItem]);
        message.success(`${nextItem.name} file uploaded successfully`);
      };
      return (
        <Space vertical size={8}>
          <Space wrap>
            <Upload
              name="file"
              fileList={fileList()}
              customRequest={(options) => mockCustomRequest(options)}
              headers={{ authorization: "authorization-text" }}
              onChange={(info) => {
                fileList.set(info.fileList);
                if (info.file.status === "done") {
                  message.success(`${info.file.name} file uploaded successfully`);
                } else if (info.file.status === "error") {
                  message.error(`${info.file.name} file upload failed.`);
                }
              }}
            >
              <Button icon={<Icon name="upload" size={14} />}>Paste or click to upload</Button>
            </Upload>
            <Button onPress={simulatePaste}>Simulate Paste</Button>
          </Space>
        </Space>
      );
    },
  },
  {
    id: "upload-demo-directory",
    title: { zh: "文件夹上传", en: "Upload directory" },
    description: {
      zh: "支持上传一个文件夹里的所有文件。 [Safari 里仍然能选择文件?](#%E6%96%87%E4%BB%B6%E5%A4%B9%E4%B8%8A%E4%BC%A0%E5%9C%A8-safari-%E4%BB%8D%E7%84%B6%E5%8F%AF%E4%BB%A5%E9%80%89%E4%B8%AD%E6%96%87%E4%BB%B6)",
      en: "You can select and upload a whole directory. [Can still select files when uploading a folder in Safari?](#can-still-select-files-when-uploading-a-folder-in-safari)",
    },
    code: `import { Button, Icon, Upload } from "nui";

<Upload directory customRequest={(options) => mockCustomRequest(options)}>
  <Button icon={<Icon name="upload" size={14} />}>Upload Directory</Button>
</Upload>`,
    render: () => (
      <Upload directory customRequest={(options) => mockCustomRequest(options)}>
        <Button icon={<Icon name="upload" size={14} />}>Upload Directory</Button>
      </Upload>
    ),
  },
  {
    id: "upload-demo-upload-manually",
    title: { zh: "手动上传", en: "Upload manually" },
    description: {
      zh: "`beforeUpload` 返回 `false` 后，手动上传文件。",
      en: "Upload files manually after `beforeUpload` returns `false`.",
    },
    code: `import { signal, View } from "nsh";
import { Button, Icon, message, Upload, type UploadFile } from "nui";

const fileList = signal<UploadFile[]>([]);
const uploading = signal(false);

const handleUpload = () => {
  uploading.set(true);
  setTimeout(() => {
    fileList.set([]);
    uploading.set(false);
    message.success("upload successfully.");
  }, 800);
};

<View style={{ gap: 16 }}>
  <Upload
    fileList={fileList()}
    beforeUpload={(file) => {
      fileList.set([...fileList(), file]);
      return false;
    }}
    onRemove={(file) => fileList.set(fileList().filter((item) => item.uid !== file.uid))}
  >
    <Button icon={<Icon name="upload" size={14} />}>Select File</Button>
  </Upload>
  <Button type="primary" disabled={fileList().length === 0} loading={uploading()} onPress={handleUpload}>
    {uploading() ? "Uploading" : "Start Upload"}
  </Button>
</View>`,
    render: () => {
      const fileList = signal<UploadFile[]>([]);
      const uploading = signal(false);
      const handleUpload = () => {
        uploading.set(true);
        setTimeout(() => {
          fileList.set([]);
          uploading.set(false);
          message.success("upload successfully.");
        }, 700);
      };
      return (
        <View style={{ gap: 16, alignItems: "flex-start" }}>
          <Upload
            fileList={fileList()}
            beforeUpload={(file) => {
              fileList.set([...fileList(), file]);
              return false;
            }}
            onRemove={(file) => {
              fileList.set(fileList().filter((item) => item.uid !== file.uid));
            }}
          >
            <Button icon={<Icon name="upload" size={14} />}>Select File</Button>
          </Upload>
          <Button
            type="primary"
            disabled={fileList().length === 0}
            loading={uploading()}
            onPress={handleUpload}
          >
            {() => (uploading() ? "Uploading" : "Start Upload")}
          </Button>
        </View>
      );
    },
  },
  {
    id: "upload-demo-upload-png-only",
    title: { zh: "只上传 png 图片", en: "Upload png file only" },
    description: {
      zh: "`beforeUpload` 返回 `false` 或 `Promise.reject` 时，只用于拦截上传行为，不会阻止文件进入上传列表（[原因](https://github.com/ant-design/ant-design/issues/15561#issuecomment-475108235)）。如果需要阻止列表展现，可以通过返回 `Upload.LIST_IGNORE` 实现。",
      en: "`beforeUpload` only prevent upload behavior when return false or reject promise, the prevented file would still show in file list. Here is the example you can keep prevented files out of list by return `UPLOAD.LIST_IGNORE`.",
    },
    code: `import { Button, Icon, LIST_IGNORE, message, Upload } from "nui";

<Upload
  customRequest={(options) => mockCustomRequest(options)}
  beforeUpload={(file) => {
    const isPng = file.type === "image/png" || /\\.png$/i.test(file.name);
    if (!isPng) message.error(\`\${file.name} is not a png file\`);
    return isPng || LIST_IGNORE;
  }}
  onChange={(info) => console.log(info.fileList)}
>
  <Button icon={<Icon name="upload" size={14} />}>Upload png only</Button>
</Upload>`,
    render: () => (
      <Upload
        customRequest={(options) => mockCustomRequest(options)}
        beforeUpload={(file) => {
          const isPng = file.type === "image/png" || /\.png$/i.test(file.name);
          if (!isPng) {
            message.error(`${file.name} is not a png file`);
          }
          return isPng || LIST_IGNORE;
        }}
        onChange={(info) => console.log(info.fileList)}
      >
        <Button icon={<Icon name="upload" size={14} />}>Upload png only</Button>
      </Upload>
    ),
  },
  {
    id: "upload-demo-picture-style",
    title: { zh: "图片列表样式", en: "Pictures with list style" },
    description: {
      zh: "上传文件为图片，可展示本地缩略图。`IE8/9` 不支持浏览器本地缩略图展示（[Ref](https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL)），可以写 `thumbUrl` 属性来代替。",
      en: "If uploaded file is a picture, the thumbnail can be shown. `IE8/9` do not support local thumbnail show. Please use `thumbUrl` instead.",
    },
    code: `import { Button, Icon, Upload, type UploadFile } from "nui";

const defaultFileList: UploadFile[] = [
  { uid: "0", name: "xxx.png", status: "uploading", percent: 33 },
  { uid: "-1", name: "yyy.png", status: "done", url: SAMPLE_IMG_1, thumbUrl: SAMPLE_IMG_1 },
  { uid: "-2", name: "zzz.png", status: "error" },
];

<Upload listType="picture" defaultFileList={defaultFileList} customRequest={mockCustomRequest}>
  <Button type="primary" icon={<Icon name="upload" size={14} />}>Upload</Button>
</Upload>`,
    render: () => {
      const defaultFileList: UploadFile[] = [
        { uid: "0", name: "xxx.png", status: "uploading", percent: 33 },
        { uid: "-1", name: "yyy.png", status: "done", url: SAMPLE_IMG_1, thumbUrl: SAMPLE_IMG_1 },
        { uid: "-2", name: "zzz.png", status: "error" },
      ];
      return (
        <Upload
          listType="picture"
          defaultFileList={defaultFileList}
          customRequest={(options) => mockCustomRequest(options)}
        >
          <Button type="primary" icon={<Icon name="upload" size={14} />}>
            Upload
          </Button>
        </Upload>
      );
    },
  },
  {
    id: "upload-demo-preview-file",
    title: { zh: "自定义预览", en: "Customize preview file" },
    description: {
      zh: "自定义本地预览，用于处理非图片格式文件（例如视频文件）。",
      en: "Customize local preview. Can handle with non-image format files such as video.",
    },
    code: `import { Button, Icon, Upload, type UploadFile } from "nui";

const defaultFileList: UploadFile[] = [
  { uid: "v1", name: "demo-clip.mp4", status: "done", thumbUrl: SAMPLE_VIDEO_THUMB, url: SAMPLE_VIDEO_THUMB },
];

<Upload
  listType="picture"
  defaultFileList={defaultFileList}
  customRequest={(options) => {
    options.onProgress?.({ percent: 60 });
    setTimeout(() => options.onSuccess?.({ thumbUrl: SAMPLE_VIDEO_THUMB }), 400);
  }}
>
  <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
</Upload>`,
    render: () => {
      const fileList = signal<UploadFile[]>([
        {
          uid: "v1",
          name: "demo-clip.mp4",
          status: "done",
          url: SAMPLE_VIDEO_THUMB,
          thumbUrl: SAMPLE_VIDEO_THUMB,
        },
      ]);
      return (
        <Upload
          listType="picture"
          fileList={fileList()}
          isImageUrl={() => true}
          customRequest={(options) => {
            options.onProgress?.({ percent: 60 });
            setTimeout(() => {
              fileList.set(
                fileList().map((f) =>
                  f.uid === options.file.uid
                    ? { ...f, thumbUrl: SAMPLE_VIDEO_THUMB, url: SAMPLE_VIDEO_THUMB }
                    : f,
                ),
              );
              options.onSuccess?.({ url: SAMPLE_VIDEO_THUMB });
            }, 400);
          }}
          onChange={({ fileList: next }) => fileList.set(next)}
        >
          <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
        </Upload>
      );
    },
  },
  {
    id: "upload-demo-max-count",
    title: { zh: "限制数量", en: "Max Count" },
    description: {
      zh: "通过 `maxCount` 限制上传数量。当为 `1` 时，始终用最新上传的代替当前。",
      en: "Limit files with `maxCount`. Will replace current one when `maxCount` is `1`.",
    },
    code: `import { Button, Icon, Space, Upload } from "nui";

<Space vertical size="large" style={{ width: "100%" }}>
  <Upload listType="picture" maxCount={1} customRequest={mockCustomRequest}>
    <Button icon={<Icon name="upload" size={14} />}>Upload (Max: 1)</Button>
  </Upload>
  <Upload listType="picture" maxCount={3} multiple customRequest={mockCustomRequest}>
    <Button icon={<Icon name="upload" size={14} />}>Upload (Max: 3)</Button>
  </Upload>
</Space>`,
    render: () => (
      <Space vertical size="large" style={{ width: "100%" }}>
        <Upload
          listType="picture"
          maxCount={1}
          customRequest={(options) => mockCustomRequest(options)}
        >
          <Button icon={<Icon name="upload" size={14} />}>Upload (Max: 1)</Button>
        </Upload>
        <Upload
          listType="picture"
          maxCount={3}
          multiple
          customRequest={(options) => mockCustomRequest(options)}
        >
          <Button icon={<Icon name="upload" size={14} />}>Upload (Max: 3)</Button>
        </Upload>
      </Space>
    ),
  },
  {
    id: "upload-demo-transform-file",
    title: { zh: "上传前转换文件", en: "Transform file before request" },
    description: {
      zh: "使用 `beforeUpload` 转换上传的文件（例如添加水印）。",
      en: "Use `beforeUpload` for transform file before request such as add a watermark.",
    },
    code: `import { Button, Icon, message, Upload, type UploadFile } from "nui";

<Upload
  listType="picture"
  defaultFileList={[{ uid: "wm-1", name: "watermarked.png", status: "done", thumbUrl: SAMPLE_WATERMARK }]}
  beforeUpload={(file) => {
    message.info(\`Applying "Antdv Next" watermark to \${file.name}\`);
    return true;
  }}
  customRequest={mockCustomRequest}
>
  <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
</Upload>`,
    render: () => {
      const fileList = signal<UploadFile[]>([
        {
          uid: "wm-1",
          name: "watermarked.png",
          status: "done",
          url: SAMPLE_WATERMARK,
          thumbUrl: SAMPLE_WATERMARK,
        },
      ]);
      return (
        <Upload
          listType="picture"
          fileList={fileList()}
          beforeUpload={(file) => {
            message.info(`Applied "Antdv Next" watermark to ${file.name}`);
            return true;
          }}
          customRequest={(options) => {
            options.onProgress?.({ percent: 50 });
            setTimeout(() => {
              fileList.set(
                fileList().map((f) =>
                  f.uid === options.file.uid
                    ? { ...f, thumbUrl: SAMPLE_WATERMARK, url: SAMPLE_WATERMARK }
                    : f,
                ),
              );
              options.onSuccess?.({ url: SAMPLE_WATERMARK });
            }, 450);
          }}
          onChange={({ fileList: next }) => fileList.set(next)}
        >
          <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
        </Upload>
      );
    },
  },
  {
    id: "upload-demo-upload-with-aliyun-oss",
    title: { zh: "阿里云 OSS", en: "Aliyun OSS" },
    description: {
      zh: "使用阿里云 OSS 上传示例.",
      en: "Use Aliyun OSS upload example.",
    },
    code: `import { signal } from "nsh";
import { Button, Form, FormItem, Icon, Upload, type UploadFile } from "nui";

const ossData = { dir: "user-dir/", accessId: "c2hhb2RhaG9uZw==", policy: "eGl4aWhhaGFrdWt1ZGFkYQ==", signature: "ZGFob25nc2hhbw==" };
const fileList = signal<UploadFile[]>([]);

<Form labelCol={{ span: 4 }}>
  <FormItem label="Photos" name="photos">
    <Upload
      fileList={fileList()}
      data={(file) => ({ key: file.url, OSSAccessKeyId: ossData.accessId, policy: ossData.policy, Signature: ossData.signature })}
      beforeUpload={(file) => {
        const dot = file.name.lastIndexOf(".");
        const suffix = dot >= 0 ? file.name.slice(dot) : "";
        file.url = ossData.dir + Date.now() + suffix;
        return true;
      }}
      customRequest={(options) => mockCustomRequest(options)}
      onRemove={(file) => fileList.set(fileList().filter((item) => item.uid !== file.uid))}
      onChange={({ fileList: next }) => fileList.set([...next])}
    >
      <Button icon={<Icon name="upload" size={14} />}>Click to Upload</Button>
    </Upload>
  </FormItem>
</Form>`,
    render: () => {
      const ossData = {
        dir: "user-dir/",
        accessId: "c2hhb2RhaG9uZw==",
        policy: "eGl4aWhhaGFrdWt1ZGFkYQ==",
        signature: "ZGFob25nc2hhbw==",
      };
      const fileList = signal<UploadFile[]>([]);
      return (
        <Form labelCol={{ span: 4 }}>
          <FormItem label="Photos" name="photos">
            <Upload
              name="file"
              fileList={fileList()}
              data={{
                OSSAccessKeyId: ossData.accessId,
                policy: ossData.policy,
                Signature: ossData.signature,
              }}
              beforeUpload={(file) => {
                const dot = file.name.lastIndexOf(".");
                const suffix = dot >= 0 ? file.name.slice(dot) : "";
                file.url = `${ossData.dir}${Date.now()}${suffix}`;
                return true;
              }}
              customRequest={(options) => mockCustomRequest(options)}
              onRemove={(file) => {
                fileList.set(fileList().filter((item) => item.uid !== file.uid));
              }}
              onChange={({ fileList: next }) => {
                console.log("Aliyun OSS:", next);
                fileList.set([...next]);
              }}
            >
              <Button icon={<Icon name="upload" size={14} />}>Click to Upload</Button>
            </Upload>
          </FormItem>
        </Form>
      );
    },
  },
  {
    id: "upload-demo-file-type",
    title: { zh: "自定义显示 icon", en: "Custom show icon" },
    description: {
      zh: "根据类型默认显示对应 icon",
      en: "Displays the corresponding by default by type icon",
    },
    code: `import { signal, Text, View } from "nsh";
import { Icon, Upload, type UploadFile, type UploadListType } from "nui";

const iconRender = (file: UploadFile, listType?: UploadListType) => {
  if (file.status === "uploading") return <Icon name="loading" spin size={18} />;
  if (listType === "picture-card" || listType === "picture" || listType === "picture-circle") {
    if (file.name.endsWith(".pdf")) return <Icon name="file-text" size={24} color="#ff4d4f" />;
    if (file.name.endsWith(".doc") || file.name.endsWith(".docx")) return <Icon name="file-text" size={24} color="#1677ff" />;
    if (/\\.(png|jpg|jpeg|svg|webp)$/i.test(file.name)) return <Icon name="file-image" size={24} color="#52c41a" />;
  }
  return <Icon name="paper-clip" size={16} />;
};`,
    render: () => {
      const { token } = useToken();
      const fileList = signal<UploadFile[]>([
        { uid: "-2", name: "pdf.pdf", status: "done" },
        { uid: "-3", name: "doc.doc", status: "done" },
        { uid: "-4", name: "image.png", status: "error" },
        { uid: "-5", name: "pdf.pdf", status: "error" },
        { uid: "-6", name: "doc.doc", status: "error" },
      ]);
      const iconRender = (file: UploadFile, listType?: UploadListType) => {
        if (file.status === "uploading") return <Icon name="loading" spin size={20} />;
        if (listType === "picture" || listType === "picture-card" || listType === "picture-circle") {
          if (file.name.endsWith(".pdf")) return <Icon name="file-text" size={24} color="#ff4d4f" />;
          if (file.name.endsWith(".xlsx") || file.name.endsWith(".csv")) {
            return <Icon name="file" size={24} color="#52c41a" />;
          }
          if (file.name.endsWith(".doc") || file.name.endsWith(".docx")) {
            return <Icon name="file-text" size={24} color="#1677ff" />;
          }
          if (/\.(webp|svg|png|gif|jpg|jpeg|bmp)$/i.test(file.name)) {
            return <Icon name="file-image" size={24} color="#1677ff" />;
          }
        }
        return <Icon name="paper-clip" size={16} color={token().colorTextSecondary} />;
      };
      return (
        <Upload
          fileList={fileList()}
          listType="picture-card"
          maxCount={8}
          iconRender={iconRender}
          itemRender={(_origin, file, _list, actions) => (
            <View
              style={{
                width: 102,
                height: 102,
                padding: 8,
                borderRadius: token().borderRadiusLG,
                borderWidth: 1,
                borderColor: file.status === "error" ? token().colorError : token().colorBorder,
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                backgroundColor: token().colorBgContainer,
              }}
            >
              {iconRender(file, "picture-card")}
              <Text
                style={{
                  fontSize: 11,
                  color: file.status === "error" ? token().colorError : token().colorText,
                  numberOfLines: 1,
                }}
              >
                {file.name}
              </Text>
              <View onPress={actions.remove} style={{ cursor: "pointer" }}>
                <Icon name="delete" size={12} color={token().colorTextDescription} />
              </View>
            </View>
          )}
          customRequest={(options) => mockCustomRequest(options)}
          onChange={({ fileList: next }) => fileList.set(next)}
        >
          <View style={{ alignItems: "center", gap: 6 }}>
            <Icon name="plus" size={18} color={token().colorTextSecondary} />
            <Text style={{ fontSize: token().fontSize, color: token().colorText }}>Upload</Text>
          </View>
        </Upload>
      );
    },
  },
  {
    id: "upload-demo-upload-custom-action-icon",
    title: { zh: "自定义交互图标和文件信息", en: "Custom action icon and extra info" },
    description: {
      zh: "使用 `showUploadList` 设置列表交互图标和其他文件信息。",
      en: "Use `showUploadList` for custom action icons and extra information of files.",
    },
    code: `import { Text } from "nsh";
import { Button, Icon, Upload, type UploadFile, type UploadProps } from "nui";

const defaultFileList: UploadFile[] = [
  { uid: "1", name: "xxx.png", size: 1234567, status: "done" },
  { uid: "2", name: "yyy.png", size: 1234567, status: "done" },
  { uid: "3", name: "zzz.png", size: 1234567, status: "error", response: "Server Error 500" },
];

const showUploadList: UploadProps["showUploadList"] = {
  extra: ({ size = 0 }) => <Text style={{ color: "#cccccc" }}>{\`(\${(size / 1024 / 1024).toFixed(2)}MB)\`}</Text>,
  showDownloadIcon: true,
  downloadIcon: <Text style={{ fontSize: 12 }}>Download</Text>,
  showRemoveIcon: true,
  removeIcon: <Icon name="star" size={14} />,
};

<Upload defaultFileList={defaultFileList} showUploadList={showUploadList} customRequest={mockCustomRequest}>
  <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
</Upload>`,
    render: () => {
      const defaultFileList: UploadFile[] = [
        { uid: "1", name: "xxx.png", size: 1234567, status: "done", url: SAMPLE_IMG_1 },
        { uid: "2", name: "yyy.png", size: 1234567, status: "done", url: SAMPLE_IMG_2 },
        { uid: "3", name: "zzz.png", size: 1234567, status: "error", response: "Server Error 500" },
      ];
      const showUploadList: UploadProps["showUploadList"] = {
        extra: ({ size = 0 }) => (
          <Text style={{ color: "#cccccc", fontSize: 12 }}>
            {`(${(size / 1024 / 1024).toFixed(2)}MB)`}
          </Text>
        ),
        showDownloadIcon: true,
        downloadIcon: <Text style={{ fontSize: 12 }}>Download</Text>,
        showRemoveIcon: true,
        removeIcon: (
          <Icon
            name="star"
            size={14}
            onClick={() => console.log("custom removeIcon event")}
          />
        ),
      };
      return (
        <Upload
          defaultFileList={defaultFileList}
          showUploadList={showUploadList}
          customRequest={(options) => mockCustomRequest(options)}
          onChange={({ file, fileList }) => {
            if (file.status !== "uploading") console.log(file, fileList);
          }}
        >
          <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
        </Upload>
      );
    },
  },
  {
    id: "upload-demo-drag-sorting",
    title: { zh: "上传列表拖拽排序", en: "Drag sorting of uploadList" },
    description: {
      zh: "使用 `@dnd-kit/vue` 实现上传列表的拖拽排序。",
      en: "Drag sorting of uploadList by using `@dnd-kit/vue`.",
    },
    code: `import { signal, View } from "nsh";
import { Button, Flex, Icon, Upload, type UploadFile } from "nui";

// NSH adaptation: interactive Up / Down reorder controls in itemRender.
const fileList = signal<UploadFile[]>([...]);
const moveItem = (from: number, to: number) => {
  const next = [...fileList()];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  fileList.set(next);
};

<Upload
  fileList={fileList()}
  customRequest={mockCustomRequest}
  onChange={({ fileList: next }) => fileList.set(next)}
  itemRender={(originNode, file, list) => {
    const idx = list.indexOf(file);
    return (
      <Flex align="center" gap={6}>
        <View style={{ flex: 1 }}>{originNode}</View>
        <Button size="small" disabled={idx <= 0} onPress={() => moveItem(idx, idx - 1)} icon={<Icon name="arrow-up" size={12} />} />
        <Button size="small" disabled={idx >= list.length - 1} onPress={() => moveItem(idx, idx + 1)} icon={<Icon name="arrow-down" size={12} />} />
      </Flex>
    );
  }}
>
  <Button icon={<Icon name="upload" size={14} />}>Click to Upload</Button>
</Upload>`,
    render: () => {
      const fileList = signal<UploadFile[]>([
        { uid: "-1", name: "image1.png", status: "done", url: SAMPLE_IMG_1 },
        { uid: "-2", name: "image2.png", status: "done", url: SAMPLE_IMG_2 },
        { uid: "-3", name: "image3.png", status: "done", url: SAMPLE_IMG_3 },
        { uid: "-4", name: "image4.png", status: "done", url: SAMPLE_IMG_4 },
        { uid: "-5", name: "image.png", status: "error" },
      ]);
      const moveItem = (from: number, to: number) => {
        const next = [...fileList()];
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        fileList.set(next);
      };
      return (
        <Upload
          fileList={fileList()}
          customRequest={(options) => mockCustomRequest(options)}
          onChange={({ fileList: next }) => fileList.set(next)}
          itemRender={(originNode, file, list) => {
            const idx = list.indexOf(file);
            return (
              <Flex align="center" gap={6}>
                <View style={{ flex: 1 }}>{originNode}</View>
                <Button
                  size="small"
                  disabled={idx <= 0}
                  onPress={() => moveItem(idx, idx - 1)}
                  icon={<Icon name="arrow-up" size={12} />}
                />
                <Button
                  size="small"
                  disabled={idx >= list.length - 1}
                  onPress={() => moveItem(idx, idx + 1)}
                  icon={<Icon name="arrow-down" size={12} />}
                />
              </Flex>
            );
          }}
        >
          <Button icon={<Icon name="upload" size={14} />}>Click to Upload</Button>
        </Upload>
      );
    },
  },
  {
    id: "upload-demo-crop-image",
    title: { zh: "上传前裁切图片", en: "Crop image before uploading" },
    description: {
      zh: "配合 [@antdv-next/img-crop](https://github.com/antdv-next/img-crop) 实现上传前裁切图片。",
      en: "Use [@antdv-next/img-crop](https://github.com/antdv-next/img-crop) to crop image before uploading.",
    },
    code: `import { signal, Text, View } from "nsh";
import { Image, Modal, Slider, Upload, type UploadFile } from "nui";

// NSH adaptation: interactive crop modal with zoom & rotation sliders on preview / upload.
const cropOpen = signal(false);
const zoom = signal(100);
const rotation = signal(0);
const fileList = signal<UploadFile[]>([
  { uid: "-1", name: "image.png", status: "done", url: SAMPLE_IMG_1, thumbUrl: SAMPLE_IMG_1 },
]);`,
    render: () => {
      const { token } = useToken();
      const fileList = signal<UploadFile[]>([
        { uid: "-1", name: "image.png", status: "done", url: SAMPLE_IMG_1, thumbUrl: SAMPLE_IMG_1 },
      ]);
      const cropOpen = signal(false);
      const activeSrc = signal(SAMPLE_IMG_1);
      const zoom = signal(100);
      const rotation = signal(0);

      return (
        <View>
          <Upload
            fileList={fileList()}
            listType="picture-card"
            maxCount={5}
            customRequest={(options) => mockCustomRequest(options)}
            beforeUpload={(file) => {
              activeSrc.set(file.thumbUrl ?? SAMPLE_IMG_1);
              zoom.set(100);
              rotation.set(0);
              cropOpen.set(true);
              return true;
            }}
            onPreview={(file) => {
              activeSrc.set(file.thumbUrl ?? file.url ?? SAMPLE_IMG_1);
              zoom.set(100);
              rotation.set(0);
              cropOpen.set(true);
            }}
            onChange={({ fileList: next }) => fileList.set(next)}
          >
            <View style={{ alignItems: "center", gap: 6 }}>
              <Icon name="plus" size={18} color={token().colorTextSecondary} />
              <Text style={{ fontSize: token().fontSize, color: token().colorText }}>Upload</Text>
            </View>
          </Upload>
          <Modal
            title="Edit image"
            open={cropOpen()}
            onCancel={() => cropOpen.set(false)}
            onOk={() => {
              message.success(`Cropped (zoom ${zoom()}%, rotate ${rotation()}°)`);
              cropOpen.set(false);
            }}
          >
            <View style={{ gap: 12, alignItems: "center" }}>
              <View
                style={{
                  width: 200,
                  height: 200,
                  overflow: "hidden",
                  borderRadius: token().borderRadiusLG,
                  borderWidth: 1,
                  borderColor: token().colorBorder,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Image
                  src={activeSrc()}
                  preview={false}
                  style={{
                    width: 200,
                    height: 200,
                    transform: [{ scale: zoom() / 100 }, { rotate: `${rotation()}deg` }],
                  }}
                />
              </View>
              <View style={{ width: "100%", gap: 4 }}>
                <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
                  {() => `Zoom: ${zoom()}%`}
                </Text>
                <Slider min={50} max={200} value={zoom()} onChange={(v) => zoom.set(Array.isArray(v) ? v[0] : v)} />
              </View>
              <View style={{ width: "100%", gap: 4 }}>
                <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
                  {() => `Rotation: ${rotation()}°`}
                </Text>
                <Slider min={-180} max={180} value={rotation()} onChange={(v) => rotation.set(Array.isArray(v) ? v[0] : v)} />
              </View>
            </View>
          </Modal>
        </View>
      );
    },
  },
  {
    id: "upload-demo-customize-progress-bar",
    title: { zh: "自定义进度条样式", en: "Customize Progress Bar" },
    description: {
      zh: "使用 `progress` 属性自定义进度条样式。",
      en: "Use `progress` for customize progress bar.",
    },
    code: `import { signal, View } from "nsh";
import { Button, Icon, Progress, Upload, type UploadFile } from "nui";

const fileList = signal<UploadFile[]>([
  { uid: "p1", name: "report.pdf", status: "uploading", percent: 62.5 },
]);

<Upload
  fileList={fileList()}
  customRequest={mockCustomRequest}
  itemRender={(originNode, file) => (
    <View style={{ gap: 4 }}>
      {originNode}
      <If when={file.status === "uploading"}>
        <Progress
          percent={file.percent ?? 0}
          size="small"
          strokeColor={{ "0%": "#108ee9", "100%": "#87d068" }}
          format={(p) => \`\${Number((p ?? 0).toFixed(2))}%\`}
        />
      </If>
    </View>
  )}
>
  <Button icon={<Icon name="upload" size={14} />}>Click to Upload</Button>
</Upload>`,
    render: () => {
      const fileList = signal<UploadFile[]>([
        { uid: "p1", name: "report.pdf", status: "uploading", percent: 62.5 },
      ]);
      return (
        <Upload
          name="file"
          fileList={fileList()}
          headers={{ authorization: "authorization-text" }}
          customRequest={(options) => mockCustomRequest(options)}
          onChange={(info) => {
            fileList.set(info.fileList);
            if (info.file.status !== "uploading") console.log(info.file, info.fileList);
            if (info.file.status === "done") {
              message.success(`${info.file.name} file uploaded successfully`);
            } else if (info.file.status === "error") {
              message.error(`${info.file.name} file upload failed.`);
            }
          }}
          itemRender={(originNode, file) => (
            <View style={{ gap: 4 }}>
              {originNode}
              <If when={file.status === "uploading"}>
                <Progress
                  percent={file.percent ?? 0}
                  strokeColor={{ "0%": "#108ee9", "100%": "#87d068" }}
                  format={(percent) => (percent ? `${Number.parseFloat(percent.toFixed(2))}%` : "0%")}
                />
              </If>
            </View>
          )}
        >
          <Button icon={<Icon name="upload" size={14} />}>Click to Upload</Button>
        </Upload>
      );
    },
  },
  {
    id: "upload-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Upload 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Upload components by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Button, Flex, Icon, Upload, type UploadProps } from "nui";

const classes: UploadProps["classes"] = { root: "upload-demo-root" };
const stylesObject: UploadProps["styles"] = {
  root: { borderRadius: 6, padding: 12 },
  item: { borderRadius: 2, backgroundColor: "rgba(5, 5, 5, 0.06)", height: 30 },
};
const stylesFn: UploadProps["styles"] = (info) => {
  if (info.props.multiple) {
    return {
      root: { borderRadius: 6, padding: 12, borderWidth: 1, borderColor: "#5459AC" },
      item: { borderRadius: 2, backgroundColor: "rgba(5, 5, 5, 0.06)", height: 30 },
    };
  }
  return {};
};

<Flex gap="large" vertical>
  <Upload classes={classes} defaultFileList={defaultFileList} styles={stylesObject} customRequest={mockCustomRequest}>
    <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
  </Upload>
  <Upload classes={classes} defaultFileList={defaultFileList} styles={stylesFn} multiple customRequest={mockCustomRequest}>
    <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
  </Upload>
</Flex>`,
    render: () => {
      const classes: UploadProps["classes"] = { root: "upload-demo-root" };
      const stylesObject: UploadProps["styles"] = {
        root: { borderRadius: 6, padding: 12 },
        item: {
          borderRadius: 2,
          backgroundColor: "rgba(5, 5, 5, 0.06)",
          height: 30,
        },
      };
      const stylesFn: UploadProps["styles"] = (info) => {
        if (info.props.multiple) {
          return {
            root: {
              borderRadius: 6,
              padding: 12,
              borderWidth: 1,
              borderColor: "#5459AC",
            },
            item: {
              borderRadius: 2,
              backgroundColor: "rgba(5, 5, 5, 0.06)",
              height: 30,
            },
          };
        }
        return {};
      };
      return (
        <Flex gap="large" vertical>
          <Upload
            classes={classes}
            defaultFileList={makeDefaultStatusList()}
            styles={stylesObject}
            customRequest={(options) => mockCustomRequest(options)}
            onChange={({ file, fileList }) => {
              if (file.status !== "uploading") console.log(file, fileList);
            }}
          >
            <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
          </Upload>
          <Upload
            classes={classes}
            defaultFileList={makeDefaultStatusList()}
            styles={stylesFn}
            multiple
            customRequest={(options) => mockCustomRequest(options)}
            onChange={({ file, fileList }) => {
              if (file.status !== "uploading") console.log(file, fileList);
            }}
          >
            <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
          </Upload>
        </Flex>
      );
    },
  },
  {
    id: "upload-demo-component-token",
    title: { zh: "组件 Token", en: "Component Token" },
    description: { zh: "Component Token Debug.", en: "Component Token Debug." },
    code: `import { Button, ConfigProvider, Icon, Upload } from "nui";

<ConfigProvider
  theme={{
    components: {
      Upload: {
        actionsColor: "yellow",
      },
    },
  }}
>
  <Upload defaultFileList={defaultFileList} customRequest={mockCustomRequest}>
    <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
  </Upload>
</ConfigProvider>`,
    render: () => (
      <ConfigProvider
        theme={{
          components: {
            Upload: {
              actionsColor: "yellow",
            },
          },
        }}
      >
        <Upload
          defaultFileList={makeDefaultStatusList()}
          customRequest={(options) => mockCustomRequest(options)}
          onChange={({ file, fileList }) => {
            if (file.status !== "uploading") console.log(file, fileList);
          }}
        >
          <Button icon={<Icon name="upload" size={14} />}>Upload</Button>
        </Upload>
      </ConfigProvider>
    ),
  },
];
