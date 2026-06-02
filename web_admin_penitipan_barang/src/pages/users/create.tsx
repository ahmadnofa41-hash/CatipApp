import { Create } from "@refinedev/antd";
import { useNavigation } from "@refinedev/core";
import { Form, Input, Select, Radio, DatePicker, Card, Row, Col, Divider, Typography, notification } from "antd";
import { useState, useEffect } from "react";
import { API_URL, TOKEN_KEY } from "../../providers/constants";
import dayjs from "dayjs";

const { Title } = Typography;

export const UserCreate = () => {
  const [form] = Form.useForm();
  const { list } = useNavigation();
  const [role, setRole] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [pemasokList, setPemasokList] = useState<any[]>([]);

  useEffect(() => {
    if (role === "pelanggan") {
      fetch(`${API_URL}/penitip`, {
        headers: { Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}` },
      })
        .then((r) => r.json())
        .then((data) => setPemasokList(Array.isArray(data) ? data.filter((p: any) => p.status === "aktif") : []));
    }
  }, [role]);

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const payload = {
        ...values,
        tgl_lahir: values.tgl_lahir ? dayjs(values.tgl_lahir).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD"),
      };

      const endpoint = role === "pemasok" ? "/penitip/with-user" : "/pelanggan/with-user";
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal menyimpan data");

      notification.success({ message: "Berhasil", description: "Pengguna berhasil ditambahkan" });
      list("users");
    } catch (err: any) {
      notification.error({ message: "Gagal", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Create
      title="Tambah Pengguna"
      isLoading={loading}
      saveButtonProps={{ onClick: () => form.submit(), loading }}
      headerButtons={() => <></>}
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        {/* Pilih Role dulu */}
        <Form.Item label="Role" name="role" rules={[{ required: true, message: "Role wajib dipilih" }]}>
          <Select size="large" placeholder="Pilih role" onChange={(val) => { setRole(val); form.resetFields(["pemasok_id"]); }}>
            <Select.Option value="pemasok">Pemasok</Select.Option>
            <Select.Option value="pelanggan">Pelanggan</Select.Option>
          </Select>
        </Form.Item>

        {role && (
          <>
            <Divider orientation="left"><Typography.Text type="secondary" style={{ fontSize: 13 }}>Akun Login</Typography.Text></Divider>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item label="No. Telepon" name="no_telpon" rules={[{ required: true, message: "Wajib diisi" }]}>
                  <Input size="large" placeholder="08123456789" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Email" name="email" rules={[{ required: true, type: "email", message: "Email tidak valid" }]}>
                  <Input size="large" placeholder="email@contoh.com" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Password" name="password" rules={[{ required: true, min: 6, message: "Minimal 6 karakter" }]}>
                  <Input.Password size="large" placeholder="Minimal 6 karakter" />
                </Form.Item>
              </Col>
            </Row>

            <Divider orientation="left"><Typography.Text type="secondary" style={{ fontSize: 13 }}>Profil</Typography.Text></Divider>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item label="Nama Lengkap" name="nama" rules={[{ required: true, message: "Wajib diisi" }]}>
                  <Input size="large" placeholder={role === "pemasok" ? "Budi Santoso" : "Siti Aminah"} />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Jenis Kelamin" name="jenis_kelamin" rules={[{ required: true, message: "Wajib dipilih" }]}>
                  <Radio.Group buttonStyle="solid" size="large" style={{ width: "100%", display: "flex" }}>
                    <Radio.Button value="laki_laki" style={{ flex: 1, textAlign: "center" }}>Laki-laki</Radio.Button>
                    <Radio.Button value="perempuan" style={{ flex: 1, textAlign: "center" }}>Perempuan</Radio.Button>
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Tanggal Lahir" name="tgl_lahir">
                  <DatePicker size="large" style={{ width: "100%" }} format="DD MMMM YYYY" placeholder="Pilih tanggal lahir" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Alamat" name="alamat" rules={[{ required: true, message: "Wajib diisi" }]}>
                  <Input.TextArea size="large" placeholder="Alamat lengkap" rows={3} />
                </Form.Item>
              </Col>
            </Row>

            {/* Field khusus Pelanggan */}
            {role === "pelanggan" && (
              <>
                <Divider orientation="left"><Typography.Text type="secondary" style={{ fontSize: 13 }}>Informasi Toko</Typography.Text></Divider>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item label="Nama Toko" name="nama_toko" rules={[{ required: true, message: "Wajib diisi" }]}>
                      <Input size="large" placeholder="Warung Siti Barokah" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item label="Pemasok" name="pemasok_id" rules={[{ required: true, message: "Wajib dipilih" }]}>
                      <Select size="large" placeholder="Pilih pemasok" options={pemasokList.map((p) => ({ value: p.id_penitip, label: p.nama }))} />
                    </Form.Item>
                  </Col>
                  <Col xs={24}>
                    <Form.Item label="Alamat Toko" name="alamat_toko" rules={[{ required: true, message: "Wajib diisi" }]}>
                      <Input.TextArea size="large" placeholder="Alamat toko lengkap" rows={3} />
                    </Form.Item>
                  </Col>
                </Row>
              </>
            )}
          </>
        )}
      </Form>
    </Create>
  );
};
