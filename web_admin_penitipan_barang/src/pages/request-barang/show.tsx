import { Show } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { Tag, Card, Row, Col, Typography, Divider } from "antd";
import { TagOutlined, NumberOutlined, FileTextOutlined, CheckCircleOutlined, CalendarOutlined } from "@ant-design/icons";

const { Text } = Typography;

const statusColor: Record<string, string> = { pending: "orange", disetujui: "green", ditolak: "red", batal: "default" };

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

export const RequestBarangShow = () => {
  const { query } = useShow();
  const { data, isLoading } = query;
  const record = data?.data;

  return (
    <Show isLoading={isLoading} title="Detail Request Barang" headerButtons={() => <></>}>
      <Row gutter={[24, 24]}>
        <Col xs={24}>
          <Card title="Informasi Request" style={{ borderRadius: 12 }}>
            <InfoRow icon={<TagOutlined />} label="Nama Barang" value={<Text strong>{record?.nama_barang ?? "—"}</Text>} />
            <InfoRow icon={<NumberOutlined />} label="Jumlah" value={<Text>{record?.jumlah ?? "—"}</Text>} />
            <InfoRow icon={<CheckCircleOutlined />} label="Status" value={record?.status ? <Tag color={statusColor[record.status] ?? "default"}>{record.status}</Tag> : <Text>—</Text>} />
            <InfoRow icon={<FileTextOutlined />} label="Keterangan" value={<Text>{record?.keterangan ?? "—"}</Text>} />
            <InfoRow icon={<FileTextOutlined />} label="Catatan Admin" value={<Text>{record?.catatan_admin ?? "—"}</Text>} />
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0" }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#2563eb" }}>
                <CalendarOutlined />
              </div>
              <div style={{ flex: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Text type="secondary">Dibuat</Text>
                <Text>{record?.created_at ? new Date(record.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "—"}</Text>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </Show>
  );
};
