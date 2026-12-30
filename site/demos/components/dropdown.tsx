import { cleanup, signal, Text, View } from "nsh";
import type { JSX } from "nsh";
import {
  Button,
  Divider,
  Dropdown,
  Flex,
  Icon,
  message,
  Space,
  SpaceCompact,
  Tooltip,
  TypographyLink,
  useToken,
  type DropdownPlacement,
  type DropdownProps,
  type MenuItemUnionType,
  type MenuProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

function LinkTrigger(props: { label: string }): JSX.Element {
  const { token } = useToken();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", cursor: "pointer" }}>
      <Space size={6} align="center">
        <Text style={{ color: token().colorLink }}>{props.label}</Text>
        <Icon name="down" size={12} color={token().colorLink} />
      </Space>
    </View>
  );
}

const BASIC_HREF: Record<string, string> = {
  "1": "https://www.antgroup.com",
  "2": "https://www.aliyun.com",
  "3": "https://www.luohanacademy.com",
};

const TWO_HREF: Record<string, string> = {
  "0": "https://www.antgroup.com",
  "1": "https://www.aliyun.com",
};

const PLACEMENT_ITEMS: MenuItemUnionType[] = [
  { key: "1", label: "1st menu item" },
  { key: "2", label: "2nd menu item" },
  { key: "3", label: "3rd menu item" },
];

const PLACEMENT_ROWS: DropdownPlacement[][] = [
  ["bottomLeft", "bottom", "bottomRight"],
  ["topLeft", "top", "topRight"],
];

const makeLinkLabelRender = (hrefMap: Record<string, string>): MenuProps["labelRender"] => (item) => {
  const href = hrefMap[String(item.key)];
  if (!href) return item.label;
  return (
    <TypographyLink href={href} target="_blank" disabled={Boolean(item.disabled)}>
      {item.label}
    </TypographyLink>
  );
};

