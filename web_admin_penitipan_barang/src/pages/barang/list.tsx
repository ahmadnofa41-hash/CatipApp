import { List, ShowButton, DeleteButton, useTable } from "@refinedev/antd";
import { Table, Space, Image } from "antd";
import { API_URL } from "../../providers/constants";

export const BarangList = () => {
  const { tableProps } = useTable({ syncWithLocation: true });

  return (
    <List title="Barang">
      <Table {...tableProps} rowKey="id" bordered>
        <Table.Column dataIndex="id" title="ID" width={80} />
        <Table.Column
          dataIndex="foto"
          title="Foto"
          render={(val: string) =>
            val ? (
              <Image
                src={`${API_URL.replace("/api", "")}/${val}`}
                width={50}
                height={50}
                style={{ objectFit: "cover", borderRadius: 6 }}
                fallback="data:image/png;base64,iVBORw0KGgo="
              />
            ) : (
              "—"
            )
          }
        />
        <Table.Column dataIndex="nama_barang" title="Nama Barang" />
        <Table.Column
          dataIndex="harga"
          title="Harga"
          render={(val: number) =>
            val != null
              ? `Rp ${Number(val).toLocaleString("id-ID")}`
              : "—"
          }
        />
        <Table.Column dataIndex="stok" title="Stok" />
        <Table.Column dataIndex="kategori" title="Kategori" />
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
