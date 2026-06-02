import { List, ShowButton, DeleteButton, useTable } from "@refinedev/antd";
import { Table, Space, Tag } from "antd";

export const PenitipanList = () => {
  const { tableProps } = useTable({ syncWithLocation: true });

  const statusColor: Record<string, string> = {
    aktif: "blue",
    selesai: "green",
    batal: "red",
    pending: "orange",
  };

  return (
    <List>
      <Table {...tableProps} rowKey="id" bordered>
        <Table.Column dataIndex="id" title="ID" width={80} />
        <Table.Column dataIndex="barang_id" title="ID Barang" />
        <Table.Column dataIndex="penitip_id" title="ID Penitip" />
        <Table.Column dataIndex="tgl_penitipan" title="Tgl Penitipan" />
        <Table.Column dataIndex="tgl_kadaluarsa" title="Tgl Kadaluarsa" />
        <Table.Column
          dataIndex="status"
          title="Status"
          render={(val: string) => (
            <Tag color={statusColor[val] ?? "default"}>{val ?? "—"}</Tag>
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