export const DROPDOWN_DEMOS: DemoItemSpec[] = [
  {
    id: "dropdown-demo-basic",
    title: { zh: "基本", en: "Basic" },
    description: { zh: "最简单的下拉菜单。", en: "The most basic dropdown menu." },
    code: `import { Text, View } from "nsh";
import { Dropdown, Icon, Space, TypographyLink, useToken, type MenuItemUnionType } from "nui";

const items: MenuItemUnionType[] = [
  { key: "1", label: "1st menu item" },
  { key: "2", label: "2nd menu item (disabled)", icon: <Icon name="smile" size={12} />, disabled: true },
  { key: "3", label: "3rd menu item (disabled)", disabled: true },
  { key: "4", danger: true, label: "a danger item" },
];

const href: Record<string, string> = {
  "1": "https://www.antgroup.com",
  "2": "https://www.aliyun.com",
  "3": "https://www.luohanacademy.com",
};

const { token } = useToken();

<Dropdown
  menu={{
    items,
    labelRender: (item) =>
      href[String(item.key)] ? (
        <TypographyLink href={href[String(item.key)]} target="_blank" disabled={Boolean(item.disabled)}>
          {item.label}
        </TypographyLink>
      ) : (
        item.label
      ),
  }}
>
  <View style={{ flexDirection: "row", alignItems: "center" }}>
    <Space size={6} align="center">
      <Text style={{ color: token().colorLink }}>Hover me</Text>
      <Icon name="down" size={12} color={token().colorLink} />
    </Space>
  </View>
</Dropdown>`,
    render: () => {
      const items: MenuItemUnionType[] = [
        { key: "1", label: "1st menu item" },
        {
          key: "2",
          label: "2nd menu item (disabled)",
          icon: <Icon name="smile" size={12} />,
          disabled: true,
        },
        { key: "3", label: "3rd menu item (disabled)", disabled: true },
        { key: "4", danger: true, label: "a danger item" },
      ];
      return (
        <Dropdown menu={{ items, labelRender: makeLinkLabelRender(BASIC_HREF) }}>
          <LinkTrigger label="Hover me" />
        </Dropdown>
      );
    },
  },
  {
    id: "dropdown-demo-extra",
    title: { zh: "额外节点", en: "Extra node" },
    description: { zh: "带有快捷方式的下拉菜单。", en: "The dropdown menu with shortcut." },
    code: `import { Dropdown, Icon, type MenuItemUnionType } from "nui";

const items: MenuItemUnionType[] = [
  { key: "1", label: "My Account", disabled: true },
  { type: "divider" },
  { key: "2", label: "Profile", extra: "⌘P" },
  { key: "3", label: "Billing", extra: "⌘B" },
  { key: "4", label: "Settings", icon: <Icon name="setting" size={12} />, extra: "⌘S" },
];

<Dropdown menu={{ items }}>
  {/* Hover me trigger */}
</Dropdown>`,
    render: () => {
      const items: MenuItemUnionType[] = [
        { key: "1", label: "My Account", disabled: true },
        { type: "divider" },
        { key: "2", label: "Profile", extra: "⌘P" },
        { key: "3", label: "Billing", extra: "⌘B" },
        { key: "4", label: "Settings", icon: <Icon name="setting" size={12} />, extra: "⌘S" },
      ];
      return (
        <Dropdown menu={{ items }}>
          <LinkTrigger label="Hover me" />
        </Dropdown>
      );
    },
  },
  {
    id: "dropdown-demo-placement",
    title: { zh: "弹出位置", en: "Placement" },
    description: { zh: "支持 6 个弹出位置。", en: "Support 6 placements." },
    code: `import { Button, Dropdown, Space } from "nui";

<Space direction="vertical">
  <Space wrap>
    <Dropdown menu={{ items }} placement="bottomLeft"><Button>bottomLeft</Button></Dropdown>
    <Dropdown menu={{ items }} placement="bottom"><Button>bottom</Button></Dropdown>
    <Dropdown menu={{ items }} placement="bottomRight"><Button>bottomRight</Button></Dropdown>
  </Space>
  <Space wrap>
    <Dropdown menu={{ items }} placement="topLeft"><Button>topLeft</Button></Dropdown>
    <Dropdown menu={{ items }} placement="top"><Button>top</Button></Dropdown>
    <Dropdown menu={{ items }} placement="topRight"><Button>topRight</Button></Dropdown>
  </Space>
</Space>`,
    render: () => {
      const menu: MenuProps = {
        items: PLACEMENT_ITEMS,
        labelRender: makeLinkLabelRender(BASIC_HREF),
      };
      return (
        <Space orientation="vertical">
          <Each of={PLACEMENT_ROWS} key={(_, i) => i}>
            {(row) => (
              <Space wrap>
                <Each of={row()} key={(p) => p}>
                  {(placement) => (
                    <Dropdown menu={menu} placement={placement()}>
                      <Button>{placement()}</Button>
                    </Dropdown>
                  )}
                </Each>
              </Space>
            )}
          </Each>
        </Space>
      );
    },
  },
  {
    id: "dropdown-demo-arrow",
    title: { zh: "箭头", en: "Arrow" },
    description: { zh: "可以展示一个箭头。", en: "You could display an arrow." },
    code: `import { Button, Dropdown, Space } from "nui";

<Space direction="vertical">
  <Space wrap>
    <Dropdown menu={{ items }} placement="bottomLeft" arrow><Button>bottomLeft</Button></Dropdown>
    <Dropdown menu={{ items }} placement="bottom" arrow><Button>bottom</Button></Dropdown>
    <Dropdown menu={{ items }} placement="bottomRight" arrow><Button>bottomRight</Button></Dropdown>
  </Space>
  <Space wrap>
    <Dropdown menu={{ items }} placement="topLeft" arrow><Button>topLeft</Button></Dropdown>
    <Dropdown menu={{ items }} placement="top" arrow><Button>top</Button></Dropdown>
    <Dropdown menu={{ items }} placement="topRight" arrow><Button>topRight</Button></Dropdown>
  </Space>
</Space>`,
    render: () => {
      const menu: MenuProps = {
        items: PLACEMENT_ITEMS,
        labelRender: makeLinkLabelRender(BASIC_HREF),
      };
      return (
        <Space orientation="vertical">
          <Each of={PLACEMENT_ROWS} key={(_, i) => i}>
            {(row) => (
              <Space wrap>
                <Each of={row()} key={(p) => p}>
                  {(placement) => (
                    <Dropdown menu={menu} placement={placement()} arrow>
                      <Button>{placement()}</Button>
                    </Dropdown>
                  )}
                </Each>
              </Space>
            )}
          </Each>
        </Space>
      );
    },
  },
  {
    id: "dropdown-demo-item",
    title: { zh: "其他元素", en: "Other elements" },
    description: { zh: "分割线和不可用菜单项。", en: "Divider and disabled menu item." },
    code: `import { Dropdown, type MenuItemUnionType } from "nui";

const items: MenuItemUnionType[] = [
  { label: "1st menu item", key: "0" },
  { label: "2nd menu item", key: "1" },
  { type: "divider" },
  { label: "3rd menu item (disabled)", key: "3", disabled: true },
];

<Dropdown menu={{ items }}>
  {/* Hover me trigger */}
</Dropdown>`,
    render: () => {
      const items: MenuItemUnionType[] = [
        { label: "1st menu item", key: "0" },
        { label: "2nd menu item", key: "1" },
        { type: "divider" },
        { label: "3rd menu item (disabled)", key: "3", disabled: true },
      ];
      return (
        <Dropdown menu={{ items, labelRender: makeLinkLabelRender(TWO_HREF) }}>
          <LinkTrigger label="Hover me" />
        </Dropdown>
      );
    },
  },
  {
    id: "dropdown-demo-arrow-center",
    title: { zh: "箭头指向", en: "Arrow pointing at the center" },
    description: {
      zh: "设置 `arrow` 并指定 `pointAtCenter: true` 后，箭头将指向目标元素的中心。",
      en: "Set `arrow` with `pointAtCenter: true`, the arrow will point to the center of the target element.",
    },
    code: `import { Button, Dropdown, Space } from "nui";

<Dropdown menu={{ items }} placement="bottomLeft" arrow={{ pointAtCenter: true }}>
  <Button>bottomLeft</Button>
</Dropdown>`,
    render: () => {
      const menu: MenuProps = {
        items: PLACEMENT_ITEMS,
        labelRender: makeLinkLabelRender(BASIC_HREF),
      };
      return (
        <Space orientation="vertical">
          <Each of={PLACEMENT_ROWS} key={(_, i) => i}>
            {(row) => (
              <Space wrap>
                <Each of={row()} key={(p) => p}>
                  {(placement) => (
                    <Dropdown menu={menu} placement={placement()} arrow={{ pointAtCenter: true }}>
                      <Button>{placement()}</Button>
                    </Dropdown>
                  )}
                </Each>
              </Space>
            )}
          </Each>
        </Space>
      );
    },
  },
  {
    id: "dropdown-demo-trigger",
    title: { zh: "触发方式", en: "Trigger mode" },
    description: {
      zh: "默认是移入触发菜单，可以点击触发。",
      en: "The default trigger mode is `hover`, you can change it to `click`.",
    },
    code: `import { Dropdown, type MenuItemUnionType } from "nui";

const items: MenuItemUnionType[] = [
  { label: "1st menu item", key: "0" },
  { label: "2nd menu item", key: "1" },
  { type: "divider" },
  { label: "3rd menu item", key: "3" },
];

<Dropdown menu={{ items }} trigger={["click"]}>
  {/* Click me trigger */}
</Dropdown>`,
    render: () => {
      const items: MenuItemUnionType[] = [
        { label: "1st menu item", key: "0" },
        { label: "2nd menu item", key: "1" },
        { type: "divider" },
        { label: "3rd menu item", key: "3" },
      ];
      return (
        <Dropdown
          menu={{ items, labelRender: makeLinkLabelRender(TWO_HREF) }}
          trigger={["click"]}
        >
          <LinkTrigger label="Click me" />
        </Dropdown>
      );
    },
  },
  {
    id: "dropdown-demo-event",
    title: { zh: "触发事件", en: "Click event" },
    description: {
      zh: "点击菜单项后会触发事件，用户可以通过相应的菜单项 key 进行不同的操作。",
      en: "An event will be triggered when you click menu items, in which you can make different operations according to item's key.",
    },
    code: `import { Dropdown, message, type MenuItemUnionType } from "nui";

const items: MenuItemUnionType[] = [
  { label: "1st menu item", key: "1" },
  { label: "2nd menu item", key: "2" },
  { label: "3rd menu item", key: "3" },
];

<Dropdown
  menu={{ items }}
  onMenuClick={({ key }) => message.info(\`Click on item \${key}\`)}
>
  {/* Hover me, Click menu item trigger */}
</Dropdown>`,
    render: () => {
      const items: MenuItemUnionType[] = [
        { label: "1st menu item", key: "1" },
        { label: "2nd menu item", key: "2" },
        { label: "3rd menu item", key: "3" },
      ];
      return (
        <Dropdown
          menu={{ items }}
          onMenuClick={({ key }) => message.info(`Click on item ${key}`)}
        >
          <LinkTrigger label="Hover me, Click menu item" />
        </Dropdown>
      );
    },
  },
  {
    id: "dropdown-demo-dropdown-button",
    title: { zh: "带下拉框的按钮", en: "Button with dropdown menu" },
    description: {
      zh: "左边是按钮，右边是额外的相关功能菜单。可设置 `icon` 属性来修改右边的图标。",
      en: "A button is on the left, and a related functional menu is on the right. You can set the icon property to modify the icon of right.",
    },
    code: `import { Button, Dropdown, Icon, message, Space, SpaceCompact, Tooltip } from "nui";

const menuProps = {
  items: [
    { label: "1st menu item", key: "1", icon: <Icon name="user" size={12} /> },
    { label: "2nd menu item", key: "2", icon: <Icon name="user" size={12} /> },
    { label: "3rd menu item", key: "3", icon: <Icon name="user" size={12} />, danger: true },
    { label: "4th menu item", key: "4", icon: <Icon name="user" size={12} />, danger: true, disabled: true },
  ],
  onClick: () => message.info("Click on menu item."),
};

<Space wrap>
  <SpaceCompact>
    <Button onClick={() => message.info("Click on left button.")}>Dropdown</Button>
    <Dropdown menu={menuProps} placement="bottomRight">
      <Button icon={<Icon name="ellipsis" size={14} />} />
    </Dropdown>
  </SpaceCompact>
  <SpaceCompact>
    <Button onClick={() => message.info("Click on left button.")}>Dropdown</Button>
    <Dropdown menu={menuProps} placement="bottomRight">
      <Button icon={<Icon name="user" size={14} />} />
    </Dropdown>
  </SpaceCompact>
  <SpaceCompact>
    <Button disabled>Dropdown</Button>
    <Dropdown menu={menuProps} placement="bottomRight" disabled>
      <Button disabled icon={<Icon name="ellipsis" size={14} />} />
    </Dropdown>
  </SpaceCompact>
  <SpaceCompact>
    <Tooltip title="tooltip">
      <Button onClick={() => message.info("Click on left button.")}>With Tooltip</Button>
    </Tooltip>
    <Dropdown menu={menuProps} placement="bottomRight">
      <Button loading />
    </Dropdown>
  </SpaceCompact>
  <Dropdown menu={menuProps}>
    <Button icon={<Icon name="down" size={12} />} iconPlacement="end">Button</Button>
  </Dropdown>
  <SpaceCompact>
    <Button danger onClick={() => message.info("Click on left button.")}>Danger</Button>
    <Dropdown menu={menuProps} placement="bottomRight">
      <Button danger icon={<Icon name="ellipsis" size={14} />} />
    </Dropdown>
  </SpaceCompact>
</Space>`,
    render: () => {
      const handleButtonClick = () => {
        message.info("Click on left button.");
      };
      const items: MenuItemUnionType[] = [
        { label: "1st menu item", key: "1", icon: <Icon name="user" size={12} /> },
        { label: "2nd menu item", key: "2", icon: <Icon name="user" size={12} /> },
        { label: "3rd menu item", key: "3", icon: <Icon name="user" size={12} />, danger: true },
        {
          label: "4th menu item",
          key: "4",
          icon: <Icon name="user" size={12} />,
          danger: true,
          disabled: true,
        },
      ];
      const menuProps: MenuProps = {
        items,
        onClick: () => message.info("Click on menu item."),
      };
      return (
        <Space wrap>
          <SpaceCompact>
            <Button onClick={handleButtonClick}>Dropdown</Button>
            <Dropdown menu={menuProps} placement="bottomRight">
              <Button icon={<Icon name="ellipsis" size={14} />} accessibilityLabel="More actions" />
            </Dropdown>
          </SpaceCompact>

          <SpaceCompact>
            <Button onClick={handleButtonClick}>Dropdown</Button>
            <Dropdown menu={menuProps} placement="bottomRight">
              <Button icon={<Icon name="user" size={14} />} accessibilityLabel="User menu" />
            </Dropdown>
          </SpaceCompact>

          <SpaceCompact>
            <Button disabled onClick={handleButtonClick}>Dropdown</Button>
            <Dropdown menu={menuProps} placement="bottomRight" disabled>
              <Button disabled icon={<Icon name="ellipsis" size={14} />} accessibilityLabel="More actions" />
            </Dropdown>
          </SpaceCompact>

          <SpaceCompact>
            <Tooltip title="tooltip">
              <Button onClick={handleButtonClick}>With Tooltip</Button>
            </Tooltip>
            <Dropdown menu={menuProps} placement="bottomRight">
              <Button loading accessibilityLabel="Loading actions" />
            </Dropdown>
          </SpaceCompact>

          <Dropdown menu={menuProps}>
            <Button
              icon={<Icon name="down" size={12} />}
              iconPlacement="end"
              onClick={handleButtonClick}
            >
              Button
            </Button>
          </Dropdown>

          <SpaceCompact>
            <Button danger onClick={handleButtonClick}>Danger</Button>
            <Dropdown menu={menuProps} placement="bottomRight">
              <Button danger icon={<Icon name="ellipsis" size={14} />} accessibilityLabel="Danger actions" />
            </Dropdown>
          </SpaceCompact>
        </Space>
      );
    },
  },
  {
    id: "dropdown-demo-custom-dropdown",
    title: { zh: "扩展菜单", en: "Custom dropdown" },
    description: {
      zh: "使用 `popupRender` 对下拉菜单进行自由扩展。如果你并不需要 Menu 内容，请直接使用 Popover 组件。",
      en: "Customize the dropdown menu via `popupRender`. If you don't need the Menu content, use the Popover component directly.",
    },
    code: `import { View } from "nsh";
import { Button, Divider, Dropdown, Space, type MenuItemUnionType } from "nui";

const items: MenuItemUnionType[] = [
  { key: "1", label: "1st menu item" },
  { key: "2", label: "2nd menu item (disabled)", disabled: true },
  { key: "3", label: "3rd menu item (disabled)", disabled: true },
];

<Dropdown
  menu={{ items }}
  styles={{ root: { padding: 0 } }}
  popupRender={(menu) => (
    <View>
      <View style={{ padding: 4 }}>{menu}</View>
      <Divider style={{ marginVertical: 0 }} />
      <Space style={{ padding: 8 }}>
        <Button type="primary">Click me!</Button>
      </Space>
    </View>
  )}
>
  {/* Hover me trigger */}
</Dropdown>`,
    render: () => {
      const items: MenuItemUnionType[] = [
        { key: "1", label: "1st menu item" },
        { key: "2", label: "2nd menu item (disabled)", disabled: true },
        { key: "3", label: "3rd menu item (disabled)", disabled: true },
      ];
      return (
        <Dropdown
          menu={{ items, labelRender: makeLinkLabelRender(BASIC_HREF) }}
          styles={{ root: { padding: 0 } }}
          popupRender={(menu) => (
            <View>
              <View style={{ padding: 4 }}>{menu}</View>
              <Divider style={{ marginVertical: 0 }} />
              <Space style={{ padding: 8 }}>
                <Button type="primary" onClick={() => message.info("Click me!")}>
                  Click me!
                </Button>
              </Space>
            </View>
          )}
        >
          <LinkTrigger label="Hover me" />
        </Dropdown>
      );
    },
  },
  {
    id: "dropdown-demo-sub-menu",
    title: { zh: "多级菜单", en: "Cascading menu" },
    description: { zh: "传入的菜单里有多个层级。", en: "The menu has multiple levels." },
    code: `import { Dropdown, type MenuItemUnionType } from "nui";

const items: MenuItemUnionType[] = [
  {
    key: "1",
    type: "group",
    label: "Group title",
    children: [
      { key: "1-1", label: "1st menu item" },
      { key: "1-2", label: "2nd menu item" },
    ],
  },
  {
    key: "2",
    label: "sub menu",
    children: [
      { key: "2-1", label: "3rd menu item" },
      { key: "2-2", label: "4th menu item" },
    ],
  },
  {
    key: "3",
    label: "disabled sub menu",
    disabled: true,
    children: [
      { key: "3-1", label: "5th menu item" },
      { key: "3-2", label: "6th menu item" },
    ],
  },
];

<Dropdown menu={{ items }}>
  {/* Cascading menu trigger */}
</Dropdown>`,
    render: () => {
      const items: MenuItemUnionType[] = [
        {
          key: "1",
          type: "group",
          label: "Group title",
          children: [
            { key: "1-1", label: "1st menu item" },
            { key: "1-2", label: "2nd menu item" },
          ],
        },
        {
          key: "2",
          label: "sub menu",
          children: [
            { key: "2-1", label: "3rd menu item" },
            { key: "2-2", label: "4th menu item" },
          ],
        },
        {
          key: "3",
          label: "disabled sub menu",
          disabled: true,
          children: [
            { key: "3-1", label: "5th menu item" },
            { key: "3-2", label: "6th menu item" },
          ],
        },
      ];
      return (
        <Dropdown menu={{ items }}>
          <LinkTrigger label="Cascading menu" />
        </Dropdown>
      );
    },
  },
  {
    id: "dropdown-demo-overlay-open",
    title: { zh: "菜单隐藏方式", en: "The way of hiding menu" },
    description: {
      zh: "默认是点击关闭菜单，可以关闭此功能。",
      en: "The default is to close the menu when you click on menu items, this feature can be turned off.",
    },
    code: `import { signal } from "nsh";
import { Dropdown, type MenuItemUnionType } from "nui";

const open = signal(false);

const items: MenuItemUnionType[] = [
  { label: "Clicking me will not close the menu.", key: "1" },
  { label: "Clicking me will not close the menu also.", key: "2" },
  { label: "Clicking me will close the menu.", key: "3" },
];

<Dropdown
  open={open()}
  menu={{
    items,
    onClick: (info) => {
      if (info.key === "3") open.set(false);
    },
  }}
  onOpenChange={(nextOpen, info) => {
    if (info.source === "trigger" || nextOpen) open.set(nextOpen);
  }}
>
  {/* Hover me trigger */}
</Dropdown>`,
    render: () => {
      const open = signal(false);
      const items: MenuItemUnionType[] = [
        { label: "Clicking me will not close the menu.", key: "1" },
        { label: "Clicking me will not close the menu also.", key: "2" },
        { label: "Clicking me will close the menu.", key: "3" },
      ];
      return (
        <Dropdown
          open={open()}
          menu={{
            items,
            onClick: (info) => {
              if (info.key === "3") {
                open.set(false);
              }
            },
          }}
          onOpenChange={(nextOpen, info) => {
            if (info.source === "trigger" || nextOpen) {
              open.set(nextOpen);
            }
          }}
        >
          <LinkTrigger label="Hover me" />
        </Dropdown>
      );
    },
  },
  {
    id: "dropdown-demo-context-menu",
    title: { zh: "右键菜单", en: "Context Menu" },
    description: {
      zh: "默认是移入触发菜单，可以点击鼠标右键触发。弹出菜单位置会跟随右键点击位置变动。",
      en: "The default trigger mode is `hover`, you can change it to `contextMenu`. The pop-up menu position will follow the right-click position.",
    },
    code: `import { Text, View } from "nsh";
import { Dropdown, useToken, type MenuItemUnionType } from "nui";

const { token } = useToken();
const items: MenuItemUnionType[] = [
  { label: "1st menu item", key: "1" },
  { label: "2nd menu item", key: "2" },
  { label: "3rd menu item", key: "3" },
];

<Dropdown menu={{ items }} trigger={["contextmenu"]} style={{ width: "100%" }}>
  <View
    style={{
      backgroundColor: token().colorBgLayout,
      height: 200,
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <Text style={{ color: token().colorTextTertiary }}>Right Click on here</Text>
  </View>
</Dropdown>`,
    render: () => {
      const { token } = useToken();
      const items: MenuItemUnionType[] = [
        { label: "1st menu item", key: "1" },
        { label: "2nd menu item", key: "2" },
        { label: "3rd menu item", key: "3" },
      ];
      return (
        <Dropdown menu={{ items }} trigger={["contextmenu"]} style={{ width: "100%" }}>
          <View
            style={{
              backgroundColor: token().colorBgLayout,
              height: 200,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: token().borderRadius,
            }}
          >
            <Text style={{ color: token().colorTextTertiary }}>Right Click on here</Text>
          </View>
        </Dropdown>
      );
    },
  },
  {
    id: "dropdown-demo-loading",
    title: { zh: "加载中状态", en: "Loading" },
    description: {
      zh: "添加 `loading` 属性即可让按钮处于加载状态，最后两个按钮演示点击后进入加载状态。",
      en: "A loading indicator can be added to a button by setting the `loading` property.",
    },
    code: `import { signal } from "nsh";
import { Button, Dropdown, Icon, Space, SpaceCompact } from "nui";

const loadings = signal<boolean[]>([false, false]);
const items = [{ label: "Submit and continue", key: "1" }];

const enterLoading = (index: number) => {
  loadings.update((prev) => prev.map((v, i) => (i === index ? true : v)));
  setTimeout(() => {
    loadings.update((prev) => prev.map((v, i) => (i === index ? false : v)));
  }, 6000);
};

<Space orientation="vertical">
  <SpaceCompact>
    <Button type="primary" loading>Submit</Button>
    <Dropdown menu={{ items }}><Button type="primary" icon={<Icon name="ellipsis" size={14} />} /></Dropdown>
  </SpaceCompact>
  <SpaceCompact size="small">
    <Button type="primary" loading>Submit</Button>
    <Dropdown menu={{ items }}><Button type="primary" icon={<Icon name="ellipsis" size={14} />} /></Dropdown>
  </SpaceCompact>
  <SpaceCompact>
    <Button type="primary" loading={loadings()[0]} onClick={() => enterLoading(0)}>Submit</Button>
    <Dropdown menu={{ items }}><Button type="primary" icon={<Icon name="ellipsis" size={14} />} /></Dropdown>
  </SpaceCompact>
  <SpaceCompact>
    <Button loading={loadings()[1]} onClick={() => enterLoading(1)}>Submit</Button>
    <Dropdown menu={{ items }}><Button icon={<Icon name="down" size={12} />} /></Dropdown>
  </SpaceCompact>
</Space>`,
    render: () => {
      const items: MenuItemUnionType[] = [{ label: "Submit and continue", key: "1" }];
      const loadings = signal<boolean[]>([false, false]);
      const timers: Array<ReturnType<typeof setTimeout> | undefined> = [undefined, undefined];

      cleanup(() => {
        timers.forEach((timer) => {
          if (timer !== undefined) clearTimeout(timer);
        });
      });

      const enterLoading = (index: number) => {
        if (timers[index] !== undefined) clearTimeout(timers[index]);
        loadings.update((prev) => prev.map((v, i) => (i === index ? true : v)));
        timers[index] = setTimeout(() => {
          loadings.update((prev) => prev.map((v, i) => (i === index ? false : v)));
          timers[index] = undefined;
        }, 6000);
      };

      return (
        <Space orientation="vertical">
          <SpaceCompact>
            <Button type="primary" loading>Submit</Button>
            <Dropdown menu={{ items }}>
              <Button type="primary" icon={<Icon name="ellipsis" size={14} />} accessibilityLabel="More" />
            </Dropdown>
          </SpaceCompact>
          <SpaceCompact size="small">
            <Button type="primary" loading>Submit</Button>
            <Dropdown menu={{ items }}>
              <Button type="primary" icon={<Icon name="ellipsis" size={14} />} accessibilityLabel="More" />
            </Dropdown>
          </SpaceCompact>
          <SpaceCompact>
            <Button type="primary" loading={loadings()[0]} onClick={() => enterLoading(0)}>
              Submit
            </Button>
            <Dropdown menu={{ items }}>
              <Button type="primary" icon={<Icon name="ellipsis" size={14} />} accessibilityLabel="More" />
            </Dropdown>
          </SpaceCompact>
          <SpaceCompact>
            <Button loading={loadings()[1]} onClick={() => enterLoading(1)}>
              Submit
            </Button>
            <Dropdown menu={{ items }}>
              <Button icon={<Icon name="down" size={12} />} accessibilityLabel="More" />
            </Dropdown>
          </SpaceCompact>
        </Space>
      );
    },
  },
  {
    id: "dropdown-demo-selectable",
    title: { zh: "菜单可选选择", en: "Selectable Menu" },
    description: {
      zh: "添加 `menu` 中的 `selectable` 属性可以开启选择能力。",
      en: "Configure the `selectable` property in `menu` to enable selectable ability.",
    },
    code: `import { Dropdown, type MenuItemUnionType } from "nui";

const items: MenuItemUnionType[] = [
  { key: "1", label: "Item 1" },
  { key: "2", label: "Item 2" },
  { key: "3", label: "Item 3" },
];

<Dropdown menu={{ items, selectable: true, defaultSelectedKeys: ["3"] }}>
  {/* Selectable link trigger */}
</Dropdown>`,
    render: () => {
      const items: MenuItemUnionType[] = [
        { key: "1", label: "Item 1" },
        { key: "2", label: "Item 2" },
        { key: "3", label: "Item 3" },
      ];
      return (
        <Dropdown
          menu={{
            items,
            selectable: true,
            defaultSelectedKeys: ["3"],
          }}
        >
          <LinkTrigger label="Selectable" />
        </Dropdown>
      );
    },
  },
  {
    id: "dropdown-demo-style-class",
    title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Dropdown 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of the Dropdown by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Button, Dropdown, Flex, Icon, Space, type DropdownProps } from "nui";

const objectStyles: DropdownProps["styles"] = {
  root: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#d9d9d9",
    borderRadius: 4,
  },
  item: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  itemIcon: {
    marginRight: 8,
  },
  itemContent: {
    backgroundColor: "transparent",
  },
};

