import { Show } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { Card, Row, Col, Typography, Divider, Image } from "antd";
import { TagOutlined, DollarOutlined, InboxOutlined, AppstoreOutlined, FileTextOutlined } from "@ant-design/icons";
import { API_URL } from "../../providers/constants";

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

export const BarangShow = () => {
  const { query } = useShow();
  const { data, isLoading } = query;
  const record = data?.data;

  return (
    <Show isLoading={isLoading} title="Detail Barang" headerButtons={() => <></>}>
      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card style={{ textAlign: "center", borderRadius: 12 }}>
            {record?.foto ? (
              <Image src={`${API_URL.replace("/api", "")}/${record.foto}`} style={{ width: "100%", maxHeight: 200, objectFit: "cover", borderRadius: 8, marginBottom: 16 }} />
            ) : (
              <div style={{ width: "100%", height: 160, background: "#f1f5f9", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                <InboxOutlined style={{ fontSize: 48, color: "#94a3b8" }} />
              </div>
            )}
            <Title level={4} style={{ margin: 0 }}>{record?.nama_barang ?? "—"}</Title>
            {record?.kategori && <Text type="secondary">{record.kategori}</Text>}
          </Card>
        </Col>

        <Col xs={24} md={16}>
          <Card title="Informasi Barang" style={{ borderRadius: 12 }}>
            <InfoRow icon={<TagOutlined />} label="Nama Barang" value={<Text strong>{record?.nama_barang ?? "—"}</Text>} />
            <InfoRow icon={<DollarOutlined />} label="Harga" value={<Text strong style={{ color: "#2563eb" }}>{record?.harga != null ? `Rp ${Number(record.harga).toLocaleString("id-ID")}` : "—"}</Text>} />
            <InfoRow icon={<InboxOutlined />} label="Stok" value={<Text>{record?.stok ?? "—"}</Text>} />
            <InfoRow icon={<AppstoreOutlined />} label="Kategori" value={<Text>{record?.kategori ?? "—"}</Text>} />
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0" }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#2563eb" }}>
                <FileTextOutlined />
              </div>
              <div style={{ flex: 1, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <Text type="secondary">Deskripsi</Text>
                <Text style={{ maxWidth: "60%", textAlign: "right" }}>{record?.deskripsi ?? "—"}</Text>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </Show>
  );
};
