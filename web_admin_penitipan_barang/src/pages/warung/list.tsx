import { List, ShowButton, useTable } from "@refinedev/antd";
import { Table, Space } from "antd";

export const WarungList = () => {
  const { tableProps } = useTable({ syncWithLocation: true });

  return (
    <List title="Warung">
      <Table {...tableProps} rowKey="id" bordered>
        <Table.Column dataIndex="id" title="ID" width={80} />
        <Table.Column dataIndex="nama_warung" title="Nama Warung" />
        <Table.Column dataIndex="alamat" title="Alamat" ellipsis />
        <Table.Column dataIndex="no_telpon" title="No. Telepon" />
        <Table.Column dataIndex="pelanggan_id" title="ID Pelanggan" />
        <Table.Column
          title="Aksi"
          render={(_, record: { id: number }) => (
            <Space>
              <ShowButton hideText size="small" recordItemId={record.id} type="primary" />
            </Space>
          )}
        />
      </Table>
    </List>
  );
};