const functionStyles: DropdownProps["styles"] = (info) =>
  info.props.trigger?.includes("click")
    ? { root: { borderWidth: 1, borderColor: "#1890ff", borderRadius: 8 } }
    : {};

<Flex gap="medium" wrap>
  <Space orientation="vertical" size="large">
    <Dropdown menu={{ items }} placement="bottomLeft" styles={objectStyles}>
      <Button icon={<Icon name="down" size={12} />} iconPlacement="end">Object Style</Button>
    </Dropdown>
    <Dropdown menu={{ items }} placement="bottomLeft" styles={functionStyles} trigger={["click"]}>
      <Button type="primary" icon={<Icon name="down" size={12} />} iconPlacement="end">Function Style</Button>
    </Dropdown>
  </Space>
</Flex>`,
    render: () => {
      const items: MenuItemUnionType[] = [
        { key: "1", label: "Profile" },
        { key: "2", label: "Settings", icon: <Icon name="setting" size={12} /> },
        { type: "divider" },
        { key: "3", label: "Logout", icon: <Icon name="logout" size={12} />, danger: true },
      ];
      const classes: DropdownProps["classes"] = {
        root: "demo-dropdown-root",
      };
      const objectStyles: DropdownProps["styles"] = {
        root: {
          backgroundColor: "#ffffff",
          borderWidth: 1,
          borderColor: "#d9d9d9",
          borderRadius: 4,
        },
        item: {
          paddingVertical: 8,
          paddingHorizontal: 12,
        },
        itemIcon: {
          marginRight: 8,
        },
        itemContent: {
          backgroundColor: "transparent",
        },
      };
      const functionStyles: DropdownProps["styles"] = (info) => {
        if (info.props.trigger?.includes("click")) {
          return {
            root: {
              borderWidth: 1,
              borderColor: "#1890ff",
              borderRadius: 8,
            },
          };
        }
        return {};
      };
      return (
        <Flex gap="medium" wrap>
          <Space orientation="vertical" size="large">
            <Dropdown menu={{ items }} placement="bottomLeft" classes={classes} styles={objectStyles}>
              <Button icon={<Icon name="down" size={12} />} iconPlacement="end">
                Object Style
              </Button>
            </Dropdown>
            <Dropdown
              menu={{ items }}
              placement="bottomLeft"
              classes={classes}
              styles={functionStyles}
              trigger={["click"]}
            >
              <Button type="primary" icon={<Icon name="down" size={12} />} iconPlacement="end">
                Function Style
              </Button>
            </Dropdown>
          </Space>
        </Flex>
      );
    },
  },
];
