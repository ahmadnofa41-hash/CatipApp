import { Show } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { Tag, Card, Row, Col, Typography, Divider } from "antd";
import { InboxOutlined, CalendarOutlined, CheckCircleOutlined, FileTextOutlined } from "@ant-design/icons";

const { Text } = Typography;

const statusColor: Record<string, string> = { aktif: "blue", selesai: "green", batal: "red", pending: "orange" };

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

export const PenitipanShow = () => {
  const { query } = useShow();
  const { data, isLoading } = query;
  const record = data?.data;

  return (
    <Show isLoading={isLoading} title="Detail Penitipan" headerButtons={() => <></>}>
      <Row gutter={[24, 24]}>
        <Col xs={24}>
          <Card title="Informasi Penitipan" style={{ borderRadius: 12 }}>
            <InfoRow icon={<InboxOutlined />} label="Barang" value={<Text strong>{record?.barang_id ?? "—"}</Text>} />
            <InfoRow icon={<InboxOutlined />} label="Penitip" value={<Text>{record?.penitip_id ?? "—"}</Text>} />
            <InfoRow icon={<CalendarOutlined />} label="Tgl Penitipan" value={<Text>{record?.tgl_penitipan ? new Date(record.tgl_penitipan).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "—"}</Text>} />
            <InfoRow icon={<CalendarOutlined />} label="Tgl Kadaluarsa" value={<Text>{record?.tgl_kadaluarsa ? new Date(record.tgl_kadaluarsa).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "—"}</Text>} />
            <InfoRow icon={<CheckCircleOutlined />} label="Status" value={record?.status ? <Tag color={statusColor[record.status] ?? "default"}>{record.status}</Tag> : <Text>—</Text>} />
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0" }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#2563eb" }}>
                <FileTextOutlined />
              </div>
              <div style={{ flex: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Text type="secondary">Keterangan</Text>
                <Text>{record?.keterangan ?? "—"}</Text>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </Show>
  );
};
