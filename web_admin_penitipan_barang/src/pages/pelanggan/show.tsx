import { Show } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { Tag, Card, Row, Col, Avatar, Typography, Divider } from "antd";
import { UserOutlined, EnvironmentOutlined, CalendarOutlined, CheckCircleOutlined, ShopOutlined } from "@ant-design/icons";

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

export const PelangganShow = () => {
  const { query } = useShow();
  const { data, isLoading } = query;
  const record = data?.data;

  return (
    <Show isLoading={isLoading} title="Detail Pelanggan" headerButtons={() => <></>}>
      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card style={{ textAlign: "center", borderRadius: 12 }}>
            <Avatar size={80} icon={<UserOutlined />} style={{ backgroundColor: "#2563eb", marginBottom: 16 }} />
            <Title level={4} style={{ margin: 0 }}>{record?.nama ?? "—"}</Title>
            <div style={{ marginTop: 8 }}>
              {record?.status && (
                <Tag color={record.status === "aktif" ? "green" : "red"} style={{ borderRadius: 20, padding: "2px 12px" }}>
                  {record.status.toUpperCase()}
                </Tag>
              )}
            </div>
          </Card>
        </Col>

        <Col xs={24} md={16}>
          <Card title="Informasi Pelanggan" style={{ borderRadius: 12 }}>
            <InfoRow icon={<UserOutlined />} label="Nama" value={<Text strong>{record?.nama ?? "—"}</Text>} />
            <InfoRow icon={<UserOutlined />} label="Jenis Kelamin" value={<Text>{record?.jenis_kelamin ?? "—"}</Text>} />
            <InfoRow icon={<CalendarOutlined />} label="Tgl Lahir" value={<Text>{record?.tgl_lahir ? new Date(record.tgl_lahir).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "—"}</Text>} />
            <InfoRow icon={<EnvironmentOutlined />} label="Alamat" value={<Text>{record?.alamat ?? "—"}</Text>} />
            <InfoRow icon={<ShopOutlined />} label="Warung" value={<Text>{record?.warung_id ?? "—"}</Text>} />
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0" }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#2563eb" }}>
                <CheckCircleOutlined />
              </div>
              <div style={{ flex: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Text type="secondary">Status</Text>
                {record?.status ? <Tag color={record.status === "aktif" ? "green" : "red"}>{record.status}</Tag> : <Text>—</Text>}
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </Show>
  );
};
