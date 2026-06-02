import { Show } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { Card, Row, Col, Avatar, Typography, Divider } from "antd";
import { ShopOutlined, EnvironmentOutlined, PhoneOutlined } from "@ant-design/icons";

const { Text, Title } = Typography;

const InfoRow = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) => (
  <>
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0" }}>
      <div style={{ width: 36, height: 36, borderRadius: 8, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#2563eb", flexShrink: 0 }}>
        {icon}
      </div>
      <div style={{ flex: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Text type="secondary">{label}</Text>
        <div>{value}</div>
      </div>
    </div>
    <Divider style={{ margin: 0 }} />
  </>
);

export const WarungShow = () => {
  const { query } = useShow();
  const { data, isLoading } = query;
  const record = data?.data;

  return (
    <Show isLoading={isLoading} title="Detail Warung" headerButtons={() => <></>}>
      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card style={{ textAlign: "center", borderRadius: 12 }}>
            <Avatar size={80} icon={<ShopOutlined />} style={{ backgroundColor: "#2563eb", marginBottom: 16 }} />
            <Title level={4} style={{ margin: 0 }}>{record?.nama_warung ?? "—"}</Title>
          </Card>
        </Col>

        <Col xs={24} md={16}>
          <Card title="Informasi Warung" style={{ borderRadius: 12 }}>
            <InfoRow icon={<ShopOutlined />} label="Nama Warung" value={<Text strong>{record?.nama_warung ?? "—"}</Text>} />
            <InfoRow icon={<PhoneOutlined />} label="No. Telepon" value={<Text>{record?.no_telpon ?? "—"}</Text>} />
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0" }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#2563eb" }}>
                <EnvironmentOutlined />
              </div>
              <div style={{ flex: 1, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <Text type="secondary">Alamat</Text>
                <Text style={{ maxWidth: "60%", textAlign: "right" }}>{record?.alamat ?? "—"}</Text>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </Show>
  );
};
