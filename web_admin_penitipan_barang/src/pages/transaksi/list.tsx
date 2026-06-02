import { List, ShowButton, DeleteButton, useTable } from "@refinedev/antd";
import { Table, Space, Tag } from "antd";

export const TransaksiList = () => {
  const { tableProps } = useTable({ syncWithLocation: true });

  return (
    <List title="Transaksi">
      <Table {...tableProps} rowKey="id" bordered>
        <Table.Column dataIndex="id" title="ID" width={80} />
        <Table.Column dataIndex="tgl_transaksi" title="Tgl Transaksi" />
        <Table.Column
          dataIndex="nominal"
          title="Nominal"
          render={(val: number) =>
            val != null
              ? `Rp ${Number(val).toLocaleString("id-ID")}`
              : "—"
          }
        />
        <Table.Column
          dataIndex="status"
          title="Status"
          render={(val: string) => (
            <Tag color={val === "paid" ? "green" : "volcano"}>{val ?? "—"}</Tag>
          )}
        />
        <Table.Column dataIndex="metode_pembayaran" title="Metode" />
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
