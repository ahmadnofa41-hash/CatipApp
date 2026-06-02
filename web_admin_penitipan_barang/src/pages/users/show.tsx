import { Show } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { Tag, Card, Row, Col, Avatar, Typography, Divider } from "antd";
import { UserOutlined, PhoneOutlined, TagOutlined, CalendarOutlined } from "@ant-design/icons";

const { Text, Title } = Typography;

const InfoRow = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) => (
  <>
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 0" }}>
      <div style={{ width: 36, height: 36, borderRadius: 8, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#2563eb", flexShrink: 0 }}>
        {icon}
      </div>
      <Text type="secondary" style={{ flex: 1 }}>{label}</Text>
      <div>{value}</div>
    </div>
    <Divider style={{ margin: 0 }} />
  </>
);

export const UserShow = () => {
  const { query } = useShow();
  const { data, isLoading } = query;
  const record = data?.data;

  const roleColor = record?.role === "pemasok" ? "blue" : record?.role === "pelanggan" ? "green" : "red";

  return (
    <Show isLoading={isLoading} title="Detail Pengguna" headerButtons={() => <></>}>
      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card style={{ textAlign: "center", borderRadius: 12 }}>
            <Avatar size={80} icon={<UserOutlined />} style={{ backgroundColor: "#2563eb", marginBottom: 16 }} />
            <Title level={4} style={{ margin: 0 }}>{record?.no_telpon ?? "—"}</Title>
            <div style={{ marginTop: 8, display: "flex", justifyContent: "center", gap: 8 }}>
              {record?.role && <Tag color={roleColor} style={{ borderRadius: 20, padding: "2px 12px" }}>{record.role.toUpperCase()}</Tag>}
            </div>
          </Card>
        </Col>

        <Col xs={24} md={16}>
          <Card title="Informasi Akun" style={{ borderRadius: 12 }}>
            <InfoRow icon={<PhoneOutlined />} label="No. Telepon" value={<Text strong>{record?.no_telpon ?? "—"}</Text>} />
            <InfoRow icon={<TagOutlined />} label="Role" value={record?.role ? <Tag color={roleColor}>{record.role}</Tag> : <Text>—</Text>} />
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 0" }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#2563eb", flexShrink: 0 }}>
                <CalendarOutlined />
              </div>
              <Text type="secondary" style={{ flex: 1 }}>Tanggal Daftar</Text>
              <Text>{record?.created_at ? new Date(record.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "—"}</Text>
            </div>
          </Card>
        </Col>
      </Row>
    </Show>
  );
};
