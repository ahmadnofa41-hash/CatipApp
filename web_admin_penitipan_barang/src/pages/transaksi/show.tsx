import { Show } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { Tag, Card, Row, Col, Typography, Divider } from "antd";
import { CalendarOutlined, DollarOutlined, CreditCardOutlined, CheckCircleOutlined, FileTextOutlined } from "@ant-design/icons";

const { Text } = Typography;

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

export const TransaksiShow = () => {
  const { query } = useShow();
  const { data, isLoading } = query;
  const record = data?.data;

  return (
    <Show isLoading={isLoading} title="Detail Transaksi" headerButtons={() => <></>}>
      <Row gutter={[24, 24]}>
        <Col xs={24}>
          <Card title="Informasi Transaksi" style={{ borderRadius: 12 }}>
            <InfoRow icon={<CalendarOutlined />} label="Tgl Transaksi" value={<Text>{record?.tgl_transaksi ? new Date(record.tgl_transaksi).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "—"}</Text>} />
            <InfoRow icon={<DollarOutlined />} label="Nominal" value={<Text strong style={{ color: "#2563eb" }}>{record?.nominal != null ? `Rp ${Number(record.nominal).toLocaleString("id-ID")}` : "—"}</Text>} />
            <InfoRow icon={<CheckCircleOutlined />} label="Status" value={record?.status ? <Tag color={record.status === "paid" ? "green" : "volcano"}>{record.status}</Tag> : <Text>—</Text>} />
            <InfoRow icon={<CreditCardOutlined />} label="Metode Pembayaran" value={<Text>{record?.metode_pembayaran ?? "—"}</Text>} />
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
