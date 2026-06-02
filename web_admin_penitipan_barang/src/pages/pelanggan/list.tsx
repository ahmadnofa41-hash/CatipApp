import { List, ShowButton, DeleteButton, useTable } from "@refinedev/antd";
import { Table, Space, Tag } from "antd";

export const PelangganList = () => {
  const { tableProps } = useTable({ syncWithLocation: true });

  return (
    <List title="Pelanggan">
      <Table {...tableProps} rowKey="id" bordered>
        <Table.Column dataIndex="id" title="ID" width={80} />
        <Table.Column dataIndex="nama" title="Nama" />
        <Table.Column dataIndex="jenis_kelamin" title="Jenis Kelamin" />
        <Table.Column dataIndex="alamat" title="Alamat" ellipsis />
        <Table.Column dataIndex="tgl_lahir" title="Tgl Lahir" />
        <Table.Column
          dataIndex="status"
          title="Status"
          render={(val: string) => (
            <Tag color={val === "aktif" ? "green" : "red"}>{val}</Tag>
          )}
        />
        <Table.Column
          title="Aksi"
          render={(_, record: { id: number }) => (
            <Space>
              <ShowButton hideText size="small" recordItemId={record.id} type="primary" />
              <DeleteButton hideText size="small" recordItemId={record.id} type="primary" />
            </Space>
          )}
        />
      </Table>
    </List>
  );
};
