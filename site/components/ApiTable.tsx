import { Text, View } from "nsh";
import { Table, Tag, useToken, type TableColumnsType } from "nui";
import { t } from "../state";
import type { ApiRowSpec, SemanticRowSpec, TokenRowSpec } from "../types";

export function ApiPropsTable(props: {
  title: string;
  rows: ApiRowSpec[];
}) {
  const { token } = useToken();
  const columns = (): TableColumnsType<Record<string, unknown>> => [
    {
      title: t("参数", "Property"),
      dataIndex: "name",
      key: "name",
      width: 170,
      render: (val) => (
        <Text
          style={{
            fontFamily: token().fontFamilyCode,
            fontSize: 13,
            fontWeight: "600",
            color: token().colorTextHeading,
          }}
        >
          {String(val ?? "")}
        </Text>
      ),
    },
    {
      title: t("说明", "Description"),
      dataIndex: "desc",
      key: "desc",
      render: (val) => (
        <Text style={{ fontSize: 13, lineHeight: 20, color: token().colorText }}>
          {String(val ?? "")}
        </Text>
      ),
    },
    {
      title: t("类型", "Type"),
      dataIndex: "type",
      key: "type",
      width: 240,
      render: (val) => (
        <Text
          style={{
            fontFamily: token().fontFamilyCode,
            fontSize: 12,
            lineHeight: 18,
            color: token().isDark ? "#ff85c0" : "#c41d7f",
            maxWidth: "100%",
            flexShrink: 1,
          }}
        >
          {String(val ?? "")}
        </Text>
      ),
    },
    {
      title: t("默认值", "Default"),
      dataIndex: "defaultValue",
      key: "defaultValue",
      width: 120,
      render: (val) =>
        val ? (
          <Text
            style={{
              fontFamily: token().fontFamilyCode,
              fontSize: 12,
              lineHeight: 18,
              color: token().colorText,
              backgroundColor: token().colorFillAlter,
              paddingHorizontal: 6,
              paddingVertical: 1,
              borderRadius: token().borderRadiusSM,
            }}
          >
            {String(val)}
          </Text>
        ) : (
          <Text style={{ color: token().colorTextQuaternary }}>-</Text>
        ),
    },
  ];

  const data = () =>
    props.rows.map((r, i) => ({
      key: `${r.name}-${i}`,
      name: r.name,
      desc: t(r.description.zh, r.description.en),
      type: r.type,
      defaultValue: r.defaultValue ?? "",
    }));

  return (
    <View style={{ gap: 12 }}>
      <Text
        role="header"
        accessibilityLevel={3}
        style={{ fontSize: 18, fontWeight: "600", color: token().colorTextHeading }}
      >
        {props.title}
      </Text>
      <Table
        columns={columns()}
        dataSource={data()}
        pagination={false}
        size="middle"
        bordered
        scroll={{ x: 760 }}
      />
    </View>
  );
}

export function SemanticTable(props: { rows: SemanticRowSpec[] }) {
  const { token } = useToken();
  const columns = (): TableColumnsType<Record<string, unknown>> => [
    {
      title: t("语义化名称", "Semantic Name"),
      dataIndex: "name",
      key: "name",
      width: 180,
      render: (val) => <Tag color="blue">{String(val ?? "")}</Tag>,
    },
    {
      title: t("说明", "Description"),
      dataIndex: "desc",
      key: "desc",
      render: (val) => (
        <Text style={{ fontSize: 13, color: token().colorText }}>
          {String(val ?? "")}
        </Text>
      ),
    },
  ];

  const data = () =>
    props.rows.map((r, i) => ({
      key: `${r.name}-${i}`,
      name: r.name,
      desc: t(r.description.zh, r.description.en),
    }));

  return (
    <View style={{ gap: 12 }}>
      <Text
        role="header"
        accessibilityLevel={3}
        style={{ fontSize: 18, fontWeight: "600", color: token().colorTextHeading }}
      >
        {t("语义化 DOM (classes / styles)", "Semantic DOM (classes / styles)")}
      </Text>
      <Table
        columns={columns()}
        dataSource={data()}
        pagination={false}
        size="middle"
        bordered
        scroll={{ x: 760 }}
      />
    </View>
  );
}

export function TokensTable(props: { rows: TokenRowSpec[] }) {
  const { token } = useToken();
  const columns = (): TableColumnsType<Record<string, unknown>> => [
    {
      title: "Token",
      dataIndex: "name",
      key: "name",
      width: 200,
      render: (val) => (
        <Text
          style={{
            fontFamily: token().fontFamilyCode,
            fontSize: 12.5,
            fontWeight: "600",
            color: token().colorPrimary,
          }}
        >
          {String(val ?? "")}
        </Text>
      ),
    },
    {
      title: t("说明", "Description"),
      dataIndex: "desc",
      key: "desc",
      render: (val) => (
        <Text style={{ fontSize: 13, color: token().colorText }}>
          {String(val ?? "")}
        </Text>
      ),
    },
    {
      title: t("类型", "Type"),
      dataIndex: "type",
      key: "type",
      width: 140,
      render: (val) => (
        <Text style={{ fontFamily: token().fontFamilyCode, fontSize: 12, color: token().colorTextSecondary }}>
          {String(val ?? "")}
        </Text>
      ),
    },
    {
      title: t("默认值", "Default"),
      dataIndex: "defaultValue",
      key: "defaultValue",
      width: 140,
      render: (val) =>
        val ? (
          <Text
            style={{
              fontFamily: token().fontFamilyCode,
              fontSize: 12,
              lineHeight: 18,
              color: token().colorText,
              backgroundColor: token().colorFillAlter,
              paddingHorizontal: 6,
              paddingVertical: 1,
              borderRadius: token().borderRadiusSM,
            }}
          >
            {String(val)}
          </Text>
        ) : (
          <Text style={{ color: token().colorTextQuaternary }}>-</Text>
        ),
    },
  ];

  const data = () =>
    props.rows.map((r, i) => ({
      key: `${r.name}-${i}`,
      name: r.name,
      desc: t(r.description.zh, r.description.en),
      type: r.type,
      defaultValue: r.defaultValue,
    }));

  return (
    <View style={{ gap: 12 }}>
      <Text
        role="header"
        accessibilityLevel={3}
        style={{ fontSize: 18, fontWeight: "600", color: token().colorTextHeading }}
      >
        {t("主题变量 (Design Token)", "Design Token")}
      </Text>
      <Table
        columns={columns()}
        dataSource={data()}
        pagination={false}
        size="middle"
        bordered
        scroll={{ x: 760 }}
      />
    </View>
  );
}
