import { computed, Image, signal, Text, View } from "nsh";
import type { JSX } from "nsh";
import {
  Avatar,
  Badge,
  Button,
  Divider,
  encodeSvgUri,
  Flex,
  Icon,
  InputNumber,
  Space,
  Switch,
  Tooltip,
  type AvatarGroupProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

const ANTDV_NEXT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>`;

const ANTD_LOGO_AVATAR_URI = encodeSvgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#e6f4ff"/><path d="M32 10L12 30l7 7 13-13 13 13 7-7L32 10z" fill="#1677ff"/><path d="M32 28l-9 9 9 9 9-9-9-9z" fill="#ff4d4f"/><path d="M19 41l13 13 13-13-5-5-8 8-8-8-5 5z" fill="#1677ff" opacity="0.85"/></svg>`,
);

function makePortraitUri(bg: string, hair: string, skin: string, shirt: string): string {
  return encodeSvgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${bg}"/><circle cx="32" cy="56" r="18" fill="${shirt}"/><circle cx="32" cy="28" r="13" fill="${skin}"/><path d="M19 27c0-9 5.5-15 13-15s13 6 13 15c-2.5-4-6-6-13-6s-10.5 2-13 6z" fill="${hair}"/><circle cx="27" cy="29" r="1.8" fill="#1f2937"/><circle cx="37" cy="29" r="1.8" fill="#1f2937"/><path d="M28 34c1.3 1.4 2.7 2 4 2s2.7-.6 4-2" fill="none" stroke="#92400e" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  );
}

const PORTRAIT_1 = makePortraitUri("#e0f2fe", "#334155", "#fde68a", "#0284c7");
const PORTRAIT_2 = makePortraitUri("#fce7f3", "#7c2d12", "#fed7aa", "#db2777");
const PORTRAIT_3 = makePortraitUri("#dcfce7", "#1e293b", "#fde68a", "#16a34a");
const PORTRAIT_4 = makePortraitUri("#fef3c7", "#451a03", "#fcd34d", "#f59e0b");

const USER_LIST = ["U", "Lucy", "Tom", "Edward"];
const COLOR_LIST = ["#f56a00", "#7265e6", "#ffbf00", "#00a2ae"];
const GAP_LIST = [4, 3, 2, 1];

const LETTER_POOL = Array.from({ length: 10 }, (_, idx) => String.fromCharCode(65 + idx));

function AvatarGroupOverflow(
  props: Omit<AvatarGroupProps, "children"> & {
    overflowInFinal?: boolean;
    items: JSX.Element[];
  },
): JSX.Element {
  const mergedMax = computed(() => {
    const mergedMaxCount = props.max?.count ?? 3;
    const reserveOverflowSlot = Boolean(props.overflowInFinal) && mergedMaxCount < props.items.length;
    return reserveOverflowSlot
      ? { ...props.max, count: Math.max(1, mergedMaxCount - 1) }
      : props.max;
  });

  return (
    <Avatar.Group
      prefixCls={props.prefixCls}
      size={props.size}
      shape={props.shape}
      class={props.class}
      rootClass={props.rootClass}
      style={props.style}
      max={mergedMax()}
    >
      {props.items}
    </Avatar.Group>
  );
}

