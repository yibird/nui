import { Text, View } from "nsh";
import {
  Button,
  Flex,
  Icon,
  Result,
  TypographyLink,
  type ResultProps,
} from "nui";
import type { DemoItemSpec } from "../../types";

export const RESULT_DEMOS: DemoItemSpec[] = [
  {
    id: "result-demo-success",
    title: {
      zh: "Success",
      en: "Success",
    },
    description: {
      zh: "成功的结果。",
      en: "Show successful results.",
    },
    code: `import { Button, Result } from "nui";

<Result
  status="success"
  title="Successfully Purchased Cloud Server ECS!"
  subTitle="Order number: 2017182818828182881 Cloud server configuration takes 1-5 minutes, please wait."
  extra={
    <>
      <Button type="primary">Go Console</Button>
      <Button>Buy Again</Button>
    </>
  }
/>`,
    render: () => (
      <Result
        status="success"
        title="Successfully Purchased Cloud Server ECS!"
        subTitle="Order number: 2017182818828182881 Cloud server configuration takes 1-5 minutes, please wait."
        extra={
          <>
            <Button type="primary">Go Console</Button>
            <Button>Buy Again</Button>
          </>
        }
      />
    ),
  },
  {
    id: "result-demo-info",
    title: {
      zh: "Info",
      en: "Info",
    },
    description: {
      zh: "展示处理结果。",
      en: "Show processing results.",
    },
    code: `import { Button, Result } from "nui";

<Result
  title="Your operation has been executed"
  extra={<Button type="primary">Go Console</Button>}
/>`,
    render: () => (
      <Result
        title="Your operation has been executed"
        extra={<Button type="primary">Go Console</Button>}
      />
    ),
  },
  {
    id: "result-demo-warning",
    title: {
      zh: "Warning",
      en: "Warning",
    },
    description: {
      zh: "警告类型的结果。",
      en: "The result of the warning.",
    },
    code: `import { Button, Result } from "nui";

<Result
  status="warning"
  title="There are some problems with your operation."
  extra={<Button type="primary">Go Console</Button>}
/>`,
    render: () => (
      <Result
        status="warning"
        title="There are some problems with your operation."
        extra={<Button type="primary">Go Console</Button>}
      />
    ),
  },
  {
    id: "result-demo-403",
    title: {
      zh: "403",
      en: "403",
    },
    description: {
      zh: "你没有此页面的访问权限。",
      en: "you are not authorized to access this page.",
    },
    code: `import { Button, Result } from "nui";

<Result
  status="403"
  title="403"
  subTitle="Sorry, you are not authorized to access this page."
  extra={<Button type="primary">Back Home</Button>}
/>`,
    render: () => (
      <Result
        status="403"
        title="403"
        subTitle="Sorry, you are not authorized to access this page."
        extra={<Button type="primary">Back Home</Button>}
      />
    ),
  },
  {
    id: "result-demo-404",
    title: {
      zh: "404",
      en: "404",
    },
    description: {
      zh: "此页面未找到。",
      en: "The page you visited does not exist.",
    },
    code: `import { Button, Result } from "nui";

<Result
  status="404"
  title="404"
  subTitle="Sorry, the page you visited does not exist."
  extra={<Button type="primary">Back Home</Button>}
/>`,
    render: () => (
      <Result
        status="404"
        title="404"
        subTitle="Sorry, the page you visited does not exist."
        extra={<Button type="primary">Back Home</Button>}
      />
    ),
  },
  {
    id: "result-demo-500",
    title: {
      zh: "500",
      en: "500",
    },
    description: {
      zh: "服务器发生了错误。",
      en: "Something went wrong on server.",
    },
    code: `import { Button, Result } from "nui";

<Result
  status="500"
  title="500"
  subTitle="Sorry, something went wrong."
  extra={<Button type="primary">Back Home</Button>}
/>`,
    render: () => (
      <Result
        status="500"
        title="500"
        subTitle="Sorry, something went wrong."
        extra={<Button type="primary">Back Home</Button>}
      />
    ),
  },
  {
    id: "result-demo-error",
    title: {
      zh: "Error",
      en: "Error",
    },
    description: {
      zh: "复杂的错误反馈。",
      en: "Complex error feedback.",
    },
    code: `import { Text } from "nsh";
import { Button, Flex, Icon, Result, TypographyLink } from "nui";

<Result
  status="error"
  title="Submission Failed"
  subTitle="Please check and modify the following information before resubmitting."
  extra={
    <>
      <Button type="primary">Go Console</Button>
      <Button>Buy Again</Button>
    </>
  }
>
  <Flex align="center" gap={6} wrap>
    <Icon name="close-circle" size={14} color="red" />
    <Text>Your account is not yet eligible to apply.</Text>
    <TypographyLink>{"Apply Unlock >"}</TypographyLink>
  </Flex>
</Result>`,
    render: () => (
      <Result
        status="error"
        title="Submission Failed"
        subTitle="Please check and modify the following information before resubmitting."
        extra={
          <>
            <Button type="primary">Go Console</Button>
            <Button>Buy Again</Button>
          </>
        }
      >
        <Flex align="center" gap={6} wrap>
          <Icon name="close-circle" size={14} color="red" />
          <Text>Your account is not yet eligible to apply.</Text>
          <TypographyLink>{"Apply Unlock >"}</TypographyLink>
        </Flex>
      </Result>
    ),
  },
  {
    id: "result-demo-customIcon",
    title: {
      zh: "自定义 icon",
      en: "Custom icon",
    },
    description: {
      zh: "自定义 icon。",
      en: "Custom icon.",
    },
    code: `import { Button, Icon, Result } from "nui";

<Result
  icon={<Icon name="smile" size={72} />}
  title="Great, we have done all the operations!"
  extra={<Button type="primary">Next</Button>}
/>`,
    render: () => (
      <Result
        icon={<Icon name="smile" size={72} />}
        title="Great, we have done all the operations!"
        extra={<Button type="primary">Next</Button>}
      />
    ),
  },
  {
    id: "result-demo-style-class",
    title: {
      zh: "自定义语义结构的样式和类",
      en: "Custom semantic dom styling",
    },
    description: {
      zh: "通过 `classes` 和 `styles` 传入对象/函数可以自定义 Result 的[语义化结构](#semantic-dom)样式。",
      en: "You can customize the [semantic dom](#semantic-dom) style of Result by passing objects/functions through `classes` and `styles`.",
    },
    code: `import { Text, View } from "nsh";
import { Button, Result, type ResultProps } from "nui";

const classesObject: ResultProps["classes"] = {
  root: "demo-result-root",
  title: "demo-result-title",
  subTitle: "demo-result-subtitle",
  icon: "demo-result-icon",
  extra: "demo-result-extra",
  body: "demo-result-body",
};

const classesFn: ResultProps["classes"] = (info) =>
  info.props.status === "success"
    ? { root: "demo-result-root--success" }
    : { root: "demo-result-root--default" };

const stylesObject: ResultProps["styles"] = {
  root: { borderWidth: 2, borderStyle: "dashed", padding: 16 },
  title: { fontStyle: "italic", color: "#1890ff" },
  subTitle: { fontWeight: "700" },
  icon: { opacity: 0.8 },
  extra: { backgroundColor: "#f0f0f0", padding: 8 },
  body: { backgroundColor: "#fafafa", padding: 12 },
};

const stylesFn: ResultProps["styles"] = (info) =>
  info.props.status === "error"
    ? {
        root: { backgroundColor: "#fff2f0", borderColor: "#ff4d4f" },
        title: { color: "#ff4d4f" },
      }
    : {
        root: { backgroundColor: "#f6ffed", borderColor: "#52c41a" },
        title: { color: "#52c41a" },
      };`,
    render: () => {
      const classesObject: ResultProps["classes"] = {
        root: "demo-result-root",
        title: "demo-result-title",
        subTitle: "demo-result-subtitle",
        icon: "demo-result-icon",
        extra: "demo-result-extra",
        body: "demo-result-body",
      };

      const classesFn: ResultProps["classes"] = (info) => {
        if (info.props.status === "success") {
          return {
            root: "demo-result-root--success",
          };
        }
        return {
          root: "demo-result-root--default",
        };
      };

      const stylesObject: ResultProps["styles"] = {
        root: { borderWidth: 2, borderStyle: "dashed", padding: 16 },
        title: { fontStyle: "italic", color: "#1890ff" },
        subTitle: { fontWeight: "700" },
        icon: { opacity: 0.8 },
        extra: { backgroundColor: "#f0f0f0", padding: 8 },
        body: { backgroundColor: "#fafafa", padding: 12 },
      };

      const stylesFn: ResultProps["styles"] = (info) => {
        if (info.props.status === "error") {
          return {
            root: { backgroundColor: "#fff2f0", borderColor: "#ff4d4f" },
            title: { color: "#ff4d4f" },
          };
        }
        return {
          root: { backgroundColor: "#f6ffed", borderColor: "#52c41a" },
          title: { color: "#52c41a" },
        };
      };

      return (
        <View style={{ gap: 16 }}>
          <Result
            status="info"
            title="classes Object"
            subTitle="This is a subtitle"
            styles={stylesObject}
            classes={classesObject}
            extra={<Button type="primary">Action</Button>}
          >
            <Text>Content area</Text>
          </Result>
          <Result
            status="success"
            title="classes Function"
            subTitle="Dynamic class names"
            styles={stylesFn}
            classes={classesFn}
            extra={<Button type="primary">Action</Button>}
          />
        </View>
      );
    },
  },
];
