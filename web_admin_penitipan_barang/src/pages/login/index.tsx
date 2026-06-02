import { useLogin } from "@refinedev/core";
import { Form, Input, Button, Card, Typography, Alert } from "antd";
import { PhoneOutlined, LockOutlined } from "@ant-design/icons";
import { useState } from "react";

const { Title, Text } = Typography;

export const Login = () => {
  const { mutate: login, isLoading } = useLogin<{ no_telpon: string; password: string }>();
  const [error, setError] = useState<string | null>(null);

  const onFinish = (values: { no_telpon: string; password: string }) => {
    setError(null);
    login(values, {
      onError: (err) => {
        setError(err?.message ?? "Login gagal");
      },
    });
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
      }}
    >
      <Card
        style={{
          width: 400,
          borderRadius: 16,
          boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
          border: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(255,255,255,0.97)",
        }}
        bodyStyle={{ padding: "40px 36px" }}
      >
        {/* Logo / Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <img
            src="/logo-app.jpeg"
            alt="Catip Logo"
            style={{
              width: 72,
              height: 72,
              borderRadius: 16,
              marginBottom: 16,
              boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
              objectFit: "cover",
            }}
          />
          <Title level={3} style={{ margin: 0, color: "#1e1b4b" }}>
            Catip Admin
          </Title>
          <Text type="secondary">Panel Manajemen Penitipan Barang</Text>
        </div>

        {error && (
          <Alert
            message={error}
            type="error"
            showIcon
            style={{ marginBottom: 20, borderRadius: 8 }}
          />
        )}

        <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
          <Form.Item
            name="no_telpon"
            label="Nomor Telepon"
            rules={[{ required: true, message: "Masukkan nomor telepon admin" }]}
          >
            <Input
              prefix={<PhoneOutlined style={{ color: "#6366f1" }} />}
              placeholder="Contoh: 08123456789"
              size="large"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: "Masukkan password" }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: "#6366f1" }} />}
              placeholder="Password"
              size="large"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={isLoading}
              block
              size="large"
              style={{
                borderRadius: 8,
                height: 48,
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                border: "none",
                fontWeight: 600,
                fontSize: 16,
                boxShadow: "0 4px 16px rgba(99,102,241,0.4)",
              }}
            >
              Masuk
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};
