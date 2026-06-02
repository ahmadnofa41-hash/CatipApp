import { Edit, useForm } from "@refinedev/antd";
import { Form, Input, Select } from "antd";

export const UserEdit = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Edit title="Ubah Pengguna" saveButtonProps={saveButtonProps} headerButtons={() => <></>}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="No. Telepon"
          name="no_telpon"
          rules={[{ required: true, message: "No. telepon wajib diisi" }]}
        >
          <Input size="large" placeholder="Contoh: 08123456789" />
        </Form.Item>

        <Form.Item
          label="Password Baru"
          name="password"
          extra="Kosongkan jika tidak ingin mengubah password"
        >
          <Input.Password size="large" placeholder="Masukkan password baru" />
        </Form.Item>

        <Form.Item
          label="Role"
          name="role"
          rules={[{ required: true, message: "Role wajib dipilih" }]}
        >
          <Select size="large" placeholder="Pilih role" variant="filled">
            <Select.Option value="admin">Admin</Select.Option>
            <Select.Option value="pemasok">Pemasok</Select.Option>
            <Select.Option value="pelanggan">Pelanggan</Select.Option>
          </Select>
        </Form.Item>
      </Form>
    </Edit>
  );
};