export const AVATAR_DEMOS: DemoItemSpec[] = [
  {
    id: "avatar-demo-basic",
    title: {
      zh: "基础用法",
      en: "Basic",
    },
    description: {
      zh: "头像有三种尺寸，两种形状可选。",
      en: "Three sizes and two shapes are available.",
    },
    code: `import { Avatar, Icon, Space } from "nui";

<Space vertical size={16}>
  <Space wrap size={16}>
    <Avatar size={64} icon={<Icon name="user" />} />
    <Avatar size="large" icon={<Icon name="user" />} />
    <Avatar icon={<Icon name="user" />} />
    <Avatar size="small" icon={<Icon name="user" />} />
    <Avatar size={14} icon={<Icon name="user" />} />
  </Space>
  <Space wrap size={16}>
    <Avatar shape="square" size={64} icon={<Icon name="user" />} />
    <Avatar shape="square" size="large" icon={<Icon name="user" />} />
    <Avatar shape="square" icon={<Icon name="user" />} />
    <Avatar shape="square" size="small" icon={<Icon name="user" />} />
    <Avatar shape="square" size={14} icon={<Icon name="user" />} />
  </Space>
</Space>`,
    render: () => (
      <Space vertical size={16}>
        <Space wrap size={16}>
          <Avatar size={64} icon={<Icon name="user" />} />
          <Avatar size="large" icon={<Icon name="user" />} />
          <Avatar icon={<Icon name="user" />} />
          <Avatar size="small" icon={<Icon name="user" />} />
          <Avatar size={14} icon={<Icon name="user" />} />
        </Space>
        <Space wrap size={16}>
          <Avatar shape="square" size={64} icon={<Icon name="user" />} />
          <Avatar shape="square" size="large" icon={<Icon name="user" />} />
          <Avatar shape="square" icon={<Icon name="user" />} />
          <Avatar shape="square" size="small" icon={<Icon name="user" />} />
          <Avatar shape="square" size={14} icon={<Icon name="user" />} />
        </Space>
      </Space>
    ),
  },
  {
    id: "avatar-demo-type",
    title: {
      zh: "类型",
      en: "Type",
    },
    description: {
      zh: "支持三种类型：图片、Icon 以及字符，其中 Icon 和字符型可以自定义图标颜色及背景色。",
      en: "Image, Icon and letter are supported, and the latter two kinds of avatar can have custom colors and background colors.",
    },
    code: `import { Image } from "nsh";
import { Avatar, Icon, Space } from "nui";

<Space size={16} wrap>
  <Avatar icon={<Icon name="user" />} />
  <Avatar>U</Avatar>
  <Avatar size={40}>USER</Avatar>
  <Avatar src={logoSvgUri} />
  <Avatar src={<Image src={logoSvgUri} accessibilityLabel="avatar" style={{ width: 32, height: 32 }} />} />
  <Avatar style={{ backgroundColor: "#fde3cf" }}>
    <Text style={{ color: "#f56a00" }}>U</Text>
  </Avatar>
  <Avatar style={{ backgroundColor: "#87d068" }} icon={<Icon name="user" />} />
</Space>`,
    render: () => (
      <Space size={16} wrap>
        <Avatar icon={<Icon name="user" />} />
        <Avatar>U</Avatar>
        <Avatar size={40}>USER</Avatar>
        <Avatar src={ANTD_LOGO_AVATAR_URI} alt="Antdv Next" />
        <Avatar
          src={
            <Image
              src={ANTD_LOGO_AVATAR_URI}
              accessibilityLabel="avatar"
              style={{ width: 32, height: 32, objectFit: "cover" }}
            />
          }
        />
        <Avatar style={{ backgroundColor: "#fde3cf" }}>
          <Text style={{ color: "#f56a00", fontSize: 14 }}>U</Text>
        </Avatar>
        <Avatar style={{ backgroundColor: "#87d068" }} icon={<Icon name="user" />} />
      </Space>
    ),
  },
  {
    id: "avatar-demo-dynamic",
    title: {
      zh: "自动调整字符大小",
      en: "Autoset Font Size",
    },
    description: {
      zh: "对于字符型的头像，当字符串较长时，字体大小可以根据头像宽度自动调整。也可使用 `gap` 来设置字符距离左右两侧边界单位像素。",
      en: "For letter type Avatar, when the letters are too long to display, the font size can be automatically adjusted according to the width of the Avatar. You can also use `gap` to set the unit distance between left and right sides.",
    },
    code: `import { signal } from "nsh";
import { Avatar, Button, Flex } from "nui";

const USER_LIST = ["U", "Lucy", "Tom", "Edward"];
const COLOR_LIST = ["#f56a00", "#7265e6", "#ffbf00", "#00a2ae"];
const GAP_LIST = [4, 3, 2, 1];

const userIdx = signal(0);
const gapIdx = signal(0);

<Flex align="center" gap={16}>
  <Avatar
    style={{ backgroundColor: COLOR_LIST[userIdx()] }}
    size="large"
    gap={GAP_LIST[gapIdx()]}
  >
    {USER_LIST[userIdx()]}
  </Avatar>
  <Button size="small" onClick={() => userIdx.update((i) => (i + 1) % USER_LIST.length)}>
    ChangeUser
  </Button>
  <Button size="small" onClick={() => gapIdx.update((i) => (i + 1) % GAP_LIST.length)}>
    changeGap
  </Button>
</Flex>`,
    render: () => {
      const userIdx = signal(0);
      const gapIdx = signal(0);
      const changeUser = () => {
        userIdx.update((idx) => (idx < USER_LIST.length - 1 ? idx + 1 : 0));
      };
      const changeGap = () => {
        gapIdx.update((idx) => (idx < GAP_LIST.length - 1 ? idx + 1 : 0));
      };
      return (
        <Flex align="center" gap={16} wrap>
          <Avatar
            style={{ backgroundColor: COLOR_LIST[userIdx()] }}
            size="large"
            gap={GAP_LIST[gapIdx()]}
          >
            {USER_LIST[userIdx()]}
          </Avatar>
          <Button size="small" onClick={changeUser}>
            ChangeUser
          </Button>
          <Button size="small" onClick={changeGap}>
            changeGap
          </Button>
        </Flex>
      );
    },
  },
  {
    id: "avatar-demo-badge",
    title: {
      zh: "带徽标的头像",
      en: "With Badge",
    },
    description: {
      zh: "通常用于消息提示。",
      en: "Usually used for reminders and notifications.",
    },
    code: `import { Avatar, Badge, Icon, Space } from "nui";

<Space size={24}>
  <Badge count={1}>
    <Avatar shape="square" icon={<Icon name="user" />} />
  </Badge>
  <Badge dot>
    <Avatar shape="square" icon={<Icon name="user" />} />
  </Badge>
</Space>`,
    render: () => (
      <Space size={24}>
        <Badge count={1}>
          <Avatar shape="square" icon={<Icon name="user" />} />
        </Badge>
        <Badge dot>
          <Avatar shape="square" icon={<Icon name="user" />} />
        </Badge>
      </Space>
    ),
  },
  {
    id: "avatar-demo-group",
    title: {
      zh: "Avatar.Group",
      en: "Avatar.Group",
    },
    description: {
      zh: "头像组合展现。",
      en: "Avatar group display.",
    },
    code: `import { Avatar, Divider, Icon, Tooltip } from "nui";

<View>
  <Avatar.Group>
    <Avatar src={avatar1} />
    <Avatar style={{ backgroundColor: "#f56a00" }}>K</Avatar>
    <Tooltip title="Ant User" placement="top">
      <Avatar style={{ backgroundColor: "#87d068" }} icon={<Icon name="user" />} />
    </Tooltip>
    <Avatar style={{ backgroundColor: "#1677ff" }} icon={<Icon svg={ANTDV_NEXT_SVG} />} />
  </Avatar.Group>
  <Divider />
  <Avatar.Group max={{ count: 2, style: { backgroundColor: "#fde3cf" } }}>
    <Avatar src={avatar2} />
    <Avatar style={{ backgroundColor: "#f56a00" }}>K</Avatar>
    <Tooltip title="Ant User" placement="top">
      <Avatar style={{ backgroundColor: "#87d068" }} icon={<Icon name="user" />} />
    </Tooltip>
    <Avatar style={{ backgroundColor: "#1677ff" }} icon={<Icon svg={ANTDV_NEXT_SVG} />} />
  </Avatar.Group>
  <Divider />
  <Avatar.Group size="large" max={{ count: 2, style: { backgroundColor: "#fde3cf" } }}>
    <Avatar src={avatar3} />
    <Avatar style={{ backgroundColor: "#f56a00" }}>K</Avatar>
    <Tooltip title="Ant User" placement="top">
      <Avatar style={{ backgroundColor: "#87d068" }} icon={<Icon name="user" />} />
    </Tooltip>
    <Avatar style={{ backgroundColor: "#1677ff" }} icon={<Icon svg={ANTDV_NEXT_SVG} />} />
  </Avatar.Group>
  <Divider />
  <Avatar.Group
    size="large"
    max={{
      count: 2,
      style: { backgroundColor: "#fde3cf", cursor: "pointer" },
      popover: { trigger: "click" },
    }}
  >
    <Avatar src={avatar4} />
    <Avatar style={{ backgroundColor: "#f56a00" }}>K</Avatar>
    <Tooltip title="Ant User" placement="top">
      <Avatar style={{ backgroundColor: "#87d068" }} icon={<Icon name="user" />} />
    </Tooltip>
    <Avatar style={{ backgroundColor: "#1677ff" }} icon={<Icon svg={ANTDV_NEXT_SVG} />} />
  </Avatar.Group>
  <Divider />
  <Avatar.Group shape="square">
    <Avatar style={{ backgroundColor: "#fde3cf" }}>
      <Text style={{ color: "#f56a00" }}>A</Text>
    </Avatar>
    <Avatar style={{ backgroundColor: "#f56a00" }}>K</Avatar>
    <Avatar style={{ backgroundColor: "#87d068" }} icon={<Icon name="user" />} />
    <Avatar style={{ backgroundColor: "#1677ff" }} icon={<Icon svg={ANTDV_NEXT_SVG} />} />
  </Avatar.Group>
</View>`,
    render: () => (
      <View>
        <Avatar.Group>
          <Avatar src={PORTRAIT_1} alt="User 1" />
          <View role="link" style={{ cursor: "pointer" }}>
            <Avatar style={{ backgroundColor: "#f56a00" }}>K</Avatar>
          </View>
          <Tooltip title="Ant User" placement="top">
            <Avatar style={{ backgroundColor: "#87d068" }} icon={<Icon name="user" />} />
          </Tooltip>
          <Avatar style={{ backgroundColor: "#1677ff" }} icon={<Icon svg={ANTDV_NEXT_SVG} />} />
        </Avatar.Group>
        <Divider />
        <Avatar.Group
          max={{
            count: 2,
            style: { backgroundColor: "#fde3cf" },
          }}
        >
          <Avatar src={PORTRAIT_2} alt="User 2" />
          <Avatar style={{ backgroundColor: "#f56a00" }}>K</Avatar>
          <Tooltip title="Ant User" placement="top">
            <Avatar style={{ backgroundColor: "#87d068" }} icon={<Icon name="user" />} />
          </Tooltip>
          <Avatar style={{ backgroundColor: "#1677ff" }} icon={<Icon svg={ANTDV_NEXT_SVG} />} />
        </Avatar.Group>
        <Divider />
        <Avatar.Group
          size="large"
          max={{
            count: 2,
            style: { backgroundColor: "#fde3cf" },
          }}
        >
          <Avatar src={PORTRAIT_3} alt="User 3" />
          <Avatar style={{ backgroundColor: "#f56a00" }}>K</Avatar>
          <Tooltip title="Ant User" placement="top">
            <Avatar style={{ backgroundColor: "#87d068" }} icon={<Icon name="user" />} />
          </Tooltip>
          <Avatar style={{ backgroundColor: "#1677ff" }} icon={<Icon svg={ANTDV_NEXT_SVG} />} />
        </Avatar.Group>
        <Divider />
        <Avatar.Group
          size="large"
          max={{
            count: 2,
            style: { backgroundColor: "#fde3cf", cursor: "pointer" },
            popover: { trigger: "click" },
          }}
        >
          <Avatar src={PORTRAIT_4} alt="User 4" />
          <Avatar style={{ backgroundColor: "#f56a00" }}>K</Avatar>
          <Tooltip title="Ant User" placement="top">
            <Avatar style={{ backgroundColor: "#87d068" }} icon={<Icon name="user" />} />
          </Tooltip>
          <Avatar style={{ backgroundColor: "#1677ff" }} icon={<Icon svg={ANTDV_NEXT_SVG} />} />
        </Avatar.Group>
        <Divider />
        <Avatar.Group shape="square">
          <Avatar style={{ backgroundColor: "#fde3cf" }}>
            <Text style={{ color: "#f56a00", fontSize: 14 }}>A</Text>
          </Avatar>
          <Avatar style={{ backgroundColor: "#f56a00" }}>K</Avatar>
          <Avatar style={{ backgroundColor: "#87d068" }} icon={<Icon name="user" />} />
          <Avatar style={{ backgroundColor: "#1677ff" }} icon={<Icon svg={ANTDV_NEXT_SVG} />} />
        </Avatar.Group>
      </View>
    ),
  },
  {
    id: "avatar-demo-max-count",
    title: {
      zh: "maxCount 包含溢出元素",
      en: "maxCount includes overflow",
    },
    description: {
      zh: "封装 `Avatar.Group`，添加 `overflowInFinal` 属性。开启后 `max.count` 表示总共显示的元素数量，会预留 1 个位置给溢出指示器。",
      en: "Wrap `Avatar.Group` to add `overflowInFinal` prop. When enabled, `max.count` represents the total number of elements to display and reserves 1 slot for the overflow indicator.",
    },
    code: `import { signal, Text } from "nsh";
import { Avatar, Flex, InputNumber, Switch } from "nui";

const avatarCount = signal(4);
const enableOverflowInFinal = signal(true);

<Flex vertical gap="medium">
  <Flex gap={24} align="center">
    <Text>Avatar count:</Text>
    <InputNumber
      value={avatarCount()}
      onChange={(v) => avatarCount.set(typeof v === "number" ? v : 4)}
      min={2}
      max={10}
      mode="spinner"
      style={{ width: 120 }}
    />
  </Flex>
  <Flex gap={8} align="center">
    <Text>overflowInFinal:</Text>
    <Switch
      checked={enableOverflowInFinal()}
      onChange={(v) => enableOverflowInFinal.set(Boolean(v))}
    />
  </Flex>
  <AvatarGroupOverflow
    max={{ count: 3, style: { backgroundColor: "#52c41a" } }}
    overflowInFinal={enableOverflowInFinal()}
    items={Array.from({ length: avatarCount() }, (_, i) => (
      <Avatar style={{ backgroundColor: "#f56a00" }}>{String.fromCharCode(65 + i)}</Avatar>
    ))}
  />
</Flex>`,
    render: () => {
      const avatarCount = signal(4);
      const enableOverflowInFinal = signal(true);
      return (
        <Flex vertical gap="medium">
          <Flex gap={24} align="center">
            <Text style={{ fontSize: 14 }}>Avatar count: </Text>
            <InputNumber
              value={avatarCount()}
              onChange={(val) => {
                if (typeof val === "number" && Number.isFinite(val)) {
                  avatarCount.set(Math.min(10, Math.max(2, Math.round(val))));
                }
              }}
              style={{ width: 120 }}
              min={2}
              max={10}
              mode="spinner"
            />
          </Flex>
          <Flex gap={8} align="center">
            <Text style={{ fontSize: 14 }}>overflowInFinal: </Text>
            <Switch
              checked={enableOverflowInFinal()}
              accessibilityLabel="overflowInFinal"
              onChange={(checked) => enableOverflowInFinal.set(Boolean(checked))}
            />
          </Flex>
          {() => {
            const count = avatarCount();
            const items = LETTER_POOL.slice(0, count).map((ch) => (
              <Avatar style={{ backgroundColor: "#f56a00" }}>{ch}</Avatar>
            ));
            return (
              <AvatarGroupOverflow
                max={{
                  count: 3,
                  style: { backgroundColor: "#52c41a" },
                }}
                overflowInFinal={enableOverflowInFinal()}
                items={items}
              />
            );
          }}
        </Flex>
      );
    },
  },
  {
    id: "avatar-demo-responsive",
    title: {
      zh: "响应式尺寸",
      en: "Responsive Size",
    },
    description: {
      zh: "头像大小可以根据屏幕大小自动调整。",
      en: "Avatar size can be automatically adjusted based on the screen size.",
    },
    code: `import { Avatar, Icon } from "nui";

<Avatar
  size={{ xs: 24, sm: 32, md: 40, lg: 64, xl: 80, xxl: 100 }}
  icon={<Icon svg={ANTDV_NEXT_SVG} />}
/>`,
    render: () => (
      <Avatar
        size={{ xs: 24, sm: 32, md: 40, lg: 64, xl: 80, xxl: 100 }}
        icon={<Icon svg={ANTDV_NEXT_SVG} />}
      />
    ),
  },
];
