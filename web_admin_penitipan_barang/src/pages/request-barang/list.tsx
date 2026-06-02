import { List, ShowButton, DeleteButton, useTable } from "@refinedev/antd";
import { Table, Space, Tag } from "antd";

export const RequestBarangList = () => {
  const { tableProps } = useTable({ syncWithLocation: true });

  const statusColor: Record<string, string> = {
    pending: "orange",
    disetujui: "green",
    ditolak: "red",
    batal: "default",
  };

  return (
    <List title="Request Barang">
      <Table {...tableProps} rowKey="id" bordered>
        <Table.Column dataIndex="id" title="ID" width={80} />
        <Table.Column dataIndex="pelanggan_id" title="ID Pelanggan" />
        <Table.Column dataIndex="nama_barang" title="Nama Barang" />
        <Table.Column dataIndex="jumlah" title="Jumlah" />
        <Table.Column dataIndex="keterangan" title="Keterangan" ellipsis />
        <Table.Column
          dataIndex="status"
          title="Status"
          render={(val: string) => (
            <Tag color={statusColor[val] ?? "default"}>{val ?? "—"}</Tag>
          )}
        />
        <Table.Column dataIndex="created_at" title="Dibuat" />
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
